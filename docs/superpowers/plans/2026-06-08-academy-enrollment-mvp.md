# ?™ì› ?˜ê°•? ì²­ ?¬ì´??MVP êµ¬í˜„ ê³„íš

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** ?™ì› ê°•ì¢Œ ?ë³´Â·?˜ê°•? ì²­Â·ê´€ë¦¬ì ?ë‹´ ê´€ë¦?ê¸°ëŠ¥??ê°–ì¶˜ ë°˜ì‘???¹ì‚¬?´íŠ¸ MVP êµ¬ì¶•

**Architecture:** React(Vite) ?„ë¡ ?¸ì—”?œëŠ” Supabase Edge Function???µí•´?œë§Œ DB???‘ê·¼?œë‹¤. Edge Function 5ì¢…ì´ ê²€ì¦Â·ì¸ì¦Â·ë¡œê¹…Â·ì•Œë¦¼ì„ ?´ë‹¹?˜ê³ , ? ì²­ ?°ì´?°ëŠ” Supabase DB?€ Google Sheets???´ì¤‘ ?€?¥ëœ?? ê´€ë¦¬ì ?¸ì…˜?€ JWT ?¬ë¼?´ë”©(20ë¶?idle timeout, 2?œê°„ ?ˆë? ë§Œë£Œ) ë°©ì‹?¼ë¡œ ë³´í˜¸?œë‹¤.

**Tech Stack:** React 18, Vite 5, React Router v6, React Hook Form, Zod, Supabase(PostgreSQL + Edge Functions/Deno + pg_cron), Google Apps Script, Vercel, GitHub Actions

---

## ?Œì¼ ë§?
```
HomeProto/
?œâ??€ vercel.json                          # ë³´ì•ˆ ?¤ë”
?œâ??€ .env.example                         # ?˜ê²½ë³€???˜í”Œ
?œâ??€ index.html
?œâ??€ vite.config.js
?œâ??€ src/
??  ?œâ??€ main.jsx                         # ì§„ì…????  ?œâ??€ App.jsx                          # ?¼ìš°??(/, /confirm, /admin)
??  ?œâ??€ data/
??  ??  ?”â??€ courses.js                   # ??ê°•ì¢Œ ?°ì´??(ë¹„ê°œë°œì ?˜ì •)
??  ?œâ??€ lib/
??  ??  ?”â??€ api.js                       # Edge Function fetch ?˜í¼
??  ?œâ??€ components/
??  ??  ?œâ??€ FormField.jsx                # ???…ë ¥ ê³µí†µ ì»´í¬?ŒíŠ¸
??  ??  ?œâ??€ CourseCard.jsx               # ê°•ì¢Œ ì¹´ë“œ
??  ??  ?”â??€ ApplyModal.jsx               # ?˜ê°•? ì²­ ëª¨ë‹¬
??  ?œâ??€ components/
??  ??  ?œâ??€ FormField.jsx                # ???…ë ¥ ê³µí†µ ì»´í¬?ŒíŠ¸
??  ??  ?œâ??€ CourseCard.jsx               # ê°•ì¢Œ ì¹´ë“œ
??  ??  ?œâ??€ ApplyModal.jsx               # ?˜ê°•? ì²­ ëª¨ë‹¬
??  ??  ?”â??€ ErrorBoundary.jsx            # ?…ì‹ ê·??„ì—­ ?¤ë¥˜ ì²˜ë¦¬
??  ?œâ??€ pages/
??  ??  ?œâ??€ Home.jsx                     # ë©”ì¸ ?ë³´ ?˜ì´ì§€
??  ??  ?œâ??€ Confirm.jsx                  # ? ì²­?•ì¸ ?˜ì´ì§€
??  ??  ?œâ??€ Admin.jsx                    # ê´€ë¦¬ì ?˜ì´ì§€
??  ??  ?”â??€ AdminLogs.jsx                # ?…ì‹ ê·?ë³´ì•ˆ ë¡œê·¸ ì¡°íšŒ ?˜ì´ì§€
??  ?”â??€ styles/
??      ?”â??€ global.css                   # ?„ì—­ CSS (ë°˜ì‘??
?œâ??€ supabase/
??  ?œâ??€ migrations/
??  ??  ?œâ??€ 001_schema.sql               # ê¸°ë³¸ ?Œì´ë¸???  ??  ?œâ??€ 002_security.sql             # ë¡œê·¸ ?Œì´ë¸?+ RLS + ?œì•½
??  ??  ?”â??€ 003_cron.sql                 # ?…ì‹ ê·?pg_cron ê°œì¸?•ë³´ ?ë™ ?Œê¸°
??  ?”â??€ functions/
??      ?œâ??€ _shared/
??      ??  ?œâ??€ auth.ts                  # JWT ?œëª…Â·ê²€ì¦???      ??  ?œâ??€ rateLimit.ts             # IP ?”ì²­ ???œí•œ
??      ??  ?œâ??€ logger.ts                # admin_access_log ê¸°ë¡
??      ??  ?œâ??€ alert.ts                 # Slack/Discord ?¹í›… ?Œë¦¼
??      ??  ?”â??€ cors.ts                  # CORS ?¤ë” ê³µí†µ
??      ?œâ??€ admin-login/index.ts         # ë¡œê·¸??+ JWT ë°œê¸‰
??      ?œâ??€ admin-refresh/index.ts       # JWT ?¬ë¼?´ë”© ê°±ì‹ 
??      ?œâ??€ apply/index.ts               # ?˜ê°•? ì²­ ì²˜ë¦¬
??      ?œâ??€ check-application/index.ts   # ?¬ìš©??? ì²­?•ì¸
??      ?œâ??€ admin/index.ts               # ê´€ë¦¬ì ì¡°íšŒÂ·?˜ì •
??      ?”â??€ admin-logs/index.ts          # ?…ì‹ ê·?ë³´ì•ˆ ë¡œê·¸ ì¡°íšŒ
?œâ??€ .github/
??  ?”â??€ workflows/
??      ?”â??€ ci.yml                       # ?…ì‹ ê·?CI/CD (?ŒìŠ¤??+ ë°°í¬)
?”â??€ google-apps-script/
    ?”â??€ sheets-webhook.gs                # Sheets ?ë™ ê¸°ë¡
```

---

## Phase 0 ???„ë¡œ?íŠ¸ ë¶€?¸ìŠ¤?¸ë©

### Task 1: Vite + React ì´ˆê¸°??ë°??˜ì¡´???¤ì¹˜

**Files:**
- Create: `vite.config.js`
- Create: `src/main.jsx`
- Create: `src/App.jsx`
- Create: `.env.example`
- Create: `vercel.json`

- [x] **Step 1: Vite ?„ë¡œ?íŠ¸ ?ì„±**

```bash
cd "C:\Users\hi01\Desktop\H\def\HomeProto"
npm create vite@latest . -- --template react
```
?„ë¡¬?„íŠ¸?ì„œ `y` (?„ì¬ ?”ë ‰? ë¦¬ ?¬ìš©) ? íƒ.

- [x] **Step 2: ?˜ì¡´???¤ì¹˜**

```bash
npm install react-router-dom react-hook-form zod @hookform/resolvers
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom @vitest/coverage-v8
```

- [x] **Step 3: vite.config.js ?¤ì •**

```js
// vite.config.js
// ?‘ì„±?? 2026-06-08 | Vite ë¹Œë“œ ?¤ì •. ?ŒìŠ¤???˜ê²½(jsdom) ?¬í•¨.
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

- [x] **Step 4: ?ŒìŠ¤???‹ì—… ?Œì¼ ?ì„±**

```js
// src/test-setup.js
import '@testing-library/jest-dom'
```

- [x] **Step 5: vercel.json ë³´ì•ˆ ?¤ë” ?¤ì •**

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

- [x] **Step 6: .env.example ?ì„±**

```
# .env.example
# Vercel ?˜ê²½ë³€?˜ë¡œ ?¤ì • (VITE_ ?‘ë‘?´ëŠ” ë¸Œë¼?°ì? ë²ˆë“¤???¬í•¨??
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...

# Supabase Edge Function Secrets (?€?œë³´?œì—?œë§Œ ?¤ì •, ?ˆë? ?¬ê¸° ?…ë ¥ ê¸ˆì?)
# SUPABASE_SERVICE_ROLE_KEY=
# ADMIN_PASSWORD=
# JWT_SECRET=                   # 32???´ìƒ ?œë¤ ë¬¸ì??# SHEETS_WEBHOOK_URL=
# SHEETS_WEBHOOK_SECRET=
# SLACK_WEBHOOK_URL=
```

- [x] **Step 7: ì»¤ë°‹**

```bash
git add -A
git commit -m "chore: Vite+React ?„ë¡œ?íŠ¸ ì´ˆê¸°?? ë³´ì•ˆ?¤ë”, ?˜ê²½ë³€???˜í”Œ"
```

---

### Task 2: Supabase ë§ˆì´ê·¸ë ˆ?´ì…˜ ?‘ì„±

**Files:**
- Create: `supabase/migrations/001_schema.sql`
- Create: `supabase/migrations/002_security.sql`

- [x] **Step 1: 001_schema.sql ?‘ì„±**

```sql
-- supabase/migrations/001_schema.sql
-- ?‘ì„±?? 2026-06-08
-- ê°•ì¢Œ ?Œì´ë¸”ê³¼ ?˜ê°•? ì²­ ?Œì´ë¸??ì„±

CREATE TABLE courses (
  id   smallint PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name text NOT NULL
);

