<script setup>
//IMPORTS
import QRCode from 'qrcode';
import { onMounted, ref } from 'vue';
import AppButton from "../../../shared/AppButton.vue";

//PROPS
const emit = defineEmits(["castSpell", "reset"]);
const props = defineProps({
  qrData: {
    type: Object,
    default: null,
  },
  playerNumber: {
    type: Number,
    default: null,
  },
  booth: {
    type: Number,
    default: null,
  },
});

//GLOBALS
const url = ref('');
const qr = ref(null);

const cornerImage = import.meta.env.BASE_URL + "images/decor/corner.avif";
const curlImage = import.meta.env.BASE_URL + "images/decor/cornerCurl.svg";
const wizardImages = ["Triangle", "Circle", "Square", "Diamond"].map(shape => `${import.meta.env.BASE_URL}images/characters/character${shape}.avif`);

//GROUP: QR CODE

//QUERY
const buildQuery = (players) => {
  const params = new URLSearchParams();
  players.forEach(player => {
    params.set(`c${player.boothNumber}`, player.correctAnswers.join(','));
    params.set(`w${player.boothNumber}`, player.wrongAnswers.join(','));
  });
  return params.toString();
};

//RENDER
const showBoothLink = () => {
    const baseUrl = import.meta.env.DEV
        ?  `https://keanuplysier3.github.io/boekTopiaTeam16/`
        : `https://keanuplysier3.github.io/boekTopiaTeam16/`;

    const players = props.qrData?.data ?? [];
    url.value = players.length ? `${baseUrl}?${buildQuery(players)}` : baseUrl;

    QRCode.toCanvas(qr.value, url.value, { width: 320, margin: 1 });
};

//LIFECYCLE
onMounted(() => {
    showBoothLink();
});
</script>

<template>
  <section class="end-screen">
    <div class="frame" aria-hidden="true">
      <span class="frame__line frame__line--top"></span>
      <span class="frame__line frame__line--bottom"></span>
      <span class="frame__line frame__line--left"></span>
      <span class="frame__line frame__line--right"></span>
      <img class="frame__corner frame__corner--tl" :src="cornerImage" alt="" />
      <img class="frame__corner frame__corner--tr" :src="cornerImage" alt="" />
      <img class="frame__corner frame__corner--bl" :src="cornerImage" alt="" />
      <img class="frame__corner frame__corner--br" :src="cornerImage" alt="" />
    </div>

    <div class="result">
      <h1>{{ qrData?.win === false ? 'Goed geprobeerd!' : 'Goed gedaan!' }}</h1>
      <p class="result__text">Vind meer terug over de boeken waarover je vragen beantwoordde, en <strong class="result__highlight">waar je ze kunt terugvinden op Boektopia!</strong></p>

      <div class="next">
        <p class="next__label">Volgend team?</p>
        <img v-if="booth" class="next__wizard" :src="wizardImages[booth - 1]" alt="" />
        <AppButton class="next__button" primary @click="emit('reset')">Terug naar start</AppButton>
      </div>
    </div>

    <div class="qr-card">
      <p class="qr-card__title">Scan voor je boeken</p>
      <div class="qr-card__box">
        <canvas ref="qr"></canvas>
        <img class="qr-card__curl qr-card__curl--tl" :src="curlImage" alt="" />
        <img class="qr-card__curl qr-card__curl--tr" :src="curlImage" alt="" />
        <img class="qr-card__curl qr-card__curl--bl" :src="curlImage" alt="" />
        <img class="qr-card__curl qr-card__curl--br" :src="curlImage" alt="" />
      </div>
      <span class="qr-card__sparkle qr-card__sparkle--1" aria-hidden="true">✦</span>
      <span class="qr-card__sparkle qr-card__sparkle--2" aria-hidden="true">✦</span>
      <span class="qr-card__sparkle qr-card__sparkle--3" aria-hidden="true">✦</span>
      <span class="qr-card__sparkle qr-card__sparkle--4" aria-hidden="true">✦</span>
    </div>
  </section>
</template>

<style scoped>
/* SCREEN */
.end-screen {
  position: fixed;
  inset: 0;
  box-sizing: border-box;
  width: 100%;
  height: 100svh;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: calc(50svh - 13.625rem) 9.25rem 0 8.375rem;
  background:
    radial-gradient(circle at center, rgba(13, 9, 15, 0.35) 0%, rgba(37, 17, 52, 0.85) 100%),
    url("/images/backgrounds/background1.avif") center / cover no-repeat,
    #40244a;
  color: #fff;
  font-family: "Lora", Georgia, serif;
}

