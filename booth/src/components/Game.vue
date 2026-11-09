<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import Riddles from "../../../shared/riddles.json";
import { motionDetection, stopSpellDetection } from "../js/motionDetection.js";

const emit = defineEmits(["castSpell", "answer"]);

const isDev = import.meta.env.DEV; 


const props = defineProps({
  riddleId: {
    type: Number,
    default: null // null until the server sends the first riddle
  },
  player1: {
    type: Boolean,
    required: true
  }
});


//ONE LIST
const allRiddles = Object.values(Riddles).flat();
const riddle = computed(() => allRiddles.find(riddle => riddle.id === props.riddleId));

//REVEAL LOGIC
const shownClues = ref(1);
const selectedAnswer = ref(null);
const cluesLeft = computed(() => riddle.value ? riddle.value.clues.length - shownClues.value : 0);

const showNextClue = () => {
  if (cluesLeft.value > 0) shownClues.value++;
};

//RESET ON NEW RIDDLE
watch(() => props.riddleId, () => {
  shownClues.value = 1;
  selectedAnswer.value = null;
});


const answerRiddle = (answer) => {
  emit("answer", answer);
};

const castSpell = () => {
  emit("castSpell");
};

const setAnswer = (answer) => {
  selectedAnswer.value = answer;
};

//SPELL DETECTION: a cast spell confirms the selected answer, just like the button
const onSpell = () => {
  if (selectedAnswer.value) answerRiddle(selectedAnswer.value);
};

onMounted(() => motionDetection(onSpell));
onUnmounted(() => stopSpellDetection()); // camera off and loop stopped when the game screen goes away


</script>

<template>

  <section v-if="riddle" class="game-screen">
    <div class="clues">
      <div class="card silhouette">
        <img v-if="riddle.silhouette" :src="riddle.silhouette" alt="">
        <span v-else>Silhouet</span>
      </div>

      <ul class="clue-list">
        <li v-for="(clue, index) in riddle.clues" :key="index">
          <div v-if="index < shownClues" class="card clue" :class="{ hint: index > 0 }">
            <p>{{ clue }}</p>
          </div>
          <div v-else class="card locked">
            <p>Ontgrendel met hint {{ index }}</p>
          </div>
        </li>
      </ul>

      <button class="hint-button" @click="showNextClue" :disabled="cluesLeft <= 0">
        <span class="bulb">?</span>
        Hint
      </button>
    </div>

    <div class="question">
      <h2>Wie ben ik?</h2>
      <p>{{ cluesLeft }} hints over</p>
    </div>

    <ul class="answers" :class="{ chosen: selectedAnswer }">
      <li v-for="answer in riddle.answers" :key="answer">
        <button class="answer"
          :class="{ correct: isDev && answer === riddle.correct, selected: answer === selectedAnswer }"
          @click="setAnswer(answer)">
          {{ answer }}
        </button>
      </li>
    </ul>

    <button class="action" :disabled="!selectedAnswer" @click="answerRiddle(selectedAnswer)">
      Bevestig antwoord
    </button>
  </section>

  <section v-else class="game-screen">
    <h2>Oeps, er ging iets mis.</h2>
  </section>


  <section v-show="selectedAnswer" id="overlay">
    <h2>Zwaai je arm vooruit, en doe de spreuk!</h2>
    <div class="overlay__stage">
      <video playsinline muted></video>
      <canvas id="overlay__canvas"></canvas>
      <button class="cancel" aria-label="Annuleer" @click="setAnswer(null)">✕</button>
    </div>
    <!-- DEV ONLY: skip the spell and confirm straight away -->
    <button v-if="isDev" class="action" @click="answerRiddle(selectedAnswer)">
      Bevestig antwoord
    </button>
  </section>
  
</template>

<style scoped>
.game-screen {
  position: fixed;
  top: 0;
  left: 0;
  box-sizing: border-box;
  width: 100%;
  height: 100svh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 32px;
  padding: 32px;
  background: #14161c;
  color: #fff;
  font-family: sans-serif;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

p {
  margin: 0;
}

/* CLUES: silhouette, clue cards and the hint button in one row */
.clues {
  display: flex;
  align-items: center;
  gap: 16px;
}

.clue-list {
  display: flex;
  gap: 16px;
}

.card {
  box-sizing: border-box;
  width: 160px;
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  border-radius: 12px;
  text-align: center;
  font-size: 18px;
}

.silhouette {
  background: #2c2f3a;
  color: #999;
  overflow: hidden;
}

.silhouette img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.clue {
  background: #23262f;
  border: 2px solid #3a3e4a;
  font-weight: bold;
}

.hint {
  border-color: #f5d33f;
}

.locked {
  border: 2px dashed #3a3e4a;
  color: #777;
}

.hint-button {
  width: 110px;
  height: 110px;
  margin-left: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border: 0;
  border-radius: 50%;
  background: #f5d33f;
  color: #000;
  font-size: 22px;
  font-weight: bold;
  cursor: pointer;
}

.bulb {
  font-size: 32px;
}

.hint-button:disabled {
  background: #444;
  color: #999;
  cursor: not-allowed;
}

/* QUESTION */
.question h2 {
  margin: 0;
  font-size: 40px;
}

.question p {
  margin-top: 4px;
  color: #999;
  font-size: 18px;
}

/* ANSWERS: a 2 by 2 grid, each in its own colour */
.answers {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.answer {
  width: 100%;
  min-height: 96px;
  border: 0;
  border-radius: 12px;
  color: #14161c;
  font-size: 28px;
  font-weight: bold;
  cursor: pointer;
}

.answers li:nth-child(1) .answer { background: #f2a7a7; }
.answers li:nth-child(2) .answer { background: #f5d97a; }
.answers li:nth-child(3) .answer { background: #a8dfa8; }
.answers li:nth-child(4) .answer { background: #a7cdf2; }

.answer {
  transition: transform 0.15s, opacity 0.15s, box-shadow 0.15s;
}

/* once an answer is picked, the others fade so the choice stands out */
.chosen .answer {
  opacity: 0.45;
}

.chosen .answer.selected {
  opacity: 1;
  transform: scale(1.03);
  box-shadow: 0 0 0 5px #fff;
}

/* DEV ONLY: marks the correct answer, dashed so it doesn't look like the selection */
.correct {
  outline: 3px dashed #fff;
  outline-offset: 6px;
}

/* CONFIRM: the same green button as the rest of the game */
.action {
  align-self: center;
  padding: 18px 56px;
  border: 0;
  border-radius: 8px;
  background: #3fbf7f;
  color: #000;
  font-size: 24px;
  font-weight: bold;
  cursor: pointer;
}

.action:disabled {
  background: #444;
  color: #999;
  cursor: not-allowed;
}

/* OVERLAY: the camera on top of everything once an answer is picked */
#overlay {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 10;
  box-sizing: border-box;
  width: 100%;
  height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24px;
  padding: 32px;
  background: rgba(20, 22, 28, 0.95); /* the game background, almost solid */
  color: #fff;
  font-family: sans-serif;
  text-align: center;
}

#overlay h2 {
  margin: 0;
  font-size: 32px;
}

/* the video and the canvas lie exactly on top of each other */
.overlay__stage {
  position: relative;
  width: min(100%, 900px);
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  overflow: hidden;
  background: #000;
}

.overlay__stage video,
#overlay__canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scaleX(-1); /* mirrored, so moving your right arm moves the right side, like a mirror */
}

.cancel {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 56px;
  height: 56px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: #14161c;
  font-size: 26px;
  font-weight: bold;
  line-height: 1;
  cursor: pointer;
}
</style>
