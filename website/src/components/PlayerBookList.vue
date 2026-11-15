<script setup>
import { computed } from "vue";
import allRiddles from "../data/books.json";
import BookCard from "./BookCard.vue";

const props = defineProps({
  wizard: { type: Object, required: true },
  toSave: { type: Boolean, required: true },
  image: { type: String, default: null }, // player icon for the card badge
  single: { type: Boolean, default: false }, // true when one player is selected
});

const emit = defineEmits(["showSaved"]); // parent switches to the "Gered" tab

const findRiddles = (ids) =>
  ids.map((id) => allRiddles.find((riddle) => riddle.id === id)).filter(Boolean);

const savedBooks = computed(() => findRiddles(props.wizard.correct));
const notSavedBooks = computed(() => findRiddles(props.wizard.wrong));
</script>

<template>
  <div class="player-books">
    <template v-if="toSave">
      <ul v-if="notSavedBooks.length">
        <li v-for="riddle in notSavedBooks" :key="riddle.id">
          <BookCard :riddle="riddle" :booth="wizard.booth" :image="image" />
        </li>
      </ul>

      <template v-else-if="savedBooks.length && single"> 
        <div class="done">
          <span class="done__corner done__corner--tl" aria-hidden="true"></span>
          <span class="done__corner done__corner--tr" aria-hidden="true"></span>
          <span class="done__corner done__corner--br" aria-hidden="true"></span>
          <span class="done__corner done__corner--bl" aria-hidden="true"></span>
          <span class="done__icon" aria-hidden="true">✓</span>
          <p class="done__title">Speler {{ wizard.booth }} redde alle boeken!</p>
          <p class="done__text">
            Kijk bij "Gered" welke boeken Speler {{ wizard.booth }} terugbracht.
          </p>
        </div>
        <button class="more" @click="emit('showSaved')">
          Bekijk de geredde boeken <span class="more__chevron" aria-hidden="true"></span>
        </button>
      </template>
    </template>

    <template v-else>
      <ul v-if="savedBooks.length">
        <li v-for="riddle in savedBooks" :key="riddle.id">
          <BookCard :riddle="riddle" :booth="wizard.booth" :image="image" saved />
        </li>
      </ul>
      <p v-else-if="notSavedBooks.length" class="empty">
        Deze tovenaar heeft nog geen boeken gered.
      </p>
    </template>

    <p v-if="!savedBooks.length && !notSavedBooks.length" class="empty">
      Deze tovenaar heeft nog geen boeken ontmoet.
    </p>
  </div>
</template>

<style scoped>
.player-books {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

h3 {
  margin: 0 0 0.25rem;
  padding-bottom: 0.375rem;
  border-bottom: 0.0625rem solid #dccfe0;
  font-size: 1.125rem;
  font-weight: 600;
  color: #3b2a47;
  text-align: left;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

ul {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.empty {
  font-family: 'Nunito', system-ui, sans-serif;
  margin: 0;
  font-style: italic;
  color: #7a6a84;
}

/* DONE */
.done {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 2rem 2.5rem;
  border: 0.125rem solid #f0dcb0;
  border-radius: 1.5rem;
  background: #faf6fb;
  text-align: center;
}

/* CORNERS */
.done__corner {
  position: absolute;
  top: 0.375rem;
  left: 0.375rem;
  width: 1.75rem;
  aspect-ratio: 1;
  border-top: 0.1875rem solid #c9a45a;
  border-left: 0.1875rem solid #c9a45a;
  border-top-left-radius: 1rem;
}

.done__corner::before {
  content: "";
  position: absolute;
  top: 0.375rem;
  left: 0.375rem;
  width: 0.875rem;
  aspect-ratio: 1;
  border-top: 0.125rem solid #e8c97e;
  border-left: 0.125rem solid #e8c97e;
  border-top-left-radius: 0.5rem;
}

.done__corner::after {
  content: "";
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  width: 0.3125rem;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #e8c97e;
}

.done__corner--tr {
  left: auto;
  right: 0.375rem;
  transform: rotate(90deg);
}

.done__corner--br {
  top: auto;
  left: auto;
  right: 0.375rem;
  bottom: 0.375rem;
  transform: rotate(180deg);
}

.done__corner--bl {
  top: auto;
  bottom: 0.375rem;
  transform: rotate(270deg);
}

.done__icon {
  width: 3rem;
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #7dbf78;
  box-shadow: 0 0.25rem 0.75rem rgb(95 174 117 / 35%);
  color: #fff;
  font-size: 1.5rem;
}

.done__title {
  margin: 0.5rem 0 0;
  font-size: 1.375rem;
  font-weight: 600;
  color: #3b2a47;
}

.done__text {
  font-family: 'Nunito', system-ui, sans-serif;
  margin: 0;
  color: #7a6a84;
}

/* MORE */
.more {
  min-height: 3.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  border: 0.0625rem solid #dccfe0;
  border-radius: 999px;
  background: #fff;
  color: #3b2a47;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 0.125rem 0.5rem rgb(59 42 71 / 8%);
}

.more:focus-visible {
  outline: 0.1875rem solid #86608a;
  outline-offset: 0.125rem;
}

.more__chevron {
  width: 0.5rem;
  aspect-ratio: 1;
  border-top: 0.1875rem solid #3b2a47;
  border-right: 0.1875rem solid #3b2a47;
  transform: rotate(45deg);
}
</style>
