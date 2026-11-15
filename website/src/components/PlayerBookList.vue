<script setup>
import { computed } from "vue";
import allRiddles from "../data/books.json";
import BookCard from "./BookCard.vue";

const props = defineProps({
  wizard: { type: Object, required: true },
  toSave: { type: Boolean, required: true },
});

const findRiddles = (ids) =>
  ids.map((id) => allRiddles.find((riddle) => riddle.id === id)).filter(Boolean);

const savedBooks = computed(() => findRiddles(props.wizard.correct));
const notSavedBooks = computed(() => findRiddles(props.wizard.wrong));
</script>

<template>
  <div class="player-books">
    <p v-if="!savedBooks.length" class="empty">
      Deze tovenaar geen boeken gered.
    </p>
    <template v-if="savedBooks.length && !toSave">
      <h3>Geredde boeken ({{ savedBooks.length }})</h3>
      <ul>
        <li v-for="riddle in savedBooks" :key="riddle.id">
          <BookCard :riddle="riddle" saved />
        </li>
      </ul>
    </template>

    <template v-if="notSavedBooks.length && toSave">
      <p v-if="!notSavedBooks.length" class="empty">
        Deze tovenaar heeft alle boeken gered.
      </p>
      <h3>Nog te redden ({{ notSavedBooks.length }})</h3>
      <ul>
        <li v-for="riddle in notSavedBooks" :key="riddle.id">
          <BookCard :riddle="riddle" />
        </li>
      </ul>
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
  border-bottom: 0.125rem solid #3a3e4a;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 1.125rem;
  font-weight: normal;
  color: #ccc;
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
  margin: 0;
  font-style: italic;
  color: #999;
}
</style>
