<script setup>
import QRCode from 'qrcode';
import { onMounted, ref } from 'vue';
const cornerImage = import.meta.env.BASE_URL + "images/Corner.svg";
const emit = defineEmits(["castSpell", "reset"]);

const props = defineProps({
  // from the server: { data: [{ boothNumber, correctAnswers, wrongAnswers }, ...] }, one entry per player
  qrData: {
    type: Object,
    default: null, // null if the data hasn't arrived, e.g. after a refresh
  },
  playerNumber: {
    type: Number,
    default: null, // null until the server sends this booth's number
  },
  booth: {
    type: Number,
    default: null, // which booth this iPad is: decides the character
  },
});

// one character per booth, the same order as in Age.vue
const characters = [
  { src: import.meta.env.BASE_URL + "images/TriangleEnd.avif", alt: "Jouw tovenaar: de driehoek" },
  { src: import.meta.env.BASE_URL + "images/CircleEnd.avif", alt: "Jouw tovenaar: de cirkel" },
  { src: import.meta.env.BASE_URL + "images/SquareEnd.avif", alt: "Jouw tovenaar: het vierkant" },
  { src: import.meta.env.BASE_URL + "images/DiamondEnd.avif", alt: "Jouw tovenaar: de ruit" },
];

const starImage = import.meta.env.BASE_URL + "images/Star.svg";
const url = ref('');
const qr = ref(null);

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
        ?  `https://keanuplysier3.github.io/bookTopiaTeam16/`
        : `https://keanuplysier3.github.io/bookTopiaTeam16/`;

    
    const players = props.qrData?.data ?? [];
    url.value = players.length ? `${baseUrl}?${buildQuery(players)}` : baseUrl;

    QRCode.toCanvas(qr.value, url.value, { width: 320, margin: 1 });
};
</script>

<template>
  <section class="end-screen">
    <div class="frame" aria-hidden="true">
      <span class="frame-line frame-line--top"></span>
      <span class="frame-line frame-line--bottom"></span>
      <span class="frame-line frame-line--left"></span>
      <span class="frame-line frame-line--right"></span>
      <img class="frame-corner frame-corner--tl" :src="cornerImage" alt="" />
      <img class="frame-corner frame-corner--tr" :src="cornerImage" alt="" />
      <img class="frame-corner frame-corner--bl" :src="cornerImage" alt="" />
      <img class="frame-corner frame-corner--br" :src="cornerImage" alt="" />
    </div>

    <!-- PLAYER CARD: player number and title are placeholders until the data reaches the booth -->
    <article class="player-card">
      <h2 class="player-card__name">Speler {{ playerNumber }}</h2>
      <div class="player-card__art">
        <span class="sparkle sparkle--1" aria-hidden="true">✦</span>
        <span class="sparkle sparkle--2" aria-hidden="true">✦</span>
        <span class="sparkle sparkle--3" aria-hidden="true">✦</span>
        <img v-if="booth" :src="characters[booth - 1].src" :alt="characters[booth - 1].alt" />
      </div>
      <p :class="['player-card__title', `player-card__title--${booth}`]"><img class="player-card__star" :src="starImage" alt="" /> Personage-expert <img class="player-card__star" :src="starImage" alt="" /></p>
    </article>

    <div class="result">
      <p class="result__intro">Evenaar de ultieme Boektovenaar</p>
      <h1>Jij was deze ronde de personage-expert!</h1>

      <div class="qr-card">
        <canvas ref="qr"></canvas>
        <div class="qr-card__text">
          <p class="qr-card__title">Scan voor je boeken</p>
          <p>gered + nog te redden</p>
        </div>
      </div>

      <button class="reset" @click="emit('reset')">Terug naar het begin</button>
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
  align-items: center;
  justify-content: center;
  gap: 4rem;
  padding: 3rem 5rem;
  background:
    radial-gradient(circle at center, rgba(13, 9, 15, 0.35) 0%, rgba(37, 17, 52, 0.85) 100%),
    url("/images/background1.avif") center / cover no-repeat,
    #40244a;
  color: #fff;
  font-family: "Lora", Georgia, serif;
}

