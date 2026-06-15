-- supabase/migrations/008_fix_has_training_card.sql
-- 작성일: 2026-06-12
-- 006_add_training_card.sql이 원격 DB에 실제로 반영되지 않은 문제 수정
-- (apply 함수가 has_training_card를 INSERT하면서 42703 column does not exist 발생)

ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS has_training_card boolean NOT NULL DEFAULT false;
