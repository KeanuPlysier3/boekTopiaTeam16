<script setup>
//PROPS
defineProps({
  player1: Boolean,
  espUsed: Boolean,
  explanation: Boolean,
});
const emit = defineEmits(["game"]);

//GLOBALS
const cornerImage = import.meta.env.BASE_URL + "images/Corner.svg";
const lookUpImage = import.meta.env.BASE_URL + "images/Look-up arrow.svg";

//GROUP: GAME START

//START
const pressStartGame = () => {
  emit("game");
};
</script>

<template>
  <div class="video-screen">
    <div class="frame" aria-hidden="true">
      <span class="frame__line frame__line--top"></span>
      <span class="frame__line frame__line--bottom"></span>
      <span class="frame__line frame__line--left"></span>
      <span class="frame__line frame__line--right"></span>
      <img class="frame__corner frame__corner--tl" :src="cornerImage" alt="" />
      <img class="frame__corner frame__corner--tr" :src="cornerImage" alt="" />
      <img class="frame__corner frame__corner--bl" :src="cornerImage" alt="" />
      <img class="frame__corner frame__corner--br" :src="cornerImage" alt="" />
    </div>

    <Transition name="fade" mode="out-in">
      <section v-if="!explanation" key="look-up" class="screen">
        <img class="screen__look-up" :src="lookUpImage" alt="" />
        <h1 class="screen__title screen__title--small">Kijk naar het grote scherm</h1>
      </section>

      <section v-else-if="player1" key="start" class="screen">
        <svg class="screen__play" viewBox="0 0 10 12" aria-hidden="true">
          <polygon points="0,0 10,6 0,12" />
        </svg>
        <h1>Start het spel</h1>
        <button v-if="!espUsed" class="action" @click="pressStartGame">We zijn er klaar voor!</button>
        <p v-else class="screen__hint">Druk op de knop</p>
      </section>

      <section v-else key="wait" class="screen">
        <div class="dots" aria-hidden="true">
          <span></span><span></span><span></span>
        </div>
        <h1>Speler 1 start <br> het spel</h1>
      </section>
    </Transition>
  </div>
</template>

<style scoped>
/* SCREEN */
.video-screen {
  position: fixed;
  inset: 0;
  box-sizing: border-box;
  width: 100%;
  height: 100svh;
  background:
    radial-gradient(circle at center, rgba(13, 9, 15, 0.35) 0%, rgba(37, 17, 52, 0.85) 100%),
    url("/images/background1.avif") center / cover no-repeat,
    #40244a;
  color: #fff;
  font-family: "Lora", Georgia, serif;
  text-align: center;
}

.screen {
  box-sizing: border-box;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2rem;
  padding: 3rem;
}

h1 {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-weight: 700;
  font-size: 3.5rem;
  line-height: 1.15;
  color: #ffe8af;
  text-shadow: 0 0 1.5rem rgba(255, 232, 175, 0.5);
}

.screen__title--small {
  font-family: "Lora", Georgia, serif;
  font-size: 2.25rem;
}

.screen__hint {
  margin: 0;
  font-size: 1.375rem;
  font-weight: 700;
  color: #fff;
  animation: fade-pulse 2s ease-in-out infinite;
}

/* LOOK UP */
.screen__look-up {
  width: 20rem;
  height: auto;
  animation: arrow-up 1.6s ease-in-out infinite;
}

/* PLAY */
.screen__play {
  width: 4.5rem;
  fill: #f0c86e;
  filter: drop-shadow(0 0 1rem rgba(240, 200, 110, 0.6));
  animation: play-beat 1.4s ease-in-out infinite;
}

/* DOTS */
.dots {
  display: flex;
  gap: 1rem;
}

.dots span {
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  background: #f0c86e;
  box-shadow: 0 0 0.75rem rgba(240, 200, 110, 0.6);
  animation: dot-bounce 1.2s ease-in-out infinite;
}

.dots span:nth-child(2) {
  animation-delay: 0.15s;
}

.dots span:nth-child(3) {
  animation-delay: 0.3s;
}

/* BUTTON */
.action {
  padding: 1rem 2.5rem;
  border: 0.125rem solid #e8b84a;
  border-radius: 0.75rem;
  background: #2a1838;
  box-shadow: 0 0 1.5rem rgba(240, 200, 110, 0.35);
  color: #fff;
  font-family: inherit;
  font-size: 1.5rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.action:active {
  transform: scale(0.97);
}

.action:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.375rem;
}

/* ANIMATIONS */
@keyframes arrow-up {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-1.25rem); }
}

@keyframes play-beat {
  0%, 100% { transform: scale(1); }
  15% { transform: scale(1.15); }
  30% { transform: scale(1); }
  45% { transform: scale(1.1); }
}

@keyframes dot-bounce {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.5; }
  30% { transform: translateY(-1rem); opacity: 1; }
}

@keyframes fade-pulse {
  50% { opacity: 0.5; }
}

@media (prefers-reduced-motion: reduce) {
  .screen__look-up,
  .screen__play,
  .dots span,
  .screen__hint {
    animation: none;
  }
}

/* FRAME */
.frame {
  position: absolute;
  inset: 1.25rem;
  pointer-events: none;
}

.frame__corner {
  position: absolute;
  top: 0;
  left: 0;
  width: 5rem;
  height: 5rem;
}

.frame__corner--tr {
  left: auto;
  right: 0;
  transform: scaleX(-1);
}

.frame__corner--bl {
  top: auto;
  bottom: 0;
  transform: scaleY(-1);
}

.frame__corner--br {
  top: auto;
  left: auto;
  right: 0;
  bottom: 0;
  transform: scale(-1, -1);
}

.frame__line {
  position: absolute;
  background: rgba(232, 184, 74, 0.6);
}

.frame__line--top,
.frame__line--bottom {
  left: 5rem;
  right: 5rem;
  height: 0.0625rem;
}

.frame__line--top {
  top: 1rem;
}

.frame__line--bottom {
  bottom: 1rem;
}

.frame__line--left,
.frame__line--right {
  top: 5rem;
  bottom: 5rem;
  width: 0.0625rem;
}

.frame__line--left {
  left: 1rem;
}

.frame__line--right {
  right: 1rem;
}

/* FADE */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
