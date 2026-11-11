<script setup>
import {ref } from 'vue';
import PlayerBookList from './PlayerBookList.vue';

const props = defineProps({
  wizards: {
    type: Array ,
    required: true,
    default: () => [], 
  },
});

const images = [
    {src: '/characters/CIRCLE.png', alt : 'CIRCLE'},
    {src: '/characters/SQUARE.png', alt : 'SQUARE'},
    {src: '/characters/TRIANGLE.png', alt : 'TRIANGLE'},
    {src: '/characters/DIAMOND.png', alt : 'DIAMOND'},
]


</script>

<template>
  <p v-if="!wizards.length" class="empty">Hier is niets te vinden.</p>
  <section class="books">
   <ul class="book-list">
    <li v-for="wizard in wizards" :key="wizard.booth" class="wizard">
    <div class="wizard__header">
      <h2>speler {{ wizard.booth}}</h2>
      <img class="wizard__image" :src="images[wizard.booth - 1].src" :alt="images[wizard.booth - 1].alt" />
    </div>
       <PlayerBookList :wizard="wizard" />
    </li>
   </ul>
  </section>
</template>

<style scoped>
.book-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: clamp(2rem, 6vw, 3rem);
}

.wizard__header {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  margin-bottom: 1rem;
}

.wizard__image {
  order: -1; /* picture before the name, without changing the HTML order */
  width: clamp(3.5rem, 12vw, 4.5rem);
  aspect-ratio: 1;
  object-fit: contain;
}

.wizard__header h2 {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(1.5rem, 5vw, 1.875rem);
  text-transform: capitalize; /* "speler 2" shows as "Speler 2" */
}

.empty {
  margin: 3rem 0;
  text-align: center;
  font-style: italic;
  color: #999;
}

/* PC: two wizards next to each other */
@media (min-width: 48em) {
  .book-list {
    grid-template-columns: repeat(2, 1fr);
    column-gap: 4rem;
    align-items: start;
  }
}
</style>
