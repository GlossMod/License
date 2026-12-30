import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

export default defineConfig(({isPreview}) => ({
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react()],
  server: { fs: { allow: [resolve('.'), resolve('../licenses'), resolve('../templates/1.0/i18n')] } },
  build: {
    copyPublicDir: !process.argv.includes('--ssr'),
    rollupOptions: {
      output: { manualChunks: id => id.includes('/node_modules/') ? 'vendor' : undefined },
    },
  },
}))
