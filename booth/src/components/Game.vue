<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import Riddles from "../../../shared/riddles.json";
import { motionDetection, stopSpellDetection, resetSpell } from "../js/motionDetection.js";

//PROPS AND EMITS
const props = defineProps({
  playerNumber: {
    type: Number,
    default: null // null until the server sends this booth's number
  },
  riddleId: {
    type: Number,
    default: null // null until the server sends the first riddle
  },
  player1: {
    type: Boolean,
    required: true
  },
  booth: {
    type: Number,
    default: null
  },
  timerCount: {
    type: String,
    default: null
  },
  feedbackShowing: {
    type: Boolean,
    default: false // true while the answer popup from App.vue is on screen
  }
});

const emit = defineEmits(["castSpell", "answer"]);

//IMAGES
const isDev = import.meta.env.DEV;
const hourGlassImage = import.meta.env.BASE_URL + "images/HourGlass.svg";
const characterPlaceholder = import.meta.env.BASE_URL + "images/characterPlaceholder.avif";
const base = import.meta.env.BASE_URL; // for the riddle's silhouette and cover paths
const cornerImage = import.meta.env.BASE_URL + "images/cornerpurple.svg";
const bodyImage = import.meta.env.BASE_URL + "images/Body.avif";
const armImage = import.meta.env.BASE_URL + "images/Arm.avif";


const characterIcons = [
  { src: import.meta.env.BASE_URL + "images/TRIANGLE.avif", alt: "Jouw tovenaar: de driehoek" },
  { src: import.meta.env.BASE_URL + "images/CIRCLE.avif", alt: "Jouw tovenaar: de cirkel" },
  { src: import.meta.env.BASE_URL + "images/SQUARE.avif", alt: "Jouw tovenaar: het vierkant" },
  { src: import.meta.env.BASE_URL + "images/DIAMOND.avif", alt: "Jouw tovenaar: de ruit" },
];

//QUESTION TITLES
const questionTitles = {
  "author question": "Wie is de auteur?",
  "character question": "Wie is dit personage?",
  "genre question": "Welk genre is dit boek?",
  "story question": "Ken jij dit verhaal?",
  "who am i question": "Wie ben ik?",
};

//ONE LIST
const allRiddles = Object.values(Riddles).flat();
const riddle = computed(() => allRiddles.find(riddle => riddle.id === props.riddleId));

//REVEAL LOGIC
const showClue = ref(false);
const shownClues = ref(1);
const selectedAnswer = ref(null);
const cluesLeft = computed(() => riddle.value ? riddle.value.clues.length - shownClues.value : 0);
const showButton = ref(false);
const showOptions = ref(false);
const firstTime = ref(true);

//ANSWERS INTRO
const showAnswers = ref(false);
const answersDelay = 500; // the card first shows only the picture and question
let answersTimeout = null;

//SEND ANSWER
const SEND_DELAY = 500; // after the wave, before the answer goes to the server
let sending = false; // true between the wave and the next riddle

//TIMER LOOK
const timeAlmostUp = computed(() => props.timerCount !== null && props.timerCount <= "0:30" && props.timerCount.startsWith("0:"));

watch(() => showClue.value, () => {
  if (showClue.value) {
    setTimeout(() => { showClue.value = false; }, 5000);
  }
});

//RESET ON NEW RIDDLE
watch(() => props.riddleId, () => {
  shownClues.value = 1;
  selectedAnswer.value = null;
  showOptions.value = false;
  sending = false;
  startIntro();
});

watch(() => selectedAnswer.value, () => {
  if (firstTime.value) {
    setTimeout(() => { firstTime.value = false; }, 4000);
  }
});

//INTRO AFTER FEEDBACK
watch(() => props.feedbackShowing, (showing) => {
  if (!showing) startIntro();
});

//FALLBACK BUTTON
watch(selectedAnswer, (answer, oldAnswer, onCleanup) => {
  showButton.value = false;
  if (!answer) return;
  const timeout = setTimeout(() => { showButton.value = true; }, 2000);
  onCleanup(() => clearTimeout(timeout));
});

