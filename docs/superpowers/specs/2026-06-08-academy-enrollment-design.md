# 학원 수강신청 사이트 설계 문서

**작성일**: 2026-06-08  
**최종수정**: 2026-06-08 (보안 아키텍처 개편)  
**상태**: 승인됨  
**기술스택**: React (Vite) + Supabase Edge Functions + Google Sheets + Vercel

---

## 1. 프로젝트 개요

학원 개강 강좌 홍보 및 수강 신청 웹사이트.  
프론트엔드는 DB에 직접 접근하지 않고, **모든 데이터 처리는 Edge Function을 통해서만** 이루어진다.

**강좌 4종**: 컴퓨터활용 / Figma UI/UX / 전산세무 / 영상반

---

## 2. 전체 아키텍처

```
[사용자 화면]          [관리자 화면]
     │                      │
     │  HTTP 요청           │  HTTP 요청 + x-admin-password 헤더
     ▼                      ▼
┌─────────────────────────────────────────┐
│        Supabase Edge Functions          │
│  (검증 · 권한확인 · 비즈니스 로직)      │
│                                         │
│  apply            check-application     │
│  admin (GET)      admin (PATCH)         │
└────────────────┬────────────────────────┘
                 │  service_role 키 (서버 내부)
        ┌────────┴────────┐
        ▼                 ▼
  [Supabase DB]    [Google Apps Script]
  (원본 저장)       (Sheets 자동 기록)
```

**핵심 원칙**: 프론트엔드의 Supabase anon 키는 Edge Function 호출 권한만 가짐.  
DB 읽기/쓰기는 100% Edge Function 내부에서 service_role 키로 처리.

---

## 3. 페이지 구성

| 경로 | 대상 | 설명 |
|------|------|------|
| `/` | 일반 사용자 | 강좌 홍보 + 수강신청 버튼 |
| `/confirm` | 일반 사용자 | 본인 신청 확인 (이름 + 전화번호 조회) |
| `/admin` | 관리자 | 신청자 목록 · 상태관리 · 메모 · 카카오톡 연결 |

---

## 4. Edge Function 명세

### 4-1. `apply` — 수강신청 처리

```
POST /functions/v1/apply
Content-Type: application/json

Body: { course_id, name, birth_date, gender, phone, address,
        military, national_employment, employment_hours,
        motivation, privacy_agreed }
```

| 단계 | 내용 |
|------|------|
| 1. 입력 검증 | Zod 스키마로 모든 필드 타입·형식·범위 검증 |
| 2. 동의 확인 | `privacy_agreed === true` 아니면 즉시 거부 |
| 3. DB 저장 | service_role 클라이언트로 `applications` INSERT |
| 4. Sheets 동기화 | Google Apps Script Web App POST 호출 |
| 5. 응답 | 성공 시 신청 ID만 반환 (개인정보 미포함) |

---

### 4-2. `check-application` — 사용자 신청 확인

```
POST /functions/v1/check-application
Content-Type: application/json

Body: { name, phone }
```

| 단계 | 내용 |
|------|------|
| 1. 입력 검증 | 이름 + 전화번호 형식 확인 |
| 2. DB 조회 | name + phone 일치 레코드 조회 |
| 3. 마스킹 | 전화번호 `010-****-5678` 형태로 가공 |
| 4. 응답 | 강좌명, 신청일, 상담상태만 반환 (주소·병역 등 민감정보 제외) |

---

### 4-3. `admin` — 관리자 데이터 조회 및 수정

```
GET  /functions/v1/admin   헤더: x-admin-password: {비밀번호}
PATCH /functions/v1/admin  헤더: x-admin-password: {비밀번호}
                           Body: { id, status?, memo?, kakao_link? }
```

| 단계 | 내용 |
|------|------|
| 1. 권한 확인 | `x-admin-password` 헤더 값과 `ADMIN_PASSWORD` 시크릿 비교 |
| 2. 불일치 시 | 401 반환, 사유 없이 종료 |
| 3. GET | 강좌별 필터, 신청일 역순 전체 목록 반환 |
| 4. PATCH | status / memo / kakao_link 부분 업데이트 |

---

## 5. 데이터 모델 (Supabase)

### `courses` 테이블

| 컬럼 | 타입 | 제약 |
|------|------|------|
| `id` | smallint PK | 1,2,3,4 |
| `slug` | text UNIQUE NOT NULL | `'computer'`, `'figma'`, `'tax'`, `'video'` |
| `name` | text NOT NULL | 화면 표시명 |

### `applications` 테이블

| 컬럼 | 타입 | 제약 |
|------|------|------|
| `id` | uuid PK | DEFAULT gen_random_uuid() |
| `created_at` | timestamptz | DEFAULT now() |
| `course_id` | smallint FK | → courses.id NOT NULL |
| `name` | text | NOT NULL |
| `birth_date` | date | NOT NULL |
| `gender` | text | CHECK IN ('남','여') NOT NULL |
| `phone` | text | NOT NULL |
| `address` | text | NOT NULL |
| `military` | text | CHECK IN ('해당없음','복무중','복무완료','면제'), NULL 허용 |
| `national_employment` | boolean | NOT NULL DEFAULT false |
| `employment_hours` | text | CHECK IN ('무직','15시간미만','15시간이상') NOT NULL |
| `motivation` | text | |
| `privacy_agreed` | boolean | NOT NULL DEFAULT false |
| `status` | text | CHECK IN ('접수','상담예정','상담완료') DEFAULT '접수' |
| `memo` | text | |
| `kakao_link` | text | |

### RLS 정책

