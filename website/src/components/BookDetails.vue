<script setup>
//IMPORTS
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import allRiddles from '../data/books.json';
import { players } from '../data/players.js';

//GLOBALS
const route = { ...useRoute() };
const base = import.meta.env.BASE_URL; // templates can't read import.meta
const spineColors = ['#8c3b2f', '#2f5d62', '#a7772b', '#4a4e7a', '#5f7a3a'];

//COMPUTED AND WATCHERS
const bookId = computed(() => Number(route.params.bookId));

const saved = computed(() => route.query.saved === '1');

const player = computed(() => {
  const booth = Number(route.query.player);
  return booth >= 1 && booth <= players.length ? booth : null;
});

const riddle = computed(() => allRiddles.find((r) => r.id === bookId.value));

const spineColor = computed(() => spineColors[bookId.value % spineColors.length]);
</script>

<template>
  <div class="page">
    <RouterLink class="back" :to="{ name: 'results', query: { ...route.query, saved: undefined, player: undefined } }">
      <span aria-hidden="true">‹</span> Boeken
    </RouterLink>

    <p v-if="!riddle" class="empty">Dit boek konden we niet vinden.</p>

    <template v-else>
      <header class="hero">
        <img v-if="riddle.image" class="hero__cover"  :src="base + riddle.image" alt="" />
        <span v-else class="hero__cover hero__cover--empty" :style="{ background: spineColor }" aria-hidden="true">
          {{ riddle.book.charAt(0) }}
        </span>

        <h1>{{ riddle.book }}</h1>
        <p v-if="riddle.publisher" class="hero__meta">{{ riddle.author }} - {{ riddle.publisher }}</p>
        <p v-else class="hero__meta">{{ riddle.author }}</p>

        <div class="hero__badges">
          <span class="badge" :class="saved ? 'badge--saved' : 'badge--unsaved'">
            <span class="badge__icon" aria-hidden="true">{{ saved ? '✓' : '✕' }}</span>
            {{ saved ? 'Gered' : 'Nog te redden' }}
          </span>

          <span v-if="player" class="player" :class="`player--${player}`">
            <img class="player__image" :src="players[player - 1].src" alt="" />
            Speler {{ player }}
          </span>
        </div>
      </header>

      <section class="card">
        <h2 class="card__label">De vraag</h2>
        <p class="clue">{{riddle.clues[0] }}</p>
      </section>

      <section class="card">
        <h2 class="card__label">HET ANTWOORD</h2>
        <p class="answer" :class="saved ? 'answer--saved' : 'answer--unsaved'">
          <span class="answer__status">{{ saved ? 'Juist!' : 'Niet juist' }}</span>
          <strong class="answer__value">{{ riddle.answer }}</strong>
        </p>
      </section>

      <section class="card">
        <h2 class="card__label">Boektopia Prijs</h2>
        <p class="price__value">{{ "€" + riddle.price }}</p>
      </section>

      <section class="card card--location">
        <img class="card__ornament" :src="base + 'images/decor/cardOrnament.svg'" alt="" />
        <h2 class="card__heading">Vind dit boek op Boektopia</h2>
        <ul class="locations">
          <li v-for="place in riddle.location" :key="place.label" class="location">
            <strong class="location__label">{{ place.label }}</strong>
            <span class="location__hall">Hal {{ place.hall }} · {{ place.area }}</span>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>

<style scoped>
/* PAGE */
.page {
  width: min(100%, 40rem);
  min-height: 100svh;
  min-height: 100dvh;
  margin: 0 auto;
  padding: 1.25rem 1.25rem 4rem;
  display: flex;
  flex-direction: column;
  gap: 4.5rem;
  background:
    radial-gradient(circle at 85% 95%, rgb(200 170 225 / 55%), transparent 55%),
    #f7ecf6;
  color: #3b2a47;
  text-align: center;
}

/* BACK */
.back {
  align-self: flex-start;
  min-height: 2.75rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: #7a4f80;
  font-size: 1.125rem;
  font-weight: 700;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
}

.back:focus-visible {
  outline: 0.1875rem solid #86608a;
  outline-offset: 0.125rem;
}

.empty {
  font-family: 'Nunito', system-ui, sans-serif;
  margin: 3rem 0;
  text-align: center;
  font-style: italic;
  color: #7a6a84;
}

/* HERO */
.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.hero__cover {
  width: clamp(8rem, 38vw, 11rem);
  aspect-ratio: 5 / 7;
  margin-bottom: 0.75rem;
  border-radius: 0.375rem;
  box-shadow: 0 0.375rem 1rem rgb(59 42 71 / 30%);
  object-fit: cover;
}

.hero__cover--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgb(255 255 255 / 40%);
  font-size: 3rem;
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.75rem, 8vw, 2.25rem);
  font-weight: 700;
  line-height: 1.15;
  color: #3b2a47;
  overflow-wrap: anywhere;
}

.hero__meta {
  margin: 0;
  font-size: 1.125rem;
  color: #7a6a84;
}

/* BADGES */
.hero__badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  margin-top: 0.25rem;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.125rem 0.5rem 0.125rem 0.25rem;
  border-radius: 999px;
  font-size: 0.8125rem;
  font-weight: 600;
}

.badge__icon {
  width: 1.125rem;
  aspect-ratio: 1;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #fff;
  font-size: 0.625rem;
  line-height: 1;
}

.badge--saved {
  background: #e1eedd;
  color: #3f7a4f;
}

.badge--unsaved {
  background: #f6dedd;
  color: #8a2f2a;
}

.badge--saved .badge__icon {
  background: #5fae75;
}

.badge--unsaved .badge__icon {
  background: #d9665c;
}

/* PLAYER BADGE */
.player {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.125rem 0.5rem 0.125rem 0.25rem;
  border-radius: 999px;
  font-size: 0.8125rem;
  font-weight: 600;
}

.player__image {
  width: 1.125rem;
  aspect-ratio: 1;
  object-fit: contain;
}

.player--1 { background: #f3e6cf; color: #6b4a14; }
.player--2 { background: #e6defa; color: #3d2c6e; }
.player--3 { background: #f6dedd; color: #7a2323; }
.player--4 { background: #dbe8f5; color: #1f4468; }

/* SECTIONS */
.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.card__label {
  margin: 0;
  font-family: 'Cinzel Decorative', Georgia, serif;
  font-size: 1.25rem;
  font-weight: 700;
  color: #86608a;
}

.card__title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: #7a6a84;
}

.clue {
  margin: 0;
  font-size: clamp(1.25rem, 5.4vw, 1.625rem);
  line-height: 1.4;
  quotes: "“" "”";
}

.clue::before {
  content: open-quote;
}

.clue::after {
  content: close-quote;
}

/* ANSWER */
.answer {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.answer__status {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.answer--saved .answer__status {
  color: #3f7a4f;
}

.answer--unsaved .answer__status {
  color: #8a2f2a;
}

.answer__value {
  font-size: clamp(1.25rem, 5.4vw, 1.625rem);
  font-weight: 400;
  line-height: 1.4;
  color: inherit;
  overflow-wrap: anywhere;
}

/* PRICE */
.price__value {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #3b2a47;
}

/* LOCATIONS */
.card--location {
  gap: 0.5rem;
}

.card__ornament {
  width: 9rem;
  height: auto;
}

.card__heading {
  margin: 0;
  font-size: 1.375rem;
  font-weight: 700;
  color: #86608a;
}

.locations {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.location {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.location__label {
  font-size: 1.125rem;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.location__hall {
  font-size: 1.0625rem;
  color: #7a6a84;
}
</style>
