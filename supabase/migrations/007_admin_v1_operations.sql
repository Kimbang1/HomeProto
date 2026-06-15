-- EduAdmin ver_1 운영 데이터 확장

ALTER TABLE courses
  ADD COLUMN duration text NOT NULL DEFAULT '',
  ADD COLUMN capacity integer NOT NULL DEFAULT 30 CHECK (capacity > 0),
  ADD COLUMN price integer NOT NULL DEFAULT 0 CHECK (price >= 0);

UPDATE courses
SET duration = CASE id
  WHEN 1 THEN '3개월'
  WHEN 2 THEN '3개월'
  WHEN 3 THEN '4개월'
  WHEN 4 THEN '2개월'
  ELSE duration
END;

ALTER TABLE applications
  ADD COLUMN enrollment_status text NOT NULL DEFAULT '미등록'
    CHECK (enrollment_status IN ('미등록', '등록', '취소')),
  ADD COLUMN registered_at timestamptz,
  ADD COLUMN registered_price integer CHECK (registered_price >= 0);

CREATE INDEX idx_applications_registered_at
  ON applications (registered_at)
  WHERE registered_at IS NOT NULL;

