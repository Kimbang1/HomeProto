# 학원 수강신청 사이트 MVP 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 학원 강좌 홍보·수강신청·관리자 상담 관리 기능을 갖춘 반응형 웹사이트 MVP 구축

**Architecture:** React(Vite) 프론트엔드는 Supabase Edge Function을 통해서만 DB에 접근한다. Edge Function 5종이 검증·인증·로깅·알림을 담당하고, 신청 데이터는 Supabase DB와 Google Sheets에 이중 저장된다. 관리자 세션은 JWT 슬라이딩(20분 idle timeout, 2시간 절대 만료) 방식으로 보호된다.

**Tech Stack:** React 18, Vite 5, React Router v6, React Hook Form, Zod, Supabase(PostgreSQL + Edge Functions/Deno), Google Apps Script, Vercel

---

## 파일 맵

```
HomeProto/
├── vercel.json                          # 보안 헤더
├── .env.example                         # 환경변수 샘플
├── index.html
├── vite.config.js
├── src/
│   ├── main.jsx                         # 진입점
│   ├── App.jsx                          # 라우팅 (/, /confirm, /admin)
│   ├── data/
│   │   └── courses.js                   # ★ 강좌 데이터 (비개발자 수정)
│   ├── lib/
│   │   └── api.js                       # Edge Function fetch 래퍼
│   ├── components/
│   │   ├── FormField.jsx                # 폼 입력 공통 컴포넌트
│   │   ├── CourseCard.jsx               # 강좌 카드
│   │   └── ApplyModal.jsx               # 수강신청 모달
│   ├── pages/
│   │   ├── Home.jsx                     # 메인 홍보 페이지
│   │   ├── Confirm.jsx                  # 신청확인 페이지
│   │   └── Admin.jsx                    # 관리자 페이지
│   └── styles/
│       └── global.css                   # 전역 CSS (반응형)
├── supabase/
│   ├── migrations/
│   │   ├── 001_schema.sql               # 기본 테이블
│   │   └── 002_security.sql             # 로그 테이블 + RLS + 제약
│   └── functions/
│       ├── _shared/
│       │   ├── auth.ts                  # JWT 서명·검증
│       │   ├── rateLimit.ts             # IP 요청 수 제한
│       │   ├── logger.ts                # admin_access_log 기록
│       │   ├── alert.ts                 # Slack/Discord 웹훅 알림
│       │   └── cors.ts                  # CORS 헤더 공통
│       ├── admin-login/index.ts         # 로그인 + JWT 발급
│       ├── admin-refresh/index.ts       # JWT 슬라이딩 갱신
│       ├── apply/index.ts               # 수강신청 처리
│       ├── check-application/index.ts   # 사용자 신청확인
│       └── admin/index.ts               # 관리자 조회·수정
└── google-apps-script/
    └── sheets-webhook.gs                # Sheets 자동 기록
```

---

## Phase 0 — 프로젝트 부트스트랩

### Task 1: Vite + React 초기화 및 의존성 설치

**Files:**
- Create: `vite.config.js`
- Create: `src/main.jsx`
- Create: `src/App.jsx`
- Create: `.env.example`
- Create: `vercel.json`

- [ ] **Step 1: Vite 프로젝트 생성**

```bash
cd "C:\Users\hi01\Desktop\H\def\HomeProto"
npm create vite@latest . -- --template react
```
프롬프트에서 `y` (현재 디렉토리 사용) 선택.

- [ ] **Step 2: 의존성 설치**

```bash
npm install react-router-dom react-hook-form zod @hookform/resolvers
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom @vitest/coverage-v8
```

- [ ] **Step 3: vite.config.js 설정**

```js
// vite.config.js
// 작성일: 2026-06-08 | Vite 빌드 설정. 테스트 환경(jsdom) 포함.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test-setup.js',
    globals: true,
  },
})
```

- [ ] **Step 4: 테스트 셋업 파일 생성**

```js
// src/test-setup.js
import '@testing-library/jest-dom'
```

- [ ] **Step 5: vercel.json 보안 헤더 설정**

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Content-Security-Policy",
          "value": "default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://*.supabase.co" }
      ]
    }
  ]
}
```

- [ ] **Step 6: .env.example 생성**

```
# .env.example
# Vercel 환경변수로 설정 (VITE_ 접두어는 브라우저 번들에 포함됨)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...

# Supabase Edge Function Secrets (대시보드에서만 설정, 절대 여기 입력 금지)
# SUPABASE_SERVICE_ROLE_KEY=
# ADMIN_PASSWORD=
# JWT_SECRET=                   # 32자 이상 랜덤 문자열
# SHEETS_WEBHOOK_URL=
# SHEETS_WEBHOOK_SECRET=
# SLACK_WEBHOOK_URL=
```

- [ ] **Step 7: 커밋**

```bash
git add -A
git commit -m "chore: Vite+React 프로젝트 초기화, 보안헤더, 환경변수 샘플"
```

---

### Task 2: Supabase 마이그레이션 작성

**Files:**
- Create: `supabase/migrations/001_schema.sql`
- Create: `supabase/migrations/002_security.sql`

- [ ] **Step 1: 001_schema.sql 작성**

```sql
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
```

- [ ] **Step 2: 002_security.sql 작성**

```sql
-- supabase/migrations/002_security.sql
-- 작성일: 2026-06-08
-- 감사 로그, Rate Limit 테이블, RLS 정책 설정

CREATE TABLE admin_access_log (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  timestamptz NOT NULL    DEFAULT now(),
  event_type  text        NOT NULL    CHECK (event_type IN (
    'login_success','login_fail','logout',
    'idle_timeout','abs_timeout','token_refreshed',
    'token_expired','token_invalid','unauthorized_attempt',
    'rate_limit_exceeded','data_read','data_update'
  )),
  result      text        NOT NULL    CHECK (result IN ('success','fail','blocked')),
  ip_address  text,
  user_agent  text,
  details     jsonb,
  alerted     boolean                 DEFAULT false
);

CREATE TABLE rate_limit_log (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at    timestamptz NOT NULL    DEFAULT now(),
  endpoint      text        NOT NULL,
  ip_address    text        NOT NULL,
  attempt_count int                     DEFAULT 1
);

-- RLS: courses는 누구나 읽기 가능 (강좌 목록 표시용)
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "courses_public_read" ON courses FOR SELECT USING (true);

-- RLS: 나머지 테이블은 anon 전면 차단 (Edge Function만 service_role로 접근)
ALTER TABLE applications    ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_access_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limit_log   ENABLE ROW LEVEL SECURITY;
```

- [ ] **Step 3: Supabase CLI로 마이그레이션 적용**

```bash
npx supabase db push
```
Expected: `Applying migration 001_schema.sql... done` / `002_security.sql... done`

- [ ] **Step 4: 커밋**

```bash
git add supabase/
git commit -m "feat: DB 스키마 마이그레이션 (courses, applications, 감사로그, RLS)"
```

---

## Phase 1 — Edge Function 공통 모듈

### Task 3: cors.ts + auth.ts (JWT 서명·검증)

**Files:**
- Create: `supabase/functions/_shared/cors.ts`
- Create: `supabase/functions/_shared/auth.ts`

- [ ] **Step 1: cors.ts 작성**

```typescript
// supabase/functions/_shared/cors.ts
// 작성일: 2026-06-08 | 허용 Origin 목록 관리. 새 도메인 추가 시 ALLOWED_ORIGINS에 추가.

const ALLOWED_ORIGINS = [
  'https://your-academy.vercel.app',  // 배포 후 실제 도메인으로 변경
  'http://localhost:5173',            // 로컬 개발용
]

export function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') ?? ''
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  }
}

export function handleOptions(req: Request): Response | null {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(req) })
  }
  return null
}
```

- [ ] **Step 2: auth.ts 작성**

```typescript
// supabase/functions/_shared/auth.ts
// 작성일: 2026-06-08 | JWT 발급·검증. Web Crypto API 사용 (외부 라이브러리 없음).
// JWT 구조: { role, iat(최초발급), abs_exp(2시간절대만료), exp(20분슬라이딩) }

export interface JWTPayload {
  role: 'admin'
  iat: number
  abs_exp: number
  exp: number
}

function b64url(buf: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

function decodeB64url(s: string): string {
  return atob(s.replace(/-/g, '+').replace(/_/g, '/'))
}

async function getKey(): Promise<CryptoKey> {
  const secret = Deno.env.get('JWT_SECRET')
  if (!secret) throw new Error('JWT_SECRET 환경변수가 설정되지 않았습니다')
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  )
}

export async function signJWT(payload: JWTPayload): Promise<string> {
  const enc = new TextEncoder()
  const header = b64url(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })))
  const body   = b64url(enc.encode(JSON.stringify(payload)))
  const key    = await getKey()
  const sig    = await crypto.subtle.sign('HMAC', key, enc.encode(`${header}.${body}`))
  return `${header}.${body}.${b64url(sig)}`
}

