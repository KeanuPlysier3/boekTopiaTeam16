<script setup>
import { ref, onMounted  } from 'vue';
import BookList from './BookList.vue';   

const wizards = ref([]);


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
  <div class="page">
    <header class="header">
      <p>Boektopia's Boekverslinder</p>
      <h1>Jouw boeken</h1>
    </header>
    <section class="sheet">
      <h2 class="visually-hidden">Boeken per tovenaar</h2>
      <BookList :wizards="wizards" />
    </section>
  </div>
</template>

<style scoped>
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
</style>
