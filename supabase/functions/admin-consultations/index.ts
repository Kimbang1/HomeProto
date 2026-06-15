// supabase/functions/admin-consultations/index.ts
// 작성일: 2026-06-10
// 관리자 전용: GET = 신청 건별 상담 이력 조회, POST = 상담 이력 추가.
// 모든 접근 시도를 admin_access_log에 기록.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://esm.sh/zod@3'
import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { verifyJWT, extractBearer } from '../_shared/auth.ts'
import { log } from '../_shared/logger.ts'
import { sendAlertIfNeeded } from '../_shared/alert.ts'
import { getClientIP } from '../_shared/rateLimit.ts'

const getQuerySchema = z.object({
  application_id: z.string().uuid(),
})

const postSchema = z.object({
  application_id:    z.string().uuid(),
  content:           z.string().min(1).max(2000),
  consultation_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: '날짜 형식이 올바르지 않습니다' }),
})

const patchSchema = z.object({
  id:                z.string().uuid(),
  consultation_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: '날짜 형식이 올바르지 않습니다' }),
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
    const url    = new URL(req.url)
    const parsed = getQuerySchema.safeParse({ application_id: url.searchParams.get('application_id') })
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: '입력값을 확인해주세요' }), { status: 400, headers })
    }

    const { application_id } = parsed.data
    const { data, error } = await supabase
      .from('consultation_logs')
      .select('id, application_id, content, consultation_date, created_at')
      .eq('application_id', application_id)
      .order('consultation_date', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) {
      return new Response(JSON.stringify({ error: '조회 중 오류가 발생했습니다' }), { status: 500, headers })
    }

    await log({ event_type: 'data_read', result: 'success', ip_address: ip, user_agent: ua,
      details: { application_id } })
    return new Response(JSON.stringify({ logs: data }), { status: 200, headers })
  }

  if (req.method === 'POST') {
    const body   = await req.json().catch(() => null)
    const parsed = postSchema.safeParse(body)
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: '입력값을 확인해주세요' }), { status: 400, headers })
    }

    const { application_id, content, consultation_date } = parsed.data
    const { data, error } = await supabase
      .from('consultation_logs')
      .insert({ application_id, content, consultation_date })
      .select()
      .single()

    if (error) {
      return new Response(JSON.stringify({ error: '수정 중 오류가 발생했습니다' }), { status: 500, headers })
    }

    await log({ event_type: 'data_update', result: 'success', ip_address: ip, user_agent: ua,
      details: { application_id, log_id: data.id } })
    return new Response(JSON.stringify({ log: data }), { status: 201, headers })
  }

  if (req.method === 'PATCH') {
    const body   = await req.json().catch(() => null)
    const parsed = patchSchema.safeParse(body)
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: '입력값을 확인해주세요' }), { status: 400, headers })
    }

    const { id, consultation_date } = parsed.data
    const { data, error } = await supabase
      .from('consultation_logs')
      .update({ consultation_date })
      .eq('id', id)
      .select('id, application_id, content, consultation_date, created_at')
      .single()

    if (error) {
      return new Response(JSON.stringify({ error: '수정 중 오류가 발생했습니다' }), { status: 500, headers })
    }

    await log({ event_type: 'data_update', result: 'success', ip_address: ip, user_agent: ua,
      details: { application_id: data.application_id, log_id: id } })
    return new Response(JSON.stringify({ log: data }), { status: 200, headers })
  }

  return new Response(JSON.stringify({ error: '지원하지 않는 요청입니다' }), { status: 405, headers })
})