| 테이블 | anon 권한 |
|--------|-----------|
| `courses` | SELECT만 허용 (강좌 목록 표시용) |
| `applications` | 전체 차단 (Edge Function만 접근) |

---

## 6. 신청 폼 필드 명세

**항상 표시**
- 이름 (text, required)
- 생년월일 (date, required)
- 성별 (라디오: 남/여, required)
- 전화번호 (tel, 형식: 010-0000-0000, required)
- 주거지 (text, required)
- 국민취업제도 참여 여부 (체크박스)
- 근로여부 (라디오: 무직 / 15시간 미만 / 15시간 이상)
- 지원동기 (textarea)
- 개인정보 수집·이용 동의 (체크박스 + 법적 설명문, required)

**성별 = 남 일 때만 표시**
- 병역사항 (라디오: 해당없음 / 복무중 / 복무완료 / 면제)

---

## 7. 개인정보보호법 동의서 필수 기재 내용

모달 내 동의 체크박스 위에 아래 내용을 명시해야 법적 요건 충족 (개인정보보호법 제15조).

| 항목 | 내용 |
|------|------|
| 수집·이용 목적 | 수강 상담 및 교육과정 등록 처리 |
| 수집 항목 | 이름, 생년월일, 성별, 전화번호, 주거지, 병역(해당자), 취업상태, 지원동기 |
| 보유·이용 기간 | 상담 완료 후 1년, 이후 즉시 파기 |
| 제3자 제공 | 없음 |
| 동의 거부 권리 | 동의 거부 가능, 단 수강 신청 불가 |

---

## 8. 관리자 페이지 기능

- **접근**: `x-admin-password` 헤더로 Edge Function에서 검증
- **신청자 목록**: 강좌별 필터, 신청일 역순
- **상담 상태 변경**: 접수 → 상담예정 → 상담완료
- **메모 입력**: 신청자별 자유 텍스트
- **전화번호 마스킹**: 목록에서 `010-****-5678`, 상세보기에서 전체 노출
- **카카오톡 연결**: 링크 저장 + 새 탭 열기

---

## 9. 파일 구조

```
HomeProto/
├── public/
├── src/
│   ├── data/
│   │   └── courses.js           # ★ 비개발자 수정 포인트
│   ├── components/
│   │   ├── CourseCard.jsx        # 강좌 카드 (재사용)
│   │   ├── ApplyModal.jsx        # 수강신청 모달
│   │   └── FormField.jsx         # 폼 입력 공통 컴포넌트 (재사용)
│   ├── pages/
│   │   ├── Home.jsx              # 메인 홍보 페이지
│   │   ├── Confirm.jsx           # 신청확인 페이지 (이름+전화번호 조회)
│   │   └── Admin.jsx             # 관리자 페이지
│   ├── lib/
│   │   └── api.js                # Edge Function 호출 래퍼 (fetch 중앙화)
│   ├── App.jsx                   # 라우팅
│   └── main.jsx                  # 진입점
├── supabase/
│   └── functions/
│       ├── apply/
│       │   └── index.ts          # 수강신청 처리
│       ├── check-application/
│       │   └── index.ts          # 사용자 신청 확인
│       └── admin/
│           └── index.ts          # 관리자 조회·수정
├── .env.example
├── README.md
└── vite.config.js
```

**변경**: `lib/supabase.js`, `lib/sheetsSync.js` 제거 → `lib/api.js` 단일 파일로 통합  
(프론트는 Edge Function URL만 호출하면 되므로 Supabase 클라이언트 불필요)

---

## 10. 환경변수 목록

**Vercel 환경변수** (프론트엔드)

```
VITE_SUPABASE_URL=           # Edge Function 호출 기준 URL
VITE_SUPABASE_ANON_KEY=      # Edge Function 호출 권한만 (DB 접근 불가)
VITE_ADMIN_PASSWORD=         # 관리자 페이지 UI 게이트 (Edge Function 2중 검증)
```

**Supabase Edge Function Secrets** (서버사이드 전용, 절대 VITE_ 접두어 금지)

```
SUPABASE_SERVICE_ROLE_KEY=   # DB 직접 접근용 (서버 내부에서만 사용)
ADMIN_PASSWORD=              # 관리자 검증 (VITE_ADMIN_PASSWORD와 동일값)
SHEETS_WEBHOOK_URL=          # Google Apps Script Web App URL
```

> Supabase 대시보드 → Edge Functions → Secrets 에서 설정

---

## 11. 비개발자 수정 가이드

| 수정 내용 | 수정 위치 | 난이도 |
|-----------|-----------|--------|
| 강좌 홍보 문구/일정/금액 변경 | `src/data/courses.js` | ★☆☆ |
| 관리자 비밀번호 변경 | Vercel 환경변수 + Supabase Secrets | ★★☆ |
| 개인정보 동의 문구 변경 | `src/components/ApplyModal.jsx` | ★☆☆ |
| 새 강좌 추가 | `courses.js` + Supabase courses 테이블 1행 추가 | ★★☆ |

---

## 12. 개발 단계

1. Vite + React 프로젝트 초기화
2. Supabase 프로젝트 생성 + 마이그레이션 + RLS 정책 설정
3. Edge Function 3종 작성 (apply / check-application / admin)
4. 메인 페이지 (CourseCard, ApplyModal, FormField)
5. 신청확인 페이지 (Confirm)
6. 관리자 페이지 (Admin)
7. Google Apps Script 작성 + Edge Function 연동
8. 반응형 스타일 적용
9. Vercel 배포 + 환경변수 설정
