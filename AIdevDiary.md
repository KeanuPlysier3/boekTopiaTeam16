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

## 2026-11-06: Spell detection with the camera

**AI usage:** Claude Code helped port `motionDetection.js` from our earlier project heatCheck into `booth/src/js/`, renamed the basketball names to spells, downloaded the MoveNet model into `booth/public/models/movenet/`, added the `@mediapipe/pose` stand-in, the stop function, the camera overlay in `booth/src/components/Game.vue`.

**Prompts:** among others "in the motion detection file inside of the vue project change all basketball references and names to spell", "We need the modal locally where can i get it?", "implement it." (the stop function), "This should be an overlay once an awnser is selected on top of everything", "the poses are still drawn upside down tho" and "cant you go online and find some info on moveNet on ipads or something this is waisting my time". The AI kept guessing at the upside-down problem for a long time before it searched for the cause; the search is what found the real fix.

**Why:** Players confirm their answer by waving their arm, like casting a spell, instead of pressing a button.

**How:** The heatCheck file is plain JavaScript, so Vue imports it as it is; a cast spell calls one `onSpell` callback, which confirms the selected answer. The model files are served from the laptop, so detection works without internet. `stopSpellDetection` turns the camera off, stops the loop and frees the model when the game screen closes, and a `running` flag stops the loop even mid-frame. The overlay canvas is sized after `loadedmetadata`, so it always matches the camera image.

**The upside-down pose problem:** on the iPad, the camera image looked fine, but MoveNet found people upside down, so the drawn pose was turned and the points flickered with low confidence. We spent a long time guessing: turning the frames 180°, flipping them vertically, an automatic check that compared both ways, and turning the drawing with CSS. None of these held up, because each one fixed a symptom, not the cause, and some of them only worked by accident.

The real cause turned out to be a known Safari bug: when a `<video>` is handed straight to the GPU (WebGL or WebGPU, which TensorFlow.js uses), iOS Safari can upload it upside down (WebKit bugs 163866, 179417 and 180863). The fix is to copy each camera frame onto a normal 2D canvas first, and give MoveNet that canvas instead of the video. A canvas does not go through the buggy video path, so MoveNet always sees people upright, with no flipping or turning needed. All the earlier attempts were removed again.

**Lesson:** when a fix only works sometimes, stop adjusting settings and look for the actual cause. Searching for "MoveNet iPad Safari upside down" found the bug in minutes, after hours of guessing.

## 2026-11-08: Game timer

**AI usage:** Claude Code helped add a 3-minute timer to `server/index.js` and the `TIMER_COUNT` event in `shared/events.js`, and showed it as m:ss in `screen/js/host.js`. We also created `setGameState()` on the server, so every state change goes through one function.

**Why:** A round lasts 3 minutes; when the time is up, the game has to end, even if the dragon is still alive.

**How:** The timer runs on the server (`setInterval`, 180 seconds), because the server decides everything; the screen only shows the number it receives. The screen turns 179 into `2:59` with `padStart`. Later we found the timer started before the server checked whether player 1 was allowed to start the game; that was fixed on 10/11 by checking first.

## 2026-11-09: Only players who joined take part

**AI usage:** Claude Code reviewed our plan and the wizard drawing in `screen/js/three.js`, and wrote `booth/src/components/NotPlaying.vue`. The `playingBooths` flow on the server and booth was written by Keanu.

**Prompts:** "we should now exclude players who did not choose their age … My idea is sending the players array per gamestate update … what do you think?", "fill the simple notplaying component.", "I updated the wizard drawing logic, have look."

**Why:** Booths that didn't press Klaar before player 1 started shouldn't get riddles or a wizard on the big screen.

**How:** The server sends only the booth numbers (`playingBooths`), not the whole players array, with every state update, the booth join and the screen join, so a refreshed booth or screen knows straight away who plays. Each booth checks with a `computed` whether its own number is in the list and shows `NotPlaying` from the video step on. three.js only builds wizards for playing booths. The review found a name mismatch (`playing` vs `playingBooths`), a missing `computed` import and `NotPlaying` placed after the video step.

