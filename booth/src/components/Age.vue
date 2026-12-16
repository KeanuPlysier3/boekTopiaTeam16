<script setup>
//IMPORTS
import { ref, onMounted, onUnmounted } from "vue";
import TeamCheck from "./TeamCheck.vue";
import WizardStack from "../../../shared/WizardStack.vue";
import AppButton from "../../../shared/AppButton.vue";

//PROPS
defineProps({
  player1: Boolean,
  espUsed: Boolean,
  joined: Boolean,
  booth: Number,
  playerNumber: Number,
  teamCheck: Boolean,
  playingBooths: Array,
});
const emit = defineEmits(["ready", "video", "ageSelected", "openTeamCheck", "closeTeamCheck"]);

//GLOBALS
const typedAge = ref("");
const showKeyboard = ref(false);
const selectedAge = ref(null);
const startScreen = ref(true);

const PLAY = "M5 2L22 12L5 22Z";

const wizardAlts = [
  "Jouw tovenaar: de driehoek",
  "Jouw tovenaar: de cirkel",
  "Jouw tovenaar: het vierkant",
  "Jouw tovenaar: de ruit",
];
const ageOptions = ["8-10", "11-13", "14-16", "17+"];
const moonImage = import.meta.env.BASE_URL + "images/decor/moonOutline.svg";
const starImage = import.meta.env.BASE_URL + "images/decor/star.svg";
const cornerImage = import.meta.env.BASE_URL + "images/decor/corner.avif";
const crownImage = import.meta.env.BASE_URL + "images/decor/crown.avif";
const tapImage = import.meta.env.BASE_URL + "images/icons/tap.svg";

//GROUP: AGE INPUT

//DISMISS
const closeStartScreen = () => {
  startScreen.value = false;
};

//KEYBOARD
const toggleKeyboard = () => {
  showKeyboard.value = !showKeyboard.value;
};

//TYPE
const pressKey = (key) => {
  if (key === "backspace") {
    typedAge.value = typedAge.value.slice(0, -1); // remove the last digit
  } else if (typedAge.value.length < 2) {
    typedAge.value += key;
  }
  if (typedAge.value) emit("ageSelected", Number(typedAge.value));
};

//READY
const pressReady = () => {
  showKeyboard.value = false;
  emit("ready", Number(typedAge.value));
};

//GROUP: TEAM CHECK

//OPEN
const openTeamCheck = () => {
  emit("openTeamCheck");
};

//START
const pressStartVideo = () => {
  emit("video");
};

//CLOSE
const closeTeamCheck = () => {
  emit("closeTeamCheck");
};
</script>

<template>

  <div class="age" :class="{ 'age--away': !startScreen || joined }">
    <Transition name="popup">
      <TeamCheck
        v-if="teamCheck"
        :espUsed="espUsed"
        :playingBooths="playingBooths"
        :alts="wizardAlts"
        @close="closeTeamCheck"
        @start="pressStartVideo"
      />
    </Transition>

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

    <Transition name="fade" mode="out-in">
      <section v-if="!joined && startScreen" class="start-screen">
        <div class="start-screen__content">
          <img class="start-screen__moon" :src="moonImage" alt="">
          <div class="divider" aria-hidden="true"><span></span><img class="divider__star" :src="starImage" alt="" /><span></span></div>
          <h1>Welkom, <br> Boektovenaar!</h1>
          <p>Sluit je aan bij de ra-ra-raad van Boektovenaars om Boektopia’s boeken te redden uit de klauwen van de draak.</p>
          <button class="start-screen__hint" @click="closeStartScreen">
            <span class="start-screen__tap" aria-hidden="true"><img class="start-screen__hand" :src="tapImage" alt="" /></span>
            <span class="start-screen__word">Tik</span>
          </button>
        </div>
      </section>

      <section v-else-if="!joined" class="age-screen" :class="{ 'age-screen--typing': showKeyboard }">
        <h1>Welkom, <br> Boektovenaar!</h1>
        <p>Hoe oud ben je?</p>
        <button class="age-display" :class="{ 'age-display--empty': !typedAge }" :aria-expanded="showKeyboard" aria-label="Leeftijd" @click="toggleKeyboard">{{ typedAge || "Tik hier" }}<span v-if="typedAge" class="age-display__caret" aria-hidden="true"></span></button>
        <AppButton v-if="!espUsed" class="age-screen__button" primary :disabled="!typedAge" @click="pressReady">Klaar</AppButton>
        <p v-if="espUsed" class="message">Vul je leeftijd in, en druk op de fysieke knop om te bevestigen</p>

      </section>

      <section v-else class="age-screen">
        <div v-if="player1 == true" class="message message--leader">
          <img class="age-screen__crown" :src="crownImage" alt="" />
          <h1>Klaar speler 1?</h1>
          <p class="age-screen__leader">Jij start het spel voor je hele team</p>
          <WizardStack class="age-screen__wizard" :booth="booth" :alt="wizardAlts[booth - 1]" />
          <AppButton v-if="!espUsed" class="age-screen__button" primary :icon="PLAY" @click="openTeamCheck">Start het spel</AppButton>
          <p v-else class="age-screen__leader">Druk op de fysieke knop om het spel te starten</p>
        </div>
        <div v-else class="message">
          <h1>Ben je er klaar voor?</h1>
          <WizardStack class="age-screen__wizard" :booth="booth" :alt="wizardAlts[booth - 1]" />
          <p class="age-screen__wait">Wacht tot speler 1 het spel start...</p>
        </div>
      </section>
    </Transition>

    <Transition name="keyboard">
      <section v-if="showKeyboard" class="keyboard">
        <button class="keyboard__close" aria-label="Sluit het toetsenbord" @click="toggleKeyboard"></button>
        <div class="keyboard__panel">
        <h2 class="visually-hidden">Toetsenbord</h2>
        <div class="keyboard__keys">
          <button v-for="digit in 9" :key="digit" class="key" @click="pressKey(digit)">{{ digit }}</button>
          <button class="key key--zero" @click="pressKey(0)">0</button>
          <button class="key key--backspace" aria-label="Wis" @click="pressKey('backspace')">⌫</button>
        </div>
        </div>
      </section>
    </Transition>
  </div>
