import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API_TARGET = process.env.CUSP_API_URL ?? 'http://127.0.0.1:8787';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 8788,
    strictPort: true,
    proxy: {
      '/api': { target: API_TARGET, changeOrigin: false },
      '/media': { target: API_TARGET, changeOrigin: false },
      '/sitemap.xml': { target: API_TARGET, changeOrigin: false },
      '/robots.txt': { target: API_TARGET, changeOrigin: false },
      '/feed.xml': { target: API_TARGET, changeOrigin: false },
      '/ar/feed.xml': { target: API_TARGET, changeOrigin: false },
      '/catalog.json': { target: API_TARGET, changeOrigin: false },
      '/llms.txt': { target: API_TARGET, changeOrigin: false },
      '/llms-full.txt': { target: API_TARGET, changeOrigin: false }
    }
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    assetsInlineLimit: 2048
  }
});
