import fs from 'fs';
import os from 'os';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';

const PORT = 5180;

// the laptop's address on the Wi-Fi (not localhost, the iPad can't reach that)
const getLocalIp = () => {
  let found = 'localhost';
  Object.values(os.networkInterfaces()).forEach(ifaces => {
    ifaces.forEach(iface => {
      if (iface.family === 'IPv4' && !iface.internal && found === 'localhost') found = iface.address;
    });
  });
  return found;
};

export default defineConfig({
  plugins: [vue()],
  define: {
    __IPAD_URL__: JSON.stringify(`https://${getLocalIp()}:${PORT}/?ipad`), // the link inside the QR code
  },
  resolve: {
    alias: {
      // send imports of '@mediapipe/pose' to our stand-in, see src/js/mediapipe-pose.js
      '@mediapipe/pose': fileURLToPath(new URL('./src/js/mediapipe-pose.js', import.meta.url)),
    },
  },
  server: {
    port: PORT,
    strictPort: true,
    // the iPad only allows the camera on https, so we reuse the server's self-signed certificate
    https: {
      key: fs.readFileSync('../../server/localhost.key'),
      cert: fs.readFileSync('../../server/localhost.crt'),
    },
  },
});
