// supabase/functions/admin-login/index.ts
// 작성일: 2026-06-08
// 관리자 로그인: 비밀번호 검증 → JWT 발급. Rate Limit 5회/10분.
// 비밀번호 변경: Supabase Secrets의 ADMIN_PASSWORD 값 변경.

import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { signJWT, makeLoginPayload } from '../_shared/auth.ts'
import { checkRateLimit, getClientIP } from '../_shared/rateLimit.ts'
import { log } from '../_shared/logger.ts'
import { sendAlertIfNeeded } from '../_shared/alert.ts'

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip        = getClientIP(req)
  const userAgent = req.headers.get('user-agent') ?? ''
  const headers   = { ...corsHeaders(req), 'Content-Type': 'application/json' }

  // Rate Limit: 10분 내 5회 초과 차단
  const rl = await checkRateLimit(ip, { endpoint: 'admin-login', maxCount: 5, windowMinutes: 10 })
  if (rl.blocked) {
    await log({ event_type: 'rate_limit_exceeded', result: 'blocked', ip_address: ip, user_agent: userAgent })
    await sendAlertIfNeeded('rate_limit_exceeded', ip, userAgent, { endpoint: 'admin-login' })
    return new Response(JSON.stringify({ error: '잠시 후 다시 시도해주세요' }), { status: 429, headers })
  }

  const { password } = await req.json().catch(() => ({}))
  const adminPw = Deno.env.get('ADMIN_PASSWORD') ?? ''
  console.log('DEBUG pw_len:', (password ?? '').length, 'secret_len:', adminPw.length)

  // 상수시간 비교로 타이밍 공격 방지
  const pwBytes  = new TextEncoder().encode(password ?? '')
  const refBytes = new TextEncoder().encode(adminPw)
  const keyBuf   = await crypto.subtle.importKey('raw', refBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const [pwHash, refHash] = await Promise.all([
    crypto.subtle.sign('HMAC', keyBuf, pwBytes),
    crypto.subtle.sign('HMAC', keyBuf, refBytes),
  ])
  const isMatch = btoa(String.fromCharCode(...new Uint8Array(pwHash))) ===
                  btoa(String.fromCharCode(...new Uint8Array(refHash)))

  if (!isMatch) {
    await log({ event_type: 'login_fail', result: 'fail', ip_address: ip, user_agent: userAgent })
    // 3회 이상 실패 시 알림
    if (rl.count >= 3) {
      await sendAlertIfNeeded('login_fail', ip, userAgent, { attempts: rl.count })
    }
    // TEMP DEBUG: 배포 확인 후 제거
    return new Response(JSON.stringify({ error: '비밀번호가 올바르지 않습니다', _debug: { pw_len: (password ?? '').length, secret_len: adminPw.length } }), { status: 401, headers })
  }

  const token = await signJWT(makeLoginPayload())
  await log({ event_type: 'login_success', result: 'success', ip_address: ip, user_agent: userAgent })
  return new Response(JSON.stringify({ token }), { status: 200, headers })
})
