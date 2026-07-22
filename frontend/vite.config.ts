import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Forwards /api/* to the ASP.NET Core backend during `npm run dev`,
      // so the frontend can call relative "/api/medicines" with no CORS setup needed.
      '/api': {
        target: 'http://localhost:5220',
        changeOrigin: true,
      },
    },
  },
})
