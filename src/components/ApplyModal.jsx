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
  const [status, setStatus] = useState('idle')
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
