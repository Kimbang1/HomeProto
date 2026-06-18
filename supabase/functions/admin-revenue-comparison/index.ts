import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://esm.sh/zod@3'
import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { verifyJWT, extractBearer } from '../_shared/auth.ts'
import { log } from '../_shared/logger.ts'
import { getClientIP } from '../_shared/rateLimit.ts'

// --- 입력 검증 스키마 ---
const granularitySchema = z.enum(['month', 'quarter', 'year'])
const monthKeySchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)
const quarterKeySchema = z.string().regex(/^\d{4}-Q[1-4]$/)
const yearKeySchema = z.string().regex(/^\d{4}$/)

const MAX_PERIODS: Record<string, number> = { month: 24, quarter: 8, year: 5 }

function keySchema(granularity: string) {
  if (granularity === 'month') return monthKeySchema
  if (granularity === 'quarter') return quarterKeySchema
  return yearKeySchema
}

// --- 기간 레이블 ---
function periodLabel(granularity: string, key: string): string {
  if (granularity === 'month') {
    const [year, month] = key.split('-')
    return `${year}년 ${parseInt(month)}월`
  }
  if (granularity === 'quarter') {
    const [year, q] = key.split('-')
    return `${year}년 ${q}분기`
  }
  return `${key}년`
}

// --- 기간 UTC 경계 (KST 기준) ---
function periodBounds(granularity: string, key: string): { startUtc: string; endUtc: string } {
  if (granularity === 'month') {
    const [year, month] = key.split('-').map(Number)
    const nextYear = month === 12 ? year + 1 : year
    const nextMonth = month === 12 ? 1 : month + 1
    return {
      startUtc: new Date(`${key}-01T00:00:00+09:00`).toISOString(),
      endUtc: new Date(`${nextYear}-${String(nextMonth).padStart(2, '0')}-01T00:00:00+09:00`).toISOString(),
    }
  }
  if (granularity === 'quarter') {
    const [yearStr, q] = key.split('-')
    const year = parseInt(yearStr)
    const quarterNum = parseInt(q.slice(1))
    const startMonth = (quarterNum - 1) * 3 + 1
    const endMonthRaw = quarterNum * 3 + 1
    const endYear = endMonthRaw > 12 ? year + 1 : year
    const endMonth = endMonthRaw > 12 ? 1 : endMonthRaw
    return {
      startUtc: new Date(`${year}-${String(startMonth).padStart(2, '0')}-01T00:00:00+09:00`).toISOString(),
      endUtc: new Date(`${endYear}-${String(endMonth).padStart(2, '0')}-01T00:00:00+09:00`).toISOString(),
    }
  }
  const year = parseInt(key)
  return {
    startUtc: new Date(`${year}-01-01T00:00:00+09:00`).toISOString(),
    endUtc: new Date(`${year + 1}-01-01T00:00:00+09:00`).toISOString(),
  }
}

// --- 다음 기간 키 계산 ---
function nextPeriodKey(granularity: string, key: string): string {
  if (granularity === 'month') {
    const [year, month] = key.split('-').map(Number)
    const nextYear = month === 12 ? year + 1 : year
    const nextMonth = month === 12 ? 1 : month + 1
    return `${nextYear}-${String(nextMonth).padStart(2, '0')}`
  }
  if (granularity === 'quarter') {
    const [yearStr, q] = key.split('-')
    const year = parseInt(yearStr)
    const quarterNum = parseInt(q.slice(1))
    if (quarterNum === 4) return `${year + 1}-Q1`
    return `${year}-Q${quarterNum + 1}`
  }
  return String(parseInt(key) + 1)
}

// --- start~end 사이 모든 기간 키 생성 ---
function generatePeriodKeys(granularity: string, start: string, end: string): string[] {
  const keys: string[] = []
  let current = start
  while (current <= end) {
    keys.push(current)
    current = nextPeriodKey(granularity, current)
  }
  return keys
}

// --- UTC 타임스탬프를 KST 기준 기간 키로 변환 ---
function getPeriodKeyForTimestamp(utcTs: string, granularity: string): string {
  const kstMs = new Date(utcTs).getTime() + 9 * 60 * 60 * 1000
  const d = new Date(kstMs)
  const year = d.getUTCFullYear()
  const month = d.getUTCMonth() + 1
  if (granularity === 'month') return `${year}-${String(month).padStart(2, '0')}`
  if (granularity === 'quarter') return `${year}-Q${Math.ceil(month / 3)}`
  return String(year)
}

