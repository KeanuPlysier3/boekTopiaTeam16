<script setup>
defineProps({
  espUsed: Boolean,
  playingBooths: Array, // booth numbers that joined this round, e.g. [1, 3]
  images: Array,        // one character per booth, the same list as in Age.vue
});

const emit = defineEmits(["close", "start"]);


const shapes = [
  '<polygon points="50,12 90,86 10,86" />',
  '<circle cx="50" cy="50" r="38" />',
  '<rect x="14" y="14" width="72" height="72" />',
  '<polygon points="50,8 92,50 50,92 8,50" />',
];

const checkImage = import.meta.env.BASE_URL + "images/check.svg";
const cornerImage = import.meta.env.BASE_URL + "images/cornerpurple.svg";
</script>

<template>
  <div class="team-check" role="dialog" aria-modal="true" aria-labelledby="teamCheckTitle">
    <div class="team-check__panel">
      <span class="line line--top"></span>
      <span class="line line--bottom"></span>
      <span class="line line--left"></span>
      <span class="line line--right"></span>
      <img class="corner corner--tl" :src="cornerImage" alt="" />
      <img class="corner corner--tr" :src="cornerImage" alt="" />
      <img class="corner corner--bl" :src="cornerImage" alt="" />
      <img class="corner corner--br" :src="cornerImage" alt="" />

      <h2 id="teamCheckTitle">Iedereen klaar?</h2>
      <p class="team-check__subtitle">Kijk of je team volledig is.</p>

      <ul class="team-check__cards">
        <li v-for="number in 4" :key="number" class="card" :class="{ 'card--ready': playingBooths.includes(number) }">
          <img v-if="playingBooths.includes(number)" class="card__image" :src="images[number - 1].src" :alt="images[number - 1].alt" />
          <svg v-else class="card__shape" viewBox="0 0 100 100" aria-hidden="true">
            <g v-html="shapes[number - 1]"></g>
          </svg>
          <p class="card__name">Speler {{ number }}</p>
          <p v-if="playingBooths.includes(number)" class="card__status"><img class="card__check" :src="checkImage" alt="" /> Klaar!</p>
          <p v-else class="card__status">Stap op een podium</p>
        </li>
      </ul>

      <div class="team-check__actions">
        <button class="button button--back" @click="emit('close')">Ga terug</button>
        <button v-if="!espUsed" class="button button--start" @click="emit('start')"><svg class="button__icon" viewBox="0 0 10 12" aria-hidden="true"><polygon points="0,0 10,6 0,12" /></svg> Start spel</button>
        <p v-else class="team-check__cta">Druk op de knop om te starten</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* OVERLAY */
.team-check {
  position: fixed;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  box-sizing: border-box;
  background: rgba(20, 10, 30, 0.7);
  font-family: "Lora", Georgia, serif;
}

/* PANEL */
.team-check__panel {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  width: min(56rem, 100%);
  padding: 3rem 3.5rem;
  box-sizing: border-box;
  border-radius: 1.5rem;
  background: #fbf7fc;
  color: #2a1838;
  text-align: center;
}

/* CORNERS */
.corner {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  width: 3.5rem;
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
  background: #6b4a8a;
}

.line--top,
.line--bottom {
  left: 4.25rem;
  right: 4.25rem;
  height: 0.0625rem;
}

.line--top {
  top: 1.5rem;
}

.line--bottom {
  bottom: 1.5rem;
}

.line--left,
.line--right {
  top: 4.25rem;
  bottom: 4.25rem;
  width: 0.0625rem;
}

.line--left {
  left: 1.5rem;
}

.line--right {
  right: 1.5rem;
}

/* TITLE */
.team-check h2 {
  margin: 0;
  font-size: 2.5rem;
  font-weight: 700;
}

.team-check__subtitle {
  margin: 0 0 1.5rem;
  font-size: 1.375rem;
  color: #4a3759;
}

/* CARDS */
.team-check__cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}

.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 0.25rem;
  aspect-ratio: 3 / 4;
  padding: 1rem 0.5rem;
  box-sizing: border-box;
  border: 0.125rem solid transparent;
  border-radius: 1rem;
  background: #2a1838;
  color: #a998b6;
}

.card--ready {
  border-color: #e8b84a;
  background: #3a2050;
  color: #ffe8af;
}

.card__image {
  width: 90%;
  margin-bottom: auto;
}

.card__shape {
  width: 40%;
  margin: auto 0;
  fill: #4a3759;
}

.card__name {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
}

.card__status {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  margin: 0;
  font-size: 0.875rem;
}

.card--ready .card__status {
  color: #fff;
}

.card__check {
  width: 1.125rem;
}

/* BUTTONS */
.team-check__actions {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-top: 2rem;
}

.button {
  padding: 1rem 2.5rem;
  border: 0.125rem solid #2a1838;
  border-radius: 1rem;
  font-family: inherit;
  font-size: 1.375rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.button--back {
  background: transparent;
  color: #2a1838;
}

.button--start {
  border-color: #e8b84a;
  background: #2a1838;
  color: #fff;
}

.button--start {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.button__icon {
  width: 0.875rem;
  fill: #e8b84a;
}

.button:active {
  transform: scale(0.97);
}

.button:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.25rem;
}

.team-check__cta {
  margin: 0;
  font-size: 1.375rem;
  font-weight: 700;
  color: #2a1838;
}
</style>
