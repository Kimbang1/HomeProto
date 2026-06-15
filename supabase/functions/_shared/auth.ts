// supabase/functions/_shared/auth.ts
// 작성일: 2026-06-08 | JWT 발급·검증. Web Crypto API 사용 (외부 라이브러리 없음).
// JWT 구조: { role, iat(최초발급), abs_exp(2시간절대만료), exp(20분슬라이딩) }

export interface JWTPayload {
  role: 'admin'
  iat: number
  abs_exp: number
  exp: number
}

function b64url(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf)
  return btoa(String.fromCharCode(...bytes))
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
    // alg:none 공격 방지: 헤더가 HS256인지 명시적으로 검증
    const { alg } = JSON.parse(decodeB64url(header)) as { alg: string }
    if (alg !== 'HS256') return null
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
