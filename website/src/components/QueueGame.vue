<script setup>
import { recognize, SYMBOLS } from "../../scripts/recognizer.js";
import { computed, onUnmounted, ref, watch } from "vue";
import Heart from "./Heart.vue";

const BASE = import.meta.env.BASE_URL; // "/" locally, "/bookTopiaTeam16/" on GitHub Pages

// the place in the queue, from QueueGameFrame
const props = defineProps({
  ticketNumber: { type: Number, default: null },
  nowServing: { type: Number, default: null },
  turn: { type: String, required: true },
  error: { type: String, default: null },
  timer: { type: String, default: null },
  password: { type: String, default: null }, // shown on the "Jullie beurt!" screen
});

const emit = defineEmits(["setStep"]); // QueueGameFrame decides which step is shown

//GLOBALS
const QUEUE_STEP = 4; // the number screen in QueueGameFrame
const SIZE = 100; //BOOK SIZE

let firstTime = localStorage.getItem("firstTime") !== "false";
const BASE_SPEED = 60; // speed at score 0
const DEMO_FALL_SPEED = 400; // speed of the demo book
const SPEED_STEP = 10; // extra speed per point
const MAX_SPEED = 300; // never faster than this
const ROUND_STEP = 60; // extra base speed per full circle
let round = 0; // how many full circles are done
let turnStartScore = 0; // the score when this turn started


const TURN_TIME = 30000; // how long one player plays, in milliseconds
let switchTimer = null;
let switchTimeLeft = 0; // what is left of the turn, when it pauses
let switchStartedAt = 0;
const turnId = ref(0); // restarts the ring animation

let frameId = null;
let lastTime = 0;

const EFFECT_TIME = 0.6; // seconds
let savedEffects = [];

let amountOfPlayers = ref(1);
let currentPlayer = ref(1);
const nextPlayerNumber = computed(() =>
  currentPlayer.value === amountOfPlayers.value ? 1 : currentPlayer.value + 1
);

const choosing = ref(true); // the player selection is open
const explaining = ref(false); // "Zo werkt het" is open
const feedbackId = ref(0); // restarts the feedback animation

const demo = ref("off"); // off, fall, draw, done
const playerSwitch = ref(false);
const paused = ref(false); // the pause menu is open

const ourTurn = computed(() => props.turn === "now"); // the group has to go to the installation
const groupsBefore = computed(() => props.ticketNumber - props.nowServing);
const gamePaused = computed(
  () =>
    choosing.value ||
    explaining.value ||
    demo.value !== "off" ||
    playerSwitch.value ||
    paused.value ||
    hearts.value <= 0 ||
    ourTurn.value
);

const score = ref(0);
let onScreenBooks = [];

const gameDisplay = ref(null);
const drawPad = ref(null); // the books land on top of this
let ctx2 = null;

const canvas = ref(null);
let ctx = null;
const status = ref("idle");
const message = ref("Teken een symbool");
const hearts = ref(3);

const characters = [
  { amount: 1, image: BASE + "gameAssets/character-triangle.avif", alt: "triangle" },
  { amount: 2, image: BASE + "gameAssets/character-circle.avif", alt: "circle" },
  { amount: 3, image: BASE + "gameAssets/character-square.avif", alt: "square" },
  { amount: 4, image: BASE + "gameAssets/character-diamond.avif", alt: "diamond" },
];

const books = [
  { name: "line", image: BASE + "gameAssets/UI/verticalLine.avif" },
  { name: "dash", image: BASE + "gameAssets/UI/horizontalLine.avif" },
  { name: "caret", image: BASE + "gameAssets/UI/up.avif" },
  { name: "v", image: BASE + "gameAssets/UI/down.avif" },
  { name: "lightning", image: BASE + "gameAssets/UI/lightning.avif" },
];

let points = [];
let drawing = false;

//SHARP LINES
const resize = () => {
  const ratio = window.devicePixelRatio || 1; //devicePixel per CSS pixel
  canvas.value.width = canvas.value.clientWidth * ratio; //more pixels than CSS pixels
  canvas.value.height = canvas.value.clientHeight * ratio;

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0); //set to 1:1 with new devicePixelRatio

  //PLAY AREA
  gameDisplay.value.width = gameDisplay.value.clientWidth * ratio;
  gameDisplay.value.height = gameDisplay.value.clientHeight * ratio;
  ctx2.setTransform(ratio, 0, 0, ratio, 0, 0);

  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#f0c86e";
};

const clear = () => {
  ctx.clearRect(0, 0, canvas.value.width, canvas.value.height);
  points = [];
  status.value = "idle";
  message.value = "Teken een symbool";
};

//SMOOTH LINE
const drawSegment = () => {
  const n = points.length;
  if (n < 3) return;
  const a = points[n - 3],
    b = points[n - 2],
    c = points[n - 1];
  ctx.beginPath();
  ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2); //set pen position

  ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2); //draw a curve to the midpoint of b and c, with b as control point (attracts the curve to b)
  ctx.stroke();
};

//START
const start = (event) => {
  clear();
  drawing = true;
  canvas.value.setPointerCapture(event.pointerId); //this finger belongs to this canvas until it is lifted
  points.push({ x: event.offsetX, y: event.offsetY });
};

//MOVE
const move = (event) => {
  if (!drawing) return;
  points.push({ x: event.offsetX, y: event.offsetY });
  drawSegment();
};