// --- 등록일 기준 나이 계산 ---
function ageOn(utcTs: string, birthDate: string): number {
  const kstMs = new Date(utcTs).getTime() + 9 * 60 * 60 * 1000
  const reg = new Date(kstMs)
  const birth = new Date(`${birthDate}T00:00:00+09:00`)
  let age = reg.getUTCFullYear() - birth.getUTCFullYear()
  const monthDiff = reg.getUTCMonth() - birth.getUTCMonth()
  if (monthDiff < 0 || (monthDiff === 0 && reg.getUTCDate() < birth.getUTCDate())) age -= 1
  return age
}

function ageBand(age: number): string {
  if (age < 20) return '10대 이하'
  if (age >= 60) return '60대 이상'
  return `${Math.floor(age / 10) * 10}대`
}

// --- 인증 ---
async function authenticate(req: Request, ip: string, ua: string) {
  const raw = extractBearer(req)
  if (!raw) {
    await log({ event_type: 'unauthorized_attempt', result: 'fail', ip_address: ip, user_agent: ua })
    return null
  }
  const payload = await verifyJWT(raw)
  if (!payload) {
    await log({ event_type: 'token_invalid', result: 'fail', ip_address: ip, user_agent: ua })
    return null
  }
  return payload
}

// --- 응답 타입 ---
type PeriodSummary = {
  period_key: string
  period_label: string
  applications: number
  registrations: number
  revenue: number
}

type DetailRow = {
  period_key: string
  period_label: string
  course_id: number
  course_name: string
  age_band: string
  applications: number
  registrations: number
  revenue: number
}