INSERT INTO courses VALUES
  (1, 'computer', 'ì»´í“¨???œìš©'),
  (2, 'figma',    'Figma UI/UX'),
  (3, 'tax',      '?„ì‚°?¸ë¬´'),
  (4, 'video',    '?ìƒë°?);

CREATE TABLE applications (
  id                  uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at          timestamptz NOT NULL    DEFAULT now(),
  course_id           smallint    NOT NULL    REFERENCES courses(id),
  name                text        NOT NULL    CHECK (char_length(name) <= 50),
  birth_date          date        NOT NULL,
  gender              text        NOT NULL    CHECK (gender IN ('??, '??)),
  phone               text        NOT NULL,
  address             text        NOT NULL    CHECK (char_length(address) <= 100),
  military            text                    CHECK (military IN ('?´ë‹¹?†ìŒ','ë³µë¬´ì¤?,'ë³µë¬´?„ë£Œ','ë©´ì œ')),
  national_employment boolean     NOT NULL    DEFAULT false,
  employment_hours    text        NOT NULL    CHECK (employment_hours IN ('ë¬´ì§','15?œê°„ë¯¸ë§Œ','15?œê°„?´ìƒ')),
  motivation          text                    CHECK (char_length(motivation) <= 1000),
  privacy_agreed      boolean     NOT NULL    DEFAULT false,
  status              text        NOT NULL    DEFAULT '?‘ìˆ˜' CHECK (status IN ('?‘ìˆ˜','?ë‹´?ˆì •','?ë‹´?„ë£Œ')),
  memo                text,
  kakao_link          text,
  CONSTRAINT unique_phone_course UNIQUE (phone, course_id)
);
```

- [x] **Step 2: 002_security.sql ?‘ì„±**

```sql
-- supabase/migrations/002_security.sql
-- ?‘ì„±?? 2026-06-08
-- ê°ì‚¬ ë¡œê·¸, Rate Limit ?Œì´ë¸? RLS ?•ì±… ?¤ì •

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

-- RLS: courses???„êµ¬???½ê¸° ê°€??(ê°•ì¢Œ ëª©ë¡ ?œì‹œ??
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "courses_public_read" ON courses FOR SELECT USING (true);

-- RLS: ?˜ë¨¸ì§€ ?Œì´ë¸”ì? anon ?„ë©´ ì°¨ë‹¨ (Edge Functionë§?service_roleë¡??‘ê·¼)
ALTER TABLE applications    ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_access_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limit_log   ENABLE ROW LEVEL SECURITY;
```

- [x] **Step 3: Supabase CLIë¡?ë§ˆì´ê·¸ë ˆ?´ì…˜ ?ìš©**

```bash
npx supabase db push
```
Expected: `Applying migration 001_schema.sql... done` / `002_security.sql... done`

- [x] **Step 4: ì»¤ë°‹**

```bash
git add supabase/
git commit -m "feat: DB ?¤í‚¤ë§?ë§ˆì´ê·¸ë ˆ?´ì…˜ (courses, applications, ê°ì‚¬ë¡œê·¸, RLS)"
```

---

## Phase 1 ??Edge Function ê³µí†µ ëª¨ë“ˆ

### Task 3: cors.ts + auth.ts (JWT ?œëª…Â·ê²€ì¦?

**Files:**
- Create: `supabase/functions/_shared/cors.ts`
- Create: `supabase/functions/_shared/auth.ts`

- [x] **Step 1: cors.ts ?‘ì„±**

```typescript
// supabase/functions/_shared/cors.ts
// ?‘ì„±?? 2026-06-08 | ?ˆìš© Origin ëª©ë¡ ê´€ë¦? ???„ë©”??ì¶”ê? ??ALLOWED_ORIGINS??ì¶”ê?.

const ALLOWED_ORIGINS = [
  'https://your-academy.vercel.app',  // ë°°í¬ ???¤ì œ ?„ë©”?¸ìœ¼ë¡?ë³€ê²?  'http://localhost:5173',            // ë¡œì»¬ ê°œë°œ??]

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

- [x] **Step 2: auth.ts ?‘ì„±**

```typescript
// supabase/functions/_shared/auth.ts
// ?‘ì„±?? 2026-06-08 | JWT ë°œê¸‰Â·ê²€ì¦? Web Crypto API ?¬ìš© (?¸ë? ?¼ì´ë¸ŒëŸ¬ë¦??†ìŒ).
// JWT êµ¬ì¡°: { role, iat(ìµœì´ˆë°œê¸‰), abs_exp(2?œê°„?ˆë?ë§Œë£Œ), exp(20ë¶„ìŠ¬?¼ì´?? }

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
  if (!secret) throw new Error('JWT_SECRET ?˜ê²½ë³€?˜ê? ?¤ì •?˜ì? ?Šì•˜?µë‹ˆ??)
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

// ? ê·œ ë°œê¸‰??(ë¡œê·¸????
export function makeLoginPayload(): JWTPayload {
  const now = Math.floor(Date.now() / 1000)
  return { role: 'admin', iat: now, abs_exp: now + 7200, exp: now + 1200 }
}

// ê°±ì‹ ??(refresh ?? ??abs_expÂ·iat ? ì?, expë§??°ì¥
export function makeRefreshPayload(existing: JWTPayload): JWTPayload {
  return { ...existing, exp: Math.floor(Date.now() / 1000) + 1200 }
}

export function extractBearer(req: Request): string | null {
  const auth = req.headers.get('authorization') ?? ''
  return auth.startsWith('Bearer ') ? auth.slice(7) : null
}
```

- [x] **Step 3: ì»¤ë°‹**

```bash
git add supabase/functions/_shared/
git commit -m "feat: Edge Function ê³µí†µ ëª¨ë“ˆ cors.ts + auth.ts (JWT HMAC-SHA256)"
```

---

### Task 4: rateLimit.ts + logger.ts + alert.ts

**Files:**
- Create: `supabase/functions/_shared/rateLimit.ts`
- Create: `supabase/functions/_shared/logger.ts`
- Create: `supabase/functions/_shared/alert.ts`

- [x] **Step 1: rateLimit.ts ?‘ì„±**

```typescript
// supabase/functions/_shared/rateLimit.ts
// ?‘ì„±?? 2026-06-08 | IPë³??”ì²­ ???œí•œ.
// ?œí•œ ?Ÿìˆ˜ ë³€ê²? checkRateLimit ?¸ì¶œë¶€??maxCount/windowMinutes ?˜ì •.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

export interface RateLimitConfig {
  endpoint: string
  maxCount: number      // ?ˆìš© ìµœë? ?Ÿìˆ˜
  windowMinutes: number // ì§‘ê³„ ?œê°„ ?ˆë„??ë¶?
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

- [x] **Step 2: logger.ts ?‘ì„±**

```typescript
// supabase/functions/_shared/logger.ts
// ?‘ì„±?? 2026-06-08 | admin_access_log ?Œì´ë¸”ì— ëª¨ë“  ?‘ê·¼ ?œë„ ê¸°ë¡.
// ?´ë²¤??? í˜• ì¶”ê? ??DB ë§ˆì´ê·¸ë ˆ?´ì…˜ê³?event_type CHECK ?œì•½???¨ê»˜ ?˜ì •.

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

- [x] **Step 3: alert.ts ?‘ì„±**

```typescript
// supabase/functions/_shared/alert.ts
// ?‘ì„±?? 2026-06-08 | ë¹„ì¸ê°€ ?‘ê·¼ ?ì? ??Slack/Discord ?¹í›…?¼ë¡œ ì¦‰ì‹œ ?Œë¦¼.
// ?Œë¦¼ ?˜ì‹  ì±„ë„ ë³€ê²? Supabase Secrets??SLACK_WEBHOOK_URL ê°’ì„ ë³€ê²?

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

  const emoji   = isImmediate ? '?š¨' : '? ï¸'
  const level   = isImmediate ? '?„í—˜' : 'ê²½ê³ '
  const kstTime = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })

  const text = [
    `${emoji} [?™ì› ?œìŠ¤??ë³´ì•ˆ ?Œë¦¼] ${level}`,
    `? í˜•: ${eventType}`,
    `?œê°: ${kstTime} (KST)`,
    `IP:   ${ip}`,
    `ê¸°ê¸°: ${userAgent.slice(0, 80)}`,
    extra ? `?ì„¸: ${JSON.stringify(extra)}` : null,
    `??Supabase ?€?œë³´??admin_access_log ?ì„œ ?ì„¸ ?•ì¸ ê°€??,
  ].filter(Boolean).join('\n')

  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  }).catch(() => {})  // ?Œë¦¼ ?¤íŒ¨ê°€ ë³?ê¸°ëŠ¥??ë§‰ìœ¼ë©?????}
```

- [x] **Step 4: ì»¤ë°‹**

```bash
git add supabase/functions/_shared/
git commit -m "feat: Edge Function ê³µí†µ ëª¨ë“ˆ rateLimit, logger, alert"
```

---

## Phase 2 ??Edge Functions

### Task 5: admin-login

**Files:**
- Create: `supabase/functions/admin-login/index.ts`

- [x] **Step 1: admin-login/index.ts ?‘ì„±**

```typescript
// supabase/functions/admin-login/index.ts
// ?‘ì„±?? 2026-06-08
// ê´€ë¦¬ì ë¡œê·¸?? ë¹„ë?ë²ˆí˜¸ ê²€ì¦???JWT ë°œê¸‰. Rate Limit 5??10ë¶?
// ë¹„ë?ë²ˆí˜¸ ë³€ê²? Supabase Secrets??ADMIN_PASSWORD ê°?ë³€ê²?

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

  // Rate Limit: 10ë¶???5??ì´ˆê³¼ ì°¨ë‹¨
  const rl = await checkRateLimit(ip, { endpoint: 'admin-login', maxCount: 5, windowMinutes: 10 })
  if (rl.blocked) {
    await log({ event_type: 'rate_limit_exceeded', result: 'blocked', ip_address: ip, user_agent: userAgent })
    await sendAlertIfNeeded('rate_limit_exceeded', ip, userAgent, { endpoint: 'admin-login' })
    return new Response(JSON.stringify({ error: '? ì‹œ ???¤ì‹œ ?œë„?´ì£¼?¸ìš”' }), { status: 429, headers })
  }

  const { password } = await req.json().catch(() => ({}))
  const adminPw = Deno.env.get('ADMIN_PASSWORD') ?? ''

  // ?ìˆ˜?œê°„ ë¹„êµë¡??€?´ë° ê³µê²© ë°©ì?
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
    // 3???´ìƒ ?¤íŒ¨ ???Œë¦¼
    if (rl.count >= 3) {
      await sendAlertIfNeeded('login_fail', ip, userAgent, { attempts: rl.count })
    }
    return new Response(JSON.stringify({ error: 'ë¹„ë?ë²ˆí˜¸ê°€ ?¬ë°”ë¥´ì? ?ŠìŠµ?ˆë‹¤' }), { status: 401, headers })
  }

  const token = await signJWT(makeLoginPayload())
  await log({ event_type: 'login_success', result: 'success', ip_address: ip, user_agent: userAgent })
  return new Response(JSON.stringify({ token }), { status: 200, headers })
})
```

- [x] **Step 2: ë¡œì»¬ ?ŒìŠ¤??*

```bash
npx supabase functions serve admin-login --env-file .env.local
# ?¤ë¥¸ ?°ë??ì—??
curl -X POST http://localhost:54321/functions/v1/admin-login \
  -H "Content-Type: application/json" \
  -d '{"password":"test_wrong"}'
