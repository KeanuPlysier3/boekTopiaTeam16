<script setup>
const emit = defineEmits(["update"]);

const update = () => {
  emit("update", { componentIndex: 1 });
};
</script>

<template>
  <section class="start">

    <button class="start__card" @click="update">
      <h1 class="start__title">Welkom in de Boektovenaarschool!</h1>
      <p class="start__intro">Krijg een voorsprong voor het gevecht met enkele opwarmvragen.</p>
      
      <span class="book" aria-hidden="true">
        <span class="book__moon"></span>
      </span>

      <span class="start__hint">Tik om verder te gaan</span>
    </button>
  </section>
</template>

<style scoped>

.start {
  display: flex;
  justify-content: center;
  min-height: 100svh;
  padding: clamp(1rem, 4vw, 2rem);
}

.start__card {
  width: min(100%, 32rem);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(1rem, 4vw, 1.5rem);
  padding: clamp(2rem, 8vw, 3rem) clamp(1.25rem, 6vw, 2.5rem) clamp(1.5rem, 6vw, 2rem);
  border: 0.125rem solid #3a3e4a;
  border-radius: 1.5rem;
  background: radial-gradient(circle at 50% 55%, #2c2f3a 0%, #1c1f27 70%);
  color: #fff;
  font: inherit;
  text-align: center;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: border-color 0.15s, transform 0.1s;
}

.start__card:active {
  transform: scale(0.99);
}

.start__card:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.25rem;
}

.start__title {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(1.75rem, 8vw, 2.5rem);
  line-height: 1.15;
  color: #f5d33f;
}

.start__intro {
  max-width: 28ch;
  margin: 0;
  font-size: clamp(1rem, 4vw, 1.125rem);
  color: #ccc;
}

/* BOOK: a closed book with a crescent moon on the cover */
.book {
  position: relative;
  margin-block: auto; /* sits in the middle of the free space */
  width: clamp(7rem, 35vw, 10rem);
  aspect-ratio: 3 / 4;
  border-radius: 0.375rem 0.75rem 0.75rem 0.375rem;
  background: #8c3b2f;
  box-shadow:
    inset 0.75rem 0 0 #6e2e25,        /* the spine */
    0 1rem 2rem rgba(0, 0, 0, 0.5);
  animation: float 4s ease-in-out infinite;
}

.book__moon {
  position: absolute;
  top: 50%;
  left: 55%;
  width: 34%;
  aspect-ratio: 1;
  translate: -50% -50%;
  border-radius: 50%;
  box-shadow: inset -0.6rem 0.2rem 0 0 #f5d33f; /* a crescent: the shadow of a circle */
  rotate: -20deg;
}

@keyframes float {
  50% { transform: translateY(-0.5rem); }
}

/* people who asked their device for less motion don't get the floating book */
@media (prefers-reduced-motion: reduce) {
  .book { animation: none; }
}

.start__hint {
  font-family: Georgia, 'Times New Roman', serif;
  font-style: italic;
  font-size: clamp(1rem, 4vw, 1.125rem);
  color: #ccc;
}

/* PC: hover only exists with a mouse */
@media (hover: hover) {
  .start__card:hover {
    border-color: #f5d33f;
  }
}

/* TABLET AND PC: a card in the middle instead of a full screen */
@media (min-width: 48em) {
  .start {
    align-items: center;
  }

  .start__card {
    min-height: 36rem;
  }
}
</style>
