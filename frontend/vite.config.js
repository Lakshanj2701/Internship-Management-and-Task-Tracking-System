import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Fixed port matching the backend's CORS allow-list (see backend/CorsConfig.java).
    // strictPort fails the server instead of silently drifting to another port,
    // which would otherwise break login with a CORS error.
    port: 5173,
    strictPort: true,
  },
})