// --- 메인 핸들러 ---
Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip = getClientIP(req)
  const ua = req.headers.get('user-agent') ?? ''
  const headers = { ...corsHeaders(req), 'Content-Type': 'application/json' }

  if (!(await authenticate(req, ip, ua))) {
    return new Response(JSON.stringify({ error: '인증이 필요합니다' }), { status: 401, headers })
  }
  if (req.method !== 'GET') {
    return new Response(JSON.stringify({ error: '지원하지 않는 요청입니다' }), { status: 405, headers })
  }

  const url = new URL(req.url)
  const granularityParsed = granularitySchema.safeParse(url.searchParams.get('granularity'))
  if (!granularityParsed.success) {
    return new Response(
      JSON.stringify({ error: 'granularity는 month|quarter|year 중 하나여야 합니다' }),
      { status: 400, headers }
    )
  }
  const granularity = granularityParsed.data
  const schema = keySchema(granularity)
  const startParsed = schema.safeParse(url.searchParams.get('start'))
  const endParsed = schema.safeParse(url.searchParams.get('end'))
  if (!startParsed.success || !endParsed.success) {
    const fmtHint = granularity === 'month' ? 'YYYY-MM' : granularity === 'quarter' ? 'YYYY-Q1' : 'YYYY'
    return new Response(
      JSON.stringify({ error: `start/end는 ${fmtHint} 형식이어야 합니다` }),
      { status: 400, headers }
    )
  }
  const start = startParsed.data
  const end = endParsed.data
  if (start > end) {
    return new Response(
      JSON.stringify({ error: 'start는 end보다 이전이어야 합니다' }),
      { status: 400, headers }
    )
  }

  const periodKeys = generatePeriodKeys(granularity, start, end)
  if (periodKeys.length > MAX_PERIODS[granularity]) {
    return new Response(
      JSON.stringify({ error: `최대 ${MAX_PERIODS[granularity]}개 기간까지 조회 가능합니다` }),
      { status: 400, headers }
    )
  }

  const globalStartUtc = periodBounds(granularity, periodKeys[0]).startUtc
  const globalEndUtc = periodBounds(granularity, periodKeys[periodKeys.length - 1]).endUtc

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const [coursesResult, applicationsResult, enrolledResult] = await Promise.all([
    supabase.from('courses').select('id, name, price'),
    // 기간 내 신청 건 (created_at 기준)
    supabase.from('applications')
      .select('id, course_id, birth_date, created_at')
      .gte('created_at', globalStartUtc)
      .lt('created_at', globalEndUtc),
    // 전체 등록 건 (메모리에서 registered_at ?? created_at 필터)
    supabase.from('applications')
      .select('id, course_id, birth_date, registered_at, created_at')
      .eq('enrollment_status', '등록'),
  ])

  const firstError = coursesResult.error ?? applicationsResult.error ?? enrolledResult.error
  if (firstError) {
    console.error('매출 비교 통계 조회 실패:', firstError)
    return new Response(JSON.stringify({ error: '통계를 불러오지 못했습니다' }), { status: 500, headers })
  }

  const courses = coursesResult.data ?? []
  const coursePriceMap = new Map(courses.map((c) => [c.id, c.price as number]))
  const courseNameMap = new Map(courses.map((c) => [c.id, c.name as string]))

  const applications = applicationsResult.data ?? []
  // 등록 건: 전체에서 전역 기간 안에 있는 것만 필터
  const enrolled = (enrolledResult.data ?? []).filter((row) => {
    const ts = (row.registered_at as string | null) ?? (row.created_at as string)
    return ts >= globalStartUtc && ts < globalEndUtc
  })

  // 기간별 요약 맵 초기화
  const periodMap = new Map<string, PeriodSummary>(
    periodKeys.map((key) => [key, {
      period_key: key,
      period_label: periodLabel(granularity, key),
      applications: 0,
      registrations: 0,
      revenue: 0,
    }])
  )

  // 강좌+기간별 신청 수 맵 (detail의 applications 계산용)
  const courseApplicationMap = new Map<string, number>() // `${period_key}::${course_id}`

  // 신청 수 집계 (created_at 기준)
  for (const app of applications) {
    const pk = getPeriodKeyForTimestamp(app.created_at as string, granularity)
    const period = periodMap.get(pk)
    if (!period) continue
    period.applications += 1
    const ck = `${pk}::${app.course_id}`
    courseApplicationMap.set(ck, (courseApplicationMap.get(ck) ?? 0) + 1)
  }

  // 등록·매출 집계 (registered_at ?? created_at 기준)
  type DetailKey = string
  const detailMap = new Map<DetailKey, DetailRow>()

  for (const row of enrolled) {
    const ts = (row.registered_at as string | null) ?? (row.created_at as string)
    const pk = getPeriodKeyForTimestamp(ts, granularity)
    const period = periodMap.get(pk)
    if (!period) continue

    const price = coursePriceMap.get(row.course_id as number) ?? 0
    period.registrations += 1
    period.revenue += price

    const band = ageBand(ageOn(ts, row.birth_date as string))
    const dKey: DetailKey = `${pk}::${row.course_id}::${band}`
    const existing = detailMap.get(dKey)
    if (existing) {
      existing.registrations += 1
      existing.revenue += price
    } else {
      detailMap.set(dKey, {
        period_key: pk,
        period_label: periodLabel(granularity, pk),
        course_id: row.course_id as number,
        course_name: courseNameMap.get(row.course_id as number) ?? '알 수 없음',
        age_band: band,
        applications: courseApplicationMap.get(`${pk}::${row.course_id}`) ?? 0,
        registrations: 1,
        revenue: price,
      })
    }
  }

  // detail에 applications 값 갱신 (초기 생성 후 courseApplicationMap이 완성된 시점에 적용)
  for (const detail of detailMap.values()) {
    detail.applications = courseApplicationMap.get(`${detail.period_key}::${detail.course_id}`) ?? 0
  }

  const response = {
    periods: Array.from(periodMap.values()),
    details: Array.from(detailMap.values()).sort((a, b) =>
      a.period_key.localeCompare(b.period_key) ||
      a.course_name.localeCompare(b.course_name, 'ko') ||
      a.age_band.localeCompare(b.age_band, 'ko')
    ),
    generated_at: new Date().toISOString(),
    timezone: 'Asia/Seoul' as const,
  }

  await log({
    event_type: 'data_read',
    result: 'success',
    ip_address: ip,
    user_agent: ua,
    details: { resource: 'revenue_comparison', granularity, start, end },
  })

  return new Response(JSON.stringify(response), { status: 200, headers })
})