## 2026-11-09: Feedback after every answer

**AI usage:** Claude Code built `booth/src/components/FeedbackToast.vue` (the feedback pill) and its fade with `<Transition>`; the server side (`ANSWER_FEEDBACK`) and the listener in `booth/src/App.vue` were written by Keanu.

**Prompts:** "I will add an answer feedback screen … What do you think", "a small feedback pill on the top of the screen instead of a full screen … green when correct, red when wrong. The correct answer, bookname, author and the publisher.", "I would simply pass the riddleId and answer in there, the component can hold its own logic inside.", "transition on these pills fading out and in".

**Why:** Players need to know right away whether their answer was right, without the feedback blocking the next riddle.

**How:** The server sends only `{ correct, riddleId }`; the pill looks up the answer, book and author in the riddles itself. It shows for 3 seconds, an old timeout is cleared when a new answer comes in, and taps go through it (`pointer-events: none`). The review found that the pill's `v-if` broke the `v-if/v-else-if` chain in `App.vue`, which made non-players see the game too.

## 2026-11-10: End of the round and the leaderboard

**AI usage:** Claude Code wrote `endGame()` in `server/index.js` and styled the leaderboard in `screen/index.html`; the leaderboard handler in `screen/js/host.js` was written by Keanu and reviewed by the AI.

**Prompts:** "I'm not fully sure what to rank people on. The percentage they were able to defeat, and the time it took them?", "we should make an endGame function that grabs the current hp and the current time … What do you think?", "build me the endGame function and call it in the correct spots", "the leaderboard needs a header … it should show 5 groups".

**Why:** Every round should end in one clean way and put the family on a leaderboard of the day.

**How:** Both endings (dragon dead, time up) call `endGame()`, which stops the timer, saves `{ groupId, percent, time, players }` and sorts by % first and time second. That one sort puts winners first, because winners all have 100% and losers all used the full 3 minutes. The server sorts, the screen only draws: always 5 rows, empty rows when fewer groups played, and the current group highlighted with its real position. Known gap: a family of 4 casts more spells than 1 player, so the dragon's HP should scale with the group size.

## 2026-11-10: QR code and the results website

**AI usage:** Claude Code set up the `website/` Vue project and its VS Code task, wrote `website/scripts/copyBooks.js`, `BookCard.vue` and the styling, and reviewed the QR logic. Keanu wrote the QR data on the server, `buildQuery` in `booth/src/components/End.vue` and reading the query on the website.

**Prompts:** "make a blank vue project in website, it also starts with ctrl+shift+b and runs on a different port", "how do you propose we build the queryString?", "each booth is connected to one original wizard character", "this website will actually be hosted later so it should have its own json file", "dont use pixels, but rems", "make the components feel less AI ish".

**Why:** Families should be able to take the books home. The parent's phone uses mobile data and can't reach our laptop, so the results have to travel inside the QR link.

**How:** The link holds each booth's right and wrong riddle ids: `?c2=12,45&w2=3`. The booth number is in the key, because every booth belongs to one wizard. The website reads it with `URLSearchParams` (`split`, `filter(Boolean)`, `map(Number)`). It has its own `books.json` (made by `npm run books`), because the host only gets the `website/` folder; the clues and answers are left out, so nobody can look up the answers. The styling took several rounds: the AI's first versions looked generic, then too light for our dark game.

## 2026-11-11: ESP32 button over Wi-Fi

**AI usage:** Claude Code fact-checked Web Bluetooth and Web Serial on iPad, explained WebSockets on the ESP32, added the Wi-Fi debug helpers and `secrets.h`, and rewrote the README for the fair. Keanu wrote the server part and put the sketch together; when the AI started editing the server without being asked, we stopped it.

**Prompts:** "factcheck online if we really won't be able to use bluetooth for ios webkit", "How do i use websockets on an esp?", many debugging questions, "write the README … for people working at the fair".

**Why:** Each booth gets a physical button (and later an LED strip) on an ESP32.