export async function verifyJWT(token: string): Promise<JWTPayload | null> {
  try {
    const [header, body, sig] = token.split('.')
    if (!header || !body || !sig) return null
    const key   = await getKey()
    const sigBuf = Uint8Array.from(decodeB64url(sig), c => c.charCodeAt(0))
    const valid  = await crypto.subtle.verify(
      'HMAC', key, sigBuf, new TextEncoder().encode(`${header}.${body}`)
    )
    if (!valid) return null
    const payload: JWTPayload = JSON.parse(decodeB64url(body))
    const now = Math.floor(Date.now() / 1000)
    if (payload.exp < now || payload.abs_exp < now) return null
    return payload
  } catch {
    return null
  }
}

// 신규 발급용 (로그인 시)
export function makeLoginPayload(): JWTPayload {
  const now = Math.floor(Date.now() / 1000)
  return { role: 'admin', iat: now, abs_exp: now + 7200, exp: now + 1200 }
}

// 갱신용 (refresh 시) — abs_exp·iat 유지, exp만 연장
export function makeRefreshPayload(existing: JWTPayload): JWTPayload {
  return { ...existing, exp: Math.floor(Date.now() / 1000) + 1200 }
}

export function extractBearer(req: Request): string | null {
  const auth = req.headers.get('authorization') ?? ''
  return auth.startsWith('Bearer ') ? auth.slice(7) : null
}
```

- [ ] **Step 3: 커밋**

```bash
git add supabase/functions/_shared/
git commit -m "feat: Edge Function 공통 모듈 cors.ts + auth.ts (JWT HMAC-SHA256)"
```

---

### Task 4: rateLimit.ts + logger.ts + alert.ts

**Files:**
- Create: `supabase/functions/_shared/rateLimit.ts`
- Create: `supabase/functions/_shared/logger.ts`
- Create: `supabase/functions/_shared/alert.ts`

- [ ] **Step 1: rateLimit.ts 작성**

```typescript
// supabase/functions/_shared/rateLimit.ts
// 작성일: 2026-06-08 | IP별 요청 수 제한.
// 제한 횟수 변경: checkRateLimit 호출부의 maxCount/windowMinutes 수정.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

export interface RateLimitConfig {
  endpoint: string
  maxCount: number      // 허용 최대 횟수
  windowMinutes: number // 집계 시간 윈도우(분)
}

export async function checkRateLimit(
  ip: string,
  config: RateLimitConfig
): Promise<{ blocked: boolean; count: number }> {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )
  const since = new Date(Date.now() - config.windowMinutes * 60 * 1000).toISOString()

  const { count } = await supabase
    .from('rate_limit_log')
    .select('*', { count: 'exact', head: true })
    .eq('endpoint', config.endpoint)
    .eq('ip_address', ip)
    .gte('created_at', since)

  const currentCount = count ?? 0

  await supabase.from('rate_limit_log').insert({
    endpoint: config.endpoint,
    ip_address: ip,
  })

  return { blocked: currentCount >= config.maxCount, count: currentCount + 1 }
}

export function getClientIP(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0].trim()
    ?? req.headers.get('x-real-ip')
    ?? 'unknown'
}
```

- [ ] **Step 2: logger.ts 작성**

```typescript
// supabase/functions/_shared/logger.ts
// 작성일: 2026-06-08 | admin_access_log 테이블에 모든 접근 시도 기록.
// 이벤트 유형 추가 시 DB 마이그레이션과 event_type CHECK 제약도 함께 수정.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

export type EventType =
  | 'login_success' | 'login_fail' | 'logout'
  | 'idle_timeout'  | 'abs_timeout' | 'token_refreshed'
  | 'token_expired' | 'token_invalid' | 'unauthorized_attempt'
  | 'rate_limit_exceeded' | 'data_read' | 'data_update'

export type Result = 'success' | 'fail' | 'blocked'

export interface LogEntry {
  event_type: EventType
  result: Result
  ip_address?: string
  user_agent?: string
  details?: Record<string, unknown>
}

export async function log(entry: LogEntry): Promise<void> {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )
  await supabase.from('admin_access_log').insert(entry)
}
```

- [ ] **Step 3: alert.ts 작성**

```typescript
// supabase/functions/_shared/alert.ts
// 작성일: 2026-06-08 | 비인가 접근 탐지 시 Slack/Discord 웹훅으로 즉시 알림.
// 알림 수신 채널 변경: Supabase Secrets의 SLACK_WEBHOOK_URL 값을 변경.

const ALERT_EVENTS = new Set([
  'token_invalid', 'unauthorized_attempt', 'rate_limit_exceeded'
])
const WARN_EVENTS = new Set(['login_fail'])

export async function sendAlertIfNeeded(
  eventType: string,
  ip: string,
  userAgent: string,
  extra?: Record<string, unknown>
): Promise<void> {
  const webhookUrl = Deno.env.get('SLACK_WEBHOOK_URL')
  if (!webhookUrl) return

  const isImmediate = ALERT_EVENTS.has(eventType)
  const isWarn      = WARN_EVENTS.has(eventType)
  if (!isImmediate && !isWarn) return

  const emoji   = isImmediate ? '🚨' : '⚠️'
  const level   = isImmediate ? '위험' : '경고'
  const kstTime = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })

  const text = [
    `${emoji} [학원 시스템 보안 알림] ${level}`,
    `유형: ${eventType}`,
    `시각: ${kstTime} (KST)`,
    `IP:   ${ip}`,
    `기기: ${userAgent.slice(0, 80)}`,
    extra ? `상세: ${JSON.stringify(extra)}` : null,
    `→ Supabase 대시보드 admin_access_log 에서 상세 확인 가능`,
  ].filter(Boolean).join('\n')

  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  }).catch(() => {})  // 알림 실패가 본 기능을 막으면 안 됨
}
```

- [ ] **Step 4: 커밋**

```bash
git add supabase/functions/_shared/
git commit -m "feat: Edge Function 공통 모듈 rateLimit, logger, alert"
```

---

## Phase 2 — Edge Functions

### Task 5: admin-login

**Files:**
- Create: `supabase/functions/admin-login/index.ts`

- [ ] **Step 1: admin-login/index.ts 작성**

```typescript
// supabase/functions/admin-login/index.ts
// 작성일: 2026-06-08
// 관리자 로그인: 비밀번호 검증 → JWT 발급. Rate Limit 5회/10분.
// 비밀번호 변경: Supabase Secrets의 ADMIN_PASSWORD 값 변경.

import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { signJWT, makeLoginPayload } from '../_shared/auth.ts'
import { checkRateLimit, getClientIP } from '../_shared/rateLimit.ts'
import { log } from '../_shared/logger.ts'
import { sendAlertIfNeeded } from '../_shared/alert.ts'

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip        = getClientIP(req)
  const userAgent = req.headers.get('user-agent') ?? ''
  const headers   = { ...corsHeaders(req), 'Content-Type': 'application/json' }

  // Rate Limit: 10분 내 5회 초과 차단
  const rl = await checkRateLimit(ip, { endpoint: 'admin-login', maxCount: 5, windowMinutes: 10 })
  if (rl.blocked) {
    await log({ event_type: 'rate_limit_exceeded', result: 'blocked', ip_address: ip, user_agent: userAgent })
    await sendAlertIfNeeded('rate_limit_exceeded', ip, userAgent, { endpoint: 'admin-login' })
    return new Response(JSON.stringify({ error: '잠시 후 다시 시도해주세요' }), { status: 429, headers })
  }

  const { password } = await req.json().catch(() => ({}))
  const adminPw = Deno.env.get('ADMIN_PASSWORD') ?? ''

  // 상수시간 비교로 타이밍 공격 방지
  const pwBytes  = new TextEncoder().encode(password ?? '')
  const refBytes = new TextEncoder().encode(adminPw)
  const keyBuf   = await crypto.subtle.importKey('raw', refBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const [pwHash, refHash] = await Promise.all([
    crypto.subtle.sign('HMAC', keyBuf, pwBytes),
    crypto.subtle.sign('HMAC', keyBuf, refBytes),
  ])
  const isMatch = btoa(String.fromCharCode(...new Uint8Array(pwHash))) ===
                  btoa(String.fromCharCode(...new Uint8Array(refHash)))

  if (!isMatch) {
    await log({ event_type: 'login_fail', result: 'fail', ip_address: ip, user_agent: userAgent })
    // 3회 이상 실패 시 알림
    if (rl.count >= 3) {
      await sendAlertIfNeeded('login_fail', ip, userAgent, { attempts: rl.count })
    }
    return new Response(JSON.stringify({ error: '비밀번호가 올바르지 않습니다' }), { status: 401, headers })
  }

  const token = await signJWT(makeLoginPayload())
  await log({ event_type: 'login_success', result: 'success', ip_address: ip, user_agent: userAgent })
  return new Response(JSON.stringify({ token }), { status: 200, headers })
})
```

- [ ] **Step 2: 로컬 테스트**

```bash
npx supabase functions serve admin-login --env-file .env.local
# 다른 터미널에서:
curl -X POST http://localhost:54321/functions/v1/admin-login \
  -H "Content-Type: application/json" \
  -d '{"password":"test_wrong"}'
