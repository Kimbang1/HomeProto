// supabase/functions/admin-logout/index.ts
// 작성일: 2026-06-08
// 로그아웃 감사 기록. 클라이언트에서 토큰 삭제 전 호출.

import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { verifyJWT, extractBearer } from '../_shared/auth.ts'
import { log } from '../_shared/logger.ts'
import { getClientIP } from '../_shared/rateLimit.ts'

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip      = getClientIP(req)
  const ua      = req.headers.get('user-agent') ?? ''
  const headers = { ...corsHeaders(req), 'Content-Type': 'application/json' }

  const raw     = extractBearer(req)
  const payload = raw ? await verifyJWT(raw) : null

  await log({
    event_type: 'logout',
    result:     'success',
    ip_address: ip,
    user_agent: ua,
    details:    payload ? { role: payload.role } : { note: 'no_valid_token' },
  })

  return new Response(JSON.stringify({ ok: true }), { status: 200, headers })
})
