<script setup>
import { computed, nextTick } from 'vue';
import { RouterView, useRoute, useRouter } from 'vue-router';

const route = useRoute();
const isBookPage = computed(() => ['results', 'bookDetails'].includes(route.name));

// remember how far the book list was scrolled, to return to the same book
let listScroll = 0;
useRouter().beforeEach((to, from) => {
  if (from.name === 'results') listScroll = window.scrollY;
});

const restoreScroll = async () => {
  await nextTick(); // the new page must be there before we can scroll it
  window.scrollTo(0, route.name === 'results' ? listScroll : 0);
};
</script>

<template>

  <main :class="{ 'book-pages': isBookPage }">
    <RouterView v-slot="{ Component, route: page }">
      <Transition :name="isBookPage ? 'page' : 'none'" :css="isBookPage" mode="out-in" @enter="restoreScroll">
        <KeepAlive include="Results">
          <component :is="Component" :key="page.path" />
        </KeepAlive>
      </Transition>
    </RouterView>
  </main>

</template>

<style>
/* BOOK PAGES */
.book-pages {
  width: min(100%, 40rem);
  min-height: 100svh;
  min-height: 100dvh;
  margin: 0 auto;
  background: #faf5fa;
}

/* TRANSITION */
.page-enter-active,
.page-leave-active {
  transition: opacity 0.18s ease-out;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .page-enter-active,
  .page-leave-active {
    transition: none;
  }
}

/* VISUALLY HIDDEN */
.visually-hidden {
  position: absolute;
  width: 1%;
  height: 1%;
  margin: -1%;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}
</style>
