<script setup>
//IMPORTS
import { ref } from "vue";
import PlayerBookList from "./PlayerBookList.vue";
import { players as images } from "../data/players.js";

//PROPS
const props = defineProps({
  wizards: {
    type: Array,
    required: true,
    default: () => [],
  },
});

//GLOBALS
const activeWizard = ref(null);
const toSave = ref(true);

//GROUP: FILTERS

//FILTER
const setToSave = (value) => {
  toSave.value = value;
};

//WIZARD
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
  <ul class="filter-bar">
    <li v-for="wizard in wizards" :key="wizard.booth + '-filter'">
      <button
        class="filter"
        :class="{ 'filter--active': !activeWizard || activeWizard.booth === wizard.booth }"
        :aria-pressed="activeWizard?.booth === wizard.booth"
        @click="setActiveWizard(wizard)"
      >
        <img class="filter__image" :src="images[wizard.booth - 1].src" alt="" />
        <span class="visually-hidden">Toon enkel Speler {{ wizard.booth }}</span>
      </button>
    </li>

    <li class="filter-bar__saved">
      <button
        class="filter__still-to-save"
        :class="{ 'filter__still-to-save--active': toSave }"
        :aria-pressed="toSave"
        @click="setToSave(true)"
      >
        te redden boeken ({{activeWizard ? activeWizard.wrong.length : wizards.reduce((acc, wizard) => acc + wizard.wrong.length, 0) }})
      </button>

      <button
        class="filter__saved"
        :class="{ 'filter__saved--active': !toSave }"
        :aria-pressed="!toSave"
        @click="setToSave(false)"
      >
        <span class="filter__label">geredde boeken ({{activeWizard ? activeWizard.correct.length : wizards.reduce((acc, wizard) => acc + wizard.correct.length, 0) }})</span>
      </button>
    </li>
  </ul>

  <div class="books">
    <ul class="book-list">
      <li
        v-for="wizard in activeWizard ? [activeWizard] : wizards"
        :key="wizard.booth"
        class="wizard"
      >
        <PlayerBookList
          :toSave="toSave"
          @show-saved="setToSave(false)"
          :wizard="wizard"
          :image="activeWizard ? null : images[wizard.booth - 1].src"
          :single="!!activeWizard"
        />
      </li>
    </ul>
  </div>
</template>

<style scoped>
/* PLAYERS */
.filter-bar {
  margin: 0 0 1.5rem;
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.5rem;
}

.filter {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.375rem;
  padding: 0.75rem 0.25rem;
  border: 0.0625rem solid #c9b3cf;
  border-radius: 1rem;
  background: #faf5fa;
  color: #3b2a47;
  font: inherit;
  cursor: pointer;
  opacity: 0.55;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.15s, opacity 0.15s, transform 0.1s;
}

.filter.filter--active {
  opacity: 1;
}

.filter[aria-pressed="true"] {
  border-color: #86608a;
  background: #86608a;
}

.filter:active {
  transform: scale(0.97);
}

.filter:focus-visible {
  outline: 0.1875rem solid #86608a;
  outline-offset: 0.125rem;
}

.filter__image {
  width: 2.75rem;
  aspect-ratio: 1;
  object-fit: contain;
}

.filter__label {
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* TABS */
.filter-bar__saved {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.25rem;
  padding: 0.25rem;
  border: 0.125rem solid #c9b3cf;
  border-radius: 999px;
}

.filter__still-to-save,
.filter__saved {
  min-height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0 0.5rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: #3b2a47;
  font: inherit;
  font-size: clamp(0.675rem, 3vw, 1.0625rem);
  font-weight: 800;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.15s, color 0.15s, transform 0.1s;
}

.filter__still-to-save.filter__still-to-save--active,
.filter__saved.filter__saved--active {
  background: #86608a;
  color: #fff;
}

.filter__still-to-save:active,
.filter__saved:active {
  transform: scale(0.97);
}

.filter__still-to-save:focus-visible,
.filter__saved:focus-visible {
  outline: 0.1875rem solid #86608a;
  outline-offset: 0.125rem;
}

/* TAB ICONS */
.filter__still-to-save::before,
.filter__saved::before {
  width: 1.5rem;
  aspect-ratio: 1;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #fff;
  font-size: 0.8125rem;
}

.filter__still-to-save::before {
  content: "✕";
  background: #d9665c;
}

.filter__saved::before {
  content: "✓";
  background: #5fae75;
}

/* HOVER */
@media (hover: hover) {
  .filter:hover {
    opacity: 1;
    border-color: #86608a;
  }
}

/* PLAYER LISTS */
.book-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: .5rem;
}

.wizard__header {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  margin-bottom: 1rem;
}

.wizard__image {
  order: -1;
  width: 3.5rem;
  aspect-ratio: 1;
  object-fit: contain;
}

.wizard__header h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  text-transform: capitalize;
}

.empty {
  font-family: 'Nunito', system-ui, sans-serif;
  margin: 3rem 0;
  text-align: center;
  font-style: italic;
  color: #7a6a84;
}

@media (min-width: 48em) {
  .book-list {
    grid-template-columns: repeat(2, 1fr);
    column-gap: 2rem;
    align-items: start;
  }
}
</style>