**How:** iPad browsers support no Web Bluetooth or Web Serial, and an HTTPS booth page may not open an unencrypted connection to an ESP32 (mixed content). So the ESP32 connects straight to the server on a plain WebSocket (`ws`, port 3001), next to HTTPS/Socket.io on port 3000. It says `hello <booth>` once and `pressed` on every press. Debugging the Wi-Fi taught us: the ESP32-S3 only sees 2.4 GHz, every device must be on the same network, and our iPhone hotspot name had a curly apostrophe (’).

## 2026-11-13: Vue Router and the warm-up quiz

**AI usage:** Claude Code explained Vue Router (history modes, SPAs, query vs params), compared hosting and counter costs, reviewed the quiz component step by step, and styled the start, question and end screens. Keanu set up the router and wrote the quiz logic and the player filter.

**Prompts:** "should i just add a static page in the vue project, and link to it. Or should I make use of vue router?", "can we avoid using a database here?", "how much would this cost?", "what do you think is best?", "style it make it responsive for phone", "different badges for different scores".

**Why:** The website needs a second page: a short quiz for families waiting in line, and later a detail page per book.

**How:** `createWebHistory` keeps the QR links unchanged; the results stay on `/` and the quiz is on `/questions`. A static website can't collect answers from all visitors, so instead of live percentages we show a check and a cross; live percentages would need a server (about €5 for the fair month on Cloudflare) and add risk. The quiz frame keeps the state and its children only emit updates ("props down, emits up"). The badges are stored per score in one object, like the questions.

## 2026-11-16: Joining with the physical button

**AI usage:** Claude Code passed `serverSettings` to the booths, added `AGE_SELECTED`, `addPlayer()` and the `joined` confirmation, and added the router checks to the README. The `serverSettings` object and `physicalButtonPressed` were written by Keanu.

**Prompts:** "I added a serverSettings object … on connection etc i want you to add where that data should be passed", "yes thats a good idea actually" (sending the age first), "once the physical button is pressed the ipad itself is not aware of the button press", "yes implement it".

**Why:** With the physical button, the ESP32 only sends `pressed`: the server didn't know the player's age, and the iPad didn't know the player had joined.

**How:** `serverSettings` goes along with the `BOOTH_JOIN` reply, so every booth knows on every (re)connect whether the physical button is used. The booth sends the age as soon as it's chosen (only when the button is used), and the server checks that the age group exists before storing it. Both ways of joining (Klaar and the button) now go through one `addPlayer()`, which also tells the booth "you joined"; the booth only leaves the age screen once the server confirms, also after a refresh. Debugging the router showed that a 2.4 GHz network can still be invisible to the ESP32 when it is hidden or set to WPA3 only.

## 2026-11-18: Intro video on the big screen

**AI usage:** Claude Code added the `EXPLANATION` state and the `VIDEO_ENDED` event, moved the intro video from the booths to the big screen (`screen/index.html`, `screen/js/host.js`), and split `booth/src/components/Video.vue` into a "look at the big screen" part and the explanation. The idea and the flow were Keanu's.

**Prompts:** "instead of showing the video on the ipads we will switch that logic to it showing on the big screen. This keeps all booths in sync … How would we tackle that logic." and "The order of events should be corrected. You can implement all the rest, don't do the safety net yet tho."

**Why:** Four iPads each played their own copy of a 20 MB video, out of sync and slow on Wi-Fi. One video on the big screen keeps every booth in step, and families watch it together.

**How:** The game states are now numbered in the order they happen: WAITING, LOBBY, VIDEO, EXPLANATION, GAME, END. In VIDEO the screen plays the intro and the booths show "Kijk naar het grote scherm". When the video ends, the screen sends `VIDEO_ENDED`; the server only accepts it from the screen during VIDEO, and switches everyone to EXPLANATION. Starting the game (Start button or physical button) now comes from EXPLANATION. If autoplay with sound is blocked, the screen plays the video muted. Not built yet: a fallback timeout in case the screen never reports the end of the video.

## 2026-12-02: Mini-game while waiting in line

