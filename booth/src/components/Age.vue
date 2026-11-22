<script setup>
import { ref, onMounted, onUnmounted } from "vue";
defineProps({
  player1: Boolean,
  espUsed: Boolean,
  joined: Boolean,
  booth: Number,
  playerNumber: Number,
});

const images = [{
  src: import.meta.env.BASE_URL + "images/character-triangle.avif",
  alt: "Jouw tovenaar: de driehoek"
},
{
  src: import.meta.env.BASE_URL + "images/character-circle.avif",
  alt: "Jouw tovenaar: de cirkel"
},
{
  src: import.meta.env.BASE_URL + "images/character-square.avif",
  alt: "Jouw tovenaar: het vierkant"
}
  , {
  src: import.meta.env.BASE_URL + "images/character-diamond.avif",
  alt: "Jouw tovenaar: de ruit"
}
];

const typedAge = ref("");
const showKeyboard = ref(false); 
const ageOptions = ["8-10", "11-13", "14-16", "17+"];
const selectedAge = ref(null);
const startScreen = ref(true); // the "tap to continue" screen, before choosing an age
const moonImage = import.meta.env.BASE_URL + "images/moon.avif"; // public/ files are served under the base (/booth/)
const crownImage = import.meta.env.BASE_URL + "images/crown.avif";

const closeStartScreen = () => {
  startScreen.value = false;
};

const emit = defineEmits(["ready", "video", "ageSelected"]);

const toggleKeyboard = () => {
  showKeyboard.value = !showKeyboard.value;
};  
const pressKey = (key) => {
  if (key === "backspace") {
    typedAge.value = typedAge.value.slice(0, -1); // remove the last digit
  } else if (typedAge.value.length < 2) {
    typedAge.value += key;                         // add a digit, at most 2
  }
  if (typedAge.value) emit("ageSelected", Number(typedAge.value));
};


const pressReady = () => {
  showKeyboard.value = false;
  emit("ready", Number(typedAge.value)); // the screen only changes once the server confirms (joined)
};

const pressStartVideo = () => {
  emit("video");
};

</script>

<template>

  <div class="age" :class="{ 'age--away': !startScreen || joined }">
    <div class="start-screen-frame" aria-hidden="true">
      <span class="frame-corner frame-corner--tl"></span>
      <span class="frame-corner frame-corner--tr"></span>
      <span class="frame-corner frame-corner--bl"></span>
      <span class="frame-corner frame-corner--br"></span>
    </div>

    <Transition name="fade" mode="out-in">
      <section v-if="!joined && startScreen" class="start-screen">
        <div class="start-screen-content">
          <img :src="moonImage" alt="">
          <h1>Boektopia <br> heeft je nodig</h1>
          <p>Sluit je aan bij de ra-ra-raad van Boektovenaars om de draak te verslaan, en Boektopia’s boeken te redden.
          </p>
          <button class="hint" @click="closeStartScreen">Tik op het scherm om verder te gaan</button>
        </div>
      </section>

      <section v-else-if="!joined" class="age-screen" :class="{ 'age-screen--typing': showKeyboard }">
        <h1>Welkom, <br> Boektovenaar!</h1>
        <p>Hoe oud ben je?</p>
        <button class="age-display" :aria-expanded="showKeyboard" @click="toggleKeyboard">Leeftijd: {{ typedAge }}<span class="age-display__caret" aria-hidden="true"></span></button>
        <!-- <ul class="age-cards">
          <li v-for="age in ageOptions" :key="age">
            <button class="age-card" :class="{ selected: selectedAge === age }" @click="selectAge(age)">
              {{ age }} jaar
            </button>
          </li>
        </ul> -->

        <!-- <button v-if="!espUsed" class="action" :disabled="!selectedAge" @click="pressReady"><span
            aria-hidden="true">✦</span> Verder</button> -->

        <p v-if="espUsed" class="message">Druk op de fysieke knop om te bevestigen</p>

      </section>

      <section v-else class="age-screen">
        <div v-if="player1 == true" class="message">
          <img class="crown" :src="crownImage" alt="" />
          <h1>Klaar speler 1?</h1>
          <img class="character" :src="images[booth - 1].src" :alt="images[booth - 1].alt" />
          <div class="leader">
            <p>Jij bent de leider!</p>
            <button v-if="!espUsed" class="action" @click="pressStartVideo"><span aria-hidden="true">✦</span> Start het
              spel</button>
          </div>
          <p v-if="espUsed">Druk op de fysieke knop om het spel te starten</p>
        </div>
        <div v-else class="message">
          <h1>Ben je er klaar voor?</h1>
          <img class="character" :src="images[booth - 1].src" :alt="images[booth - 1].alt" />
          <p class="wait">Wacht tot speler 1 het spel start...</p>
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
          <button class="key key--done" :disabled="!typedAge" @click="pressReady">Klaar</button>
          <button class="key" @click="pressKey(0)">0</button>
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
    url("/images/Dragon.avif") right -18% bottom -40% / 55% auto no-repeat,
    url("/images/background1.avif") center / cover no-repeat,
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
.start-screen-frame {
  position: absolute;
  inset: 1.25rem;
  border: 0.0625rem solid rgba(214, 173, 92, 0.7);
  border-radius: 1.5rem;
  pointer-events: none;
}