# Expected: {"error":"ë¹„ë?ë²ˆí˜¸ê°€ ?¬ë°”ë¥´ì? ?ŠìŠµ?ˆë‹¤"} 401
```

- [x] **Step 3: ì»¤ë°‹**

```bash
git add supabase/functions/admin-login/
git commit -m "feat: admin-login Edge Function (JWT ë°œê¸‰, Rate Limit, ê°ì‚¬ë¡œê·¸)"
```

---

### Task 6: admin-refresh

**Files:**
- Create: `supabase/functions/admin-refresh/index.ts`

- [x] **Step 1: admin-refresh/index.ts ?‘ì„±**

```typescript
// supabase/functions/admin-refresh/index.ts
// ?‘ì„±?? 2026-06-08
// JWT ?¬ë¼?´ë”© ê°±ì‹ : ?œë™ ê°ì? ??expë¥?20ë¶??°ì¥. abs_exp(2?œê°„ ?ˆë? ë§Œë£Œ)??ë³€ê²?ë¶ˆê?.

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
    return new Response(JSON.stringify({ error: '?¸ì¦???„ìš”?©ë‹ˆ?? }), { status: 401, headers })
  }

  if (!payload) {
    // ?œëª… ë¶ˆì¼ì¹? ?„ì¡° ? í°
    await log({ event_type: 'token_invalid', result: 'fail', ip_address: ip, user_agent: userAgent })
    await sendAlertIfNeeded('token_invalid', ip, userAgent)
    return new Response(JSON.stringify({ error: '? íš¨?˜ì? ?Šì? ? í°?…ë‹ˆ?? }), { status: 401, headers })
  }

  const now = Math.floor(Date.now() / 1000)
  if (payload.abs_exp < now) {
    await log({ event_type: 'abs_timeout', result: 'fail', ip_address: ip, user_agent: userAgent })
    return new Response(JSON.stringify({ error: '?¸ì…˜??ë§Œë£Œ?˜ì—ˆ?µë‹ˆ?? ?¤ì‹œ ë¡œê·¸?¸í•´ì£¼ì„¸??' }), { status: 401, headers })
  }

  const newToken = await signJWT(makeRefreshPayload(payload))
  await log({ event_type: 'token_refreshed', result: 'success', ip_address: ip, user_agent: userAgent })
  return new Response(JSON.stringify({ token: newToken }), { status: 200, headers })
})
```

- [x] **Step 2: ì»¤ë°‹**

```bash
git add supabase/functions/admin-refresh/
git commit -m "feat: admin-refresh Edge Function (?¬ë¼?´ë”© JWT ê°±ì‹ , abs_exp ê²€ì¦?"
```

---

### Task 7: apply

**Files:**
- Create: `supabase/functions/apply/index.ts`

- [x] **Step 1: apply/index.ts ?‘ì„±**

```typescript
// supabase/functions/apply/index.ts
// ?‘ì„±?? 2026-06-08
// ?˜ê°•? ì²­ ì²˜ë¦¬: Zod ê²€ì¦???Supabase INSERT ??Google Sheets ?™ê¸°??
// Rate Limit: IP??3???œê°„.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://esm.sh/zod@3'
import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { checkRateLimit, getClientIP } from '../_shared/rateLimit.ts'

const schema = z.object({
  course_id:           z.number().int().min(1).max(4),
  name:                z.string().min(1).max(50),
  birth_date:          z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  gender:              z.enum(['??, '??]),
  phone:               z.string().regex(/^010-\d{4}-\d{4}$/),
  address:             z.string().min(1).max(100),
  military:            z.enum(['?´ë‹¹?†ìŒ','ë³µë¬´ì¤?,'ë³µë¬´?„ë£Œ','ë©´ì œ']).nullable().optional(),
  national_employment: z.boolean(),
  employment_hours:    z.enum(['ë¬´ì§','15?œê°„ë¯¸ë§Œ','15?œê°„?´ìƒ']),
  motivation:          z.string().max(1000).optional(),
  privacy_agreed:      z.literal(true, { errorMap: () => ({ message: 'ê°œì¸?•ë³´ ?˜ì§‘Â·?´ìš©???™ì˜?´ì•¼ ?©ë‹ˆ?? }) }),
})

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip      = getClientIP(req)
  const headers = { ...corsHeaders(req), 'Content-Type': 'application/json' }

  const rl = await checkRateLimit(ip, { endpoint: 'apply', maxCount: 3, windowMinutes: 60 })
  if (rl.blocked) {
    return new Response(JSON.stringify({ error: '? ì‹œ ???¤ì‹œ ?œë„?´ì£¼?¸ìš”' }), { status: 429, headers })
  }

  const body   = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: '?…ë ¥ê°’ì„ ?•ì¸?´ì£¼?¸ìš”', details: parsed.error.flatten().fieldErrors }),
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
    if (error.code === '23505') {  // unique ?œì•½ ?„ë°˜ = ì¤‘ë³µ ? ì²­
      return new Response(JSON.stringify({ error: '?´ë? ?´ë‹¹ ê°•ì¢Œ??? ì²­?˜ì…¨?µë‹ˆ?? }), { status: 409, headers })
    }
    return new Response(JSON.stringify({ error: '? ì²­ ì²˜ë¦¬ ì¤??¤ë¥˜ê°€ ë°œìƒ?ˆìŠµ?ˆë‹¤' }), { status: 500, headers })
  }

  // Google Sheets ?™ê¸°??(?¤íŒ¨?´ë„ ? ì²­?€ ?„ë£Œë¡?ì²˜ë¦¬)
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

- [x] **Step 2: ì»¤ë°‹**

```bash
git add supabase/functions/apply/
git commit -m "feat: apply Edge Function (Zod ê²€ì¦? ì¤‘ë³µë°©ì?, Sheets ?™ê¸°??"
```

---

### Task 8: check-application

**Files:**
- Create: `supabase/functions/check-application/index.ts`

- [x] **Step 1: check-application/index.ts ?‘ì„±**

```typescript
// supabase/functions/check-application/index.ts
// ?‘ì„±?? 2026-06-08
// ?¬ìš©??? ì²­ ?•ì¸: ?´ë¦„+?„í™”ë²ˆí˜¸ë¡?ì¡°íšŒ. ë¯¼ê°?•ë³´ ë§ˆìŠ¤????ë°˜í™˜.
// ?€?´ë° ê³µê²© ë°©ì?: ?ˆì½”??? ë¬´?€ ë¬´ê??˜ê²Œ 200ms ì§€?????‘ë‹µ.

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
    return new Response(JSON.stringify({ error: '? ì‹œ ???¤ì‹œ ?œë„?´ì£¼?¸ìš”' }), { status: 429, headers })
  }

  const body   = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: '?´ë¦„ê³??„í™”ë²ˆí˜¸ë¥??•ì¸?´ì£¼?¸ìš”' }), { status: 400, headers })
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

  // ?€?´ë° ê³µê²© ë°©ì?: ??ƒ 200ms ?´ìƒ ?Œìš”?˜ë„ë¡??€ê¸?  const elapsed = Date.now() - start
  if (elapsed < 200) await new Promise(r => setTimeout(r, 200 - elapsed))

  if (!data || data.length === 0) {
    return new Response(
      JSON.stringify({ found: false, message: '? ì²­ ?´ì—­??ì°¾ì„ ???†ìŠµ?ˆë‹¤' }),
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

- [x] **Step 2: ì»¤ë°‹**

```bash
git add supabase/functions/check-application/
git commit -m "feat: check-application Edge Function (ë§ˆìŠ¤?? ?€?´ë° ê³µê²© ë°©ì?)"
```

---

### Task 9: admin (GET + PATCH)

**Files:**
- Create: `supabase/functions/admin/index.ts`

- [x] **Step 1: admin/index.ts ?‘ì„±**

```typescript
// supabase/functions/admin/index.ts
// ?‘ì„±?? 2026-06-08
// ê´€ë¦¬ì ?„ìš©: GET = ? ì²­??ëª©ë¡, PATCH = ?íƒœ/ë©”ëª¨/ì¹´í†¡ë§í¬ ?˜ì •.
// ëª¨ë“  ?‘ê·¼ ?œë„ë¥?admin_access_log??ê¸°ë¡.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://esm.sh/zod@3'
import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { verifyJWT, extractBearer } from '../_shared/auth.ts'
import { log } from '../_shared/logger.ts'
import { sendAlertIfNeeded } from '../_shared/alert.ts'
import { getClientIP } from '../_shared/rateLimit.ts'

const patchSchema = z.object({
  id:          z.string().uuid(),
  status:      z.enum(['?‘ìˆ˜','?ë‹´?ˆì •','?ë‹´?„ë£Œ']).optional(),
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
    return new Response(JSON.stringify({ error: '?¸ì¦???„ìš”?©ë‹ˆ?? }), { status: 401, headers })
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
      return new Response(JSON.stringify({ error: 'ì¡°íšŒ ì¤??¤ë¥˜ê°€ ë°œìƒ?ˆìŠµ?ˆë‹¤' }), { status: 500, headers })
    }

    await log({ event_type: 'data_read', result: 'success', ip_address: ip, user_agent: ua,
      details: { course_filter: courseId } })
    return new Response(JSON.stringify({ applications: data }), { status: 200, headers })
  }

  if (req.method === 'PATCH') {
    const body   = await req.json().catch(() => null)
    const parsed = patchSchema.safeParse(body)
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: '?…ë ¥ê°’ì„ ?•ì¸?´ì£¼?¸ìš”' }), { status: 400, headers })
    }

    const { id, ...updates } = parsed.data
    const { error } = await supabase.from('applications').update(updates).eq('id', id)
    if (error) {
      return new Response(JSON.stringify({ error: '?˜ì • ì¤??¤ë¥˜ê°€ ë°œìƒ?ˆìŠµ?ˆë‹¤' }), { status: 500, headers })
    }

    await log({ event_type: 'data_update', result: 'success', ip_address: ip, user_agent: ua,
      details: { id, changed_fields: Object.keys(updates) } })
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers })
  }

  return new Response(JSON.stringify({ error: 'ì§€?í•˜ì§€ ?ŠëŠ” ?”ì²­?…ë‹ˆ?? }), { status: 405, headers })
})
```

- [x] **Step 2: ì»¤ë°‹**

```bash
git add supabase/functions/admin/
git commit -m "feat: admin Edge Function (GET ëª©ë¡ì¡°íšŒ, PATCH ?íƒœ/ë©”ëª¨ ?˜ì •, JWT ê²€ì¦?"
```

---

## Phase 3 ???„ë¡ ?¸ì—”??ê³µí†µ

### Task 10: courses.js + api.js

**Files:**
- Create: `src/data/courses.js`
- Create: `src/lib/api.js`

- [x] **Step 1: courses.js ?‘ì„± (ë¹„ê°œë°œì ?˜ì • ?¬ì¸??**

```js
// src/data/courses.js
// ?‘ì„±?? 2026-06-08
// ?…â˜… ê°•ì¢Œ ?•ë³´ ?˜ì • ?Œì¼ ?…â˜…
// ???Œì¼ë§??˜ì •?˜ë©´ ?¬ì´?¸ì˜ ê°•ì¢Œ ?´ìš©??ë°”ë€ë‹ˆ??
// id(?ë¬¸)???ˆë? ë³€ê²½í•˜ì§€ ë§ˆì„¸?? ?˜ë¨¸ì§€???ìœ ë¡?²Œ ?˜ì • ê°€?¥í•©?ˆë‹¤.

export const courses = [
  {
    id: 1,                          // ??ë³€ê²?ê¸ˆì?
    slug: 'computer',               // ??ë³€ê²?ê¸ˆì?
    title: 'ì»´í“¨???œìš©',
    tagline: 'ê¸°ì´ˆë¶€???¤ë¬´ê¹Œì?',  // ì¹´ë“œ ?ë‹¨ ??ì¤?ë¬¸êµ¬
    description: '?‘ì?, ?œê?, ?¸í„°???œìš© ???…ë¬´???„ìš”??ì»´í“¨??ê¸°ì´ˆë¥?ë°°ì›?ˆë‹¤.',
    schedule: 'ë§¤ì£¼ ?”Â·ìˆ˜ ?¤ì „ 10:00 ~ 12:00',
    duration: '3ê°œì›”',
    price: '00ë§Œì›',
    highlights: ['êµ???ê²©ì¦?ì·¨ë“ ì§€??, 'ì·¨ì—… ?°ê³„'],  // ì¹´ë“œ ?˜ë‹¨ ë±ƒì?
  },
  {
    id: 2,
    slug: 'figma',
    title: 'Figma UI/UX',
    tagline: '?”ì?????„ì „ ?•ë³µ',
    description: 'Figmaë¥??œìš©??UI/UX ?”ì???¤ë¬´ ê³¼ì •?…ë‹ˆ??',
    schedule: 'ë§¤ì£¼ ?”Â·ëª© ?¤í›„ 2:00 ~ 5:00',
    duration: '3ê°œì›”',
    price: '00ë§Œì›',
    highlights: ['?¬íŠ¸?´ë¦¬???œì‘', '?„ì§ ê°•ì‚¬'],
  },
  {
    id: 3,
    slug: 'tax',
    title: '?„ì‚°?¸ë¬´',
    tagline: '?¸ë¬´ ?ê²©ì¦??„ì„±ë°?,
    description: '?„ì‚°?¸ë¬´ 1Â·2ê¸??ê²©ì¦?ì·¨ë“??ëª©í‘œë¡??˜ëŠ” ì§‘ì¤‘ ê³¼ì •?…ë‹ˆ??',
    schedule: 'ë§¤ì£¼ ?”Â·ìˆ˜Â·ê¸??¤ì „ 9:00 ~ 12:00',
    duration: '4ê°œì›”',
    price: '00ë§Œì›',
    highlights: ['?ê²©ì¦?ì·¨ë“ ë³´ì¥ë°?, '?¤ìŠµ ?„ì£¼'],
  },
  {
    id: 4,
    slug: 'video',
    title: '?ìƒë°?,
    tagline: '? íŠœë¸ŒÂ·SNS ?ìƒ ?œì‘',
    description: 'ê¸°íš, ì´¬ì˜, ?¸ì§‘ê¹Œì? ?ìƒ ?œì‘ ??ê³¼ì •??ë°°ì›?ˆë‹¤.',
    schedule: 'ë§¤ì£¼ ?”Â·ëª© ?¤ì „ 10:00 ~ 1:00',
    duration: '2ê°œì›”',
    price: '00ë§Œì›',
    highlights: ['?¥ë¹„ ?œê³µ', 'ì±„ë„ ?´ì˜ ?¸í•˜??],
  },
]
```

- [x] **Step 2: api.js ?‘ì„±**

```js
// src/lib/api.js
// ?‘ì„±?? 2026-06-08
// ëª¨ë“  Edge Function ?¸ì¶œ?????Œì¼?ì„œ ê´€ë¦¬í•©?ˆë‹¤.
// API URL ë³€ê²½ì´ ?„ìš”?˜ë©´ BASE_URLë§??˜ì •?˜ì„¸??

const BASE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`

async function callEdge(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error ?? '?¤ë¥˜ê°€ ë°œìƒ?ˆìŠµ?ˆë‹¤'), { status: res.status, data })
  return data
}

// ?˜ê°•? ì²­
export const submitApplication = (body) =>
  callEdge('/apply', { method: 'POST', body: JSON.stringify(body) })

// ? ì²­ ?•ì¸
export const checkApplication = (name, phone) =>
  callEdge('/check-application', { method: 'POST', body: JSON.stringify({ name, phone }) })

// ê´€ë¦¬ì ë¡œê·¸??export const adminLogin = (password) =>
  callEdge('/admin-login', { method: 'POST', body: JSON.stringify({ password }) })

// JWT ?¬ë¼?´ë”© ê°±ì‹ 
export const adminRefresh = (token) =>
  callEdge('/admin-refresh', { method: 'POST', headers: { Authorization: `Bearer ${token}` } })

// ê´€ë¦¬ì ëª©ë¡ ì¡°íšŒ
export const adminGetApplications = (token, courseId) => {
  const qs = courseId ? `?course_id=${courseId}` : ''
  return callEdge(`/admin${qs}`, { headers: { Authorization: `Bearer ${token}` } })
}

// ê´€ë¦¬ì ?˜ì •
export const adminUpdateApplication = (token, body) =>
  callEdge('/admin', { method: 'PATCH', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) })
```

- [x] **Step 3: ì»¤ë°‹**

```bash
git add src/data/ src/lib/
git commit -m "feat: courses.js ê°•ì¢Œ ?°ì´?? api.js Edge Function ?¸ì¶œ ?˜í¼"
```

---

### Task 11: FormField.jsx + CourseCard.jsx

**Files:**
- Create: `src/components/FormField.jsx`
- Create: `src/components/CourseCard.jsx`
- Create: `src/components/FormField.test.jsx`

- [x] **Step 1: FormField ?ŒìŠ¤???‘ì„± (RED)**

```jsx
// src/components/FormField.test.jsx
import { render, screen } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import FormField from './FormField'

function Wrapper({ type = 'text', required = false }) {
  const { register, formState: { errors } } = useForm()
  return <FormField label="?´ë¦„" name="name" type={type}
           register={register} error={errors.name} required={required} />
}

test('labelê³?input???Œë”ë§ëœ??, () => {
  render(<Wrapper />)
  expect(screen.getByLabelText('?´ë¦„')).toBeInTheDocument()
})

test('required ?œì‹œê°€ ?˜í??œë‹¤', () => {
  render(<Wrapper required />)
  expect(screen.getByText('*')).toBeInTheDocument()
})
```

- [x] **Step 2: ?ŒìŠ¤???¤í–‰ ??FAIL ?•ì¸**

```bash
npx vitest run src/components/FormField.test.jsx
```
Expected: FAIL (FormField ë¯¸ì¡´??

- [x] **Step 3: FormField.jsx ?‘ì„±**

```jsx
// src/components/FormField.jsx
// ?‘ì„±?? 2026-06-08
// ???…ë ¥ ê³µí†µ ì»´í¬?ŒíŠ¸. label, input, ?ëŸ¬ë©”ì‹œì§€ë¥?ë¬¶ì–´???Œë”ë§?
// type??'select', 'textarea', 'radio', 'checkbox' ?„ë‹¬ ê°€??

export default function FormField({ label, name, type = 'text', register, error, required, options, rows }) {
  const id = `field-${name}`

  return (
    <div style={{ marginBottom: '16px' }}>
      <label htmlFor={id} style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
        {label} {required && <span style={{ color: 'red' }}>*</span>}
      </label>

      {type === 'select' && (
        <select id={id} {...register(name)} style={inputStyle}>
          <option value="">? íƒ?´ì£¼?¸ìš”</option>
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

- [x] **Step 4: ?ŒìŠ¤???¤í–‰ ??PASS ?•ì¸**

```bash
npx vitest run src/components/FormField.test.jsx
```
Expected: PASS (2 tests passed)

- [x] **Step 5: CourseCard.jsx ?‘ì„±**

```jsx
// src/components/CourseCard.jsx
// ?‘ì„±?? 2026-06-08
// ê°•ì¢Œ ì¹´ë“œ ì»´í¬?ŒíŠ¸. courses.js??ê°•ì¢Œ 1ê°œë? ë°›ì•„ ì¹´ë“œë¡??œì‹œ.
// onApply: ? ì²­?˜ê¸° ë²„íŠ¼ ?´ë¦­ ???¸ì¶œ?˜ëŠ” ì½œë°±.

export default function CourseCard({ course, onApply }) {
  return (
    <div style={cardStyle}>
      <p style={{ margin: '0 0 4px', fontSize: '13px', color: '#666' }}>{course.tagline}</p>
      <h2 style={{ margin: '0 0 12px', fontSize: '22px' }}>{course.title}</h2>
      <p style={{ margin: '0 0 16px', color: '#444', lineHeight: 1.6 }}>{course.description}</p>

      <div style={{ fontSize: '14px', color: '#555', marginBottom: '16px' }}>
        <div>?“… {course.schedule}</div>
        <div>?±ï¸ ?˜ê°•ê¸°ê°„: {course.duration}</div>
        <div>?’° ?˜ê°•ë£? {course.price}</div>
      </div>

      {course.highlights?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
          {course.highlights.map(h => (
            <span key={h} style={badgeStyle}>{h}</span>
          ))}
        </div>
      )}

      <button onClick={() => onApply(course)} style={btnStyle}>
        ?˜ê°• ? ì²­?˜ê¸°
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

- [x] **Step 6: ì»¤ë°‹**

```bash
git add src/components/
git commit -m "feat: FormField ê³µí†µ ì»´í¬?ŒíŠ¸, CourseCard ì»´í¬?ŒíŠ¸ (TDD)"
```

---

### Task 12: ApplyModal.jsx

**Files:**
- Create: `src/components/ApplyModal.jsx`

- [x] **Step 1: ApplyModal.jsx ?‘ì„±**

```jsx
// src/components/ApplyModal.jsx
// ?‘ì„±?? 2026-06-08
// ?˜ê°•? ì²­ ëª¨ë‹¬. ê°œì¸?•ë³´ ?…ë ¥ ??+ ê°œì¸?•ë³´ë³´í˜¸ë²??™ì˜?€ ?¬í•¨.
// ???„ë“œ ì¶”ê? ?? useForm defaultValues, schema, JSX ???ì—­ ?œì„œë¡??˜ì •.

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState } from 'react'
import FormField from './FormField'
import { submitApplication } from '../lib/api'

const schema = z.object({
  name:                z.string().min(1, '?´ë¦„???…ë ¥?˜ì„¸??).max(50),
  birth_date:          z.string().min(1, '?ë…„?”ì¼???…ë ¥?˜ì„¸??),
  gender:              z.enum(['??,'??], { required_error: '?±ë³„??? íƒ?˜ì„¸?? }),
  phone:               z.string().regex(/^010-\d{4}-\d{4}$/, '010-0000-0000 ?•ì‹?¼ë¡œ ?…ë ¥?˜ì„¸??),
  address:             z.string().min(1, 'ì£¼ê±°ì§€ë¥??…ë ¥?˜ì„¸??).max(100),
  military:            z.enum(['?´ë‹¹?†ìŒ','ë³µë¬´ì¤?,'ë³µë¬´?„ë£Œ','ë©´ì œ']).optional(),
  national_employment: z.boolean().default(false),
  employment_hours:    z.enum(['ë¬´ì§','15?œê°„ë¯¸ë§Œ','15?œê°„?´ìƒ'], { required_error: 'ê·¼ë¡œ ?¬ë?ë¥?? íƒ?˜ì„¸?? }),
  motivation:          z.string().max(1000).optional(),
  privacy_agreed:      z.literal(true, { errorMap: () => ({ message: 'ê°œì¸?•ë³´ ?˜ì§‘Â·?´ìš©???™ì˜?´ì•¼ ? ì²­ ê°€?¥í•©?ˆë‹¤' }) }),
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
          <h2 style={{ color: '#3355cc' }}>? ì²­ ?„ë£Œ!</h2>
          <p>?˜ê°• ? ì²­???‘ìˆ˜?˜ì—ˆ?µë‹ˆ??<br />?´ë‹¹?ê? ?•ì¸ ???°ë½?œë¦¬ê² ìŠµ?ˆë‹¤.</p>
          <button onClick={onClose} style={btnStyle}>?«ê¸°</button>
        </div>
      </Overlay>
    )
  }

  return (
    <Overlay onClose={onClose}>
      <div style={modalStyle}>
        <h2 style={{ marginTop: 0 }}>{course.title} ?˜ê°• ? ì²­</h2>
        <form onSubmit={handleSubmit(onSubmit)}>

          <FormField label="?´ë¦„" name="name" register={register} error={errors.name} required />
          <FormField label="?ë…„?”ì¼" name="birth_date" type="date" register={register} error={errors.birth_date} required />
          <FormField label="?±ë³„" name="gender" type="radio" register={register} error={errors.gender} required
            options={[{ value: '??, label: '?? }, { value: '??, label: '?? }]} />

          {gender === '?? && (
            <FormField label="ë³‘ì—­?¬í•­" name="military" type="radio" register={register} error={errors.military}
              options={[
                { value: '?´ë‹¹?†ìŒ', label: '?´ë‹¹?†ìŒ' }, { value: 'ë³µë¬´ì¤?, label: 'ë³µë¬´ì¤? },
                { value: 'ë³µë¬´?„ë£Œ', label: 'ë³µë¬´?„ë£Œ' }, { value: 'ë©´ì œ', label: 'ë©´ì œ' },
              ]} />
          )}

          <FormField label="?„í™”ë²ˆí˜¸" name="phone" type="tel" register={register} error={errors.phone} required />
          <FormField label="ì£¼ê±°ì§€" name="address" register={register} error={errors.address} required />

          <FormField label="êµ??ì·¨ì—…?œë„ ì°¸ì—¬ ?¬ë?" name="national_employment" type="checkbox"
            register={register} error={errors.national_employment}
            options={[{ value: true, label: 'êµ??ì·¨ì—…?œë„??ì°¸ì—¬ ì¤‘ì…?ˆë‹¤' }]} />

          <FormField label="ê·¼ë¡œ ?¬ë?" name="employment_hours" type="radio" register={register}
            error={errors.employment_hours} required
            options={[
              { value: 'ë¬´ì§', label: 'ë¬´ì§' },
              { value: '15?œê°„ë¯¸ë§Œ', label: '?œê°„??15?œê°„ ë¯¸ë§Œ' },
              { value: '15?œê°„?´ìƒ', label: '?œê°„??15?œê°„ ?´ìƒ' },
            ]} />

          <FormField label="ì§€???™ê¸°" name="motivation" type="textarea" register={register}
            error={errors.motivation} rows={4} />

          {/* ê°œì¸?•ë³´ë³´í˜¸ë²???5ì¡??™ì˜?€ */}
          <div style={{ background: '#f8f8f8', padding: '14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            <p style={{ margin: '0 0 8px', fontWeight: 600 }}>ê°œì¸?•ë³´ ?˜ì§‘Â·?´ìš© ?™ì˜ (?„ìˆ˜)</p>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <tbody>
                <tr><td style={tdStyle}>?˜ì§‘Â·?´ìš© ëª©ì </td><td style={tdStyle}>?˜ê°• ?ë‹´ ë°?êµìœ¡ê³¼ì • ?±ë¡ ì²˜ë¦¬</td></tr>
                <tr><td style={tdStyle}>?˜ì§‘ ??ª©</td><td style={tdStyle}>?´ë¦„, ?ë…„?”ì¼, ?±ë³„, ?„í™”ë²ˆí˜¸, ì£¼ê±°ì§€, ë³‘ì—­(?´ë‹¹??, ì·¨ì—…?íƒœ, ì§€?ë™ê¸?/td></tr>
                <tr><td style={tdStyle}>ë³´ìœ Â·?´ìš© ê¸°ê°„</td><td style={tdStyle}>?ë‹´ ?„ë£Œ ??1?? ?´í›„ ì¦‰ì‹œ ?Œê¸°</td></tr>
                <tr><td style={tdStyle}>?????œê³µ</td><td style={tdStyle}>?†ìŒ</td></tr>
                <tr><td style={tdStyle}>?™ì˜ ê±°ë? ê¶Œë¦¬</td><td style={tdStyle}>ê±°ë? ê°€??(?? ?˜ê°• ? ì²­ ë¶ˆê?)</td></tr>
              </tbody>
            </table>
          </div>

          <FormField label="??ê°œì¸?•ë³´ ?˜ì§‘Â·?´ìš©???™ì˜?©ë‹ˆ?? name="privacy_agreed" type="checkbox"
            register={register} error={errors.privacy_agreed}
            options={[{ value: true, label: '?™ì˜?©ë‹ˆ??(?„ìˆ˜)' }]} />

          {status === 'error' && (
            <p style={{ color: 'red', fontSize: '14px' }}>{errorMsg}</p>
          )}

          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="button" onClick={onClose} style={{ ...btnStyle, background: '#999', flex: 1 }}>ì·¨ì†Œ</button>
            <button type="submit" disabled={status === 'loading'} style={{ ...btnStyle, flex: 2 }}>
              {status === 'loading' ? '? ì²­ ì¤?..' : '? ì²­?˜ê¸°'}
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

- [x] **Step 2: ì»¤ë°‹**

```bash
git add src/components/ApplyModal.jsx
git commit -m "feat: ApplyModal ?˜ê°•? ì²­ ëª¨ë‹¬ (ê°œì¸?•ë³´ë³´í˜¸ë²??™ì˜?€, Zod ê²€ì¦?"
```

---

## Phase 4 ???˜ì´ì§€

### Task 13: Home.jsx

**Files:**
- Create: `src/pages/Home.jsx`
- Create: `src/styles/global.css`

- [x] **Step 1: global.css ?‘ì„±**

```css
/* src/styles/global.css */
/* ?‘ì„±?? 2026-06-08 | ?„ì—­ ?¤í??? ë°˜ì‘??ê¸°ì??? 768px(?œë¸”ë¦?, 480px(ëª¨ë°”?? */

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

- [x] **Step 2: Home.jsx ?‘ì„±**

```jsx
// src/pages/Home.jsx
// ?‘ì„±?? 2026-06-08
// ë©”ì¸ ?ë³´ ?˜ì´ì§€. courses.js??ê°•ì¢Œ ëª©ë¡??ì¹´ë“œë¡??œì‹œ?˜ê³  ? ì²­ ëª¨ë‹¬???°ë‹¤.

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
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>ê°œê°• ?ˆë‚´</h1>
          <p style={{ fontSize: '18px', opacity: 0.9 }}>?„ë˜ ê°•ì¢Œ ì¤??í•˜??ê³¼ì •??? íƒ?˜ì—¬ ? ì²­?˜ì„¸??/p>
        </div>
      </header>

      <main className="container">
        <div className="course-grid">
          {courses.map(course => (
            <CourseCard key={course.id} course={course} onApply={setSelectedCourse} />
          ))}
        </div>

        <div style={{ textAlign: 'center', margin: '48px 0 24px', color: '#666', fontSize: '14px' }}>
          ? ì²­ ???ë‹´???µí•´ ìµœì¢… ?±ë¡???„ë£Œ?©ë‹ˆ??
        </div>
      </main>

      {selectedCourse && (
        <ApplyModal course={selectedCourse} onClose={() => setSelectedCourse(null)} />
      )}
    </div>
  )
}
```

- [x] **Step 3: ì»¤ë°‹**

```bash
git add src/pages/Home.jsx src/styles/
git commit -m "feat: Home ë©”ì¸ ?˜ì´ì§€ (ê°•ì¢Œ ê·¸ë¦¬?? ? ì²­ ëª¨ë‹¬ ?°ë™, ë°˜ì‘??"
```

---

### Task 14: Confirm.jsx

**Files:**
- Create: `src/pages/Confirm.jsx`

- [x] **Step 1: Confirm.jsx ?‘ì„±**

```jsx
// src/pages/Confirm.jsx
// ?‘ì„±?? 2026-06-08
// ? ì²­?•ì¸ ?˜ì´ì§€. ?´ë¦„+?„í™”ë²ˆí˜¸ë¡?? ì²­ ?´ì—­??ì¡°íšŒ?˜ê³  ?íƒœë¥??œì‹œ.

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { checkApplication } from '../lib/api'

const STATUS_LABEL = { '?‘ìˆ˜': '?‘ìˆ˜ ?„ë£Œ', '?ë‹´?ˆì •': '?ë‹´ ?ˆì •', '?ë‹´?„ë£Œ': '?ë‹´ ?„ë£Œ' }
const STATUS_COLOR = { '?‘ìˆ˜': '#f0a500', '?ë‹´?ˆì •': '#3355cc', '?ë‹´?„ë£Œ': '#22aa55' }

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
        <h1 style={{ marginBottom: '24px', textAlign: 'center' }}>? ì²­ ?•ì¸</h1>

        <form onSubmit={handleSubmit(onSubmit)}
          style={{ background: '#fff', padding: '28px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>?´ë¦„</label>
            <input {...register('name', { required: true })} style={inputStyle} placeholder="? ì²­ ???…ë ¥???´ë¦„" />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>?„í™”ë²ˆí˜¸</label>
            <input {...register('phone', { required: true })} style={inputStyle} placeholder="010-0000-0000" />
          </div>
          {error && <p style={{ color: 'red', marginBottom: '12px', fontSize: '14px' }}>{error}</p>}
          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: '12px', background: '#3355cc', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer' }}>
            {loading ? 'ì¡°íšŒ ì¤?..' : '? ì²­ ?´ì—­ ?•ì¸'}
          </button>
        </form>

        {results && !results.found && (
          <p style={{ textAlign: 'center', marginTop: '24px', color: '#666' }}>
            ? ì²­ ?´ì—­??ì°¾ì„ ???†ìŠµ?ˆë‹¤. ?´ë¦„ê³??„í™”ë²ˆí˜¸ë¥??•ì¸?´ì£¼?¸ìš”.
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
                  ? ì²­?? {new Date(app.created_at).toLocaleDateString('ko-KR')}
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

- [x] **Step 2: ì»¤ë°‹**

```bash
git add src/pages/Confirm.jsx
git commit -m "feat: Confirm ? ì²­?•ì¸ ?˜ì´ì§€ (?íƒœ ?‰ìƒ ?œì‹œ)"
```

---

### Task 15: Admin.jsx

**Files:**
- Create: `src/pages/Admin.jsx`

- [x] **Step 1: Admin.jsx ?‘ì„± (500ì¤??œê³„ë¡?ê¸°ëŠ¥ë³?ë¶„ë¦¬)**

```jsx
// src/pages/Admin.jsx
// ?‘ì„±?? 2026-06-08
// ê´€ë¦¬ì ?˜ì´ì§€: ë¡œê·¸??JWT), ? ì²­??ëª©ë¡, ?íƒœ/ë©”ëª¨/ì¹´ì¹´?¤í†¡ ?˜ì •.
// JWT ?¬ë¼?´ë”© ?¸ì…˜: 20ë¶?ë¬´í™œ?????ë™ ë¡œê·¸?„ì›ƒ, 2?œê°„ ?ˆë? ë§Œë£Œ.
// ë¹„ë?ë²ˆí˜¸ ë³€ê²? Supabase Secrets??ADMIN_PASSWORD ê°?ë³€ê²?

import { useState, useEffect, useCallback, useRef } from 'react'
import { adminLogin, adminRefresh, adminGetApplications, adminUpdateApplication } from '../lib/api'

const IDLE_MS    = 20 * 60 * 1000   // 20ë¶?ë¬´í™œ???€?„ì•„??const THROTTLE_MS = 60 * 1000       // refresh ?¸ì¶œ ìµœì†Œ ê°„ê²© 1ë¶?const COURSE_NAMES = { '': '?„ì²´', '1': 'ì»´í“¨???œìš©', '2': 'Figma UI/UX', '3': '?„ì‚°?¸ë¬´', '4': '?ìƒë°? }

// JWT??sessionStorage???€??(???«ìœ¼ë©??Œë©¸)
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

  // ?œë™ ê°ì? ??JWT ?¬ë¼?´ë”© ê°±ì‹  (throttle 1ë¶?
  const onActivity = useCallback(async () => {
    const now = Date.now()
    if (now - lastRefreshRef.current < THROTTLE_MS) return
    lastRefreshRef.current = now

    // idle ?€?´ë¨¸ ?¬ì„¤??    clearTimeout(idleTimerRef.current)
    idleTimerRef.current = setTimeout(() => {
      clearToken()
      setTokenState(null)
      alert('20ë¶„ê°„ ?œë™???†ì–´ ?ë™ ë¡œê·¸?„ì›ƒ ?˜ì—ˆ?µë‹ˆ??')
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
    onActivity()  // ìµœì´ˆ ë§ˆìš´?????€?´ë¨¸ ?œì‘
    return () => {
      events.forEach(e => window.removeEventListener(e, onActivity))
      clearTimeout(idleTimerRef.current)
    }
  }, [token, onActivity])

  // ê°•ì¢Œ ?„í„° ë³€ê²???ëª©ë¡ ?¬ì¡°??  useEffect(() => {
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
      {/* ?¬ì´?œë°” */}
      <aside style={{ width: '200px', background: '#1a2a5e', color: '#fff', padding: '24px 16px', flexShrink: 0 }}>
        <h2 style={{ fontSize: '16px', marginBottom: '24px' }}>ê´€ë¦¬ì</h2>
        <p style={{ fontSize: '13px', marginBottom: '20px', opacity: 0.7 }}>ê°•ì¢Œ ?„í„°</p>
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
          ë¡œê·¸?„ì›ƒ
        </button>
      </aside>

      {/* ëª©ë¡ */}
      <main style={{ flex: 1, padding: '24px', overflow: 'auto' }}>
        <h1 style={{ marginBottom: '20px' }}>? ì²­??ëª©ë¡ {loading && <span style={{ fontSize: '14px', color: '#888' }}>ë¡œë”© ì¤?..</span>}</h1>
        {applications.map(app => (
          <ApplicationRow key={app.id} app={app} onSelect={setSelected} onUpdate={handleUpdate} />
        ))}
        {!loading && applications.length === 0 && (
          <p style={{ color: '#888' }}>? ì²­?ê? ?†ìŠµ?ˆë‹¤.</p>
        )}
      </main>

      {/* ?ì„¸ ?¨ë„ */}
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
        <h1 style={{ marginBottom: '24px', fontSize: '22px' }}>ê´€ë¦¬ì ë¡œê·¸??/h1>
        <input name="password" type="password" placeholder="ë¹„ë?ë²ˆí˜¸" autoComplete="current-password"
          style={{ width: '100%', padding: '10px 12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '15px', marginBottom: '12px' }} />
        {error && <p style={{ color: 'red', fontSize: '13px', marginBottom: '12px' }}>{error}</p>}
        <button type="submit"
          style={{ width: '100%', padding: '12px', background: '#3355cc', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer' }}>
          ë¡œê·¸??        </button>
      </form>
    </div>
  )
}

function ApplicationRow({ app, onSelect, onUpdate }) {
  const STATUS_COLOR = { '?‘ìˆ˜': '#f0a500', '?ë‹´?ˆì •': '#3355cc', '?ë‹´?„ë£Œ': '#22aa55' }
  return (
    <div onClick={() => onSelect(app)}
      style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: '#fff',
        borderRadius: '10px', marginBottom: '10px', cursor: 'pointer', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
      <div style={{ flex: 1 }}>
        <strong>{app.name}</strong>
        <span style={{ marginLeft: '8px', fontSize: '13px', color: '#888' }}>{app.courses?.name}</span>
        <div style={{ fontSize: '13px', color: '#666', marginTop: '2px' }}>
          {app.phone.replace(/(\d{3})-(\d{4})-(\d{4})/, '$1-****-$3')}  Â·  {new Date(app.created_at).toLocaleDateString('ko-KR')}
        </div>
      </div>
      <select value={app.status} onClick={e => e.stopPropagation()}
        onChange={e => onUpdate(app.id, { status: e.target.value })}
        style={{ padding: '6px 10px', borderRadius: '6px', border: `1px solid ${STATUS_COLOR[app.status]}`, color: STATUS_COLOR[app.status], fontWeight: 600 }}>
        {['?‘ìˆ˜','?ë‹´?ˆì •','?ë‹´?„ë£Œ'].map(s => <option key={s} value={s}>{s}</option>)}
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
        <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer' }}>Ã—</button>
      </div>
      <Row label="ê°•ì¢Œ" value={app.courses?.name} />
      <Row label="?ë…„?”ì¼" value={app.birth_date} />
      <Row label="?±ë³„" value={app.gender} />
      <Row label="?„í™”ë²ˆí˜¸" value={app.phone} />
      <Row label="ì£¼ê±°ì§€" value={app.address} />
      {app.military && <Row label="ë³‘ì—­" value={app.military} />}
      <Row label="êµ??ì·¨ì—…?œë„" value={app.national_employment ? 'ì°¸ì—¬' : 'ë¯¸ì°¸??} />
      <Row label="ê·¼ë¡œ ?¬ë?" value={app.employment_hours} />
      {app.motivation && <Row label="ì§€?ë™ê¸? value={app.motivation} />}

      <div style={{ marginTop: '20px' }}>
        <label style={{ display: 'block', fontWeight: 500, marginBottom: '4px' }}>ë©”ëª¨</label>
        <textarea value={memo} onChange={e => setMemo(e.target.value)} rows={4}
          style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '6px', resize: 'vertical' }} />
      </div>
      <div style={{ marginTop: '12px' }}>
        <label style={{ display: 'block', fontWeight: 500, marginBottom: '4px' }}>ì¹´ì¹´???¤í”ˆì±„íŒ… ë§í¬</label>
        <input value={kakaoLink} onChange={e => setKakaoLink(e.target.value)}
          style={{ width: '100%', padding: '8px 10px', border: '1px solid #ccc', borderRadius: '6px' }}
          placeholder="https://open.kakao.com/..." />
        {kakaoLink && (
          <a href={kakaoLink} target="_blank" rel="noopener noreferrer"
            style={{ display: 'block', marginTop: '8px', color: '#f0a500', fontSize: '14px' }}>
            ?¤í”ˆì±„íŒ…ë°??´ê¸° ??          </a>
        )}
      </div>
      <button onClick={save} disabled={saving}
        style={{ marginTop: '16px', width: '100%', padding: '10px', background: '#3355cc',
          color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
        {saving ? '?€??ì¤?..' : '?€??}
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

- [x] **Step 2: ì»¤ë°‹**

```bash
git add src/pages/Admin.jsx
git commit -m "feat: Admin ê´€ë¦¬ì ?˜ì´ì§€ (JWT ?¬ë¼?´ë”© ?¸ì…˜, idle timeout, ?ì„¸ ?¨ë„)"
```

---

### Task 16: App.jsx + main.jsx ?¼ìš°???°ê²°

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/main.jsx`

- [x] **Step 1: App.jsx ?‘ì„±**

```jsx
// src/App.jsx
// ?‘ì„±?? 2026-06-08
// ?˜ì´ì§€ ?¼ìš°?? ???˜ì´ì§€ ì¶”ê? ??Routeë¥??¬ê¸°??ì¶”ê??˜ì„¸??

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

- [x] **Step 2: main.jsx ?‘ì„±**

```jsx
// src/main.jsx
// ?‘ì„±?? 2026-06-08 | ??ì§„ì…?? ?˜ì • ë¶ˆí•„??
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode><App /></StrictMode>
)
```

- [x] **Step 3: ê°œë°œ ?œë²„ ?¤í–‰ ???„ì²´ ?”ë©´ ?•ì¸**

```bash
npm run dev
```
- `http://localhost:5173` ??ê°•ì¢Œ ì¹´ë“œ 4ê°??œì‹œ ?•ì¸
- `http://localhost:5173/confirm` ??? ì²­?•ì¸ ???œì‹œ ?•ì¸
- `http://localhost:5173/admin` ??ë¡œê·¸???”ë©´ ?œì‹œ ?•ì¸

- [x] **Step 4: ì»¤ë°‹**

```bash
git add src/App.jsx src/main.jsx
git commit -m "feat: ?¼ìš°???°ê²° (/, /confirm, /admin)"
```

---

## Phase 5 ??Google Apps Script

### Task 17: Google Apps Script ?¹í›…

**Files:**
- Create: `google-apps-script/sheets-webhook.gs`

- [x] **Step 1: sheets-webhook.gs ?‘ì„±**

```javascript
// google-apps-script/sheets-webhook.gs
// ?‘ì„±?? 2026-06-08
// Google Apps Script ???? Edge Function?ì„œ POST ?”ì²­??ë°›ì•„ Sheets??ê¸°ë¡.
// ë°°í¬ ë°©ë²•: Google Apps Script ??ë°°í¬ ?????????¡ì„¸?? ëª¨ë“  ?¬ìš©??// WEBHOOK_SECRET: ?¤í¬ë¦½íŠ¸ ?ì„±(?Œì¼ > ?„ë¡œ?íŠ¸ ?ì„±)???¤ì •.

const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID'  // ???¤ì œ IDë¡?êµì²´
const COURSE_SHEET_MAP = { 1: 'ì»´í“¨?°í™œ??, 2: 'FigmaUIUX', 3: '?„ì‚°?¸ë¬´', 4: '?ìƒë°? }

function doPost(e) {
  // ?¸ì¦ ? í° ê²€ì¦?  const secret = PropertiesService.getScriptProperties().getProperty('WEBHOOK_SECRET')
  const reqSecret = e.parameter.secret || (e.postData && JSON.parse(e.postData.contents || '{}').secret)
  // ?¤ë”?ì„œ ?œí¬ë¦??•ì¸ (Apps Script???¤ë” ì§ì ‘ ?‘ê·¼ ë¶ˆê? ??body???¬í•¨)
  if (reqSecret !== secret) {
    return ContentService.createTextOutput(JSON.stringify({ error: 'unauthorized' }))
      .setMimeType(ContentService.MimeType.JSON)
  }

  const data = JSON.parse(e.postData.contents)
  const sheetName = COURSE_SHEET_MAP[data.course_id] || 'ê¸°í?'
  const ss    = SpreadsheetApp.openById(SPREADSHEET_ID)
  let sheet   = ss.getSheetByName(sheetName)

  // ?œíŠ¸ê°€ ?†ìœ¼ë©??ì„± + ?¤ë” ??ì¶”ê?
  if (!sheet) {
    sheet = ss.insertSheet(sheetName)
    sheet.appendRow(['? ì²­ID','? ì²­?¼ì‹œ','?´ë¦„','?ë…„?”ì¼','?±ë³„','?„í™”ë²ˆí˜¸','ì£¼ê±°ì§€','ë³‘ì—­','êµ??ì·¨ì—…','ê·¼ë¡œ?¬ë?','ì§€?ë™ê¸?])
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

- [x] **Step 2: Google Apps Script ë°°í¬**

1. [script.google.com](https://script.google.com) ?????„ë¡œ?íŠ¸
2. ??ì½”ë“œ ë¶™ì—¬?£ê¸°
3. ?Œì¼ ???„ë¡œ?íŠ¸ ?ì„± ???¤í¬ë¦½íŠ¸ ?ì„± ??`WEBHOOK_SECRET` ê°?ì¶”ê?
4. ë°°í¬ ?????????¡ì„¸?? **ëª¨ë“  ?¬ìš©??* ??ë°°í¬
5. ë°œê¸‰??URL ??Supabase Secrets `SHEETS_WEBHOOK_URL`???…ë ¥

- [x] **Step 3: ì»¤ë°‹**

```bash
git add google-apps-script/
git commit -m "feat: Google Apps Script ?¹í›… (?œí¬ë¦??¸ì¦, ê°•ì¢Œë³??œíŠ¸ ?ë™ ë¶„ë¦¬)"
```

---

## Phase 6 ??ë°°í¬ ë°?ë³´ì•ˆ ê²€ì¦?
### Task 18: Vercel ë°°í¬ + ?˜ê²½ë³€???¤ì •

- [x] **Step 1: GitHub ?ˆí¬ì§€? ë¦¬ ?°ê²° ë°?Vercel ë°°í¬**

```bash
git remote add origin https://github.com/Kimbang1/HomeProto.git
git push -u origin main
```
Vercel ?€?œë³´????New Project ??GitHub ?ˆí¬ ? íƒ ??Import

- [x] **Step 2: Vercel ?˜ê²½ë³€???¤ì •**

Vercel ?€?œë³´????Settings ??Environment Variables:
```
VITE_SUPABASE_URL      = https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY = eyJ...
```

- [x] **Step 3: Supabase Edge Function Secrets ?¤ì •**

Supabase ?€?œë³´????Edge Functions ??Secrets:
```
ADMIN_PASSWORD          = (ê°•ë ¥??ë¹„ë?ë²ˆí˜¸)
JWT_SECRET              = (32???´ìƒ ?œë¤ ë¬¸ì??
SHEETS_WEBHOOK_URL      = (Apps Script ë°°í¬ URL)
SHEETS_WEBHOOK_SECRET   = (WEBHOOK_SECRET ?™ì¼ê°?
SLACK_WEBHOOK_URL       = (Slack/Discord ?¹í›… URL)
```

- [x] **Step 4: Edge Functions ë°°í¬**

```bash
npx supabase functions deploy admin-login
npx supabase functions deploy admin-refresh
npx supabase functions deploy apply
npx supabase functions deploy check-application
npx supabase functions deploy admin
npx supabase functions deploy admin-logs
```
Expected: `??Deployed` ë©”ì‹œì§€ 6ê°?
---

### Task 19: ë³´ì•ˆ ê²€ì¦?
- [x] **Step 1: Rate Limit ê²€ì¦?*

```bash
# 6???°ì† ë¡œê·¸???¤íŒ¨ ??429 ?‘ë‹µ ?•ì¸
for i in {1..6}; do
  curl -X POST https://your-project.supabase.co/functions/v1/admin-login \
    -H "Content-Type: application/json" -d '{"password":"wrong"}'
done
```
Expected: ì²˜ìŒ 5?ŒëŠ” 401, 6ë²ˆì§¸??429

- [x] **Step 2: JWT ?„ì¡° ê²€ì¦?*

```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.fake.signature" \
  https://your-project.supabase.co/functions/v1/admin
```
Expected: 401 + Slack ?Œë¦¼ ?˜ì‹  ?•ì¸

- [x] **Step 3: CORS ê²€ì¦?*

```bash
curl -H "Origin: https://evil.com" \
  -H "Authorization: Bearer {valid-token}" \
  https://your-project.supabase.co/functions/v1/admin
```
Expected: `Access-Control-Allow-Origin` ?¤ë”ê°€ `evil.com`???„ë‹Œ ?ˆìš© ?„ë©”?¸ìœ¼ë¡??‘ë‹µ

- [x] **Step 4: ì¤‘ë³µ ? ì²­ ê²€ì¦?*

?™ì¼ ?„í™”ë²ˆí˜¸ + ?™ì¼ ê°•ì¢Œë¡?2??? ì²­ ??Expected: ??ë²ˆì§¸ ? ì²­?ì„œ 409 ?‘ë‹µ

- [x] **Step 5: ìµœì¢… ì»¤ë°‹**

```bash
git add -A
git commit -m "chore: ë°°í¬ ?¤ì • ?„ë£Œ, ë³´ì•ˆ ê²€ì¦?ì²´í¬ë¦¬ìŠ¤??
```

---

## ?ì²´ ê²€??(Spec Coverage)

| ?¤ê³„ ?”êµ¬?¬í•­ | êµ¬í˜„ Task |
|--------------|-----------|
| ë°˜ì‘???”ì??| Task 13 (CSS Grid, @media) |
| ê°•ì¢Œ ?ë³´ ?˜ì´ì§€ | Task 13 (Home.jsx) |
| ?˜ê°•? ì²­ ëª¨ë‹¬ + ?„ì²´ ???„ë“œ | Task 12 (ApplyModal.jsx) |
| ?±ë³„=?????Œë§Œ ë³‘ì—­ ?œì‹œ | Task 12 (watch('gender')) |
| ê°œì¸?•ë³´ë³´í˜¸ë²??™ì˜??| Task 12 (table ?•ì‹) |
| ? ì²­?•ì¸ ?˜ì´ì§€ (/confirm) | Task 14 (Confirm.jsx) |
| ê´€ë¦¬ì ?˜ì´ì§€ + JWT ë¡œê·¸??| Task 15 (Admin.jsx) |
| ?¬ë¼?´ë”© ?¸ì…˜ (20ë¶?2?œê°„) | Task 15 (onActivity, abs_exp) |
| ?ë‹´ ?íƒœ ê´€ë¦?| Task 15 (ApplicationRow) |
| ë©”ëª¨ + ì¹´ì¹´?¤í†¡ ë§í¬ | Task 15 (DetailPanel) |
| Supabase DB ?€??| Task 7 (apply/index.ts) |
| Google Sheets ?™ê¸°??| Task 7 + Task 17 |
| Rate Limiting (3ì¢??”ë“œ?¬ì¸?? | Task 4 (rateLimit.ts) |
| JWT ?œëª…Â·ê²€ì¦?| Task 3 (auth.ts) |
| ê°ì‚¬ ë¡œê·¸ (12ì¢??´ë²¤?? | Task 4 (logger.ts) |
| Slack/Discord ë³´ì•ˆ ?Œë¦¼ | Task 4 (alert.ts) |
| CORS ?„ë©”???œí•œ | Task 3 (cors.ts) |
| RLS anon ì°¨ë‹¨ | Task 2 (002_security.sql) |
| ì¤‘ë³µ ? ì²­ ë°©ì? | Task 2 (UNIQUE ?œì•½) + Task 7 |
| ë¹„ë?ë²ˆí˜¸ ë§ˆìŠ¤??(ê´€ë¦¬ì ëª©ë¡) | Task 15 (ApplicationRow) |
| ?€?´ë° ê³µê²© ë°©ì? | Task 8 (200ms ì§€?? |
| ë³´ì•ˆ HTTP ?¤ë” | Task 1 (vercel.json) |
| courses.js ë¹„ê°œë°œì ?˜ì • | Task 10 (courses.js ì£¼ì„) |
| ?Œì¼??500ì¤??´í•˜ | ???Œì¼ ì¤€???•ì¸??|
| ê°œì¸?•ë³´ ?ë™ ?Œê¸° | Task 20 (pg_cron) |
| ?„ì—­ ?¤ë¥˜ ì²˜ë¦¬ | Task 21 (ErrorBoundary) |
| ë³´ì•ˆ ë¡œê·¸ ì¡°íšŒ UI | Task 22 (AdminLogs + admin-logs) |
| CI/CD ?ë™??| Task 23 (GitHub Actions) |

---

## Phase 7 ???ˆì •?±Â·ë²•???˜ë¬´Â·?´ì˜ ?ë™??
### Task 20: ê°œì¸?•ë³´ ?ë™ ?Œê¸° ?¤ì?ì¤„ëŸ¬ (ë²•ì  ?˜ë¬´)

**Files:**
- Create: `supabase/migrations/003_cron.sql`

- [x] **Step 1: 003_cron.sql ?‘ì„±**

```sql
-- supabase/migrations/003_cron.sql
-- ?‘ì„±?? 2026-06-08
-- ê°œì¸?•ë³´ë³´í˜¸ë²?ì¤€?? ?ë‹´ ?„ë£Œ ??1??ê²½ê³¼ ?°ì´???ë™ ?Œê¸°.
-- ?¤í–‰ ì£¼ê¸° ë³€ê²? cron.schedule ì²?ë²ˆì§¸ ?¸ìˆ˜(?¬ë¡  ?œí˜„?? ?˜ì •.
-- ë³´ìœ  ê¸°ê°„ ë³€ê²? INTERVAL '1 year' ê°??˜ì •.

-- pg_cron ?•ì¥ ?œì„±??(Supabase?ì„œ ê¸°ë³¸ ?œê³µ)
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- ë§¤ì¼ ?¤ì „ 3??(KST = UTC 18:00) ?¤í–‰
SELECT cron.schedule(
  'purge-expired-applications',   -- ?‘ì—… ?´ë¦„ (ì¤‘ë³µ ë¶ˆê?)
  '0 18 * * *',                   -- UTC ê¸°ì? ë§¤ì¼ 18:00 = KST 03:00
  $$
    -- ?ë‹´ ?„ë£Œ ??1??ê²½ê³¼??? ì²­ ?°ì´???? œ
    WITH deleted AS (
      DELETE FROM applications
      WHERE status = '?ë‹´?„ë£Œ'
        AND created_at < now() - INTERVAL '1 year'
      RETURNING id
    )
    -- ?Œê¸° ?´ì—­ ê°ì‚¬ ë¡œê·¸ ê¸°ë¡
    INSERT INTO admin_access_log (event_type, result, details)
    SELECT
      'data_purged',
      'success',
      jsonb_build_object('purged_count', count(*), 'purged_at', now())
    FROM deleted;
  $$
);
```

- [x] **Step 2: ë§ˆì´ê·¸ë ˆ?´ì…˜ ?ìš©**

```bash
npx supabase db push
```
Expected: `Applying migration 003_cron.sql... done`

- [x] **Step 3: ?Œê¸° ?¤ì?ì¤??•ì¸**

Supabase ?€?œë³´????Database ??Extensions ??`pg_cron` ?œì„±???•ì¸  
Database ??Functions ??`cron.job` ?Œì´ë¸”ì—??`purge-expired-applications` ??ª© ?•ì¸

- [x] **Step 4: ì»¤ë°‹**

```bash
git add supabase/migrations/003_cron.sql
git commit -m "feat: ê°œì¸?•ë³´ ?ë™ ?Œê¸° ?¤ì?ì¤„ëŸ¬ (pg_cron, ë§¤ì¼ KST 03:00)"
```

---

### Task 21: ErrorBoundary ?„ì—­ ?¤ë¥˜ ì²˜ë¦¬

**Files:**
- Create: `src/components/ErrorBoundary.jsx`
- Modify: `src/main.jsx`

- [x] **Step 1: ErrorBoundary ?ŒìŠ¤???‘ì„± (RED)**

```jsx
// src/components/ErrorBoundary.test.jsx
import { render, screen } from '@testing-library/react'
import ErrorBoundary from './ErrorBoundary'

function Bomb() {
  throw new Error('?ŒìŠ¤???¤ë¥˜')
}

test('?ì‹ ì»´í¬?ŒíŠ¸ ?¤ë¥˜ ???´ë°± UIë¥??œì‹œ?œë‹¤', () => {
  // Reactê°€ ì½˜ì†”???¤ë¥˜ë¥?ì¶œë ¥?˜ëŠ” ê²ƒì„ ?µì œ
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
  render(
    <ErrorBoundary>
      <Bomb />
    </ErrorBoundary>
  )
  expect(screen.getByText(/ë¬¸ì œê°€ ë°œìƒ?ˆìŠµ?ˆë‹¤/)).toBeInTheDocument()
  spy.mockRestore()
})
```

- [x] **Step 2: ?ŒìŠ¤???¤í–‰ ??FAIL ?•ì¸**

```bash
npx vitest run src/components/ErrorBoundary.test.jsx
```
Expected: FAIL (ErrorBoundary ë¯¸ì¡´??

- [x] **Step 3: ErrorBoundary.jsx ?‘ì„±**

```jsx
// src/components/ErrorBoundary.jsx
// ?‘ì„±?? 2026-06-08
// ?„ì—­ ?¤ë¥˜ ì²˜ë¦¬ ì»´í¬?ŒíŠ¸. ?ˆìƒì¹?ëª»í•œ React ?¤ë¥˜ ë°œìƒ ??ë¹??”ë©´ ?€???ˆë‚´ ë¬¸êµ¬ ?œì‹œ.
// ?¤ë¥˜ ë©”ì‹œì§€ ë³€ê²? fallback JSX ???ìŠ¤???˜ì •.
import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    // ?´ì˜ ?˜ê²½?ì„œ???ëŸ¬ ?˜ì§‘ ?œë¹„?¤ë¡œ ?„ì†¡ ê°€??    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: '16px', padding: '20px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '24px', color: '#cc3333' }}>ë¬¸ì œê°€ ë°œìƒ?ˆìŠµ?ˆë‹¤</h1>
        <p style={{ color: '#666', maxWidth: '400px' }}>
          ?¼ì‹œ?ì¸ ?¤ë¥˜ê°€ ë°œìƒ?ˆìŠµ?ˆë‹¤.<br />
          ?˜ì´ì§€ë¥??ˆë¡œ ê³ ì¹¨?˜ê±°?? ë¬¸ì œê°€ ê³„ì†?˜ë©´ ê´€ë¦¬ì?ê²Œ ë¬¸ì˜?´ì£¼?¸ìš”.
        </p>
        <button onClick={() => window.location.reload()}
          style={{ padding: '10px 24px', background: '#3355cc', color: '#fff',
            border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px' }}>
          ?ˆë¡œ ê³ ì¹¨
        </button>
        {import.meta.env.DEV && (
          <pre style={{ background: '#f8f8f8', padding: '12px', borderRadius: '6px',
            fontSize: '12px', textAlign: 'left', maxWidth: '600px', overflowX: 'auto' }}>
            {this.state.error?.toString()}
          </pre>
        )}
      </div>
    )
  }
}
```

- [x] **Step 4: ?ŒìŠ¤???¤í–‰ ??PASS ?•ì¸**

```bash
npx vitest run src/components/ErrorBoundary.test.jsx
```
Expected: PASS (1 test passed)

- [x] **Step 5: main.jsx??ErrorBoundary ?ìš©**

```jsx
// src/main.jsx
// ?‘ì„±?? 2026-06-08 | ??ì§„ì…?? ?˜ì • ë¶ˆí•„??
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
)
```

- [x] **Step 6: ì»¤ë°‹**

```bash
git add src/components/ErrorBoundary.jsx src/components/ErrorBoundary.test.jsx src/main.jsx
git commit -m "feat: ErrorBoundary ?„ì—­ ?¤ë¥˜ ì²˜ë¦¬ (TDD, ê°œë°œ?˜ê²½ ?¤íƒ?¸ë ˆ?´ìŠ¤ ?œì‹œ)"
```

---

### Task 22: ë³´ì•ˆ ë¡œê·¸ ì¡°íšŒ (admin-logs Edge Function + AdminLogs ?˜ì´ì§€)

**Files:**
- Create: `supabase/functions/admin-logs/index.ts`
- Create: `src/pages/AdminLogs.jsx`
- Modify: `src/lib/api.js` (adminGetLogs ì¶”ê?)
- Modify: `src/App.jsx` (/admin/logs ?¼ìš°??ì¶”ê?)
- Modify: `src/pages/Admin.jsx` (?¬ì´?œë°”??ë¡œê·¸ ë§í¬ ì¶”ê?)

- [x] **Step 1: admin-logs/index.ts ?‘ì„±**

```typescript
// supabase/functions/admin-logs/index.ts
// ?‘ì„±?? 2026-06-08
// ê´€ë¦¬ì ë³´ì•ˆ ë¡œê·¸ ì¡°íšŒ. JWT ?¸ì¦ ?„ìš”. ? ì§œÂ·?´ë²¤?¸ìœ ???„í„° ì§€??
// ì¡°íšŒ ê±´ìˆ˜ ë³€ê²? limit ê¸°ë³¸ê°??˜ì •.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, handleOptions } from '../_shared/cors.ts'
import { verifyJWT, extractBearer } from '../_shared/auth.ts'
import { log } from '../_shared/logger.ts'
import { sendAlertIfNeeded } from '../_shared/alert.ts'
import { getClientIP } from '../_shared/rateLimit.ts'

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  const ip      = getClientIP(req)
  const ua      = req.headers.get('user-agent') ?? ''
  const headers = { ...corsHeaders(req), 'Content-Type': 'application/json' }

  const raw     = extractBearer(req)
  const payload = raw ? await verifyJWT(raw) : null

  if (!raw) {
    await log({ event_type: 'unauthorized_attempt', result: 'fail', ip_address: ip, user_agent: ua,
      details: { endpoint: 'admin-logs' } })
    await sendAlertIfNeeded('unauthorized_attempt', ip, ua)
    return new Response(JSON.stringify({ error: '?¸ì¦???„ìš”?©ë‹ˆ?? }), { status: 401, headers })
  }

  if (!payload) {
    await log({ event_type: 'token_invalid', result: 'fail', ip_address: ip, user_agent: ua })
    await sendAlertIfNeeded('token_invalid', ip, ua)
    return new Response(JSON.stringify({ error: '? íš¨?˜ì? ?Šì? ? í°?…ë‹ˆ?? }), { status: 401, headers })
  }

  const url        = new URL(req.url)
  const eventType  = url.searchParams.get('event_type')   // ?¹ì • ?´ë²¤???„í„°
  const dateFrom   = url.searchParams.get('date_from')    // ?œì‘??(YYYY-MM-DD)
  const limit      = Math.min(Number(url.searchParams.get('limit') ?? '100'), 500)
  const offset     = Number(url.searchParams.get('offset') ?? '0')

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  let query = supabase
    .from('admin_access_log')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (eventType) query = query.eq('event_type', eventType)
  if (dateFrom)  query = query.gte('created_at', dateFrom)

  const { data, count, error } = await query
  if (error) {
    return new Response(JSON.stringify({ error: 'ì¡°íšŒ ì¤??¤ë¥˜ê°€ ë°œìƒ?ˆìŠµ?ˆë‹¤' }), { status: 500, headers })
  }

  return new Response(JSON.stringify({ logs: data, total: count, limit, offset }), { status: 200, headers })
})
```

- [x] **Step 2: api.js??adminGetLogs ì¶”ê?**

ê¸°ì¡´ `src/lib/api.js` ?Œì¼ ?ì— ?¤ìŒ ?¼ì¸ ì¶”ê?:

```js
// ë³´ì•ˆ ë¡œê·¸ ì¡°íšŒ
export const adminGetLogs = (token, params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])
  ).toString()
  return callEdge(`/admin-logs${qs ? '?' + qs : ''}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
}
```

- [x] **Step 3: AdminLogs.jsx ?‘ì„±**

```jsx
// src/pages/AdminLogs.jsx
// ?‘ì„±?? 2026-06-08
// ë³´ì•ˆ ë¡œê·¸ ì¡°íšŒ ?˜ì´ì§€. ë¹„ì¸ê°€ ?‘ê·¼ ?´ë²¤?¸ëŠ” ë¹¨ê°„?‰ìœ¼ë¡?ê°•ì¡° ?œì‹œ.
// ???˜ì´ì§€??/admin/logs ê²½ë¡œë¡??‘ê·¼ (JWT ?¸ì…˜ ê³µìœ ).

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminGetLogs } from '../lib/api'

// ë¹„ì¸ê°€ ?‘ê·¼ ê´€???´ë²¤?? ë¹¨ê°„??ê°•ì¡°
const DANGER_EVENTS = new Set(['token_invalid', 'unauthorized_attempt', 'rate_limit_exceeded'])
const WARN_EVENTS   = new Set(['login_fail', 'token_expired'])

const EVENT_LABEL = {
  login_success: 'ë¡œê·¸???±ê³µ', login_fail: 'ë¡œê·¸???¤íŒ¨', logout: 'ë¡œê·¸?„ì›ƒ',
  idle_timeout: '?ë™ ë¡œê·¸?„ì›ƒ(idle)', abs_timeout: '?ë™ ë¡œê·¸?„ì›ƒ(2h)', token_refreshed: '? í° ê°±ì‹ ',
  token_expired: 'ë§Œë£Œ ? í° ?¬ìš©', token_invalid: '?„ì¡° ? í° ?¬ìš©', unauthorized_attempt: 'ë¹„ì¸ê°€ ?‘ê·¼',
  rate_limit_exceeded: 'Rate Limit ì´ˆê³¼', data_read: 'ëª©ë¡ ì¡°íšŒ', data_update: '?°ì´???˜ì •',
  data_purged: 'ê°œì¸?•ë³´ ?ë™ ?Œê¸°',
}

function rowColor(eventType) {
  if (DANGER_EVENTS.has(eventType)) return '#fff0f0'
  if (WARN_EVENTS.has(eventType))   return '#fffbe6'
  return '#fff'
}

const getToken = () => sessionStorage.getItem('admin_jwt')

export default function AdminLogs() {
  const [logs,        setLogs]        = useState([])
  const [total,       setTotal]       = useState(0)
  const [loading,     setLoading]     = useState(true)
  const [eventFilter, setEventFilter] = useState('')
  const [dateFrom,    setDateFrom]    = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const token = getToken()
    if (!token) { navigate('/admin'); return }

    setLoading(true)
    adminGetLogs(token, {
      event_type: eventFilter || undefined,
      date_from:  dateFrom   || undefined,
      limit: 100,
    })
      .then(res => { setLogs(res.logs); setTotal(res.total) })
      .catch(() => navigate('/admin'))
      .finally(() => setLoading(false))
  }, [eventFilter, dateFrom, navigate])

  const dangerCount = logs.filter(l => DANGER_EVENTS.has(l.event_type)).length

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* ?¬ì´?œë°” */}
      <aside style={{ width: '200px', background: '#1a2a5e', color: '#fff', padding: '24px 16px', flexShrink: 0 }}>
        <h2 style={{ fontSize: '16px', marginBottom: '24px' }}>ê´€ë¦¬ì</h2>
        <button onClick={() => navigate('/admin')}
          style={sideBtn}>? ì²­??ëª©ë¡</button>
        <button onClick={() => navigate('/admin/logs')}
          style={{ ...sideBtn, background: '#3355cc' }}>ë³´ì•ˆ ë¡œê·¸</button>
      </aside>

      <main style={{ flex: 1, padding: '24px', overflow: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <h1 style={{ margin: 0 }}>ë³´ì•ˆ ë¡œê·¸</h1>
          {dangerCount > 0 && (
            <span style={{ background: '#cc3333', color: '#fff', borderRadius: '20px', padding: '4px 14px', fontSize: '13px' }}>
              ?š¨ ?„í—˜ ?´ë²¤??{dangerCount}ê±?            </span>
          )}
          <span style={{ color: '#888', fontSize: '14px', marginLeft: 'auto' }}>?„ì²´ {total}ê±?/span>
        </div>

        {/* ?„í„° */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <select value={eventFilter} onChange={e => setEventFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }}>
            <option value="">?„ì²´ ?´ë²¤??/option>
            {Object.entries(EVENT_LABEL).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }} />
          <button onClick={() => { setEventFilter(''); setDateFrom('') }}
            style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #ccc', cursor: 'pointer', background: '#fff' }}>
            ì´ˆê¸°??          </button>
        </div>

        {loading ? <p>ë¡œë”© ì¤?..</p> : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: '#f0f4ff' }}>
                  {['?œê°(KST)', '?´ë²¤??, 'ê²°ê³¼', 'IP', 'ê¸°ê¸°'].map(h => (
                    <th key={h} style={thStyle}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log.id} style={{ background: rowColor(log.event_type) }}>
                    <td style={tdStyle}>{new Date(log.created_at).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}</td>
                    <td style={{ ...tdStyle, fontWeight: DANGER_EVENTS.has(log.event_type) ? 700 : 400,
                      color: DANGER_EVENTS.has(log.event_type) ? '#cc3333' : WARN_EVENTS.has(log.event_type) ? '#996600' : '#222' }}>
                      {EVENT_LABEL[log.event_type] ?? log.event_type}
                    </td>
                    <td style={tdStyle}>{log.result}</td>
                    <td style={tdStyle}>{log.ip_address ?? '-'}</td>
                    <td style={{ ...tdStyle, maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {log.user_agent ? log.user_agent.slice(0, 60) : '-'}
                    </td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: '32px', color: '#888' }}>ë¡œê·¸ê°€ ?†ìŠµ?ˆë‹¤</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}

const sideBtn = { display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px',
  marginBottom: '4px', borderRadius: '6px', border: 'none', cursor: 'pointer',
  background: 'transparent', color: '#fff', fontSize: '14px' }
const thStyle = { padding: '10px 12px', textAlign: 'left', fontWeight: 600, borderBottom: '2px solid #dde' }
const tdStyle = { padding: '10px 12px', borderBottom: '1px solid #eee' }
```

- [x] **Step 4: App.jsx??/admin/logs ?¼ìš°??ì¶”ê?**

```jsx
// src/App.jsx (?˜ì •)
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home       from './pages/Home'
import Confirm    from './pages/Confirm'
import Admin      from './pages/Admin'
import AdminLogs  from './pages/AdminLogs'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"            element={<Home />} />
        <Route path="/confirm"     element={<Confirm />} />
        <Route path="/admin"       element={<Admin />} />
        <Route path="/admin/logs"  element={<AdminLogs />} />
      </Routes>
    </BrowserRouter>
  )
}
```

- [x] **Step 5: Admin.jsx ?¬ì´?œë°”??ë¡œê·¸ ë§í¬ ì¶”ê?**

`Admin.jsx`???¬ì´?œë°”(aside) ??ë¡œê·¸?„ì›ƒ ë²„íŠ¼ ?„ì— ?¤ìŒ ì¶”ê?:

```jsx
// Admin.jsx ?¬ì´?œë°” ?´ë? (ë¡œê·¸?„ì›ƒ ë²„íŠ¼ ë°”ë¡œ ??
import { useNavigate } from 'react-router-dom'
// ... (ì»´í¬?ŒíŠ¸ ?´ë?)
const navigate = useNavigate()

// ?¬ì´?œë°” ë²„íŠ¼ ëª©ë¡??ì¶”ê?:
<button onClick={() => navigate('/admin/logs')}
  style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px',
    marginTop: '8px', border: 'none', background: 'transparent', color: '#aac4ff', cursor: 'pointer', fontSize: '14px' }}>
  ë³´ì•ˆ ë¡œê·¸ ??</button>
```

- [x] **Step 6: ì»¤ë°‹**

```bash
git add supabase/functions/admin-logs/ src/pages/AdminLogs.jsx src/lib/api.js src/App.jsx src/pages/Admin.jsx
git commit -m "feat: ë³´ì•ˆ ë¡œê·¸ ì¡°íšŒ (admin-logs Edge Function, AdminLogs ?˜ì´ì§€, ?„í—˜?´ë²¤??ê°•ì¡°)"
```

---

### Task 23: CI/CD ??GitHub Actions

**Files:**
- Create: `.github/workflows/ci.yml`

- [x] **Step 1: ci.yml ?‘ì„±**

```yaml
# .github/workflows/ci.yml
# ?‘ì„±?? 2026-06-08
# CI/CD ?Œì´?„ë¼??
# PR ?ì„±Â·?…ë°?´íŠ¸ ?? ?„ë¡ ?¸ì—”???ŒìŠ¤???ë™ ?¤í–‰
# main ë¸Œëœì¹?ë³‘í•© ?? Vercel ?ë™ ë°°í¬ (Vercel GitHub ?°ë™?¼ë¡œ ì²˜ë¦¬)
# ?ŒìŠ¤??ì»¤ë§¨??ë³€ê²? run ?¹ì…˜??npm ëª…ë ¹???˜ì •.

name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    name: ?„ë¡ ?¸ì—”???ŒìŠ¤??    runs-on: ubuntu-latest

    steps:
      - name: ì½”ë“œ ì²´í¬?„ì›ƒ
        uses: actions/checkout@v4

      - name: Node.js ?¤ì •
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: ?˜ì¡´???¤ì¹˜
        run: npm ci

      - name: ?ŒìŠ¤???¤í–‰ (ì»¤ë²„ë¦¬ì? ?¬í•¨)
        run: npm run test -- --coverage --run
        env:
          VITE_SUPABASE_URL: https://placeholder.supabase.co
          VITE_SUPABASE_ANON_KEY: placeholder

      - name: ë¹Œë“œ ê²€ì¦?        run: npm run build
        env:
          VITE_SUPABASE_URL: https://placeholder.supabase.co
          VITE_SUPABASE_ANON_KEY: placeholder
```

- [x] **Step 2: package.json??test ?¤í¬ë¦½íŠ¸ ?•ì¸ ë°?ì¶”ê?**

`package.json`??`scripts` ?¹ì…˜???¤ìŒ???ˆëŠ”ì§€ ?•ì¸, ?†ìœ¼ë©?ì¶”ê?:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:coverage": "vitest --coverage"
  }
}
```

- [x] **Step 3: GitHub???¸ì‹œ ??Actions ???•ì¸**

```bash
git add .github/
git commit -m "ci: GitHub Actions ?Œí¬?Œë¡œ??(PR ?ŒìŠ¤?? main ë¹Œë“œ ê²€ì¦?"
git push origin main
```
GitHub ??Actions ?????Œí¬?Œë¡œ???¤í–‰ ?íƒœ ?•ì¸  
Expected: ???ŒìŠ¤???µê³¼, ??ë¹Œë“œ ?±ê³µ
