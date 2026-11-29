import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Fixed loopback host + port so the Spotify redirect URI stays stable:
//   http://127.0.0.1:5173/
// Register that exact URI in your Spotify app's Redirect URIs.
export default defineConfig({
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 5173, strictPort: true },
})
