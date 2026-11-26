<script setup>
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

const props = defineProps({
  riddle: { type: Object, required: true },
  saved: { type: Boolean, default: false }, // answered correctly in the game
  booth: { type: Number, default: null },
  image: { type: String, default: null }, // badge only shows when set
});

const route = useRoute();
const base = import.meta.env.BASE_URL; // templates can't read import.meta


const spineColors = ['#8c3b2f', '#2f5d62', '#a7772b', '#4a4e7a', '#5f7a3a'];
const spineColor = computed(() => spineColors[props.riddle.id % spineColors.length]);
</script>

<template>
<RouterLink :to="{ name: 'bookDetails', params: { bookId: riddle.id }, query: { ...route.query, saved: saved ? 1 : 0, player: booth ?? undefined } }" class="book">

    <img v-if="riddle.image" class="book__cover" :src="base + riddle.image" alt="" />
    <span v-else class="book__cover book__cover--empty" :style="{ background: spineColor }" aria-hidden="true">
      {{ riddle.book.charAt(0) }}
    </span>

    <span class="book__info">
      <span class="book__title">{{ riddle.book }}</span>
      <span class="book__author">
        {{ riddle.author }}<template v-if="riddle.publisher"> - {{ riddle.publisher }}</template>
      </span>
      <span v-if="image" class="book__player" :class="`book__player--${booth}`">
        <img class="book__player-image" :src="image" alt="" />
        Speler {{ booth }}
      </span>
    </span>

    <span class="book__chevron" aria-hidden="true"></span>
  </RouterLink>
</template>

<style scoped>
/* CARD */
.book {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: 5.5rem;
  padding: 0.75rem 1rem 0.75rem 0.75rem;
  border: 0.0625rem solid #e4d8e8;
  border-radius: 1rem;
  background: #fff;
  color: #3b2a47;
  text-decoration: none;
  box-shadow: 0 0.125rem 0.5rem rgb(59 42 71 / 8%);
  -webkit-tap-highlight-color: transparent;
  transition: border-color 0.15s, transform 0.1s;
}

.book:active {
  transform: scale(0.98);
}

.book:focus-visible {
  outline: 0.1875rem solid #86608a;
  outline-offset: 0.125rem;
}

/* COVER */
.book__cover {
  width: 3.5rem;
  aspect-ratio: 3 / 4;
  flex-shrink: 0;
  border-radius: 0.25rem 0.5rem 0.5rem 0.25rem;
  object-fit: cover;
}

.book__cover--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.5rem;
}

/* INFO */
.book__info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.book__title {
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.2;
}

.book__author {
  font-family: 'Nunito', system-ui, sans-serif;
  font-size: 0.9375rem;
  color: #7a6a84;
}

/* PLAYER BADGE */
.book__player {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  margin-top: 0.375rem;
  padding: 0.125rem 0.75rem 0.125rem 0.25rem;
  border-radius: 999px;
  font-size: 0.875rem;
  font-weight: 600;
}

.book__player-image {
  width: 1.5rem;
  aspect-ratio: 1; 
  object-fit: contain; 
} 

.book__player--1 { background: #f3e6cf; color: #6b4a14; }  
.book__player--2 { background: #e6defa; color: #3d2c6e; }
.book__player--3 { background: #f6dedd; color: #7a2323; }
.book__player--4 { background: #dbe8f5; color: #1f4468; }

/* CHEVRON */
.book__chevron {
  flex-shrink: 0;
  width: 0.625rem;
  aspect-ratio: 1;
  margin-left: auto;
  border-top: 0.1875rem solid #86608a;
  border-right: 0.1875rem solid #86608a;
  transform: rotate(45deg);
}

/* HOVER */
@media (hover: hover) {
  .book:hover {
    border-color: #86608a;
  }
}
</style>
