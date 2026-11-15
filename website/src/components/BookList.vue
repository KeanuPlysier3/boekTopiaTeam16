<script setup>
import { ref } from "vue";
import PlayerBookList from "./PlayerBookList.vue";

const props = defineProps({
  wizards: {
    type: Array,
    required: true,
    default: () => [],
  },
});

const activeWizard = ref(null);
const toSave = ref(true);

const images = [
  { src: "/characters/CIRCLE.png", alt: "CIRCLE" },
  { src: "/characters/SQUARE.png", alt: "SQUARE" },
  { src: "/characters/TRIANGLE.png", alt: "TRIANGLE" },
  { src: "/characters/DIAMOND.png", alt: "DIAMOND" },
];

const setToSave = (value) => {
  toSave.value = value;
};

const setActiveWizard = (wizard) => {
  if (wizard === activeWizard.value) {
    activeWizard.value = null;
  } else {
    activeWizard.value = wizard;
  }
};
</script>

<template>
  <p v-if="!wizards.length" class="empty">Hier is niets te vinden.</p>
  <ul class="player__filter">
    <li v-for="wizard in wizards" :key="wizard.booth + '-filter'">
      <button
        class="filter"
        :class="{ active: !activeWizard || activeWizard.booth === wizard.booth }"
        :aria-pressed="activeWizard?.booth === wizard.booth"
        @click="setActiveWizard(wizard)"
      >
        <img class="filter__image" :src="images[wizard.booth - 1].src" alt="" />
      </button>
    </li>

    <div class="secondary__filters">
      <button
        class="filter__stillToSave"
        :class="{ active: toSave }"
        :aria-pressed="toSave"
        @click="setToSave(true)"
      >
        te redden boeken
      </button>

      <button
        class="filter__saved"
        :class="{ active: !toSave }"
        :aria-pressed="!toSave"
        @click="setToSave(false)"
      >
        <span class="filter__label">geredde boeken</span>
      </button>
    </div>
  </ul>

  <section class="books">
    <ul class="book-list">
      <li
        v-for="wizard in activeWizard ? [activeWizard] : wizards"
        :key="wizard.booth"
        class="wizard"
      >
        <div class="wizard__header">
          <h2>speler {{ wizard.booth }}</h2>
          <img
            class="wizard__image"
            :src="images[wizard.booth - 1].src"
            :alt="images[wizard.booth - 1].alt"
          />
        </div>
        <PlayerBookList :toSave="toSave" :wizard="wizard" />
      </li>
    </ul>
  </section>
</template>

<style scoped>
.player__filter {
  margin: 0 0 clamp(1.5rem, 5vw, 2rem);
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: repeat(
    4,
    minmax(0, 1fr)
  ); /* minmax(0, …) lets a column shrink below its content */
  gap: clamp(0.375rem, 2vw, 0.75rem);
}

.filter {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.375rem;
  padding: clamp(0.5rem, 2.5vw, 0.875rem) 0.25rem;
  border: 0.125rem solid #3a3e4a;
  border-radius: 0.875rem;
  background: #1c1f27;
  color: #999;
  font: inherit;
  cursor: pointer;
  opacity: 0.6;
  -webkit-tap-highlight-color: transparent;
  transition: border-color 0.15s, background 0.15s, opacity 0.15s, transform 0.1s;
}

/* selected player, or everyone when nobody is selected */
.filter.active {
  opacity: 1;
  color: #fff;
}

.filter[aria-pressed="true"] {
  border-color: #f5d33f;
  background: #2c2f3a;
}

.filter:active {
  transform: scale(0.97);
}

.filter:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.125rem;
}

.filter__image {
  width: clamp(3.75rem, 9vw, 2.75rem);
  aspect-ratio: 1;
  object-fit: contain;
}

.filter__label {
  max-width: 100%;
  font-size: clamp(0.75rem, 3.2vw, 1rem);
  font-weight: bold;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis; /* never wider than its column, even on very small phones */
}

@media (hover: hover) {
  .filter:hover {
    opacity: 1;
    border-color: #777;
  }
}

/* SECONDARY FILTERS: one segmented control under the player row */
.secondary__filters {
  grid-column: 1 / -1; /* span all 4 player columns */
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.25rem;
  padding: 0.25rem;
  border-radius: 1rem;
  background: #14161c;
}

.filter__stillToSave,
.filter__saved {
  min-height: 3.5rem; /* big touch target */
  padding: 0.5rem 0.75rem;
  border: 0.125rem solid transparent;
  border-radius: 0.75rem;
  background: transparent;
  color: #999;
  font: inherit;
  font-size: clamp(0.875rem, 3.5vw, 1.0625rem);
  font-weight: bold;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.15s, color 0.15s, border-color 0.15s, transform 0.1s;
}

.filter__stillToSave.active,
.filter__saved.active {
  background: #2c2f3a;
  color: #fff;
  border-color: #f5d33f;
}

.filter__stillToSave:active,
.filter__saved:active {
  transform: scale(0.97);
}

.filter__stillToSave:focus-visible,
.filter__saved:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.125rem;
}

@media (hover: hover) {
  .filter__stillToSave:hover,
  .filter__saved:hover {
    color: #fff;
  }
}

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
  order: -1;
  /* picture before the name, without changing the HTML order */
  width: clamp(3.5rem, 12vw, 4.5rem);
  aspect-ratio: 1;
  object-fit: contain;
}

.wizard__header h2 {
  margin: 0;
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(1.5rem, 5vw, 1.875rem);
  text-transform: capitalize;
  /* "speler 2" shows as "Speler 2" */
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
