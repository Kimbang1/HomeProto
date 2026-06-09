// supabase/functions/_shared/logger.ts
// 작성일: 2026-06-08 | admin_access_log 테이블에 모든 접근 시도 기록.
// 이벤트 유형 추가 시 DB 마이그레이션과 event_type CHECK 제약도 함께 수정.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

export type EventType =
  | 'login_success' | 'login_fail' | 'logout'
  | 'idle_timeout'  | 'abs_timeout' | 'token_refreshed'
  | 'token_expired' | 'token_invalid' | 'unauthorized_attempt'
  | 'rate_limit_exceeded' | 'data_read' | 'data_update' | 'data_purged'

export type Result = 'success' | 'fail' | 'blocked'

export interface LogEntry {
  event_type: EventType
  result: Result
  ip_address?: string
  user_agent?: string
  details?: Record<string, unknown>
}

export async function log(entry: LogEntry): Promise<void> {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )
  await supabase.from('admin_access_log').insert(entry).then(null, () => {})
}
