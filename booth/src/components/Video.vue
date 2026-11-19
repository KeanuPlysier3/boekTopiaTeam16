<script setup>
defineProps({
  player1: Boolean,
  espUsed: Boolean,
  explanation: Boolean, // false: the intro plays on the big screen, true: show how the game works
});
const emit = defineEmits(["game"]);
const videoImage = import.meta.env.BASE_URL + "images/video.avif";

const pressStartGame = () => {
  emit("game");
};

const steps = [
  {
    image: import.meta.env.BASE_URL + "explanation/answer.avif",
    title: "Raad het personage",
    text: "Lees het raadsel en tik op je antwoord.",
  },
  {
    image: import.meta.env.BASE_URL + "explanation/wand.avif",
    title: "Zwaai met je toverstaf",
    text: "Een goed antwoord wordt een spreuk.",
  },
  {
    image: import.meta.env.BASE_URL + "explanation/damage.avif",
    title: "Kijk naar het scherm",
    text: "Zie hoeveel schade je de draak doet.",
  },
];
</script>

<template>
  <div class="video-screen">
    <Transition name="fade" mode="out-in">
    <section v-if="!explanation" class="look-up">
      <div class="frame" aria-hidden="true">
        <span class="frame-corner frame-corner--tl"></span>
        <span class="frame-corner frame-corner--tr"></span>
        <span class="frame-corner frame-corner--bl"></span>
        <span class="frame-corner frame-corner--br"></span>
      </div>
      <img class="video-icon" :src="videoImage" alt="" />
      <h1>Kijk naar <br> het grote scherm</h1>
      <p>De draak komt er aan...</p>
    </section>

    <section v-else class="explanation">
      <div class="frame" aria-hidden="true">
        <span class="frame-corner frame-corner--tl"></span>
        <span class="frame-corner frame-corner--tr"></span>
        <span class="frame-corner frame-corner--bl"></span>
        <span class="frame-corner frame-corner--br"></span>
      </div>
      <h1>Laten we de draak verslaan.</h1>
      <p>Zo werkt het</p>
      <ul class="steps">
        <li v-for="(step, index) in steps" :key="step.title" class="step">
          <img :src="step.image" alt="" />
          <h2>{{ index + 1 }}. {{ step.title }}</h2>
          <p>{{ step.text }}</p>
        </li>
      </ul>

      <button v-if="player1 && !espUsed" class="action" @click="pressStartGame"><span aria-hidden="true">✦</span> Start</button>
      <p v-else-if="player1 && espUsed">Druk op de fysieke knop om het spel te starten.</p>
      <p v-else class="wait">Wacht tot speler 1 het spel start</p>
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
  background: #40244a;
  color: #fff;
  font-family: "Lora", Georgia, serif;
  text-align: center;
}

.look-up,
.explanation {
  position: relative;
  box-sizing: border-box;
  height: 100%;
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
  margin: 0;
  font-size: 1.625rem;
  color: #f4ecf6;
}

/* STEPS */
.steps {
  display: flex;
  gap: 1.5rem;
  width: 100%;
  max-width: 64rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.step {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem 1rem 1.5rem;
  border: 0.125rem solid #b996c8;
  border-radius: 1.25rem;
  background: #f6eef8;
  color: #3b2a47;
}

.step img {
  width: 100%;
  aspect-ratio: 3 / 2;
  object-fit: cover;
  border-radius: 0.75rem;
  background: #fff;
}

h2 {
  margin: 0.5rem 0 0;
  font-size: 1.375rem;
  color: #3b2a47;
}

.step p {
  font-size: 1.125rem;
  color: #5c4a68;
}

.wait {
  margin-top: 1rem;
  font-size: 1.375rem;
  font-weight: 700;
  color: #fff;
}

/* BUTTON */
.action {
  margin-top: 1rem;
  padding: 1.125rem 3.5rem;
  border: 0.125rem solid #e8b84a;
  border-radius: 999rem;
  background: linear-gradient(#4a2a60, #2a1638);
  box-shadow: 0 0 1.5rem rgba(240, 200, 110, 0.35);
  color: #f4ecf6;
  font-family: inherit;
  font-size: 1.625rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.action span {
  color: #f0c86e;
}

.action:active {
  transform: scale(0.98);
}

.action:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.375rem;
}

/* LOOK UP */

.video-icon {
  width: 17rem;
  height: auto;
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
