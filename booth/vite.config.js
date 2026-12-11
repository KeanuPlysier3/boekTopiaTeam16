import fs from 'fs';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [vue()],
  base: '/booth/',
  resolve: {
    alias: {
      '@mediapipe/pose': fileURLToPath(new URL('./src/js/mediapipe-pose.js', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    fs: { allow: ['..'] },
    proxy: {
      '/socket.io': { target: 'https://localhost:3000', ws: true, secure: false },
    },
    https: {
      key: fs.readFileSync('../server/localhost.key'),
      cert: fs.readFileSync('../server/localhost.crt'),
    },
  },
});
