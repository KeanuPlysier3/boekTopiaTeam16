# AGENTS.md: Boektopia's Boekverslinder

Instructions for AI coding agents working in this repo. Read this first. [README.md](README.md) explains how the project is built and [SETUP.md](SETUP.md) how to set it up at the fair.

## What this is

An interactive installation for Boektopia (a book fair). A dragon has thrown the books on a pile. Families team up as wizards, answer riddles and cast spells that fly the books back into the bookcases, on a big screen.

- Several booths stand around one big screen. **One booth = one player.** A team plays on 1 to 4 booths at once.
- **Wizard** means a player's hero. **Character** means a figure from a comic or book. Keep the two apart in names and text.
- Joining works like a Wii game. Each player picks an age on the iPad and presses the button on their podium, and their wizard lights up. The first player to join is player one and starts the round.
- A round lasts **3 minutes**. Players get riddles for their age group (8-10, 11-13, 14-16, 17+) about Flemish and Dutch-language books, comics and characters. Each riddle has up to 3 clues and 4 answers.
- A correct answer is a spell: the player waves their arm (camera, with a tap button as fallback), the LED strip runs and one book flies back. The team wins when 20 books are saved (`BOOKS_TO_SAVE` in `shared/game.js`).
- The big screen shows the leaderboard of the day: most books first, then the fastest time.
- At the end, the booth iPad shows a QR code to a website with the team's books. The QR code is never shown on the big screen.
- **The queue:** families take a number on the website. When it is their turn their phone shows a password, which they type on an iPad. An unused turn is skipped after 3 minutes.

## Architecture

```
installation/
  server/   Express + Socket.io + ws on the laptop. The single source of truth. queue.js talks to Firestore.
  booth/    Vue 3 app (Vite) running in Safari on each iPad.
  screen/   three.js app (Vite, vanilla), shown on the big screen over HDMI.
  shared/   events.js (socket events and game states), game.js, riddles.json.
  esp32/    Arduino code for the ESP32-S3 on each booth (button + LED strip).
  website/  Vue 3 app on GitHub Pages: the queue, the minigame and the book results (Firebase).
  docs/     screenshots for README.md and SETUP.md.
  tests/    experiments, not part of the game.
```

### Rules
- **The server decides everything:** the timer, whether an answer is right, the saved books and the leaderboard. The iPads only send what the player did, and the screen only draws the state it receives. Never trust or compute game state on a client.
- **Never write without Keanu specifically telling you so:** Keanu hates it when his AI just writes code without permission.
- **Keep track of a devdiary but only for big chunks built** Don't add stuff such as styling in the devdiary. Only large chunks of code. This will include AI usage in that chunk, the prompts used and why we added it, and why we did it the way we did.

## Network constraints (important)

- The game runs on **our own router** (`10.42.0.1`, 2.4 GHz). The router uses repeater mode or a cable for internet. **Only the queue needs internet**; with `queueUsed = false` everything works offline.
- The laptop and every ESP32 have reserved IP addresses (SETUP.md, section 4.6). The ESP32s use `10.42.0.21` to `10.42.0.24`; `SERVER_IP` in `websocket.ino` must match the laptop.
- **No CDNs.** three.js, fonts, the pose model and the Socket.io client are bundled or served by Express.
- **iPad browsers are all WebKit.** There is no Web Bluetooth, WebUSB or Web Serial.
- The server uses HTTPS on `:3000` (self-signed `localhost.crt` / `localhost.key`), because the iPad camera needs it.
- The **ESP32 connects straight to the server** over a plain WebSocket on `:3001`:
  - ESP32 to server: `hello <booth>`, `pressed`
  - server to ESP32: `castSpell`
- **Spell timing:** the server waits `SPELL_DELAY` (3 s, until the feedback card leaves the iPad), then sends `castSpell` to the ESP32 and the screen together.
- The **QR code can't use the laptop.** The family's phone uses mobile data, so the results travel in the URL (`?c1=3,12&w1=7`) and the website reads `website/src/data/books.json`.
- Server switches at the top of `server/index.js`: `espUsed` (physical buttons) and `queueUsed` (online queue).
- iPads run with Auto-Lock off and Guided Access on. Still handle reconnects gracefully.
- Never commit `server/firebase-key.json`, `server/.env` or `esp32/websocket/secrets.h`.

