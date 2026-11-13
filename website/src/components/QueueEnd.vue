<script setup>
import { computed } from 'vue';

const props = defineProps({
  state: {
    type: Object,
    required: true, 
  },
});


const badges = {
  0: { name: 'nieuwelingenbadge', color: '#8a8f9c' },
  1: { name: 'beginnersbadge', color: '#b87333' },
  2: { name: 'leerlingenbadge', color: '#c0c6d0' },
  3: { name: 'meesterbadge', color: '#f5d33f' },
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

  
      <div class="medal" :style="{ '--medal': badge.color }" aria-hidden="true">
        <span class="medal__score">{{ state.score }}</span>
      </div>

      <p class="end__next">Is het jullie beurt? Ga naar een vrij podium en druk op de rode knop.</p>
    </div>
  </section>
</template>

<style scoped>

.end {
  width: min(100%, 32rem);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: clamp(1.25rem, 5vw, 2rem);
  padding: clamp(1.5rem, 6vw, 3rem) clamp(1rem, 4vw, 2rem);
}

.end__eyebrow {
  margin: 0 0 0.25rem;
  font-size: 0.875rem;
  color: #999;
}

.end__title {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(1.75rem, 8vw, 2.5rem);
  line-height: 1.15;
  color: #f5d33f;
}

.end__intro {
  margin: 0.5rem 0 0;
  font-size: clamp(1rem, 4vw, 1.125rem);
  color: #ccc;
}

.end__card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: clamp(1.5rem, 6vw, 2.5rem) clamp(1rem, 5vw, 2rem);
  border: 0.125rem solid #3a3e4a;
  border-radius: 1.5rem;
  background: #1c1f27;
  text-align: center;
}

.end__card p {
  margin: 0;
}

.end__label {
  color: #999;
}

.end__score {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(1.75rem, 8vw, 2.25rem);
  font-weight: bold;
  color: #fff;
}

.end__badge-text {
  color: #ccc;
}

/* MEDAL: a round badge in the badge's colour, with a ribbon */
.medal {
  position: relative;
  display: grid;
  place-items: center;
  width: clamp(6rem, 30vw, 8rem);
  aspect-ratio: 1;
  margin: 1rem 0 1.5rem;
  border-radius: 50%;
  background: var(--medal);
  box-shadow:
    inset 0 0 0 0.5rem rgba(255, 255, 255, 0.25),
    0 0.75rem 1.5rem rgba(0, 0, 0, 0.5);
}

/* the ribbon: two strips under the medal */
.medal::before,
.medal::after {
  content: '';
  position: absolute;
  bottom: -1.25rem;
  width: 1.25rem;
  height: 2.5rem;
  background: #8c3b2f;
  z-index: -1;
}

.medal::before { left: 30%; rotate: 15deg; }
.medal::after { right: 30%; rotate: -15deg; }

.medal__score {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(2.5rem, 12vw, 3.5rem);
  font-weight: bold;
  color: #14161c;
}

.end__next {
  max-width: 26ch;
  font-size: clamp(1rem, 4vw, 1.125rem);
  color: #fff;
}

/* TABLET AND PC: centred on the screen */
@media (min-width: 48em) {
  .end {
    min-height: 100svh;
    justify-content: center;
  }
}
</style>
