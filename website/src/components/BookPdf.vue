<script setup>
import { computed } from "vue";
import { findBooks } from "../../scripts/findBooks.js";
import { players as images } from "../data/players.js";

const props = defineProps({
  wizards: { type: Array, required: true }, // from Results: { booth, correct, wrong }
});

const base = import.meta.env.BASE_URL; // templates can't read import.meta

//DATE
const today = new Date().toLocaleDateString("nl-BE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
}); // zaterdag 6 december 2026

//PLAYERS
const players = computed(() =>
  props.wizards.map((wizard) => ({
    booth: wizard.booth,
    image: images[wizard.booth - 1].src,
    saved: findBooks(wizard.correct),
    toSave: findBooks(wizard.wrong),
  }))
);

//TOTALS
const savedCount = computed(() => players.value.reduce((sum, player) => sum + player.saved.length, 0));
const toSaveCount = computed(() => players.value.reduce((sum, player) => sum + player.toSave.length, 0));

//STANDS
const place = (book) => book.location?.[0]; // the first stand of a book

const stands = computed(() => {
  const count = {};
  players.value.forEach((player) => {
    [...player.toSave, ...player.saved].forEach((book) => {
      if (!place(book)) return;
      const name = `Stand ${place(book).label}, Hal ${place(book).hall}`;
      count[name] = (count[name] ?? 0) + 1;
    });
  });
  return Object.entries(count).sort((a, b) => b[1] - a[1]); // most books first
});
</script>

<template>
  <article class="pdf">
    <header class="pdf__header">
      <p class="pdf__brand">Boektopia's Boekverslinder</p>
      <h2 class="pdf__title">Jouw boeken</h2>
      <p class="pdf__intro">
        Jullie speelden Wizards vs. the Dragon op {{ today }}. {{ savedCount }}
        {{ savedCount === 1 ? "boek" : "boeken" }} gered, {{ toSaveCount }} nog te redden. Alle
        {{ savedCount + toSaveCount }} vind je op Boektopia: de stand staat rechts naast elk boek.
      </p>
    </header>

    <section v-for="player in players" :key="player.booth" class="player">
      <header class="player__header">
        <img class="player__icon" :class="`player__icon--${player.booth}`" :src="player.image" alt="" />
        <h3 class="player__name">Speler {{ player.booth }}</h3>
        <p class="player__count">{{ player.toSave.length }} nog te redden, {{ player.saved.length }} gered</p>
      </header>

      <h4 class="group group--todo">
        <span class="group__icon" aria-hidden="true">✕</span>
        Nog te redden ({{ player.toSave.length }})
      </h4>
      <ul v-if="player.toSave.length" class="books">
        <li v-for="book in player.toSave" :key="book.id" class="book">
          <img v-if="book.image" class="book__cover" :src="base + book.image" alt="" />
          <span v-else class="book__cover book__cover--empty" aria-hidden="true"></span>
          <span class="book__info">
            <strong class="book__title">{{ book.book }}</strong>
            <span class="book__author">{{ book.author }}<template v-if="book.publisher"> - {{ book.publisher }}</template></span>
          </span>
          <span v-if="place(book)" class="book__place">
            <strong class="book__stand">Stand {{ place(book).label }}</strong>
            <span class="book__hall">Hal {{ place(book).hall }}</span>
          </span>
        </li>
      </ul>
      <p v-else class="empty">Alles gered! Deze speler heeft niets meer te redden.</p>

      <h4 class="group group--done">
        <span class="group__icon" aria-hidden="true">✓</span>
        Gered ({{ player.saved.length }})
      </h4>
      <ul v-if="player.saved.length" class="books">
        <li v-for="book in player.saved" :key="book.id" class="book">
          <img v-if="book.image" class="book__cover" :src="base + book.image" alt="" />
          <span v-else class="book__cover book__cover--empty" aria-hidden="true"></span>
          <span class="book__info">
            <strong class="book__title">{{ book.book }}</strong>
            <span class="book__author">{{ book.author }}<template v-if="book.publisher"> - {{ book.publisher }}</template></span>
          </span>
          <span v-if="place(book)" class="book__place">
            <strong class="book__stand">Stand {{ place(book).label }}</strong>
            <span class="book__hall">Hal {{ place(book).hall }}</span>
          </span>
        </li>
      </ul>
      <p v-else class="empty">Deze speler heeft nog geen boeken gered.</p>
    </section>

    <section v-if="stands.length" class="summary">
      <h3 class="summary__title">Samenvatting: Hier vind je ze op Boektopia</h3>
      <ul class="summary__list">
        <li v-for="[name, amount] in stands" :key="name" class="summary__row">
          <strong>{{ name }}</strong>
          <span>{{ amount }} {{ amount === 1 ? "boek" : "boeken" }}</span>
        </li>
      </ul>
      <p class="summary__tip">Tip: <em>vraag aan de stand naar je boek.</em></p>
    </section>

    <footer class="pdf__footer">Wizards vs. the Dragon op Boektopia</footer>
  </article>
