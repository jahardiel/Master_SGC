import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Habilita la escucha en 0.0.0.0 (red local)
    port: 5173,
  },
})