//IMAGE FALLBACK
const handleImageError = (event) => {
  if (event.target.src.endsWith(characterPlaceholder)) return;
  event.target.src = characterPlaceholder;
};

//CLUES
const showNextClue = () => {
  showClue.value = true;
  if (cluesLeft.value > 0) shownClues.value++;
};

//INTRO
const revealAnswers = () => {
  showAnswers.value = true;
};

const startIntro = () => {
  showAnswers.value = false;
  clearTimeout(answersTimeout);
  if (props.feedbackShowing) return; // wait until the answer popup is gone
  answersTimeout = setTimeout(revealAnswers, answersDelay);
};

//ANSWERS
const answerRiddle = (answer) => {
  if (sending) return; // already sent, ignore extra waves and taps
  sending = true;
  setTimeout(sendAnswer, SEND_DELAY, answer);
};

const sendAnswer = (answer) => {
  showButton.value = false;
  emit("answer", answer);
};

const castSpell = () => {
  emit("castSpell");
};

const setAnswer = (answer) => {
  showOptions.value = false;
  selectedAnswer.value = answer;
  resetSpell(); 
};

//SPELL DETECTION
const onSpell = () => {
  if (selectedAnswer.value) answerRiddle(selectedAnswer.value);
};

//LIFECYCLE
onMounted(() => {
  motionDetection(onSpell, props.booth);
  startIntro();
});

onUnmounted(() => {
  stopSpellDetection(); // camera off and loop stopped when the game screen goes away
  clearTimeout(answersTimeout);
});
</script>

