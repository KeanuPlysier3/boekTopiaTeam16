<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import Riddles from "../../../shared/riddles.json";
import { motionDetection, stopSpellDetection, resetSpell } from "../js/motionDetection.js";

const emit = defineEmits(["castSpell", "answer"]);

const isDev = import.meta.env.DEV;
const hourGlassImage = import.meta.env.BASE_URL + "images/HourGlass.svg";
const characterPlaceholder = import.meta.env.BASE_URL + "images/characterPlaceholder.avif";
const base = import.meta.env.BASE_URL; // for the riddle's silhouette and cover paths

const characterIcons = [
  { src: import.meta.env.BASE_URL + "images/TRIANGLE.avif", alt: "Jouw tovenaar: de driehoek" },
  { src: import.meta.env.BASE_URL + "images/CIRCLE.avif", alt: "Jouw tovenaar: de cirkel" },
  { src: import.meta.env.BASE_URL + "images/SQUARE.avif", alt: "Jouw tovenaar: het vierkant" },
  { src: import.meta.env.BASE_URL + "images/DIAMOND.avif", alt: "Jouw tovenaar: de ruit" },
];


const handleImageError = (event) => {
  if (event.target.src.endsWith(characterPlaceholder)) return;
  event.target.src = characterPlaceholder;
};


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
  }
});




//ONE LIST
const allRiddles = Object.values(Riddles).flat();
const riddle = computed(() => allRiddles.find(riddle => riddle.id === props.riddleId));

//REVEAL LOGIC
const shownClues = ref(1);
const selectedAnswer = ref(null);
const cluesLeft = computed(() => riddle.value ? riddle.value.clues.length - shownClues.value : 0);
const showButton = ref(false);
const showOptions = ref(false);

const showNextClue = () => {
  if (cluesLeft.value > 0) shownClues.value++;
};

//RESET ON NEW RIDDLE
watch(() => props.riddleId, () => {
  shownClues.value = 1;
  selectedAnswer.value = null;
  showOptions.value = false;
});


watch(selectedAnswer, (answer, oldAnswer, onCleanup) => {
  showButton.value = false;
  if (!answer) return;
  const timeout = setTimeout(() => { showButton.value = true; }, 2000);
  onCleanup(() => clearTimeout(timeout));
});


const answerRiddle = (answer) => {
  showButton.value = false;
  emit("answer", answer);
};

const castSpell = () => {
  emit("castSpell");
};

const setAnswer = (answer) => {
  showOptions.value = false;
  selectedAnswer.value = answer;
  resetSpell(); // waving before choosing doesn't count, the player waves again for this answer
};

//SPELL DETECTION
const onSpell = () => {
  if (selectedAnswer.value) answerRiddle(selectedAnswer.value);
};

onMounted(() => motionDetection(onSpell, props.booth));
onUnmounted(() => stopSpellDetection()); // camera off and loop stopped when the game screen goes away


</script>

<template>
  <div>
    <section v-if="riddle" class="game-screen">
      <header class="top-bar">
        <div class="player">
          <img v-if="booth" class="player__icon" :src="characterIcons[booth - 1].src"
            :alt="characterIcons[booth - 1].alt" />
          <span class="player__name">Speler {{ playerNumber }}</span>
        </div>
        <div class="timer">
          <img class="timer__icon" :src="hourGlassImage" alt="" />
          <span class="timer__time">{{ timerCount }}</span>
        </div>
      </header>

      <div class="panel">
        <div class="clues">
          <div class="silhouette">
            <img v-if="riddle.label === 'character question'" :src="riddle.silhouette ? base + riddle.silhouette : characterPlaceholder"
              @error="handleImageError" alt="Silhouet van het personage">
            <img v-else :src="base + riddle.image" @error="handleImageError" alt="Boekomslag">
          </div>

          <ul class="clue-list">
            <li v-for="(clue, index) in riddle.clues" :key="index">
              <div v-if="index < shownClues" class="clue">
                <span class="clue__label">Aanwijzing {{ index + 1 }}</span>
                <p>{{ clue }}</p>
              </div>
              <div v-else class="clue clue--locked">
                <svg class="clue__lock" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="currentColor" stroke-width="2" />
                </svg>
                <span class="clue__label">Aanwijzing {{ index + 1 }}</span>
                <p>Gebruik een hint</p>
              </div>
            </li>
          </ul>
        </div>

        <div class="question">
          <h1>{{ riddle.question }}</h1>
          <button class="hint-button" @click="showNextClue" :disabled="cluesLeft <= 0">
            <svg class="hint-button__icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"
                fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
            </svg>
            <span v-if="cluesLeft > 0">Hint (nog {{ cluesLeft }})</span>
            <span v-else>Geen hints meer</span>
          </button>
        </div>

        <ul class="answers" :class="{ chosen: selectedAnswer }">
          <li v-for="(answer, index) in riddle.answers" :key="answer">
            <button class="answer"
              :class="{ correct: isDev && answer === riddle.correct, selected: answer === selectedAnswer }"
              @click="setAnswer(answer)">
              <span class="answer__letter" aria-hidden="true">{{ 'ABCD'[index] }}</span>
              <span>{{ answer }}</span>
            </button>
          </li>
        </ul>


      </div>
    </section>

    <section v-else class="game-screen">
      <h1>Oeps, er ging iets mis.</h1>
    </section>


    <section v-show="selectedAnswer" id="overlay">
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
  flex-direction: column;
  background:
    radial-gradient(circle at center, rgba(13, 9, 15, 0.35) 0%, rgba(37, 17, 52, 0.85) 100%),
    url("/images/background1.avif") center top / cover no-repeat,
    #40244a;
  color: #3b2a47;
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

