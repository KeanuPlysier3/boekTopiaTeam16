# AGENTS.md: Wizards vs. the Dragon (Boektopia)

Instructions for AI coding agents working in this repo. Read this first.

## What this is

An interactive installation for Boektopia (a book fair). Families team up as wizards to defeat a dragon on a big screen.

- Several booths stand around one big screen. **One booth = one player.** A family plays on 1 to 4 booths at once, and those booths share a `groupId`.
- Joining works like a Wii game. Each player presses the button on their podium and their wizard lights up. The first player to join is player one and starts the round.
- A round lasts **3 minutes**. Each player gets "Wie ben ik?" riddles matched to their age, about real characters from Flemish or Dutch-language books and comics.
- Each riddle has up to 3 clues, from hard to easy. Players pick the answer from options or pictures.
- A correct answer is a spell: the LED strip lights up from the booth to the screen and the dragon takes damage. The fewer clues a player needed, the more damage the spell does.
- If the family beats the dragon in time, their time goes on the scoreboard of the day.
- At the end, the booth iPad shows the characters the player met and a QR code to a website with their books. The QR code is never shown on the big screen.
- **The magic wand is left out for now.** Don't build camera or pose detection unless asked.

## Architecture

```
boektopia-game/
  server/   Express + Socket.io on the laptop. The single source of truth.
  booth/    Vue 3 app (Vite) running in Safari on each iPad.
  screen/   three.js app (Vite, vanilla) in a browser on the laptop, shown on the big screen over HDMI.
  shared/   events.js: every socket event name, imported by all three.
  esp32/    Arduino code for the ESP32 on each booth (button + RGB LED strip).
  website/  Static result.html for the QR code (hosted online, separate from the game).
```

### Rules
- **The server decides everything:** the timer, dragon HP, whether an answer is right, damage and the scoreboard. The iPads only send what the player did, and the screen only draws the state it receives. Never trust or compute game 
- **Never write without Keanu specifically telling you so:** Keanu hates it when his AI just writes code without permission.
- **Keep track of a devdiary but only for big chunks built** Don't add stuff such as styling in the devdiary. Only large chunks of code. This will include AI usage in that chunk, the prompts used and why we added it, and why we did it the way we did.





## Network constraints (important)

- Everything runs on **our own local router with no internet**. The PC has a fixed IP (`192.168.0.10`), and so does every ESP32.
- **No CDNs.** three.js, fonts and the Socket.io client must be bundled by Vite and served by Express. The app has to work with the internet off.
- **iPad browsers are all WebKit** (Chrome and Firefox on iPad too). There is no Web Bluetooth, WebUSB or Web Serial, so the iPad can't reach the ESP32 over Bluetooth or a cable.
- The **ESP32 joins the Wi-Fi (2.4 GHz only)** and runs a small plain WebSocket server (not Socket.io). The booth iPad connects to it with the browser's built-in `WebSocket`:
  - ESP32 to iPad: `pressed`
  - iPad to ESP32: `fire`
  - Fallback if this proves unreliable: the ESP32 connects straight to the server and the server maps ESP32s to booths. Keep the ESP32 logic small, so switching is easy.
- **LED timing:** send `fire` first, then show the hit on the big screen after the same delay the light takes to reach the dragon (about 1 to 1.5 s, configurable).
- The **QR code can't use the PC.** The family's phone uses mobile data. Encode the results in the URL, for example `https://<site>/result.html?books=12,45,78`, and let the static site read the book JSON.
- iPads run with Auto-Lock off and Guided Access on. Still handle reconnects gracefully.

## Tech and conventions

- **Vue 3 Composition API with `<script setup>`.** No Options API. Use `ref` (prefer it over `reactive`), `computed`, `watch`, `onMounted` and `onUnmounted`.
  - Pinia for booth state.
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
- **Server:** Node with ES modules (`"type": "module"`), Express and Socket.io. No database; game state lives in memory.
- **Language:** code, comments and commits in English. Everything the players see is in Dutch, and the riddles are in Dutch.
- **Accessibility:** big touch targets, riddles can be read aloud, no fast reading or typing required, usable from a wheelchair.
- Keep it simple and buildable by a team of 3 students. No extra libraries without a reason.

## Commands

```bash
# server
cd server && npm i && node index.js          # :3000

# booth (Vue) and screen (three.js): dev with --host, so a real iPad can open it
cd booth && npm i && npm run dev -- --host   # http://<laptop-ip>:5173
cd screen && npm i && npm run dev -- --host

# build for the fair: Express serves booth/dist and screen/dist
npm run build
```

## How to help Keanu

- He's learning Vue and comes from React. When you introduce a Vue concept, give the React equivalent in one line, and say why the Vue feature exists.
- Explain in simple, plain language, step by step. Always name the file that handles each step (for example `server/index.js`, `booth/src/stores/game.js`).
- Make small, working steps. First goal: an iPad button press goes through the server and makes the screen flash "hit".
- Don't add the wand, a ticket printer or internet-dependent features unless asked.
