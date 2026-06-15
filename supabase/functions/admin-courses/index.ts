import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://esm.sh/zod@3'
import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { verifyJWT, extractBearer } from '../_shared/auth.ts'
import { log } from '../_shared/logger.ts'
import { sendAlertIfNeeded } from '../_shared/alert.ts'
import { getClientIP } from '../_shared/rateLimit.ts'

const patchSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(1).max(100).optional(),
  duration: z.string().trim().min(1).max(50).optional(),
  capacity: z.number().int().positive().max(100000).optional(),
  price: z.number().int().nonnegative().max(1000000000).optional(),
})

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

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('courses')
      .select('id, slug, name, duration, capacity, price')
      .order('id')

    if (error) {
      return new Response(JSON.stringify({ error: '강좌 정보를 불러오지 못했습니다' }), { status: 500, headers })
    }

    await log({ event_type: 'data_read', result: 'success', ip_address: ip, user_agent: ua,
      details: { resource: 'courses' } })
    return new Response(JSON.stringify({ courses: data }), { status: 200, headers })
  }

  if (req.method === 'PATCH') {
    const parsed = patchSchema.safeParse(await req.json().catch(() => null))
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: '강좌 설정값을 확인해주세요' }), { status: 400, headers })
    }

    const { id, ...updates } = parsed.data
    if (Object.keys(updates).length === 0) {
      return new Response(JSON.stringify({ error: '변경할 항목을 입력해주세요' }), { status: 400, headers })
    }

    const { data, error } = await supabase
      .from('courses')
      .update(updates)
      .eq('id', id)
      .select('id, slug, name, duration, capacity, price')
      .single()

    if (error) {
      return new Response(JSON.stringify({ error: '강좌 설정을 저장하지 못했습니다' }), { status: 500, headers })
    }

    await log({ event_type: 'data_update', result: 'success', ip_address: ip, user_agent: ua,
      details: { resource: 'courses', id, changed_fields: Object.keys(updates) } })
    return new Response(JSON.stringify({ course: data }), { status: 200, headers })
  }

  return new Response(JSON.stringify({ error: '지원하지 않는 요청입니다' }), { status: 405, headers })
})