//END
const finish = () => {
  if (!drawing) return;
  drawing = false;
  const result = recognize(points);
  if (!result) return clear(); // just a tap

  const best = result.dollar;

  saveBook(best.name);

  status.value = best.name ? "good" : "bad";
  message.value = best.name ? `${SYMBOLS[best.name]} herkend` : "Niet herkend";
  feedbackId.value++;
};

//NO SCROLLING
const blockScroll = (event) => event.preventDefault();

//GAME DISPLAY
//LOAD IMAGES
const bookImages = Object.fromEntries(
  books.map((book) => {
    const img = new Image();
    img.src = book.image;
    return [book.name, img];
  })
);

//SAVE EFFECT
const drawSavedEffects = (seconds) => {
  savedEffects.forEach((effect) => {
    effect.age += seconds;
    const progress = Math.min(effect.age / EFFECT_TIME, 1); // 0 = just saved, 1 = done
    const centreX = effect.x + SIZE / 2;
    const centreY = effect.y + SIZE / 2 - progress * 30; // floats up a little
    const size = SIZE * (1 + progress * 0.6);

    ctx2.save();
    ctx2.globalAlpha = 1 - progress;

    ctx2.shadowColor = "#fbdc9b";
    ctx2.shadowBlur = 30; // golden glow around the book
    ctx2.drawImage(
      bookImages[effect.name],
      centreX - size / 2,
      centreY - size / 2,
      size,
      size
    );

    ctx2.restore(); // alpha and shadow only for this effect
  });

  savedEffects = savedEffects.filter((effect) => effect.age < EFFECT_TIME);
};

const saveBook = (name) => {
  if (!name) return;

  if (onScreenBooks.some((book) => book.name === name)) {
    score.value++;
  }

  onScreenBooks
    .filter((book) => book.name === name)
    .forEach((book) => savedEffects.push({ ...book, age: 0 })); // remember where it was
  onScreenBooks = onScreenBooks.filter((book) => book.name !== name);
};

const spawnBook = () => {
  const book = books[Math.floor(Math.random() * books.length)];
  const x = Math.random() * (gameDisplay.value.clientWidth - SIZE);
  onScreenBooks.push({ name: book.name, x, y: -SIZE });
};

//GAME LOOP
const gameLoop = (time) => {
  const seconds = lastTime ? Math.min((time - lastTime) / 1000, 0.1) : 0; //TIME BETWEEN FRAMES, never a big jump
  lastTime = time;

  const { clientWidth: width, clientHeight: height } = gameDisplay.value;
  ctx2.clearRect(0, 0, width, height);

  const last = onScreenBooks[onScreenBooks.length - 1];
  if (demo.value === "off" && onScreenBooks.length < 3 && (!last || last.y > SIZE * 1.5))
    spawnBook();

  const paused = gamePaused.value && demo.value !== "fall";
  const turnScore = score.value - turnStartScore;
  const baseSpeed = BASE_SPEED + round * ROUND_STEP;
  const speed = paused ? 0 : Math.min(baseSpeed + turnScore * SPEED_STEP, MAX_SPEED);
  const fallSpeed = demo.value === "fall" ? DEMO_FALL_SPEED : speed;

  onScreenBooks.forEach((book) => {
    book.y += fallSpeed * seconds;
    ctx2.drawImage(bookImages[book.name], book.x, book.y, SIZE, SIZE);
  });

  // the demo book is low enough: freeze and show the drawing
  if (demo.value === "fall" && onScreenBooks[0].y > drawPad.value.offsetTop / 2)
    demo.value = "draw";

  drawSavedEffects(seconds);

  const floor = drawPad.value.offsetTop; // the top edge of the drawing pad
  const stillFalling = onScreenBooks.filter((book) => book.y <= floor);

  hearts.value -= onScreenBooks.length - stillFalling.length;
  onScreenBooks = stillFalling;

  frameId = requestAnimationFrame(gameLoop);
};

//TURNS
const startTurn = () => {
  clearTimeout(switchTimer); // never two timers at the same time
  switchTimeLeft = 0;
  turnStartScore = score.value;
  clear();
  drawing = false;
  playerSwitch.value = false;
  hearts.value = 3;
  onScreenBooks = [];
  savedEffects = [];

  turnId.value++;

  if (amountOfPlayers.value === 1) return; // nobody to switch with
  startSwitchTimer(TURN_TIME);
};

const startSwitchTimer = (time) => {
  clearTimeout(switchTimer);
  switchTimeLeft = time;
  switchStartedAt = Date.now();
  switchTimer = setTimeout(() => {
    switchTimer = null;
    if (hearts.value > 0) playerSwitch.value = true;
  }, time);
};

//OUR TURN: THE GAME WAITS
watch(ourTurn, (isOurTurn) => {
  if (isOurTurn && switchTimer) {
    clearTimeout(switchTimer);
    switchTimer = null;
    switchTimeLeft -= Date.now() - switchStartedAt; // keep the rest for later
  } else if (!isOurTurn && switchTimeLeft > 0 && !playerSwitch.value && !paused.value && hearts.value > 0) {
    startSwitchTimer(switchTimeLeft);
  }
});

//PAUSE: same as our turn, the switch timer keeps the time that is left
const pauseGame = () => {
  paused.value = true;
  if (!switchTimer) return;
  clearTimeout(switchTimer);
  switchTimer = null;
  switchTimeLeft -= Date.now() - switchStartedAt;
};

const resumeGame = () => {
  paused.value = false;
  if (switchTimeLeft > 0 && !ourTurn.value) startSwitchTimer(switchTimeLeft);
};

const nextPlayer = () => {
  if (nextPlayerNumber.value === 1) round++; // everyone has played
  currentPlayer.value = nextPlayerNumber.value;
  startTurn();
};

