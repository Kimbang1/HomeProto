# 학원 수강신청 사이트 설계 문서

**작성일**: 2026-06-08  
**최종수정**: 2026-06-08 (JWT 세션·감사로그·보안알림 추가)  
**상태**: 승인됨  
**기술스택**: React (Vite) + Supabase Edge Functions + Google Sheets + Vercel

---

## 1. 프로젝트 개요

학원 개강 강좌 홍보 및 수강 신청 웹사이트.  
프론트엔드는 DB에 직접 접근하지 않고, **모든 데이터 처리는 Edge Function을 통해서만** 이루어진다.  
DB에 대한 모든 접근 시도는 감사 로그에 기록되며, 비인가 접근 시 Slack/Discord로 즉시 알림 발송.

**강좌 4종**: 컴퓨터활용 / Figma UI/UX / 전산세무 / 영상반

---

## 2. 전체 아키텍처

```
[사용자 화면]              [관리자 화면]
      │                         │
      │ HTTP 요청               │ Authorization: Bearer {JWT}
      ▼                         ▼
┌──────────────────────────────────────────────────┐
│               Supabase Edge Functions            │
│                                                  │
│  apply           check-application               │
│  admin-login     admin (GET/PATCH)               │
│                                                  │
│  [모든 함수] → admin_access_log 기록             │
│  [비인가 탐지] → Slack/Discord 웹훅 알림         │
└──────────────────┬───────────────────────────────┘
                   │  service_role 키 (서버 내부)
        ┌──────────┴──────────┐
        ▼                     ▼
  [Supabase DB]        [Google Apps Script]
  (원본 저장)           (Sheets 자동 기록)
        │
        ▼
  [admin_access_log]   ← 모든 접근 시도 영구 기록
```

**핵심 보안 원칙**
- 프론트 → DB 직접 접근 없음
- 관리자 인증: 비밀번호는 로그인 1회만, 이후 2시간 유효 JWT 사용
- DB 접근 모든 시도: 성공·실패·차단 구분하여 감사 로그 기록
- 비인가 접근: 즉시 Slack/Discord 웹훅 알림

---

## 3. 페이지 구성

| 경로 | 대상 | 설명 |
|------|------|------|
| `/` | 일반 사용자 | 강좌 홍보 + 수강신청 버튼 |
| `/confirm` | 일반 사용자 | 본인 신청 확인 (이름 + 전화번호 조회) |
| `/admin` | 관리자 | 신청자 목록 · 상태관리 · 메모 · 카카오톡 연결 |

---

## 4. Edge Function 명세

### 4-1. `admin-login` — 관리자 인증 및 JWT 발급 ★신규

```
POST /functions/v1/admin-login
Body: { password }
```

| 단계 | 내용 |
|------|------|
| 1. Rate Limit 확인 | IP당 5회/10분 초과 시 429, 15분 잠금, **알림 발송** |
| 2. 비밀번호 비교 | `timingSafeEqual`로 상수시간 비교 (타이밍 공격 방지) |
| 3-A. 성공 | `login_success` 로그 기록 → JWT 서명 후 반환 |
| 3-B. 실패 | `login_fail` 로그 기록 → 3회 연속 실패 시 **알림 발송** |
| 4. 응답 | `{ token: "eyJ..." }` — 프론트는 sessionStorage에 저장 |

**JWT Payload 구조**
```json
{
  "role": "admin",
  "iat": 1234567890,      // 최초 로그인 시각 (변경 불가)
  "abs_exp": 1234567890,  // iat + 7200 (절대 만료: 2시간, 갱신 불가)
  "exp": 1234567890       // 마지막 활동 시각 + 1200 (슬라이딩 20분)
}
```

**세션 동작 원칙**
- `exp` = 마지막 활동 시점 + 20분 (활동할 때마다 갱신)
- `abs_exp` = 최초 로그인 + 2시간 (절대 한계, 갱신 불가)
- 20분 무활동 → `exp` 초과 → 자동 로그아웃
- 2시간 연속 사용 → `abs_exp` 초과 → 강제 재로그인

---

### 4-1-B. `admin-refresh` — JWT 슬라이딩 갱신 ★신규

```
POST /functions/v1/admin-refresh
헤더: Authorization: Bearer {현재 JWT}
```

| 단계 | 내용 |
|------|------|
| 1. JWT 서명 검증 | 위조·변조 확인 |
| 2. `abs_exp` 확인 | 절대 만료(2시간) 초과 시 → 401, 재로그인 강제 |
| 3. `exp` 확인 | 이미 20분 초과(idle timeout) 시 → 401 + `idle_timeout` 로그 |
| 4. 갱신 | 새 `exp = now + 1200`, `abs_exp`·`iat` 유지 → 새 JWT 발급 |
| 5. 응답 | `{ token: "eyJ..." }` — 프론트가 sessionStorage 덮어쓰기 |