**AI usage:** Claude Code split the queue page into `QueueGameFrame.vue` (the queue steps) and `QueueGame.vue` (the mini-game), and built the demo, the player turns, the overlays and their styling. The designs, the flow and the idea of a demo that plays the real game were Keanu's; the player selection logic and the first versions of `nextPlayer`, `newGame` and the switch timer were written by Keanu and reviewed by the AI.

**Prompts:** "split it", "the instructions are animated, an actual book falls, then the screen pauses. The shape gets drawn the book disappears", "check nextPlayer and gameOver logic", "Every time its a new players turn it should go back to the base speed … After every full circle the baseSpeed also increases", and "build it" (for "Jullie beurt!", "Zo werkt het", the player circles and the score).

**Why:** Families with a ticket can walk around for several minutes. A short drawing game on their phone keeps them close to the installation, and the whole family can play it by passing the phone around.

**How:** The frame owns the queue and passes `ticketNumber`, `nowServing`, `turn`, `error` and `timer` down as props, so the game knows nothing about Firestore. The demo is not a copy of the game: the real game loop runs with one fixed book, freezes it with a `demo` state, and a CSS-animated line plus `@animationend` "saves" it. It only shows once, using `localStorage`. Every turn goes through one `startTurn()` with a single `setTimeout`, because the first version started a new game loop and a new timer at every switch. The speed uses the points of the current turn plus a bonus per full round, instead of the total score, so player 4 no longer starts at top speed. When it's the group's turn at the installation, the game pauses (books, timer and the CSS ring around the player number) and continues afterwards with the time that was left. Learned on the way: Safari only spins a 3D `rotateY` animation if every keyframe has the same list of transforms.

## 2026-12-02: Countdown for the called group

**AI usage:** Claude Code added `setSkipAt` to `server/queue.js`, the calls in `server/index.js`, `skipAt` in `website/src/composables/useTicket.js` and the countdown in `QueueGameFrame.vue`. Keanu asked for the 3-minute timer and chose the Firestore solution after comparing it with a phone-only clock.

**Prompts:** "this should be a 3 minute timer", "the clock can just run locally dont u think?", "now that u explain it like that the firebase option does seem much better", and "put in the 0:00 line and the server one, improve the text indeed".

**Why:** The called group has 3 minutes to come to the installation, or the server skips their number. The phone should show how much of that time is left.

**How:** The server decides the skip, so it also writes when it will happen: `skipAt` (milliseconds since 1970) in `queue/status`, next to `nowServing`. Every phone counts down to that same moment with a `now` ref that ticks every second. A phone-only clock would restart after a reload, and Safari pauses timers in background tabs, so families who check their phone late would see too much time. When a round starts, the server sets `skipAt` to `null`, because the group has arrived; at 0:00 the phone shows "Ga naar het podium en toon dit nummer." instead. Who actually stands at the booths is checked by a person, not by code.

## 2026-12-08: Saved books fly to the bookcases

**AI usage:** Claude Code built the book pile (`screen/js/objects/books.js`, `pile.js`), the flight (`screen/js/objects/flight.js`, `constants/flight.js`), the parking spots in `objects/bookcase.js` and the changes to `castSpell`, the beam and the wizard animation in `screen/js/three.js`. The idea, the order of the flight (up, hold, turn, into the case), the take-from-the-top rule and the choice to let a new spell take over the beam were Keanu's.

**Prompts:** "in the middle of the floor z = 0 i want a pile of twenty books … avoid having to use physics", "its more of just a random pile", "take leaning books first, that means these should be index 0 and 1", "when a book is saved it should fly up in the air hold still for a moment turn correctly and fly into the correct rack", "stop the animation of the wizard to the furthest point … up until the point where the book is in the case", and "build it all, option b".

**Why:** A correct answer should visibly save a book: the beam hits a book on the pile, and the book flies back into the library. That makes the goal of the game (saving books) concrete on the big screen.

