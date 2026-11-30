<script setup>
import { recognize, SYMBOLS } from "../../scripts/recognizer.js";
import { nextTick, onUnmounted, ref } from "vue";
import Heart from "./Heart.vue";
import { useTicket } from "../composables/useTicket.js";

//GLOBALS
const queueGameStep = ref(1); // 1 = start screen, 2 = the game
const { ticketNumber, nowServing, turn, waitingForNumber, error, requestTicket } = useTicket();

const SIZE = 100; //BOOK SIZE

const BASE_SPEED = 60; // speed at score 0
const SPEED_STEP = 5;  // extra speed per point
const MAX_SPEED = 300; // never faster than this

let frameId = null;
let lastTime = 0;

const EFFECT_TIME = 0.6; // seconds
let savedEffects = [];

const score = ref(0);
let onScreenBooks = [];

const gameDisplay = ref(null);
const drawPad = ref(null); // the books land on top of this
let ctx2 = null;

const canvas = ref(null);
let ctx = null;
const status = ref("idle");
const message = ref("Teken een symbool");
const detail = ref("");
const hearts = ref(3);

const characters = [
  { image: "/gameAssets/character-triangle.png", alt: "triangle" },
  { image: "/gameAssets/character-circle.png", alt: "circle" },
  { image: "/gameAssets/character-square.png", alt: "square" },
  { image: "/gameAssets/character-square.png", alt: "square" },
];

const books = [
  { name: "line", image: "/gameAssets/UI/verticalLine.png" },
  { name: "dash", image: "/gameAssets/UI/horizontalLine.png" },
  { name: "caret", image: "/gameAssets/UI/up.png" },
  { name: "v", image: "/gameAssets/UI/down.png" },
  { name: "lightning", image: "/gameAssets/UI/lightning.png" },
];

let points = [];
let drawing = false;

// sharp lines o n retina screens: the canvas gets the real pixel size
const resize = () => {
  const ratio = window.devicePixelRatio || 1; //devicePixel per CSS pixel
  canvas.value.width = canvas.value.clientWidth * ratio; //more pixels than CSS pixels
  canvas.value.height = canvas.value.clientHeight * ratio;

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0); //set to 1:1 with new devicePixelRatio

  // the playfield gets the same sizing, so the books are not stretched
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
  detail.value = "";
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
  detail.value = best.name
    ? `zeker: ${Math.round(best.score * 100)}% · richtingen: ${
        result.directions.name ? SYMBOLS[result.directions.name] : "—"
      }`
    : "probeer het nog eens";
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
    ctx2.drawImage(bookImages[effect.name], centreX - size / 2, centreY - size / 2, size, size);

    ctx2.restore(); // alpha and shadow only for this effect
  });

  savedEffects = savedEffects.filter((effect) => effect.age < EFFECT_TIME);
};