/* RESULT */
.result {
  width: 31.25rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.375rem;
  text-align: left;
}

.result h1 {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-weight: 700;
  font-size: 2.375rem;
  line-height: 3rem;
  text-align: left;
  color: #fbd283;
}

.result__text {
  margin: 0;
  font-size: 1.5rem;
  line-height: 2rem;
  color: #fdf6e6;
}

.result__highlight {
  font-weight: 400;
  color: #fbd283;
}

/* NEXT TEAM */
.next {
  position: relative;
  margin-top: 5.125rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
}

.next__label {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 3rem;
  color: #fff;
}

.next__wizard {
  position: absolute;
  left: 15.125rem;
  bottom: 4.5rem;
  width: 5.5rem;
  pointer-events: none;
  transform-origin: 50% 100%;
  animation: wizard-hop 3.2s ease-in-out infinite;
}

.next .next__button {
  width: 22rem;
  min-height: 4.5rem;
}

@keyframes wizard-hop {
  0%, 40%, 100% {
    transform: translateY(0) rotate(0) scale(1);
  }

  10% {
    transform: translateY(0) scale(1.08, 0.9);
  }

  20% {
    transform: translateY(-1.5rem) rotate(-8deg) scale(0.95, 1.06);
  }

  30% {
    transform: translateY(0) scale(1.08, 0.92);
  }

  60% {
    transform: rotate(6deg);
  }

  72% {
    transform: rotate(-5deg);
  }

  84% {
    transform: rotate(3deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .next__wizard {
    animation: none;
  }
}

.next__button {
  min-width: 22rem;
}

/* QR CARD */
.qr-card {
  position: relative;
  width: 17.5rem;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.75rem;
}

.qr-card__title {
  margin: 0;
  font-size: 1.5rem;
  line-height: 1.875rem;
  font-weight: 700;
  color: #fbd283;
}

.qr-card__box {
  position: relative;
  width: 17.5rem;
  height: 17.5rem;
  border-radius: 0.75rem;
  background: #fff;
  box-shadow: 0 0 4rem 1rem rgba(190, 150, 235, 0.35);
}

.qr-card canvas {
  display: block;
  width: 100% !important;
  height: 100% !important;
  border-radius: 0.75rem;
}

.qr-card__curl {
  position: absolute;
  top: -0.75rem;
  left: -1.125rem;
  width: 2.75rem;
}

.qr-card__curl--tr {
  left: auto;
  right: -1.125rem;
  transform: scaleX(-1);
}

.qr-card__curl--bl {
  top: auto;
  bottom: -0.75rem;
  transform: scaleY(-1);
}

.qr-card__curl--br {
  top: auto;
  left: auto;
  right: -1.125rem;
  bottom: -0.75rem;
  transform: scale(-1, -1);
}

.qr-card__sparkle {
  position: absolute;
  color: #fbd283;
  font-size: 1.75rem;
  line-height: 1;
}

.qr-card__sparkle--1 { top: 2.5rem; left: -4.5rem; }
.qr-card__sparkle--2 { top: 1.25rem; left: 13.75rem; font-size: 1.125rem; }
.qr-card__sparkle--3 { top: 13.875rem; left: 14.5rem; font-size: 1.5rem; }
.qr-card__sparkle--4 { top: 15.625rem; left: -3.375rem; font-size: 1rem; }

/* FRAME */
.frame {
  position: absolute;
  inset: 1.25rem;
  pointer-events: none;
}

.frame__line {
  position: absolute;
  background: rgba(232, 184, 74, 0.6);
}

.frame__line--top,
.frame__line--bottom {
  left: 5rem;
  right: 5rem;
  height: 0.0625rem;
}

.frame__line--top {
  top: 1rem;
}

.frame__line--bottom {
  bottom: 1rem;
}

.frame__line--left,
.frame__line--right {
  top: 5rem;
  bottom: 5rem;
  width: 0.0625rem;
}

.frame__line--left {
  left: 1rem;
}

.frame__line--right {
  right: 1rem;
}

.frame__corner {
  position: absolute;
  top: 0;
  left: 0;
  width: 5rem;
  height: 5rem;
}

.frame__corner--tr {
  left: auto;
  right: 0;
  transform: scaleX(-1);
}

.frame__corner--bl {
  top: auto;
  bottom: 0;
  transform: scaleY(-1);
}

.frame__corner--br {
  top: auto;
  left: auto;
  right: 0;
  bottom: 0;
  transform: scale(-1, -1);
}
</style>
