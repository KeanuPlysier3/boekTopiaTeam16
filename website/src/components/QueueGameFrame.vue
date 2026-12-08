<script setup>
import { computed, onUnmounted, ref, watch } from "vue";
import QueueGame from "./QueueGame.vue";
import { useTicket } from "../composables/useTicket.js";

//GLOBALS
const BASE = import.meta.env.BASE_URL; // "/" locally, "/bookTopiaTeam16/" on GitHub Pages
const queueGameStep = ref(2); // 1 = welcome, 2 = searching, 3 = your number, 4 = your number + mini-game, 5 = the game
const { ticketNumber, nowServing, lastNumber, skipAt, turn, waitingForNumber, error, password, requestTicket } = useTicket();

const MINUTES_PER_GROUP = 5; // for the estimated waiting time
const NUMBER_TIME = 2500; // how long the number is shown on its own

const groupsInLine = computed(() => Math.max(0, lastNumber.value - nowServing.value + 1));
const groupsBefore = computed(() => ticketNumber.value - nowServing.value);
//COUNTDOWN
const now = ref(Date.now());
const clock = setInterval(() => (now.value = Date.now()), 1000); // ticks every second

const timer = computed(() => {
  if (turn.value !== "now" || !skipAt.value) return "";
  const secondsLeft = Math.max(0, Math.ceil((skipAt.value - now.value) / 1000));
  if (secondsLeft === 0) return ""; // time is up, but they still have their turn
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  return `${minutes}:${seconds}`; // 2:59
});

//SHOW THE RIGHT STEP
let justJoined = false;
let numberTimeout = null;

const updateStep = () => {
  if (queueGameStep.value === 5) return; // the game keeps running
  if (waitingForNumber.value) justJoined = true;

  if (error.value) queueGameStep.value = 1;
  else if (waitingForNumber.value || turn.value === "loading") queueGameStep.value = 2;
  else if (turn.value === "none" || turn.value === "passed") queueGameStep.value = 1;
  else if (justJoined) {
    justJoined = false;
    queueGameStep.value = 3;
    numberTimeout = setTimeout(() => {
      if (queueGameStep.value === 3) queueGameStep.value = 4;
    }, NUMBER_TIME);
  } else if (queueGameStep.value !== 3) queueGameStep.value = 4; //has number -> automatically go to step 4  
};

watch([turn, waitingForNumber, error], updateStep, { immediate: true });

//GO TO THE GAME
const play = () => {
  queueGameStep.value = 5;
};

//UNMOUNT
onUnmounted(() => {
  clearTimeout(numberTimeout);
  clearInterval(clock);
});
</script>

<template>
  <!-- STEP 1: WELCOME -->
  <section v-if="queueGameStep === 1" class="screen welcome">
    <span class="corner corner--tl" aria-hidden="true"></span>
    <span class="corner corner--tr" aria-hidden="true"></span>
    <span class="corner corner--bl" aria-hidden="true"></span>
    <span class="corner corner--br" aria-hidden="true"></span>
    <h1 class="title"><span class="title__small">Boektopia’s</span> Boekverslinder</h1>
    <p class="welcome__intro">
      Groepen in de digitale rij gaan voor op de gewone rij. Je hoeft ook niet te blijven staan: loop gerust rond, je
      gsm laat weten wanneer het jullie beurt is.
    </p>

    <div class="welcome__join">
      <p v-if="error" class="welcome__line" role="alert">Er ging iets mis ({{ error }})</p>
      <template v-else>
        <p v-if="turn === 'passed'" class="welcome__line">Jullie beurt is voorbij</p>
        <p v-if="groupsInLine === 0" class="welcome__line">Er staat nog niemand in de rij</p>
        <template v-else>
          <p class="welcome__line">
            {{ groupsInLine === 1 ? "Er staat nu 1 groep" : `Er staan nu ${groupsInLine} groepen` }} in de rij
          </p>
          <p class="welcome__time">~ {{ groupsInLine * MINUTES_PER_GROUP }} minuten wachten</p>
        </template>
      </template>

      <button class="button" type="button" :disabled="turn !== 'none' && turn !== 'passed'" @click="requestTicket">
        Zet je in de rij
      </button>
    </div>
  </section>

  <!-- STEP 2: SEARCHING -->
  <section v-else-if="queueGameStep === 2" class="screen searching">
    <h1 class="visually-hidden">Wachtrij</h1>
    <span class="spinner" aria-hidden="true"></span>
    <p class="searching__text" role="status">Even jullie plek zoeken…</p>
  </section>

  <!-- STEP 3 AND 4: NUMBER -->
  <section v-else-if="queueGameStep === 3 || queueGameStep === 4" class="screen number">
    <div class="ticket">
      <span class="corner corner--tl" aria-hidden="true"></span>
      <span class="corner corner--tr" aria-hidden="true"></span>
      <span class="corner corner--bl" aria-hidden="true"></span>
      <span class="corner corner--br" aria-hidden="true"></span>
      <h1 class="ticket__label">Jullie nummer</h1>
      <p class="ticket__number">{{ ticketNumber }}</p>
      <div aria-live="polite">
        <template v-if="turn === 'now'">
          <p class="ticket__groups">Jullie zijn aan de beurt!</p>
          <p>Paswoord: {{ password }}</p>
          <div v-if="timer" class="ticket__time">
          <p class="ticket__hint">start binnen {{ timer }} een spel.</p>
          </div>
          <p v-else class="ticket__hint">veel plezier!</p>
        </template>
        <template v-else>
          <p class="ticket__groups">
            Nog <strong>{{ groupsBefore }}</strong> {{ groupsBefore === 1 ? "groep" : "groepen" }}
          </p>
          <p class="ticket__time">~ {{ groupsBefore * MINUTES_PER_GROUP }} minuten</p>
          <p class="ticket__hint">Loop gerust rond. We laten jullie weten wanneer het jullie beurt is.</p>
        </template>
      </div>
    </div>

    <section v-if="queueGameStep === 4" class="invite">
      <span class="corner corner--tl" aria-hidden="true"></span>
      <span class="corner corner--tr" aria-hidden="true"></span>
      <span class="corner corner--bl" aria-hidden="true"></span>
      <span class="corner corner--br" aria-hidden="true"></span>
      <p class="invite__intro">Blijf je liever in de buurt?</p>
      <h2 class="invite__title">Red boeken terwijl je wacht</h2>
      <div class="demo" aria-hidden="true">
        <img class="demo__book" :src="BASE + 'gameAssets/UI/up.avif'" alt="" />
        <svg class="demo__drawing" viewBox="0 0 40 50">
          <path class="demo__line" pathLength="1" d="M6 44L20 6l14 38" />
          <circle class="demo__finger" r="6" />
        </svg>
      </div>
      <button class="button" type="button" @click="play">
        <svg class="button__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l16 9-16 9z" /></svg>
        Speel de mini-game
      </button>
    </section>
  </section>

  <!-- STEP 5: GAME -->
  <QueueGame
    v-else-if="queueGameStep === 5"
    :ticketNumber="ticketNumber"
    :nowServing="nowServing"
    :turn="turn"
    :error="error"
    :timer="timer"
  />