</template>

<style scoped>
/* PDF */
.pdf {
  display: none;
}

@media print {
  @page {
    size: A4;
    margin: 1.25cm 0;
  }

  .pdf {
    display: block;
    padding: 0 1.5cm;
    background: #fff;
    color: #2b1a38;
    font-family: "Lora", Georgia, serif;
    font-size: 0.75rem;
    line-height: 1.4;
  }
}

/* HEADER */
.pdf__header {
  margin-bottom: 1.5rem;
}

.pdf__brand {
  margin: 0;
  color: #86608a;
}

.pdf__title {
  margin: 0.125rem 0 0.375rem;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.1;
  text-transform: uppercase;
}

.pdf__intro {
  max-width: 34rem;
  margin: 0;
}

/* PLAYER */
.player {
  margin-bottom: 1.5rem;
}

.player__header {
  margin-bottom: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.625rem;
  break-after: avoid;
}

.player__icon {
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 50%;
  object-fit: cover;
  background: #bf5a5e;
  print-color-adjust: exact;
}

.player__icon--2 {
  background: #ddb865;
}

.player__icon--3 {
  background: #93709f;
}

.player__icon--4 {
  background: #4f7ea8;
}

.player__name {
  margin: 0;
  font-size: 1.25rem;
}

.player__count {
  margin: 0 0 0 auto;
  color: #86608a;
}

/* GROUP */
.group {
  margin: 0.875rem 0 0.375rem;
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  break-after: avoid;
}

.group__icon {
  width: 1rem;
  height: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #7a1e2c;
  color: #fff;
  font-size: 0.5625rem;
  print-color-adjust: exact;
}

.group--done .group__icon {
  background: #2f7a4e;
}

/* BOOKS */
.books {
  margin: 0;
  padding: 0;
  list-style: none;
}

.book {
  padding: 0.375rem 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  break-inside: avoid;
}

.book + .book {
  border-top: 0.0625rem solid #ece4ef;
}

.book__cover {
  width: 1.75rem;
  height: 2.5rem;
  flex-shrink: 0;
  border-radius: 0.125rem;
  object-fit: cover;
}

.book__cover--empty {
  background: #8c3b2f;
  print-color-adjust: exact;
}

.book__info {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.book__title {
  font-size: 0.875rem;
}

.book__author,
.book__hall {
  color: #86608a;
}

.book__place {
  margin-left: auto;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.book__stand {
  font-size: 0.8125rem;
}

.empty {
  margin: 0.25rem 0;
}

/* SUMMARY */
.summary {
  margin-top: 1.5rem;
  padding: 1rem 1.25rem;
  border-radius: 0.75rem;
  background: #4a2d5c;
  color: #fff8e0;
  break-inside: avoid;
  print-color-adjust: exact;
}

.summary__title {
  margin: 0 0 0.75rem;
  font-size: 1rem;
}

.summary__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.summary__row {
  padding: 0.25rem 0;
  display: flex;
  justify-content: space-between;
}

.summary__tip {
  margin: 0.625rem 0 0;
  color: #e2c9a0;
}

/* FOOTER */
.pdf__footer {
  margin-top: 1.5rem;
  color: #86608a;
}
</style>
