<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { io } from "socket.io-client";
import { BOOTH_JOIN, UPDATE_GAME_STATE, GAME_STATE, PLAYER_READY, PLAYER1 } from "../../shared/events.js";
import Waiting from "./components/waiting.vue";
import Age from "./components/Age.vue";

let socket;
let player1 = ref(false);

const booth = ref(null);
const gameState = ref(GAME_STATE.WAITING);

const sendReady = (age) => {
  socket.emit(PLAYER_READY, { age });
};

onMounted(() => {
  socket = io();

  socket.on(UPDATE_GAME_STATE, (update) => {
    gameState.value = update.gameState;
  });

  socket.on(PLAYER1, () => {
    player1.value = true;
  });

  socket.on("connect", () => {
    console.log(`Connected booth: ${socket.id}`);
    const saved = Number(localStorage.getItem("booth")) || null; // number from an earlier visit

    socket.emit(BOOTH_JOIN, { booth: saved }, (reply) => {
      if (!reply.number) return; // all booths taken
      booth.value = reply.number;
      gameState.value = reply.gameState;
      localStorage.setItem("booth", reply.number);
    });
  });
});


onUnmounted(() => socket.disconnect());
const count = ref(0);
</script>

<template>
  <main>
    <Waiting v-if="gameState === GAME_STATE.WAITING" :booth="booth" />
    <Age v-else-if="gameState === GAME_STATE.LOBBY" :player1="player1" @ready="(age) => sendReady(age)" />
  </main>
</template>

<style scoped>
main {
  font-family: sans-serif;
  text-align: center;
}

button {
  padding: 24px 48px;
  font-size: 24px;
}
</style>
