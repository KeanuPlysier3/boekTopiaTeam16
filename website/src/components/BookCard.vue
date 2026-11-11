<script setup>
import { computed } from 'vue';

const props = defineProps({
  riddle: { type: Object, required: true }, // one riddle from books.json
  saved: { type: Boolean, default: false }, // answered correctly in the game
});

// no cover yet: a coloured "book" with the first letter of the title. The id picks the colour, so a book always gets the same one
const spineColors = ['#8c3b2f', '#2f5d62', '#a7772b', '#4a4e7a', '#5f7a3a'];
const spineColor = computed(() => spineColors[props.riddle.id % spineColors.length]);
</script>

<template>
  <!-- later: the detail page of this book -->
  <a class="book" :href="`#boek-${riddle.id}`">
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
  </a>
</template>

<style scoped>
/* the whole row is one big button: a surface, a chevron, and feedback on press and hover */
.book {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: 4.5rem; /* a big, easy target for a thumb */
  padding: 0.75rem 1rem 0.75rem 0.75rem;
  border: 0.125rem solid #3a3e4a;
  border-radius: 0.75rem;
  background: #23262f;
  color: inherit;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.15s, border-color 0.15s, transform 0.1s;
}

/* phone: pressing pushes the row in, like a button */
.book:active {
  transform: scale(0.98);
  background: #2c2f3a;
}

/* keyboard users see where they are */
.book:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.125rem;
}

.book__cover {
  width: 3rem;
  aspect-ratio: 2 / 3; /* the shape of a book */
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

/* a chevron drawn with two borders, no icon or character needed */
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

/* PC: hover only exists with a mouse */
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
