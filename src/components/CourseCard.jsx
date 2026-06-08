// src/components/CourseCard.jsx
// 작성일: 2026-06-08
// 강좌 카드 컴포넌트. courses.js의 강좌 1개를 받아 카드로 표시.
// onApply: 신청하기 버튼 클릭 시 호출되는 콜백.

export default function CourseCard({ course, onApply }) {
  return (
    <div style={cardStyle}>
      <p style={{ margin: '0 0 4px', fontSize: '13px', color: '#666' }}>{course.tagline}</p>
      <h2 style={{ margin: '0 0 12px', fontSize: '22px' }}>{course.title}</h2>
      <p style={{ margin: '0 0 16px', color: '#444', lineHeight: 1.6 }}>{course.description}</p>

      <div style={{ fontSize: '14px', color: '#555', marginBottom: '16px' }}>
        <div>📅 {course.schedule}</div>
        <div>⏱️ 수강기간: {course.duration}</div>
        <div>💰 수강료: {course.price}</div>
      </div>

      {course.highlights?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
          {course.highlights.map(h => (
            <span key={h} style={badgeStyle}>{h}</span>
          ))}
        </div>
      )}

      <button onClick={() => onApply(course)} style={btnStyle}>
        수강 신청하기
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