</template>

<style scoped>
/* SCREEN */
.screen {
  position: relative;
  width: min(100%, 40rem);
  min-height: 100svh;
  box-sizing: border-box;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  background:
    linear-gradient(rgb(28 14 46 / 0%) 65%, rgb(28 14 46 / 85%)),
    #2b1a4d url("/images/background3.avif") center / cover no-repeat;
  color: #fff8e0;
  text-align: center;
}

/* WELCOME */
.welcome {
  justify-content: space-between;
  gap: 2rem;
  padding: 5rem 2.5rem 4rem;
}

.welcome::before {
  content: "";
  position: absolute;
  inset: 1rem;
  border: 0.0625rem solid #b48a4a;
  border-radius: 1rem;
  pointer-events: none;
}

.welcome .corner--tl,
.welcome .corner--tr {
  top: 1.25rem;
}

.welcome .corner--bl,
.welcome .corner--br {
  bottom: 1.25rem;
}

.welcome .corner--tl,
.welcome .corner--bl {
  left: 1.25rem;
}

.welcome .corner--tr,
.welcome .corner--br {
  right: 1.25rem;
}

.welcome__intro {
  max-width: 19rem;
  margin: 0 0 auto;
}

.welcome__join {
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.welcome__line {
  margin: 0;
  font-size: 1.125rem;
}

.welcome__time {
  margin: 0;
  color: #cdb4cf;
}

/* TITLE */
.title {
  margin: auto 0 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-size: clamp(1.5rem, 8vw, 2.5rem);
  font-weight: 700;
  line-height: 1.25;
  color: #fbd283;
  text-shadow: 0 0 1.5rem rgb(251 210 131 / 50%);
}

.title__small {
  display: block;
  font-size: 0.62em;
  font-weight: 400;
  color: #fff8e0;
  text-shadow: none;
}

/* SEARCHING */
.searching {
  justify-content: center;
  gap: 1.25rem;
}

.searching__text {
  margin: 0;
  font-size: 1.125rem;
}

.spinner {
  width: 3.5rem;
  height: 3.5rem;
  border: 0.3125rem solid #fbdc9b;
  border-right-color: transparent;
  border-radius: 50%;
  filter: drop-shadow(0 0 0.5rem rgb(251 220 155 / 60%));
  animation: spin 1.1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* NUMBER */
.number {
  justify-content: center;
  gap: 1rem;
  padding: 1.25rem 1.125rem;
}

.ticket,
.invite {
  position: relative;
  width: 100%;
  box-sizing: border-box;
  border-radius: 1.5rem;
}

.ticket::before,
.invite::before {
  content: "";
  position: absolute;
  inset: 0.4375rem;
  border: 0.0625rem solid #ecc88a;
  border-radius: 1.125rem;
  pointer-events: none;
}

/* TICKET */
.ticket {
  padding: 1.125rem 2rem 1.25rem;
  background: linear-gradient(#fdf9fd 45%, #ffd9e0);
  color: #784a78;
  animation: appear 0.4s ease-out;
}

.ticket__label {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
}

.ticket__number {
  margin: 0 0 0.75rem;
  font-size: 4rem;
  font-weight: 700;
  line-height: 1.2;
}

.ticket__groups {
  margin: 0;
  font-size: 1.125rem;
}

.ticket__groups strong {
  padding: 0 0.25rem;
  font-size: 1.75rem;
  line-height: 1;
}

.ticket__time {
  margin: 0;
  color: #a582a8;
}

.ticket__hint {
  max-width: 17rem;
  margin: 1rem auto 0;
  font-weight: 700;
  line-height: 1.3;
}

/* INVITE */
.invite {
  padding: 2rem 1.25rem 2.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #2b1a38;
  animation: appear 0.4s ease-out;
}

.invite::before {
  border-color: #b48a4a;
}

.invite__intro {
  margin: 0;
  font-size: 1.0625rem;
}

.invite__title {
  margin: 0;
  font-size: clamp(1.0625rem, 5.4vw, 1.5rem);
  font-weight: 700;
  line-height: 1.3;
  color: #fbd283;
}

@keyframes appear {
  from {
    opacity: 0;
    transform: translateY(1rem);
  }
}

/* DEMO */
.demo {
  position: relative;
  margin: 1rem 0 1.5rem;
}

.demo__book {
  display: block;
  width: 5.5rem;
}

.demo__drawing {
  position: absolute;
  top: 1rem;
  left: 8rem;
  width: 2.5rem;
  height: 3.125rem;
  overflow: visible;
}

.demo__line {
  fill: none;
  stroke: #fff8e0;
  stroke-width: 5;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  filter: drop-shadow(0 0 0.375rem #fbdc9b);
  animation: draw 2.6s ease-in-out infinite;
}

.demo__finger {
  fill: #f1ecf2;
  offset-path: path("M6 44L20 6l14 38");
  animation: follow 2.6s ease-in-out infinite;
}

@keyframes draw {
  0% { stroke-dashoffset: 1; opacity: 1; }
  60%, 85% { stroke-dashoffset: 0; opacity: 1; }
  100% { stroke-dashoffset: 0; opacity: 0; }
}

@keyframes follow {
  0% { offset-distance: 0%; opacity: 1; }
  60%, 85% { offset-distance: 100%; opacity: 1; }
  100% { offset-distance: 100%; opacity: 0; }
}

/* BUTTON */
.button {
  width: min(100%, 17rem);
  min-height: 3.625rem;
  margin-top: 1rem;
  padding: 0 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  border: 0;
  border-radius: 999rem;
  background: linear-gradient(#ffe6a8, #fffaf0);
  box-shadow: 0 0 1.5rem rgb(251 220 155 / 60%);
  color: #3b1f4d;
  font: inherit;
  font-size: 1.25rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.button:active {
  background: #ffe6a8;
}

.button:focus-visible {
  outline: 0.1875rem solid #fff;
  outline-offset: 0.1875rem;
}

.button:disabled {
  opacity: 0.5;
  cursor: default;
}

.button__icon {
  width: 1.25rem;
  height: 1.25rem;
  fill: currentColor;
}

/* CORNERS */
.corner {
  position: absolute;
  width: 2rem;
  height: 2rem;
  border: 0 solid #d9b56a;
  pointer-events: none;
}

.corner::after {
  content: "";
  position: absolute;
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 50%;
  background: #fbdc9b;
}

.corner--tl {
  top: 0.75rem;
  left: 0.75rem;
  border-top-width: 0.1875rem;
  border-left-width: 0.1875rem;
  border-top-left-radius: 0.875rem;
}

.corner--tl::after {
  top: 0.25rem;
  left: 0.25rem;
}

.corner--tr {
  top: 0.75rem;
  right: 0.75rem;
  border-top-width: 0.1875rem;
  border-right-width: 0.1875rem;
  border-top-right-radius: 0.875rem;
}

.corner--tr::after {
  top: 0.25rem;
  right: 0.25rem;
}

.corner--bl {
  bottom: 0.75rem;
  left: 0.75rem;
  border-bottom-width: 0.1875rem;
  border-left-width: 0.1875rem;
  border-bottom-left-radius: 0.875rem;
}

.corner--bl::after {
  bottom: 0.25rem;
  left: 0.25rem;
}

.corner--br {
  right: 0.75rem;
  bottom: 0.75rem;
  border-right-width: 0.1875rem;
  border-bottom-width: 0.1875rem;
  border-bottom-right-radius: 0.875rem;
}

.corner--br::after {
  right: 0.25rem;
  bottom: 0.25rem;
}

@media (prefers-reduced-motion: reduce) {
  .ticket,
  .invite,
  .demo__line,
  .demo__finger {
    animation: none;
  }

  .demo__finger {
    offset-distance: 100%;
  }
}
</style>
