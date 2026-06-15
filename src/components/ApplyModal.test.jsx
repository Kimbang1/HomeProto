import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { submitApplication } from '../lib/api'
import ApplyModal from './ApplyModal'

vi.mock('../lib/api', () => ({
  submitApplication: vi.fn(),
}))

test('내일배움카드와 국민취업지원제도 선택값을 불리언으로 전송한다', async () => {
  submitApplication.mockResolvedValue({ id: 'application-id' })

  render(
    <ApplyModal
      course={{ id: 1, title: '컴퓨터 활용' }}
      onClose={() => {}}
    />
  )

  fireEvent.change(screen.getByLabelText(/^이름/), { target: { value: '홍길동' } })
  fireEvent.change(screen.getByLabelText(/^생년월일/), { target: { value: '1990-01-01' } })
  fireEvent.click(screen.getByRole('radio', { name: '여' }))

  const phoneInputs = document.querySelectorAll('input[inputmode="numeric"]')
  fireEvent.change(phoneInputs[1], { target: { value: '1234' } })
  fireEvent.change(phoneInputs[2], { target: { value: '5678' } })

  fireEvent.change(screen.getByLabelText(/^주거지/), { target: { value: '서울시' } })

  const yesOptions = screen.getAllByRole('radio', { name: '예' })
  const noOptions = screen.getAllByRole('radio', { name: '아니오' })
  fireEvent.click(yesOptions[0])
  fireEvent.click(noOptions[1])
  fireEvent.click(screen.getByRole('radio', { name: '무직' }))
  fireEvent.click(screen.getByRole('checkbox', { name: /동의합니다/ }))
  fireEvent.click(screen.getByRole('button', { name: '신청하기' }))

  await waitFor(() => {
    expect(submitApplication).toHaveBeenCalledWith(expect.objectContaining({
      course_id: 1,
      has_training_card: true,
      national_employment: false,
    }))
  })
})
