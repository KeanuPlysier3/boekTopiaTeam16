<script setup>
// Popup after an answer. Right: the card turns into a spell ball that flies to the big screen. Wrong: the card fades away.
import { computed } from 'vue';
import Riddles from '../../../shared/riddles.json';

const props = defineProps({
  riddleId: { type: Number, required: true }, // the riddle that was answered, not the next one
  correct: { type: Boolean, required: true }, // decided by the server
  booth: { type: Number, default: null },     // for the colour of this wizard's spell
});

const checkImage = import.meta.env.BASE_URL + "images/check.svg";

// same colours as the wands on the big screen (screen/js/constants/spell.js)
const spellColors = ['#ff2a2a', '#ffb21a', '#9b3dff', '#18b4ff'];

// same shapes as the wizards: triangle, circle, square, diamond
const shapes = [
  '<polygon points="50,8 94,88 6,88" />',
  '<circle cx="50" cy="50" r="44" />',
  '<rect x="8" y="8" width="84" height="84" rx="6" />',
  '<polygon points="50,4 96,50 50,96 4,50" />',
];

// same lookup as Game.vue: all age groups in one list, find the riddle by id
const allRiddles = Object.values(Riddles).flat();
const riddle = computed(() => allRiddles.find(riddle => riddle.id === props.riddleId));
const spellColor = computed(() => spellColors[(props.booth ?? 1) - 1]);
const spellShape = computed(() => shapes[(props.booth ?? 1) - 1]);
const isCharacter = computed(() => ['character question', 'who am i question'].includes(riddle.value?.label));
</script>

<template>
  <div v-if="riddle" class="feedback" :class="correct ? 'feedback--correct' : 'feedback--wrong'"
    :style="{ '--spell': spellColor }" role="status">
    <div class="card">
      <div class="card__content">
        <img v-if="correct" class="badge" :src="checkImage" alt="" />
        <span v-else class="badge" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
          </svg>
        </span>
        <p class="card__title">{{ correct ? 'Juist!' : 'Bijna!' }}</p>
        <p v-if="correct" class="card__answer">{{ isCharacter ? 'Ik ben' : 'Het is' }} {{ riddle.correct }}!</p>
        <p v-else class="card__answer">Het was {{ riddle.correct }}.</p>
        <p class="card__note">{{ correct ? 'Je spreuk vliegt naar het grote scherm' : 'Volgende vraag, je kunt het!' }}</p>
      </div>
    </div>

    <svg v-if="correct" class="spell-shape" viewBox="0 0 100 100" aria-hidden="true">
      <g v-html="spellShape"></g>
    </svg>
  </div>
</template>

<style scoped>
/* TIMING */
.feedback {
  --leave: 2s;
}

/* OVERLAY */
.feedback {
  position: fixed;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Lora", Georgia, serif;
  pointer-events: none;
}

.feedback::before {
  content: "";
  position: absolute;
  inset: 0;
  background: rgba(20, 10, 30, 0.55);
  animation: fade-out 0.8s ease calc(var(--leave) + 0.3s) forwards;
}

/* CARD */
.card {
  position: relative;
  box-sizing: border-box;
  width: 30rem;
  padding: 3.5rem 2.5rem 2.5rem;
  border: 0.125rem solid rgba(232, 184, 74, 0.6);
  box-shadow: 0 0 1.5rem rgba(232, 184, 74, 0.25);
  border-radius: 1.25rem;
  background-color: #2f1b40;
  color: #fff;
  text-align: center;
  animation: card-in 0.4s ease-out backwards;
}

.feedback--correct .card {
  animation:
    card-in 0.4s ease-out backwards,
    card-shrink 0.5s ease-in var(--leave) forwards;
}

.feedback--wrong .card {
  animation:
    card-in 0.4s ease-out backwards,
    fade-out 0.6s ease var(--leave) forwards;
}

.feedback--correct .card__content {
  animation: fade-out 0.2s ease var(--leave) forwards;
}

.card p {
  margin: 0;
}

.card__title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #ffe8af;
  text-shadow: 0 0 1rem rgba(255, 200, 90, 0.5);
}

.card__answer {
  margin-top: 0.25rem;
  font-size: 1.5rem;
  font-weight: 700;
}

.card__note {
  margin-top: 0.5rem;
  font-size: 1.125rem;
  color: #ebe5cc;
}

/* BADGE */
.badge {
  position: absolute;
  top: 0;
  left: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 4rem;
  height: 4rem;
  border-radius: 50%;
  transform: translate(-50%, -50%);
}

.feedback--wrong .badge {
  background-color: #b05f7c;
  box-shadow: 0 0 1.5rem rgba(176, 95, 124, 0.6);
}

.badge svg {
  width: 55%;
  fill: none;
  stroke: #fff;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* SPELL SHAPE */
.spell-shape {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 6rem;
  margin: -3rem 0 0 -3rem;
  fill: var(--spell);
  filter: drop-shadow(0 0 1rem var(--spell));
  opacity: 0;
  animation:
    shape-in 0.5s ease-in var(--leave) forwards,
    shape-rise 0.8s ease-in calc(var(--leave) + 0.5s) forwards;
}

/* KEYFRAMES */
@keyframes card-in {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
}

@keyframes card-shrink {
  to {
    opacity: 0;
    border-color: var(--spell);
    background-color: var(--spell);
    transform: scale(0.15);
  }
}

@keyframes shape-in {
  from {
    opacity: 0;
    transform: scale(0.3);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes shape-rise {
  from {
    opacity: 1;
    transform: scale(1);
  }

  to {
    opacity: 1;
    transform: translateY(-70svh) scale(0.8);
    filter: drop-shadow(0 0 2rem var(--spell)) brightness(1.8);
  }
}

@keyframes fade-out {
  to {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .card,
  .feedback--correct .card,
  .feedback--wrong .card,
  .spell-shape {
    animation: none;
  }
}
</style>
