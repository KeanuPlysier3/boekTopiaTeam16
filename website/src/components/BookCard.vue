<script setup>
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

const props = defineProps({
  riddle: { type: Object, required: true },
  saved: { type: Boolean, default: false }, // answered correctly in the game
});

const route = useRoute();


const spineColors = ['#8c3b2f', '#2f5d62', '#a7772b', '#4a4e7a', '#5f7a3a'];
const spineColor = computed(() => spineColors[props.riddle.id % spineColors.length]);
</script>

<template>
<RouterLink :to="{ name: 'BookDetails', params: { bookId: riddle.id }, query: { ...route.query, saved: saved ? 1 : 0 } }" class="book">

    <img v-if="riddle.silhouette" class="book__cover" :src="riddle.silhouette" alt="" />
    <span v-else class="book__cover book__cover--empty" :style="{ background: spineColor }" aria-hidden="true">
      {{ riddle.book.charAt(0) }}
    </span>

    <span class="book__info">
      <span class="book__title">{{ riddle.book }}</span>
      <span class="book__author">{{ riddle.author }}</span>
      <span class="book__character">met {{ riddle.character }}</span>
    </span>

    <span class="book__chevron" aria-hidden="true"></span>
  </RouterLink>
</template>

<style scoped>

.book {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: 4.5rem; 
  padding: 0.75rem 1rem 0.75rem 0.75rem;
  border: 0.125rem solid #3a3e4a;
  border-radius: 0.75rem;
  background: #23262f;
  color: inherit;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.15s, border-color 0.15s, transform 0.1s;
}

.book:active {
  transform: scale(0.98);
  background: #2c2f3a;
}

.book:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.125rem;
}

.book__cover {
  width: 3rem;
  aspect-ratio: 2 / 3; 
  flex-shrink: 0;
  border-radius: 0.125rem 0.375rem 0.375rem 0.125rem;
  object-fit: cover;
}

.book__cover--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 1.5rem;
}

.book__info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.book__title {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 1.125rem;
  font-weight: bold;
}

.book__author {
  color: #ccc;
}

.book__character {
  font-size: 0.875rem;
  font-style: italic;
  color: #999;
}

.book__chevron {
  flex-shrink: 0;
  width: 0.625rem;
  aspect-ratio: 1;
  margin-left: auto;
  border-top: 0.1875rem solid #777;
  border-right: 0.1875rem solid #777;
  transform: rotate(45deg);
  transition: border-color 0.15s, transform 0.15s;
}

@media (hover: hover) {
  .book:hover {
    border-color: #f5d33f;
    background: #2c2f3a;
  }

  .book:hover .book__chevron {
    border-color: #f5d33f;
    transform: translateX(0.25rem) rotate(45deg);
  }
}

@media (min-width: 48em) {
  .book__cover {
    width: 3.5rem;
  }
}
</style>