**How:** The pile is built without physics: rows of flat books, each row lying on the thickest book of the row below, plus two books leaning against the side. The array is in the order books get taken (leaning books first, then the rows from the top), so no book is ever left floating. Physics would have looked more natural, but books around a removed one would then need to keep simulating; taking from the top avoids that. The flight is time-based: `updateFlight` knows from the elapsed time which phase the book is in, so it also knows when the book is in the case, without any collision check. At that moment it calls `onArrive`, a callback from `castSpell` that lets the beam fade and the wizard lower the wand. The target spots are the random gaps the bookcases already had, converted to room positions with `localToWorld`. The upright rotation is built with `makeBasis` (length up, spine to the room). Every spell gets an id, so when the same wizard casts again, the older book still lands but no longer fades the new beam.

## 2026-12-11: All styling and CSS animations

**AI usage:** Claude Code wrote all the CSS and its animations. Keanu only changed small things.

**Prompt:** every styling request came with the same condition: only change the CSS, don't change any logic.

**Why:** The logic stays in Keanu's hands, while the AI takes care of how it looks and moves.

**How:** Styling tasks stay styling: no changes to scripts, events or state, only the CSS and the template structure the look needs.

## 2026-12-11: Tidying the whole codebase

**AI usage:** Claude Code restructured the booth, screen, server, ESP32 and website code, converted the CSS classes to BEM, removed unused website components and images, and added the code order to `AGENTS.md`. Keanu set the rules and went through the project one folder at a time.

**Prompts:** "over the entire project delete long comments group functions based on their purpose with one all caps comment summarising the functions group. Each function get's it's own one worded caps comment aswell. importants on top than refs then watch and compute then globals then functions. Evertything still needs to work but just tidy.", "so in short js and vue in camelCase, css in BEM", "instead of --- groupname --- do //GROUP: GROUPNAME", and "the different services of the file are clearly split socketIO, websockets, express etc."

**Why:** The files had grown feature by feature, with long comments and different naming styles, which made them hard to read and explain.

**How:** Every JS file and `<script setup>` now follows the same order: imports, props and emits, globals, computed and watchers, exports, function groups, then lifecycle or startup. JS and Vue use camelCase, constants `UPPER_SNAKE_CASE` and CSS classes BEM. It was a tidy-up only, so behaviour had to stay the same: the work was done and tested in small parts, and for the website's BEM change the computed styles before and after were compared, with no differences.

## 2026-12-12: Recovering from a dropped connection

**AI usage:** Claude Code searched for bugs, reproduced this one, and wrote the fix in `server/index.js`, `booth/src/App.vue` and `booth/src/components/Game.vue`. Keanu asked for the tests, questioned the proposed solution and approved it before it was built.

**Prompts:** "Try to locate major buggs issues that can occur during. That includes the queue the minigame.", "confirm them with testing", "how could we potentially solve problem 2, is this not a hardware limitation?", "why do we have to keep track of the amount of rejoins tho?" and "yes make the changes, but keep the correct case naming going on camelCase etc."

**Why:** The booth locks after sending an answer and only unlocked when a new riddle arrived. If the Wi-Fi dropped and the answer or the next riddle got lost, that player was stuck for the rest of the round. Wi-Fi drops can't be prevented, so the game has to recover from them.

**How:** The server already knows each player's riddle (`player.current`), so it now sends it in the `BOOTH_JOIN` reply during a round. The booth keeps a `connected` ref: when it turns `true` again, `Game.vue` unlocks and the player can answer again. A counter of rejoins was the first idea, but `connected` says what it means. Tested in headless Chrome by cutting the connection through a small proxy, once losing the answer and once losing the next riddle. Not yet tested on a real iPad. Known gap, seen in the code but not tested: if the iPad reconnects before the server notices the old connection is gone, it may get another booth number.

## 2026-12-12: One team number everywhere

**AI usage:** Claude Code found the cause during bug testing and wrote the change in `server/index.js` and `screen/js/host.js`. Keanu turned down the first solution because it added a new counter, and asked what happens when the queue is off.

**Prompts:** "now this bug  Team numbers differ, what is the cause?", "I don't really like the idea of constantly adding new counters and checks.", "hve we considered what happens if the serversetting set queueUsed to false?" and "yes add the extra check."