<template>
  <div>
    <section v-if="riddle" class="game-screen">
      <div class="panel" :class="{ 'panel--intro': !showAnswers }">
        <span class="line line--top"></span>
        <span class="line line--bottom"></span>
        <span class="line line--left"></span>
        <span class="line line--right"></span>
        <img class="corner corner--tl" :src="cornerImage" alt="" />
        <img class="corner corner--tr" :src="cornerImage" alt="" />
        <img class="corner corner--bl" :src="cornerImage" alt="" />
        <img class="corner corner--br" :src="cornerImage" alt="" />

        <header class="top-bar">
          <div class="player">
            <img v-if="booth" class="player__icon" :src="characterIcons[booth - 1].src"
              :alt="characterIcons[booth - 1].alt" />
            <span class="player__name">Speler {{ playerNumber }}</span>
          </div>
          <div class="timer" :class="{ 'timer--low': timeAlmostUp }">
            <img class="timer__icon" :src="hourGlassImage" alt="" />
            <span class="timer__time">{{ timerCount }}</span>
          </div>
        </header>

        <div class="riddle-area">
          <div class="riddle">
            <div class="silhouette">
              <img v-if="riddle.label === 'character question'" :src="riddle.silhouette ? base + riddle.silhouette : characterPlaceholder"
                @error="handleImageError" alt="Silhouet van het personage">
              <img v-else :src="base + riddle.image" @error="handleImageError" alt="Boekomslag">
            </div>
  
            <div class="question">
              <div class="question__title">
                <h1>{{ questionTitles[riddle.label] ?? 'Wie ben ik?' }}</h1>
                <button class="hint-button" @click="showNextClue" :disabled="cluesLeft <= 0">
                  <svg class="hint-button__icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"
                      fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
                  </svg>
                  <span v-if="cluesLeft > 0">Hint (nog {{ cluesLeft }})</span>
                  <span v-else>Geen hints meer</span>
                </button>
              </div>

              <p class="question__text">{{ riddle.question }}</p>
            </div>
          </div>
        </div>

        <ul class="answers" :class="{ chosen: selectedAnswer }">
          <li v-for="(answer, index) in riddle.answers" :key="answer">
            <button class="answer" :class="[
              'answer--' + 'abcd'[index],
              { correct: isDev && answer === riddle.correct, selected: answer === selectedAnswer }
            ]" @click="setAnswer(answer)">
              <span class="answer__letter" aria-hidden="true">{{ 'ABCD'[index] }}</span>
              <span>{{ answer }}</span>
            </button>
          </li>
        </ul>
      </div>

      <Transition name="hint">
        <div v-if="showClue" class="hint-popup" role="dialog" aria-modal="true" aria-labelledby="hintText">
          <div class="hint-popup__card">
            <span class="hint-popup__bar" aria-hidden="true"></span>
            <span class="line line--top"></span>
            <span class="line line--bottom"></span>
            <span class="line line--left"></span>
            <span class="line line--right"></span>
            <img class="corner corner--tl" :src="cornerImage" alt="" />
            <img class="corner corner--tr" :src="cornerImage" alt="" />
            <img class="corner corner--bl" :src="cornerImage" alt="" />
            <img class="corner corner--br" :src="cornerImage" alt="" />

            <span class="hint-popup__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"
                  fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
              </svg>
            </span>
            <p class="hint-popup__count">Tip {{ shownClues - 1 }} van {{ riddle.clues.length - 1 }}</p>
            <p id="hintText" class="hint-popup__text">{{ riddle.clues[shownClues - 1] }}</p>
          </div>
        </div>
      </Transition>
    </section>

    <section v-else class="game-screen">
      <h1>Oeps, er ging iets mis.</h1>
    </section>


    <Transition name="camera">
      <section v-show="selectedAnswer" id="overlay">
        <Transition name="wave">
          <section v-if="firstTime" class="wave-tutorial">
            <div class="waver" aria-hidden="true">
              <img class="waver__body" :src="bodyImage" alt="" />
              <img class="waver__arm" :src="armImage" alt="" />
            </div>
            <p>Zwaai met je toverstaf</p>
          </section>
        </Transition>

         
        <h2>Verstuur je antwoord</h2>

        <div class="overlay__stage">
          <video playsinline muted></video>
          <canvas id="overlay__canvas"></canvas>

          <button class="chosen-answer" :aria-expanded="showOptions" @click="showOptions = !showOptions">
            <span class="chosen-answer__letter" aria-hidden="true">{{ riddle ?
              'ABCD'[riddle.answers.indexOf(selectedAnswer)] : '' }}</span>
            <span>{{ showOptions ? 'Sluit' : 'Wijzig' }}</span>
            <svg class="chosen-answer__chevron" :class="{ open: showOptions }" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"
                stroke-linejoin="round" />
            </svg>
          </button>

          <Transition name="options">
            <div v-if="showOptions && riddle" class="options">
              <span class="options__label">Vraag</span>
              <h3>Wie is dit personage?</h3>
              <ul class="options__list">
                <li v-for="(answer, index) in riddle.answers" :key="index">
                  <button class="option" :class="{ selected: answer === selectedAnswer }" @click="setAnswer(answer)">
                    <span class="option__letter" aria-hidden="true">{{ 'ABCD'[index] }}</span>
                    <span>{{ answer }}</span>
                  </button>
                </li>
              </ul>
              <p class="options__note">Tik op een antwoord. Daarna zwaai je opnieuw met je toverstaf.</p>
            </div>
          </Transition>

          <button class="cancel" aria-label="Annuleer" @click="setAnswer(null)">✕</button>

          <Transition name="fallback">
            <div v-if="showButton" class="fallback">
              <div class="fallback__text">
                <p class="fallback__title">Lukt het zwaaien niet?</p>
                <p>Zwaai groter, of verstuur je spreuk met een tik.</p>
              </div>
              <button class="action" @click="answerRiddle(selectedAnswer)"><span aria-hidden="true">✦</span> Tik om te
                versturen</button>
            </div>
          </Transition>
        </div>

        <p class="overlay__note">Je kunt je antwoord nog wijzigen tot je zwaait.</p>
      </section>
    </Transition>
  </div>
</template>

