<script setup>
const moonImage = import.meta.env.BASE_URL + "images/moon.avif";
</script>

<template>
  <section class="not-playing">
    <div class="frame" aria-hidden="true">
      <span class="frame-corner frame-corner--tl"></span>
      <span class="frame-corner frame-corner--tr"></span>
      <span class="frame-corner frame-corner--bl"></span>
      <span class="frame-corner frame-corner--br"></span>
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
  border: 0.0625rem solid rgba(214, 173, 92, 0.7);
  border-radius: 1.5rem;
  pointer-events: none;
}

.frame-corner {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  width: 7rem;
  height: 7rem;
  border-top: 0.1875rem solid #e8b84a;
  border-left: 0.1875rem solid #e8b84a;
  border-top-left-radius: 1rem;
}

.frame-corner::before {
  content: "";
  position: absolute;
  top: 0.375rem;
  left: 0.375rem;
  width: 4.5rem;
  height: 4.5rem;
  border-top: 0.0625rem solid #e8b84a;
  border-left: 0.0625rem solid #e8b84a;
  border-top-left-radius: 0.625rem;
}

.frame-corner::after {
  content: "";
  position: absolute;
  top: 1.25rem;
  left: 1.25rem;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: #f0c86e;
}

.frame-corner--tr { left: auto; right: 0.5rem; transform: scaleX(-1); }
.frame-corner--bl { top: auto; bottom: 0.5rem; transform: scaleY(-1); }
.frame-corner--br { top: auto; left: auto; right: 0.5rem; bottom: 0.5rem; transform: scale(-1, -1); }
</style>
