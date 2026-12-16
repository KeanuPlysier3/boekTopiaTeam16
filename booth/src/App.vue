<script setup>
//IMPORTS
import { ref, computed, onMounted, onUnmounted } from "vue";
import { io } from "socket.io-client";
import {
  BOOTH_JOIN,
  UPDATE_GAME_STATE,
  GAME_STATE,
  PLAYER_READY,
  PLAYER1,
  CAST_SPELL,
  SEND_RIDDLE,
  RIDDLE_ANSWER,
  ANSWER_FEEDBACK,
  SEND_QR_DATA,
  AGE_SELECTED,
  RESET_GAME,
  TIMER_COUNT,
  PLAYERS_NUMBER,
  PASSWORD_SET,
  PASSWORD_CORRECT,
  TEAM_CHECK
} from "../../shared/events.js";
import { loadModel } from "./js/motionDetection.js";
import Waiting from "./components/Waiting.vue";
import Age from "./components/Age.vue";
import Video from "./components/Video.vue";
import Game from "./components/Game.vue";
import End from "./components/End.vue";
import NotPlaying from "./components/NotPlaying.vue";
import FeedbackPill from "./components/FeedbackToast.vue";
import PasswordScreen from "./components/PasswordScreen.vue";

//GLOBALS
const player1 = ref(false);
const joined = ref(false);
const feedback = ref(null);
const timerCount = ref(null);
const espUsed = ref(false);
const booth = ref(null);
const gameState = ref(GAME_STATE.WAITING);
const playerNumber = ref(null);
const qrCodeData = ref(null);
const teamNumber = ref(null);
const passwordScreen = ref(null);
const password = ref(null);
const riddleId = ref(Number(localStorage.getItem("riddleId")) || null);
const teamCheck = ref(false);
const connected = ref(false);
const playingBooths = ref([]);
const playing = ref([]);
const count = ref(0);

let socket;
let feedbackTimeout = null;
const FEEDBACK_TIME = 3300;

//COMPUTED AND WATCHERS
const isPlaying = computed(() => playing.value.includes(booth.value));

//GROUP: PLAYER ACTIONS

//PASSWORD
const handlePasswordCorrect = () => {
  passwordScreen.value = false;
  socket.emit(PASSWORD_CORRECT, { passwordCorrect: true });
};

//READY
const sendReady = (age) => {
  socket.emit(PLAYER_READY, { age });
};

//CAST
const castSpell = (age) => {
  socket.emit(CAST_SPELL);
};

//ANSWER
const answer = (answer) => {
  socket.emit(RIDDLE_ANSWER, { riddleId: riddleId.value, answer });
};

//GROUP: TEAM CHECK

//OPEN
const openTeamCheck = () => {
  teamCheck.value = true;
};

//CLOSE
const closeTeamCheck = () => {
  teamCheck.value = false;
  if (espUsed.value) socket.emit(TEAM_CHECK);
};

//GROUP: GAME STATE

//UPDATE
const updateGameState = (state) => {
  socket.emit(UPDATE_GAME_STATE, state);
};

//VIDEO
const setVideoState = () => {
  teamCheck.value = false;
  updateGameState(GAME_STATE.VIDEO);
};

//START
const setGameState = () => {
  updateGameState(GAME_STATE.GAME);
};

//RESET
const resetGame = () => {
  socket.emit(RESET_GAME);
};

//FORGET
const forgetRiddle = () => {
  localStorage.removeItem("riddleId");
  riddleId.value = null;
};

