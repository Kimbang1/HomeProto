-- supabase/migrations/005_consultation_date.sql
-- 작성일: 2026-06-10
-- 상담 이력에 상담 날짜(consultation_date) 컬럼 추가. 기존 행은 created_at의 날짜로 백필.

ALTER TABLE consultation_logs ADD COLUMN consultation_date date;

UPDATE consultation_logs SET consultation_date = created_at::date WHERE consultation_date IS NULL;

ALTER TABLE consultation_logs ALTER COLUMN consultation_date SET NOT NULL;
ALTER TABLE consultation_logs ALTER COLUMN consultation_date SET DEFAULT CURRENT_DATE;
