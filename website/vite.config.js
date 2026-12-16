import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// The results website for the QR code. Hosted online later, separate from the game:
// no socket.io, no proxy, no shared server certificates.
export default defineConfig(({ mode }) => ({
  plugins: [vue()],
  base: mode === 'production' ? '/boekTopiaTeam16/' : '/', // GitHub Pages serves the site from a folder named after the repo
  server: {
    port: 5175, // booth is 5173, screen is 5174
    strictPort: true,
    host: true, // listen on the network IP too, so a phone on the same Wi-Fi can open it
  },
}));
