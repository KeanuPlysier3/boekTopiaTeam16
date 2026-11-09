<script setup>
// Small pill at the top of the screen after an answer. It never blocks the riddle underneath.
import { computed } from 'vue';
import Riddles from '../../../shared/riddles.json';

const props = defineProps({
  riddleId: { type: Number, required: true }, // the riddle that was answered, not the next one
  correct: { type: Boolean, required: true }, // decided by the server
});

// same lookup as Game.vue: all age groups in one list, find the riddle by id
const allRiddles = Object.values(Riddles).flat();
const riddle = computed(() => allRiddles.find(riddle => riddle.id === props.riddleId));
</script>

<template>
  <div v-if="riddle" class="pill" :class="correct ? 'pill--correct' : 'pill--wrong'" role="status">
    <strong>{{ correct ? 'Juist!' : 'Helaas!' }} Het was {{ riddle.correct }}</strong>
    <span>
      {{ riddle.book }}<template v-if="riddle.author"> · {{ riddle.author }}</template><template v-if="riddle.publisher"> · {{ riddle.publisher }}</template>
    </span>
  </div>
</template>

<style scoped>
.pill {
  position: fixed;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  max-width: calc(100% - 32px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 28px;
  border-radius: 999px;
  color: #fff;
  font-family: sans-serif;
  text-align: center;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  pointer-events: none; /* taps go through to the riddle */
}

.pill--correct {
  background: #2e9e4f;
}

.pill--wrong {
  background: #c8373b;
}

strong {
  font-size: 22px;
}

span {
  font-size: 16px;
  opacity: 0.9;
}
</style>
