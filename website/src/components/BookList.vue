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
const toSave = ref(false); // opens on the saved books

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
        <img class="filter__image" :src="images[wizard.booth - 1].result" alt="" />
        <span class="visually-hidden">Toon enkel Speler {{ wizard.booth }}</span>
      </button>
    </li>

    <li class="filter-bar__saved">
      <button
        class="filter__saved"
        :class="{ 'filter__saved--active': !toSave }"
        :aria-pressed="!toSave"
        @click="setToSave(false)"
      >
        Gered ({{activeWizard ? activeWizard.correct.length : wizards.reduce((acc, wizard) => acc + wizard.correct.length, 0) }})
      </button>

      <button
        class="filter__still-to-save"
        :class="{ 'filter__still-to-save--active': toSave }"
        :aria-pressed="toSave"
        @click="setToSave(true)"
      >
        Niet gered ({{activeWizard ? activeWizard.wrong.length : wizards.reduce((acc, wizard) => acc + wizard.wrong.length, 0) }})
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
        <div class="wizard__header">
          <img class="wizard__image" :src="images[wizard.booth - 1].result" alt="" />
          <h3 class="wizard__title">Speler {{ wizard.booth }}</h3>
        </div>
        <PlayerBookList
          :toSave="toSave"
          @show-saved="setToSave(false)"
          :wizard="wizard"
          :single="!!activeWizard"
        />
      </li>
    </ul>
  </div>
</template>

<style scoped>
/* PLAYERS */
.filter-bar {
  margin: 0 0 2rem;
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.625rem;
}

.filter {
  width: 100%;
  aspect-ratio: 1 / 1.1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  overflow: hidden;
  border: 0.125rem solid #d4b0e0;
  border-radius: 1.25rem;
  background: rgb(46 24 74 / 70%);
  color: #fff;
  font: inherit;
  cursor: pointer;
  opacity: 0.55;
  -webkit-tap-highlight-color: transparent;
  transition: border-color 0.15s, background 0.15s, opacity 0.15s, transform 0.1s;
}

.filter.filter--active {
  opacity: 1;
}

.filter[aria-pressed="true"] {
  border-color: #e8b84a;
  background: rgb(88 52 128 / 80%);
}

.filter:active {
  transform: scale(0.97);
}

.filter:focus-visible {
  outline: 0.1875rem solid #f3d58a;
  outline-offset: 0.125rem;
}

.filter__image {
  width: 110%;
  max-width: none;
  flex-shrink: 0;
  aspect-ratio: 98 / 109;
  object-fit: contain;
}

/* TABS */
.filter-bar__saved {
  grid-column: 1 / -1;
  display: flex;
  justify-content: center;
  gap: 2.5rem;
  margin-top: 1.25rem;
}

.filter__still-to-save,
.filter__saved {
  position: relative;
  padding: 0 0 1.25rem;
  border: 0;
  background: transparent;
  color: #fff;
  font: inherit;
  font-size: clamp(1rem, 5vw, 1.375rem);
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: color 0.15s, transform 0.1s;
}

.filter__still-to-save.filter__still-to-save--active,
.filter__saved.filter__saved--active {
  color: #f3c97a;
}

.filter__still-to-save::after,
.filter__saved::after {
  content: "";
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 1rem;
  background:
    url("/images/decor/star.svg") center / 0.875rem no-repeat,
    linear-gradient(#e8b84a, #e8b84a) left center / calc(50% - 1rem) 0.0625rem no-repeat,
    linear-gradient(#e8b84a, #e8b84a) right center / calc(50% - 1rem) 0.0625rem no-repeat;
  opacity: 0;
}

.filter__still-to-save--active::after,
.filter__saved--active::after {
  opacity: 1;
}

.filter__still-to-save:active,
.filter__saved:active {
  transform: scale(0.97);
}

.filter__still-to-save:focus-visible,
.filter__saved:focus-visible {
  outline: 0.1875rem solid #f3d58a;
  outline-offset: 0.125rem;
}

/* HOVER */
@media (hover: hover) {
  .filter:hover {
    opacity: 1;
    border-color: #e8b84a;
  }
}

/* PLAYER LISTS */
.book-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem;
}

.wizard {
  min-width: 0;
}

.wizard__header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.wizard__header::after {
  content: "";
  flex: 1;
  height: 0.0625rem;
  background: #e8b84a;
}

.wizard__image {
  width: 3.5rem;
  aspect-ratio: 98 / 109;
  object-fit: contain;
}

.wizard__title {
  margin: 0;
  font-family: 'Cinzel Decorative', Georgia, serif;
  font-size: 1.375rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #f3c97a;
}

.empty {
  font-family: 'Nunito', system-ui, sans-serif;
  margin: 3rem 0;
  text-align: center;
  font-style: italic;
  color: #d9c9e4;
}
</style>
