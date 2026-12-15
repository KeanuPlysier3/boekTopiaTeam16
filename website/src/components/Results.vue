<script setup>
//IMPORTS
import { ref, onMounted, nextTick } from 'vue';
import BookList from './BookList.vue';
import AppButton from './AppButton.vue';
import BookPdf from './BookPdf.vue';

//GLOBALS
const wizards = ref([]);
const listScreen = ref(1);
const shareMessage = ref(''); // shown under the button

const base = import.meta.env.BASE_URL; // templates can't read import.meta

const DOWNLOAD_ICON = 'M11 3h2v9.2l3.3-3.3 1.4 1.4L12 16 6.3 10.3l1.4-1.4L11 12.2V3zM5 18h14v2H5v-2z';

let listScroll = 0;

//GROUP: NAVIGATION

//OPEN
const openSave = () => {
  listScroll = window.scrollY;
  listScreen.value = 2;
};

//SCROLL
const restoreScroll = async () => {
  await nextTick();
  window.scrollTo(0, listScreen.value === 1 ? listScroll : 0);
};

//GROUP: SHARING

//PDF
const downloadPdf = async () => {
  const covers = [...document.querySelectorAll('.pdf img')];
  await Promise.all(covers.map((img) => img.decode().catch(() => {}))); // wait for the covers
  window.print();
};

//SHARE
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
    if (err.name === 'AbortError') return;
    console.error('share failed:', err);
    shareMessage.value = 'Delen lukt niet. Kopieer de link bovenaan in je browser.';
  }
};

//LIFECYCLE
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
</script>

<template>
  <div>
    <Transition name="page" mode="out-in" @enter="restoreScroll">
      <section v-if="listScreen === 1" class="page">
        <header class="header">
          <div class="header__kicker">
            <img class="header__ornament" :src="base + 'images/decor/leftOrnament.avif'" alt="" />
            <p>Welkom</p>
            <img class="header__ornament" :src="base + 'images/decor/rightOrnament.avif'" alt="" />
          </div>
          <h1>Jouw boeken</h1>
          <div class="header__divider" aria-hidden="true"></div>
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
        <button @click="listScreen = 1" class="back" type="button">
          <svg class="back__icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
          Jouw boeken
        </button>

        <h1 class="save__title">Bewaar je lijst</h1>
        <p class="save__text">Bewaar hem, zo vind je de boeken later terug op Boektopia.</p>

        <div class="save__actions">
          <AppButton primary :icon="DOWNLOAD_ICON" @click="downloadPdf">Download als PDF</AppButton>
          
          <AppButton @click="handleShare">Deel je boeken lijst</AppButton>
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
  position: relative;
  z-index: 0;
  width: min(100%, 40rem);
  min-height: 100svh;
  min-height: 100dvh;
  margin: 0 auto;
  color: #fff;
}

.page::before {
  content: '';
  position: fixed;
  inset: 0;
  z-index: -1;
  background: #412857 url('/images/backgrounds/results.avif') center / cover no-repeat;
}

/* HEADER */
.header {
  padding: 7rem 1.25rem 0;
  text-align: center;
}

.header__kicker {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.header__ornament {
  width: 3rem;
  height: auto;
  flex-shrink: 0;
}

.header__kicker p {
  margin: 0;
  font-family: 'Cinzel Decorative', Georgia, serif;
  font-size: clamp(1.25rem, 6vw, 1.75rem);
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #f3c97a;
}

.header h1 {
  margin: 0;
  font-family: 'Cinzel Decorative', Georgia, serif;
  font-size: clamp(2rem, 10vw, 3.25rem);
  font-weight: 700;
  line-height: 1.1;
  text-transform: uppercase;
  color: #f3c97a;
  text-shadow: 0 0 1rem rgb(243 201 122 / 35%);
}

.header__divider {
  height: 1rem;
  margin-top: 0.75rem;
  background:
    url('/images/decor/star.svg') center / 1rem no-repeat,
    linear-gradient(#e8b84a, #e8b84a) left center / calc(50% - 1.25rem) 0.0625rem no-repeat,
    linear-gradient(#e8b84a, #e8b84a) right center / calc(50% - 1.25rem) 0.0625rem no-repeat;
}

/* SHEET */
.sheet {
  position: relative;
  padding: 1.5rem 1.25rem 6rem;
  color: #fff;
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
  border: 0.125rem solid #e8b84a;
  border-radius: 50%;
  background: #2f1b40;
  color: #f3d58a;
  box-shadow: 0 0 1.25rem rgb(232 184 74 / 30%);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.share:active {
  background: #432960;
}

.share:focus-visible {
  outline: 0.1875rem solid #f3d58a;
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
  min-height: 100dvh;
  box-sizing: border-box;
  margin: 0 auto;
  padding: 1.25rem;
  background:
    radial-gradient(circle at 85% 100%, rgb(200 170 225 / 55%), transparent 55%),
    #f7ecf6;
  color: #3b2a47;
  text-align: center;
}

.save__title {
  margin: 3rem 0 1rem;
  font-family: 'Cinzel Decorative', Georgia, serif;
  font-size: clamp(1.625rem, 7vw, 2rem);
  font-weight: 700;
  line-height: 1.2;
  text-transform: uppercase;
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
  margin-top: 2rem;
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
.back {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0.125rem solid transparent;
  border-radius: 999rem;
  background: none;
  color: #3b2a47;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  min-height: 2.75rem;
  padding: 0;
  gap: 0.25rem;
  margin-right: auto;
  color: #7a4f80;
}

.back:focus-visible {
  outline: 0.1875rem solid #86608a;
  outline-offset: 0.125rem;
}

.back__icon {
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