## Tech and conventions

- **Vue 3 Composition API with `<script setup>`.** No Options API. Use `ref` (prefer it over `reactive`), `computed`, `watch`, `onMounted` and `onUnmounted`.
  - Booth state lives in refs in `booth/src/App.vue`.
  - Props down, `defineEmits` up.
  - `<style scoped>`.
- **CSS units: no pixel values.** Use `rem` or `%` (also `vw`, `svh`, `em` where they fit). This applies to the booth, the screen and the website.
- **Styling tasks stay styling.** When asked to style something, don't change logic (script, events, state). Only the template structure and CSS needed for the look, and keep the HTML semantically correct (e.g. no headings or paragraphs inside a `<button>`).
- **CSS comments:** one or two words in capitals, only one per section (e.g. `/* START SCREEN */`, `/* BUTTON */`). No explanations or inline comments in CSS.
- **Simple CSS over tricks:** prefer plain elements, borders and backgrounds over clip-paths, stacked shadows or other hard-to-read hacks.
- **three.js on the screen:** one scene, plain JavaScript modules, no framework.
- **Code order (JS and Vue `<script setup>`):** imports, props and emits, globals, computed and watchers, exported variables, function groups, then lifecycle or startup. Leave a blank line between sections. Under globals the refs come first, then a blank line, then the plain constants and variables.
  - Section comments in capitals: `//IMPORTS`, `//PROPS`, `//GLOBALS`, `//COMPUTED AND WATCHERS`, `//EXPORTS`, `//LIFECYCLE` (Vue) or `//STARTUP` (JS).
  - Functions that belong together form a group: `//GROUP: NAME`. Every function gets one comment of one capitalised word above it (`//CREATE`, `//UPDATE`).
  - Delete long comments. A short lowercase comment stays only where a unit or a reason is not obvious.
  - If something must be declared earlier than its section to avoid a crash (a constant used by another constant), keep it above the thing that uses it.
- **Naming:** camelCase for JS and Vue (variables, functions, props, events, file names; components stay PascalCase). Constants and config objects are `UPPER_SNAKE_CASE` (`SPELL.radius`). CSS classes in the booth, the screen and the website are BEM: `block__element--modifier` (lowercase words joined with hyphens inside a part, e.g. `start-screen__hint`). A modifier is always used together with its base class (`player player--ready`).
- **Server:** Node with ES modules (`"type": "module"`), Express and Socket.io. Game state and the leaderboard live in memory; only the queue is in Firestore.
- **Language:** code, comments and commits in English. Everything the players see is in Dutch, and the riddles are in Dutch.
- **Accessibility:** big touch targets, riddles can be read aloud, no fast reading or typing required, usable from a wheelchair.
- Keep it simple and buildable by a team of 3 students. No extra libraries without a reason.

## Commands

Cmd/Ctrl+Shift+B in VS Code starts everything. By hand, each in its own terminal (run `npm install` in each folder first):

```bash
cd server && npm run dev             # https://<laptop-ip>:3000
cd booth && npm run dev -- --host    # https://<laptop-ip>:5173/booth/
cd screen && npm run dev -- --host   # http://<laptop-ip>:5174
cd website && npm run dev            # http://<laptop-ip>:5175

# after changing shared/riddles.json
cd website && npm run books

# for the fair: build both apps, then the server serves them
cd booth && npm run build
cd ../screen && npm run build
cd ../server && npm start
```

## How to help Keanu

- He's learning Vue and comes from React. When you introduce a Vue concept, give the React equivalent in one line, and say why the Vue feature exists.
- Explain in simple, plain language, step by step. Always name the file that handles each step (for example `server/index.js`, `booth/src/App.vue`).
- Make small, working steps.
- Don't add a ticket printer or new internet-dependent features unless asked.
