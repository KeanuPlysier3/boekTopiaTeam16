# Boektopia's Boekverslinder

An interactive installation for the Boektopia book fair. A dragon has thrown the books on a pile. Families team up as wizards, answer riddles about books and characters, and cast spells that fly the books back into the bookcases.

**Live:** https://keanuplysier3.github.io/boekTopiaTeam16/

**Setting it up at the fair?** Follow **[SETUP.md](SETUP.md)** (materials, router, wiring, Arduino, Firebase, starting the game). This README explains how the project is built.

## Materials

Only the components are listed here, not the booths themselves. Both lists have the **same items and amounts**: the first one is everything bought new, the second one is the same list bought second hand. Prices include VAT and leave out shipping. The full checklist for the fair is in [SETUP.md](SETUP.md#2-check-the-material-list).

The amounts count **4 booths**: every booth has its own iPad, button, LED strip, ESP32, adapter and so on. The TV, laptop, router, Ethernet adapter and cables are central and bought once, and the power strips are 1 central plus 1 per booth. A price with **~** is an estimate, not taken from a shop page.

### Bought new

| Item | Amount | Shop | Unit price (euro) | Total (euro) |
|---|---|---|---|---|
| [43 inch 4K TV, big screen](https://www.coolblue.be/en/televisions/43-inch-televisions) | 1 | Coolblue | 415.00 | 415.00 |
| [Server laptop (MacBook Air 13 inch)](https://www.bechtle.com/be/shop/apple-macbook-air-13-m4-16-256gb-sky--4890639-73--p) | 1 | Bechtle (M4, 16 GB, 256 GB) | 857.00 | 857.00 |
| [iPad, 64 GB](https://swappie.com/be/ipad/ipad-9-2021-10.2/ipad-9-2021-10-2-64gb-zilver/) | 4 | Amazon (10th generation) | 306.00 | 1224.00 |
| iPad charger and cable | 4 | Apple or any shop | ~20.00 | ~80.00 |
| [HDMI cable, 2 m](https://www.kiwi-electronics.com/nl/hdmi-2-0-high-speed-kabel-2m-4016) | 1 | Kiwi Electronics | 9.95 | 9.95 |
| Ethernet cable | 1 | any shop | ~5.00 | ~5.00 |
| Power strip | 5 | any shop | ~10.00 | ~50.00 |
| [GL.iNet GL-SFT1200 (Opal) router](https://www.amazon.com.be/-/en/GL-iNet-GL-SFT1200-Secure-Travel-Router/dp/B09N72FMH5) | 1 | Amazon.com.be | 40.99 | 40.99 |
| [TP-Link UE300C USB-C to Ethernet adapter](https://www.amazon.com.be/-/en/TP-Link-Gigabit-Ethernet-UE300C-Compatible/dp/B08FYB5HHK) | 1 | Amazon.com.be | 10.99 | 10.99 |
| [Large arcade button with LED, 60 mm, white](https://www.kiwi-electronics.com/en/large-arcade-button-with-led-60mm-white-1564) | 4 | Kiwi Electronics | n/a | n/a |
| [WS2812B LED strip, 5 m, 60 LEDs per metre, IP20](https://www.hobbyelectronica.nl/en/product/led-strip-ws2812b-rgb-5m-60led-ip20/) | 4 | HobbyElectronica | 19.95 | 79.80 |
| [JST-SM 3-pin extension cable, 30 cm](https://www.tinytronics.nl/nl/verlichting/led-strips/accessoires/jst-sm-3p-compatible-verlengkabel-30cm) | 4 | TinyTronics | 2.00 | 8.00 |
| [Electrolytic capacitor, 1000 uF 25 V (pack of 5)](https://www.tinytronics.nl/nl/componenten/condensatoren/aishi-elektrolytische-condensator-1000uf-25v-5-stuks) | 4 | TinyTronics | 1.10 | 1.10 |
| [DC jack, female, 2.1 x 5.5 mm, screw terminals](https://www.bitsandparts.nl/en/power-jack-plug-female-dc-2-1x5-5mm-with-block-terminal-connection-p103240) | 4 | Bits & Parts | 1.25 | 5.00 |
| [ESP32-S3-DevKitC-1 N8R8 development board](https://www.tinytronics.nl/nl/development-boards/microcontroller-boards/met-wi-fi/espressif-esp32-s3-devkitc-1-n8r8-8mb-flash-8mb-psram) | 4 | TinyTronics | 22.25 | 89.00 |
| [5 V, 3 A power adapter, barrel plug 5.5 x 2.1 mm](https://benl.rs-online.com/web/p/ac-dc-adapters/2064920) | 4 | RS | 18.13 | 72.52 |
| USB-C data cable | 1 | any shop | ~5.00 | ~5.00 |
| [Solderable breadboard](https://eu.robotshop.com/nl/products/sparkfun-soldeerbaar-breadboard) | 4 | RobotShop | 7.65 | 30.60 |
| [Resistor, 330 ohm](https://www.bitsandparts.nl/en/resistor-330-ohm-1-4w-5pct-p101277) | 4 | Bits & Parts | ~0.10 | ~0.40 |
| [Terminal block (WAGO 222, 3-way)](https://www.bitsandparts.nl/en/wire-clamp-wago-222-3-way-p1934043) | 4 | Bits & Parts | ~1.00 | ~4.00 |
| Power wire, 0.75 mm2, red and black (4 m of each) | 8 | Bits & Parts or Tinytronics (per metre) | ~1.20 | ~9.60 |
| [Thin wire, 0.14 to 0.35 mm2 (4 m)](https://www.bitsandparts.nl/en/Wire-for-connecting-RGB-LEDs-0.35mm%C2%B2-22AWG-per-meter-p1920157) | 4 | Bits & Parts (per metre) | ~0.40 | ~1.60 |
| MDF pieces for the 4 podiums (what we paid) | 4 podiums | our podiums | n/a | 12.00 |
| Wood glue for the 4 podiums (what we paid) | 1 | our podiums | n/a | 10.00 |
| **Total** (without the arcade buttons, price unknown) | | | | **3021.55** |

Only 1 LED strip is in the order emails so far, so 3 more strips (59.85) still have to be bought or confirmed. A few prices are from the orders in our mailbox (strip, cables, jack, capacitor, router, adapter), the rest are shop prices from December 2026.

### Second hand

Estimates in euro, based on refurbished and used offers online. No private second-hand listings could be checked, so real prices may be lower. Items that cannot be found second hand (new electronics, parts that are sold by the metre, router) are not counted in the total, so this total is lower than the real cost of the whole list.

| Item | Amount | Where to look | Unit price (euro) | Total (euro) |
|---|---|---|---|---|
| 43 inch 4K TV, big screen | 1 | Coolblue Tweedekans, 2dehands | ~332.00 | ~332.00 |
| Server laptop (MacBook Air 13 inch) | 1 | Swappie, Leapp (M1) | ~499.00 | ~499.00 |
| iPad, 64 GB | 4 | Swappie, 2dehands (9th generation) | ~199.00 | ~796.00 |
| iPad charger and cable | 4 | 2dehands | ~10.00 | ~40.00 |
| HDMI cable, 2 m | 1 | 2dehands | ~5.00 | ~5.00 |
| Ethernet cable | 1 | 2dehands | ~3.00 | ~3.00 |
| Power strip | 5 | 2dehands | ~5.00 | ~25.00 |
| GL.iNet GL-SFT1200 (Opal) router | 1 | not found second hand | n/a | n/a |
| TP-Link UE300C USB-C to Ethernet adapter | 1 | not found second hand | n/a | n/a |
| Large arcade button with LED, 60 mm, white | 4 | not found second hand | n/a | n/a |
| WS2812B LED strip, 5 m, 60 LEDs per metre, IP20 | 4 | not found second hand | n/a | n/a |
| JST-SM 3-pin extension cable, 30 cm | 4 | not found second hand | n/a | n/a |
| Electrolytic capacitor, 1000 uF 25 V (pack of 5) | 4 | not found second hand | n/a | n/a |
| DC jack, female, 2.1 x 5.5 mm, screw terminals | 4 | not found second hand | n/a | n/a |
| ESP32-S3-DevKitC-1 N8R8 development board | 4 | not found second hand | n/a | n/a |
| 5 V, 3 A power adapter, barrel plug 5.5 x 2.1 mm | 4 | not found second hand | n/a | n/a |
| USB-C data cable | 1 | not found second hand | n/a | n/a |
| Solderable breadboard | 4 | not found second hand | n/a | n/a |
| Resistor, 330 ohm | 4 | not found second hand | n/a | n/a |
| Terminal block (WAGO 222, 3-way) | 4 | not found second hand | n/a | n/a |
| Power wire, 0.75 mm2, red and black (4 m of each) | 8 | not found second hand | n/a | n/a |
| Thin wire, 0.14 to 0.35 mm2 (4 m) | 4 | not found second hand | n/a | n/a |
| MDF pieces for the 4 podiums | 4 podiums | not found second hand | n/a | n/a |
| Wood glue for the 4 podiums | 1 | not found second hand | n/a | n/a |
| **Total** (only the items found second hand) | | | | **~1700.00** |

## Contents

1. [The game in one picture](#1-the-game-in-one-picture)
2. [The network](#2-the-network)
3. [Folders in the root](#3-folders-in-the-root)
4. [Server](#4-server)
5. [Booth (iPad)](#5-booth-ipad)
6. [Screen (big screen)](#6-screen-big-screen)
7. [ESP32 (button and LED strip)](#7-esp32-button-and-led-strip)
8. [Website](#8-website)
9. [Running it](#9-running-it)

---

## 1. The game in one picture

One booth is one player. A team plays on 1 to 4 booths.

```mermaid
stateDiagram-v2
    direction TB
    [*] --> WAITING
    WAITING --> LOBBY: Volgende (big screen)
    LOBBY --> VIDEO: player 1 starts
    VIDEO --> EXPLANATION: intro video ends
    EXPLANATION --> GAME: player 1 starts
    GAME --> END: 20 books saved, or time is up
    END --> LOBBY: reset
```

| State | iPad | Big screen |
|---|---|---|
| `WAITING` | waiting screen | QR code to connect the iPads |
| `LOBBY` | password (with queue), then age | wizards light up as players join |
| `VIDEO` | "watch the big screen" | intro video |
| `EXPLANATION` | how to play | how to play |
| `GAME` | riddles, camera for the spell | 3D library, timer, saved books |
| `END` | QR code with your books | leaderboard of the day |

### What one correct answer does

```mermaid
%%{init: {"sequence": {"messageMargin": 60}}}%%
sequenceDiagram
    actor P as Player
    participant B as iPad
    participant S as Server
    participant E as ESP32
    participant C as Big screen

    P->>B: picks an answer and waves to cast
    B->>S: riddle:answer
    S->>S: checks the answer
    S->>B: answer:feedback
    S->>B: riddle:send (next riddle)
    Note over B: feedback card turns into a spell<br/>and flies off the iPad
    Note over S: waits 3 s (SPELL_DELAY)
    S->>E: castSpell
    Note over E: light runs along the LED strip
    S->>C: player:castSpell
    Note over C: wizard casts, a book flies<br/>from the pile into a bookcase
    C->>S: book:saved
    S->>C: new number of saved books
```

---

## 2. The network

Everything in the game talks to **one laptop** over **our own router**. Internet is only needed for the queue.

![Network overview: the iPads, ESP32s, MacBook and big screen are on our own local network. The router gets internet by repeating the Boektopia Wi-Fi. Waiting families scan a QR poster, load the website from GitHub Pages and take a ticket in Firestore, which the MacBook listens to.](docs/network.png)

```mermaid
flowchart TB
    subgraph local["Our own router (2.4 GHz Wi-Fi)"]
        direction TB
        subgraph booth["Booth × 4"]
            IPAD["iPad<br/>booth app"]
            ESP["ESP32<br/>button + LED strip"]
        end
        LAPTOP["Laptop<br/>server"]
        SCREEN["Big screen<br/>screen app"]
    end

    subgraph online["Internet"]
        FIRE[("Firestore<br/>the queue")]
        SITE["Website<br/>GitHub Pages"]
        PHONE["Family's phone<br/>mobile data"]
    end

    IPAD <-- "Socket.io over HTTPS :3000" --> LAPTOP
    ESP <-- "WebSocket :3001" --> LAPTOP
    LAPTOP -- "HDMI" --> SCREEN
    LAPTOP <-. "tickets and password" .-> FIRE
    PHONE --> SITE
    SITE <-.-> FIRE
    IPAD -. "QR code, scanned" .-> PHONE
```

| From | To | How | What goes over it |
|---|---|---|---|
| iPad | Laptop | Socket.io, HTTPS `:3000` | age, answers, riddles, game state |
| Big screen | Laptop | Socket.io, HTTPS `:3000` | game state, spells, saved books, leaderboard |
| ESP32 | Laptop | plain WebSocket `:3001` | `hello 1`, `pressed` → / ← `castSpell` |
| Laptop | Firestore | internet | queue numbers and password |
| Phone | Website | mobile data | the queue, and the books after the game |

Three rules:

- **The server decides everything.** Timer, right or wrong, saved books, leaderboard.
- **All devices are on the same network.** The ESP32 only sees 2.4 GHz.
- **The phone never reaches the laptop.** The results travel inside the QR code's URL.

**Setup:** [router, repeater mode and fixed IP addresses](SETUP.md#4-router) · [how the system is built](SETUP.md#3-how-the-system-is-built)

---

## 3. Folders in the root

```
installation/
│
├── server/      Node server: the rules of the game
├── booth/       Vue app on the iPads
├── screen/      three.js app on the big screen
├── esp32/       Arduino code for button + LED strip
├── website/     public website: queue and book results
│
├── shared/      code and data used by more than one part
├── docs/        screenshots for README.md and SETUP.md
├── tests/       experiments, not part of the game
│
├── .github/     puts the website online automatically
├── .vscode/     one shortcut that starts everything
│
├── README.md      this file
├── SETUP.md       how to set it up at the fair
├── AIdevDiary.md  diary of the big chunks built with AI
└── AGENTS.md      instructions for AI assistants
```

How they depend on each other:

```mermaid
flowchart TB
    shared["shared/"] --> server["server/"]
    shared --> booth["booth/"]
    shared --> screen["screen/"]
    shared -- "npm run books<br/>(copy)" --> website["website/"]
    booth -- "build → dist/" --> server
    screen -- "build → dist/" --> server
    esp32["esp32/"] <-- "WebSocket" --> server
```

### shared/

```
shared/
├── events.js        every socket event name + the game states
├── game.js          BOOKS_TO_SAVE (20), used by server and screen
├── riddles.json     all riddles, grouped by age: 8-10, 11-13, 14-16, 17+
└── OldRiddles.json  earlier version, not used
```

### tests/

```
tests/
├── pose-test/    trying out camera motion detection
└── symbol-test/  trying out drawing symbols on a phone
```

### .github/ and .vscode/

```
.github/workflows/deploy-website.yml   push to main with changes in website/ → site goes online
.vscode/tasks.json                     Cmd/Ctrl+Shift+B → server, booth, screen and website
```

---

## 4. Server

**Stack:** Node.js (ES modules) · Express · Socket.io · ws · firebase-admin · no database for the game

```
server/
├── index.js        the whole game logic
├── queue.js        talks to Firestore (only when queueUsed is true)
├── .env.example    PORT and other settings, copy to .env
├── firebase-key.json   secret key for the queue (never on GitHub)
└── localhost.crt / localhost.key   HTTPS certificate (you create these)
```

```mermaid
flowchart TB
    IN1["iPads<br/>Socket.io"] --> CORE
    IN2["Big screen<br/>Socket.io"] --> CORE
    IN3["ESP32s<br/>WebSocket"] --> CORE

    subgraph CORE["index.js (state in memory)"]
        direction TB
        A["game state"]
        B["players + riddles"]
        C["timer"]
        D["saved books"]
        E["leaderboard"]
    end

    CORE <--> Q["queue.js"] <--> F[("Firestore")]
    CORE --> OUT["serves<br/>booth/dist and screen/dist"]
```

Two switches at the top of `index.js`:

| Setting | `true` | `false` |
|---|---|---|
| `espUsed` | physical buttons and LED strips | players tap a button on the iPad |
| `queueUsed` | online queue with team numbers and a password | walk up and play |

> The leaderboard lives in memory. Restarting the server clears it.

**Setup:** [server options](SETUP.md#5-server-options) · [certificate](SETUP.md#15-create-the-certificate) · [.env file](SETUP.md#16-create-the-env-file) · [Firebase key](SETUP.md#87-add-the-key-file)

---

## 5. Booth (iPad)

**Stack:** Vue 3 (`<script setup>`) · Vite · Socket.io client · TensorFlow.js pose detection · qrcode

| Welcome | Riddle |
|---|---|
| ![Welcome screen on the iPad](docs/ipad-age.png) | ![A riddle with four answers](docs/ipad-game.png) |
| **Right answer** | **End: QR code** |
| ![Feedback card after a right answer](docs/ipad-feedback.png) | ![End screen with the QR code](docs/ipad-end.png) |

```
booth/
├── src/
│   ├── App.vue                 socket logic, decides which screen shows
│   ├── components/
│   │   ├── Waiting.vue         before the game
│   │   ├── PasswordScreen.vue  password from the queue
│   │   ├── Age.vue             choose your age
│   │   ├── TeamCheck.vue       "is everyone ready?" for player 1
│   │   ├── Video.vue           intro and explanation
│   │   ├── Game.vue            riddle, answers, camera
│   │   ├── FeedbackToast.vue   right or wrong, the flying spell
│   │   ├── End.vue             QR code with your books
│   │   └── NotPlaying.vue      a round is busy without this booth
│   └── js/
│       ├── motionDetection.js  camera → arm waving → spell, plus the wizard hat
│       └── mediapipePose.js    stand-in so the build works
└── public/                     everything is offline
    ├── books/
    │   ├── covers/             book covers
    │   ├── characters/         comic and book characters
    │   └── authors/            author photos + CREDITS.md
    ├── images/
    │   ├── backgrounds/        full-screen backgrounds
    │   ├── decor/              corners, stars, glow, moon, crown
    │   ├── icons/              check, hint, tip, hourglass, arrow
    │   ├── characters/         the big wizards
    │   ├── wizards/            wizard heads, waving body and arm
    │   ├── hats/               hats drawn on the camera
    │   ├── cards/              podium slots, answer buttons, age input
    │   └── feedback/           right and wrong
    ├── audio/                  click sound
    ├── fonts/
    └── models/                 pose model
```

Data goes one way in, events go back up:

```mermaid
flowchart TB
    S["Server"] -- "socket events" --> APP["App.vue<br/>state in refs"]
    APP -- "props ↓" --> COMP["Screen component<br/>e.g. Game.vue"]
    COMP -- "emit ↑" --> APP
    APP -- "socket.emit" --> S
```

How a wave becomes a spell:

```
camera ──► pose model finds ──► arm raised and moved ──► answer is
           shoulder, elbow,      back and forth           sent to
           wrist                                          the server
```

**Setup:** [build the iPad app and start the game](SETUP.md#17-build-the-ipad-and-screen-apps) · [stop the iPad changing its address](SETUP.md#a-ipads)

---

## 6. Screen (big screen)

**Stack:** three.js (WebGPU) · plain JavaScript modules · Vite · Socket.io client · qrcode

```
screen/
├── index.html      all overlays: lobby, video, timer, leaderboard
├── js/
│   ├── host.js     socket events → shows the right overlay
│   ├── three.js    the 3D scene and the animation loop
│   ├── objects/    builds one thing each
│   │   ├── wizard.js  dragon.js  spell.js  flight.js
│   │   ├── pile.js    books.js   bookcase.js
│   │   └── wall.js    ground.js  ceiling.js  sky.js  haze.js
│   │       bookshelf.js  smallBookshelf.js
│   ├── constants/  sizes, positions, speeds and colours per object
│   └── helpers/    resizing the renderer
└── public/
    ├── images/
    │   ├── backgrounds/    full-screen backgrounds
    │   ├── decor/          corners, ornaments, stars, glow, crown
    │   ├── icons/          check, book, clock
    │   ├── characters/     wizards in the lobby
    │   ├── cards/          podium slots
    │   ├── explanation/    layers of step1/, step2/, step3/
    │   └── results/        win and loss
    ├── textures/           used by three.js
    │   ├── environment/    wall, ground, sky
    │   ├── dragon/         dragon sprite sheets
    │   ├── wizards/        the four wizards
    │   └── books/          book spines
    ├── audio/
    │   ├── music/          menu and battle music
    │   ├── spells/         casting sounds
    │   ├── dragon/         wing flaps, roars/ for the angry dragon
    │   ├── wizards/        jump voices
    │   └── results/        victory and defeat
    ├── video/              intro video
    └── fonts/
```

```mermaid
flowchart TB
    S["Server"] --> H["host.js"]
    H --> HTML["HTML overlays<br/>text, timer, leaderboard"]
    H -- "castSpell()<br/>setWizards()<br/>resetScene()" --> T["three.js"]
    T --> O["objects/"]
    C["constants/"] --> O
```

| Lobby: players join | Game: the library |
|---|---|
| ![Lobby with two wizards ready](docs/screen-lobby.png) | ![3D library with the dragon, the pile of books and the wizards](docs/screen-game.png) |
| **A spell is cast** | **End: the scoreboard** |
| ![Two wizards casting spells that lift books](docs/screen-spell.png) | ![Scoreboard of the day](docs/screen-end.png) |

One saved book:

```
spell cast ─► beam hits a book ─► lift ─► hover ─► turn ─► travel ─► slide into a gap ─► book:saved
```

**Setup:** [build the screen app](SETUP.md#17-build-the-ipad-and-screen-apps) · [start the server](SETUP.md#91-start-the-server)

---

## 7. ESP32 (button and LED strip)

**Stack:** ESP32-S3 · Arduino C++ · WebSockets (Markus Sattler) · Adafruit NeoPixel

```
esp32/websocket/
├── websocket.ino       the code, the same for all 4 booths
├── secrets.example.h   copy to secrets.h
└── secrets.h           Wi-Fi name and password (never on GitHub)
```

![Wiring of the ESP32, button and LED strip](docs/wiring.png)

```mermaid
%%{init: {"sequence": {"messageMargin": 60}}}%%
sequenceDiagram
    participant E as ESP32
    participant S as Server
    E->>S: hello 1 (I am booth 1)
    E->>S: pressed
    S->>E: castSpell
    Note over E: colour of this booth runs along the strip
```

Set these per board in `websocket.ino`: `BOOTH` (1 to 4) and `SERVER_IP` (the laptop).

| Booth | Shape | Colour |
|---|---|---|
| 1 | triangle | red |
| 2 | circle | gold |
| 3 | square | purple |
| 4 | diamond | blue |

**Setup:** [materials](SETUP.md#2-check-the-material-list) · [wire the booth](SETUP.md#6-build-a-booth) · [program the ESP32s](SETUP.md#7-program-the-esp32s)

---

## 8. Website

**Stack:** Vue 3 · Vue Router · Vite · Firebase (anonymous sign-in + Firestore) · hosted on GitHub Pages

<img src="docs/website-results.png" alt="Results page on a phone with the books of this player" width="35%">

It runs on the family's own phone and does two jobs:

```mermaid
flowchart TB
    subgraph before["Before the game"]
        direction TB
        Q1["/game<br/>take a number"] --> Q2["wait, play a minigame<br/>/questions"] --> Q3["your turn:<br/>password"]
    end
    subgraph after["After the game"]
        direction TB
        R1["scan the QR code<br/>on the iPad"] --> R2["/<br/>the books you met"] --> R3["/bookDetails/:id<br/>one book + where at the fair"]
    end
    before --> after
```

```
website/
├── src/
│   ├── router.js          the pages
│   ├── components/        Queue*.vue = queue, Book*.vue + Results.vue = results
│   ├── composables/
│   │   └── useTicket.js   the queue ticket, live from Firestore
│   └── data/books.json    copy of the riddle books
├── scripts/
│   ├── firebase.js        Firebase config
│   ├── findBooks.js       ids from the link → books
│   ├── recognizer.js      recognises drawn symbols in the minigame
│   └── copyBooks.js       npm run books
└── public/
    ├── books/
    │   ├── covers/            book covers
    │   └── characters/        comic and book characters
    ├── images/
    │   ├── backgrounds/       full-screen backgrounds
    │   ├── decor/             corners, ornaments, stars, dragon
    │   ├── icons/             hourglass
    │   ├── wizards/           wizard portraits, results/ for the book list
    │   └── queueGame/         wizards/ and symbols/ of the minigame
    └── fonts/
```

How the queue works without the phone ever reaching the laptop:

```mermaid
%%{init: {"sequence": {"messageMargin": 60}}}%%
sequenceDiagram
    participant P as Phone
    participant F as Firestore
    participant S as Server
    P->>F: requests/{me}: a ticket, please
    F->>S: new request
    S->>F: tickets/{me}: you are number 14
    F->>P: number 14
    S->>F: queue/status: now serving + password
    F->>P: it's your turn
```

The QR code carries the results in the URL, so nothing has to be stored:

```
…/boekTopiaTeam16/?c1=3,12&w1=7
                    │       └── booth 1 got riddle 7 wrong
                    └────────── booth 1 got riddles 3 and 12 right
```

After changing `shared/riddles.json`, run `cd website && npm run books` and commit `books.json`.

**Setup:** [set up the queue with Firebase](SETUP.md#8-set-up-the-queue)

---

## 9. Running it

First time: run `npm install` in `server/`, `booth/`, `screen/` and `website/`, create the certificate and `server/.env` ([SETUP.md, section 8](SETUP.md#9-start-the-game)).

### Development

**Cmd/Ctrl+Shift+B** in VS Code starts everything.

If the shortcut doesn't work, start each part yourself, each in its own terminal, from the main folder:

```bash
cd server && npm run dev
```

```bash
cd booth && npm run dev -- --host
```

```bash
cd screen && npm run dev -- --host
```

```bash
cd website && npm run dev
```

| Part | Address |
|---|---|
| Server | `https://<laptop-ip>:3000` |
| Booth | `https://<laptop-ip>:5173/booth/` |
| Screen | `http://<laptop-ip>:5174` |
| Website | `http://<laptop-ip>:5175` |

### At the fair

```bash
cd booth && npm run build
cd ../screen && npm run build
cd ../server && npm start
```

| Open on | Address |
|---|---|
| Big screen | `https://<laptop-ip>:3000/` |
| iPads | `https://<laptop-ip>:3000/booth/` |
