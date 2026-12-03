<script setup>
import { ref, onMounted, nextTick } from 'vue';
import BookList from './BookList.vue';
import BookPdf from './BookPdf.vue';

const wizards = ref([]);
const listScreen = ref(1); // 1 = the books, 2 = save the list (same route, so the link stays the same)
const shareMessage = ref(''); // shown under the button

// remember how far the list was scrolled while the save screen is open
let listScroll = 0;
const openSave = () => {
  listScroll = window.scrollY;
  listScreen.value = 2;
};

const restoreScroll = async () => {
  await nextTick();
  window.scrollTo(0, listScreen.value === 1 ? listScroll : 0);
};


onMounted(() => {
  const params = new URLSearchParams(window.location.search);
  for (let booth = 1; booth <= 4; booth++) {
    if (!params.has(`c${booth}`)) continue; //skip booth
    wizards.value.push({
      booth,
      correct: params.get(`c${booth}`).split(',').filter(Boolean).map(Number),
      wrong: params.get(`w${booth}`).split(',').filter(Boolean).map(Number),
    });
  }
});


//SAVE AS PDF
const downloadPdf = async () => {
  const covers = [...document.querySelectorAll('.pdf img')];
  await Promise.all(covers.map((img) => img.decode().catch(() => {}))); // wait for the covers
  window.print(); // the browser makes the PDF from BookPdf
};

const handleShare = async () => {
  const shareData = {
    title: "Boektopia's Boekverslinder",
    text: 'Bekijk mijn boekenlijst!',
    url: window.location.href,
  };

try {
  if (navigator.canShare?.(shareData)) {
    await navigator.share(shareData);
  } else if (navigator.clipboard) {
    await navigator.clipboard.writeText(shareData.url);
    shareMessage.value = 'Link gekopieerd!';
  } else {
    shareMessage.value = 'Delen lukt niet. Kopieer de link bovenaan in je browser.';
  }
} catch (err) {
  if (err.name === 'AbortError') return; // they closed the share menu
  console.error('share failed:', err);
  shareMessage.value = 'Delen lukt niet. Kopieer de link bovenaan in je browser.';
}
};


</script>

<template>
  <div>
    <Transition name="page" mode="out-in" @enter="restoreScroll">
      <section v-if="listScreen === 1" class="page">
        <header class="header">
          <p>Boektopia's Boekverslinder</p>
          <h1>Jouw boeken</h1>
        </header>

        <section class="sheet">
          <h2 class="visually-hidden">Boeken per tovenaar</h2>
          <BookList :wizards="wizards" />
          <button @click="openSave" class="share" type="button">
            <svg class="share__icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 15V3" />
              <path d="M7.5 7.5L12 3l4.5 4.5" />
              <path d="M8 11H5v10h14V11h-3" />
            </svg>
            <span class="visually-hidden">Bewaar of deel je lijst</span>
          </button>
        </section>

      </section>


      <section v-else-if="listScreen === 2" class="save">
        <button @click="listScreen = 1" class="button button--back" type="button">
          <svg class="button__icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
          Jouw boeken
        </button>

        <h1 class="save__title">Bewaar je lijst</h1>
        <p class="save__text">Bewaar deze link, of sla je boeken lijst op als pdf document.</p>

        <div class="save__actions">
          <button @click="downloadPdf" class="button button--primary" type="button">
            <svg class="button__icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14" />
            </svg>
            Bewaar als PDF
          </button>
          
          <button @click="handleShare" class="button button--secondary" type="button">
            <svg class="button__icon" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="9" y="9" width="11" height="11" rx="2" />
              <path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3" />
            </svg>
            Deel link
          </button>
        </div>
        <p class="save__message" role="status">{{ shareMessage }}</p>
      </section>
    </Transition>

    <BookPdf :wizards="wizards" />
  </div>
</template>

<style scoped>
/* PRINT */
@media print {
  .page,
  .save {
    display: none;
  }
}

/* PAGE */
.page {
  width: min(100%, 40rem);
  min-height: 100svh;
  margin: 0 auto;
  background: #faf5fa;
}

/* HERO */
.header {
  position: relative;
  min-height: 16rem;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 1.5rem 1.5rem 3.5rem;
  background: #1a1020 url('/images/Background1.jpg') center / cover no-repeat;
}

.header__book {
  position: absolute;
  top: 1.5rem;
  right: 1.25rem;
  width: 6rem;
  aspect-ratio: 1;
  object-fit: contain;
}

.header p {
  margin: 0;
  font-size: 1.125rem;
  font-style: italic;
  color: #e8dfc8;
}

.header h1 {
  margin: 0;
  font-family: 'Cinzel Decorative', Georgia, serif;
  font-size: clamp(2rem, 9vw, 2.75rem);
  font-weight: 700;
  line-height: 1.1;
  color: #e2b865;
}

/* SHEET */
.sheet {
  position: relative;
  margin-top: -2rem;
  padding: 1.25rem 1.25rem 3rem;
  border-radius: 2rem 2rem 0 0;
  background: #faf5fa;
  color: #3b2a47;
}

/* SHARE BUTTON */
.share {
  position: fixed;
  right: max(1.25rem, calc(50% - 18.75rem));
  bottom: calc(1.25rem + env(safe-area-inset-bottom));
  z-index: 10;
  width: 3.75rem;
  height: 3.75rem;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0.125rem solid #e8c97e;
  border-radius: 50%;
  background: #86608a;
  color: #fff;
  box-shadow: 0 0.25rem 1rem rgb(59 42 71 / 35%);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.share:active {
  background: #6d4b72;
}

.share:focus-visible {
  outline: 0.1875rem solid #3b2a47;
  outline-offset: 0.1875rem;
}

.share__icon {
  width: 1.5rem;
  height: 1.5rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* SAVE SCREEN */
.save {
  width: min(100%, 40rem);
  min-height: 100svh;
  box-sizing: border-box;
  margin: 0 auto;
  padding: 1.25rem;
  background: #faf5fa;
  color: #3b2a47;
}

.save__title {
  margin: 1rem 0 0.25rem;
  font-family: 'Cinzel Decorative', Georgia, serif;
  font-size: clamp(1.625rem, 7vw, 2rem);
  font-weight: 700;
  line-height: 1.2;
  color: #86608a;
}

.save__text {
  margin: 0;
  font-family: 'Nunito', system-ui, sans-serif;
  line-height: 1.4;
  color: #6b5478;
}

.save__actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

/* MESSAGE */
.save__message {
  margin: 1rem 0 0;
  border-radius: 1rem;
  font-family: 'Nunito', system-ui, sans-serif;
  font-weight: 600;
  line-height: 1.4;
  text-align: center;
  color: #3b2a47;
}

.save__message:not(:empty) {
  padding: 0.875rem 1.25rem;
  border: 0.125rem solid #f0dcb0;
  background: #fff8e8;
}

/* BUTTON */
.button {
  min-height: 3.5rem;
  padding: 0 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  border: 0.125rem solid transparent;
  border-radius: 999rem;
  background: none;
  color: #3b2a47;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.button--back {
  min-height: 2.75rem;
  padding: 0;
  gap: 0.25rem;
}

.button--primary {
  background: #432a56;
  color: #fff;
}

.button--primary:active {
  background: #321f41;
}

.button--primary .button__icon {
  color: #f0c86e;
}

.button--secondary {
  border-color: #ddd3e2;
  background: #fff;
}

.button--secondary:active {
  background: #f1e9f4;
}

.button:focus-visible {
  outline: 0.1875rem solid #86608a;
  outline-offset: 0.125rem;
}

.button__icon {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
