/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative base so the same build works on Vercel (/) and `vite preview`.
  base: './',
  plugins: [react()],
  server: {
    port: 6510,
    strictPort: true,
    host: '127.0.0.1',
  },
  preview: {
    port: 6510,
    strictPort: true,
    host: '127.0.0.1',
  },
  build: {
    target: 'es2023',
    sourcemap: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
    restoreMocks: true,
  },
})
