// src/components/ErrorBoundary.jsx
// 작성일: 2026-06-08
// 전역 오류 처리 컴포넌트. 예상치 못한 React 오류 발생 시 빈 화면 대신 안내 문구 표시.
// 오류 메시지 변경: fallback JSX 내 텍스트 수정.
import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: '16px', padding: '20px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '24px', color: '#cc3333' }}>문제가 발생했습니다</h1>
        <p style={{ color: '#666', maxWidth: '400px' }}>
          일시적인 오류가 발생했습니다.<br />
          페이지를 새로 고침하거나, 문제가 계속되면 관리자에게 문의해주세요.
        </p>
        <button onClick={() => window.location.reload()}
          style={{ padding: '10px 24px', background: '#3355cc', color: '#fff',
            border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px' }}>
          새로 고침
        </button>
        {import.meta.env.DEV && (
          <pre style={{ background: '#f8f8f8', padding: '12px', borderRadius: '6px',
            fontSize: '12px', textAlign: 'left', maxWidth: '600px', overflowX: 'auto' }}>
            {this.state.error?.stack ?? this.state.error?.toString()}
          </pre>
        )}
      </div>
    )
  }
}