# Expected: {"error":"비밀번호가 올바르지 않습니다"} 401
```

- [ ] **Step 3: 커밋**

```bash
git add supabase/functions/admin-login/
git commit -m "feat: admin-login Edge Function (JWT 발급, Rate Limit, 감사로그)"
```

---

### Task 6: admin-refresh

**Files:**
- Create: `supabase/functions/admin-refresh/index.ts`

- [ ] **Step 1: admin-refresh/index.ts 작성**

```typescript
// supabase/functions/admin-refresh/index.ts
// 작성일: 2026-06-08
// JWT 슬라이딩 갱신: 활동 감지 시 exp를 20분 연장. abs_exp(2시간 절대 만료)는 변경 불가.

import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { verifyJWT, signJWT, makeRefreshPayload, extractBearer } from '../_shared/auth.ts'
import { log } from '../_shared/logger.ts'
import { sendAlertIfNeeded } from '../_shared/alert.ts'
import { getClientIP } from '../_shared/rateLimit.ts'

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip        = getClientIP(req)
  const userAgent = req.headers.get('user-agent') ?? ''
  const headers   = { ...corsHeaders(req), 'Content-Type': 'application/json' }

  const raw     = extractBearer(req)
  const payload = raw ? await verifyJWT(raw) : null

  if (!raw) {
    await log({ event_type: 'unauthorized_attempt', result: 'fail', ip_address: ip, user_agent: userAgent })
    await sendAlertIfNeeded('unauthorized_attempt', ip, userAgent)
    return new Response(JSON.stringify({ error: '인증이 필요합니다' }), { status: 401, headers })
  }

  if (!payload) {
    // 서명 불일치: 위조 토큰
    await log({ event_type: 'token_invalid', result: 'fail', ip_address: ip, user_agent: userAgent })
    await sendAlertIfNeeded('token_invalid', ip, userAgent)
    return new Response(JSON.stringify({ error: '유효하지 않은 토큰입니다' }), { status: 401, headers })
  }

  const now = Math.floor(Date.now() / 1000)
  if (payload.abs_exp < now) {
    await log({ event_type: 'abs_timeout', result: 'fail', ip_address: ip, user_agent: userAgent })
    return new Response(JSON.stringify({ error: '세션이 만료되었습니다. 다시 로그인해주세요.' }), { status: 401, headers })
  }

  const newToken = await signJWT(makeRefreshPayload(payload))
  await log({ event_type: 'token_refreshed', result: 'success', ip_address: ip, user_agent: userAgent })
  return new Response(JSON.stringify({ token: newToken }), { status: 200, headers })
})
```

- [ ] **Step 2: 커밋**

```bash
git add supabase/functions/admin-refresh/
git commit -m "feat: admin-refresh Edge Function (슬라이딩 JWT 갱신, abs_exp 검증)"
```

---

### Task 7: apply

**Files:**
- Create: `supabase/functions/apply/index.ts`

- [ ] **Step 1: apply/index.ts 작성**

```typescript
// supabase/functions/apply/index.ts
// 작성일: 2026-06-08
// 수강신청 처리: Zod 검증 → Supabase INSERT → Google Sheets 동기화.
// Rate Limit: IP당 3회/시간.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://esm.sh/zod@3'
import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { checkRateLimit, getClientIP } from '../_shared/rateLimit.ts'

const schema = z.object({
  course_id:           z.number().int().min(1).max(4),
  name:                z.string().min(1).max(50),
  birth_date:          z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  gender:              z.enum(['남', '여']),
  phone:               z.string().regex(/^010-\d{4}-\d{4}$/),
  address:             z.string().min(1).max(100),
  military:            z.enum(['해당없음','복무중','복무완료','면제']).nullable().optional(),
  national_employment: z.boolean(),
  employment_hours:    z.enum(['무직','15시간미만','15시간이상']),
  motivation:          z.string().max(1000).optional(),
  privacy_agreed:      z.literal(true, { errorMap: () => ({ message: '개인정보 수집·이용에 동의해야 합니다' }) }),
})

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip      = getClientIP(req)
  const headers = { ...corsHeaders(req), 'Content-Type': 'application/json' }

  const rl = await checkRateLimit(ip, { endpoint: 'apply', maxCount: 3, windowMinutes: 60 })
  if (rl.blocked) {
    return new Response(JSON.stringify({ error: '잠시 후 다시 시도해주세요' }), { status: 429, headers })
  }

  const body   = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: '입력값을 확인해주세요', details: parsed.error.flatten().fieldErrors }),
      { status: 400, headers }
    )
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const { data, error } = await supabase
    .from('applications')
    .insert(parsed.data)
    .select('id')
    .single()

  if (error) {
    if (error.code === '23505') {  // unique 제약 위반 = 중복 신청
      return new Response(JSON.stringify({ error: '이미 해당 강좌에 신청하셨습니다' }), { status: 409, headers })
    }
    return new Response(JSON.stringify({ error: '신청 처리 중 오류가 발생했습니다' }), { status: 500, headers })
  }

  // Google Sheets 동기화 (실패해도 신청은 완료로 처리)
  const sheetsUrl    = Deno.env.get('SHEETS_WEBHOOK_URL')
  const sheetsSecret = Deno.env.get('SHEETS_WEBHOOK_SECRET')
  if (sheetsUrl && sheetsSecret) {
    await fetch(sheetsUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-webhook-secret': sheetsSecret },
      body: JSON.stringify({ ...parsed.data, id: data.id }),
    }).catch(() => {})
  }

  return new Response(JSON.stringify({ id: data.id }), { status: 201, headers })
})
```

- [ ] **Step 2: 커밋**

```bash
git add supabase/functions/apply/
git commit -m "feat: apply Edge Function (Zod 검증, 중복방지, Sheets 동기화)"
```

---

### Task 8: check-application

**Files:**
- Create: `supabase/functions/check-application/index.ts`

- [ ] **Step 1: check-application/index.ts 작성**

```typescript
// supabase/functions/check-application/index.ts
// 작성일: 2026-06-08
// 사용자 신청 확인: 이름+전화번호로 조회. 민감정보 마스킹 후 반환.
// 타이밍 공격 방지: 레코드 유무와 무관하게 200ms 지연 후 응답.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://esm.sh/zod@3'
import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { checkRateLimit, getClientIP } from '../_shared/rateLimit.ts'

const schema = z.object({
  name:  z.string().min(1).max(50),
  phone: z.string().regex(/^010-\d{4}-\d{4}$/),
})

function maskPhone(phone: string): string {
  return phone.replace(/^(010)-(\d{4})-(\d{4})$/, '$1-****-$3')
}

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip      = getClientIP(req)
  const headers = { ...corsHeaders(req), 'Content-Type': 'application/json' }
  const start   = Date.now()

  const rl = await checkRateLimit(ip, { endpoint: 'check-application', maxCount: 10, windowMinutes: 60 })
  if (rl.blocked) {
    return new Response(JSON.stringify({ error: '잠시 후 다시 시도해주세요' }), { status: 429, headers })
  }

  const body   = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: '이름과 전화번호를 확인해주세요' }), { status: 400, headers })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const { data } = await supabase
    .from('applications')
    .select('id, created_at, status, courses(name)')
    .eq('name', parsed.data.name)
    .eq('phone', parsed.data.phone)
    .order('created_at', { ascending: false })

  // 타이밍 공격 방지: 항상 200ms 이상 소요되도록 대기
  const elapsed = Date.now() - start
  if (elapsed < 200) await new Promise(r => setTimeout(r, 200 - elapsed))

  if (!data || data.length === 0) {
    return new Response(
      JSON.stringify({ found: false, message: '신청 내역을 찾을 수 없습니다' }),
      { status: 200, headers }
    )
  }

  const results = data.map(row => ({
    id:         row.id,
    course:     (row.courses as { name: string }).name,
    created_at: row.created_at,
    status:     row.status,
    phone:      maskPhone(parsed.data.phone),
  }))

  return new Response(JSON.stringify({ found: true, applications: results }), { status: 200, headers })
})
```

- [ ] **Step 2: 커밋**

```bash
git add supabase/functions/check-application/
git commit -m "feat: check-application Edge Function (마스킹, 타이밍 공격 방지)"
```

---

### Task 9: admin (GET + PATCH)

**Files:**
- Create: `supabase/functions/admin/index.ts`

- [ ] **Step 1: admin/index.ts 작성**

```typescript
// supabase/functions/admin/index.ts
// 작성일: 2026-06-08
// 관리자 전용: GET = 신청자 목록, PATCH = 상태/메모/카톡링크 수정.
// 모든 접근 시도를 admin_access_log에 기록.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://esm.sh/zod@3'
import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { verifyJWT, extractBearer } from '../_shared/auth.ts'
import { log } from '../_shared/logger.ts'
import { sendAlertIfNeeded } from '../_shared/alert.ts'
import { getClientIP } from '../_shared/rateLimit.ts'

