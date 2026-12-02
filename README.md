# Wizards vs. the Dragon (Boektopia)

An interactive installation for the Boektopia book fair. Families team up as wizards and defeat a dragon on a big screen by answering "Wie ben ik?" riddles about characters from Flemish and Dutch-language books and comics.

Each player has their own booth with an iPad and a button. A correct answer casts a spell and the dragon takes damage. After 3 minutes (or when the dragon is beaten) the big screen shows the leaderboard of the day, and every booth shows a QR code. A parent scans it and sees the books their kids met.

This README is written for the people setting up and running the game at the fair. The developer notes are at the bottom.

---

## Contents

1. [What is what](#1-what-is-what)
2. [The golden rule: one network](#2-the-golden-rule-one-network)
3. [Setting up at the fair](#3-setting-up-at-the-fair)
4. [The booth hardware (ESP32 + button)](#4-the-booth-hardware-esp32--button)
5. [Troubleshooting](#5-troubleshooting)
6. [Developer notes](#6-developer-notes)
7. [Firebase setup (the queue)](#7-firebase-setup-the-queue)

---

## 1. What is what

| Part | What it is | Where it runs |
|---|---|---|
| **Laptop** | Runs the server. The server decides everything: the timer, the dragon's health, right and wrong answers, the leaderboard. | Next to the big screen |
| **Big screen** | Shows the dragon, the wizards, the timer and the leaderboard. It's a browser window on the laptop, sent to the screen over HDMI. | Laptop → HDMI |
| **Booth iPad** (1 to 4) | Shows the riddles to one player. | On each booth |
| **Booth ESP32** (1 to 4) | A small board inside each booth with the start button (and later the LED strip). | Inside each booth |
| **Router** | Our own Wi-Fi network. **No internet is needed.** | Anywhere near the booths |
| **Results website** | The page behind the QR code. It's hosted online, because the parent's phone uses mobile data, not our Wi-Fi. | Online |

```
                    ┌─────────────────────────┐
                    │  Router  (2.4 GHz Wi-Fi) │
                    └────────────┬────────────┘
         ┌───────────────┬───────┴───────┬────────────────┐
         │               │               │                │
   ┌─────┴─────┐   ┌─────┴─────┐   ┌─────┴─────┐    ┌─────┴──────┐
   │  Laptop   │   │ iPad      │   │ ESP32     │    │ ... booth  │
   │  server   │   │ booth 1   │   │ booth 1   │    │ 2, 3 and 4 │
   │ 192.168.  │   └───────────┘   └───────────┘    └────────────┘
   │   0.10    │
   └─────┬─────┘
         │ HDMI
   ┌─────┴─────┐
   │ Big screen│
   └───────────┘
```

**How the parts talk to each other**

- The **iPads and the big screen** connect to the laptop on port **3000** (HTTPS, Socket.io).
- The **ESP32s** connect to the laptop on port **3001** (a plain WebSocket).
- Nothing talks to anything else directly: **everything goes through the laptop.**

---

## 2. The golden rule: one network

> **The laptop, every iPad and every ESP32 must be on the same Wi-Fi network: our own router.**

If one device is on a different network, it can't find the laptop, even though its own Wi-Fi works fine. This is the most common cause of "it doesn't connect".

Things that look like the same network, but aren't:

- **The fair's public Wi-Fi.** Public and guest networks almost always use *client isolation*: devices can reach the internet, but not each other. **Never use them.**
- **A phone hotspot** for one device and the router for another. Two different networks.
- **A "Guest" network** on our own router. Usually isolated too.

### Why the router must broadcast 2.4 GHz

The ESP32 boards **can only use 2.4 GHz Wi-Fi**. They can't see 5 GHz networks at all. Most routers send both; make sure 2.4 GHz is switched on. Ideally give the 2.4 GHz network its own name (for example `boektopia`), and connect *everything* to that one. iPads and laptops work fine on 2.4 GHz.

### Router settings the ESP32 needs

Check these once in the router's settings page (usually `192.168.0.1`):

| Setting | Must be | Why |
|---|---|---|
| **Band** | **2.4 GHz** on | The ESP32 can't see 5 GHz. |
| **Security** | **WPA2-Personal** or **WPA2/WPA3 mixed**, **not WPA3 only** | The ESP32 often can't join a WPA3-only network. |
| **Network name (SSID)** | **broadcast**, not hidden | The ESP32 only joins networks it can see. |
| **Network name** | plain: letters, digits, `-` (e.g. `boektopia`) | Spaces, apostrophes and emoji are easy to get wrong in the code. |
| **Guest network / client isolation** | **off** for our network | With isolation on, devices can't reach each other, so the ESP32 can't reach the laptop. |

### Checking the network without the router's settings page

You can check the band and security from the laptop, once it's connected to the network:

```bash
netsh wlan show interfaces
```

Look at these lines:

| Line | Good | Problem |
|---|---|---|
| `Band` | `2.4 GHz` | `5 GHz`: the ESP32 can't see this network |
| `Channel` | `1` to `13` (2.4 GHz) | `36` or higher (5 GHz) |
| `Authentication` | `WPA2-Personal` | `WPA3-Personal`: probably WPA3 only, change it to WPA2 or mixed |

To see **every** network around you, with the band of each:

```bash
netsh wlan show networks mode=bssid
```

The ESP32 is also a test: at startup it prints every network it can see (see [section 4](#what-the-serial-monitor-tells-you)). If our network isn't in that list, it's 5 GHz only, hidden, or too far away.

### The laptop's fixed address

The ESP32s have the laptop's address written in their code: **`192.168.0.10`**. So the laptop must always get that address. Set this once in the router (look for *DHCP reservation* or *static lease*, and link the laptop's MAC address to `192.168.0.10`).

---

## 3. Setting up at the fair

Follow this in order. Tick each step off.

### Step 1: Router

1. Plug in the router and wait until the Wi-Fi light is on.
2. Check that the **2.4 GHz** network is on, uses **WPA2** (not WPA3 only) and is **not hidden**. See [Router settings the ESP32 needs](#router-settings-the-esp32-needs).
3. Don't connect it to the fair's internet. It's not needed.

### Step 2: Laptop and server

1. Connect the laptop to **our router's Wi-Fi**.
2. Check its address: open a terminal and run `ipconfig` (Windows). Under *Wireless LAN adapter Wi-Fi*, the **IPv4 Address** must be `192.168.0.10`. If it isn't, see [Troubleshooting](#the-laptop-doesnt-get-1921680010).
3. Start the server:
   ```bash
   cd server
   npm start
   ```
   The terminal prints the address, for example `https://192.168.0.10:3000`.
4. When Windows asks whether **Node.js** may communicate on networks, choose **Allow** for **Private networks**. (If you clicked it away, see [Troubleshooting](#the-windows-firewall-blocks-connections).)
5. Leave this terminal open for the whole day. Closing it stops the game.

### Step 3: Big screen

1. Connect the big screen to the laptop with HDMI.
2. Open **Brave or Chrome** on the laptop and go to **`https://192.168.0.10:3000`**.
3. The browser warns that the connection is not private. That's expected (we use our own certificate). Click **Advanced → Continue to 192.168.0.10**.
4. Drag the window to the big screen and press **F11** for full screen.
5. The setup screen shows a QR code and how many booths are connected.

### Step 4: Booth iPads

Do this for every iPad:

1. Connect the iPad to **our router's Wi-Fi**.
2. Scan the QR code on the big screen, or type **`https://192.168.0.10:3000/booth/`** in Safari.
3. Safari warns that the connection is not private. Tap **Show Details → visit this website → Visit Website**.
4. The iPad shows *"Welkom bij booth X!"*. Each iPad gets its own number automatically and remembers it.
5. Settings → Display & Brightness → **Auto-Lock: Never**.
6. Turn on **Guided Access** (Settings → Accessibility → Guided Access), open Safari on the booth page, and triple-click the side button to start it. This stops kids from leaving the game.

### Step 5: Booth ESP32s

1. Power each ESP32 (USB power adapter or power bank).
2. It connects to the Wi-Fi and the server by itself, within about 10 seconds.
3. Check the server terminal: it prints **`ESP32 for booth X connected`** for every board.
4. Press each booth's button once. The terminal prints **`button pressed on booth X`**.

> **Check that the booth numbers match.** ESP32 *booth 2* must stand next to the iPad that says *booth 2*. The ESP32's number is fixed in its code (see [section 4](#4-the-booth-hardware-esp32--button)); the iPad's number is shown on its welcome screen.

### Step 6: Play

On the big screen, press **Volgende** once all booths are connected. The players choose their age on their iPad; player 1 starts the game.

---

## 4. The booth hardware (ESP32 + button)

### The board

We use an **ESP32-S3** development board. It has **two USB-C ports**:

```
        ┌──────────────────────────────┐
        │          ESP32-S3            │
        │                              │
        │  [RST]                [BOOT] │
        │                              │
        └───┬──────────────────────┬───┘
         USB-C                  USB-C
        "UART"                  "USB"
     ▲ use this one        (don't use this one)
```

- Use the port marked **UART** (or **COM**) for power, uploading and the Serial Monitor.
- **RST** restarts the board. **BOOT** is only needed if an upload gets stuck at *Connecting...*.

### Wiring the button

The button sits between **GPIO 4** and **GND**. No resistor needed: the board uses its own internal pull-up.

```
   ESP32-S3                     Button
  ┌─────────┐                ┌─────────┐
  │  GPIO 4 ├────────────────┤ ○       │
  │         │                │    ═══  │  (press = connect)
  │     GND ├────────────────┤ ○       │
  └─────────┘                └─────────┘
```

| Board pin | Goes to |
|---|---|
| **GPIO 4** | one leg of the button |
| **GND** | the other leg of the button |

> **The LED strip is not connected yet.** When it is: it needs its **own 5 V power supply**. A USB port can't deliver enough current for an LED strip, and the board will reset randomly. Connect the strip's GND to the ESP32's GND.

### Power

- A **USB-C cable** from a phone charger, power bank or laptop is enough for the board and the button.
- For uploading code, the cable must be a **data cable**. Many cheap cables only charge; with those the board lights up but the computer doesn't see it.

### Uploading the code (only when something changes)

You only need this when a board is new, or the code or Wi-Fi details changed.

1. Install the **Arduino IDE**.
2. File → Preferences → *Additional boards manager URLs*, add:
   `https://espressif.github.io/arduino-esp32/package_esp32_index.json`
3. Tools → Board → Boards Manager → install **esp32 by Espressif**.
4. Tools → Manage Libraries → install **WebSockets by Markus Sattler**.
5. Open `esp32/websocket/websocket.ino`.
6. **Wi-Fi details:** copy `secrets.example.h` to **`secrets.h`** (same folder) and fill in the router's Wi-Fi name and password. `secrets.h` is never put on GitHub.
7. In `websocket.ino`, check the settings at the top:
   ```cpp
   const int BOOTH = 1;                    // a different number (1-4) for every board!
   const char* SERVER_IP = "192.168.0.10"; // the laptop
   const int SERVER_PORT = 3001;
   const int BUTTON_PIN = 4;
   ```
8. Tools → Board → **ESP32S3 Dev Module**.
9. Plug the board in (UART port). Tools → Port → choose the **new** COM port that appears.
10. Click **Upload** (→).
11. Tools → Serial Monitor, set to **115200 baud**, press **RST** on the board. You should see the board's IP and `connected to server`.

### What the Serial Monitor tells you

| You see | Meaning |
|---|---|
| A list of networks at startup | The networks the board can see. **Only 2.4 GHz ones appear.** |
| Repeating `6`, then `rejected, reason: 201` | The Wi-Fi network name wasn't found. See [below](#the-esp32-cant-find-the-wi-fi-network). |
| `rejected, reason: 15` or `204` | Wrong Wi-Fi password. |
| `Wi-Fi ok, my IP: 192.168.0.x` | Wi-Fi works. |
| `disconnected, retrying...` (every 2 s) | Wi-Fi works, but the board can't reach the server. See [below](#the-esp32-has-wi-fi-but-keeps-saying-disconnected-retrying). |
| `connected to server` | Everything works. |
| `button pressed` | The button works. |

---

## 5. Troubleshooting

### Nothing connects at all

Almost always the [golden rule](#2-the-golden-rule-one-network). Check that **every** device is on **our router's** network, not the fair's Wi-Fi or a phone hotspot.

### The ESP32 can't find the Wi-Fi network

Serial Monitor shows `rejected, reason: 201`, and the network isn't in the list at startup.

- **The network is 5 GHz only.** The ESP32 can't see 5 GHz. Turn on 2.4 GHz in the router. Check with `netsh wlan show interfaces` on the laptop (see [Checking the network](#checking-the-network-without-the-routers-settings-page)).
- **The network is hidden, or set to WPA3 only.** It can be 2.4 GHz and still missing from the ESP32's list. In the router: broadcast the network name, and set security to **WPA2-Personal** or **WPA2/WPA3 mixed**. On the laptop, `Authentication: WPA3-Personal` is a warning sign.
- **You used the guest network instead.** A `Guest-…` network does show up, but usually isolates devices: the ESP32 then connects to Wi-Fi but never reaches the laptop.
- **The name doesn't match exactly.** Capitals, spaces and special characters count. Watch out for apostrophes: an iPhone hotspot called *Keanu's iPhone* uses a curly `’`, not the keyboard `'`. Easiest fix: give the network a plain name like `boektopia`.
- **The board is too far from the router.** In the list at startup, the signal should be better than about `-75`.
- **It's an enterprise network** (school, eduroam: you log in with a username). The ESP32 can't join those.

### The ESP32 has Wi-Fi but keeps saying "disconnected, retrying..."

- **The server isn't running.** Check the laptop's terminal.
- **The laptop isn't at `192.168.0.10`.** Run `ipconfig` on the laptop. If the address is different, either fix the router reservation (best) or change `SERVER_IP` in the code and upload again.
- **The ESP32 and the laptop are on different networks.** Compare the board's IP (Serial Monitor) with the laptop's: the first three numbers must match, e.g. `192.168.0.x`.
- **The Windows firewall blocks it.** See below.

### The Windows firewall blocks connections

Symptoms: everything works on the laptop itself, but iPads and ESP32s can't connect.

1. Settings → Network & internet → Wi-Fi → our network → set **Network profile type** to **Private**.
2. Or: Windows Security → Firewall & network protection → *Allow an app through firewall* → find **Node.js** and tick **Private** (and **Public** if needed).

### The laptop doesn't get 192.168.0.10

- Check the router's DHCP reservation for the laptop.
- Or set it by hand on the laptop: Settings → Network & internet → Wi-Fi → our network → IP assignment → **Manual**: IP `192.168.0.10`, subnet mask `255.255.255.0`, gateway = the router's address (usually `192.168.0.1`).

### The ESP32 isn't recognised by the computer (no COM port)

- Try another USB cable: many only charge.
- Use the **UART** port on the board, not the **USB** port.
- Install the driver for the chip next to the USB port: **CH340** or **CP210x** (search for the name + "driver Windows").
- Upload fails with *"Could not open COM3"*: the wrong port is selected. Unplug the board, look at Tools → Port, plug it back in, and choose the port that appeared.

### An iPad shows "Er is een spel bezig"

That booth didn't join the current round (the player didn't choose an age before player 1 started). It can join the next round.

### An iPad or the big screen lost its connection

Refresh the page. The server remembers the game, so the booth or screen picks up where it was. iPads remember their booth number.

### The server was closed or the laptop restarted

Start the server again (`cd server` → `npm start`). The iPads, screen and ESP32s reconnect by themselves within a few seconds. **The leaderboard of the day is lost**: it only lives in the server's memory.

---

## 6. Developer notes

### Project structure

- `server/`: Express + Socket.io (port 3000) and the ESP32 WebSocket server (port 3001). The single source of truth.
- `booth/`: Vue 3 app for the iPads.
- `screen/`: three.js app for the big screen.
- `shared/`: socket event names, game constants and `riddles.json`, used by all three.
- `esp32/`: the Arduino code for the booth boards.
- `website/`: the results website behind the QR code (Vue 3, hosted separately).

### Development

Press **Ctrl+Shift+B** in VS Code. It starts everything at once:

| Part | Address |
|---|---|
| Server | `https://<laptop-ip>:3000` |
| Booth | `https://<laptop-ip>:5173/booth/` |
| Screen | `http://<laptop-ip>:5174` |
| Results website | `http://<laptop-ip>:5175` |

For testing at home, everything (laptop, iPad, ESP32, phone) must be on the same **2.4 GHz** network, and `SERVER_IP` in the ESP32 code must be the laptop's IP on that network.

### Building for the fair

The server serves the built booth and screen apps itself:

```bash
cd booth && npm run build
cd ../screen && npm run build
cd ../server && npm start
```

The booth is then at `https://<laptop-ip>:3000/booth/` and the screen at `https://<laptop-ip>:3000/`.

### The results website

The website is hosted online, separately from the game. It has its own copy of the book data. After changing `shared/riddles.json`, update it:

```bash
cd website && npm run books
```

Commit the updated `website/src/data/books.json`: the host only gets the `website/` folder.

### Generating HTTPS certificates

The server needs `localhost.crt` and `localhost.key` in `server/`. Run the command for your system from that folder.

#### macOS / Linux (bash)

```bash
openssl req -x509 -out localhost.crt -keyout localhost.key \
  -newkey rsa:2048 -nodes -sha256 -days 365 \
  -subj '/CN=localhost' -extensions EXT -config <( \
  printf "[dn]\nCN=localhost\n[req]\ndistinguished_name = dn\n[EXT]\nsubjectAltName=DNS:localhost\nkeyUsage=digitalSignature\nextendedKeyUsage=serverAuth")
```

#### Windows (PowerShell)

```powershell
openssl req -x509 -out localhost.crt -keyout localhost.key -newkey rsa:2048 -nodes -sha256 -days 365 -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost" -addext "keyUsage=digitalSignature" -addext "extendedKeyUsage=serverAuth"
```

If `openssl` isn't recognized, replace it with `& "C:\Program Files\Git\usr\bin\openssl.exe"`.

The certificate is valid for 365 days. Generate a new one before the fair if it might expire.

---

## 7. Firebase setup (the queue)

Families in the queue take a number on their own phone. Their phone uses mobile data, so it can't reach our laptop. **Firestore**, an online database from Firebase, sits in the middle like a mailbox:

```
 phone (website)               Firestore                      laptop (server)
   │  "a ticket, please"  ──►  requests/{userId}  ──live──►   server/queue.js
   │                                                          picks the next number
   │  "you are number 14" ◄──  tickets/{userId}   ◄────────   writes the ticket
```

The phone only asks. **The server decides the number.** The laptop needs internet for this; without it, the game itself still works.

### Your own Firebase or the team's?

- **At the fair:** use the team's project (`boektopiateam16`). Ask a teammate for the key file and skip to [step 5](#firebase-step-5-give-the-server-its-key).
- **For testing:** make your own project, so you don't change the team's queue. Follow all the steps.

> **Run only one server per Firebase project.** Two servers would both answer the same requests.

### Firebase step 1: Create a project

1. Go to [console.firebase.google.com](https://console.firebase.google.com) and sign in with a Google account.
2. **Create a project** and give it a name. Google Analytics can be off.
3. Stay on the free **Spark** plan. You don't need a credit card.

### Firebase step 2: Create the database

1. **Databases and storage → Firestore → Create database.** Not *Realtime Database*: that's a different product, and our code doesn't work with it.
2. Edition: **Standard**. Database ID: **`(default)`**.
3. Location: **`eur3 (Europe)`**. You can't change this later.
4. Choose **production mode**.
5. Skip the scheduled backups (they need a paid plan) and click **Create**.

Then make the one document you need, in the **Data** tab:

1. **Start collection** → collection ID: `queue`.
2. Document ID: `status`. Type it yourself, don't use Auto-ID.
3. Add these fields and save:

| Field | Type | Value | Meaning |
|---|---|---|---|
| `nowServing` | int64 | `1` | the number whose turn it is |
| `lastNumber` | int64 | `0` | the last number handed out |
| `roundsEnded` | int64 | `0` | how many rounds have ended |

Don't create `requests` and `tickets`: they appear by themselves with the first ticket. `requests` is usually invisible, because the server deletes every request it has handled.

### Firebase step 3: Turn on anonymous sign-in

This gives every phone a hidden ID, without a login. A phone can't take a ticket without it.

1. **Security → Authentication → Get started → Sign-in method.**
2. Choose **Anonymous**, switch it **on** and click **Save**.
3. The status must say **Enabled**.

### Firebase step 4: Publish the rules

The rules decide what phones may do. Go to **Firestore → Rules**, replace everything with this and click **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // the queue: everyone may look
    match /queue/status {
      allow get: if true;
    }
    // a request: only your own, with only the time in it
    match /requests/{userId} {
      allow create: if request.auth != null
                    && request.auth.uid == userId
                    && request.resource.data.keys().hasOnly(['createdAt'])
                    && request.resource.data.createdAt == request.time;
    }
    // a ticket: only your own, and only reading
    match /tickets/{userId} {
      allow get: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Everything that isn't listed is refused. The server's key bypasses these rules.

### Firebase step 5: Give the server its key

> **The key file is secret.** Whoever has it can change the whole database. Never commit it, post it in a chat or put it in a `public/` folder. Leaked? Delete the key in Google Cloud (**IAM & Admin → Service Accounts → Keys**) and make a new one.

1. **Settings → Project settings → Service accounts → Generate new private key.** A `.json` file downloads. (Using the team's project? Get the file from a teammate, for example on a USB stick.)
2. Rename it to **`firebase-key.json`** and put it in the main folder of the project, next to `server/` and `website/`.
3. Check that git ignores it. This must print a line:
   ```bash
   git check-ignore -v firebase-key.json
   ```
4. Add this line to `server/.env`:
   ```
   GOOGLE_APPLICATION_CREDENTIALS=../firebase-key.json
   ```
5. Install the packages:
   ```bash
   cd server
   npm install
   ```

Always start the server **from the `server` folder**, otherwise it can't find `.env`.

### Firebase step 6: Connect the website

The website needs a **web app** in your Firebase project. Without one there is no valid `apiKey`, and no phone can sign in.

1. **Settings → Project settings → General**, scroll down to **Your apps**. (Or **+ Add app** on the Project Overview.)
2. Click the web icon **`</>`**.
3. Give it a nickname, for example `boektopia-website`. Don't tick Firebase Hosting. Click **Register app**.
4. Firebase shows a block of code. Copy **only these four values** into `website/scripts/firebase.js` and leave the rest of that file as it is:
   ```js
   const firebaseConfig = {
     apiKey: "AIza...",
     authDomain: "<project>.firebaseapp.com",
     projectId: "<project>",
     appId: "1:...:web:...",
   };
   ```
   Use the copy button, don't type them over: a capital `I` and a small `l` look the same.
5. Click **Continue to the console**. You can find the values again later under **Your apps**.
6. Install the packages:
   ```bash
   cd website
   npm install
   ```

You don't need the rest of what Firebase shows:

| Firebase shows | Why we skip it |
|---|---|
| `npm install firebase` | it's already in `website/package.json` |
| `getAnalytics`, `measurementId` | visitor statistics: we don't track the families' phones |
| `storageBucket` | only for uploading files |
| `messagingSenderId` | only for push notifications |

These values aren't secret: every visitor's browser gets them, so they may go on GitHub. The rules protect the database. (The server's key from step 5 **is** secret.)

The **key** (step 5) and the **config** (step 6) must come from the **same project**. Using your own project? Don't commit your changes to `firebase.js`, or the team's website connects to your database.

### Firebase step 7: Test it

1. Start the server, and start the website with `npm run dev`.
2. Open `http://<laptop-ip>:5175/game` and click **Ga in de rij staan**. In an empty queue you get number **1** and *"kom naar het podium!"*.
3. Refresh: it's still **1**.
4. Do the same in a private window: number **2**, *"nog 1 voor jullie"*.
5. Play a round until the end. The second window changes to *"kom naar het podium!"* without refreshing, and the leaderboard on the big screen shows **Volgende team: nummer 2**.

### Starting the queue over

1. Delete all documents in `tickets` (and in `requests`, if there are any).
2. Set `lastNumber` to `0` and `nowServing` to `1`.

### When Firebase doesn't work

| You see | Meaning |
|---|---|
| `Could not load the default credentials` or `ENOENT` (server) | The key isn't found. Check the name (`firebase-key.json.json`?), the line in `.env`, and that you started from `server/`. |
| `PERMISSION_DENIED` (server) | The key belongs to another project, or was deleted. |
| `Cannot find package 'firebase-admin'` (server) | Run `npm install` in `server/`. |
| `ticket failed: …` (server) | A ticket couldn't be saved. Check that `queue/status` has the fields from step 2, then restart the server. |
| `queue stopped: …` (server) | The connection with Firestore ended. Restart the server. |
| `auth/configuration-not-found`, `auth/operation-not-allowed` or `auth/admin-restricted-operation` (phone) | Anonymous sign-in is off (step 3). |
| `auth/api-key-not-valid` (phone) | The `apiKey` in `website/scripts/firebase.js` is wrong, or still `"..."` (step 6). |
| `permission-denied` (phone) | The rules aren't published (step 4), or this phone already has a request waiting. |
| Stays on *"Even geduld…"* (phone) | The server isn't running, has no internet, or uses another project. |