//LIFECYCLE
onMounted(() => {
  loadModel(); // in the background, ready before the first round
  socket = io();

  socket.on(UPDATE_GAME_STATE, (update) => {
    gameState.value = update.gameState;
    if (update.gameState !== GAME_STATE.GAME) forgetRiddle();
    if (update.gameState === GAME_STATE.WAITING) joined.value = false;
    if (update.gameState !== GAME_STATE.LOBBY) teamCheck.value = false;

    if (!update.playingBooths) return;
    playing.value = update.playingBooths;
  });

  socket.on(PASSWORD_SET, (data) => {
    password.value = data.password;
    passwordScreen.value = password.value !== null;

    teamNumber.value = data.calledNumber;
  });

  socket.on(PASSWORD_CORRECT, () => {
    let password = null;
    passwordScreen.value = password !== null;
    teamNumber.value = null;
  });

  socket.on(TEAM_CHECK, () => {
    teamCheck.value = true;
  });

  socket.on(SEND_QR_DATA, (data) => {
    qrCodeData.value = data;
  });

  socket.on(TIMER_COUNT, (data) => {
    const minutes = Math.floor(data.timerCount / 60);
    const seconds = String(data.timerCount % 60).padStart(2, "0");
    timerCount.value = `${minutes}:${seconds}`;
  });

  socket.on(PLAYERS_NUMBER, (boothNumbers) => {
    playingBooths.value = boothNumbers; // for the team check
    const index = boothNumbers.indexOf(booth.value);
    playerNumber.value = index === -1 ? null : index + 1;
  });

  //RESET LOGIC
  socket.on(RESET_GAME, () => {
    timerCount.value = null; // no old timer
    player1.value = false;
    playerNumber.value = null; // no old player number
    teamCheck.value = false; // no open popup
    playingBooths.value = []; // nobody joined yet
    joined.value = false;
    qrCodeData.value = null; // no old QR code
    clearTimeout(feedbackTimeout);
    feedback.value = null; // no old feedback pill
    playing.value = [];
    forgetRiddle(); // no old riddle
  });

  socket.on(PLAYER1, (player1Booth) => {
    player1.value = true;
  });

  socket.on(PLAYER_READY, () => {
    joined.value = true;
  });

  socket.on(SEND_RIDDLE, (data) => {
    riddleId.value = data.riddleId;
    localStorage.setItem("riddleId", data.riddleId);
  });

  socket.on(ANSWER_FEEDBACK, (data) => {
    clearTimeout(feedbackTimeout);
    feedback.value = data;
    feedbackTimeout = setTimeout(() => (feedback.value = null), FEEDBACK_TIME);
  });

  socket.on("disconnect", () => {
    connected.value = false;
  });

  socket.on("connect", () => {
    console.log(`Connected booth: ${socket.id}`);
    const saved = Number(localStorage.getItem("booth")) || null;

    socket.emit(BOOTH_JOIN, { booth: saved }, (reply) => {
      if (!reply.number) return; // all booths taken
      booth.value = reply.number;
      gameState.value = reply.gameState;
      if (reply.gameState !== GAME_STATE.GAME) forgetRiddle();
      if (reply.riddleId) {
        riddleId.value = reply.riddleId;
        localStorage.setItem("riddleId", reply.riddleId);
      }
      connected.value = true;
      localStorage.setItem("booth", reply.number);
      player1.value = reply.player1;
      playerNumber.value = reply.playerNumber ?? null;
      joined.value = reply.joined ?? false;
      espUsed.value = reply.serverSettings?.espUsed ?? false;

      if (!reply.playingBooths) return;
      playing.value = reply.playingBooths;
    });
  });
});

onUnmounted(() => socket.disconnect());
</script>

<template>
  <main>
    <Transition name="fade" mode="out-in">
      <Waiting v-if="gameState === GAME_STATE.WAITING" :booth="booth" />

      <PasswordScreen
        v-else-if="passwordScreen && gameState === GAME_STATE.LOBBY"
        :password="password"
        :teamNumber="teamNumber"
        @handlePasswordCorrect="handlePasswordCorrect"
      />

      <Age
        v-else-if="gameState === GAME_STATE.LOBBY"
        :player1="player1"
        :joined="joined"
        :booth="booth"
        :espUsed="espUsed"
        :playerNumber="playerNumber"
        :teamCheck="teamCheck"
        :playingBooths="playingBooths"
        @video="setVideoState"
        @openTeamCheck="openTeamCheck"
        @closeTeamCheck="closeTeamCheck"
        @ready="(age) => sendReady(age)"
        @ageSelected="(age) => espUsed && socket.emit(AGE_SELECTED, { age })"
      />
      <NotPlaying v-else-if="!isPlaying" />

      <Video
        v-else-if="gameState === GAME_STATE.VIDEO || gameState === GAME_STATE.EXPLANATION"
        :explanation="gameState === GAME_STATE.EXPLANATION"
        :player1="player1"
        :espUsed="espUsed"
        @game="setGameState"
      />

      <Game
        v-else-if="gameState === GAME_STATE.GAME"
        :riddleId="riddleId"
        :player1="player1"
        :playerNumber="playerNumber"
        :booth="booth"
        :timerCount="timerCount"
        :feedbackShowing="feedback !== null"
        :connected="connected"
        @castSpell="castSpell"
        @answer="answer"
      />

      <End
        v-else-if="gameState === GAME_STATE.END"
        :qrData="qrCodeData"
        :booth="booth"
        :playerNumber="playerNumber"
        @reset="resetGame"
      />
    </Transition>

    <Transition name="toast">
      <FeedbackPill
        v-if="feedback"
        :key="feedback.riddleId"
        :riddleId="feedback.riddleId"
        :correct="feedback.correct"
        :booth="booth"
      />
    </Transition>
  </main>
</template>

<style scoped>
main {
  font-family: sans-serif;
  text-align: center;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.3s, transform 0.3s;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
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

button {
  padding: 24px 48px;
  font-size: 24px;
}
</style>
