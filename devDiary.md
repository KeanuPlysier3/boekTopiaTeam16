# Dev diary

## 2026-11-02: Screen as a Vite project

**AI usage:** Claude Code wrote the Vite config, cleaned up `screen/index.html` and `screen/js/host.js`, and added a minimal three.js scene in `screen/js/three.js`.

**Prompt:** "lets make screen a vite project"

**Why:** The screen came from an older project with an import map, a CDN script and peer-to-peer code. The game has to run with no internet, and the server has to control everything.

**How:** Vite bundles three.js and the Socket.io client, so nothing loads from a CDN. In development a proxy forwards `/socket.io` to Express, so `io()` works without a URL both in development and in the build. Port 5174 is fixed, so the link to the booth stays predictable.

## 2026-11-02: Booth as a Vue project

**AI usage:** Claude Code set up the Vue 3 project in `booth/` and added it to the VS Code `Dev` task.

**Prompt:** "inside the booth start a plain vue project."

**Why:** Each iPad runs the booth app, and the team needs hot reload while building it.

**How:** Vite compiles the `.vue` files to plain JS, which Express serves from `booth/dist`. `base: '/booth/'` makes the files load correctly under that path, and port 5173 is fixed. Pinia and the game logic were left out to keep the start simple.

## 2026-11-02: QR code and setup page on the screen

**AI usage:** Claude Code added the `qrcode` library, built the setup page in `screen/index.html` and `screen/js/host.js`, and added the `BOOTHS_CONNECTED` event to `shared/events.js` and `server/index.js`.

**Prompts:** "implement a qr code generator on the screen." and "ok make the button qr code and link better, you should only press on next when everyone is connected this should be clear for the people who would set everything up. Only after will the 3d environment show up."

**Why:** Setup people need a quick way to open the booth on each iPad, and need to see that all booths are connected before the game appears.

**How:** The `qrcode` library is bundled by Vite, so it works offline. The server sends the number of connected booths to the screen, so the server stays the single source of truth. It counts live sockets only, because a booth keeps its number while offline. three.js only starts after pressing Volgende. The button unlocks at 1 booth, so testing with one iPad and playing with fewer booths both work.


## 2026-11-02: Booth steps with boothState

**AI usage:** Claude Code connected `boothState` across `server/index.js`, `screen/js/host.js`, `booth/src/App.vue` and `shared/events.js`. The idea of one number that decides the booth's screen came from Keanu.

**Prompts:** "i want to update the booths state to the next screen by just incrementing a number called boothState. Waiting thn changes to the next step." and "yes that would be better indeed"

**Why:** All booths have to move to the next screen together, and the server has to decide when.

**How:** The screen sends the step it wants instead of incrementing, so clicking Volgende again can't skip a step. The server stores `boothState` and sends it to all booths, and also in the `BOOTH_JOIN` reply, so a reloaded iPad lands on the right step. Step names live in `BOOTH_STATE` in `shared/events.js`.

## 2026-11-02: Screen follows the server state

**AI usage:** Claude Code moved the page switching in `screen/js/host.js` to the state from `server/index.js` and added `GAME` to `BOOTH_STATE` in `shared/events.js`.

**Prompts:** "it would be best to manage both states no for both screen and ipads. Refreshing makes them desync." and "implement it"

**Why:** The screen changed its page by itself, so a refresh put it back on setup while the iPads stayed on the lobby.

**How:** The screen keeps no copy of the state. Volgende only asks the server for a step, and `showState` draws what comes back. The server also sends the state on `SCREEN_JOIN`, so a refreshed screen catches up. three.js starts in `showState` on the `GAME` step, and the `!three` check makes sure it starts only once. Plain JS is enough here, so no framework was added.

## 2026-11-02: Ready players on the screen

**AI usage:** Claude Code added the `PLAYERS_READY` event to `shared/events.js`, `server/index.js` and `screen/js/host.js`, and the colour change for ready cards.

**Prompts:** "we should also make the screen aware of all the players that joined. The booth numbers do matter in this case on the screen, booth 1 is on the left on the right is 4. So when they in the player Ready we should also emit A ready event to the screen that thn gives that players card on screen a color." and "there does not need to be a label"

**Why:** Players need to see on the big screen that they joined, at the spot matching their booth.

**How:** The server sends the full list of ready booths instead of one event per player, also on `SCREEN_JOIN`, so a refreshed screen recolours every card at once. Each card has a `data-booth` attribute, so it matches its booth from left to right.
