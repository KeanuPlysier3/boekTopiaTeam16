<script setup>
import QRCode from 'qrcode';
import { onMounted, ref } from 'vue';
const emit = defineEmits(["castSpell", "reset"]);

const props = defineProps({
  // from the server: { data: [{ boothNumber, correctAnswers, wrongAnswers }, ...] }, one entry per player
  qrData: {
    type: Object,
    default: null, // null if the data hasn't arrived, e.g. after a refresh
  },
});

let url = ref('');
let qr = ref(null);

onMounted(() => {
    showBoothLink();
});

const buildQuery = (players) => {
  const params = new URLSearchParams();
  players.forEach(player => {
    params.set(`c${player.boothNumber}`, player.correctAnswers.join(','));
    params.set(`w${player.boothNumber}`, player.wrongAnswers.join(','));
  });
  return params.toString();
};


const showBoothLink = () => {
    const baseUrl = import.meta.env.DEV
        ? `http://${window.location.hostname}:5175`
        : `https://booktopia.be`;

    
    const players = props.qrData?.data ?? [];
    url.value = players.length ? `${baseUrl}?${buildQuery(players)}` : baseUrl;

    QRCode.toCanvas(qr.value, url.value, { width: 320, margin: 1 });
};
</script>

<template>
  <section class="end-screen">
    <h1>Het spel is afgelopen!</h1>
    <p>Scan, en red de resterende boeken thuis.</p>
  
    <div class="qr-card">
      <canvas ref="qr"></canvas>
    </div>

   <button @click="emit('reset')">terug naar startScherm</button>
  </section>
</template>

<style scoped>
.end-screen {
  position: fixed;
  top: 0;
  left: 0;
  box-sizing: border-box;
  width: 100%;
  height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24px;
  padding: 32px;
  background: radial-gradient(circle at center, #23262f 0%, #14161c 70%); /* soft spotlight on the QR code */
  color: #fff;
  font-family: sans-serif;
  text-align: center;
}

h1 {
  margin: 0;
  font-size: 48px;
  color: #f5d33f; /* the same yellow as the hint button */
}

p {
  max-width: 560px;
  margin: 0;
  font-size: 26px;
  line-height: 1.4;
  color: #ccc;
}

/* QR CARD */
.qr-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 24px 24px 18px;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 0 0 6px #3fbf7f, 0 12px 40px rgba(0, 0, 0, 0.5); /* green ring like the confirm button */
  animation: pop-in 0.5s ease-out;
}

.qr-card canvas {
  display: block;
}

.qr-hint {
  color: #14161c;
  font-size: 18px;
  font-weight: bold;
}

/* the card grows in once, so the eye goes to it */
@keyframes pop-in {
  from { opacity: 0; transform: scale(0.85); }
  to { opacity: 1; transform: scale(1); }
}
</style>
