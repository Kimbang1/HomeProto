// supabase/functions/apply/index.ts
// 작성일: 2026-06-08
// 수강신청 처리: Zod 검증 → Supabase INSERT → Google Sheets 동기화.
// Rate Limit: IP당 3회/시간.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://esm.sh/zod@3'
import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { checkRateLimit, getClientIP } from '../_shared/rateLimit.ts'

const schema = z.object({
  course_id:           z.number().int().min(1).max(4),
  name:                z.string().min(1).max(50),
  birth_date:          z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  gender:              z.enum(['남', '여']),
  phone:               z.string().regex(/^010-\d{4}-\d{4}$/),
  address:             z.string().min(1).max(100),
  military:            z.enum(['해당없음','복무중','복무완료','면제']).nullable().optional(),
  has_training_card:   z.boolean(),
  national_employment: z.boolean(),
  employment_hours:    z.enum(['무직','15시간미만','15시간이상']),
  motivation:          z.string().max(1000).optional(),
  privacy_agreed:      z.literal(true, { errorMap: () => ({ message: '개인정보 수집·이용에 동의해야 합니다' }) }),
})

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip      = getClientIP(req)
  const headers = { ...corsHeaders(req), 'Content-Type': 'application/json' }

  const rl = await checkRateLimit(ip, { endpoint: 'apply', maxCount: 3, windowMinutes: 60 })
  if (rl.blocked) {
    return new Response(JSON.stringify({ error: '잠시 후 다시 시도해주세요' }), { status: 429, headers })
  }

  const body   = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: '입력값을 확인해주세요', details: parsed.error.flatten().fieldErrors }),
      { status: 400, headers }
    )
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const { data, error } = await supabase
    .from('applications')
    .insert(parsed.data)
    .select('id')
    .single()

  if (error) {
    if (error.code === '23505') {
      return new Response(JSON.stringify({ error: '이미 해당 강좌에 신청하셨습니다' }), { status: 409, headers })
    }
    return new Response(JSON.stringify({ error: '신청 처리 중 오류가 발생했습니다' }), { status: 500, headers })
  }

  // Google Sheets 동기화 (실패해도 신청은 완료로 처리)
  const sheetsUrl    = Deno.env.get('SHEETS_WEBHOOK_URL')
  const sheetsSecret = Deno.env.get('SHEETS_WEBHOOK_SECRET')
  if (sheetsUrl && sheetsSecret) {
    const _ts      = Date.now()
    const payload  = { ...parsed.data, id: data.id, _ts }
    const bodyStr  = JSON.stringify(payload)
    // 재전송 공격 방지: HMAC-SHA256 서명을 body에 포함
    const sigKey   = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(sheetsSecret),
      { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    )
    const sigBuf   = await crypto.subtle.sign('HMAC', sigKey, new TextEncoder().encode(bodyStr))
    const _sig     = Array.from(new Uint8Array(sigBuf))
      .map(b => b.toString(16).padStart(2, '0')).join('')
    await fetch(sheetsUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, _sig }),
    }).catch(() => {})
  }

  return new Response(JSON.stringify({ id: data.id }), { status: 201, headers })
})
