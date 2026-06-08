// supabase/functions/admin-refresh/index.ts
// 작성일: 2026-06-08
// JWT 슬라이딩 갱신: 활동 감지 시 exp를 20분 연장. abs_exp(2시간 절대 만료)는 변경 불가.

import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { verifyJWT, signJWT, makeRefreshPayload, extractBearer } from '../_shared/auth.ts'
import { log } from '../_shared/logger.ts'
import { sendAlertIfNeeded } from '../_shared/alert.ts'
import { checkRateLimit, getClientIP } from '../_shared/rateLimit.ts'

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip        = getClientIP(req)
  const userAgent = req.headers.get('user-agent') ?? ''
  const headers   = { ...corsHeaders(req), 'Content-Type': 'application/json' }

  // Rate Limit: 10분 내 30회 (1분에 3회 정도 허용 — 정상 슬라이딩 세션 패턴)
  const rl = await checkRateLimit(ip, { endpoint: 'admin-refresh', maxCount: 30, windowMinutes: 10 })
  if (rl.blocked) {
    await log({ event_type: 'rate_limit_exceeded', result: 'blocked', ip_address: ip, user_agent: userAgent })
    return new Response(JSON.stringify({ error: '잠시 후 다시 시도해주세요' }), { status: 429, headers })
  }

  const raw     = extractBearer(req)
  const payload = raw ? await verifyJWT(raw) : null

  if (!raw) {
    await log({ event_type: 'unauthorized_attempt', result: 'fail', ip_address: ip, user_agent: userAgent })
    await sendAlertIfNeeded('unauthorized_attempt', ip, userAgent)
    return new Response(JSON.stringify({ error: '인증이 필요합니다' }), { status: 401, headers })
  }

  if (!payload) {
    // 서명 불일치: 위조 토큰
    await log({ event_type: 'token_invalid', result: 'fail', ip_address: ip, user_agent: userAgent })
    await sendAlertIfNeeded('token_invalid', ip, userAgent)
    return new Response(JSON.stringify({ error: '유효하지 않은 토큰입니다' }), { status: 401, headers })
  }

  const now = Math.floor(Date.now() / 1000)
  if (payload.abs_exp < now) {
    await log({ event_type: 'abs_timeout', result: 'fail', ip_address: ip, user_agent: userAgent })
    return new Response(JSON.stringify({ error: '세션이 만료되었습니다. 다시 로그인해주세요.' }), { status: 401, headers })
  }

  const newToken = await signJWT(makeRefreshPayload(payload))
  await log({ event_type: 'token_refreshed', result: 'success', ip_address: ip, user_agent: userAgent })
  return new Response(JSON.stringify({ token: newToken }), { status: 200, headers })
})
