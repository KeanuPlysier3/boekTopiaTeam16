<script setup>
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
import Waiting from "./components/waiting.vue";
import Age from "./components/Age.vue";
import Video from "./components/Video.vue";
import Game from "./components/Game.vue";
import End from "./components/End.vue";
import NotPlaying from "./components/NotPlaying.vue";
import FeedbackPill from "./components/FeedbackToast.vue";
import PasswordScreen from "./components/PasswordScreen.vue";
// io.to(booths[player.boothNumber]).emit(SEND_RIDDLE, { riddleId: riddle.id });

let socket;
const player1 = ref(false);
const joined = ref(false); // true once the server confirms this booth joined the round (Klaar or physical button)
const feedback = ref(null);
let feedbackTimeout = null;
const FEEDBACK_TIME = 3300; // same as the end of the animation in FeedbackToast.vue
const timerCount = ref(null);
const espUsed = ref(false);
const booth = ref(null);
const gameState = ref(GAME_STATE.WAITING);
const playerNumber = ref(null); // the number of this booth in the current game, e.g. 1 for the first booth that joined
const QRCodeData = ref(null);
const teamNumber = ref(null);
const passwordScreen = ref(null);
const password = ref(null);
// a refreshed booth picks up its riddle again, until the server sends a new one
const riddleId = ref(Number(localStorage.getItem("riddleId")) || null);
const teamCheck = ref(false); // the "Iedereen klaar?" popup for player 1
const playingBooths = ref([]); // booth numbers that joined this round, in join order

const playing = ref([]);
const isPlaying = computed(() => playing.value.includes(booth.value));

const forgetRiddle = () => {
  localStorage.removeItem("riddleId");
  riddleId.value = null;
};

const handlePasswordCorrect = () => {
  passwordScreen.value = false;
  socket.emit(PASSWORD_CORRECT, { passwordCorrect: true });
};

const sendReady = (age) => {
  socket.emit(PLAYER_READY, { age });
};

const castSpell = (age) => {
  socket.emit(CAST_SPELL);
};

const answer = (answer) => {
  socket.emit(RIDDLE_ANSWER, { riddleId: riddleId.value, answer });
};
const setVideoState = () => {
  teamCheck.value = false;
  updateGameState(GAME_STATE.VIDEO);
};

//TEAM CHECK
const openTeamCheck = () => {
  teamCheck.value = true;
};

const closeTeamCheck = () => {
  teamCheck.value = false;
  if (espUsed.value) socket.emit(TEAM_CHECK); // the server resets its popup flag, so the next press opens it again
};

const resetGame = () => {
  socket.emit(RESET_GAME);
};

const setGameState = () => {
  updateGameState(GAME_STATE.GAME);
};

const updateGameState = (state) => {
  socket.emit(UPDATE_GAME_STATE, state);
};

onMounted(() => {
  socket = io();

  socket.on(UPDATE_GAME_STATE, (update) => {
    gameState.value = update.gameState;
    if (update.gameState !== GAME_STATE.GAME) forgetRiddle();
    if (update.gameState === GAME_STATE.WAITING) joined.value = false; // a new round starts from the age screen
    if (update.gameState !== GAME_STATE.LOBBY) teamCheck.value = false; // the popup only exists in the lobby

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

  // first press on the physical button: the server asks player 1 to check the team
  socket.on(TEAM_CHECK, () => {
    teamCheck.value = true;
  });

  socket.on(SEND_QR_DATA, (data) => {
    QRCodeData.value = data;
  });

  socket.on(TIMER_COUNT, (data) => {
    const minutes = Math.floor(data.timerCount / 60);
    const seconds = String(data.timerCount % 60).padStart(2, "0");
    timerCount.value = `${minutes}:${seconds}`;
  });

  socket.on(PLAYERS_NUMBER, (boothNumbers) => {
    playingBooths.value = boothNumbers; // for the team check
    const index = boothNumbers.indexOf(booth.value); // -1 if this booth isn't playing
    playerNumber.value = index === -1 ? null : index + 1;
  });

  //RESET LOGIC
  socket.on(RESET_GAME, () => {
    timerCount.value = null; // no old timer
    player1.value = false; // the server sends PLAYER1 again to whoever joins first
    playerNumber.value = null; // no old player number
    teamCheck.value = false; // no open popup
    playingBooths.value = []; // nobody joined yet
    joined.value = false; // back to the age screen
    QRCodeData.value = null; // no old QR code
    clearTimeout(feedbackTimeout);
    feedback.value = null; // no old feedback pill
    playing.value = []; // nobody plays until they join
    forgetRiddle(); // no old riddle
  });

  socket.on(PLAYER1, (player1Booth) => {
    player1.value = true;
  });

  // the server confirms this booth joined, also after a physical button press
  socket.on(PLAYER_READY, () => {
    joined.value = true;
  });

  socket.on(SEND_RIDDLE, (data) => {
    riddleId.value = data.riddleId; // data.riddleId is the number from the server, riddleId is our ref
    localStorage.setItem("riddleId", data.riddleId); // the new one replaces the old one
  });

  socket.on(ANSWER_FEEDBACK, (data) => {
    clearTimeout(feedbackTimeout); // stop the old timer, if there is one
    feedback.value = data;
    feedbackTimeout = setTimeout(() => (feedback.value = null), FEEDBACK_TIME);
  });

  socket.on("connect", () => {
    console.log(`Connected booth: ${socket.id}`);
    const saved = Number(localStorage.getItem("booth")) || null; // number from an earlier visit

    socket.emit(BOOTH_JOIN, { booth: saved }, (reply) => {
      if (!reply.number) return; // all booths taken
      booth.value = reply.number;
      gameState.value = reply.gameState;
      if (reply.gameState !== GAME_STATE.GAME) forgetRiddle(); // e.g. after a server restart: no old riddle from a past game
      localStorage.setItem("booth", reply.number);
      player1.value = reply.player1;
      playerNumber.value = reply.playerNumber ?? null; // a refreshed booth gets its number back
      joined.value = reply.joined ?? false; // a refreshed booth that already joined skips the age screen
      espUsed.value = reply.serverSettings?.espUsed ?? false; // physical button or the Klaar button

      if (!reply.playingBooths) return;
      playing.value = reply.playingBooths;
    });
  });
});

onUnmounted(() => socket.disconnect());
const count = ref(0);
</script>

<template>
  <main>
    <Transition name="fade" mode="out-in">
      <Waiting v-if="gameState === GAME_STATE.WAITING" :booth="booth" />

      <PasswordScreen
        v-else-if="passwordScreen && gameState === GAME_STATE.LOBBY"
        :password="password"
        :team-number="teamNumber"
        @handle-password-correct="handlePasswordCorrect"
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
        @castSpell="castSpell"
        @answer="answer"
      />

      <End
        v-else-if="gameState === GAME_STATE.END"
        :qrData="QRCodeData"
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

/* TOAST TRANSITION: Vue adds these classes while the pill appears and disappears */
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.3s, transform 0.3s;
}

/* start (enter) and end (leave) state: invisible and a bit higher.
   translateX(-50%) stays, because the pill uses it to stay centred */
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
