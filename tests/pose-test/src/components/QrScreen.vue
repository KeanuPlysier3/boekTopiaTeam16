<script setup>
import { ref, onMounted } from 'vue';
import QRCode from 'qrcode';

const ipadUrl = __IPAD_URL__; // filled in by vite.config.js with the laptop's Wi-Fi address
const qr = ref(null);

onMounted(() => {
  QRCode.toCanvas(qr.value, ipadUrl, { width: 400, margin: 1 });
});
</script>

<template>
  <main class="qr-screen">
    <h1>Pose test</h1>
    <p>Scan deze QR-code met de iPad (zelfde wifi).</p>
    <canvas ref="qr"></canvas>
    <p class="url">{{ ipadUrl }}</p>
  </main>
</template>

<style scoped>
/* QR SCREEN */
.qr-screen {
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  text-align: center;
}

.qr-screen canvas {
  border-radius: 1rem;
}

.url {
  opacity: 0.7;
}
</style>