**Why:** A family could be team 16 on their phone and the booth, but Team 1 on the big screen. The leaderboard counted the rounds played, while the queue counts tickets.

**How:** Each leaderboard entry now gets a `teamName`, made from `roundNumber`, which the server already kept for the queue. A family without a ticket is called "Gasten", so several walk-ins share a name; their own row is still marked "Jullie team". With the queue off, teams are numbered by round as before. `groupId` stays as the hidden unique number that highlights the row. Tested with the real big screen in headless Chrome, with a fake queue, once with the queue on and once with it off.

## 2026-12-12: Swapping in a spare iPad

**AI usage:** Claude Code found the bug during testing and changed the `BOOTH_JOIN` handler in `server/index.js`. Keanu questioned the first version of the code: a function inside the handler was moved outside, and it was renamed to `isTaken`.

**Prompts:** "replacement iPad gets number null what did you mean by this?", "How does the server remember the current ipads exactly?", "I dont like functions in functions. […] Just place it outside and call it." and "yes that would indeed be better, throw it in and test."

**Why:** If an iPad broke or ran out of battery, a spare one could not join: the server counted every number that was ever used, so it said all booths were full. Restarting the server was the only way out, and that wipes the leaderboard of the day.

**How:** The server keeps `booths`, a list of booth number to connection. A number now only counts as taken while an iPad is connected on it (`isTaken`), so a new iPad gets the first free one. An iPad that reconnects still gets its own number back. Players belong to a booth number, so a spare continues that player's game. Tested with scripted clients against a copy of the server, not yet with real iPads. After a sudden drop, the server can take a short while to notice, so a spare may have to reload.

## 2026-12-12: Walk-ins no longer get locked out

**AI usage:** Claude Code found the bug during testing and changed `server/index.js`, `QueueGameFrame.vue` and `QueueGame.vue` on the website. Keanu questioned the solution step by step and set the rule that the waiting family keeps its turn for the next round.

**Prompts:** "it checks if there is atleast one active player tho if im not misremembering.", "it shouldnt show the next number after that round it should show the number of which it is its turn the next round thn.", "how does this new code influence the password logic?" and "add it and make sure the new label is not way too large for the screen to cleanly display."

**Why:** When nobody was waiting, walk-ins could join. If someone then took a number on their phone, the server called them at once, and the walk-ins got a password screen they could not pass.

**How:** The server only calls a new number when nobody is using the booths (`playersBusy`). The walk-in round has no number, so the queue does not move and the waiting family is called when it ends. Their phone says "Bijna aan de beurt!" in the meantime. To tell that apart from their own turn without a new field, the password now stays in Firestore after it is typed in, so an empty password means "not called yet". It is still replaced or erased when the queue moves on. Tested against a copy of the server with a fake queue, and the phone screens on two sizes in headless Chrome. Not yet tested on a real phone. Still open: if walk-ins leave without starting, the waiting family gets no password until that round is played.

## 2026-12-15: Loading the pose model once

**AI usage:** Claude Code looked for performance gains, explained the change step by step and wrote it in `booth/src/js/motionDetection.js` and `booth/src/App.vue`. Keanu picked this change over caching and preloading, questioned how it works and approved it.

**Prompts:** "ok any other way we can increase the performance between ipad and screen?", "nevermind that then, but im intrigued with the model loading. Take me through it.", "wont the camera immediately turn on?", "why do we need stopSpellDetection thn" and "id say put in the model logic. Dnt do the ipads cache fix."

**Why:** Every round the booth built the pose model again and threw it away afterwards, so waving only worked once that was done.

**How:** `loadModel` keeps the promise of the first load (`??=`), so every round reuses the same model, even when a round starts while it is still loading. `App.vue` calls it when the booth page opens. The camera still only turns on during the game. At the end of a round the model is reset instead of disposed, and a failed load is tried again next round. Tested in headless Chrome with a fake camera: three rounds requested the model once. Not yet tested or timed on a real iPad.
