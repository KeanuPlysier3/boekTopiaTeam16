<script setup>
import { ref, onMounted, onUnmounted } from "vue";
defineProps({
  player1: Boolean,
  espUsed: Boolean,
  joined: Boolean, 
});

const ageOptions = ["8-10", "11-13", "14-16", "17+"];
const selectedAge = ref(null);

const emit = defineEmits(["ready", "video", "ageSelected"]);

const selectAge = (age) => {
  selectedAge.value = age;
  emit("ageSelected", age); // the server needs the age before the physical button is pressed
};

const pressReady = () => {
  emit("ready", selectedAge.value); // the screen only changes once the server confirms (joined)
};

const pressStartVideo = () => {
  emit("video");
};

</script>

<template>
  <section v-if="!joined" class="age-screen">
    <h1>Kies je leeftijdsgroep:</h1>
    <ul class="age-cards">
      <li v-for="age in ageOptions" :key="age">
        <button
          class="age-card"
          :class="{ selected: selectedAge === age }"
          @click="selectAge(age)"
        >
          {{ age }} jaar
        </button>
      </li>
    </ul>

    <button v-if="!espUsed" class="action" :disabled="!selectedAge" @click="pressReady">Klaar</button>
    <p v-else class="message">Druk op de fysieke knop om te bevestigen</p>
  </section>

  <section v-else class="age-screen">
    <div v-if="player1==true" class="message">
      <h1>Jij bent speler 1</h1>
      <p>Start het spel</p>
      <button v-if="!espUsed" class="action" @click="pressStartVideo">Start</button>
      <p v-if="espUsed">Druk op de fysieke knop om het spel te starten</p>
      
    </div>
    <div v-else class="message">
      <h1>Wacht op speler 1</h1>
      <p>Speler 1 moet het spel starten</p>
    </div>
  </section>
</template>

<style scoped>
.age-screen {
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
  gap: 32px;
  padding: 16px;
  background: #14161c;
  color: #fff;
  font-family: sans-serif;
  text-align: center;
}

.message {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

h1 {
  margin: 0;
  font-size: 40px;
}

p {
  margin: 0;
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

.action:disabled {
  background: #444;
  color: #999;
  cursor: not-allowed;
}

.age-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  width: 100%;
  max-width: 640px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.age-card {
  width: 100%;
  min-height: 140px;
  border: 4px solid transparent;
  border-radius: 8px;
  background: #23262f;
  color: #fff;
  font-size: 28px;
  font-weight: bold;
  cursor: pointer;
}

.age-card.selected {
  border-color: #3fbf7f;
}
</style>
