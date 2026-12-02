<script setup>
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import allRiddles from '../data/books.json';
import { players } from '../data/players.js';

const route = { ...useRoute() }; // a copy: the book stays visible while this page fades out
const base = import.meta.env.BASE_URL; // templates can't read import.meta
const bookId = computed(() => Number(route.params.bookId));
const saved = computed(() => route.query.saved === '1');
const player = computed(() => {
  const booth = Number(route.query.player);
  return booth >= 1 && booth <= players.length ? booth : null; // only a real booth number
});
const riddle = computed(() => allRiddles.find((r) => r.id === bookId.value));

const spineColors = ['#8c3b2f', '#2f5d62', '#a7772b', '#4a4e7a', '#5f7a3a'];
const spineColor = computed(() => spineColors[bookId.value % spineColors.length]);
</script>

<template>
  <div class="page">
    <RouterLink class="back" :to="{ name: 'results', query: { ...route.query, saved: undefined, player: undefined } }">
      <span aria-hidden="true">‹</span> Jouw boeken
    </RouterLink>

    <p v-if="!riddle" class="empty">Dit boek konden we niet vinden.</p>

    <template v-else>
      <header class="hero">
        <img v-if="riddle.image" class="hero__cover"  :src="base + riddle.image" alt="" />
        <span v-else class="hero__cover hero__cover--empty" :style="{ background: spineColor }" aria-hidden="true">
          {{ riddle.book.charAt(0) }}
        </span>

        <div class="hero__info">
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
        </div>
      </header>

      <section class="card">
        <span class="card__corner card__corner--tl" aria-hidden="true"></span>
        <span class="card__corner card__corner--tr" aria-hidden="true"></span>
        <span class="card__corner card__corner--br" aria-hidden="true"></span>
        <span class="card__corner card__corner--bl" aria-hidden="true"></span>
        <h2 class="card__label">De vraag</h2>
        <p class="card__title">Wie ben ik?</p>


         <p class="clue">{{riddle.clues[0] }}</p>

        <p class="answer" :class="saved ? 'answer--saved' : 'answer--unsaved'">
          <span class="answer__icon" aria-hidden="true">{{ saved ? '✓' : '✕' }}</span>
          <span class="answer__text">
            <span class="answer__status">{{ saved ? 'Juist!' : 'Niet juist' }}</span>
            <span class="answer__label">{{ saved ? 'Jouw antwoord:' : 'Het goede antwoord is:' }}</span>
            <strong class="answer__value">{{ riddle.answer }}</strong>
          </span>
        </p>
      </section>

      <section class="card card--outline price">
        <h2 class="card__label">Boektopia Prijs</h2>
        <p class="price__value">{{ "€" + riddle.price }}</p>
      </section>

      <section class="card card--outline">
        <h2 class="card__label">Waar te vinden</h2>
        <ul class="locations">
          <li v-for="place in riddle.location" :key="place.label" class="location">
            <svg class="location__pin" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <span class="location__text">
              <span class="location__hall">Hal {{ place.hall }} · {{ place.area }}</span>
              <strong class="location__label">{{ place.label }}</strong>
            </span>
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
  margin: 0 auto;
  padding: 1.25rem 1.25rem 3rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  background: #faf5fa;
  color: #3b2a47;
}

/* BACK */
.back {
  align-self: flex-start;
  min-height: 2.75rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: #3b2a47;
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
  gap: 1rem;
  align-items: flex-start;
}

.hero__cover {
  width: clamp(5rem, 22vw, 7.5rem);
  aspect-ratio: 5 / 7;
  flex-shrink: 0;
  border-left: 0.5rem solid rgb(0 0 0 / 25%);
  border-radius: 0.75rem;
  object-fit: cover;
}

.hero__cover--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgb(255 255 255 / 40%);
  font-size: 3rem;
}

.hero__info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
}

.hero__info h1 {
  margin: 0;
  font-size: clamp(1.625rem, 7vw, 2rem);
  font-weight: 700;
  line-height: 1.15;
  color: #4a3a63;
  overflow-wrap: anywhere;
}

.hero__meta {
  font-family: 'Nunito', system-ui, sans-serif;
  margin: 0;
  color: #7a6a84;
}

.hero__character {
  font-family: 'Nunito', system-ui, sans-serif;
  margin: 0;
  font-size: 0.875rem;
  font-style: italic;
  color: #9a8aa4;
}

/* BADGES */
.hero__badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem;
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

.badge .badge__icon {
  width: 1.125rem;
  font-size: 0.625rem;
}

