<script setup>
const BASE = import.meta.env.BASE_URL; // "/" locally, "/bookTopiaTeam16/" on GitHub Pages
const emit = defineEmits(["update"]);

const update = () => {
  emit("update", { componentIndex: 1 });
};
</script>

<template>
  <!-- the card holds normal text; the hint is the real button, and its ::before covers the whole
       screen, so a tap anywhere presses it (headings may not sit inside a button in HTML) -->
  <section class="start">
    <div class="start__card">
      <h1 class="start__title">Welkom in de Boektovenaarschool!</h1>
      <p class="start__intro">Krijg een voorsprong voor het gevecht met enkele opwarmvragen.</p>

      <img class="book" :src="BASE + 'images/Flatbook.avif'" alt="" />
    </div>

    <button class="start__hint" @click="update">Tik om verder te gaan</button>
  </section>
</template>

<style scoped>
/* SCREEN */
.start {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100svh;
  padding: clamp(6rem, 24svh, 12rem) 1.25rem 2rem;
  background: #1a1020 url('/images/background2.avif') center top / cover no-repeat;
}

/* CARD */
.start__card {
  position: relative;
  width: min(100%, 32rem);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2rem 1.5rem 1.75rem;
  border: 0.125rem solid #f0dcb0;
  border-radius: 1.5rem;
  background: #faf6fb;
  color: #3b2a47;
  text-align: center;
  transition: background 0.1s;
}

/* pressing anywhere (= pressing the hint button) still gives the card its pressed look */
.start:has(.start__hint:active) .start__card {
  background: #f1e9f4;
}

.start:has(.start__hint:focus-visible) .start__card {
  outline: 0.1875rem solid #e2b865;
  outline-offset: 0.25rem;
}

/* CORNERS: one rounded box per corner, only its corner is shown */
.start__title::before,
.start__title::after,
.start__intro::before,
.start__intro::after {
  content: "";
  position: absolute;
  width: 3.5rem;
  aspect-ratio: 1;
  border: 0.1875rem solid #c9a45a;
  border-radius: 1rem;
  /* the thin bracket: a gap in the card's colour, then a thin gold line */
  box-shadow: inset 0 0 0 0.25rem #faf6fb, inset 0 0 0 0.375rem #e8c97e;
  background-origin: border-box;
}

.start__title::before {
  top: 0.5rem;
  left: 0.5rem;
  clip-path: inset(0 50% 50% 0);
  background: radial-gradient(circle at 1rem 1rem, #e8c97e 0.15625rem, transparent 0.1875rem);
}

.start__title::after {
  top: 0.5rem;
  right: 0.5rem;
  clip-path: inset(0 0 50% 50%);
  background: radial-gradient(circle at calc(100% - 1rem) 1rem, #e8c97e 0.15625rem, transparent 0.1875rem);
}

.start__intro::before {
  bottom: 0.5rem;
  left: 0.5rem;
  clip-path: inset(50% 50% 0 0);
  background: radial-gradient(circle at 1rem calc(100% - 1rem), #e8c97e 0.15625rem, transparent 0.1875rem);
}

.start__intro::after {
  bottom: 0.5rem;
  right: 0.5rem;
  clip-path: inset(50% 0 0 50%);
  background: radial-gradient(circle at calc(100% - 1rem) calc(100% - 1rem), #e8c97e 0.15625rem, transparent 0.1875rem);
}

/* TEXT */
.start__title {
  margin: 0;
  font-family: 'Cinzel Decorative', Georgia, serif;
  font-size: clamp(1.25rem, 6vw, 1.625rem);
  font-weight: 700;
  line-height: 1.25;
  color: #86608a;
}

.start__intro {
  font-family: 'Nunito', system-ui, sans-serif;
  max-width: 28ch;
  margin: 0;
  font-size: clamp(0.9375rem, 3.8vw, 1.0625rem);
  color: #3b2a47;
}

/* BOOK */
.book {
  order: -1; /* picture above the title */
  width: clamp(4.5rem, 24vw, 6rem);
  aspect-ratio: 1;
  object-fit: contain;
  animation: float 4s ease-in-out infinite;
}

@keyframes float {
  50% { transform: translateY(-0.5rem); }
}

/* people who asked their device for less motion don't get the floating book */
@media (prefers-reduced-motion: reduce) {
  .book { animation: none; }
}

/* HINT */
.start__hint {
  position: fixed; /* stays at the bottom of the screen, outside the card */
  bottom: 2rem;
  left: 0;
  right: 0;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-weight: 700;
  font-size: 1.0625rem;
  color: #fff;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

/* TAP AREA: the button's hit area stretches over the whole screen */
.start__hint::before {
  content: "";
  position: fixed;
  inset: 0;
}

.start__hint:focus-visible {
  outline: none; /* the focus ring is shown on the card instead */
}
</style>
