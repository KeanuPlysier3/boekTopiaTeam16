<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { motionDetection, stopSpellDetection, spell } from '../js/motionDetection.js';

const spellCount = ref(0);
const lastSide = ref(null);
const flash = ref(false);
const stats = ref(null); // the live numbers from motionDetection.js, every frame

const sides = { left: 'links', right: 'rechts' };

//SPELL DETECTION
const onSpell = (side) => {
  spellCount.value++;
  lastSide.value = side;
  flash.value = true;
  setTimeout(() => { flash.value = false; }, 400);
};

const onStats = (data) => {
  stats.value = data;
};


onMounted(() => motionDetection(onSpell, onStats));
onUnmounted(() => stopSpellDetection()); // camera off and loop stopped when the page goes away
</script>

<template>
  <main class="pose-test">
    <header class="top">
      <h1>Spreuken: {{ spellCount }}</h1>
      <p v-if="lastSide">Laatste: {{ sides[lastSide] }}</p>
    </header>

    <div class="stage" :class="{ 'stage--flash': flash }">
      <video playsinline muted></video>
      <canvas id="overlay__canvas"></canvas>
    </div>

    <section v-if="stats" class="stats">
      <p>{{ Math.round(stats.fps) }} fps · {{ stats.backend }}</p>
      <p v-for="(label, side) in sides" :key="side">
        {{ label }}:
        <template v-if="stats[side]">
          {{ stats[side].raised ? 'omhoog' : 'omlaag' }} ·
          bochten {{ stats[side].turns }} / {{ spell.turnsNeeded }}
        </template>
        <template v-else>niet zichtbaar</template>
      </p>
    </section>
    <p v-else class="stats">Camera en model laden...</p>
  </main>
</template>

<style scoped>
/* PAGE */
.pose-test {
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  box-sizing: border-box;
}

/* TOP */
.top {
  display: flex;
  gap: 2rem;
  align-items: baseline;
}

.top h1,
.top p {
  margin: 0;
}

/* STAGE */
.stage {
  position: relative;
  width: min(100%, 64rem);
  aspect-ratio: 16 / 9;
  border: 0.1875rem solid #e8b84a;
  border-radius: 1.5rem;
  overflow: hidden;
  background: #1a1522;
}

.stage--flash {
  border-color: limegreen;
  background: #1f4d1f;
}

.stage video,
#overlay__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scaleX(-1);
}

/* STATS */
.stats {
  font-size: 1.25rem;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.stats p {
  margin: 0.25rem 0;
}
</style>
