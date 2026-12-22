import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Development: send /api/... requests to the Express backend (server/),
    // so the site and the API look like one address and the login cookie works.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
