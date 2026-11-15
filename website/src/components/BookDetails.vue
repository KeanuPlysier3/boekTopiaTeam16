<script setup>
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import allRiddles from '../data/books.json';

const route = useRoute();
const bookId = computed(() => Number(route.params.bookId));
const saved = computed(() => route.query.saved === '1'); // query values are always strings
const riddle = computed(() => allRiddles.find((r) => r.id === bookId.value));

// same coloured "book" as in BookCard, until there are real covers
const spineColors = ['#8c3b2f', '#2f5d62', '#a7772b', '#4a4e7a', '#5f7a3a'];
const spineColor = computed(() => spineColors[bookId.value % spineColors.length]);
</script>

<template>
  <main>
    <RouterLink class="back" :to="{ name: 'Results', query: { ...route.query, saved: undefined } }">
      <span aria-hidden="true">‹</span> Jouw boeken
    </RouterLink>

    <p v-if="!riddle" class="empty">Dit boek konden we niet vinden.</p>

    <template v-else>
      <header class="hero">
        <img v-if="riddle.silhouette" class="hero__cover" :src="riddle.silhouette" alt="" />
        <span v-else class="hero__cover hero__cover--empty" :style="{ background: spineColor }" aria-hidden="true">
          {{ riddle.book.charAt(0) }}
        </span>

        <div class="hero__info">
          <h1>{{ riddle.book }}</h1>
          <p v-if="riddle.publisher" class="hero__meta">{{ riddle.author }} - {{ riddle.publisher }}</p>
          <p v-else class="hero__meta">{{ riddle.author }}</p>
          <p class="hero__character">met {{ riddle.character }}</p>

          <span class="badge" :class="saved ? 'badge--saved' : 'badge--unsaved'">
            <span class="badge__icon" aria-hidden="true">{{ saved ? '✓' : '✕' }}</span>
            {{ saved ? 'Gered' : 'Nog te redden' }}
          </span>
        </div>
      </header>

      <section class="card">
        <h2 class="card__label">De vraag</h2>
        <p class="card__title">Wie ben ik?</p>
        <ul class="clues">
          <li v-for="clue in riddle.clues" :key="clue">{{ clue }}</li>
        </ul>

        <p class="answer" :class="saved ? 'answer--saved' : 'answer--unsaved'">
          <span class="answer__icon" aria-hidden="true">{{ saved ? '✓' : '✕' }}</span>
          <span v-if="saved">Jouw antwoord: {{ riddle.answer }} - juist!</span>
          <span v-else>Jouw antwoord was niet juist. Het goede antwoord: {{ riddle.answer }}</span>
        </p>
      </section>

      <section class="card card--outline">
        <h2 class="card__title">Vind dit boek op Boektopia</h2>
        <div class="map" aria-hidden="true">Kaart komt later</div>
      </section>
    </template>
  </main>
</template>

<style scoped>
main {
  width: min(100%, 40rem);
  margin: 0 auto;
  padding: clamp(1.5rem, 5vw, 2.5rem) clamp(1rem, 5vw, 2rem) clamp(3rem, 8vw, 4rem);
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.back {
  align-self: flex-start;
  min-height: 2.75rem; /* big touch target */
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  color: #ccc;
  font-size: 1.125rem;
  font-weight: bold;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
}

.back:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.125rem;
}

@media (hover: hover) {
  .back:hover {
    color: #f5d33f;
  }
}

.empty {
  margin: 3rem 0;
  text-align: center;
  font-style: italic;
  color: #999;
}

/* HERO: cover next to the title */
.hero {
  display: flex;
  gap: 1.25rem;
  align-items: flex-start;
}

.hero__cover {
  width: clamp(6rem, 28vw, 8rem);
  aspect-ratio: 2 / 3;
  flex-shrink: 0;
  border-radius: 0.375rem 0.75rem 0.75rem 0.375rem;
  object-fit: cover;
}

.hero__cover--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 3rem;
}

.hero__info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.hero__info h1 {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(1.625rem, 7vw, 2.25rem);
  line-height: 1.15;
  color: #f5d33f; /* the yellow of the game */
  overflow-wrap: anywhere; /* long titles never push the layout wider */
}

.hero__meta {
  margin: 0;
  color: #ccc;
  font-size: 1.0625rem;
}

.hero__character {
  margin: 0;
  color: #999;
  font-style: italic;
}

.badge {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.25rem;
  padding: 0.4rem 1rem 0.4rem 0.5rem;
  border-radius: 999px;
  font-weight: bold;
}

.badge__icon,
.answer__icon {
  width: 1.5rem;
  aspect-ratio: 1;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.375rem;
  color: #14161c;
  font-size: 0.875rem;
  line-height: 1;
}

/* green = saved, red = not saved yet */
.badge--saved,
.answer--saved {
  background: #1f3a2a;
  color: #8fd3a0;
}

.badge--unsaved,
.answer--unsaved {
  background: #43231f;
  color: #f0a39b;
}

.badge--saved .badge__icon,
.answer--saved .answer__icon {
  background: #5fae75;
}

.badge--unsaved .badge__icon,
.answer--unsaved .answer__icon {
  background: #d9665c;
}

/* CARDS */
.card {
  padding: clamp(1.125rem, 4vw, 1.5rem);
  border-radius: 1.25rem;
  background: #23262f;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.card--outline {
  background: transparent;
  border: 0.125rem solid #3a3e4a;
}

.card__label {
  margin: 0;
  font-size: 0.9375rem;
  font-weight: normal;
  color: #999;
}

.card__title {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 1.25rem;
  font-weight: bold;
  color: #fff;
}

.clues {
  margin: 0;
  padding: 0 0 1rem;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border-bottom: 0.125rem solid #3a3e4a;
  font-size: clamp(1.0625rem, 3.5vw, 1.25rem);
  line-height: 1.4;
  color: #eee;
}

.answer {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 0.625rem;
  font-weight: bold;
  line-height: 1.3;
}

.map {
  min-height: 8rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.75rem;
  background: #1c1f27;
  color: #777;
}
</style>
