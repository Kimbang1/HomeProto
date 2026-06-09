# HomeProto — 학원 수강신청 사이트

학원 강좌 홍보·수강신청·관리자 상담 관리 기능을 갖춘 반응형 웹사이트.
프론트엔드는 Supabase Edge Function을 통해서만 DB에 접근한다 (직접 DB 접근 금지).

## Tech Stack

- **Frontend**: React 18, Vite 5, React Router v6, React Hook Form, Zod
- **Backend**: Supabase Edge Functions (Deno), PostgreSQL + RLS + pg_cron
- **Auth**: HMAC-SHA256 JWT (Web Crypto API), sessionStorage, sliding 20min / abs 2hr
- **Deploy**: Vercel (frontend) + Supabase (DB + Functions)
- **CI**: GitHub Actions (vitest + vite build on PR/push to main)

## 실행 방법

### HomeProto 프론트엔드

```bash
cd C:\Users\hi01\Desktop\H\def\HomeProto
npm install
npm run dev          # http://localhost:5173
```

### Supabase 백엔드 (Edge Functions)

```bash
# 로컬 Supabase 스택 실행 (초기 1회)
npx supabase start

# 마이그레이션 적용
npx supabase db push

# Edge Function 로컬 실행
npx supabase functions serve

# 특정 Function만 원격 배포
npx supabase functions deploy <name>
# 예: npx supabase functions deploy admin-login
```

### AdminDashBoard (관리자 페이지)

```bash
cd C:\Users\hi01\Desktop\H\def\AdminDashBoard
npm install
# .env.local 파일 생성 (최초 1회)
# VITE_SUPABASE_URL=https://your-project-id.supabase.co
npm run dev          # http://localhost:5174
```

### 빌드 및 테스트

```bash
# HomeProto
npm run build        # 프로덕션 빌드
npm test             # vitest (3 tests)
npm run test:coverage
```

## 디렉토리

```
src/
  data/courses.js        # ★ 강좌 정보 (비개발자 수정 포인트)
  lib/api.js             # Edge Function fetch 래퍼 (모든 API 호출 집중)
  components/            # FormField, CourseCard, ApplyModal, ErrorBoundary
  pages/                 # Home, Confirm, Admin, AdminLogs
supabase/
  functions/_shared/     # auth, cors, rateLimit, logger, alert (공통 모듈)
  functions/             # admin-login, admin-refresh, admin-logout, apply,
                         # check-application, admin, admin-logs
  migrations/            # 001_schema, 002_security, 003_cron
google-apps-script/      # sheets-webhook.gs (GAS 수동 배포)
docs/superpowers/        # 설계 spec + 구현 plan
```

## 보안 제약 (변경 금지)

- `SUPABASE_SERVICE_ROLE_KEY`는 Supabase Secrets에만 존재, Vercel/프론트 불가
- JWT는 sessionStorage (localStorage 사용 금지)
- RLS: anon 역할은 applications/admin_access_log/rate_limit_log 전면 차단
- `getClientIP()`는 `cf-connecting-ip` 사용 (x-forwarded-for 사용 금지)

## Git

branch: `feat/mvp-implementation` → PR → `main`
커밋: `feat:` / `fix:` / `security:` / `chore:` 접두어 사용