.badge__icon,
.answer__icon {
  width: 1.5rem;
  aspect-ratio: 1;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #fff;
  font-size: 0.6125rem;
  line-height: 1;
}

.badge--saved,
.answer--saved {
  background: #e1eedd;
  color: #3f7a4f;
}

.badge--unsaved,
.answer--unsaved {
  background: #f6dedd;
  color: #8a2f2a;
}

.badge--saved .badge__icon,
.answer--saved .answer__icon {
  background: #5fae75;
}

.badge--unsaved .badge__icon,
.answer--unsaved .answer__icon {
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

/* QUESTION CARD */
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.5rem 1.75rem;
  border: 0.125rem solid #f0dcb0;
  border-radius: 1.25rem;
  background: #faf6fb;
}

.card__label {
  margin: 0;
  font-family: 'Cinzel Decorative', Georgia, serif;
  font-size: 1rem;
  font-weight: 700;
  color: #86608a;
}

.card__title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #3b2a47;
}

.clue {
  margin: 0;
  font-family: 'Nunito', system-ui, sans-serif;
  font-size: clamp(1.0625rem, 3.5vw, 1.25rem);
  line-height: 1.4;
}

.clues {
  font-family: 'Nunito', system-ui, sans-serif;
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: clamp(1.0625rem, 3.5vw, 1.25rem);
  line-height: 1.4;
}

/* ANSWER */
.answer {
  margin: 0.5rem 0 0;
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 1rem 1.125rem;
  border: 0.125rem solid transparent;
  border-radius: 1rem;
  font-weight: 700;
  line-height: 1.3;
}

.answer--saved {
  border-color: #b9d9b3;
}

.answer--unsaved {
  border-color: #eab8b3;
}

.answer .answer__icon {
  width: 2rem;
  font-size: 1rem;
}

.answer__text {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.answer__status {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.answer__value {
  font-family: 'Nunito', system-ui, sans-serif;
  font-size: 1.5rem;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.answer__label {
  font-family: 'Nunito', system-ui, sans-serif;
  font-size: 0.8125rem;
  font-weight: 600;
  opacity: 0.8;
}

/* CORNERS */
.card__corner {
  position: absolute;
  top: 0.375rem;
  left: 0.375rem;
  width: 1.5rem;
  aspect-ratio: 1;
  border-top: 0.1875rem solid #c9a45a;
  border-left: 0.1875rem solid #c9a45a;
  border-top-left-radius: 0.875rem;
}

.card__corner::before {
  content: "";
  position: absolute;
  top: 0.3125rem;
  left: 0.3125rem;
  width: 0.75rem;
  aspect-ratio: 1;
  border-top: 0.125rem solid #e8c97e;
  border-left: 0.125rem solid #e8c97e;
  border-top-left-radius: 0.5rem;
}

.card__corner::after {
  content: "";
  position: absolute;
  top: 0.625rem;
  left: 0.625rem;
  width: 0.25rem;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #e8c97e;
}

.card__corner--tr {
  left: auto;
  right: 0.375rem;
  transform: rotate(90deg);
}

.card__corner--br {
  top: auto;
  left: auto;
  right: 0.375rem;
  bottom: 0.375rem;
  transform: rotate(180deg);
}

.card__corner--bl {
  top: auto;
  bottom: 0.375rem;
  transform: rotate(270deg);
}

/* MAP CARD */
.card--outline {
  padding: 1.25rem;
  border: 0.0625rem solid #e4d8e8;
  border-radius: 1.5rem;
  background: #fff;
  box-shadow: 0 0.125rem 0.5rem rgb(59 42 71 / 8%);
}

.map {
  min-height: 9rem;
  border-radius: 1rem;
  background: #f1e6cc;
}

/* PRICE */
.price {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.price__value {
  margin: 0;
  font-family: 'Nunito', system-ui, sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: #4a3a63;
}

/* LOCATIONS */
.locations {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.location {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 0.75rem 1rem;
  border: 0.125rem solid #f0dcb0;
  border-radius: 1rem;
  background: #faf6fb;
}

.location__pin {
  width: 2.5rem;
  aspect-ratio: 1;
  flex-shrink: 0;
  padding: 0.5rem;
  box-sizing: border-box;
  border-radius: 50%;
  background: #86608a;
  fill: none;
  stroke: #fff;
  stroke-width: 2;
  stroke-linejoin: round;
}

.location__hall {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #86608a;
}

.location__text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.location__label {
  font-family: 'Nunito', system-ui, sans-serif;
  font-size: 1.0625rem;
  line-height: 1.2;
  overflow-wrap: anywhere;
}
</style>
