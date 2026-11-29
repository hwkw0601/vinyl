import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Builds a single, self-contained index.html (JS + CSS inlined) for publishing
// as a claude.ai Artifact. The normal `npm run build` is unaffected.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: { outDir: 'dist-artifact', cssCodeSplit: false, assetsInlineLimit: 100000000 },
})