const patchSchema = z.object({
  id:          z.string().uuid(),
  status:      z.enum(['접수','상담예정','상담완료']).optional(),
  memo:        z.string().max(2000).optional(),
  kakao_link:  z.string().url().or(z.literal('')).optional(),
})

async function authenticate(req: Request, ip: string, ua: string) {
  const raw     = extractBearer(req)
  if (!raw) {
    await log({ event_type: 'unauthorized_attempt', result: 'fail', ip_address: ip, user_agent: ua })
    await sendAlertIfNeeded('unauthorized_attempt', ip, ua)
    return null
  }
  const payload = await verifyJWT(raw)
  if (!payload) {
    await log({ event_type: 'token_invalid', result: 'fail', ip_address: ip, user_agent: ua })
    await sendAlertIfNeeded('token_invalid', ip, ua)
    return null
  }
  return payload
}

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip      = getClientIP(req)
  const ua      = req.headers.get('user-agent') ?? ''
  const headers = { ...corsHeaders(req), 'Content-Type': 'application/json' }

  const payload = await authenticate(req, ip, ua)
  if (!payload) {
    return new Response(JSON.stringify({ error: '인증이 필요합니다' }), { status: 401, headers })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  if (req.method === 'GET') {
    const url      = new URL(req.url)
    const courseId = url.searchParams.get('course_id')

    let query = supabase
      .from('applications')
      .select('id, created_at, course_id, name, birth_date, gender, phone, address, military, national_employment, employment_hours, motivation, status, memo, kakao_link, courses(name)')
      .order('created_at', { ascending: false })

    if (courseId) query = query.eq('course_id', courseId)

    const { data, error } = await query
    if (error) {
      return new Response(JSON.stringify({ error: '조회 중 오류가 발생했습니다' }), { status: 500, headers })
    }

    await log({ event_type: 'data_read', result: 'success', ip_address: ip, user_agent: ua,
      details: { course_filter: courseId } })
    return new Response(JSON.stringify({ applications: data }), { status: 200, headers })
  }

  if (req.method === 'PATCH') {
    const body   = await req.json().catch(() => null)
    const parsed = patchSchema.safeParse(body)
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: '입력값을 확인해주세요' }), { status: 400, headers })
    }

    const { id, ...updates } = parsed.data
    const { error } = await supabase.from('applications').update(updates).eq('id', id)
    if (error) {
      return new Response(JSON.stringify({ error: '수정 중 오류가 발생했습니다' }), { status: 500, headers })
    }

    await log({ event_type: 'data_update', result: 'success', ip_address: ip, user_agent: ua,
      details: { id, changed_fields: Object.keys(updates) } })
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers })
  }

  return new Response(JSON.stringify({ error: '지원하지 않는 요청입니다' }), { status: 405, headers })
})
```

- [ ] **Step 2: 커밋**

```bash
git add supabase/functions/admin/
git commit -m "feat: admin Edge Function (GET 목록조회, PATCH 상태/메모 수정, JWT 검증)"
```

---

## Phase 3 — 프론트엔드 공통

### Task 10: courses.js + api.js

**Files:**
- Create: `src/data/courses.js`
- Create: `src/lib/api.js`

- [ ] **Step 1: courses.js 작성 (비개발자 수정 포인트)**

```js
// src/data/courses.js
// 작성일: 2026-06-08
// ★★ 강좌 정보 수정 파일 ★★
// 이 파일만 수정하면 사이트의 강좌 내용이 바뀝니다.
// id(영문)는 절대 변경하지 마세요. 나머지는 자유롭게 수정 가능합니다.

export const courses = [
  {
    id: 1,                          // ← 변경 금지
    slug: 'computer',               // ← 변경 금지
    title: '컴퓨터 활용',
    tagline: '기초부터 실무까지',  // 카드 상단 한 줄 문구
    description: '엑셀, 한글, 인터넷 활용 등 업무에 필요한 컴퓨터 기초를 배웁니다.',
    schedule: '매주 월·수 오전 10:00 ~ 12:00',
    duration: '3개월',
    price: '00만원',
    highlights: ['국가자격증 취득 지원', '취업 연계'],  // 카드 하단 뱃지
  },
  {
    id: 2,
    slug: 'figma',
    title: 'Figma UI/UX',
    tagline: '디자인 툴 완전 정복',
    description: 'Figma를 활용한 UI/UX 디자인 실무 과정입니다.',
    schedule: '매주 화·목 오후 2:00 ~ 5:00',
    duration: '3개월',
    price: '00만원',
    highlights: ['포트폴리오 제작', '현직 강사'],
  },
  {
    id: 3,
    slug: 'tax',
    title: '전산세무',
    tagline: '세무 자격증 완성반',
    description: '전산세무 1·2급 자격증 취득을 목표로 하는 집중 과정입니다.',
    schedule: '매주 월·수·금 오전 9:00 ~ 12:00',
    duration: '4개월',
    price: '00만원',
    highlights: ['자격증 취득 보장반', '실습 위주'],
  },
  {
    id: 4,
    slug: 'video',
    title: '영상반',
    tagline: '유튜브·SNS 영상 제작',
    description: '기획, 촬영, 편집까지 영상 제작 전 과정을 배웁니다.',
    schedule: '매주 화·목 오전 10:00 ~ 1:00',
    duration: '2개월',
    price: '00만원',
    highlights: ['장비 제공', '채널 운영 노하우'],
  },
]
```

- [ ] **Step 2: api.js 작성**

```js
// src/lib/api.js
// 작성일: 2026-06-08
// 모든 Edge Function 호출을 이 파일에서 관리합니다.
// API URL 변경이 필요하면 BASE_URL만 수정하세요.

const BASE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`

async function callEdge(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error ?? '오류가 발생했습니다'), { status: res.status, data })
  return data
}

// 수강신청
export const submitApplication = (body) =>
  callEdge('/apply', { method: 'POST', body: JSON.stringify(body) })

// 신청 확인
export const checkApplication = (name, phone) =>
  callEdge('/check-application', { method: 'POST', body: JSON.stringify({ name, phone }) })

// 관리자 로그인
export const adminLogin = (password) =>
  callEdge('/admin-login', { method: 'POST', body: JSON.stringify({ password }) })

// JWT 슬라이딩 갱신
export const adminRefresh = (token) =>
  callEdge('/admin-refresh', { method: 'POST', headers: { Authorization: `Bearer ${token}` } })

// 관리자 목록 조회
export const adminGetApplications = (token, courseId) => {
  const qs = courseId ? `?course_id=${courseId}` : ''
  return callEdge(`/admin${qs}`, { headers: { Authorization: `Bearer ${token}` } })
}

// 관리자 수정
export const adminUpdateApplication = (token, body) =>
  callEdge('/admin', { method: 'PATCH', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) })
```

- [ ] **Step 3: 커밋**

```bash
git add src/data/ src/lib/
git commit -m "feat: courses.js 강좌 데이터, api.js Edge Function 호출 래퍼"
```

---

### Task 11: FormField.jsx + CourseCard.jsx

**Files:**
- Create: `src/components/FormField.jsx`
- Create: `src/components/CourseCard.jsx`
- Create: `src/components/FormField.test.jsx`

- [ ] **Step 1: FormField 테스트 작성 (RED)**

```jsx
// src/components/FormField.test.jsx
import { render, screen } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import FormField from './FormField'

function Wrapper({ type = 'text', required = false }) {
  const { register, formState: { errors } } = useForm()
  return <FormField label="이름" name="name" type={type}
           register={register} error={errors.name} required={required} />
}

test('label과 input이 렌더링된다', () => {
  render(<Wrapper />)
  expect(screen.getByLabelText('이름')).toBeInTheDocument()
})

test('required 표시가 나타난다', () => {
  render(<Wrapper required />)
  expect(screen.getByText('*')).toBeInTheDocument()
})
```

- [ ] **Step 2: 테스트 실행 → FAIL 확인**

```bash
npx vitest run src/components/FormField.test.jsx
```
Expected: FAIL (FormField 미존재)

- [ ] **Step 3: FormField.jsx 작성**

