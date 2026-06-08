-- supabase/migrations/001_schema.sql
-- 작성일: 2026-06-08
-- 강좌 테이블과 수강신청 테이블 생성

CREATE TABLE courses (
  id   smallint PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name text NOT NULL
);

INSERT INTO courses VALUES
  (1, 'computer', '컴퓨터 활용'),
  (2, 'figma',    'Figma UI/UX'),
  (3, 'tax',      '전산세무'),
  (4, 'video',    '영상반');

CREATE TABLE applications (
  id                  uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at          timestamptz NOT NULL    DEFAULT now(),
  course_id           smallint    NOT NULL    REFERENCES courses(id),
  name                text        NOT NULL    CHECK (char_length(name) <= 50),
  birth_date          date        NOT NULL,
  gender              text        NOT NULL    CHECK (gender IN ('남', '여')),
  phone               text        NOT NULL,
  address             text        NOT NULL    CHECK (char_length(address) <= 100),
  military            text                    CHECK (military IN ('해당없음','복무중','복무완료','면제')),
  national_employment boolean     NOT NULL    DEFAULT false,
  employment_hours    text        NOT NULL    CHECK (employment_hours IN ('무직','15시간미만','15시간이상')),
  motivation          text                    CHECK (char_length(motivation) <= 1000),
  privacy_agreed      boolean     NOT NULL    DEFAULT false,
  status              text        NOT NULL    DEFAULT '접수' CHECK (status IN ('접수','상담예정','상담완료')),
  memo                text,
  kakao_link          text,
  CONSTRAINT unique_phone_course UNIQUE (phone, course_id)
);

-- 관리자 강좌별 필터 조회 성능을 위한 인덱스
CREATE INDEX idx_applications_course_id ON applications (course_id);
