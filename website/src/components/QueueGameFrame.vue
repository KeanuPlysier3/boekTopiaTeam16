<script setup>
//IMPORTS
import { computed, onUnmounted, ref, watch } from "vue";
import QueueGame from "./QueueGame.vue";
import { useTicket } from "../composables/useTicket.js";

//GLOBALS
const queueGameStep = ref(2);
const { ticketNumber, nowServing, lastNumber, skipAt, turn, waitingForNumber, error, password, requestTicket } = useTicket();
const toggleState = ref("waiting");
const now = ref(Date.now());

const BASE = import.meta.env.BASE_URL;
const MINUTES_PER_GROUP = 5;
const NUMBER_TIME = 2500;
const clock = setInterval(() => (now.value = Date.now()), 1000); // ticks every second
let justJoined = false;
let numberTimeout = null;

//COMPUTED AND WATCHERS
const groupsInLine = computed(() => Math.max(0, lastNumber.value - nowServing.value + 1));

const groupsBefore = computed(() => ticketNumber.value - nowServing.value);

const timer = computed(() => {
  if (turn.value !== "now" || !skipAt.value) return "";
  const secondsLeft = Math.max(0, Math.ceil((skipAt.value - now.value) / 1000));
  if (secondsLeft === 0) return "";
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  return `${minutes}:${seconds}`; // 2:59
});

//UPDATE
const updateStep = () => {
  if (queueGameStep.value === 5 && turn.value !== "passed") return; // a skipped team leaves the game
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
  } else if (queueGameStep.value !== 3) queueGameStep.value = 4;
};

watch([turn, waitingForNumber, error], updateStep, { immediate: true });

//GROUP: QUEUE STEPS

//STEP
const setStep = (step) => {
  queueGameStep.value = step;
};

//PLAY
const play = () => {
  queueGameStep.value = 5;
};

//TOGGLE
const setToggleState = (state) => {
  if(queueGameStep.value !== 3 && queueGameStep.value !== 4) return;
  toggleState.value = state;
};

//LIFECYCLE
onUnmounted(() => {
  clearTimeout(numberTimeout);
  clearInterval(clock);
});
</script>