```jsx
// src/components/FormField.jsx
// 작성일: 2026-06-08
// 폼 입력 공통 컴포넌트. label, input, 에러메시지를 묶어서 렌더링.
// type에 'select', 'textarea', 'radio', 'checkbox' 전달 가능.

export default function FormField({ label, name, type = 'text', register, error, required, options, rows }) {
  const id = `field-${name}`

  return (
    <div style={{ marginBottom: '16px' }}>
      <label htmlFor={id} style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
        {label} {required && <span style={{ color: 'red' }}>*</span>}
      </label>

      {type === 'select' && (
        <select id={id} {...register(name)} style={inputStyle}>
          <option value="">선택해주세요</option>
          {options?.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )}

      {type === 'textarea' && (
        <textarea id={id} {...register(name)} rows={rows ?? 4} style={{ ...inputStyle, resize: 'vertical' }} />
      )}

      {type === 'radio' && (
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {options?.map(o => (
            <label key={o.value} style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
              <input type="radio" value={o.value} {...register(name)} />
              {o.label}
            </label>
          ))}
        </div>
      )}

      {type === 'checkbox' && (
        <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer' }}>
          <input type="checkbox" id={id} {...register(name)} style={{ marginTop: '3px' }} />
          <span>{options?.[0]?.label}</span>
        </label>
      )}

      {!['select','textarea','radio','checkbox'].includes(type) && (
        <input id={id} type={type} {...register(name)} style={inputStyle} />
      )}

      {error && <p style={{ color: 'red', fontSize: '13px', marginTop: '4px' }}>{error.message}</p>}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '8px 12px', border: '1px solid #ccc',
  borderRadius: '6px', fontSize: '15px', boxSizing: 'border-box',
}
```

- [ ] **Step 4: 테스트 실행 → PASS 확인**

```bash
npx vitest run src/components/FormField.test.jsx
```
Expected: PASS (2 tests passed)

- [ ] **Step 5: CourseCard.jsx 작성**

```jsx
// src/components/CourseCard.jsx
// 작성일: 2026-06-08
// 강좌 카드 컴포넌트. courses.js의 강좌 1개를 받아 카드로 표시.
// onApply: 신청하기 버튼 클릭 시 호출되는 콜백.

export default function CourseCard({ course, onApply }) {
  return (
    <div style={cardStyle}>
      <p style={{ margin: '0 0 4px', fontSize: '13px', color: '#666' }}>{course.tagline}</p>
      <h2 style={{ margin: '0 0 12px', fontSize: '22px' }}>{course.title}</h2>
      <p style={{ margin: '0 0 16px', color: '#444', lineHeight: 1.6 }}>{course.description}</p>

      <div style={{ fontSize: '14px', color: '#555', marginBottom: '16px' }}>
        <div>📅 {course.schedule}</div>
        <div>⏱️ 수강기간: {course.duration}</div>
        <div>💰 수강료: {course.price}</div>
      </div>

      {course.highlights?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
          {course.highlights.map(h => (
            <span key={h} style={badgeStyle}>{h}</span>
          ))}
        </div>
      )}

      <button onClick={() => onApply(course)} style={btnStyle}>
        수강 신청하기
      </button>
    </div>
  )
}

const cardStyle = {
  border: '1px solid #e0e0e0', borderRadius: '12px',
  padding: '24px', background: '#fff',
  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
}
const badgeStyle = {
  background: '#f0f4ff', color: '#3355cc',
  borderRadius: '20px', padding: '4px 12px', fontSize: '13px',
}
const btnStyle = {
  width: '100%', padding: '12px', background: '#3355cc',
  color: '#fff', border: 'none', borderRadius: '8px',
  fontSize: '16px', cursor: 'pointer', fontWeight: 600,
}
```

- [ ] **Step 6: 커밋**

```bash
git add src/components/
git commit -m "feat: FormField 공통 컴포넌트, CourseCard 컴포넌트 (TDD)"
```

---

### Task 12: ApplyModal.jsx

**Files:**
- Create: `src/components/ApplyModal.jsx`

- [ ] **Step 1: ApplyModal.jsx 작성**

```jsx
// src/components/ApplyModal.jsx
// 작성일: 2026-06-08
// 수강신청 모달. 개인정보 입력 폼 + 개인정보보호법 동의란 포함.
// 새 필드 추가 시: useForm defaultValues, schema, JSX 폼 영역 순서로 수정.

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState } from 'react'
import FormField from './FormField'
import { submitApplication } from '../lib/api'

const schema = z.object({
  name:                z.string().min(1, '이름을 입력하세요').max(50),
  birth_date:          z.string().min(1, '생년월일을 입력하세요'),
  gender:              z.enum(['남','여'], { required_error: '성별을 선택하세요' }),
  phone:               z.string().regex(/^010-\d{4}-\d{4}$/, '010-0000-0000 형식으로 입력하세요'),
  address:             z.string().min(1, '주거지를 입력하세요').max(100),
  military:            z.enum(['해당없음','복무중','복무완료','면제']).optional(),
  national_employment: z.boolean().default(false),
  employment_hours:    z.enum(['무직','15시간미만','15시간이상'], { required_error: '근로 여부를 선택하세요' }),
  motivation:          z.string().max(1000).optional(),
  privacy_agreed:      z.literal(true, { errorMap: () => ({ message: '개인정보 수집·이용에 동의해야 신청 가능합니다' }) }),
})

export default function ApplyModal({ course, onClose }) {
  const [status, setStatus] = useState('idle')  // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState('')

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const gender = watch('gender')

  const onSubmit = async (data) => {
    setStatus('loading')
    try {
      await submitApplication({ ...data, course_id: course.id })
      setStatus('success')
    } catch (e) {
      setErrorMsg(e.message)
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <Overlay onClose={onClose}>
        <div style={modalStyle}>
          <h2 style={{ color: '#3355cc' }}>신청 완료!</h2>
          <p>수강 신청이 접수되었습니다.<br />담당자가 확인 후 연락드리겠습니다.</p>
          <button onClick={onClose} style={btnStyle}>닫기</button>
        </div>
      </Overlay>
    )
  }

  return (
    <Overlay onClose={onClose}>
      <div style={modalStyle}>
        <h2 style={{ marginTop: 0 }}>{course.title} 수강 신청</h2>
        <form onSubmit={handleSubmit(onSubmit)}>

          <FormField label="이름" name="name" register={register} error={errors.name} required />
          <FormField label="생년월일" name="birth_date" type="date" register={register} error={errors.birth_date} required />
          <FormField label="성별" name="gender" type="radio" register={register} error={errors.gender} required
            options={[{ value: '남', label: '남' }, { value: '여', label: '여' }]} />

          {gender === '남' && (
            <FormField label="병역사항" name="military" type="radio" register={register} error={errors.military}
              options={[
                { value: '해당없음', label: '해당없음' }, { value: '복무중', label: '복무중' },
                { value: '복무완료', label: '복무완료' }, { value: '면제', label: '면제' },
              ]} />
          )}

          <FormField label="전화번호" name="phone" type="tel" register={register} error={errors.phone} required />
          <FormField label="주거지" name="address" register={register} error={errors.address} required />

          <FormField label="국민취업제도 참여 여부" name="national_employment" type="checkbox"
            register={register} error={errors.national_employment}
            options={[{ value: true, label: '국민취업제도에 참여 중입니다' }]} />

          <FormField label="근로 여부" name="employment_hours" type="radio" register={register}
            error={errors.employment_hours} required
            options={[
              { value: '무직', label: '무직' },
              { value: '15시간미만', label: '시간제 15시간 미만' },
              { value: '15시간이상', label: '시간제 15시간 이상' },
            ]} />

          <FormField label="지원 동기" name="motivation" type="textarea" register={register}
            error={errors.motivation} rows={4} />

          {/* 개인정보보호법 제15조 동의란 */}
          <div style={{ background: '#f8f8f8', padding: '14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            <p style={{ margin: '0 0 8px', fontWeight: 600 }}>개인정보 수집·이용 동의 (필수)</p>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <tbody>
                <tr><td style={tdStyle}>수집·이용 목적</td><td style={tdStyle}>수강 상담 및 교육과정 등록 처리</td></tr>
                <tr><td style={tdStyle}>수집 항목</td><td style={tdStyle}>이름, 생년월일, 성별, 전화번호, 주거지, 병역(해당자), 취업상태, 지원동기</td></tr>
                <tr><td style={tdStyle}>보유·이용 기간</td><td style={tdStyle}>상담 완료 후 1년, 이후 즉시 파기</td></tr>
                <tr><td style={tdStyle}>제3자 제공</td><td style={tdStyle}>없음</td></tr>
                <tr><td style={tdStyle}>동의 거부 권리</td><td style={tdStyle}>거부 가능 (단, 수강 신청 불가)</td></tr>
              </tbody>
            </table>
          </div>

          <FormField label="위 개인정보 수집·이용에 동의합니다" name="privacy_agreed" type="checkbox"
            register={register} error={errors.privacy_agreed}
            options={[{ value: true, label: '동의합니다 (필수)' }]} />

          {status === 'error' && (
            <p style={{ color: 'red', fontSize: '14px' }}>{errorMsg}</p>
          )}

          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="button" onClick={onClose} style={{ ...btnStyle, background: '#999', flex: 1 }}>취소</button>
            <button type="submit" disabled={status === 'loading'} style={{ ...btnStyle, flex: 2 }}>
              {status === 'loading' ? '신청 중...' : '신청하기'}
            </button>
          </div>
        </form>
      </div>
    </Overlay>
  )
}

function Overlay({ children, onClose }) {
  return (
    <div onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex',
               alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
      <div onClick={e => e.stopPropagation()} style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        {children}
      </div>
    </div>
  )
}

const modalStyle = { background: '#fff', borderRadius: '12px', padding: '28px', width: '100%', maxWidth: '520px' }
const btnStyle   = { padding: '12px', background: '#3355cc', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer', fontWeight: 600 }
const tdStyle    = { padding: '4px 8px', border: '1px solid #ddd', verticalAlign: 'top' }
```

