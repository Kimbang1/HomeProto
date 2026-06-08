-- supabase/migrations/003_cron.sql
-- 작성일: 2026-06-08
-- 개인정보보호법 준수: 상담 완료 후 1년 경과 데이터 자동 파기.
-- 실행 주기 변경: cron.schedule 첫 번째 인수(크론 표현식) 수정.
-- 보유 기간 변경: INTERVAL '1 year' 값 수정.

-- admin_access_log의 event_type CHECK 제약에 data_purged 추가
ALTER TABLE admin_access_log DROP CONSTRAINT IF EXISTS admin_access_log_event_type_check;
ALTER TABLE admin_access_log ADD CONSTRAINT admin_access_log_event_type_check
  CHECK (event_type IN (
    'login_success','login_fail','logout',
    'idle_timeout','abs_timeout','token_refreshed',
    'token_expired','token_invalid','unauthorized_attempt',
    'rate_limit_exceeded','data_read','data_update','data_purged'
  ));

-- pg_cron 확장 활성화 (Supabase에서 기본 제공)
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- 매일 오전 3시 (KST = UTC 18:00) 실행
SELECT cron.schedule(
  'purge-rate-limit-log',
  '30 18 * * *',  -- KST 03:30
  $$
    DELETE FROM rate_limit_log WHERE created_at < now() - INTERVAL '7 days';
  $$
);

SELECT cron.schedule(
  'purge-access-log',
  '45 18 * * *',  -- KST 03:45
  $$
    DELETE FROM admin_access_log WHERE created_at < now() - INTERVAL '90 days';
  $$
);

SELECT cron.schedule(
  'purge-expired-applications',
  '0 18 * * *',
  $$
    WITH deleted AS (
      DELETE FROM applications
      WHERE status = '상담완료'
        AND created_at < now() - INTERVAL '1 year'
      RETURNING id
    )
    INSERT INTO admin_access_log (event_type, result, details)
    SELECT
      'data_purged',
      'success',
      jsonb_build_object('purged_count', count(*), 'purged_at', now())
    FROM deleted;
  $$
);