const saveBook = (name) => {
  if (!name) return;
  
  if(onScreenBooks.some((book) => book.name === name)) {
    score.value ++;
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
  const seconds = lastTime ? (time - lastTime) / 1000 : 0; //TIME BETWEEN FRAMES
  lastTime = time;

  const { clientWidth: width, clientHeight: height } = gameDisplay.value;
  ctx2.clearRect(0, 0, width, height);

  const last = onScreenBooks[onScreenBooks.length - 1];
  if (onScreenBooks.length < 3 && (!last || last.y > SIZE * 1.5)) spawnBook();

 const speed = Math.min(BASE_SPEED + score.value * SPEED_STEP, MAX_SPEED);


  onScreenBooks.forEach((book) => {
    book.y += speed * seconds;
    ctx2.drawImage(bookImages[book.name], book.x, book.y, SIZE, SIZE);
  });

  drawSavedEffects(seconds);

  const floor = drawPad.value.offsetTop; // the top edge of the drawing pad
  const stillFalling = onScreenBooks.filter((book) => book.y <= floor);

  hearts.value -= onScreenBooks.length - stillFalling.length;
  onScreenBooks = stillFalling;

  frameId = requestAnimationFrame(gameLoop);
};

//INITIALIZE
const init = () => {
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

//GO TO THE GAME
const play = async () => {
  queueGameStep.value++;
  await nextTick(); // the canvases only exist once step 2 is on the page
  if (canvas.value) init();
};

//UNMOUNT
onUnmounted(() => {
  cancelAnimationFrame(frameId); // stop the game loop
  window.removeEventListener("resize", resize);
  document.removeEventListener("touchmove", blockScroll);
});
</script>

<template>
  <!-- STEP 1: START -->
  <section v-if="queueGameStep === 1" class="start">
    <h1 class="title">Wachtrij</h1>
    <p aria-live="polite">
      <template v-if="error">Er ging iets mis ({{ error }})</template>
      <template v-else-if="turn === 'loading'">Even geduld…</template>
      <template v-else-if="turn === 'waiting'">Nummer {{ ticketNumber }}: nog {{ ticketNumber - nowServing }} voor jullie</template>
      <template v-else-if="turn === 'now'">Nummer {{ ticketNumber }}: kom naar het podium!</template>
      <template v-else-if="turn === 'passed'">Jullie beurt is voorbij</template>
      <template v-else>Jullie staan nog niet in de rij</template>
    </p>

    <button
      class="button"
      :disabled="waitingForNumber || (turn !== 'none' && turn !== 'passed')"
      @click="requestTicket"
    >
      {{ waitingForNumber ? "Even geduld…" : "Ga in de rij staan" }}
    </button>
    <button class="button button--play" @click="play">Speel het spel</button>
  </section>

  <!-- STEP 2: GAME -->
  <section v-else-if="queueGameStep === 2" class="game">
    <section class="game-top">
      <h2 class="visually-hidden">Game</h2>
      <canvas ref="gameDisplay" id="game-display" class="game-display"></canvas>
      <div class="hud">
        <p class="score">Score: {{ score }}</p>
        <ul class="hearts">
          <Heart :hearts="hearts" :minShowHeart="1" :noHeart="0" />
          <Heart :hearts="hearts" :minShowHeart="2" :noHeart="1" />
          <Heart :hearts="hearts" :minShowHeart="3" :noHeart="2" />
        </ul>
        <p class="next-player" aria-live="polite">
          <template v-if="error">Er ging iets mis ({{ error }})</template>
          <template v-else-if="turn === 'loading'">Even geduld…</template>
          <template v-else-if="turn === 'waiting'">Nummer {{ ticketNumber }}: nog {{ ticketNumber - nowServing }} voor jullie</template>
          <template v-else-if="turn === 'now'">Nummer {{ ticketNumber }}: kom naar het podium!</template>
          <template v-else-if="turn === 'passed'">Jullie beurt is voorbij</template>
          <template v-else>Jullie staan nog niet in de rij</template>
        </p>
        <img
          v-if="characters[0]"
          :key="score"
          class="character"
          :class="{ 'character--bounce': score > 0 }"
          :src="characters[0].image"
          :alt="characters[0].alt"
        />
      </div>
      <p
        class="label"
        :class="{ 'label--good': status === 'good', 'label--bad': status === 'bad' }"
      >
        {{ message }} <small>{{ detail }}</small>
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
</template>

<style scoped>
/* SCREEN */
.start {
  min-height: 100svh;
  box-sizing: border-box;
  padding: 2rem 1.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  background: #1a1020 url("/images/background2.avif") center top / cover no-repeat;
  color: #fbdc9b;
  text-align: center;
}

/* TITLE */
.title {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
}

/* BUTTON */
.button {
  width: min(100%, 20rem);
  min-height: 3.5rem;
  border: 0.125rem solid #f0dcb0;
  border-radius: 1rem;
  background: #faf6fb;
  color: #3b2a47;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.button--play {
  background: #86608a;
  color: #fff;
}

.button:disabled {
  opacity: 0.5;
  cursor: default;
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
  background: #1a1020 url("/images/UI/QueueGameBackground.png") center top / cover
    no-repeat;
  color: #fbdc9b;
}

.visually-hidden {
  position: absolute;
  left: -100vw;
}

/* PLAYFIELD */
.game-top {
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

.score {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
}

.hearts {
  margin: 0.5rem 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  gap: 0.5rem;
}

.character {
  margin-top: auto;
  width: 44%;
  max-height: 52%;
  min-height: 0;
  object-fit: contain;
  object-position: left bottom;
  transform-origin: center bottom;
  animation: breathe 3s ease-in-out infinite;
}

.next-player {
  position: relative;
  margin: 0.25rem 0 0.75rem;
  font-size: 1rem;
  font-weight: 700;
  text-align: center;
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
  top: 1rem;
  right: 1.25rem;
  max-width: 50%;
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.125rem;
  font-size: 1rem;
  font-weight: 700;
  text-align: right;
  text-shadow: 0 0.125rem 0.5rem rgb(26 16 32 / 80%);
}

.label:not(.label--good):not(.label--bad) {
  visibility: hidden;
}

.label small {
  font-family: "Nunito", system-ui, sans-serif;
  font-size: 0.75rem;
  font-weight: 400;
}

.label--good {
  color: #9fe0b0;
}

.label--bad {
  color: #f3b0a8;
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
  animation:
    bounce 0.6s ease-out,
    breathe 3s ease-in-out 0.6s infinite;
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
  .character {
    animation: none;
  }
}
</style>
