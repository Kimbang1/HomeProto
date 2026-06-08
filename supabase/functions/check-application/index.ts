// supabase/functions/check-application/index.ts
// 작성일: 2026-06-08
// 사용자 신청 확인: 이름+전화번호로 조회. 민감정보 마스킹 후 반환.
// 타이밍 공격 방지: 레코드 유무와 무관하게 200ms 지연 후 응답.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://esm.sh/zod@3'
import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { checkRateLimit, getClientIP } from '../_shared/rateLimit.ts'

const schema = z.object({
  name:  z.string().min(1).max(50),
  phone: z.string().regex(/^010-\d{4}-\d{4}$/),
})

function maskPhone(phone: string): string {
  return phone.replace(/^(010)-(\d{4})-(\d{4})$/, '$1-****-$3')
}

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip      = getClientIP(req)
  const headers = { ...corsHeaders(req), 'Content-Type': 'application/json' }
  const start   = Date.now()

  const rl = await checkRateLimit(ip, { endpoint: 'check-application', maxCount: 10, windowMinutes: 60 })
  if (rl.blocked) {
    return new Response(JSON.stringify({ error: '잠시 후 다시 시도해주세요' }), { status: 429, headers })
  }

  const body   = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: '이름과 전화번호를 확인해주세요' }), { status: 400, headers })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const { data } = await supabase
    .from('applications')
    .select('id, created_at, status, courses(name)')
    .eq('name', parsed.data.name)
    .eq('phone', parsed.data.phone)
    .order('created_at', { ascending: false })

  // 타이밍 공격 방지: 항상 200ms 이상 소요되도록 대기
  const elapsed = Date.now() - start
  if (elapsed < 200) await new Promise(r => setTimeout(r, 200 - elapsed))

  if (!data || data.length === 0) {
    return new Response(
      JSON.stringify({ found: false, message: '신청 내역을 찾을 수 없습니다' }),
      { status: 200, headers }
    )
  }

  const results = data.map(row => ({
    id:         row.id,
    course:     (row.courses as { name: string }).name,
    created_at: row.created_at,
    status:     row.status,
    phone:      maskPhone(parsed.data.phone),
  }))

  return new Response(JSON.stringify({ found: true, applications: results }), { status: 200, headers })
})
