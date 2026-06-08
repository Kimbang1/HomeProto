// src/App.jsx
// 작성일: 2026-06-08
// 페이지 라우팅. 새 페이지 추가 시 Route를 여기에 추가하세요.

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home    from './pages/Home'
import Confirm from './pages/Confirm'
import Admin   from './pages/Admin'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"        element={<Home />} />
        <Route path="/confirm" element={<Confirm />} />
        <Route path="/admin"   element={<Admin />} />
      </Routes>
    </BrowserRouter>
  )
}
