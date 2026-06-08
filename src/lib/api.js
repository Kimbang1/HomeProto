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

export const submitApplication = (body) =>
  callEdge('/apply', { method: 'POST', body: JSON.stringify(body) })

export const checkApplication = (name, phone) =>
  callEdge('/check-application', { method: 'POST', body: JSON.stringify({ name, phone }) })

export const adminLogin = (password) =>
  callEdge('/admin-login', { method: 'POST', body: JSON.stringify({ password }) })

export const adminRefresh = (token) =>
  callEdge('/admin-refresh', { method: 'POST', headers: { Authorization: `Bearer ${token}` } })

export const adminGetApplications = (token, courseId) => {
  const qs = courseId ? `?course_id=${courseId}` : ''
  return callEdge(`/admin${qs}`, { headers: { Authorization: `Bearer ${token}` } })
}

export const adminUpdateApplication = (token, body) =>
  callEdge('/admin', { method: 'PATCH', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) })

export const adminLogout = (token) =>
  callEdge('/admin-logout', { method: 'POST', headers: { Authorization: `Bearer ${token}` } })

// 보안 로그 조회
export const adminGetLogs = (token, params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])
  ).toString()
  return callEdge(`/admin-logs${qs ? '?' + qs : ''}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
}
