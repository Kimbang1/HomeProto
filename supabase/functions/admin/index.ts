// supabase/functions/admin/index.ts
// 작성일: 2026-06-08
// 관리자 전용: GET = 신청자 목록, PATCH = 상태/메모/카톡링크 수정.
// 모든 접근 시도를 admin_access_log에 기록.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://esm.sh/zod@3'
import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { verifyJWT, extractBearer } from '../_shared/auth.ts'
import { log } from '../_shared/logger.ts'
import { sendAlertIfNeeded } from '../_shared/alert.ts'
import { getClientIP } from '../_shared/rateLimit.ts'

const patchSchema = z.object({
  id:          z.string().uuid(),
  status:      z.enum(['접수','상담예정','상담완료']).optional(),
  memo:        z.string().max(2000).optional(),
  kakao_link:  z.string().url()
    .refine(url => url.startsWith('https://'), { message: 'https URL만 허용됩니다' })
    .or(z.literal('')).optional(),
  scheduled_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: '날짜 형식이 올바르지 않습니다' }).nullable().optional(),
})

async function authenticate(req: Request, ip: string, ua: string) {
  const raw     = extractBearer(req)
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

async function syncUpcomingConsultationDate(
  supabase: ReturnType<typeof createClient>,
  applicationId: string,
  newDate: string
) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Seoul' })
  const { data: upcoming, error: selectError } = await supabase
    .from('consultation_logs')
    .select('id')
    .eq('application_id', applicationId)
    .gte('consultation_date', today)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (selectError) {
    console.error('예정 상담 이력 조회 실패:', selectError)
    return
  }
  if (!upcoming) return

  const { error: updateError } = await supabase
    .from('consultation_logs')
    .update({ consultation_date: newDate })
    .eq('id', upcoming.id)

  if (updateError) {
    console.error('예정 상담 이력 날짜 동기화 실패:', updateError)
  }
}

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip      = getClientIP(req)
  const ua      = req.headers.get('user-agent') ?? ''
  const headers = { ...corsHeaders(req), 'Content-Type': 'application/json' }

  const payload = await authenticate(req, ip, ua)
  if (!payload) {
    return new Response(JSON.stringify({ error: '인증이 필요합니다' }), { status: 401, headers })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  if (req.method === 'GET') {
    const url      = new URL(req.url)
    const courseId = url.searchParams.get('course_id')

    let query = supabase
      .from('applications')
      .select('id, created_at, course_id, name, birth_date, gender, phone, address, military, national_employment, employment_hours, motivation, status, memo, kakao_link, scheduled_date, courses(name)')
      .order('created_at', { ascending: false })

    if (courseId) query = query.eq('course_id', courseId)

    const { data, error } = await query
    if (error) {
      return new Response(JSON.stringify({ error: '조회 중 오류가 발생했습니다' }), { status: 500, headers })
    }

    await log({ event_type: 'data_read', result: 'success', ip_address: ip, user_agent: ua,
      details: { course_filter: courseId } })
    return new Response(JSON.stringify({ applications: data }), { status: 200, headers })
  }

  if (req.method === 'PATCH') {
    const body   = await req.json().catch(() => null)
    const parsed = patchSchema.safeParse(body)
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: '입력값을 확인해주세요' }), { status: 400, headers })
    }

    const { id, ...updates } = parsed.data
    if (Object.keys(updates).length === 0) {
      return new Response(JSON.stringify({ error: '변경할 항목을 하나 이상 입력해주세요' }), { status: 400, headers })
    }
    const { error } = await supabase.from('applications').update(updates).eq('id', id)
    if (error) {
      return new Response(JSON.stringify({ error: '수정 중 오류가 발생했습니다' }), { status: 500, headers })
    }

    if (typeof updates.scheduled_date === 'string') {
      await syncUpcomingConsultationDate(supabase, id, updates.scheduled_date)
    }

    await log({ event_type: 'data_update', result: 'success', ip_address: ip, user_agent: ua,
      details: { id, changed_fields: Object.keys(updates) } })
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers })
  }

  return new Response(JSON.stringify({ error: '지원하지 않는 요청입니다' }), { status: 405, headers })
})
