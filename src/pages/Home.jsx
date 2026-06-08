// src/pages/Home.jsx
// 작성일: 2026-06-08
// 메인 홍보 페이지. courses.js의 강좌 목록을 카드로 표시하고 신청 모달을 연다.

import { useState } from 'react'
import { courses } from '../data/courses'
import CourseCard from '../components/CourseCard'
import ApplyModal from '../components/ApplyModal'
import '../styles/global.css'

export default function Home() {
  const [selectedCourse, setSelectedCourse] = useState(null)

  return (
    <div>
      <header style={{ background: '#3355cc', color: '#fff', padding: '40px 20px', textAlign: 'center' }}>
        <div className="container">
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>개강 안내</h1>
          <p style={{ fontSize: '18px', opacity: 0.9 }}>아래 강좌 중 원하는 과정을 선택하여 신청하세요</p>
        </div>
      </header>

      <main className="container">
        <div className="course-grid">
          {courses.map(course => (
            <CourseCard key={course.id} course={course} onApply={setSelectedCourse} />
          ))}
        </div>

        <div style={{ textAlign: 'center', margin: '48px 0 24px', color: '#666', fontSize: '14px' }}>
          신청 후 상담을 통해 최종 등록이 완료됩니다.
        </div>
      </main>

      {selectedCourse && (
        <ApplyModal course={selectedCourse} onClose={() => setSelectedCourse(null)} />
      )}
    </div>
  )
}
