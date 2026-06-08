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
