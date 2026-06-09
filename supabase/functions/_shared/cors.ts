// supabase/functions/_shared/cors.ts
// 작성일: 2026-06-08 | 허용 Origin 목록 관리. 새 도메인 추가 시 ALLOWED_ORIGINS에 추가.

const ALLOWED_ORIGINS = [
  'https://your-academy.vercel.app',  // 배포 후 실제 도메인으로 변경
  'http://localhost:5173',            // HomeProto 로컬 개발용
  'http://localhost:5174',            // AdminDashBoard 로컬 개발용
]

export function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') ?? ''
  const base: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Vary': 'Origin',
  }
  // 허용된 Origin만 ACAO 헤더 반환. 미허가 Origin에 헤더를 노출하지 않음.
  if (ALLOWED_ORIGINS.includes(origin)) {
    base['Access-Control-Allow-Origin'] = origin
  }
  return base
}

export function handleOptions(req: Request): Response | null {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(req) })
  }
  return null
}