/* PLAYER CARD */
.player-card {
  flex-shrink: 0;
  width: 22rem;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2rem 1.5rem;
  border: 0.1875rem solid #e8b84a;
  border-radius: 1.25rem;
  outline: 0.0625rem solid #e8b84a;
  outline-offset: -0.625rem;
  background: linear-gradient(#4a2a60, #24102f);
  text-align: center;
}

.player-card__name {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-weight: 700;
  font-size: 2.75rem;
  color: #f0c86e;
}

.player-card__art {
  position: relative;
  width: 100%;
  display: flex;
  justify-content: center;
  padding: 1rem 0;
  background: radial-gradient(circle, rgba(255, 228, 255, 0.3) 0%, rgba(255, 228, 255, 0) 60%);
}

.player-card__art img {
  width: 15rem;
  height: auto;
}

.sparkle {
  position: absolute;
  color: #f0c86e;
  font-size: 1.25rem;
}

.sparkle--1 { top: 15%; left: 8%; }
.sparkle--2 { top: 45%; right: 6%; }
.sparkle--3 { bottom: 12%; left: 14%; }

.player-card__title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  padding: 0.5rem 1.25rem;
  border-radius: 999rem;
  background: #f6eef8;
  color: #3b2a47;
  font-size: 1.125rem;
  font-weight: 700;
}

.player-card__star {
  width: 0.875rem;
}

.player-card__title--1 { background: #f6dedd; color: #7a2323; }
.player-card__title--2 { background: #f3e6cf; color: #6b4a14; }
.player-card__title--3 { background: #e6defa; color: #3d2c6e; }
.player-card__title--4 { background: #dbe8f5; color: #1f4468; }

/* RESULT */
.result {
  max-width: 34rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
}

.result__intro {
  margin: 0;
  font-size: 1.25rem;
  font-style: italic;
  color: #ebe5cc;
}

.result h1 {
  margin: 0 0 1rem;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-weight: 700;
  font-size: 2.5rem;
  line-height: 1.2;
  color: #f0c86e;
  text-align: left;
}

/* QR CARD */
.qr-card {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  text-align: left;
  gap: 1.5rem;
  padding: 1.25rem;
  border-radius: 1.25rem;
  background: #faf4fc;
  color: #3b2a47;
}

.qr-card canvas {
  display: block;
  width: 12rem !important;
  height: 12rem !important;
  border-radius: 0.5rem;
}

.qr-card__text p {
  margin: 0;
  font-size: 1.3rem;
  color: #6b5478;
}

.qr-card__text .qr-card__title {
  font-size: 1.675rem;
  font-weight: 700;
  color: #3b2a47;
}

.reset {
  margin-top: 1rem;
  padding: 0;
  border: 0;
  background: none;
  color: #e5d6ec;
  font-family: inherit;
  font-size: 1rem;
  text-decoration: underline;
  cursor: pointer;
}

/* FRAME */
.frame {
  position: absolute;
  inset: 1.25rem;
  pointer-events: none;
}

.frame-line {
  position: absolute;
  background: rgba(232, 184, 74, 0.6);
}

.frame-line--top,
.frame-line--bottom {
  left: 5rem;
  right: 5rem;
  height: 0.0625rem;
}

.frame-line--top {
  top: 1rem;
}

.frame-line--bottom {
  bottom: 1rem;
}

.frame-line--left,
.frame-line--right {
  top: 5rem;
  bottom: 5rem;
  width: 0.0625rem;
}

.frame-line--left {
  left: 1rem;
}

.frame-line--right {
  right: 1rem;
}

.frame-corner {
  position: absolute;
  top: 0;
  left: 0;
  width: 5rem;
  height: 5rem;
}

.frame-corner--tr {
  left: auto;
  right: 0;
  transform: scaleX(-1);
}

.frame-corner--bl {
  top: auto;
  bottom: 0;
  transform: scaleY(-1);
}

.frame-corner--br {
  top: auto;
  left: auto;
  right: 0;
  bottom: 0;
  transform: scale(-1, -1);
}
</style>
