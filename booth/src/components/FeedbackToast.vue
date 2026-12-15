<script setup>
//IMPORTS
import { computed } from 'vue';
import Riddles from '../../../shared/riddles.json';

//PROPS
const props = defineProps({
  riddleId: { type: Number, required: true },
  correct: { type: Boolean, required: true }, // decided by the server
  booth: { type: Number, default: null },
});

//GLOBALS
const allRiddles = Object.values(Riddles).flat();
const spellColors = ['#ff2a2a', '#ffb21a', '#9b3dff', '#18b4ff'];
const shapes = [
  '<polygon points="50,8 94,88 6,88" />',
  '<circle cx="50" cy="50" r="44" />',
  '<rect x="8" y="8" width="84" height="84" rx="6" />',
  '<polygon points="50,4 96,50 50,96 4,50" />',
];
const correctImage = import.meta.env.BASE_URL + "images/feedback/correct.avif";
const wrongImage = import.meta.env.BASE_URL + "images/feedback/wrong.avif";
const starImage = import.meta.env.BASE_URL + "images/decor/star.svg";

//COMPUTED AND WATCHERS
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
        <img class="card__badge" :src="correct ? correctImage : wrongImage" alt="" />
        <p class="card__title">{{ correct ? 'Juist!' : 'Bijna!' }}</p>
        <div class="card__divider" aria-hidden="true">
          <img class="card__star" :src="starImage" alt="" />
        </div>
        <p v-if="correct" class="card__answer">{{ isCharacter ? 'Ik ben' : 'Het is' }} {{ riddle.correct }}!</p>
        <p v-else class="card__answer">Het was {{ riddle.correct }}.</p>
      </div>
    </div>

    <svg v-if="correct" class="feedback__shape" viewBox="0 0 100 100" aria-hidden="true">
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
  background: rgba(8, 4, 12, 0.95);
  animation: fade-out 0.8s ease calc(var(--leave) + 0.3s) forwards;
}

/* CARD */
.card {
  position: relative;
  box-sizing: border-box;
  width: 40rem;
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
  font-family: "Cinzel Decorative", Georgia, serif;
  font-size: 5rem;
  font-weight: 700;
  line-height: 1.1;
  text-transform: uppercase;
  color: #f3d89a;
  text-shadow: 0 0 1.5rem rgba(255, 200, 90, 0.5);
}

.card__answer {
  margin-top: 1.25rem;
  font-size: 2rem;
  font-weight: 700;
}

/* DIVIDER */
.card__divider {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-top: 0.75rem;
}

.card__divider::before,
.card__divider::after {
  content: "";
  width: 8rem;
  border-top: 0.125rem solid rgba(232, 184, 74, 0.7);
}

.card__star {
  width: 1.5rem;
  height: 1.5rem;
}

/* BADGE */
.card__badge {
  display: block;
  width: 9rem;
  height: 9rem;
  margin: 0 auto 0.5rem;
}

/* SPELL SHAPE */
.feedback__shape {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 6rem;
  margin: -3rem 0 0 -3rem;
  fill: var(--spell);
  filter: drop-shadow(0 0 0.4rem #fff) drop-shadow(0 0 1.2rem var(--spell));
  opacity: 0;
  animation:
    shape-in 0.5s ease-in var(--leave) forwards,
    shape-rise 0.8s ease-in calc(var(--leave) + 0.5s) forwards;
}

/* TRAIL */
.feedback--correct::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 6rem;
  height: 16rem;
  margin: 1rem 0 0 -3rem;
  background:
    radial-gradient(circle at 28% 8%, #ffe8af 0 0.15rem, transparent 0.35rem),
    radial-gradient(circle at 70% 14%, #fff 0 0.1rem, transparent 0.3rem),
    radial-gradient(circle at 40% 26%, #ffe8af 0 0.2rem, transparent 0.4rem),
    radial-gradient(circle at 62% 34%, #e9b95a 0 0.15rem, transparent 0.35rem),
    radial-gradient(circle at 24% 46%, #fff 0 0.1rem, transparent 0.3rem),
    radial-gradient(circle at 74% 55%, #ffe8af 0 0.15rem, transparent 0.35rem),
    radial-gradient(circle at 46% 68%, #e9b95a 0 0.2rem, transparent 0.4rem),
    radial-gradient(circle at 30% 80%, #fff 0 0.1rem, transparent 0.3rem),
    radial-gradient(circle at 66% 90%, #ffe8af 0 0.15rem, transparent 0.35rem),
    linear-gradient(to bottom, var(--spell), transparent) center / 1rem 100% no-repeat;
  mask-image: linear-gradient(to bottom, #000, transparent);
  transform-origin: top;
  opacity: 0;
  animation: trail-rise 0.8s ease-in calc(var(--leave) + 0.5s) forwards;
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

  25%,
  75% {
    filter: drop-shadow(0 0 0.9rem #fff) drop-shadow(0 0 2rem var(--spell)) brightness(1.4);
  }

  50% {
    filter: drop-shadow(0 0 0.5rem #fff) drop-shadow(0 0 1.4rem var(--spell)) brightness(1.2);
  }

  to {
    opacity: 1;
    transform: translateY(-70svh) scale(0.8);
    filter: drop-shadow(0 0 0.9rem #fff) drop-shadow(0 0 2.5rem var(--spell)) brightness(1.8);
  }
}

@keyframes trail-rise {
  from {
    opacity: 0;
    transform: translateY(0) scaleY(0.3);
  }

  20% {
    opacity: 1;
  }

  to {
    opacity: 1;
    transform: translateY(-70svh) scaleY(1);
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
  .feedback--correct::after,
  .feedback__shape {
    animation: none;
  }
}
</style>
