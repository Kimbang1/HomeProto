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
