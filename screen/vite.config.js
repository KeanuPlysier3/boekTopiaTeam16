import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5174,
    strictPort: true,
    fs: { allow: ['..'] }, // shared/events.js lives outside this folder
    proxy: {
      // secure: false accepts our self-signed certificate
      '/socket.io': { target: 'https://localhost:3000', ws: true, secure: false },
    },
  },
});
