// src/components/FormField.test.jsx
import { render, screen } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import FormField from './FormField'

function Wrapper({ type = 'text', required = false }) {
  const { register, formState: { errors } } = useForm()
  return <FormField label="이름" name="name" type={type}
           register={register} error={errors.name} required={required} />
}

test('label과 input이 렌더링된다', () => {
  render(<Wrapper />)
  expect(screen.getByLabelText('이름')).toBeInTheDocument()
})

test('required 표시가 나타난다', () => {
  render(<Wrapper required />)
  expect(screen.getByText('*')).toBeInTheDocument()
})
