<script setup>
//IMPORTS
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

//PROPS
const props = defineProps({
  riddle: { type: Object, required: true },
  saved: { type: Boolean, default: false },
  booth: { type: Number, default: null },
});

//GLOBALS
const route = useRoute();

const base = import.meta.env.BASE_URL; // templates can't read import.meta
const spineColors = ['#8c3b2f', '#2f5d62', '#a7772b', '#4a4e7a', '#5f7a3a'];

//COMPUTED AND WATCHERS
const spineColor = computed(() => spineColors[props.riddle.id % spineColors.length]);
</script>

<template>
<RouterLink :to="{ name: 'bookDetails', params: { bookId: riddle.id }, query: { ...route.query, saved: saved ? 1 : 0, player: booth ?? undefined } }" class="book">

    <img v-if="riddle.image" class="book__cover" :src="base + riddle.image" alt="" />
    <span v-else class="book__cover book__cover--empty" :style="{ background: spineColor }" aria-hidden="true">
      {{ riddle.book.charAt(0) }}
    </span>

    <span class="book__title">{{ riddle.book }}</span>
    <span class="book__author">
      {{ riddle.author }}<template v-if="riddle.publisher"> - {{ riddle.publisher }}</template>
    </span>
  </RouterLink>
</template>

<style scoped>
/* CARD */
.book {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  color: #fff;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.1s;
}

.book:active {
  transform: scale(0.97);
}

.book:focus-visible {
  outline: 0.1875rem solid #f3d58a;
  outline-offset: 0.25rem;
}

/* COVER */
.book__cover {
  width: 100%;
  aspect-ratio: 3 / 4;
  margin-bottom: 0.5rem;
  border-radius: 0.375rem;
  box-shadow: 0 0.25rem 0.75rem rgb(8 4 12 / 45%);
  object-fit: cover;
}

.book__cover--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 2.5rem;
}

/* INFO */
.book__title {
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.book__author {
  font-family: 'Nunito', system-ui, sans-serif;
  font-size: 0.9375rem;
  color: #d9c9e4;
}
</style>
