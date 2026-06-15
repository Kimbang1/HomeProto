import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://esm.sh/zod@3'
import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { verifyJWT, extractBearer } from '../_shared/auth.ts'
import { log } from '../_shared/logger.ts'
import { sendAlertIfNeeded } from '../_shared/alert.ts'
import { getClientIP } from '../_shared/rateLimit.ts'

const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)

function currentKstMonth(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
  }).format(new Date())
}

function monthBounds(month: string) {
  const [year, monthNumber] = month.split('-').map(Number)
  const nextYear = monthNumber === 12 ? year + 1 : year
  const nextMonth = monthNumber === 12 ? 1 : monthNumber + 1
  const next = `${nextYear}-${String(nextMonth).padStart(2, '0')}`
  return {
    startDate: `${month}-01`,
    endDate: `${next}-01`,
    startUtc: new Date(`${month}-01T00:00:00+09:00`).toISOString(),
    endUtc: new Date(`${next}-01T00:00:00+09:00`).toISOString(),
  }
}

function ageOn(dateValue: string, birthDate: string): number {
  const today = new Date(`${dateValue}T12:00:00+09:00`)
  const birth = new Date(`${birthDate}T00:00:00+09:00`)
  let age = today.getUTCFullYear() - birth.getUTCFullYear()
  const month = today.getUTCMonth() - birth.getUTCMonth()
  if (month < 0 || (month === 0 && today.getUTCDate() < birth.getUTCDate())) age -= 1
  return age
}

function ageBand(age: number): string {
  if (age < 20) return '10대 이하'
  if (age >= 60) return '60대 이상'
  return `${Math.floor(age / 10) * 10}대`
}

async function authenticate(req: Request, ip: string, ua: string) {
  const raw = extractBearer(req)
  if (!raw) {
    await log({ event_type: 'unauthorized_attempt', result: 'fail', ip_address: ip, user_agent: ua })
    await sendAlertIfNeeded('unauthorized_attempt', ip, ua)
    return null
  }
  const payload = await verifyJWT(raw)
  if (!payload) {
    await log({ event_type: 'token_invalid', result: 'fail', ip_address: ip, user_agent: ua })
    await sendAlertIfNeeded('token_invalid', ip, ua)
    return null
  }
  return payload
}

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
  const parsedMonth = monthSchema.safeParse(url.searchParams.get('month') ?? currentKstMonth())
  if (!parsedMonth.success) {
    return new Response(JSON.stringify({ error: 'month는 YYYY-MM 형식이어야 합니다' }), { status: 400, headers })
  }

  const month = parsedMonth.data
  const bounds = monthBounds(month)
  const generatedAt = new Date().toISOString()
  const todayKst = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date())
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const [coursesResult, applicationsResult, registrationsResult, consultationsResult] = await Promise.all([
    supabase.from('courses').select('id, name, duration, capacity, price').order('id'),
    supabase.from('applications')
      .select('id, course_id, birth_date, status, enrollment_status, created_at')
      .gte('created_at', bounds.startUtc).lt('created_at', bounds.endUtc),
    supabase.from('applications')
      .select('id, course_id, registered_price, registered_at')
      .eq('enrollment_status', '등록')
      .gte('registered_at', bounds.startUtc).lt('registered_at', bounds.endUtc),
    supabase.from('consultation_logs')
      .select('consultation_date')
      .gte('consultation_date', bounds.startDate).lt('consultation_date', bounds.endDate),
  ])

  const firstError = coursesResult.error ?? applicationsResult.error ??
    registrationsResult.error ?? consultationsResult.error
  if (firstError) {
    console.error('관리자 통계 조회 실패:', firstError)
    return new Response(JSON.stringify({ error: '통계를 불러오지 못했습니다' }), { status: 500, headers })
  }

  const courses = coursesResult.data ?? []
  const applications = applicationsResult.data ?? []
  const registrations = registrationsResult.data ?? []
  const consultations = consultationsResult.data ?? []
  const consultationStatuses = { 접수: 0, 상담예정: 0, 상담완료: 0 }
  const enrollmentStatuses = { 미등록: 0, 등록: 0, 취소: 0 }
  const ageCounts = new Map<string, number>()
  const consultationDaily = new Map<string, number>()

  for (const application of applications) {
    consultationStatuses[application.status as keyof typeof consultationStatuses] += 1
    enrollmentStatuses[application.enrollment_status as keyof typeof enrollmentStatuses] += 1
    const band = ageBand(ageOn(todayKst, application.birth_date))
    ageCounts.set(band, (ageCounts.get(band) ?? 0) + 1)
  }
  for (const consultation of consultations) {
    consultationDaily.set(
      consultation.consultation_date,
      (consultationDaily.get(consultation.consultation_date) ?? 0) + 1
    )
  }

  const courseStats = courses.map((course) => {
    const courseApplications = applications.filter((app) => app.course_id === course.id)
    const registered = courseApplications.filter((app) => app.enrollment_status === '등록')
    const ages = courseApplications.map((app) => ageOn(todayKst, app.birth_date))
    return {
      course_id: course.id,
      name: course.name,
      applications: courseApplications.length,
      registered: registered.length,
      registration_rate: courseApplications.length
        ? Math.round((registered.length / courseApplications.length) * 100)
        : 0,
      average_age: ages.length ? Math.round(ages.reduce((sum, age) => sum + age, 0) / ages.length) : null,
    }
  })

  const response = {
    period: { month, start: bounds.startDate, end_exclusive: bounds.endDate },
    generated_at: generatedAt,
    timezone: 'Asia/Seoul',
    summary: {
      applications: applications.length,
      registrations: registrations.length,
      revenue: registrations.reduce((sum, row) => sum + (row.registered_price ?? 0), 0),
      consultations: consultations.length,
    },
    consultation_statuses: consultationStatuses,
    enrollment_statuses: enrollmentStatuses,
    consultation_daily: Array.from(consultationDaily.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count })),
    age_distribution: ['10대 이하', '20대', '30대', '40대', '50대', '60대 이상']
      .map((label) => ({ label, count: ageCounts.get(label) ?? 0 })),
    courses: courseStats,
  }

  await log({ event_type: 'data_read', result: 'success', ip_address: ip, user_agent: ua,
    details: { resource: 'admin_stats', month } })
  return new Response(JSON.stringify(response), { status: 200, headers })
})

