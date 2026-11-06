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

## 2026-11-03: Game explanation under the intro video

**AI usage:** Claude Code built the explanation in `booth/src/components/Video.vue` and cropped three panels from the team's storyboard into `booth/public/explanation/`.

**Prompt:** "ok generate a the explanation part, and add the a start button only visible for player1. similar to what we did for the previous component. just a horizontal list of cards that has a visual, and an explanation. So just gues the character and click yr answer, swing the want and watch the screen to see yr damage. you can use different illustrations from the following image." and "no logic behind the button yet pls."

**Why:** After the intro video, players need a short, visual explanation of how to play before player 1 starts the game.

**How:** The three steps live in one `steps` array and are drawn with `v-for`, so a step is easy to change or add. The illustrations come from the storyboard, so they match the team's own style, and they sit in `public/` so they load from the laptop without internet. The Start button only shows for player 1, through the `player1` prop, and has no logic yet.

## 2026-11-03: Start the game step

**AI usage:** Claude Code connected the Start button in `booth/src/components/Video.vue` to the `GAME` step, added the player 1 check in `server/index.js`, and added `booth/src/components/Game.vue`.

**Prompt:** "ok the same way we did earlier actually you can also implement a gameState change. So this will set it to game. Do not deviate from our previous way of handling this. On the server you can also check on who the GamestateUpdate comesfrom (player1). This will trigger the Threejs env on the screen. And toggle the game components on the screen. For now this component will only have a button that allows players to do spells, but dont worry about all that logic yet."

**Why:** After the explanation, player 1 starts the actual game on every booth and on the big screen.

**How:** The same pattern as the video step: `Video.vue` emits `game`, `App.vue` sends `UPDATE_GAME_STATE` with `GAME`, and the server only accepts it from player 1 while in the `VIDEO` step. The screen needed no change, since `showState` already hides every page and starts three.js on `GAME`. `Game.vue` only holds a Spreuk button for now.

## 2026-11-04: three.js file structure

**AI usage:** Claude Code recreated the file structure of our earlier project heatCheck in `screen/js/`: `constants/` (colors, ground, camera), `objects/ground.js` and `helpers/resizeRenderer.js`, and rewrote `screen/js/three.js` to use them.

**Prompt:** "Go to this repo and recreate the file structure for the three project. I want a color object aswell. You can even just copy the small plain ground layer. No other object should be made or should even exist. The constants will use the european metric system so 1 => represents 1m." (repo: https://github.com/KeanuPlysier3/heatCheck)

**Why:** The scene will grow (dragon, wizards, spells), so sizes, colours and objects each get their own place from the start, the same way we worked in heatCheck.

**How:** Every size is in metres (1 unit = 1 m). Colours live in one `Colors` object. The ground is the plain plane from heatCheck's court, and the placeholder cube is gone, so the ground is the only object. The ground lights itself with an emissive colour, so no lights are needed yet. The renderer is the same `WebGPURenderer` from `three/webgpu` that heatCheck uses.

## 2026-11-04: Glowing spell beams

**AI usage:** Claude Code added a bloom effect to `screen/js/three.js` and made the beam in `screen/js/objects/spell.js` extra bright, with the settings in `screen/js/constants/spell.js`.

**Prompts:** "can we make the beams really glow?" and, after a first version with a fake glow tube, "yes switch" (to bloom).

**Why:** A spell has to stand out on the big screen, also from far away at the fair.

**How:** A material can only colour its own pixels, so a real glow needs post-processing: three.js renders the scene to a texture, and `bloom` adds light around its brightest parts. Bloom works on brightness, not on objects, so the beam's colour is multiplied by 3 and the threshold sits at 1. Everything else is self-lit at 1, so only the beams glow. We use `RenderPipeline`, because `PostProcessing` was renamed in our three.js version (r186).

## 2026-11-05: Riddle file

**AI usage:** Claude Code wrote `shared/riddles.json`: 302 "Wie ben ik?" riddles about characters from Flemish and Dutch-language books and comics.

**Prompt:** "Can you build a very extensive json file for this pls? Im talking about a lot of riddles like 300 or more. These should be about know characters from flemish/ belgian literature. The questions for children should be more about modern characters know for kids and the question/riddles should be constructed shorter and simpler thn for the adults and adults. They all have and empty silhoute right now tho." and "ok for now i want you to build the json and but that number in there aswell. If you can find it keep a place reserved for this idea on each riddle."

**Why:** The riddle logic needs real content, split by age group, before it can be built.

**How:** One file in `shared/`, so the server and the booth use the same riddles and they can't drift apart. Riddles are grouped by the age values the booth sends ("8-10", "11-13", "14-16", "17+"). Each has a unique id, the character, book, author, an empty `silhouette`, three clues from hard to easy, four answers and the correct one. `isbn` is reserved as `null` for every riddle, because ISBNs written from memory could send families to the wrong book. Kids get comic and picture-book characters with short sentences, adults get classic and modern literature. Most characters appear in two neighbouring age groups, with simpler clues for the younger group.
