<script setup>
import { ref, onMounted  } from 'vue';
import BookList from './components/BookList.vue';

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
  <main>
    <header class="header">
      <h1>Boektopia</h1>
      <p>Dit zijn de boeken die jullie tovenaars tegenkwamen.</p>
    </header>
    <BookList :wizards="wizards" />
  </main>
</template>

<style scoped>
/* clamp(min, preferred, max): grows with the screen width (vw), but never below min or above max */
main {
  width: min(100%, 64rem);
  margin: 0 auto;
  padding: clamp(2rem, 6vw, 4rem) clamp(1rem, 5vw, 2.5rem) clamp(3rem, 8vw, 5rem);
}

.header {
  margin-bottom: clamp(2rem, 7vw, 3.5rem);
}

.header h1 {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(2.25rem, 9vw, 3.5rem);
  line-height: 1.1;
  color: #f5d33f; /* the yellow of the game */
}

.header p {
  max-width: 36ch;
  margin: 0.75rem 0 0;
  font-size: clamp(1.0625rem, 3vw, 1.25rem);
  color: #ccc;
}
</style>