---

### 4-2. `apply` — 수강신청 처리

```
POST /functions/v1/apply
Body: { course_id, name, birth_date, gender, phone, address,
        military, national_employment, employment_hours,
        motivation, privacy_agreed }
```

| 단계 | 내용 |
|------|------|
| 1. Rate Limit | IP당 3회/시간 초과 시 429 |
| 2. CORS 검증 | 허용 도메인만 통과 |
| 3. Zod 검증 | 타입·형식·범위 전체 검증, 실패 시 400 |
| 4. 동의 확인 | `privacy_agreed !== true` → 즉시 거부 |
| 5. 중복 확인 | (phone, course_id) 동일 신청 존재 시 409 |
| 6. DB 저장 | service_role로 INSERT |
| 7. Sheets 동기화 | `x-webhook-secret` 헤더 포함하여 Apps Script 호출 |
| 8. 응답 | 신청 ID만 반환 (개인정보 미포함) |

---

### 4-3. `check-application` — 사용자 신청 확인

```
POST /functions/v1/check-application
Body: { name, phone }
```

| 단계 | 내용 |
|------|------|
| 1. Rate Limit | IP당 10회/시간 |
| 2. Zod 검증 | 이름·전화번호 형식 |
| 3. DB 조회 | name + phone 일치 레코드 조회 |
| 4. 지연 응답 | 레코드 유무와 관계없이 **항상 동일 시간 후 응답** (타이밍 공격 방지) |
| 5. 마스킹 | 전화번호 `010-****-5678` 가공 |
| 6. 응답 | 강좌명, 신청일, 상담상태만 반환 (주소·병역 등 민감정보 제외) |

---

### 4-4. `admin` — 관리자 데이터 조회·수정

```
GET   /functions/v1/admin   헤더: Authorization: Bearer {JWT}
PATCH /functions/v1/admin   헤더: Authorization: Bearer {JWT}
                            Body: { id, status?, memo?, kakao_link? }
```

| 단계 | 내용 |
|------|------|
| 1. JWT 검증 | 서명 확인 + 만료 시간 확인 |
| 2-A. JWT 없음 | `unauthorized_attempt` 로그 + **알림 발송** → 401 |
| 2-B. JWT 위조·만료 | `token_invalid` 또는 `token_expired` 로그 + 위조 시 **알림 발송** → 401 |
| 3. GET | `data_read` 로그 (필터 조건 포함) → 강좌별 목록 반환 |
| 4. PATCH | `data_update` 로그 (변경 필드·값 포함) → 부분 업데이트 |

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

**추가 제약**
```sql
CONSTRAINT unique_phone_course UNIQUE (phone, course_id)
```

### `admin_access_log` 테이블 ★신규 — 감사 로그

| 컬럼 | 타입 | 설명 |
|------|------|------|
| `id` | uuid PK | DEFAULT gen_random_uuid() |
| `created_at` | timestamptz | DEFAULT now() |
| `event_type` | text | 아래 이벤트 목록 참고 |
| `result` | text | CHECK IN ('success','fail','blocked') |
| `ip_address` | text | 요청 IP |
| `user_agent` | text | 브라우저/클라이언트 정보 |
| `details` | jsonb | 이벤트별 추가 정보 (필터, 변경 필드 등) |
| `alerted` | boolean | 알림 발송 여부 DEFAULT false |

**기록되는 이벤트 목록**

| event_type | 발생 시점 | 알림 발송 |
|------------|-----------|-----------|
| `login_success` | 로그인 성공 | 없음 |
| `login_fail` | 비밀번호 오류 | 3회 연속 시 발송 |
| `logout` | 관리자 직접 로그아웃 | 없음 |
| `idle_timeout` | 20분 무활동 자동 로그아웃 | 없음 (정상 동작) |
| `abs_timeout` | 2시간 절대 만료 강제 로그아웃 | 없음 (정상 동작) |
| `token_refreshed` | 활동 감지 → JWT 슬라이딩 갱신 | 없음 |
| `token_expired` | 만료 후 재사용 시도 | 없음 |
| `token_invalid` | 서명 불일치 JWT | 즉시 발송 |
| `unauthorized_attempt` | JWT 없이 admin 접근 | 즉시 발송 |
| `rate_limit_exceeded` | Rate Limit 초과 | 즉시 발송 |
| `data_read` | 관리자 목록 조회 | 없음 |
| `data_update` | 상태·메모·카톡링크 수정 | 없음 |

### `rate_limit_log` 테이블 ★신규