<style scoped>
/* SCREEN */
.game-screen {
  position: fixed;
  inset: 0;
  box-sizing: border-box;
  width: 100%;
  height: 100svh;
  display: flex;
  padding: 1.5rem;
  background:
    radial-gradient(circle at center, rgba(13, 9, 15, 0.35) 0%, rgba(37, 17, 52, 0.85) 100%),
    url("/images/background1.avif") center top / cover no-repeat,
    #40244a;
  color: #2a1838;
  font-family: "Lora", Georgia, serif;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

p {
  margin: 0;
}

/* PANEL */
.panel {
  position: relative;
  flex: 1;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding: 3.5rem 4rem;
  border-radius: 1.5rem;
  background: linear-gradient(#fdf9f0, #f6eff8);
}

/* CORNERS */
.corner {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  width: 3rem;
  transform: scaleX(-1);
}

.corner--tr {
  left: auto;
  right: 0.75rem;
  transform: none;
}

.corner--bl {
  top: auto;
  bottom: 0.75rem;
  transform: scale(-1, -1);
}

.corner--br {
  top: auto;
  left: auto;
  right: 0.75rem;
  bottom: 0.75rem;
  transform: scaleY(-1);
}

/* LINES */
.line {
  position: absolute;
  background: #c9b6d6;
}

.line--top,
.line--bottom {
  left: 4rem;
  right: 4rem;
  height: 0.0625rem;
}

.line--top {
  top: 1.375rem;
}

.line--bottom {
  bottom: 1.375rem;
}

.line--left,
.line--right {
  top: 4rem;
  bottom: 4rem;
  width: 0.0625rem;
}

.line--left {
  left: 1.375rem;
}

.line--right {
  right: 1.375rem;
}

/* TOP BAR */
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.player {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.player__icon {
  width: 2.25rem;
  height: 2.25rem;
  object-fit: contain;
}

.player__name {
  font-size: 1.25rem;
  font-weight: 700;
  color: #6b2a3a;
}

.timer {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6b4a8a;
  font-size: 1.375rem;
  font-weight: 700;
}

.timer__icon {
  width: 2rem;
  height: 2rem;
}

.timer--low {
  color: #c8901e;
  animation: timer-pulse 1s ease-in-out infinite;
}

@keyframes timer-pulse {
  50% {
    transform: scale(1.12);
  }
}

/* RIDDLE */
.riddle-area {
  flex: 1;
  min-height: 0;
  container-type: size;
}

.riddle {
  display: flex;
  align-items: center;
  gap: 2rem;
  transition: transform 0.7s cubic-bezier(0.34, 1.4, 0.64, 1);
}

/* INTRO */
.panel--intro .riddle {
  transform: translateY(calc(50cqh - 50% + 8.125rem));
}

.panel--intro .silhouette {
  transform: scale(1.3);
}

.panel--intro .answers {
  visibility: hidden;
}

.silhouette {
  flex-shrink: 0;
  width: 9rem;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border-radius: 0.5rem;
  background: #2a1838;
  transition: transform 0.7s cubic-bezier(0.34, 1.4, 0.64, 1);
}

.silhouette img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.question {
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.question__title {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.question h1 {
  margin: 0;
  font-size: 2rem;
  color: #2a1838;
}

.hint-button {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 1rem;
  border: 0;
  border-radius: 999rem;
  background: #ebe2ef;
  color: #2a1838;
  font-family: inherit;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
}

.hint-button__icon {
  width: 1.125rem;
  height: 1.125rem;
}

.hint-button:disabled {
  color: #a998b6;
  cursor: not-allowed;
}

.question__text {
  font-size: 2rem;
  font-weight: 400;
  line-height: 1.4;
  color: #2a1838;
}

/* ANSWERS */
.answers {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;
}

.answer {
  width: 100%;
  min-height: 6.5rem;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 0 1.5rem;
  border: 0.125rem solid rgba(255, 255, 255, 0.35);
  border-radius: 1rem;
  color: #fff;
  font-family: inherit;
  font-size: 1.75rem;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s, opacity 0.15s;
}

.answer--a {
  background: linear-gradient(#d0757e, #b65a66);
}

.answer--b {
  background: linear-gradient(#e2b448, #c8901e);
}

.answer--c {
  background: linear-gradient(#9a78ad, #7a5690);
}

.answer--d {
  background: linear-gradient(#7088b0, #546c96);
}

.answer:active {
  transform: scale(0.98);
}

.answer__letter {
  flex-shrink: 0;
  width: 2.75rem;
  height: 2.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #fdf6e6;
  color: #2a1838;
  font-size: 1.25rem;
}

.chosen .answer {
  opacity: 0.55;
}

.chosen .answer.selected {
  opacity: 1;
  border-color: #e8b84a;
  box-shadow: 0 0 0 0.25rem rgba(232, 184, 74, 0.45);
}

.correct {
  outline: 0.1875rem dashed #2a1838;
  outline-offset: 0.375rem;
}

/* ANSWERS POP */
.panel:not(.panel--intro) .answers li {
  animation: answer-pop 0.6s cubic-bezier(0.34, 1.6, 0.64, 1) 0.45s backwards;
}

.panel:not(.panel--intro) .answers li:nth-child(2) {
  animation-delay: 0.6s;
}

.panel:not(.panel--intro) .answers li:nth-child(3) {
  animation-delay: 0.75s;
}

.panel:not(.panel--intro) .answers li:nth-child(4) {
  animation-delay: 0.9s;
}

@keyframes answer-pop {
  from {
    opacity: 0;
    transform: translateY(2rem) scale(0.6) rotate(-4deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .timer--low,
  .panel:not(.panel--intro) .answers li {
    animation: none;
  }

  .riddle,
  .silhouette {
    transition: none;
  }
}

/* HINT POPUP */
.hint-popup {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: rgba(37, 17, 52, 0.55);
}

.hint-popup__card {
  position: relative;
  box-sizing: border-box;
  width: min(36rem, 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 3rem 4rem;
  border-radius: 1.5rem;
  background: linear-gradient(#fdf9f0, #f6eff8);
  box-shadow: 0 1.5rem 3rem rgba(20, 10, 30, 0.45);
  text-align: center;
}

.hint-popup__bar {
  position: absolute;
  bottom: 100%;
  left: 10%;
  width: 80%;
  height: 0.25rem;
  margin-bottom: 1.25rem;
  border-radius: 999rem;
  background: rgba(253, 249, 240, 0.25);
}

.hint-popup__bar::after {
  content: "";
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #f0dfb8;
  animation: hint-bar 5s linear forwards;
}

.hint-popup__icon {
  width: 3rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #ebe2ef;
  color: #6b4a8a;
}

.hint-popup__icon svg {
  width: 1.5rem;
  height: 1.5rem;
}

.hint-popup__count {
  font-size: 1.125rem;
  color: #6b4a8a;
}

.hint-popup__text {
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.3;
  color: #2a1838;
}

@keyframes hint-bar {
  from {
    width: 100%;
  }

  to {
    width: 0;
  }
}

.hint-enter-active {
  transition: opacity 0.3s ease;
}

.hint-leave-active {
  transition: opacity 0.25s ease;
}

.hint-enter-active .hint-popup__card {
  animation: hint-pop 0.5s cubic-bezier(0.34, 1.5, 0.64, 1);
}

.hint-enter-from,
.hint-leave-to {
  opacity: 0;
}

@keyframes hint-pop {
  from {
    transform: translateY(2rem) scale(0.85);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hint-enter-active .hint-popup__card {
    animation: none;
  }
}

/* WAVE TUTORIAL */
.wave-tutorial {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  background:
    radial-gradient(circle at center, rgba(255, 240, 200, 0.18) 0%, rgba(37, 17, 52, 0) 45%),
    rgba(37, 17, 52, 0.8);
}

.waver {
  position: relative;
  width: 14rem;
  height: 19.6rem;
  margin-top: 5.25rem;
  transform: translateX(-2.5rem);
}

.waver__body {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.waver__arm {
  position: absolute;
  top: -5.25rem;
  left: 9.1rem;
  width: 9.85rem;
  transform-origin: 37% 96%;
  animation: wave-arm 1s ease-in-out infinite;
}

.wave-tutorial p {
  margin: 0;
  font-size: 2.25rem;
  font-weight: 700;
  color: #fdf6e6;
  text-shadow: 0 0 1.25rem rgba(240, 200, 110, 0.5);
}

@keyframes wave-arm {
  0%, 100% {
    transform: rotate(-12deg);
  }

  50% {
    transform: rotate(18deg);
  }
}

.wave-enter-active,
.wave-leave-active {
  transition: opacity 0.5s ease;
}

.wave-enter-active .waver,
.wave-enter-active p {
  transition: transform 0.6s cubic-bezier(0.34, 1.4, 0.64, 1);
}

.wave-leave-active .waver,
.wave-leave-active p {
  transition: transform 0.4s ease-in;
}

.wave-enter-from,
.wave-leave-to {
  opacity: 0;
}

.wave-enter-from .waver,
.wave-leave-to .waver {
  transform: translate(-2.5rem, 2rem) scale(0.9);
}

.wave-enter-from p,
.wave-leave-to p {
  transform: translateY(1rem);
}

@media (prefers-reduced-motion: reduce) {
  .waver__arm {
    animation: none;
  }

  .wave-enter-active .waver,
  .wave-enter-active p,
  .wave-leave-active .waver,
  .wave-leave-active p {
    transition: none;
  }
}

/* BUTTON */
.action {
  align-self: center;
  padding: 1.125rem 3.5rem;
  border: 0.125rem solid #e8b84a;
  border-radius: 999rem;
  background: linear-gradient(#4a2a60, #2a1638);
  box-shadow: 0 0 1.5rem rgba(240, 200, 110, 0.35);
  color: #f4ecf6;
  font-family: inherit;
  font-size: 1.5rem;
  font-weight: 700;
  cursor: pointer;
}

.action span {
  color: #f0c86e;
}

.action:disabled {
  opacity: 0.45;
  box-shadow: none;
  cursor: not-allowed;
}

/* OVERLAY */
#overlay {
  position: fixed;
  inset: 0;
  z-index: 10;
  box-sizing: border-box;
  width: 100%;
  height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.25rem;
  padding: 1.5rem 2rem;
  background:
    radial-gradient(circle at center, rgba(13, 9, 15, 0.35) 0%, rgba(37, 17, 52, 0.85) 100%),
    url("/images/background1.avif") center / cover no-repeat,
    #40244a;
  color: #fff;
  font-family: "Lora", Georgia, serif;
  text-align: center;
}

#overlay h2 {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-weight: 700;
  font-size: 2.25rem;
  color: #f0c86e;
}

.overlay__stage {
  position: relative;
  width: min(100%, 64rem);
  aspect-ratio: 16 / 9;
  border: 0.1875rem solid #e8b84a;
  border-radius: 1.5rem;
  outline: 0.0625rem solid #e8b84a;
  outline-offset: -0.75rem;
  overflow: hidden;
  background: #2a2236;
}

.overlay__stage video,
#overlay__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scaleX(-1);
}

.overlay__note {
  margin: 0;
  font-size: 1.125rem;
  color: #ebe5cc;
}

/* CAMERA TRANSITION */
.camera-enter-active,
.camera-leave-active {
  transition: opacity 0.5s ease;
}

.camera-enter-active .overlay__stage,
.camera-leave-active .overlay__stage {
  transition: transform 0.6s cubic-bezier(0.34, 1.3, 0.64, 1);
}

.camera-enter-from,
.camera-leave-to {
  opacity: 0;
}

.camera-enter-from .overlay__stage,
.camera-leave-to .overlay__stage {
  transform: translateY(2rem) scale(0.94);
}

@media (prefers-reduced-motion: reduce) {
  .camera-enter-active .overlay__stage,
  .camera-leave-active .overlay__stage {
    transition: none;
  }
}

/* STAGE BUTTONS */
.chosen-answer {
  position: absolute;
  top: 1.5rem;
  left: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.375rem 1.25rem 0.375rem 0.375rem;
  border: 0;
  border-radius: 999rem;
  background: #faf4fc;
  color: #6b5478;
  font-family: inherit;
  font-size: 1.25rem;
  font-weight: 700;
  cursor: pointer;
}

.chosen-answer__letter {
  width: 2.75rem;
  height: 2.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #3b2a47;
  color: #fff;
}

.live {
  position: absolute;
  top: 1.5rem;
  right: 6rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 1rem;
  border-radius: 999rem;
  background: rgba(20, 10, 28, 0.7);
  font-size: 1rem;
  font-weight: 700;
}

.live__dot {
  width: 0.625rem;
  height: 0.625rem;
  border-radius: 50%;
  background: #f06b6b;
}

.cancel {
  position: absolute;
  top: 1.25rem;
  right: 1.5rem;
  width: 3.5rem;
  height: 3.5rem;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: #14161c;
  font-size: 1.625rem;
  font-weight: bold;
  line-height: 1;
  cursor: pointer;
}

/* FALLBACK */
.fallback {
  position: absolute;
  left: 50%;
  bottom: 1.25rem;
  width: min(90%, 52rem);
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 0.875rem 1.25rem;
  border-radius: 1.25rem;
  background: #faf4fc;
  color: #3b2a47;
  text-align: left;
  transform: translateX(-50%);
}

.fallback__icon {
  flex-shrink: 0;
  width: 5rem;
  height: auto;
}

.fallback__text {
  flex: 1;
}

.fallback__text p {
  margin: 0;
  font-size: 1rem;
  color: #6b5478;
}

.fallback__text .fallback__title {
  font-size: 1.375rem;
  font-weight: 700;
  color: #3b2a47;
}

.fallback .action {
  align-self: center;
  flex-shrink: 0;
  font-size: 1.125rem;
  padding: 0.75rem 1.5rem;
}

.fallback-enter-active,
.fallback-leave-active {
  transition: opacity 0.4s ease, transform 0.4s ease;
}

.fallback-enter-from,
.fallback-leave-to {
  opacity: 0;
  transform: translate(-50%, 1.5rem);
}

@media (prefers-reduced-motion: reduce) {

  .fallback-enter-active,
  .fallback-leave-active {
    transition: opacity 0.4s ease;
  }

  .fallback-enter-from,
  .fallback-leave-to {
    transform: translateX(-50%);
  }
}

/* OPTIONS */
.chosen-answer__chevron {
  width: 1.25rem;
  height: 1.25rem;
  transition: transform 0.25s ease;
}

.chosen-answer__chevron.open {
  transform: rotate(180deg);
}

.options {
  position: absolute;
  top: 6rem;
  left: 1.5rem;
  width: min(45%, 24rem);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: 1rem;
  border-radius: 1.25rem;
  background: #faf4fc;
  color: #3b2a47;
  text-align: left;
  box-shadow: 0 1rem 2.5rem rgba(0, 0, 0, 0.35);
}

.options__label {
  font-size: 0.875rem;
  color: #6b5478;
}

.options h3 {
  margin: 0 0 0.25rem;
  font-size: 1.25rem;
}

.options__list {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.option {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.375rem 0.75rem;
  border: 0.125rem solid transparent;
  border-radius: 0.75rem;
  background: #f3e8f6;
  color: #3b2a47;
  font-family: inherit;
  font-size: 1.125rem;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.option.selected {
  border-color: #e8b84a;
}

.option__letter {
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #3b2a47;
  color: #fff;
  font-size: 0.875rem;
}

.options__note {
  margin: 0.125rem 0 0;
  font-size: 0.875rem;
  color: #6b5478;
}

.options-enter-active,
.options-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.options-enter-from,
.options-leave-to {
  opacity: 0;
  transform: translateY(-0.75rem);
}

@media (prefers-reduced-motion: reduce) {

  .options-enter-from,
  .options-leave-to {
    transform: none;
  }
}
</style>
