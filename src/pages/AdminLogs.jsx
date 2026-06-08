// src/pages/AdminLogs.jsx
// 작성일: 2026-06-08
// 보안 로그 조회 페이지. 비인가 접근 이벤트는 빨간색으로 강조 표시.

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminGetLogs } from '../lib/api'

const DANGER_EVENTS = new Set(['token_invalid', 'unauthorized_attempt', 'rate_limit_exceeded'])
const WARN_EVENTS   = new Set(['login_fail', 'token_expired'])

const EVENT_LABEL = {
  login_success: '로그인 성공', login_fail: '로그인 실패', logout: '로그아웃',
  idle_timeout: '자동 로그아웃(idle)', abs_timeout: '자동 로그아웃(2h)', token_refreshed: '토큰 갱신',
  token_expired: '만료 토큰 사용', token_invalid: '위조 토큰 사용', unauthorized_attempt: '비인가 접근',
  rate_limit_exceeded: 'Rate Limit 초과', data_read: '목록 조회', data_update: '데이터 수정',
  data_purged: '개인정보 자동 파기',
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
      <aside style={{ width: '200px', background: '#1a2a5e', color: '#fff', padding: '24px 16px', flexShrink: 0 }}>
        <h2 style={{ fontSize: '16px', marginBottom: '24px' }}>관리자</h2>
        <button onClick={() => navigate('/admin')} style={sideBtn}>신청자 목록</button>
        <button onClick={() => navigate('/admin/logs')} style={{ ...sideBtn, background: '#3355cc' }}>보안 로그</button>
      </aside>

      <main style={{ flex: 1, padding: '24px', overflow: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <h1 style={{ margin: 0 }}>보안 로그</h1>
          {dangerCount > 0 && (
            <span style={{ background: '#cc3333', color: '#fff', borderRadius: '20px', padding: '4px 14px', fontSize: '13px' }}>
              🚨 위험 이벤트 {dangerCount}건
            </span>
          )}
          <span style={{ color: '#888', fontSize: '14px', marginLeft: 'auto' }}>전체 {total}건</span>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <select value={eventFilter} onChange={e => setEventFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }}>
            <option value="">전체 이벤트</option>
            {Object.entries(EVENT_LABEL).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }} />
          <button onClick={() => { setEventFilter(''); setDateFrom('') }}
            style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #ccc', cursor: 'pointer', background: '#fff' }}>
            초기화
          </button>
        </div>

        {loading ? <p>로딩 중...</p> : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: '#f0f4ff' }}>
                  {['시각(KST)', '이벤트', '결과', 'IP', '기기'].map(h => (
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
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: '32px', color: '#888' }}>로그가 없습니다</td></tr>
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
