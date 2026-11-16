<script setup>
import { ref } from "vue";

defineProps({ player1: Boolean, espUsed: Boolean });
const emit = defineEmits(["game"]);

const pressStartGame = () => {
  emit("game");
};

const showVideo = ref(true);

const steps = [
  {
    image: import.meta.env.BASE_URL + "explanation/answer.png",
    title: "Raad het personage",
    text: "Lees het raadsel en tik op je antwoord.",
  },
  {
    image: import.meta.env.BASE_URL + "explanation/wand.png",
    title: "Zwaai met je toverstaf",
    text: "Een goed antwoord wordt een spreuk.",
  },
  {
    image: import.meta.env.BASE_URL + "explanation/damage.png",
    title: "Kijk naar het scherm",
    text: "Zie hoeveel schade je de draak doet.",
  },
];
</script>

<template>
  <div class="video-screen">
    <section class="explanation">
      <h1>Laten we de draak verslaan.</h1>
       <p>zo werkt het</p>
      <ul class="steps">
        <li v-for="(step, index) in steps" :key="step.title" class="step">
          <img :src="step.image" alt="" />
          <h2>{{ index + 1 }}. {{ step.title }}</h2>
          <p>{{ step.text }}</p>
        </li>
      </ul>

      <button v-if="player1 && !espUsed" class="action" @click="pressStartGame">Start</button>
      <p v-else-if="player1 && espUsed">Druk op de fysieke knop om het spel te starten.</p>
      <p v-else class="wait">Wacht tot speler 1 het spel start</p>
    </section>

    <Transition name="fade">
      <div v-if="showVideo" class="overlay">
        <video
          src="/IntroExample.mp4"
          autoplay
          preload="auto"
          muted
          playsinline
          @ended="showVideo = false"
        ></video>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.video-screen,
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  box-sizing: border-box;
  width: 100%;
  height: 100svh;
}

.video-screen {
  background: #14161c;
  color: #fff;
  font-family: sans-serif;
  text-align: center;
}

.explanation {
  box-sizing: border-box;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 32px;
  padding: 16px;
}

h1 {
  margin: 0;
  font-size: 40px;
}

.steps {
  display: flex;
  gap: 20px;
  width: 100%;
  max-width: 960px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.step {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  background: #23262f;
}

.step img {
  width: 100%;
  aspect-ratio: 3 / 2;
  object-fit: cover;
  border-radius: 8px;
  background: #fff;
}

h2 {
  margin: 0;
  font-size: 22px;
}

.step p,
.wait {
  margin: 0;
  font-size: 18px;
  color: #ccc;
}

.wait {
  font-size: 22px;
}

.action {
  padding: 18px 56px;
  border: 0;
  border-radius: 8px;
  background: #3fbf7f;
  color: #000;
  font-size: 24px;
  font-weight: bold;
  cursor: pointer;
}

.overlay {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: rgba(0, 0, 0, 0.8);
}

video {
  max-width: 100%;
  max-height: 100%;
  border-radius: 8px;
}

.fade-leave-active { transition: opacity 0.5s; }
.fade-leave-to { opacity: 0; }
</style>
