-- supabase/migrations/006_add_training_card.sql
-- 작성일: 2026-06-12
-- 신청자의 내일배움카드 소지 여부 저장

ALTER TABLE applications
  ADD COLUMN has_training_card boolean NOT NULL DEFAULT false;
