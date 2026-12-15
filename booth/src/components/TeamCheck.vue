<script setup>
//IMPORTS
import AppButton from "../../../shared/AppButton.vue";
import WizardStack from "../../../shared/WizardStack.vue";

//PROPS
defineProps({
  espUsed: Boolean,
  playingBooths: Array,
  alts: Array,
});
const emit = defineEmits(["close", "start"]);

//GLOBALS
const PLAY = "M5 2L22 12L5 22Z";

const checkImage = import.meta.env.BASE_URL + "images/icons/check.svg";
const cornerImage = import.meta.env.BASE_URL + "images/decor/cornerPurple.svg";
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
        <li v-for="number in 4" :key="number" class="card" :class="[`card--${number}`, { 'card--ready': playingBooths.includes(number) }]">
          <WizardStack v-if="playingBooths.includes(number)" class="card__image" :booth="number" :alt="alts[number - 1]" />
          <p class="card__name">Speler {{ number }}</p>
          <p v-if="playingBooths.includes(number)" class="card__status"><img class="card__check" :src="checkImage" alt="" /> Klaar!</p>
          <p v-else class="card__status">Stap op een podium</p>
        </li>
      </ul>

      <div class="team-check__actions">
        <AppButton @click="emit('close')">Ga terug</AppButton>
        <AppButton v-if="!espUsed" primary :icon="PLAY" @click="emit('start')">Start spel</AppButton>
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
  background: rgba(8, 4, 12, 0.6);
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
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 0.25rem;
  aspect-ratio: 335 / 461;
  padding: 1rem 0.5rem 2rem;
  box-sizing: border-box;
  background: center / 100% 100% no-repeat;
  color: #a998b6;
}

.card--1 { background-image: url("/images/cards/slot1.avif"); }
.card--2 { background-image: url("/images/cards/slot2.avif"); }
.card--3 { background-image: url("/images/cards/slot3.avif"); }
.card--4 { background-image: url("/images/cards/slot4.avif"); }

.card--ready {
  background-image: none;
  color: #ffe8af;
}

.card--ready::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: -1;
  width: 114%;
  height: 104.5%;
  transform: translate(-50%, -50%);
  background: url("/images/cards/slotSmall.avif") center / 100% 100% no-repeat;
}

.card__image {
  width: 90%;
  margin-bottom: auto;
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

.team-check__cta {
  margin: 0;
  font-size: 1.375rem;
  font-weight: 700;
  color: #2a1838;
}
</style>
