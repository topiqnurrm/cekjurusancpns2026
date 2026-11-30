import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      // Proxy dev lokal untuk menghindari masalah CORS ke API BKN
      '/api-bkn': {
        target: 'https://api-rekrutmen.bkn.go.id',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api-bkn/, '/portal/api'),
      },
    },
  },
})