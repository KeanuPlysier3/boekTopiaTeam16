<script setup>
import { computed } from 'vue';

const BASE = import.meta.env.BASE_URL; // "/" locally, "/bookTopiaTeam16/" on GitHub Pages

const props = defineProps({
  state: {
    type: Object,
    required: true, 
  },
});


const badges = {
  0: { name: 'nieuwelingenbadge', image: BASE + 'images/goldBadge-1.avif' }, // bronze
  1: { name: 'beginnersbadge', image: BASE + 'images/goldBadge-1.avif' }, // bronze
  2: { name: 'leerlingenbadge', image: BASE + 'images/silverBadge.avif' }, // silver
  3: { name: 'meesterbadge', image: BASE + 'images/goldBadge.avif' }, // gold
};

const badge = computed(() => badges[props.state.score] ?? badges[0]);
</script>

<template>
  <section class="end">
    <header class="end__header">
      <p class="end__eyebrow">Boektopia's Boekverslinder</p>
      <h1 class="end__title">Klaar, Boektovenaar!</h1>
      <p class="end__intro">Jullie zijn opgewarmd voor het gevecht.</p>
    </header>

    <div class="end__card">
      <p class="end__label">Jullie hadden</p>
      <p class="end__score">{{ state.score }} van de {{ state.total }} juist</p>
      <p class="end__badge-text">Je verdiende de {{ badge.name }}</p>

  
      <img class="medal" :src="badge.image" alt="" />

      <p class="end__next">Is het jullie beurt? Ga naar een vrij podium en druk op de rode knop.</p>
    </div>
  </section>
</template>

<style scoped>
/* SCREEN */
.end {
  width: 100%;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  padding: 4.5rem 1.25rem 2rem;
  background: #1a1020 url('/images/background2.avif') center top / cover no-repeat;
}

/* HEADER */
.end__header {
  width: min(100%, 32rem);
}

.end__eyebrow {
  margin: 0;
  font-size: 1.125rem;
  font-style: italic;
  color: #e8dfc8;
}

.end__title {
  margin: 0;
  font-family: 'Cinzel Decorative', Georgia, serif;
  font-size: clamp(1.75rem, 8vw, 2.5rem);
  font-weight: 700;
  line-height: 1.15;
  color: #e2b865;
}

.end__intro {
  font-family: 'Nunito', system-ui, sans-serif;
  margin: 0.5rem 0 0;
  font-size: clamp(1rem, 4vw, 1.125rem);
  color: #e8dfc8;
}

/* CARD */
.end__card {
  position: relative;
  width: min(100%, 32rem);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 2rem 1.5rem 2rem;
  border: 0.125rem solid #f0dcb0;
  border-radius: 1.5rem;
  background: #faf6fb;
  color: #3b2a47;
  text-align: center;
}

.end__card p {
  margin: 0;
}

/* CORNERS: one rounded box per corner, only its corner is shown */
.end__card::before,
.end__card::after,
.end__card .end__next::before,
.end__card .end__next::after {
  content: "";
  position: absolute;
  width: 3.5rem;
  aspect-ratio: 1;
  border: 0.1875rem solid #c9a45a;
  border-radius: 1rem;
  /* the thin bracket: a gap in the card's colour, then a thin gold line */
  box-shadow: inset 0 0 0 0.25rem #faf6fb, inset 0 0 0 0.375rem #e8c97e;
  background-origin: border-box;
  pointer-events: none;
}

.end__card::before {
  top: 0.5rem;
  left: 0.5rem;
  clip-path: inset(0 50% 50% 0);
  background: radial-gradient(circle at 1rem 1rem, #e8c97e 0.15625rem, transparent 0.1875rem);
}

.end__card::after {
  top: 0.5rem;
  right: 0.5rem;
  clip-path: inset(0 0 50% 50%);
  background: radial-gradient(circle at calc(100% - 1rem) 1rem, #e8c97e 0.15625rem, transparent 0.1875rem);
}

.end__card .end__next::before {
  bottom: 0.5rem;
  left: 0.5rem;
  clip-path: inset(50% 50% 0 0);
  background: radial-gradient(circle at 1rem calc(100% - 1rem), #e8c97e 0.15625rem, transparent 0.1875rem);
}

.end__card .end__next::after {
  bottom: 0.5rem;
  right: 0.5rem;
  clip-path: inset(50% 0 0 50%);
  background: radial-gradient(circle at calc(100% - 1rem) calc(100% - 1rem), #e8c97e 0.15625rem, transparent 0.1875rem);
}

/* TEXT */
.end__label {
  font-family: 'Nunito', system-ui, sans-serif;
  color: #7a6a84;
}

.end__score {
  font-size: clamp(1.5rem, 7vw, 2rem);
  font-weight: 700;
  color: #4a3a63;
}

.end__badge-text {
  font-family: 'Nunito', system-ui, sans-serif;
  color: #3b2a47;
}

/* MEDAL */
.medal {
  width: clamp(5.5rem, 28vw, 7rem);
  aspect-ratio: 1;
  margin: 0.75rem 0;
  object-fit: contain;
}

/* NEXT */
.end__card .end__next {
  font-family: 'Nunito', system-ui, sans-serif;
  max-width: 100%;
  margin-top: 0.75rem;
  padding: 0.875rem 1rem;
  border: 0.0625rem solid #dccfe0;
  border-radius: 0.875rem;
  background: #f3edf6;
  font-size: 0.9375rem;
  color: #3b2a47;
}
</style>
