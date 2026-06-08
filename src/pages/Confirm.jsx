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
