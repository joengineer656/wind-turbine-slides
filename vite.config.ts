import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build` builds each deck as one offline file (JS, CSS, fonts, photos, video and the 3D model inlined):
// index.html -> turbine-slides.html, and in `--mode v2` v2.html -> turbine-slides-v2.html.
// The single-file plugin takes one page per build, so the mode picks the page.
export default defineConfig(({ mode }) => ({
  plugins: [react(), viteSingleFile()],
  assetsInclude: ['**/*.glb'],
  build: {
    chunkSizeWarningLimit: 6000,
    assetsInlineLimit: 100000000,
    emptyOutDir: true,
    rollupOptions: { input: mode === 'v2' ? 'v2.html' : 'index.html' },
  },
}))