/* TOP BAR */
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 2rem;
}

.player {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.player__icon {
  width: 2.75rem;
  height: 2.75rem;
  border: 0.125rem solid #e8b84a;
  border-radius: 50%;
  object-fit: cover;
}

.player__name {
  font-family: "Cinzel Decorative", Georgia, serif;
  font-weight: 700;
  font-size: 1.5rem;
  color: #f0c86e;
}

.timer {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1.25rem;
  border: 0.0625rem solid #e8b84a;
  border-radius: 999rem;
  background: rgba(20, 10, 28, 0.6);
  color: #f4ecf6;
  font-size: 1.375rem;
  font-weight: 700;
}

.timer__icon {
  width: 1.25rem;
  height: 1.25rem;
}

/* PANEL */
.panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
  padding: 2rem;
  border-radius: 1.5rem 1.5rem 0 0;
  background: #faf4fc;
}

/* CLUES */
.clues {
  display: flex;
  gap: 1rem;
}

.silhouette {
  flex-shrink: 0;
  width: 10rem;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border-radius: 0.75rem;
}

.silhouette img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.clue-list {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.clue {
  box-sizing: border-box;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
  border: 0.0625rem solid #e2d3ea;
  border-radius: 0.75rem;
  background: #fff;
  text-align: left;
}

.clue__label {
  font-family: "Cinzel Decorative", Georgia, serif;
  font-size: 0.875rem;
  color: #6b5478;
}

.clue p {
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.35;
}

.clue--locked {
  align-items: center;
  justify-content: center;
  border: 0.125rem dashed #b996c8;
  background: transparent;
  text-align: center;
}

.clue--locked p {
  font-size: 1rem;
  font-weight: 400;
  color: #6b5478;
}

.clue__lock {
  width: 1.5rem;
  height: 1.5rem;
  color: #8a5aa0;
}

/* QUESTION */
.question {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.question h1 {
  margin: 0;
  font-size: 2.25rem;
  color: #3b2a47;
}

.hint-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: 0.125rem solid #3b2a47;
  border-radius: 999rem;
  background: #fff;
  color: #3b2a47;
  font-family: inherit;
  font-size: 1.25rem;
  font-weight: 700;
  cursor: pointer;
}

.hint-button__icon {
  width: 1.375rem;
  height: 1.375rem;
}

.hint-button:disabled {
  border-color: #d8c8e0;
  color: #b8a4c4;
  cursor: not-allowed;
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
  border: 0.125rem solid #b996c8;
  border-radius: 1rem;
  background: #f3e8f6;
  color: #3b2a47;
  font-family: inherit;
  font-size: 1.75rem;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s, opacity 0.15s;
}

.answer__letter {
  flex-shrink: 0;
  width: 2.75rem;
  height: 2.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #3b2a47;
  color: #fff;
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
  outline: 0.1875rem dashed #3b2a47;
  outline-offset: 0.375rem;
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
  color: #f4ecf6;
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
