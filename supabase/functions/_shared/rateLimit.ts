// supabase/functions/_shared/rateLimit.ts
// 작성일: 2026-06-08 | IP별 요청 수 제한.
// 제한 횟수 변경: checkRateLimit 호출부의 maxCount/windowMinutes 수정.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

export interface RateLimitConfig {
  endpoint: string
  maxCount: number
  windowMinutes: number
}

export async function checkRateLimit(
  ip: string,
  config: RateLimitConfig
): Promise<{ blocked: boolean; count: number }> {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )
  const since = new Date(Date.now() - config.windowMinutes * 60 * 1000).toISOString()

  const { count } = await supabase
    .from('rate_limit_log')
    .select('*', { count: 'exact', head: true })
    .eq('endpoint', config.endpoint)
    .eq('ip_address', ip)
    .gte('created_at', since)

  const currentCount = count ?? 0

  await supabase.from('rate_limit_log').insert({
    endpoint: config.endpoint,
    ip_address: ip,
  })

  return { blocked: currentCount >= config.maxCount, count: currentCount + 1 }
}

export function getClientIP(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0].trim()
    ?? req.headers.get('x-real-ip')
    ?? 'unknown'
}
