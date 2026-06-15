// src/pages/Admin.jsx
// 작성일: 2026-06-08
// 관리자 페이지: 로그인(JWT), 신청자 목록, 상태/메모/카카오톡 수정.
// JWT 슬라이딩 세션: 20분 무활동 → 자동 로그아웃, 2시간 절대 만료.
// 비밀번호 변경: Supabase Secrets의 ADMIN_PASSWORD 값 변경.

import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminLogin, adminRefresh, adminGetApplications, adminUpdateApplication, adminLogout } from '../lib/api'

const IDLE_MS    = 20 * 60 * 1000
const THROTTLE_MS = 60 * 1000
const COURSE_NAMES = { '': '전체', '1': '컴퓨터 활용', '2': 'Figma UI/UX', '3': '전산세무', '4': '영상반' }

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
  const navigate = useNavigate()

  const onActivity = useCallback(async () => {
    const now = Date.now()
    if (now - lastRefreshRef.current < THROTTLE_MS) return
    lastRefreshRef.current = now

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
    onActivity()
    return () => {
      events.forEach(e => window.removeEventListener(e, onActivity))
      clearTimeout(idleTimerRef.current)
    }
  }, [token, onActivity])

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
    const jwt = getToken()
    clearToken()
    setTokenState(null)
    clearTimeout(idleTimerRef.current)
    if (jwt) adminLogout(jwt).catch(() => {})
  }

  const handleUpdate = async (id, fields) => {
    await adminUpdateApplication(token, { id, ...fields })
    setApplications(prev => prev.map(a => a.id === id ? { ...a, ...fields } : a))
    if (selected?.id === id) setSelected(prev => ({ ...prev, ...fields }))
  }

  if (!token) return <LoginPage onLogin={handleLogin} error={loginError} />

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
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
        <button onClick={() => navigate('/admin/logs')}
          style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px',
            marginTop: '8px', border: 'none', background: 'transparent', color: '#aac4ff', cursor: 'pointer', fontSize: '14px' }}>
          보안 로그 →
        </button>
        <button onClick={handleLogout}
          style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px',
            marginTop: '32px', border: 'none', background: 'transparent', color: '#ff9999', cursor: 'pointer', fontSize: '14px' }}>
          로그아웃
        </button>
      </aside>

      <main style={{ flex: 1, padding: '24px', overflow: 'auto' }}>
        <h1 style={{ marginBottom: '20px' }}>신청자 목록 {loading && <span style={{ fontSize: '14px', color: '#888' }}>로딩 중...</span>}</h1>
        {applications.map(app => (
          <ApplicationRow key={app.id} app={app} onSelect={setSelected} onUpdate={handleUpdate} />
        ))}
        {!loading && applications.length === 0 && (
          <p style={{ color: '#888' }}>신청자가 없습니다.</p>
        )}
      </main>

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
      <Row label="내일배움카드 소지" value={app.has_training_card ? '예' : '아니오'} />
      <Row label="국민취업지원제도 참여" value={app.national_employment ? '예' : '아니오'} />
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