- [ ] **Step 2: 커밋**

```bash
git add src/components/ApplyModal.jsx
git commit -m "feat: ApplyModal 수강신청 모달 (개인정보보호법 동의란, Zod 검증)"
```

---

## Phase 4 — 페이지

### Task 13: Home.jsx

**Files:**
- Create: `src/pages/Home.jsx`
- Create: `src/styles/global.css`

- [ ] **Step 1: global.css 작성**

```css
/* src/styles/global.css */
/* 작성일: 2026-06-08 | 전역 스타일. 반응형 기준점: 768px(태블릿), 480px(모바일) */

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Pretendard', 'Apple SD Gothic Neo', sans-serif; color: #222; background: #f9f9f9; }

.container { max-width: 1100px; margin: 0 auto; padding: 0 20px; }

.course-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-top: 40px;
}

@media (max-width: 768px) {
  .course-grid { grid-template-columns: 1fr; }
}
```

- [ ] **Step 2: Home.jsx 작성**

```jsx
// src/pages/Home.jsx
// 작성일: 2026-06-08
// 메인 홍보 페이지. courses.js의 강좌 목록을 카드로 표시하고 신청 모달을 연다.

import { useState } from 'react'
import { courses } from '../data/courses'
import CourseCard from '../components/CourseCard'
import ApplyModal from '../components/ApplyModal'
import '../styles/global.css'

export default function Home() {
  const [selectedCourse, setSelectedCourse] = useState(null)

  return (
    <div>
      <header style={{ background: '#3355cc', color: '#fff', padding: '40px 20px', textAlign: 'center' }}>
        <div className="container">
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>개강 안내</h1>
          <p style={{ fontSize: '18px', opacity: 0.9 }}>아래 강좌 중 원하는 과정을 선택하여 신청하세요</p>
        </div>
      </header>

      <main className="container">
        <div className="course-grid">
          {courses.map(course => (
            <CourseCard key={course.id} course={course} onApply={setSelectedCourse} />
          ))}
        </div>

        <div style={{ textAlign: 'center', margin: '48px 0 24px', color: '#666', fontSize: '14px' }}>
          신청 후 상담을 통해 최종 등록이 완료됩니다.
        </div>
      </main>

      {selectedCourse && (
        <ApplyModal course={selectedCourse} onClose={() => setSelectedCourse(null)} />
      )}
    </div>
  )
}
```

- [ ] **Step 3: 커밋**

```bash
git add src/pages/Home.jsx src/styles/
git commit -m "feat: Home 메인 페이지 (강좌 그리드, 신청 모달 연동, 반응형)"
```

---

### Task 14: Confirm.jsx

**Files:**
- Create: `src/pages/Confirm.jsx`

- [ ] **Step 1: Confirm.jsx 작성**

```jsx
// src/pages/Confirm.jsx
// 작성일: 2026-06-08
// 신청확인 페이지. 이름+전화번호로 신청 내역을 조회하고 상태를 표시.

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { checkApplication } from '../lib/api'

const STATUS_LABEL = { '접수': '접수 완료', '상담예정': '상담 예정', '상담완료': '상담 완료' }
const STATUS_COLOR = { '접수': '#f0a500', '상담예정': '#3355cc', '상담완료': '#22aa55' }

export default function Confirm() {
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const { register, handleSubmit } = useForm()

  const onSubmit = async ({ name, phone }) => {
    setLoading(true)
    setError('')
    try {
      const res = await checkApplication(name, phone)
      setResults(res)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f9f9f9', padding: '40px 20px' }}>
      <div style={{ maxWidth: '480px', margin: '0 auto' }}>
        <h1 style={{ marginBottom: '24px', textAlign: 'center' }}>신청 확인</h1>

        <form onSubmit={handleSubmit(onSubmit)}
          style={{ background: '#fff', padding: '28px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>이름</label>
            <input {...register('name', { required: true })} style={inputStyle} placeholder="신청 시 입력한 이름" />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>전화번호</label>
            <input {...register('phone', { required: true })} style={inputStyle} placeholder="010-0000-0000" />
          </div>
          {error && <p style={{ color: 'red', marginBottom: '12px', fontSize: '14px' }}>{error}</p>}
          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: '12px', background: '#3355cc', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer' }}>
            {loading ? '조회 중...' : '신청 내역 확인'}
          </button>
        </form>

        {results && !results.found && (
          <p style={{ textAlign: 'center', marginTop: '24px', color: '#666' }}>
            신청 내역을 찾을 수 없습니다. 이름과 전화번호를 확인해주세요.
          </p>
        )}

        {results?.found && (
          <div style={{ marginTop: '24px' }}>
            {results.applications.map(app => (
              <div key={app.id}
                style={{ background: '#fff', padding: '20px', borderRadius: '12px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{app.course}</strong>
                  <span style={{ background: STATUS_COLOR[app.status], color: '#fff', borderRadius: '20px', padding: '4px 14px', fontSize: '13px' }}>
                    {STATUS_LABEL[app.status]}
                  </span>
                </div>
                <p style={{ marginTop: '8px', color: '#666', fontSize: '14px' }}>
                  신청일: {new Date(app.created_at).toLocaleDateString('ko-KR')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '15px' }
```

- [ ] **Step 2: 커밋**

```bash
git add src/pages/Confirm.jsx
git commit -m "feat: Confirm 신청확인 페이지 (상태 색상 표시)"
```

---

### Task 15: Admin.jsx

**Files:**
- Create: `src/pages/Admin.jsx`

- [ ] **Step 1: Admin.jsx 작성 (500줄 한계로 기능별 분리)**

