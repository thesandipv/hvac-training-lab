import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'

const isVitest = Boolean(
  (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.VITEST,
)

export default defineConfig({
  plugins: [
    ...(!isVitest ? [tanstackStart()] : []),
    viteReact(),
  ],
})