| 컬럼 | 타입 | 설명 |
|------|------|------|
| `id` | uuid PK | |
| `created_at` | timestamptz | DEFAULT now() |
| `endpoint` | text | 'admin-login', 'apply', 'check-application' |
| `ip_address` | text | |
| `attempt_count` | int | DEFAULT 1 |

### RLS 정책

| 테이블 | anon 권한 |
|--------|-----------|
| `courses` | SELECT만 허용 |
| `applications` | 전체 차단 |
| `admin_access_log` | 전체 차단 |
| `rate_limit_log` | 전체 차단 |

---

## 6. 비인가 접근 알림 시스템 ★신규

### 알림 채널: Slack / Discord 웹훅

알림 발송 조건 (Edge Function 내부에서 판단):

| 조건 | 심각도 | 알림 내용 |
|------|--------|-----------|
| 로그인 실패 3회 연속 | 🟡 경고 | IP, 시각, 시도 횟수 |
| Rate Limit 초과 | 🟡 경고 | IP, 엔드포인트, 시각 |
| JWT 위조 토큰 사용 | 🔴 위험 | IP, user-agent, 시각 |
| JWT 없이 admin 접근 | 🟡 경고 | IP, 요청 경로, 시각 |

**Slack/Discord 메시지 형식**
```
🚨 [학원 시스템 보안 알림]

유형: JWT 위조 토큰 사용 시도
시각: 2026-06-08 14:32:11 (KST)
IP:   123.456.789.0
기기: Mozilla/5.0 Chrome/124...

→ 즉시 관리자 비밀번호 변경 권장
→ Supabase 대시보드에서 상세 로그 확인 가능
```

### 알림 발송 로직 위치

모든 Edge Function 내부에 `sendAlert(event)` 헬퍼 함수 포함.  
`admin_access_log`에 기록 후 조건 충족 시 웹훅 POST 호출.

---

## 7. 신청 폼 필드 명세

**항상 표시**
- 이름 (text, required, max 50자)
- 생년월일 (date, required)
- 성별 (라디오: 남/여, required)
- 전화번호 (tel, 형식: 010-0000-0000, required)
- 주거지 (text, required, max 100자)
- 국민취업제도 참여 여부 (체크박스)
- 근로여부 (라디오: 무직 / 15시간 미만 / 15시간 이상)
- 지원동기 (textarea, max 1000자)
- 개인정보 수집·이용 동의 (체크박스 + 법적 설명문, required)

**성별 = 남 일 때만 표시**
- 병역사항 (라디오: 해당없음 / 복무중 / 복무완료 / 면제)

---

## 8. 개인정보보호법 동의서 필수 기재 내용

모달 내 동의 체크박스 위에 아래 내용 명시 (개인정보보호법 제15조).

| 항목 | 내용 |
|------|------|
| 수집·이용 목적 | 수강 상담 및 교육과정 등록 처리 |
| 수집 항목 | 이름, 생년월일, 성별, 전화번호, 주거지, 병역(해당자), 취업상태, 지원동기 |
| 보유·이용 기간 | 상담 완료 후 1년, 이후 즉시 파기 |
| 제3자 제공 | 없음 |
| 동의 거부 권리 | 동의 거부 가능, 단 수강 신청 불가 |

---

## 9. 관리자 페이지 기능

- **로그인**: 비밀번호 입력 → JWT 발급 → sessionStorage 저장
- **슬라이딩 세션**: 클릭·입력·스크롤 등 활동 감지 시 `admin-refresh` 호출 → JWT 갱신 (20분 연장)
- **Idle Timeout**: 20분 무활동 → 프론트가 sessionStorage JWT 삭제 → 자동 로그아웃 → `idle_timeout` 로그
- **절대 만료**: 2시간 연속 사용 시 `abs_exp` 초과 → 강제 재로그인 → `abs_timeout` 로그
- **활동 감지 방식**: throttle 적용 (1분에 최대 1회 refresh 호출, 불필요한 API 호출 방지)
- **신청자 목록**: 강좌별 필터, 신청일 역순
- **상담 상태 변경**: 접수 → 상담예정 → 상담완료
- **메모 입력**: 신청자별 자유 텍스트
- **전화번호 마스킹**: 목록에서 `010-****-5678`, 상세보기에서 전체 노출
- **카카오톡 연결**: 링크 저장 + 새 탭 열기
- **로그아웃**: `logout` 이벤트 기록 + sessionStorage 삭제

---

## 10. 보안 헤더 (`vercel.json`)

```json
{
  "headers": [{
    "source": "/(.*)",
    "headers": [
      { "key": "X-Frame-Options", "value": "DENY" },
      { "key": "X-Content-Type-Options", "value": "nosniff" },
      { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
      { "key": "Content-Security-Policy",
        "value": "default-src 'self'; connect-src 'self' https://*.supabase.co" }
    ]
  }]
}
```