```jsx
// src/pages/Admin.jsx
// 작성일: 2026-06-08
// 관리자 페이지: 로그인(JWT), 신청자 목록, 상태/메모/카카오톡 수정.
// JWT 슬라이딩 세션: 20분 무활동 → 자동 로그아웃, 2시간 절대 만료.
// 비밀번호 변경: Supabase Secrets의 ADMIN_PASSWORD 값 변경.

import { useState, useEffect, useCallback, useRef } from 'react'
import { adminLogin, adminRefresh, adminGetApplications, adminUpdateApplication } from '../lib/api'

const IDLE_MS    = 20 * 60 * 1000   // 20분 무활동 타임아웃
const THROTTLE_MS = 60 * 1000       // refresh 호출 최소 간격 1분
const COURSE_NAMES = { '': '전체', '1': '컴퓨터 활용', '2': 'Figma UI/UX', '3': '전산세무', '4': '영상반' }

// JWT는 sessionStorage에 저장 (탭 닫으면 소멸)
const getToken  = () => sessionStorage.getItem('admin_jwt')
const setToken  = (t) => sessionStorage.setItem('admin_jwt', t)
const clearToken = () => sessionStorage.removeItem('admin_jwt')

export default function Admin() {
  const [token,        setTokenState]  = useState(getToken)
  const [applications, setApplications] = useState([])
  const [courseFilter, setCourseFilter] = useState('')
  const [selected,     setSelected]    = useState(null)
  const [loginError,   setLoginError]  = useState('')
  const [loading,      setLoading]     = useState(false)
  const lastRefreshRef = useRef(0)
  const idleTimerRef   = useRef(null)

  // 활동 감지 → JWT 슬라이딩 갱신 (throttle 1분)
  const onActivity = useCallback(async () => {
    const now = Date.now()
    if (now - lastRefreshRef.current < THROTTLE_MS) return
    lastRefreshRef.current = now

    // idle 타이머 재설정
    clearTimeout(idleTimerRef.current)
    idleTimerRef.current = setTimeout(() => {
      clearToken()
      setTokenState(null)
      alert('20분간 활동이 없어 자동 로그아웃 되었습니다.')
    }, IDLE_MS)

    const jwt = getToken()
    if (!jwt) return
    try {
      const res = await adminRefresh(jwt)
      setToken(res.token)
      setTokenState(res.token)
    } catch {
      clearToken()
      setTokenState(null)
    }
  }, [])

  useEffect(() => {
    if (!token) return
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']
    events.forEach(e => window.addEventListener(e, onActivity, { passive: true }))
    onActivity()  // 최초 마운트 시 타이머 시작
    return () => {
      events.forEach(e => window.removeEventListener(e, onActivity))
      clearTimeout(idleTimerRef.current)
    }
  }, [token, onActivity])

  // 강좌 필터 변경 시 목록 재조회
  useEffect(() => {
    if (!token) return
    setLoading(true)
    adminGetApplications(token, courseFilter || undefined)
      .then(res => setApplications(res.applications))
      .catch(() => { clearToken(); setTokenState(null) })
      .finally(() => setLoading(false))
  }, [token, courseFilter])

  const handleLogin = async (e) => {
    e.preventDefault()
    const pw = e.target.password.value
    try {
      const res = await adminLogin(pw)
      setToken(res.token)
      setTokenState(res.token)
      setLoginError('')
    } catch (err) {
      setLoginError(err.message)
    }
  }

  const handleLogout = () => {
    clearToken()
    setTokenState(null)
    clearTimeout(idleTimerRef.current)
  }

  const handleUpdate = async (id, fields) => {
    await adminUpdateApplication(token, { id, ...fields })
    setApplications(prev => prev.map(a => a.id === id ? { ...a, ...fields } : a))
    if (selected?.id === id) setSelected(prev => ({ ...prev, ...fields }))
  }

  if (!token) return <LoginPage onLogin={handleLogin} error={loginError} />

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* 사이드바 */}
      <aside style={{ width: '200px', background: '#1a2a5e', color: '#fff', padding: '24px 16px', flexShrink: 0 }}>
        <h2 style={{ fontSize: '16px', marginBottom: '24px' }}>관리자</h2>
        <p style={{ fontSize: '13px', marginBottom: '20px', opacity: 0.7 }}>강좌 필터</p>
        {Object.entries(COURSE_NAMES).map(([val, label]) => (
          <button key={val} onClick={() => setCourseFilter(val)}
            style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px',
              marginBottom: '4px', borderRadius: '6px', border: 'none', cursor: 'pointer',
              background: courseFilter === val ? '#3355cc' : 'transparent', color: '#fff', fontSize: '14px' }}>
            {label}
          </button>
        ))}
        <button onClick={handleLogout}
          style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px',
            marginTop: '32px', border: 'none', background: 'transparent', color: '#ff9999', cursor: 'pointer', fontSize: '14px' }}>
          로그아웃
        </button>
      </aside>

      {/* 목록 */}
      <main style={{ flex: 1, padding: '24px', overflow: 'auto' }}>
        <h1 style={{ marginBottom: '20px' }}>신청자 목록 {loading && <span style={{ fontSize: '14px', color: '#888' }}>로딩 중...</span>}</h1>
        {applications.map(app => (
          <ApplicationRow key={app.id} app={app} onSelect={setSelected} onUpdate={handleUpdate} />
        ))}
        {!loading && applications.length === 0 && (
          <p style={{ color: '#888' }}>신청자가 없습니다.</p>
        )}
      </main>

      {/* 상세 패널 */}
      {selected && (
        <DetailPanel app={selected} onClose={() => setSelected(null)} onUpdate={handleUpdate} />
      )}
    </div>
  )
}

function LoginPage({ onLogin, error }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9f9f9' }}>
      <form onSubmit={onLogin} style={{ background: '#fff', padding: '40px', borderRadius: '12px', width: '320px', boxShadow: '0 2px 12px rgba(0,0,0,0.1)' }}>
        <h1 style={{ marginBottom: '24px', fontSize: '22px' }}>관리자 로그인</h1>
        <input name="password" type="password" placeholder="비밀번호" autoComplete="current-password"
          style={{ width: '100%', padding: '10px 12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '15px', marginBottom: '12px' }} />
        {error && <p style={{ color: 'red', fontSize: '13px', marginBottom: '12px' }}>{error}</p>}
        <button type="submit"
          style={{ width: '100%', padding: '12px', background: '#3355cc', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer' }}>
          로그인
        </button>
      </form>
    </div>
  )
}

function ApplicationRow({ app, onSelect, onUpdate }) {
  const STATUS_COLOR = { '접수': '#f0a500', '상담예정': '#3355cc', '상담완료': '#22aa55' }
  return (
    <div onClick={() => onSelect(app)}
      style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: '#fff',
        borderRadius: '10px', marginBottom: '10px', cursor: 'pointer', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
      <div style={{ flex: 1 }}>
        <strong>{app.name}</strong>
        <span style={{ marginLeft: '8px', fontSize: '13px', color: '#888' }}>{app.courses?.name}</span>
        <div style={{ fontSize: '13px', color: '#666', marginTop: '2px' }}>
          {app.phone.replace(/(\d{3})-(\d{4})-(\d{4})/, '$1-****-$3')}  ·  {new Date(app.created_at).toLocaleDateString('ko-KR')}
        </div>
      </div>
      <select value={app.status} onClick={e => e.stopPropagation()}
        onChange={e => onUpdate(app.id, { status: e.target.value })}
        style={{ padding: '6px 10px', borderRadius: '6px', border: `1px solid ${STATUS_COLOR[app.status]}`, color: STATUS_COLOR[app.status], fontWeight: 600 }}>
        {['접수','상담예정','상담완료'].map(s => <option key={s} value={s}>{s}</option>)}
      </select>
    </div>
  )
}

function DetailPanel({ app, onClose, onUpdate }) {
  const [memo,      setMemo]      = useState(app.memo ?? '')
  const [kakaoLink, setKakaoLink] = useState(app.kakao_link ?? '')
  const [saving,    setSaving]    = useState(false)

  const save = async () => {
    setSaving(true)
    await onUpdate(app.id, { memo, kakao_link: kakaoLink }).finally(() => setSaving(false))
  }

  return (
    <aside style={{ width: '340px', background: '#fff', borderLeft: '1px solid #e0e0e0', padding: '24px', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '18px' }}>{app.name}</h2>
        <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer' }}>×</button>
      </div>
      <Row label="강좌" value={app.courses?.name} />
      <Row label="생년월일" value={app.birth_date} />
      <Row label="성별" value={app.gender} />
      <Row label="전화번호" value={app.phone} />
      <Row label="주거지" value={app.address} />
      {app.military && <Row label="병역" value={app.military} />}
      <Row label="국민취업제도" value={app.national_employment ? '참여' : '미참여'} />
      <Row label="근로 여부" value={app.employment_hours} />
      {app.motivation && <Row label="지원동기" value={app.motivation} />}

      <div style={{ marginTop: '20px' }}>
        <label style={{ display: 'block', fontWeight: 500, marginBottom: '4px' }}>메모</label>
        <textarea value={memo} onChange={e => setMemo(e.target.value)} rows={4}
          style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '6px', resize: 'vertical' }} />
      </div>
      <div style={{ marginTop: '12px' }}>
        <label style={{ display: 'block', fontWeight: 500, marginBottom: '4px' }}>카카오 오픈채팅 링크</label>
        <input value={kakaoLink} onChange={e => setKakaoLink(e.target.value)}
          style={{ width: '100%', padding: '8px 10px', border: '1px solid #ccc', borderRadius: '6px' }}
          placeholder="https://open.kakao.com/..." />
        {kakaoLink && (
          <a href={kakaoLink} target="_blank" rel="noopener noreferrer"
            style={{ display: 'block', marginTop: '8px', color: '#f0a500', fontSize: '14px' }}>
            오픈채팅방 열기 →
          </a>
        )}
      </div>
      <button onClick={save} disabled={saving}
        style={{ marginTop: '16px', width: '100%', padding: '10px', background: '#3355cc',
          color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
        {saving ? '저장 중...' : '저장'}
      </button>
    </aside>
  )
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', fontSize: '14px' }}>
      <span style={{ color: '#888', minWidth: '90px' }}>{label}</span>
      <span>{value}</span>
    </div>
  )
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/pages/Admin.jsx
git commit -m "feat: Admin 관리자 페이지 (JWT 슬라이딩 세션, idle timeout, 상세 패널)"
```

---

