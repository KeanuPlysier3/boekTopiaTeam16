import fs from 'fs';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [vue()],
  base: '/booth/', // Express serves this app at /booth
  resolve: {
    alias: {
      // send imports of '@mediapipe/pose' to our stand-in, see src/js/mediapipe-pose.js
      '@mediapipe/pose': fileURLToPath(new URL('./src/js/mediapipe-pose.js', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    fs: { allow: ['..'] }, // shared/events.js lives outside this folder
    proxy: {
      // secure: false accepts our self-signed certificate
      '/socket.io': { target: 'https://localhost:3000', ws: true, secure: false },
    },
    https: {
      key: fs.readFileSync('../server/localhost.key'),
      cert: fs.readFileSync('../server/localhost.crt'),
    },
  },
});
