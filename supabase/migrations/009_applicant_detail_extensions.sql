-- supabase/migrations/009_applicant_detail_extensions.sql
-- 작성일: 2026-06-15
-- 신청자 상세 정보 재설계: 블랙리스트, 등록 예정일, 재전화문의 이력 추가

ALTER TABLE applications ADD COLUMN is_blacklisted boolean NOT NULL DEFAULT false;
ALTER TABLE applications ADD COLUMN blacklist_reason text CHECK (char_length(blacklist_reason) <= 500);
ALTER TABLE applications ADD COLUMN enrollment_date date;

-- 블랙리스트 모아보기 조회를 위한 부분 인덱스
CREATE INDEX idx_applications_is_blacklisted ON applications (is_blacklisted) WHERE is_blacklisted = true;

CREATE TABLE callback_logs (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid        NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  callback_date  date        NOT NULL,
  memo           text        NOT NULL CHECK (char_length(memo) <= 2000),
  created_at     timestamptz NOT NULL DEFAULT now()
);

-- 신청 건별 재전화문의 이력 조회 성능을 위한 인덱스
CREATE INDEX idx_callback_logs_application_id ON callback_logs (application_id);

-- RLS: anon 접근 차단 (Edge Function의 service_role만 접근)
ALTER TABLE callback_logs ENABLE ROW LEVEL SECURITY;