---

## 11. 파일 구조

```
HomeProto/
├── public/
├── src/
│   ├── data/
│   │   └── courses.js           # ★ 비개발자 수정 포인트
│   ├── components/
│   │   ├── CourseCard.jsx        # 강좌 카드 (재사용)
│   │   ├── ApplyModal.jsx        # 수강신청 모달 + 개인정보동의
│   │   └── FormField.jsx         # 폼 입력 공통 컴포넌트 (재사용)
│   ├── pages/
│   │   ├── Home.jsx              # 메인 홍보 페이지
│   │   ├── Confirm.jsx           # 신청확인 페이지
│   │   └── Admin.jsx             # 관리자 페이지
│   ├── lib/
│   │   └── api.js                # Edge Function 호출 래퍼
│   ├── App.jsx                   # 라우팅
│   └── main.jsx
├── supabase/
│   └── functions/
│       ├── _shared/
│       │   ├── auth.ts           # JWT 검증 공통 함수
│       │   ├── rateLimit.ts      # Rate Limit 공통 함수
│       │   ├── logger.ts         # admin_access_log 기록 공통 함수
│       │   └── alert.ts          # Slack/Discord 알림 공통 함수
│       ├── admin-login/
│       │   └── index.ts          # 로그인 + JWT 발급 (abs_exp 포함)
│       ├── admin-refresh/
│       │   └── index.ts          # 슬라이딩 JWT 갱신 (abs_exp 검증 후 exp만 연장)
│       ├── apply/
│       │   └── index.ts          # 수강신청 처리
│       ├── check-application/
│       │   └── index.ts          # 신청확인
│       └── admin/
│           └── index.ts          # 관리자 조회·수정
├── supabase/migrations/
│   ├── 001_schema.sql            # 기본 테이블
│   └── 002_security.sql          # 로그 테이블 + UNIQUE 제약 + RLS
├── vercel.json                   # 보안 헤더
├── .env.example
└── README.md
```

---

## 12. 환경변수 목록

**Vercel 환경변수** (프론트엔드 — `VITE_` 접두어만 번들 포함)

```
VITE_SUPABASE_URL=           # Edge Function 호출 기준 URL
VITE_SUPABASE_ANON_KEY=      # Edge Function 호출 권한만 (DB 접근 불가)
```

> `VITE_ADMIN_PASSWORD` 삭제 — JWT 방식으로 대체하여 번들 노출 제거

**Supabase Edge Function Secrets** (서버사이드 전용, VITE_ 접두어 절대 금지)

```
SUPABASE_SERVICE_ROLE_KEY=   # DB 직접 접근
ADMIN_PASSWORD=              # 관리자 로그인 비밀번호 (로그인 1회만 사용)
JWT_SECRET=                  # JWT 서명/검증 키 (32자 이상 랜덤 문자열)
SHEETS_WEBHOOK_URL=          # Google Apps Script Web App URL
SHEETS_WEBHOOK_SECRET=       # Apps Script 인증 토큰
SLACK_WEBHOOK_URL=           # Slack 또는 Discord 웹훅 URL
```

> Supabase 대시보드 → Edge Functions → Secrets 에서 설정

---

## 13. 비개발자 수정 가이드

| 수정 내용 | 수정 위치 | 난이도 |
|-----------|-----------|--------|
| 강좌 홍보 문구/일정/금액 변경 | `src/data/courses.js` | ★☆☆ |
| 관리자 비밀번호 변경 | Supabase Secrets (`ADMIN_PASSWORD`) | ★★☆ |
| 알림 웹훅 URL 변경 | Supabase Secrets (`SLACK_WEBHOOK_URL`) | ★★☆ |
| 개인정보 동의 문구 변경 | `src/components/ApplyModal.jsx` | ★☆☆ |
| 새 강좌 추가 | `courses.js` + Supabase courses 테이블 1행 | ★★☆ |

---

## 14. 개발 단계

1. Vite + React 프로젝트 초기화 + vercel.json 보안 헤더
2. Supabase 마이그레이션 (001_schema + 002_security) + RLS 설정
3. Edge Function 공통 모듈 (auth / rateLimit / logger / alert)
4. Edge Function 5종 구현 (admin-login / admin-refresh / apply / check-application / admin)
5. 메인 페이지 (CourseCard, ApplyModal, FormField)
6. 신청확인 페이지 (Confirm)
7. 관리자 페이지 (Admin) — JWT 로그인 포함
8. Google Apps Script 작성 (webhook-secret 검증 포함)
9. 반응형 스타일 적용
10. Vercel 배포 + 전체 환경변수 설정
11. 보안 테스트 (브루트포스·JWT 위조·CORS 검증)
