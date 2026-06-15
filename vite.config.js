// vite.config.js
// 작성일: 2026-06-08 | Vite 빌드 설정. 테스트 환경(jsdom) 포함.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test-setup.js',
    globals: true,
    include: ['src/**/*.test.{js,jsx,ts,tsx}'],
  },
})
