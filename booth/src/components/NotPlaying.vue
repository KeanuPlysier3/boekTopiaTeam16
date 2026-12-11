<script setup>
//GLOBALS
const cornerImage = import.meta.env.BASE_URL + "images/Corner.svg";
const moonImage = import.meta.env.BASE_URL + "images/moon.avif";
</script>

<template>
  <section class="not-playing">
    <div class="frame" aria-hidden="true">
      <span class="frame-line frame-line--top"></span>
      <span class="frame-line frame-line--bottom"></span>
      <span class="frame-line frame-line--left"></span>
      <span class="frame-line frame-line--right"></span>
      <img class="frame-corner frame-corner--tl" :src="cornerImage" alt="" />
      <img class="frame-corner frame-corner--tr" :src="cornerImage" alt="" />
      <img class="frame-corner frame-corner--bl" :src="cornerImage" alt="" />
      <img class="frame-corner frame-corner--br" :src="cornerImage" alt="" />
    </div>
    <img class="moon" :src="moonImage" alt="" />
    <h1>Er is een spel bezig</h1>
    <p>Wacht tot het volgende spel begint om mee te doen.</p>
  </section>
</template>

<style scoped>
/* SCREEN */
.not-playing {
  position: fixed;
  inset: 0;
  box-sizing: border-box;
  width: 100%;
  height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  padding: 3rem;
  background:
    radial-gradient(circle at center, rgba(13, 9, 15, 0.35) 0%, rgba(37, 17, 52, 0.85) 100%),
    url("/images/background1.avif") center / cover no-repeat,
    #40244a;
  color: #fff;
  font-family: "Lora", Georgia, serif;
  text-align: center;
}

.moon {
  width: 9rem;
  height: auto;
}

h1 {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-weight: 700;
  font-size: 3.5rem;
  line-height: 1.15;
  color: #f0c86e;
}

p {
  max-width: 40rem;
  margin: 0;
  font-size: 1.625rem;
  line-height: 1.4;
  color: #ebe5cc;
}

/* FRAME */
.frame {
  position: absolute;
  inset: 1.25rem;
  pointer-events: none;
}

.frame-line {
  position: absolute;
  background: rgba(232, 184, 74, 0.6);
}

.frame-line--top,
.frame-line--bottom {
  left: 5rem;
  right: 5rem;
  height: 0.0625rem;
}

.frame-line--top {
  top: 1rem;
}

.frame-line--bottom {
  bottom: 1rem;
}

.frame-line--left,
.frame-line--right {
  top: 5rem;
  bottom: 5rem;
  width: 0.0625rem;
}

.frame-line--left {
  left: 1rem;
}

.frame-line--right {
  right: 1rem;
}

.frame-corner {
  position: absolute;
  top: 0;
  left: 0;
  width: 5rem;
  height: 5rem;
}

.frame-corner--tr {
  left: auto;
  right: 0;
  transform: scaleX(-1);
}

.frame-corner--bl {
  top: auto;
  bottom: 0;
  transform: scaleY(-1);
}

.frame-corner--br {
  top: auto;
  left: auto;
  right: 0;
  bottom: 0;
  transform: scale(-1, -1);
}
</style>