/* CORNERS */
.frame-corner {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  width: 7rem;
  height: 7rem;
  border-top: 0.1875rem solid #e8b84a;
  border-left: 0.1875rem solid #e8b84a;
  border-top-left-radius: 1rem;
}

.frame-corner::before {
  content: "";
  position: absolute;
  top: 0.375rem;
  left: 0.375rem;
  width: 4.5rem;
  height: 4.5rem;
  border-top: 0.0625rem solid #e8b84a;
  border-left: 0.0625rem solid #e8b84a;
  border-top-left-radius: 0.625rem;
}

.frame-corner::after {
  content: "";
  position: absolute;
  top: 1.25rem;
  left: 1.25rem;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: #f0c86e;
}

.frame-corner--tr {
  left: auto;
  right: 0.5rem;
  transform: scaleX(-1);
}

.frame-corner--bl {
  top: auto;
  bottom: 0.5rem;
  transform: scaleY(-1);
}

.frame-corner--br {
  top: auto;
  left: auto;
  right: 0.5rem;
  bottom: 0.5rem;
  transform: scale(-1, -1);
}

.start-screen-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  max-width: 56rem;
}

.start-screen img {
  width: 11.25rem;
  height: auto;
}

.start-screen h1 {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-weight: 700;
  font-size: 3.5rem;
  line-height: 1.15;
  color: #f0c86e;
}

.start-screen p {
  margin: 0;
  font-size: 1.625rem;
  line-height: 1.4;
  color: #f4ecf6;
}

.start-screen .hint {
  margin-top: 2rem;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-size: 1.125rem;
  font-weight: 700;
  color: #fff;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  animation: pulse 2s ease-in-out infinite;
}

.start-screen .hint::after {
  content: "";
  position: fixed;
  inset: 0;
}

.start-screen .hint:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.375rem;
}

@keyframes pulse {
  50% {
    opacity: 0.4;
  }
}

@media (prefers-reduced-motion: reduce) {
  .start-screen .hint {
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
  color: #f4ecf6;
}

.message {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
}

/* BUTTON */
.action {
  margin-top: 1.5rem;
  padding: 1.125rem 3.5rem;
  border: 0.125rem solid #e8b84a;
  border-radius: 999rem;
  background: linear-gradient(#4a2a60, #2a1638);
  box-shadow: 0 0 1.5rem rgba(240, 200, 110, 0.35);
  color: #f4ecf6;
  font-family: inherit;
  font-size: 1.625rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.action span {
  color: #f0c86e;
}

.action:active {
  transform: scale(0.98);
}

.action:disabled {
  opacity: 0.45;
  box-shadow: none;
  cursor: not-allowed;
}

.action:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.375rem;
}

/* AGE DISPLAY */
.age-display {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 1rem 2.5rem;
  border: 0.125rem solid #b996c8;
  border-radius: 1rem;
  background: #f6eef8;
  color: #3b2a47;
  font-family: inherit;
  font-size: 2.25rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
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

.key--done {
  border-color: #3b2a47;
  background: #3b2a47;
  color: #fff;
  font-size: 1.375rem;
}

.key--done:disabled {
  border-color: transparent;
  background: #b0a4b8;
  cursor: not-allowed;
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

.age-card.selected {
  border-color: #e8b84a;
  box-shadow: 0 0 0 0.25rem rgba(232, 184, 74, 0.45), 0 0 1.5rem rgba(240, 200, 110, 0.4);
}

.age-card:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.25rem;
}

/* CHARACTER */
.character {
  width: 18rem;
  height: auto;
  padding: 1rem;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 228, 255, 0.35) 0%, rgba(255, 228, 255, 0) 65%);
}

.crown {
  width: 4rem;
  height: auto;
  margin-bottom: -0.75rem;
}

.leader {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.leader p,
.wait {
  font-size: 1.375rem;
  font-weight: 700;
}

.leader .action {
  margin-top: 0;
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
