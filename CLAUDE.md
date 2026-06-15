# HomeProto — 학원 수강신청 사이트

학원 강좌 홍보·수강신청·관리자 상담 관리 기능을 갖춘 반응형 웹사이트.
프론트엔드는 Supabase Edge Function을 통해서만 DB에 접근한다 (직접 DB 접근 금지).

## Tech Stack

- **Frontend**: React 18, Vite 5, React Router v6, React Hook Form, Zod
- **Backend**: Supabase Edge Functions (Deno), PostgreSQL + RLS + pg_cron
- **Auth**: HMAC-SHA256 JWT (Web Crypto API), sessionStorage, sliding 20min / abs 2hr
- **Deploy**: Vercel (frontend) + Supabase (DB + Functions)
- **CI**: GitHub Actions (vitest + vite build on PR/push to main)

## 실행

```bash
# HomeProto (http://localhost:5173)
npm install && npm run dev

# AdminDashBoard (http://localhost:5174) — 별도 디렉토리
cd C:\Users\hi01\Desktop\H\def\AdminDashBoard && npm install && npm run dev

# Edge Function 배포 (supabase/config.toml이 verify_jwt=false 자동 적용)
npx supabase functions deploy <name> --no-verify-jwt
npx supabase db push   # 마이그레이션 적용 (초기 1회)

# 빌드 / 테스트
npm run build && npm test
```

## 디렉토리

```
src/
  data/courses.js        # ★ 강좌 정보 (비개발자 수정 포인트)
  lib/api.js             # Edge Function fetch 래퍼 (모든 API 호출 집중)
  components/            # FormField, CourseCard, ApplyModal, ErrorBoundary
  pages/                 # Home, Confirm, Admin, AdminLogs
supabase/
  config.toml            # ★ verify_jwt=false 영구 설정 (배포 시 자동 적용)
  functions/_shared/     # auth, cors, rateLimit, logger, alert (공통 모듈)
  functions/             # admin-login/refresh/logout, apply, check-application, admin,
                         # admin-logs, admin-consultations, admin-callbacks, admin-courses, admin-stats
  migrations/            # 001~008 (schema, security, cron, consultations, training_card 등)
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
