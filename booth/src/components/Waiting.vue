<script setup>
import { ref, onMounted, onUnmounted } from "vue";


const dots = ref(null);


defineProps({ booth: Number });

onMounted(() => {
  const interval = setInterval(() => {
    if (!dots.value) return;
    dots.value.textContent += ".";
    if (dots.value.textContent.length > 3) {
      dots.value.textContent = "";
    }
  }, 500);

  onUnmounted(() => clearInterval(interval));
});
</script>

<template>
  <div class="waiting-screen">
    <h1 class="title">Welkom bij booth {{ booth }}!</h1>
    <p class="waiting">
      Wacht tot alle iPads zijn verbonden <span ref="dots" class="dots">...</span>
    </p>
  </div>
</template>

<style scoped>
.waiting-screen {
  position: fixed;
  top: 0;
  left: 0;
  box-sizing: border-box;
  width: 100%;
  height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 16px;
  background: #14161c;
  color: #fff;
  font-family: sans-serif;
  text-align: center;
}

p {
  margin: 0;
}

.title {
  margin: 0;
  font-size: 40px;
  font-weight: bold;
}

.waiting {
  font-size: 1.375rem;
  color: #ebe5cc;
}

/* fixed width so the text doesn't shift as dots appear */
.dots {
  display: inline-block;
  width: 1.5em;
  text-align: left;
}
</style>