</template>



<style scoped>
/* BACKGROUND */
.age {
  position: fixed;
  inset: 0;
  background:
    radial-gradient(circle at center, rgba(13, 9, 15, 0.35) 0%, rgba(37, 17, 52, 0.85) 100%),
    url("/images/backgrounds/dragon.avif") right -18% bottom -40% / 55% auto no-repeat,
    url("/images/backgrounds/background1.avif") center / cover no-repeat,
    #40244a;
}

/* START SCREEN */
.start-screen {
  position: fixed;
  inset: 0;
  box-sizing: border-box;
  width: 100%;
  height: 100svh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  color: #fff;
  font-family: "Lora", Georgia, serif;
  text-align: center;
  cursor: pointer;
}

/* FRAME */
.frame {
  position: absolute;
  inset: 1.25rem;
  pointer-events: none;
}

/* CORNERS */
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

/* FRAME LINES */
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

.start-screen__content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  max-width: 56rem;
}

.start-screen .start-screen__moon {
  width: 5rem;
  height: auto;
}

.divider {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: -0.75rem;
  color: #f0c86e;
  font-size: 0.875rem;
}

.divider__star {
  width: 1.125rem;
}

.divider span {
  width: 5rem;
  height: 0.0625rem;
  background: rgba(240, 200, 110, 0.6);
}

.start-screen h1 {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-weight: 700;
  font-size: 3.5rem;
  line-height: 1.15;
  color: #ffe8af;
  text-shadow: 0 0 1.5rem rgba(255, 232, 175, 0.5);
}

.start-screen p {
  margin: 0;
  font-size: 1.625rem;
  line-height: 1.4;
  color: #ebe5cc;
}

.start-screen .start-screen__hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  margin-top: 2rem;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-size: 1.5rem;
  font-weight: 700;
  color: #fff;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.start-screen .start-screen__hint::after {
  content: "";
  position: fixed;
  inset: 0;
}

.start-screen .start-screen__hint:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.375rem;
}

/* TAP */
.start-screen__tap {
  position: relative;
  display: block;
  width: 4.5rem;
}

.start-screen__tap::before {
  content: "";
  position: absolute;
  top: -0.75rem;
  left: -0.5rem;
  width: 3rem;
  height: 3rem;
  border: 0.1875rem solid #ffe8af;
  border-radius: 50%;
  opacity: 0;
  animation: tap-ring 1.6s ease-out infinite;
}

.start-screen__hand {
  position: relative;
  display: block;
  width: 100%;
  transform: rotate(-20deg);
  animation: tap-press 1.6s ease-in-out infinite;
}

@keyframes tap-press {
  0%, 70%, 100% { transform: translate(0.5rem, 0.625rem) rotate(-20deg) scale(1); }
  35% { transform: translate(0, 0) rotate(-20deg) scale(0.88); }
}

@keyframes tap-ring {
  0%, 30% { opacity: 0; transform: scale(0.3); }
  40% { opacity: 1; }
  80%, 100% { opacity: 0; transform: scale(1.6); }
}

.start-screen__word {
  display: block;
  animation: tap-word 1.6s ease-in-out infinite;
}