### Task 16: App.jsx + main.jsx 라우팅 연결

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/main.jsx`

- [ ] **Step 1: App.jsx 작성**

```jsx
// src/App.jsx
// 작성일: 2026-06-08
// 페이지 라우팅. 새 페이지 추가 시 Route를 여기에 추가하세요.

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home    from './pages/Home'
import Confirm from './pages/Confirm'
import Admin   from './pages/Admin'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"        element={<Home />} />
        <Route path="/confirm" element={<Confirm />} />
        <Route path="/admin"   element={<Admin />} />
      </Routes>
    </BrowserRouter>
  )
}
```

- [ ] **Step 2: main.jsx 작성**

```jsx
// src/main.jsx
// 작성일: 2026-06-08 | 앱 진입점. 수정 불필요.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode><App /></StrictMode>
)
```

- [ ] **Step 3: 개발 서버 실행 후 전체 화면 확인**

```bash
npm run dev
```
- `http://localhost:5173` → 강좌 카드 4개 표시 확인
- `http://localhost:5173/confirm` → 신청확인 폼 표시 확인
- `http://localhost:5173/admin` → 로그인 화면 표시 확인

- [ ] **Step 4: 커밋**

```bash
git add src/App.jsx src/main.jsx
git commit -m "feat: 라우팅 연결 (/, /confirm, /admin)"
```

---

## Phase 5 — Google Apps Script

### Task 17: Google Apps Script 웹훅

**Files:**
- Create: `google-apps-script/sheets-webhook.gs`

- [ ] **Step 1: sheets-webhook.gs 작성**

```javascript
// google-apps-script/sheets-webhook.gs
// 작성일: 2026-06-08
// Google Apps Script 웹 앱. Edge Function에서 POST 요청을 받아 Sheets에 기록.
// 배포 방법: Google Apps Script → 배포 → 웹 앱 → 액세스: 모든 사용자
// WEBHOOK_SECRET: 스크립트 속성(파일 > 프로젝트 속성)에 설정.

const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID'  // ← 실제 ID로 교체
const COURSE_SHEET_MAP = { 1: '컴퓨터활용', 2: 'FigmaUIUX', 3: '전산세무', 4: '영상반' }

function doPost(e) {
  // 인증 토큰 검증
  const secret = PropertiesService.getScriptProperties().getProperty('WEBHOOK_SECRET')
  const reqSecret = e.parameter.secret || (e.postData && JSON.parse(e.postData.contents || '{}').secret)
  // 헤더에서 시크릿 확인 (Apps Script는 헤더 직접 접근 불가 → body에 포함)
  if (reqSecret !== secret) {
    return ContentService.createTextOutput(JSON.stringify({ error: 'unauthorized' }))
      .setMimeType(ContentService.MimeType.JSON)
  }

  const data = JSON.parse(e.postData.contents)
  const sheetName = COURSE_SHEET_MAP[data.course_id] || '기타'
  const ss    = SpreadsheetApp.openById(SPREADSHEET_ID)
  let sheet   = ss.getSheetByName(sheetName)

  // 시트가 없으면 생성 + 헤더 행 추가
  if (!sheet) {
    sheet = ss.insertSheet(sheetName)
    sheet.appendRow(['신청ID','신청일시','이름','생년월일','성별','전화번호','주거지','병역','국민취업','근로여부','지원동기'])
  }

  sheet.appendRow([
    data.id,
    new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }),
    data.name,
    data.birth_date,
    data.gender,
    data.phone,
    data.address,
    data.military || '',
    data.national_employment ? 'O' : 'X',
    data.employment_hours,
    data.motivation || '',
  ])

  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON)
}
```

- [ ] **Step 2: Google Apps Script 배포**

1. [script.google.com](https://script.google.com) → 새 프로젝트
2. 위 코드 붙여넣기
3. 파일 → 프로젝트 속성 → 스크립트 속성 → `WEBHOOK_SECRET` 값 추가
4. 배포 → 웹 앱 → 액세스: **모든 사용자** → 배포
5. 발급된 URL → Supabase Secrets `SHEETS_WEBHOOK_URL`에 입력

- [ ] **Step 3: 커밋**

```bash
git add google-apps-script/
git commit -m "feat: Google Apps Script 웹훅 (시크릿 인증, 강좌별 시트 자동 분리)"
```

---

## Phase 6 — 배포 및 보안 검증

### Task 18: Vercel 배포 + 환경변수 설정

- [ ] **Step 1: GitHub 레포지토리 연결 및 Vercel 배포**

```bash
git remote add origin https://github.com/Kimbang1/HomeProto.git
git push -u origin main
```
Vercel 대시보드 → New Project → GitHub 레포 선택 → Import

- [ ] **Step 2: Vercel 환경변수 설정**

Vercel 대시보드 → Settings → Environment Variables:
```
VITE_SUPABASE_URL      = https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY = eyJ...
```

- [ ] **Step 3: Supabase Edge Function Secrets 설정**

Supabase 대시보드 → Edge Functions → Secrets:
```
ADMIN_PASSWORD          = (강력한 비밀번호)
JWT_SECRET              = (32자 이상 랜덤 문자열)
SHEETS_WEBHOOK_URL      = (Apps Script 배포 URL)
SHEETS_WEBHOOK_SECRET   = (WEBHOOK_SECRET 동일값)
SLACK_WEBHOOK_URL       = (Slack/Discord 웹훅 URL)
```

- [ ] **Step 4: Edge Functions 배포**

```bash
npx supabase functions deploy admin-login
npx supabase functions deploy admin-refresh
npx supabase functions deploy apply
npx supabase functions deploy check-application
npx supabase functions deploy admin
```
Expected: `✓ Deployed` 메시지 5개

---

### Task 19: 보안 검증

- [ ] **Step 1: Rate Limit 검증**

```bash
# 6회 연속 로그인 실패 → 429 응답 확인
for i in {1..6}; do
  curl -X POST https://your-project.supabase.co/functions/v1/admin-login \
    -H "Content-Type: application/json" -d '{"password":"wrong"}'
done
```
Expected: 처음 5회는 401, 6번째는 429

- [ ] **Step 2: JWT 위조 검증**

```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.fake.signature" \
  https://your-project.supabase.co/functions/v1/admin
```
Expected: 401 + Slack 알림 수신 확인

- [ ] **Step 3: CORS 검증**

```bash
curl -H "Origin: https://evil.com" \
  -H "Authorization: Bearer {valid-token}" \
  https://your-project.supabase.co/functions/v1/admin
```
Expected: `Access-Control-Allow-Origin` 헤더가 `evil.com`이 아닌 허용 도메인으로 응답

- [ ] **Step 4: 중복 신청 검증**

동일 전화번호 + 동일 강좌로 2회 신청 → Expected: 두 번째 신청에서 409 응답

- [ ] **Step 5: 최종 커밋**

```bash
git add -A
git commit -m "chore: 배포 설정 완료, 보안 검증 체크리스트"
```

---

## 자체 검토 (Spec Coverage)

| 설계 요구사항 | 구현 Task |
|--------------|-----------|
| 반응형 디자인 | Task 13 (CSS Grid, @media) |
| 강좌 홍보 페이지 | Task 13 (Home.jsx) |
| 수강신청 모달 + 전체 폼 필드 | Task 12 (ApplyModal.jsx) |
| 성별=남 일 때만 병역 표시 | Task 12 (watch('gender')) |
| 개인정보보호법 동의서 | Task 12 (table 형식) |
| 신청확인 페이지 (/confirm) | Task 14 (Confirm.jsx) |
| 관리자 페이지 + JWT 로그인 | Task 15 (Admin.jsx) |
| 슬라이딩 세션 (20분/2시간) | Task 15 (onActivity, abs_exp) |
| 상담 상태 관리 | Task 15 (ApplicationRow) |
| 메모 + 카카오톡 링크 | Task 15 (DetailPanel) |
| Supabase DB 저장 | Task 7 (apply/index.ts) |
| Google Sheets 동기화 | Task 7 + Task 17 |
| Rate Limiting (3종 엔드포인트) | Task 4 (rateLimit.ts) |
| JWT 서명·검증 | Task 3 (auth.ts) |
| 감사 로그 (12종 이벤트) | Task 4 (logger.ts) |
| Slack/Discord 보안 알림 | Task 4 (alert.ts) |
| CORS 도메인 제한 | Task 3 (cors.ts) |
| RLS anon 차단 | Task 2 (002_security.sql) |
| 중복 신청 방지 | Task 2 (UNIQUE 제약) + Task 7 |
| 비밀번호 마스킹 (관리자 목록) | Task 15 (ApplicationRow) |
| 타이밍 공격 방지 | Task 8 (200ms 지연) |
| 보안 HTTP 헤더 | Task 1 (vercel.json) |
| courses.js 비개발자 수정 | Task 10 (courses.js 주석) |
| 파일당 500줄 이하 | 전 파일 준수 확인됨 |
