-- supabase/migrations/002_security.sql
-- 작성일: 2026-06-08
-- 감사 로그, Rate Limit 테이블, RLS 정책 설정

CREATE TABLE admin_access_log (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  timestamptz NOT NULL    DEFAULT now(),
  event_type  text        NOT NULL    CHECK (event_type IN (
    'login_success','login_fail','logout',
    'idle_timeout','abs_timeout','token_refreshed',
    'token_expired','token_invalid','unauthorized_attempt',
    'rate_limit_exceeded','data_read','data_update'
  )),
  result      text        NOT NULL    CHECK (result IN ('success','fail','blocked')),
  ip_address  text,
  user_agent  text,
  details     jsonb,
  alerted     boolean                 DEFAULT false
);

CREATE TABLE rate_limit_log (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at    timestamptz NOT NULL    DEFAULT now(),
  endpoint      text        NOT NULL,
  ip_address    text        NOT NULL,
  attempt_count int                     DEFAULT 1
);

-- RLS: courses는 누구나 읽기 가능 (강좌 목록 표시용)
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "courses_public_read" ON courses FOR SELECT USING (true);

-- RLS: 나머지 테이블은 anon 전면 차단 (Edge Function만 service_role로 접근)
ALTER TABLE applications    ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_access_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limit_log   ENABLE ROW LEVEL SECURITY;

-- Rate Limit 체크 쿼리 (ip_address + endpoint + created_at 필터) 성능 인덱스
CREATE INDEX idx_rate_limit_ip_endpoint ON rate_limit_log (ip_address, endpoint, created_at DESC);