<template>
  <Transition name="fade" mode="out-in">
  <!-- STEP 1: WELCOME -->
  <section v-if="queueGameStep === 1" class="screen welcome">
    <div class="frame" aria-hidden="true">
      <span class="frame__line frame__line--top"></span>
      <span class="frame__line frame__line--bottom"></span>
      <span class="frame__line frame__line--left"></span>
      <span class="frame__line frame__line--right"></span>
      <img class="frame__corner frame__corner--tl" :src="BASE + 'images/Corner.svg'" alt="" />
      <img class="frame__corner frame__corner--tr" :src="BASE + 'images/Corner.svg'" alt="" />
      <img class="frame__corner frame__corner--bl" :src="BASE + 'images/Corner.svg'" alt="" />
      <img class="frame__corner frame__corner--br" :src="BASE + 'images/Corner.svg'" alt="" />
    </div>

    <h1 class="title">
      <span class="title__small">
        <img class="title__ornament" :src="BASE + 'images/leftOrnament.svg'" alt="" />
        Boektopia’s
        <img class="title__ornament" :src="BASE + 'images/rightOrnament.svg'" alt="" />
      </span>
      Boekverslinder
    </h1>
    <div class="divider" aria-hidden="true">
      <span></span><img class="star" :src="BASE + 'images/Star.svg'" alt="" /><span></span>
    </div>
    <p class="welcome__intro">
      Digitale rij heeft voorrang. Loop gerust rond, maar check af en toe wanneer je aan de beurt bent.
    </p>
    <img class="star welcome__star" :src="BASE + 'images/Star.svg'" alt="" />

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

      <button class="button button--join" type="button" :disabled="turn !== 'none' && turn !== 'passed'" @click="requestTicket">
        Zet me in de rij!
      </button>
    </div>
  </section>

  <!-- STEP 2: SEARCHING -->
  <section v-else-if="queueGameStep === 2" class="screen searching">
    <h1 class="visually-hidden">Wachtrij</h1>
    <span class="spinner" aria-hidden="true"></span>
    <p class="searching__text" role="status">Even jullie plek zoeken…</p>
  </section>

  <section v-else-if="queueGameStep === 3 || queueGameStep === 4" class="screen number"
    :class="{ 'number--minigame': toggleState === 'minigame' }">
    <nav class="tabs">
      <button class="tab" :class="{ 'tab--active': toggleState === 'waiting' }" type="button"
        @click="() => setToggleState('waiting')">
        Wachtrij
        <span class="tab__line" aria-hidden="true"><span></span><img :src="BASE + 'images/Star.svg'" alt="" /><span></span></span>
      </button>
      <button class="tab" :class="{ 'tab--active': toggleState === 'minigame' }" type="button"
        @click="() => setToggleState('minigame')">
        Minigame
        <span class="tab__line" aria-hidden="true"><span></span><img :src="BASE + 'images/Star.svg'" alt="" /><span></span></span>
      </button>
    </nav>

    <Transition name="fade" mode="out-in">
      <div v-if="toggleState === 'waiting'" key="waiting" class="ticket">
        <img class="ticket__corner ticket__corner--tl" :src="BASE + 'images/Corner.svg'" alt="" />
        <img class="ticket__corner ticket__corner--tr" :src="BASE + 'images/Corner.svg'" alt="" />
        <img class="ticket__corner ticket__corner--bl" :src="BASE + 'images/Corner.svg'" alt="" />
        <img class="ticket__corner ticket__corner--br" :src="BASE + 'images/Corner.svg'" alt="" />
        <h1 class="ticket__label">Jullie zijn team</h1>
        <p class="ticket__number">{{ ticketNumber }}</p>
        <div class="divider" aria-hidden="true">
          <span></span><img class="star" :src="BASE + 'images/Star.svg'" alt="" /><span></span>
        </div>
        <div aria-live="polite">
          <template v-if="turn === 'now' && !password">
            <p class="ticket__text">Bijna aan de beurt!</p>
            <p class="ticket__text">Een andere groep speelt nog.</p>
          </template>
          <template v-else-if="turn === 'now'">
            <p class="ticket__text">Jullie zijn aan de beurt!</p>
            <p class="ticket__time">Paswoord: {{ password }}</p>
            <p v-if="timer" class="ticket__text">Start binnen {{ timer }} een spel.</p>
            <p v-else class="ticket__text">Veel plezier!</p>
          </template>
          <template v-else>
            <p class="ticket__text">Jullie beurt over</p>
            <p class="ticket__time">~ {{ groupsBefore * MINUTES_PER_GROUP }} min</p>
            <p class="ticket__text">Loop gerust nog even rond!</p>
          </template>
        </div>
      </div>

      <div v-else key="minigame" class="invite">
        <h1 class="invite__title">Red boeken terwijl je wacht</h1>
        <p class="invite__intro">Teken de vorm om de boeken te redden.</p>
        <div class="scene" aria-hidden="true">
          <img class="scene__wizard" :src="BASE + 'gameAssets/wizard-triangle.avif'" alt="" />
          <img class="scene__book scene__book--top" :src="BASE + 'gameAssets/UI/up.avif'" alt="" />
          <img class="scene__book scene__book--saved" :src="BASE + 'gameAssets/UI/up.avif'" alt="" />
        </div>
        <button class="button button--join" type="button" @click="play">Naar de minigame</button>
      
      </div>
    </Transition>
  </section>

  <!-- STEP 5: GAME -->
  <QueueGame
    v-else-if="queueGameStep === 5"
    :ticketNumber="ticketNumber"
    :nowServing="nowServing"
    :turn="turn"
    :error="error"
    :timer="timer"
    :password="password"
    @setStep="setStep"
  />
  </Transition>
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
  overflow: hidden;
  justify-content: center;
  gap: 1.5rem;
  padding: 5rem 2.75rem 4.5rem;
}

.welcome__intro {
  max-width: 20rem;
  margin: 0;
  font-size: 1.125rem;
  line-height: 1.4;
  color: #fff;
}

.welcome__star {
  margin: 1.5rem 0;
}

