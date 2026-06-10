-- supabase/migrations/004_admin_consultations.sql
-- 작성일: 2026-06-10
-- 상담 일정 관리: applications에 상담 예정일 컬럼 추가, 상담 이력 테이블 생성

ALTER TABLE applications ADD COLUMN scheduled_date date;

CREATE TABLE consultation_logs (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid        NOT NULL    REFERENCES applications(id) ON DELETE CASCADE,
  content        text        NOT NULL    CHECK (char_length(content) <= 2000),
  created_at     timestamptz NOT NULL    DEFAULT now()
);

-- 신청 건별 상담 이력 조회 성능을 위한 인덱스
CREATE INDEX idx_consultation_logs_application_id ON consultation_logs (application_id);

-- RLS: anon 전면 차단 (Edge Function만 service_role로 접근)
ALTER TABLE consultation_logs ENABLE ROW LEVEL SECURITY;