const newGame = () => {
  currentPlayer.value = 1;
  round = 0;
  score.value = 0;
  startTurn();
};

//INITIALIZE
const play = () => {
  ctx = canvas.value.getContext("2d");
  ctx2 = gameDisplay.value.getContext("2d");

  resize();
  window.addEventListener("resize", resize);

  canvas.value.addEventListener("pointerdown", start);
  canvas.value.addEventListener("pointermove", move);

  canvas.value.addEventListener("pointerup", finish);
  canvas.value.addEventListener("pointercancel", finish);

  document.addEventListener("touchmove", blockScroll, { passive: false });

  frameId = requestAnimationFrame(gameLoop);
};

//DEMO
const checkInstructionsNeeded = () => {
  choosing.value = false;

  if (firstTime) {
    explaining.value = true; // first "Zo werkt het", then the demo
  } else {
    play();
    startTurn();
  }
};

const startDemo = () => {
  explaining.value = false;
  play(); // the demo runs in the real game
  demo.value = "fall";
  onScreenBooks.push({
    name: "caret",
    x: gameDisplay.value.clientWidth / 2 - SIZE / 2,
    y: -SIZE,
  });
};

// the line is drawn
const finishDemo = () => {
  saveBook("caret"); // the book disappears, like in the game
  score.value = 0; // the demo doesn't count
  demo.value = "done";
};

const startAfterDemo = () => {
  localStorage.setItem("firstTime", "false"); // only when they have seen it
  demo.value = "off";
  startTurn(); // the time starts after the demo
};

//UNMOUNT
//BACK TO THE QUEUE
const goToQueue = () => {
  emit("setStep", QUEUE_STEP);
};

onUnmounted(() => {
  clearTimeout(switchTimer);
  cancelAnimationFrame(frameId); // stop the game loop
  window.removeEventListener("resize", resize);
  document.removeEventListener("touchmove", blockScroll);
});
</script>