.welcome__join {
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.welcome__line {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 700;
  color: #fbd283;
}

.welcome__time {
  margin: 0;
  color: #fff;
}

/* FRAME */
.frame {
  position: absolute;
  inset: 1rem;
  pointer-events: none;
}

.frame__line {
  position: absolute;
  background: rgb(232 184 74 / 70%);
}

.frame__line--top,
.frame__line--bottom {
  left: 4rem;
  right: 4rem;
  height: 0.0625rem;
}

.frame__line--top {
  top: 0.75rem;
}

.frame__line--bottom {
  bottom: 0.75rem;
}

.frame__line--left,
.frame__line--right {
  top: 4rem;
  bottom: 4rem;
  width: 0.0625rem;
}

.frame__line--left {
  left: 0.75rem;
}

.frame__line--right {
  right: 0.75rem;
}

.frame__corner {
  position: absolute;
  top: 0;
  left: 0;
  width: 3.5rem;
  height: 3.5rem;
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

/* DIVIDER */
.divider {
  width: min(100%, 17rem);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.divider span {
  flex: 1;
  height: 0.0625rem;
  background: rgb(232 184 74 / 70%);
}

.star {
  width: 1.25rem;
}

/* TITLE */
.title {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-size: clamp(1.5rem, 8vw, 2.5rem);
  font-weight: 700;
  line-height: 1.25;
  color: #fbd283;
  text-shadow: 0 0 1.5rem rgb(251 210 131 / 50%);
}

.title__small {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.62em;
}

.title__ornament {
  width: 1.75rem;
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

/* JOIN BUTTON */
.button.button--join {
  width: auto;
  min-height: 0;
  margin-top: 1.25rem;
  padding: 1rem 2.25rem;
  border: 0.125rem solid #e8b84a;
  border-radius: 0.75rem;
  background: rgba(42, 22, 56, 0.85);
  box-shadow: 0 0 1.25rem rgba(240, 200, 110, 0.3);
  color: #ffe8af;
  font-size: 1.5rem;
}

.button.button--join:active {
  background: rgba(42, 22, 56, 0.85);
  transform: scale(0.97);
}

/* NUMBER */
.number {
  gap: 2rem;
  padding: 3rem 1.5rem;
}

.number--minigame {
  background:
    linear-gradient(rgb(28 14 46 / 55%), rgb(28 14 46 / 90%)),
    #2b1a4d url("/images/UI/QueueGameBackground.avif") center / cover no-repeat;
}

/* TABS */
.tabs {
  display: flex;
  gap: 2.5rem;
}

.tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem;
  border: 0;
  background: none;
  color: #fff8e0;
  font: inherit;
  font-size: 1.25rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.tab.tab--active {
  color: #fbd283;
}

.tab__line {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  width: 8rem;
  visibility: hidden;
}

.tab.tab--active .tab__line {
  visibility: visible;
}

.tab__line span {
  flex: 1;
  height: 0.125rem;
  background: #fff8e0;
}

.tab__line img {
  width: 0.875rem;
}

.tab:focus-visible {
  outline: 0.1875rem solid #fff;
  outline-offset: 0.25rem;
}

/* TICKET */
.ticket {
  position: relative;
  width: 100%;
  box-sizing: border-box;
  padding: 3.5rem 2rem 3rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 0.125rem solid #e8b84a;
  border-radius: 1rem;
  background: #351e4a;
  box-shadow: 0 0 1.5rem rgb(251 210 131 / 45%);
}

.ticket__corner {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  width: 2.5rem;
}

.ticket__corner--tr {
  left: auto;
  right: 0.5rem;
  transform: scaleX(-1);
}

.ticket__corner--bl {
  top: auto;
  bottom: 0.5rem;
  transform: scaleY(-1);
}

.ticket__corner--br {
  top: auto;
  left: auto;
  right: 0.5rem;
  bottom: 0.5rem;
  transform: scale(-1, -1);
}

.ticket__label {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-size: 1.375rem;
  color: #fbd283;
}

.ticket__number {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-size: 7rem;
  font-weight: 700;
  line-height: 1.1;
  color: #fbd283;
  text-shadow: 0 0 1.5rem rgb(251 210 131 / 50%);
}

.ticket .divider {
  margin-bottom: 1.5rem;
}

.ticket p {
  margin: 0;
}

.ticket__text {
  font-size: 1.125rem;
  text-wrap: balance;
}

.ticket__time {
  font-size: 2rem;
  font-weight: 700;
  color: #fbd283;
}

/* INVITE */
.invite {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.invite__title {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 700;
  color: #fbd283;
}

.invite__intro {
  margin: 0.25rem 0 0;
  font-size: 1.125rem;
}

/* SCENE */
.scene {
  position: relative;
  width: 100%;
  max-width: 22rem;
  flex: 1;
  min-height: 16rem;
  margin: 1.5rem 0;
}

.scene__wizard {
  position: absolute;
  left: 2%;
  bottom: 10%;
  width: 40%;
  transform-origin: bottom;
  animation: wizard-jump 4s ease-out infinite;
}

.scene__book {
  position: absolute;
  width: 26%;
}

.scene__book--top {
  top: 5%;
  left: 48%;
  rotate: -12deg;
  animation: float 2.6s ease-in-out 0.4s infinite;
}

.scene__book--saved {
  top: 42%;
  right: 4%;
  rotate: 10deg;
  animation:
    float 2.6s ease-in-out infinite,
    book-vanish 4s ease-in-out infinite;
}

@keyframes float {
  50% {
    translate: 0 -0.75rem;
  }
}

@keyframes wizard-jump {
  0%,
  50%,
  100% {
    transform: none;
  }

  55% {
    transform: scale(1.08, 0.9);
  }

  62% {
    transform: translateY(-1.5rem) scale(0.95, 1.07);
  }

  70% {
    transform: scale(1.05, 0.95);
  }
}

@keyframes book-vanish {
  0%,
  58%,
  100% {
    opacity: 1;
    scale: 1;
  }

  68%,
  88% {
    opacity: 0;
    scale: 0.6;
  }
}

@media (prefers-reduced-motion: reduce) {
  .scene__wizard,
  .scene__book {
    animation: none;
  }
}

.invite__note {
  margin: 1rem 0 0;
  font-size: 0.875rem;
  color: #ebe5cc;
}

/* FADE */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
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

</style>
