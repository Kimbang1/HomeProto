// src/components/ErrorBoundary.test.jsx
import { render, screen } from '@testing-library/react'
import ErrorBoundary from './ErrorBoundary'

function Bomb() {
  throw new Error('테스트 오류')
}

test('자식 컴포넌트 오류 시 폴백 UI를 표시한다', () => {
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
  render(
    <ErrorBoundary>
      <Bomb />
    </ErrorBoundary>
  )
  expect(screen.getByText(/문제가 발생했습니다/)).toBeInTheDocument()
  spy.mockRestore()
})