<template>
  <div>
    <section v-if="ourTurn" class="our_turn">
      <h2 class="our_turn__title">
        <span class="our_turn__team">Team {{ ticketNumber }}</span>
        Jullie beurt!
      </h2>
      <div class="switch__divider" aria-hidden="true">
        <span></span><img :src="BASE + 'images/Star.svg'" alt="" /><span></span>
      </div>
      <img class="our_turn__dragon" :src="BASE + 'images/dragonHead.avif'" alt="" />
      <p class="our_turn__go">Ga naar de installatie!</p>
      <div class="our_turn__info">
        <p v-if="timer" class="our_turn__item">
          <img class="our_turn__icon" :src="BASE + 'images/HourGlassGold.svg'" alt="" />
          Tijd om een spel te starten
          <strong>{{ timer }}</strong>
        </p>
        <p v-if="password" class="our_turn__item">
          <svg class="our_turn__icon our_turn__key" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="8" cy="8" r="5" />
            <path d="M11.5 11.5L21 21M17 17l2.5-2.5M14.5 14.5l2-2" />
          </svg>
          Wachtwoord
          <strong>{{ password }}</strong>
        </p>
      </div>
    </section>
    <section v-else-if="hearts <= 0" class="game_over">
      <svg class="game_over__heart" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21S2 13.5 2 7.5A5 5 0 0 1 12 6a5 5 0 0 1 10 1.5C22 13.5 12 21 12 21z" />
      </svg>
      <h2 class="overlay__title">Alle harten zijn op</h2>
      <p class="overlay__text">Jullie score: {{ score }}</p>
      <p v-if="turn === 'waiting'" class="overlay__text">Nog {{ ticketNumber - nowServing }} groepen voor jullie</p>

      <button class="start start--again" type="button" @click="newGame">
        <svg class="start__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 3l16 9-16 9z" />
        </svg>
        Opnieuw
      </button>
      <button class="start start--stop start--quit" type="button" @click="goToQueue">
        <svg class="start__icon" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2" />
        </svg>
        Stoppen
      </button>
    </section>

    <section v-else-if="playerSwitch" class="player_switch">
      <h2 class="switch__title">
        <span class="switch__small">Geef door aan</span>
        Speler {{ nextPlayerNumber }}
      </h2>
      <div class="switch__divider" aria-hidden="true">
        <span></span><img :src="BASE + 'images/Star.svg'" alt="" /><span></span>
      </div>
      <p class="overlay__text">Speler {{ nextPlayerNumber }} neemt over</p>
      <p class="number number--switch" :class="`number--${nextPlayerNumber}`" aria-hidden="true">{{ nextPlayerNumber }}</p>
      <div class="pass" aria-hidden="true">
        <svg class="pass__arrow" viewBox="0 0 153 50">
          <path d="M4 8C50 44 103 44 146 8M146 8l-12 1M146 8l-2 12" />
        </svg>
        <span class="pass__phone"></span>
      </div>

      <p v-if="turn === 'waiting'" class="overlay__text">Nog {{ ticketNumber - nowServing }} groepen voor jullie</p>

      <button class="start start--again" type="button" @click="nextPlayer">
        <svg class="start__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 3l16 9-16 9z" />
        </svg>
        Speler {{ nextPlayerNumber }}
      </button>
      <button class="start start--stop start--quit" type="button" @click="goToQueue">
        <svg class="start__icon" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2" />
        </svg>
        Stoppen
      </button>
    </section>

    <section v-else-if="paused" class="player_switch">
      <h2 class="switch__title">Gepauzeerd</h2>
      <div class="switch__divider" aria-hidden="true">
        <span></span>
        <svg class="switch__pause" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
        <span></span>
      </div>
      <button class="start start--again" type="button" @click="resumeGame">
        <svg class="start__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 3l16 9-16 9z" />
        </svg>
        Speler {{ currentPlayer }}
      </button>
      <button class="start start--stop start--quit" type="button" @click="goToQueue">
        <svg class="start__icon" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2" />
        </svg>
        Stoppen
      </button>
    </section>
    <section v-else-if="choosing" class="player_selection">
      <button class="back" type="button" @click="goToQueue">← Terug</button>
      <h2 class="player_selection__title">Met hoeveel spelen jullie?</h2>
      <div class="player_selection__divider" aria-hidden="true">
        <span></span><img :src="BASE + 'images/Star.svg'" alt="" /><span></span>
      </div>
      <p class="player_selection__text">Spelers wisselen elke {{ TURN_TIME / 1000 }} seconden.</p>
      <ul class="player_selection__list">
        <li v-for="(character, index) in characters" :key="index">
          <button
            @click="amountOfPlayers = character.amount"
            class="amount"
            :class="{ active: amountOfPlayers >= character.amount }"
            type="button"
            :aria-label="`${character.amount} ${character.amount === 1 ? 'speler' : 'spelers'}`"
          >
            {{ character.amount }}
          </button>
          <span class="amount__label" :class="{ active: amountOfPlayers >= character.amount }" aria-hidden="true">Speler {{ character.amount }}</span>
        </li>
      </ul>
      <button class="start start--gold" type="button" @click="checkInstructionsNeeded">
        <svg class="start__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 3l16 9-16 9z" />
        </svg>
        Start minigame
      </button>
    </section>

    <section v-else-if="explaining" class="explain">
      <h2 class="overlay__title">Zo werkt het</h2>
      <ul class="explain__list">
        <li v-if="amountOfPlayers > 1" class="explain__item">
          <span class="explain__icon" aria-hidden="true">
            <span class="dot dot--1">1</span>
            <svg class="explain__arrow" viewBox="0 0 24 24"><path d="M4 12h15M14 7l5 5-5 5" /></svg>
            <span class="dot dot--2">2</span>
          </span>
          Om de beurt: na {{ TURN_TIME / 1000 }} seconden geef je de gsm door
        </li>
        <li class="explain__item">
          <span class="explain__icon" aria-hidden="true">
            <span class="explain__book"></span>
            <span class="explain__book"></span>
            <span class="explain__book"></span>
          </span>
          Samen zoveel mogelijk boeken redden
        </li>
        <li class="explain__item">
          <span class="explain__icon" aria-hidden="true">
            <svg v-for="n in 3" :key="n" class="explain__heart" viewBox="0 0 24 24">
              <path d="M12 21S2 13.5 2 7.5A5 5 0 0 1 12 6a5 5 0 0 1 10 1.5C22 13.5 12 21 12 21z" />
            </svg>
          </span>
          Elke speler begint met 3 harten
        </li>
      </ul>
      <button class="start" type="button" @click="startDemo">
        <svg class="start__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 3l16 9-16 9z" />
        </svg>
        Speel de mini-game
      </button>
    </section>

    <Transition name="fade">
      <section v-if="demo !== 'off'" class="instructions">
        <h2 class="visually-hidden">Instructies</h2>

        <div v-if="demo === 'draw'" class="instructions__draw">
          <p class="instructions__title">Teken!</p>
          <svg class="instructions__drawing" viewBox="0 0 40 50" aria-hidden="true">
            <path
              class="instructions__line"
              pathLength="1"
              d="M6 44L20 6l14 38"
              @animationend="finishDemo"
            />
            <circle class="instructions__finger" r="3" />
          </svg>
        </div>

        <button
          v-else-if="demo === 'done'"
          class="instructions__start"
          type="button"
          @click="startAfterDemo"
        >
          Tik om te spelen
        </button>
      </section>
    </Transition>

    <section class="game" :class="{ 'game--demo': demo === 'draw' || demo === 'done' }">
      <section class="game-top">
        <h2 class="visually-hidden">Game</h2>
        <p v-if="turn === 'waiting' && groupsBefore === 1" class="almost">
          Bijna jullie beurt
          <span class="almost__hint">Ga al richting de installatie</span>
        </p>
        <button class="pause" type="button" aria-label="Pauze" @click="pauseGame">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
        </button>
        <canvas ref="gameDisplay" id="game-display" class="game-display"></canvas>
        <div class="hud">
          <p class="visually-hidden" aria-live="polite">
            Speler {{ currentPlayer }} is aan de beurt<template v-if="amountOfPlayers > 1">, daarna speler {{ nextPlayerNumber }}</template>
          </p>
          <ul class="players" :class="{ 'players--paused': gamePaused }" aria-hidden="true">
            <li class="dot dot--big" :class="`dot--${currentPlayer}`">
              {{ currentPlayer }}
              <svg v-if="amountOfPlayers > 1" :key="turnId" class="ring" viewBox="0 0 48 48">
                <circle class="ring__fill" cx="24" cy="24" r="22" pathLength="1" :style="{ animationDuration: `${TURN_TIME}ms` }" />
              </svg>
            </li>
            <li v-if="amountOfPlayers > 1" class="dot dot--small" :class="`dot--${nextPlayerNumber}`">
              {{ nextPlayerNumber }}
            </li>
          </ul>
          <ul class="hearts">
            <Heart :hearts="hearts" :minShowHeart="1" :noHeart="0" />
            <Heart :hearts="hearts" :minShowHeart="2" :noHeart="1" />
            <Heart :hearts="hearts" :minShowHeart="3" :noHeart="2" />
          </ul>
          <Transition name="swap" mode="out-in">
            <div :key="currentPlayer" class="character-spot" :class="`character-spot--${currentPlayer}`">
              <img
                v-if="characters[currentPlayer - 1]"
                :key="score"
                class="character"
                :class="{ 'character--bounce': score > 0 }"
                :src="characters[currentPlayer - 1].image"
                :alt="characters[currentPlayer - 1].alt"
              />
            </div>
          </Transition>
        </div>
        <p
          :key="feedbackId"
          class="label"
          :class="{ 'label--good': status === 'good', 'label--bad': status === 'bad' }"
          aria-live="polite"
        >
          {{ status === "idle" ? "" : message }}
        </p>
        <p class="book-score">
          <span class="visually-hidden">Geredde boeken:</span> {{ score }}
        </p>
      </section>

      <section ref="drawPad" class="game-bottom">
        <span class="corner corner--tl" aria-hidden="true"></span>
        <span class="corner corner--tr" aria-hidden="true"></span>
        <span class="corner corner--bl" aria-hidden="true"></span>
        <span class="corner corner--br" aria-hidden="true"></span>
        <h2 class="draw-title">Teken de vorm op het boek:</h2>
        <canvas ref="canvas" id="canvas" class="canvas"></canvas>
      </section>
    </section>
  </div>
