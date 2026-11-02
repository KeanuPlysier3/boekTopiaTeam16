import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  base: '/booth/', // Express serves this app at /booth
  server: {
    port: 5173,
    strictPort: true,
    fs: { allow: ['..'] }, // shared/events.js lives outside this folder
    proxy: {
      // secure: false accepts our self-signed certificate
      '/socket.io': { target: 'https://localhost:3000', ws: true, secure: false },
    },
  },
});