@keyframes tap-word {
  0%, 25%, 65%, 100% { transform: scale(1); color: #fff; }
  40% { transform: scale(1.35); color: #ffe8af; }
}

@media (prefers-reduced-motion: reduce) {
  .start-screen__tap::before,
  .start-screen__hand,
  .start-screen__word {
    animation: none;
  }
}

/* AGE SCREEN */
.age-screen {
  position: fixed;
  inset: 0;
  box-sizing: border-box;
  width: 100%;
  height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.75rem;
  padding: 3rem;
  color: #fff;
  font-family: "Lora", Georgia, serif;
  text-align: center;
}

/* DRAGON */
.age--away {
  animation: dragon-flies-away 1.2s ease-in 0.2s forwards;
}

@keyframes dragon-flies-away {
  from {
    background-position: center, right -18% bottom -40%, center;
  }

  to {
    background-position: center, right -160% bottom -90%, center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .age--away {
    animation: none;
    background-position: center, right -160% bottom -90%, center;
  }
}

.age-screen h1 {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-weight: 700;
  font-size: 3.5rem;
  line-height: 1.15;
  color: #f0c86e;
}

.age-screen p {
  margin: 0;
  font-size: 1.625rem;
  line-height: 1.4;
  color: #ebe5cc;
}

.message {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
}

/* AGE DISPLAY */
.age-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  width: 18rem;
  height: 6rem;
  flex-shrink: 0;
  padding: 0;
  border: 0;
  background: url("/images/cards/ageInput.svg") center / 100% 100% no-repeat;
  color: #3b2a47;
  font-family: inherit;
  font-size: 2.25rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.age-display--empty {
  color: #6b5478;
}

.age-display__caret {
  width: 0.1875rem;
  height: 1.1em;
  background: #3b2a47;
  animation: caret-blink 1s step-end infinite;
}

@keyframes caret-blink {
  50% { opacity: 0; }
}

.age-display:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.25rem;
}

.age-screen {
  transition: padding-bottom 0.4s ease;
}

.age-screen--typing {
  padding-bottom: 25rem;
}

/* KEYBOARD */
.keyboard {
  position: fixed;
  inset: 0;
  z-index: 5;
  display: flex;
  flex-direction: column;
}

.keyboard__close {
  flex: 1;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.keyboard__panel {
  box-sizing: border-box;
  padding: 2rem 2rem 2.5rem;
  border-radius: 1.5rem 1.5rem 0 0;
  background: #faf4fc;
}

.keyboard__keys {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem 1rem;
  max-width: 50rem;
  margin: 0 auto;
}

.key {
  min-height: 4rem;
  border: 0.0625rem solid #8a6a9a;
  border-radius: 0.75rem;
  background: #f3e8f6;
  color: #3b2a47;
  font-family: "Lora", Georgia, serif;
  font-size: 1.75rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.key:active {
  background: #e6d6ec;
}

.key:focus-visible {
  outline: 0.1875rem solid #e8b84a;
  outline-offset: 0.125rem;
}

.key--backspace {
  font-size: 2.5rem;
  line-height: 1;
}

.key--zero {
  grid-column: 2;
}

.keyboard-enter-active,
.keyboard-leave-active {
  transition: transform 0.4s ease;
}

.keyboard-enter-from,
.keyboard-leave-to {
  transform: translateY(100%);
}

.visually-hidden {
  position: absolute;
  width: 0.0625rem;
  height: 0.0625rem;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .age-display__caret { animation: none; }
  .age-screen { transition: none; }
}

/* AGE CARDS */
.age-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.25rem;
  width: 100%;
  max-width: 40rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.age-card {
  width: 100%;
  min-height: 6.5rem;
  border: 0.125rem solid #b996c8;
  border-radius: 1rem;
  background: #f6eef8;
  color: #3b2a47;
  font-family: inherit;
  font-size: 1.75rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.age-card.age-card--selected {
  border-color: #e8b84a;
  box-shadow: 0 0 0 0.25rem rgba(232, 184, 74, 0.45), 0 0 1.5rem rgba(240, 200, 110, 0.4);
}

.age-card:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.25rem;
}

/* WIZARD */
.age-screen__wizard {
  width: 18rem;
}

.age-screen__crown {
  width: 4rem;
  height: auto;
  margin-bottom: -0.75rem;
}

/* LEADER */
.message--leader {
  gap: 0.75rem;
}

.message--leader h1 {
  color: #ffe8af;
  text-shadow: 0 0 1.5rem rgba(255, 232, 175, 0.5);
}

.message--leader .age-screen__wizard {
  width: 15rem;
}

.age-screen .age-screen__leader,
.age-screen__wait {
  font-size: 1.375rem;
  font-weight: 700;
}

.age-screen .age-screen__leader {
  color: #ebe5cc;
}

/* BUTTON */
.age-screen__button {
  margin-top: 1.5rem;
}

/* POPUP */
.popup-enter-active,
.popup-leave-active {
  transition: opacity 0.35s ease;
}

.popup-enter-active :deep(.team-check__panel) {
  transition: transform 0.45s cubic-bezier(0.34, 1.4, 0.64, 1), opacity 0.35s ease;
}

.popup-leave-active :deep(.team-check__panel) {
  transition: transform 0.3s ease-in, opacity 0.3s ease-in;
}

.popup-enter-from,
.popup-leave-to {
  opacity: 0;
}

.popup-enter-from :deep(.team-check__panel) {
  opacity: 0;
  transform: translateY(3rem) scale(0.92);
}

.popup-leave-to :deep(.team-check__panel) {
  opacity: 0;
  transform: translateY(2rem) scale(0.95);
}

@media (prefers-reduced-motion: reduce) {
  .popup-enter-active :deep(.team-check__panel),
  .popup-leave-active :deep(.team-check__panel) {
    transition: opacity 0.2s ease;
    transform: none;
  }
}

/* FADE */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
