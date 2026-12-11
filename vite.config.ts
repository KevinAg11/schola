import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // El SPA no hidrata SSR: evita duplicar ApexCharts en el bundle cliente.
      'apexcharts/ssr': 'apexcharts/client',
    },
  },
  server: {
    port: 5173,
    open: false,
  },
})