</template>

<style scoped>
/* PLAYER SELECTION */
.player_selection {
  position: fixed;
  inset: 0;
  z-index: 1;
  width: min(100%, 40rem);
  margin: 0 auto;
  padding: 4rem 1.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background:
    linear-gradient(rgb(28 14 46 / 55%), rgb(28 14 46 / 90%)),
    #2b1a4d url("/images/UI/QueueGameBackground.avif") center / cover no-repeat;
  color: #fff8e0;
  text-align: center;
}

.player_selection__title {
  max-width: 18rem;
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-size: clamp(1.5rem, 7vw, 2rem);
  font-weight: 700;
  line-height: 1.25;
  color: #fbd283;
}

.player_selection__divider {
  width: min(100%, 13rem);
  margin-top: 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.player_selection__divider span {
  flex: 1;
  height: 0.0625rem;
  background: rgb(232 184 74 / 70%);
}

.player_selection__divider img {
  width: 1.25rem;
}

.player_selection__text {
  margin: 3.5rem 0 0;
  font-weight: 700;
}

.player_selection__list {
  margin: 2.25rem 0 0;
  padding: 0;
  display: flex;
  gap: 1rem;
  list-style: none;
}

.player_selection__list li {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.amount__label {
  font-size: 0.875rem;
  font-weight: 700;
  opacity: 0.6;
}

.amount__label.active {
  color: #fbd283;
  opacity: 1;
}

.player_selection .start {
  position: absolute;
  white-space: nowrap;
  bottom: 7svh;
  left: 50%;
  transform: translateX(-50%);
}

/* BACK */
.back {
  position: absolute;
  top: 1.5rem;
  left: 1.25rem;
  padding: 0.5rem;
  border: 0;
  background: none;
  color: #fff8e0;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.back:focus-visible {
  outline: 0.1875rem solid #fff;
  outline-offset: 0.1875rem;
}

/* GAME OVERLAYS */
.game_over,
.player_switch,
.our_turn,
.explain {
  position: fixed;
  inset: 0;
  z-index: 1;
  width: min(100%, 40rem);
  margin: 0 auto;
  padding: 2rem 1.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: safe center;
  overflow-y: auto;
  background: rgb(28 14 46 / 80%);
  color: #fff8e0;
  text-align: center;
}

.player_switch,
.our_turn {
  background: rgb(28 14 46 / 92%);
}

.overlay__title {
  margin: 0;
  font-size: clamp(1.25rem, 6.4vw, 1.75rem);
  font-weight: 700;
  line-height: 1.3;
  color: #fff0c4;
}

.overlay__text {
  margin: 0;
  font-size: 1.0625rem;
}

.overlay__text + .start {
  margin-top: 1.75rem;
}

.our_turn {
  z-index: 2;
}

.explain {
  justify-content: space-between;
  padding-top: 18svh;
  padding-bottom: 7svh;
}

/* OUR TURN */
.our_turn__title {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-size: 2.25rem;
  font-weight: 700;
  line-height: 1.2;
  color: #fbd283;
}

.our_turn__team {
  display: block;
  font-size: 0.55em;
}

.our_turn__dragon {
  width: 13rem;
  animation: breathe 3s ease-in-out infinite;
}

.our_turn__go {
  margin: 1.5rem 0 2rem;
  font-size: 1.25rem;
  font-weight: 700;
  color: #fbd283;
}

.our_turn__info {
  display: flex;
  justify-content: center;
}

.our_turn__item {
  margin: 0;
  padding: 0 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.our_turn__item + .our_turn__item {
  border-left: 0.0625rem solid rgb(232 184 74 / 70%);
}

.our_turn__icon {
  width: 1.5rem;
}

.our_turn__key {
  fill: none;
  stroke: #fbd283;
  stroke-width: 2.5;
  stroke-linecap: round;
}

.our_turn__item strong {
  font-size: 1.375rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #fbd283;
}

/* EXPLAIN */
.explain__list {
  margin: 2rem 0 auto;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
  list-style: none;
  text-align: left;
}

.explain__item {
  display: flex;
  align-items: center;
  gap: 1rem;
  max-width: 21rem;
  font-size: 1.0625rem;
  line-height: 1.35;
}

.explain__icon {
  width: 7rem;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
}

.explain__icon .dot {
  width: 2.25rem;
  height: 2.25rem;
}

.explain__arrow {
  width: 1.25rem;
  fill: none;
  stroke: #fff8e0;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.explain__book {
  width: 1.5rem;
  height: 2.125rem;
  border-radius: 0.25rem;
  background: #fed484;
  box-shadow: 0 0 0.75rem rgb(254 212 132 / 60%);
}

.explain__heart {
  width: 1.625rem;
  fill: #fed484;
}

/* GAME OVER */
.game_over__heart {
  width: 3.5rem;
  height: 3.5rem;
  flex-shrink: 0;
  margin-bottom: 0.75rem;
  fill: #fff0c4;
  filter: drop-shadow(0 0 0.75rem rgb(251 220 155 / 70%));
}

/* NUMBER */
.number {
  width: 9.5rem;
  height: 9.5rem;
  flex-shrink: 0;
  margin: 1.5rem 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #bf5a5e;
  color: #fff8e0;
  font-size: 3.75rem;
  font-weight: 700;
  box-shadow: 0 0 2.5rem rgb(255 240 196 / 30%);
}

.number--2 {
  background: #ddb865;
  color: #3b1f4d;
}

.number--3 {
  background: #93709f;
}

.number--4 {
  background: #4f7ea8;
}

/* PASS */
.pass {
  position: relative;
  width: 9.5rem;
  height: 3rem;
  flex-shrink: 0;
  margin: -0.5rem 0 1.5rem;
}

.pass__arrow {
  width: 100%;
  height: 100%;
  fill: none;
  stroke: #fbd283;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.pass__phone {
  position: absolute;
  top: 1rem;
  left: 50%;
  width: 1.375rem;
  height: 2rem;
  margin-left: -0.6875rem;
  border-radius: 0.25rem;
  background: #fed484;
  box-shadow: 0 0 0.75rem rgb(254 212 132 / 60%);
  animation: pass-phone 1.6s ease-in-out infinite;
}

@keyframes pass-phone {
  0%,
  100% {
    transform: translateX(-1.5rem) rotate(-14deg);
  }

  50% {
    transform: translateX(1.5rem) rotate(14deg);
  }
}

/* SWITCH */
.switch__title {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.2;
  color: #fbd283;
}

.switch__small {
  display: block;
  font-size: 0.6em;
}

.switch__divider {
  width: min(100%, 13rem);
  margin: 0.75rem 0 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.switch__divider span {
  flex: 1;
  height: 0.0625rem;
  background: rgb(232 184 74 / 70%);
}

.switch__pause {
  width: 1.25rem;
  fill: #fbd283;
}

.switch__divider img {
  width: 1.25rem;
}

.number--switch {
  animation: breathe 3s ease-in-out infinite;
}

/* AMOUNT */
.amount {
  width: 4rem;
  height: 4rem;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: #bf5a5e;
  color: #fff8e0;
  font: inherit;
  font-size: 1.625rem;
  font-weight: 700;
  opacity: 0.4;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.player_selection li:nth-child(2) .amount {
  background: #ddb865;
  color: #3b1f4d;
}

.player_selection li:nth-child(3) .amount {
  background: #93709f;
}

.player_selection li:nth-child(4) .amount {
  background: #4f7ea8;
}

.amount.active {
  box-shadow: 0 0 1rem rgb(255 240 196 / 30%);
  opacity: 1;
}

/* START */
.start {
  width: min(100%, 17rem);
  min-height: 3.625rem;
  flex-shrink: 0;
  padding: 0 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  border: 0;
  border-radius: 999rem;
  background: linear-gradient(#ffe6a8, #fffaf0);
  box-shadow: 0 0 1.5rem rgb(251 220 155 / 60%);
  color: #3b1f4d;
  font: inherit;
  font-size: 1.25rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.start:active {
  background: #ffe6a8;
}

.start--gold,
.start--gold:active {
  width: auto;
  min-height: 0;
  padding: 1rem 2.25rem;
  border: 0.125rem solid #e8b84a;
  border-radius: 0.75rem;
  background: rgba(42, 22, 56, 0.85);
  box-shadow: 0 0 1.25rem rgba(240, 200, 110, 0.3);
  color: #ffe8af;
  font-size: 1.375rem;
}

.start--stop,
.start--stop:active {
  margin-top: 1rem;
  background: #352344;
  box-shadow: none;
  color: #fff8e0;
}

.start--again,
.start--again:active,
.start--quit,
.start--quit:active {
  width: min(100%, 20rem);
  min-height: 4rem;
  border: 0.125rem solid #e8b84a;
  background: #432a58;
  box-shadow: 0 0 1.25rem rgba(240, 200, 110, 0.3);
  color: #ffe8af;
  font-size: 1.5rem;
}

.start--quit,
.start--quit:active {
  border-color: #c39bd3;
  background: transparent;
  box-shadow: 0 0 1.25rem rgba(195, 155, 211, 0.25);
  color: #e3c6ef;
}

.amount:focus-visible,
.start:focus-visible {
  outline: 0.1875rem solid #fff;
  outline-offset: 0.1875rem;
}

.start__icon {
  width: 1.25rem;
  height: 1.25rem;
  fill: currentColor;
}

/* INSTRUCTIONS */
.instructions {
  position: fixed;
  inset: 0;
  z-index: 1;
  width: min(100%, 40rem);
  margin: 0 auto;
  color: #fbdc9b;
}

.instructions__draw {
  position: absolute;
  right: 0;
  bottom: 0.75rem;
  left: 0;
  height: 42svh;
  padding: 1.5rem 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.instructions__title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
}

.instructions__drawing {
  flex: 1;
  min-height: 0;
  overflow: visible;
}

.instructions__line {
  fill: none;
  stroke: #fbdc9b;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  filter: drop-shadow(0 0 0.25rem #fbdc9b);
  animation: draw 2.2s ease-in-out both;
}

.instructions__finger {
  fill: #fff8e0;
  offset-path: path("M6 44L20 6l14 38");
  animation: follow 2.2s ease-in-out both;
}

.instructions__start {
  width: 100%;
  height: 100%;
  padding: 0 1.25rem 21svh;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: 1.5rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.instructions__start:focus-visible {
  outline: 0.1875rem solid #fff;
  outline-offset: -0.5rem;
}

@keyframes draw {
  0%,
  10% {
    stroke-dashoffset: 1;
  }
  80%,
  100% {
    stroke-dashoffset: 0;
  }
}

@keyframes follow {
  0%,
  10% {
    offset-distance: 0%;
  }
  80%,
  100% {
    offset-distance: 100%;
  }
}

/* FADE */
.fade-leave-active {
  transition: opacity 0.4s ease-out;
}

.fade-leave-to {
  opacity: 0;
}

/* GAME */
.game {
  position: relative;
  width: min(100%, 40rem);
  height: 100svh;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #1a1020 url("/images/UI/QueueGameBackground.avif") center top / cover
    no-repeat;
  color: #fbdc9b;
}

.visually-hidden {
  position: absolute;
  left: -100vw;
}

/* DEMO */
.game--demo {
  background: linear-gradient(rgb(28 14 46 / 70%), rgb(28 14 46 / 70%)),
    #1a1020 url("/images/UI/QueueGameBackground.avif") center top / cover no-repeat;
}

.game--demo .hud {
  opacity: 0.35;
}

.game--demo .draw-title {
  visibility: hidden;
}

/* PLAYFIELD */
.game-top {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.game-display {
  position: absolute;
  top: 0;
  right: 0;
  width: 56%;
  height: 100%;
}

/* HUD */
.hud {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 1rem 1.25rem 0;
}

.hearts {
  margin: 0.625rem 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  gap: 0.5rem;
}

.character-spot {
  position: relative;
  margin-top: auto;
  width: 44%;
  height: 52%;
  min-height: 0;
}

.character {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: left bottom;
  transform-origin: center bottom;
  animation: breathe 3s ease-in-out infinite;
}

/* PLAYERS */
.players {
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 0.625rem;
  list-style: none;
}

.dot {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #bf5a5e;
  color: #fff8e0;
  font-weight: 700;
}

.dot--2 {
  background: #ddb865;
  color: #3b1f4d;
}

.dot--3 {
  background: #93709f;
}

.dot--4 {
  background: #4f7ea8;
}

.dot--big {
  width: 3.25rem;
  height: 3.25rem;
  font-size: 1.5rem;
  box-shadow: 0 0 1rem rgb(255 240 196 / 25%);
}

.dot--small {
  width: 2.25rem;
  height: 2.25rem;
  font-size: 1rem;
  opacity: 0.6;
}

/* RING */
.ring {
  position: absolute;
  inset: -0.375rem;
  transform: rotate(-90deg);
  overflow: visible;
}

.ring__fill {
  fill: none;
  stroke: #fff0c4;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 1;
  animation: fill-ring linear both;
}

.players--paused .ring__fill {
  animation-play-state: paused;
}

@keyframes fill-ring {
  from {
    stroke-dashoffset: 1;
  }

  to {
    stroke-dashoffset: 0;
  }
}

/* ALMOST */
.almost {
  position: absolute;
  top: 1.25rem;
  left: 50%;
  z-index: 1;
  width: max-content;
  max-width: calc(100% - 11rem);
  transform: translateX(-50%);
  margin: 0;
  padding: 0.5rem 1.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-radius: 999rem;
  background: #fff8e0;
  box-shadow: 0 0 1.5rem rgb(251 220 155 / 50%);
  color: #6b4a78;
  font-weight: 700;
  line-height: 1.25;
  text-align: center;
}

.almost__hint {
  font-family: "Nunito", system-ui, sans-serif;
  font-size: 0.75rem;
  font-weight: 400;
}

/* PAUSE */
.pause {
  position: absolute;
  top: 1rem;
  right: 1.25rem;
  z-index: 1;
  width: 3.5rem;
  height: 3.5rem;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0.125rem solid #e8b84a;
  border-radius: 50%;
  background: rgba(42, 22, 56, 0.85);
  box-shadow: 0 0 1.25rem rgba(240, 200, 110, 0.3);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.pause svg {
  width: 1.5rem;
  fill: #ffe8af;
}

.pause:focus-visible {
  outline: 0.1875rem solid #fff;
  outline-offset: 0.1875rem;
}

/* BOOK SCORE */
.book-score {
  position: absolute;
  right: 1.25rem;
  bottom: 0.75rem;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.5rem;
  font-weight: 700;
  color: #fff8e0;
}

/* DRAW PANEL */
.game-bottom {
  position: relative;
  height: 42svh;
  flex-shrink: 0;
  margin: 0 0.75rem 0.75rem;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  border: 0.125rem solid #6d527c;
  border-radius: 1.5rem;
  background: #3b2c4a;
}

.game-bottom::before {
  content: "";
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  bottom: 0.5rem;
  left: 0.5rem;
  border: 0.0625rem solid #a98d68;
  border-radius: 1rem;
  pointer-events: none;
}

.draw-title {
  position: absolute;
  top: 0.875rem;
  right: 0;
  left: 0;
  margin: 0;
  font-size: 0.875rem;
  font-weight: 700;
  text-align: center;
  pointer-events: none;
}

/* CORNERS */
.corner {
  position: absolute;
  width: 2rem;
  height: 2rem;
  border: 0 solid #d9b56a;
  pointer-events: none;
}

.corner::after {
  content: "";
  position: absolute;
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 50%;
  background: #fbdc9b;
}

.corner--tl {
  top: 0.75rem;
  left: 0.75rem;
  border-top-width: 0.1875rem;
  border-left-width: 0.1875rem;
  border-top-left-radius: 0.875rem;
}

.corner--tl::after {
  top: 0.25rem;
  left: 0.25rem;
}

.corner--tr {
  top: 0.75rem;
  right: 0.75rem;
  border-top-width: 0.1875rem;
  border-right-width: 0.1875rem;
  border-top-right-radius: 0.875rem;
}

.corner--tr::after {
  top: 0.25rem;
  right: 0.25rem;
}

.corner--bl {
  bottom: 0.75rem;
  left: 0.75rem;
  border-bottom-width: 0.1875rem;
  border-left-width: 0.1875rem;
  border-bottom-left-radius: 0.875rem;
}

.corner--bl::after {
  bottom: 0.25rem;
  left: 0.25rem;
}

.corner--br {
  right: 0.75rem;
  bottom: 0.75rem;
  border-right-width: 0.1875rem;
  border-bottom-width: 0.1875rem;
  border-bottom-right-radius: 0.875rem;
}

.corner--br::after {
  right: 0.25rem;
  bottom: 0.25rem;
}

/* FEEDBACK */
.label {
  position: absolute;
  right: 1.25rem;
  bottom: 3.25rem;
  max-width: 50%;
  margin: 0;
  padding: 0.375rem 0.875rem;
  border-radius: 999rem;
  background: rgb(28 14 46 / 70%);
  font-size: 0.9375rem;
  font-weight: 700;
  text-align: right;
  color: #fff0c4;
  animation: feedback 1.6s ease-out both;
}

.label:not(.label--good):not(.label--bad) {
  visibility: hidden;
}

.label--good {
  border: 0.0625rem solid #fbdc9b;
}

.label--bad {
  border: 0.0625rem solid #a98d68;
  color: #d9c3dc;
}

@keyframes feedback {
  0% {
    opacity: 0;
    transform: translateY(0.5rem);
  }

  15%, 70% {
    opacity: 1;
    transform: translateY(0);
  }

  100% {
    opacity: 0;
  }
}

/* CANVAS */
.canvas {
  position: relative;
  flex: 1;
  width: 100%;
  min-height: 0;
  touch-action: none;
}

/* CHARACTER ANIMATION */
.character--bounce {
  animation: bounce 0.6s ease-out, breathe 3s ease-in-out 0.6s infinite;
}

/* CHARACTER SWITCH */
.swap-leave-active {
  transform-origin: 50% 80%;
  animation: twirl-out 0.45s ease-in both;
}

.swap-enter-active {
  transform-origin: 50% 100%;
  animation: twirl-in 0.9s ease-out both;
}

.swap-enter-active::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  margin: auto;
  width: 70%;
  aspect-ratio: 1;
  border: 0.375rem solid #bf5a5e;
  border-radius: 50%;
  animation: ring 0.9s ease-out both;
}

.character-spot--2::after {
  border-color: #ddb865;
}

.character-spot--3::after {
  border-color: #93709f;
}

.character-spot--4::after {
  border-color: #4f7ea8;
}

@keyframes twirl-out {
  0% {
    transform: translateY(0rem) rotateY(0deg) scale(1, 1);
    opacity: 1;
  }

  25% {
    transform: translateY(0rem) rotateY(0deg) scale(1.12, 0.85);
    opacity: 1;
  }

  100% {
    transform: translateY(-3rem) rotateY(720deg) scale(0, 0);
    opacity: 0;
  }
}

@keyframes twirl-in {
  0% {
    transform: translateY(-5rem) rotateY(-720deg) scale(0, 0);
  }

  55% {
    transform: translateY(0rem) rotateY(0deg) scale(0.95, 1.1);
  }

  68% {
    transform: translateY(0rem) rotateY(0deg) scale(1.18, 0.8);
  }

  84% {
    transform: translateY(0rem) rotateY(0deg) scale(0.95, 1.06);
  }

  100% {
    transform: translateY(0rem) rotateY(0deg) scale(1, 1);
  }
}

@keyframes ring {
  0%, 45% {
    transform: scale(0.2);
    opacity: 0;
  }

  55% {
    opacity: 1;
  }

  100% {
    transform: scale(1.6);
    opacity: 0;
  }
}

@keyframes breathe {
  50% {
    transform: scale(1.015, 1.03);
  }
}

@keyframes bounce {
  20% {
    transform: scale(1.08, 0.9);
  }

  50% {
    transform: translateY(-1.5rem) scale(0.95, 1.07);
  }

  80% {
    transform: scale(1.05, 0.95);
  }
}

@media (prefers-reduced-motion: reduce) {
  .label,
  .character,
  .swap-leave-active,
  .swap-enter-active,
  .swap-enter-active::after,
  .number--switch,
  .our_turn__dragon,
  .pass__phone {
    animation: none;
  }
}
</style>
