// supabase/functions/admin-logs/index.ts
// 작성일: 2026-06-08
// 관리자 보안 로그 조회. JWT 인증 필요. 날짜·이벤트유형 필터 지원.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { verifyJWT, extractBearer } from '../_shared/auth.ts'
import { log } from '../_shared/logger.ts'
import { sendAlertIfNeeded } from '../_shared/alert.ts'
import { getClientIP } from '../_shared/rateLimit.ts'

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip      = getClientIP(req)
  const ua      = req.headers.get('user-agent') ?? ''
  const headers = { ...corsHeaders(req), 'Content-Type': 'application/json' }

  const raw     = extractBearer(req)
  const payload = raw ? await verifyJWT(raw) : null

  if (!raw) {
    await log({ event_type: 'unauthorized_attempt', result: 'fail', ip_address: ip, user_agent: ua,
      details: { endpoint: 'admin-logs' } })
    await sendAlertIfNeeded('unauthorized_attempt', ip, ua)
    return new Response(JSON.stringify({ error: '인증이 필요합니다' }), { status: 401, headers })
  }

  if (!payload) {
    await log({ event_type: 'token_invalid', result: 'fail', ip_address: ip, user_agent: ua })
    await sendAlertIfNeeded('token_invalid', ip, ua)
    return new Response(JSON.stringify({ error: '유효하지 않은 토큰입니다' }), { status: 401, headers })
  }

  const url       = new URL(req.url)
  const eventType = url.searchParams.get('event_type')
  const dateFrom  = url.searchParams.get('date_from')
  const limit     = Math.min(Number(url.searchParams.get('limit') ?? '100'), 500)
  const offset    = Number(url.searchParams.get('offset') ?? '0')

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  let query = supabase
    .from('admin_access_log')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (eventType) query = query.eq('event_type', eventType)
  if (dateFrom)  query = query.gte('created_at', dateFrom)

  const { data, count, error } = await query
  if (error) {
    return new Response(JSON.stringify({ error: '조회 중 오류가 발생했습니다' }), { status: 500, headers })
  }

  return new Response(JSON.stringify({ logs: data, total: count, limit, offset }), { status: 200, headers })
})
