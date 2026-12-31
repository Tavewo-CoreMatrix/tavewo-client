import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { sharePages } from './scripts/share-pages.mjs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), sharePages()],
})
