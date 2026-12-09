# Setup: Wizards vs. the Dragon

**Follow the sections in order. Don't skip a step.**

| | Section | What you do |
|---|---|---|
| ☐ | [1. Check the material list](#1-check-the-material-list) | Make sure you have everything |
| ☐ | [2. How the system is built](#2-how-the-system-is-built) | Read how the parts work together |
| ☐ | [3. Router](#3-router) | Set up the network, in 5 steps |
| ☐ | [4. Server options](#4-server-options) | Choose buttons and queue on or off |
| ☐ | [5. Build a booth](#5-build-a-booth) | Only if `espUsed` is `true` |
| ☐ | [6. Program the ESP32s](#6-program-the-esp32s) | Only if `espUsed` is `true` |
| ☐ | [7. Set up the queue](#7-set-up-the-queue) | Only if `queueUsed` is `true` |
| ☐ | [8. Start the game](#8-start-the-game) | Install, configure and start |

<br>
<br>
<br>

---

## 1. Check the material list

Before you set anything up, check that you have everything below. Tick each item off.

Quantities are for the full installation with **4 booths**.

### Central setup

| ✓ | Item | Amount | Notes |
|---|---|---|---|
| ☐ | Laptop + charger | 1 | Runs the server and drives the big screen |
| ☐ | Big screen + power cable | 1 | |
| ☐ | HDMI cable | 1 | Plus an adapter if the laptop has no HDMI port |
| ☐ | Wi-Fi router + power adapter: GL.iNet GL-SFT1200 (Opal) | 1 | Use its 2.4 GHz network |
| ☐ | USB-C to Ethernet adapter: TP-Link UE300C | 1 | |
| ☐ | Ethernet cable | 1 | Between the laptop's adapter and the router |
| ☐ | Internet connection for the router or laptop | 1 | Only needed for the queue |
| ☐ | Power strips / extension cords | 5 | 1 central, 1 per booth |

### Booths

| ✓ | Item | Per booth | Total | Notes |
|---|---|---|---|---|
| ☐ | Booth / podium | 1 | 4 | |
| ☐ | iPad | 1 | 4 | |
| ☐ | iPad charger + cable | 1 | 4 | |

### Electronics

**Recommended for sturdy booths:**
- Join wires with terminal blocks (*kroonsteentjes* / *suikerklontjes*).
- Solder the parts on a solderable breadboard.
- Don't use jumper wires: they come loose easily. Use thin, bendable wire instead.

| ✓ | Item | Per booth | Total | Notes |
|---|---|---|---|---|
| ☐ | ESP32-S3 development board | 1 | 4 | |
| ☐ | USB-C cable (data, not charge-only) | – | 1 | Only for uploading code |
| ☐ | Power adapter, **5 V only**, 3 A, barrel plug 5.5 × 2.1 mm | 1 | 4 | Powers the whole booth. A higher voltage can damage it |
| ☐ | DC jack to screw terminals (5.5 × 2.1 mm) | 1 | 4 | Connects the adapter to the wires |
| ☐ | Terminal block strip (Dutch: *kroonsteentjes* / *suikerklontjes*) | 1 strip | 4 strips | Joins the 5 V wires and the GND wires |
| ☐ | Power wire, 0.75 mm² (red and black) | 1 m of each | 4 m of each | 5 V and GND |
| ☐ | Thin, bendable wire, 0.14–0.35 mm² | 1 m | 4 m | LED data and button |
| ☐ | Large arcade button with LED, 60 mm, white | 1 | 4 | |
| ☐ | Solderable breadboard | 1 | 4 | |
| ☐ | Resistor, 330 ohm | 1 | 4 | Between the ESP32 and the LED strip's data input |
| ☐ | RGB LED (diode), WS2812D-F5 | 1 | 4 | 5 ordered |
| ☐ | Ceramic capacitor, 100 nF 50 V | 1 | 4 | 10 ordered |
| ☐ | Electrolytic capacitor, 1000 µF 25 V | 1 | 4 | 5 ordered |
| ☐ | LED strip WS2812B, 5 m, 60 LEDs per metre (IP20) | 1 | 4 | 300 LEDs. IP20 is not water resistant |
| ☐ | JST-SM 3-pin extension cable, 30 cm | 1 | 4 | For the LED strip |

### Spares

| ✓ | Item | Amount |
|---|---|---|
| ☐ | ESP32-S3 board | 1 |
| ☐ | USB-C data cable | 1 |
| ☐ | 5 V adapter, arcade button | 1 of each |
| ☐ | Wire, terminal blocks, resistors, capacitors, diodes | A few of each |

<br>
<br>
<br>

---

## 2. How the system is built

![Network overview: the iPads, ESP32s and MacBook share our own network. The router gets internet from Boektopia's Wi-Fi, which the MacBook uses to reach Firebase.](docs/network.png)

### The parts

| Part | Folder | What it does |
|---|---|---|
| **Server** (MacBook) | `server/` | The brain. It decides everything: the timer, the dragon's health, right answers and the leaderboard |
| **Big screen** (MacBook, over HDMI) | `screen/` | Shows the dragon, the wizards and the leaderboard |
| **Booth iPads** | `booth/` | Show the riddles and send the player's answers |
| **ESP32s** | `esp32/` | Read the button and light up the LED strip |
| **Website** (online) | `website/` | The queue and the books behind the QR code |

`shared/` holds what the parts have in common, such as the message names and the riddles.

### How they talk to each other

- **iPads and big screen ↔ server:** over our own Wi-Fi network, with Socket.IO.
- **ESP32s ↔ server:** over the same network, with a plain WebSocket. A button press goes to the server, and the server tells the strip when to light up.
- **Server ↔ Firebase ↔ family's phone:** over the internet. This is how the queue works. The phone never talks to the MacBook directly.

The iPads, screen and ESP32s never talk to each other: everything goes through the server.

<br>
<br>
<br>

---

## 3. Router

### Which router

We used the **GL.iNet GL-SFT1200 (Opal)**. It is small and cheap, and enough for 4 booths.

If you buy a new one, take a **full-size router** instead of a travel router: stronger antennas and processor, and fewer dropped connections. These GL.iNet models use the same kind of admin panel, so the steps below still apply:

| Router | Why choose it |
|---|---|
| **Flint 2** (GL-MT6000) | Wi-Fi 6 with large external antennas. Our recommendation |
| **Flint 3** (GL-BE9300) | The newer Wi-Fi 7 model, if you want the most headroom |
| **Flint** (GL-AX1800) | An older, cheaper Wi-Fi 6 model that is still much stronger than the Opal |

**For the fewest interruptions:** if the venue can give you a network cable, plug it into the router's internet port instead of using repeater mode. A cable doesn't suffer from a hall full of Wi-Fi.

### The 5 steps

| | Step |
|---|---|
| ☐ | [Step 1: Open the admin panel](#step-1-open-the-admin-panel) |
| ☐ | [Step 2: Set our network address](#step-2-set-our-network-address) |
| ☐ | [Step 3: Turn on repeater mode](#step-3-turn-on-repeater-mode) |
| ☐ | [Step 4: Turn off private Wi-Fi addresses](#step-4-turn-off-private-wi-fi-addresses) |
| ☐ | [Step 5: Reserve the IP addresses](#step-5-reserve-the-ip-addresses) |

---

### Step 1: Open the admin panel

1. Connect to the router's Wi-Fi (the name and password are on its label).
2. Browse to `192.168.8.1` (a new router) or `10.42.0.1` (ours).
3. Log in with the admin password. A new router asks you to create one.

**Done when:** you see the Admin Panel.

---

### Step 2: Set our network address

1. Go to **Network → LAN**.
2. Set the router's IP address to `10.42.0.1` and apply.
3. Reconnect to the Wi-Fi and open `10.42.0.1`.

> ⚠️ **Important:** Leave **AP Isolation** off, or the devices can't reach each other.

![Network → LAN: the router address, AP Isolation off and the DHCP range](docs/router-lan.png)

**Done when:** the Admin Panel opens on `10.42.0.1`.

---

### Step 3: Turn on repeater mode

In repeater mode the router takes internet from another Wi-Fi network (Boektopia's) and shares it with our own network. The internet is only needed for the queue.

1. Go to **Internet**.
2. Under **Repeater**, click **Connect**.
3. Choose Boektopia's Wi-Fi (pick the **5 GHz** one if there is one) and enter its password.
4. Apply, and wait until it shows as connected.

![Internet page with the repeater connected](docs/router-repeater.png)

> ⚠️ **Important:** Use **Repeater** on the Internet page. Don't switch the **Network Mode** to Extender, Access Point or WDS: then the router can no longer reserve addresses.

> ⚠️ **Important:** Our own network must still offer **2.4 GHz** under **Wireless**, because the ESP32s can't use 5 GHz.

![Wireless page: the 2.4 GHz network is on, with WPA2 and a visible name](docs/router-wireless.png)

**Done when:** the repeater shows as connected and the 2.4 GHz network is on.

---

### Step 4: Turn off private Wi-Fi addresses

The router recognises a device by its **MAC address**. Apple and Windows devices can hide it behind a "private" one. Fix this **before** Step 5.

| Device | What to do |
|---|---|
| [A. iPads](#a-ipads) | Turn Private Wi-Fi Address off |
| [B. Server](#b-server-the-macbook) | Connect it with the cable |
| [C. ESP32s](#c-esp32s) | Nothing |

#### A. iPads

Do this on **every** iPad:

1. Open **Settings → Wi-Fi**.
2. Tap **ⓘ** next to our network.
3. Set **Private Wi-Fi Address** to **Off**.
4. Rejoin the network if asked.

#### B. Server (the MacBook)

1. Plug the Ethernet cable into the router and the UE300C adapter.
2. Turn the MacBook's Wi-Fi **off**.

That's all: the adapter's MAC address never changes.

<details>
<summary><strong>No cable? Use Wi-Fi instead (not recommended)</strong></summary>

> ⚠️ **Important:** if the server's Wi-Fi drops, the game stops for every booth.

**On a MacBook**

1. Join our network.
2. Open **System Settings → Wi-Fi → Details** (next to our network).
3. Set **Private Wi-Fi Address** to **Off**.
4. Keep **Automatically join this network** on.
5. Turn Wi-Fi off and on again.

**On a Windows laptop**

1. Open **Settings → Network & internet → Wi-Fi**.
2. Open our network's properties.
3. Set **Random hardware addresses** to **Off**.

**Then, in Step 5**

- Reserve `10.42.0.10` for the laptop's **Wi-Fi** MAC address (shown in the router under **Clients**).
- Remove any reservation for the cable adapter first. Two entries can't share one address.

</details>

#### C. ESP32s

Nothing to do: their address is fixed.

**Done when:** every iPad shows Private Wi-Fi Address **Off**, and the server is on the cable.

---

### Step 5: Reserve the IP addresses

A reserved address means a device gets the same IP every time.

| Device | Reserved address |
|---|---|
| MacBook (cable, or Wi-Fi if you must) | `10.42.0.10` |
| ESP32 booth 1 to 4 | `10.42.0.21` to `10.42.0.24` |

1. Connect the device to our network, so the router can see it.
2. Go to **Network → LAN → Address Reservation** and click **Add**.
3. Choose the device's MAC address, type its IP address from the table, give it a name and submit.
4. Disconnect and reconnect the device (restart an ESP32). The new address only applies after that.

![Address Reservation list on the LAN page](docs/router-reservation.png)

> ⚠️ **Important:** The ESP32 code must point to the MacBook: in `esp32/websocket/websocket.ino`, `SERVER_IP` is `"10.42.0.10"`.

**Done when:** every device in the table gets its own address after reconnecting.

<br>
<br>
<br>

---

# SERVER SETTINGS

**Read this before going further: these two switches decide what else you need to set up.**

## 4. Server options

The game has two switches. Decide on both **before** the fair.

| Setting | `true` | `false` |
|---|---|---|
| [A. `espUsed`](#a-espused-physical-buttons) | Physical buttons and LED strips | Buttons on the iPad screen |
| [B. `queueUsed`](#b-queueused-the-queue) | Families queue with their phone | Anyone can walk up and play |

### How to change a setting

1. Open `server/index.js`.
2. Find `serverSettings`:
   ```js
   const serverSettings = {
     espUsed: false,  // physical buttons
     queueUsed: true, // queue system
   };
   ```
3. Change `true` or `false` and save.
4. **Restart the server:** press **Ctrl+C** in its terminal, then run `npm start` in the `server` folder.
5. Refresh the big screen and the iPads.

---

### A. `espUsed`: physical buttons

| | `true` | `false` |
|---|---|---|
| **Joining and starting** | With the button on the booth | By tapping on the iPad |
| **LED strips** | Light up | Stay off |
| **Hardware needed** | ESP32, button and strip per booth | Only the iPads |

**Choose `false`** if the electronics are broken or not built yet. The game stays fully playable.

---

### B. `queueUsed`: the queue

**With `true`**

1. A family gets a number on the website with their phone.
2. When it is their turn, their phone shows a **magic word**.
3. They type that word on the iPad to start.
4. If nobody starts within **3 minutes**, the number is skipped.

**With `false`**

- No numbers and no magic word: whoever stands at the booths can play.

| | `true` | `false` |
|---|---|---|
| **Internet on the server** | Needed | Not needed |
| **Firebase key** | Needed ([section 7](#7-set-up-the-queue)) | Not needed |

> ⚠️ **Important:** with `false`, the website can't hand out numbers. Don't show visitors a link or QR code to the queue.

> ⚠️ **Important:** no internet at the venue? Set `queueUsed` to `false`.

<br>
<br>
<br>

---

# ONLY FOR `espUsed = true`

**Using the iPad buttons (`espUsed = false`)? Skip sections 5 and 6.**

## 5. Build a booth

Build **one booth, test it, then build the other three**.

![Wiring of one booth: 5 V adapter and DC jack feed a 5 V rail and a GND rail; ESP32, button, LED strip and capacitor connect to them](docs/wiring.png)

### Rules before you start

> ⚠️ **Unplug the adapter** while you build or change anything.

> ⚠️ **Only 5 V.** A 9 V or 12 V adapter can destroy the board and the strip.

> ⚠️ **Never power the LED strip through the ESP32.** It takes its 5 V straight from the 5 V rail.

**Joining wires:** solder wherever you can. Where you can't, or where you want to take it apart later, use a terminal block (*kroonsteentje*). No jumper wires.

| Wire | Thickness | Suggested colour |
|---|---|---|
| 5 V | 0.75 mm² | Red |
| GND | 0.75 mm² | Black |
| LED data | 0.14–0.35 mm² | Green |
| Button signal | 0.14–0.35 mm² | Yellow |

---

### 5.1 Power

1. Screw a **red** wire into the **+** terminal of the DC jack.
2. Screw a **black** wire into the **−** terminal.
3. Bring the red wire to the **5 V rail** (terminal block or soldered bus wire).
4. Bring the black wire to the **GND rail**.

---

### 5.2 ESP32

1. Solder the ESP32 onto the solderable breadboard.
2. Connect its **5V** pin to the 5 V rail.
3. Connect a **GND** pin to the GND rail.

---

### 5.3 Button

Only the small switch (microswitch) under the button is used. It has three contacts.

| Contact | Connect to |
|---|---|
| **NO** | **GPIO 6** |
| **COM** | GND rail |
| **NC** | Nothing |

---

### 5.4 LED strip

1. Find the **start** of the strip: the end marked **DIN**. The arrows on the strip point away from it.
2. Connect the strip's **5V** to the 5 V rail.
3. Connect the strip's **GND** to the GND rail.
4. Connect **GPIO 4** through the **330 Ω resistor** to **DIN**. Put the resistor close to the strip.

> ⚠️ **Important:** check the print on the strip (`5V`, `GND`, `DIN`) instead of trusting the wire colours of the connector.

---

### 5.5 Capacitor (1000 µF)

| Leg | Connect to |
|---|---|
| **Long leg (+)** | 5 V rail |
| **Short leg (−)**, the side with the stripe | GND rail |

> ⚠️ **Important:** the wrong way round, the capacitor can burst.

---

### 5.6 Check before you plug in

| ✓ | Check |
|---|---|
| ☐ | The adapter says **5 V** |
| ☐ | No loose strands, and no red touching black |
| ☐ | All GNDs meet on the GND rail: adapter, ESP32, strip, button, capacitor |
| ☐ | Button on **GPIO 6**, LED data on **GPIO 4** |
| ☐ | Capacitor's long leg is on 5 V |
| ☐ | Data goes into **DIN**, not the other end of the strip |
| ☐ | Tugging each wire gently doesn't pull it loose |

**Done when:** every box is ticked. Then program the board in section 6.

<br>
<br>
<br>

---

## 6. Program the ESP32s

Only needed when `espUsed` is `true` ([section 4](#4-server-options)).

**You need:** a laptop with internet, one USB-C **data** cable and the 4 ESP32-S3 boards.

> ⚠️ **Important:** do the installing (steps 1 to 3) at home or at school, where you have internet.

| | Step | How often |
|---|---|---|
| ☐ | [1. Install the Arduino IDE](#61-install-the-arduino-ide) | Once |
| ☐ | [2. Install the ESP32 boards](#62-install-the-esp32-boards) | Once |
| ☐ | [3. Install the libraries](#63-install-the-libraries) | Once |
| ☐ | [4. Create the secrets file](#64-create-the-secrets-file) | Once |
| ☐ | [5. Open the code and set the server address](#65-open-the-code-and-set-the-server-address) | Once |
| ☐ | [6. Select the board and port](#66-select-the-board-and-port) | Every board |
| ☐ | [7. Set the booth number and upload](#67-set-the-booth-number-and-upload) | Every board |
| ☐ | [8. Check the Serial Monitor](#68-check-the-serial-monitor) | Every board |

---

### 6.1 Install the Arduino IDE

1. Go to [arduino.cc/en/software](https://www.arduino.cc/en/software).
2. Download **Arduino IDE 2** for your computer and install it.

---

### 6.2 Install the ESP32 boards

1. Open the settings: **Arduino IDE → Settings** (Mac) or **File → Preferences** (Windows).
2. In **Additional boards manager URLs**, paste:
   ```
   https://espressif.github.io/arduino-esp32/package_esp32_index.json
   ```
3. Click **OK**.
4. Click the **Boards Manager** icon (second in the left bar).
5. Search for `esp32`.
6. Install **esp32 by Espressif Systems**. We used version **3.3.7**.

> ⚠️ **Important:** not "Arduino ESP32 Boards". That is a different package.

![Boards Manager with esp32 by Espressif Systems installed](docs/arduino-boards.png)

---

### 6.3 Install the libraries

Click the **Library Manager** icon (third in the left bar) and install these two.

#### WebSockets by Markus Sattler (version 2.7.2)

Connects the board to the server.

![Library Manager showing WebSockets by Markus Sattler](docs/arduino-websockets.png)

#### Adafruit NeoPixel by Adafruit (version 1.15.5)

Controls the LED strip.

![Library Manager showing Adafruit NeoPixel](docs/arduino-neopixel.png)

> ⚠️ **Important:** pick the exact names and authors. Several libraries look alike.

---

### 6.4 Create the secrets file

This file tells the board which Wi-Fi to join.

1. Open the folder `esp32/websocket/` in your file explorer.
2. Make a copy of `secrets.example.h`.
3. Rename the copy to **`secrets.h`**: remove the `.example` part.
4. Open `secrets.h` and replace the two example values, keeping the quotes:
   ```cpp
   #define WIFI_SSID "BoektopiaTeam16-2.4Ghz"
   #define WIFI_PASS "the-wifi-password"
   ```

![secrets.h before filling in the two values](docs/arduino-secrets.png)

> ⚠️ **Important:** use the **2.4 GHz** network. The ESP32 can't see the 5 GHz one. The name must match exactly, including capitals.

> ⚠️ **Important:** `secrets.h` holds a password. It is never put on GitHub, so every new laptop needs its own copy.

---

### 6.5 Open the code and set the server address

1. In the Arduino IDE: **File → Open**.
2. Choose `esp32/websocket/websocket.ino`. A tab for `secrets.h` opens with it.
3. Find `SERVER_IP` (around line 47).
4. Set it to the **address of the server laptop**, as reserved in [Step 5 of the router](#step-5-reserve-the-ip-addresses).

![The SERVER_IP line in the code](docs/arduino-server-ip.png)

> ⚠️ **Important:** the address in the picture is an example. If it doesn't match your server laptop, the board gets Wi-Fi but never connects.

---

### 6.6 Select the board and port

> ⚠️ **Important:** board already built into a booth? **Unplug the 5 V adapter before connecting USB.**

1. Plug the board into your laptop. Use the USB-C port on the board marked **UART** (or **COM**).
2. At the top, click **Select Board → Select other board and port**.
3. Search for `esp32s3 dev` and choose **ESP32S3 Dev Module**.

![Choosing ESP32S3 Dev Module](docs/arduino-select-board.png)

4. On the right, choose the **port**. It is the one that appears when you plug the board in (on a Mac it starts with `/dev/cu.usb`, on Windows it is a `COM` number).
5. Click **OK**.

> ⚠️ **Important:** no new port? Your cable probably only charges. Try another cable.

---

### 6.7 Set the booth number and upload

1. Change `BOOTH` (around line 13) to the booth this board belongs to: `1`, `2`, `3` or `4`.

![The BOOTH line in the code](docs/arduino-booth.png)

2. Click **Upload** (the → button, top left).

![The Verify and Upload buttons](docs/arduino-upload.png)

3. Wait for **Done uploading**. Stuck on *Connecting...*? Hold **BOOT** on the board until it continues.
4. **Put a label with the booth number on the board.**

> ⚠️ **Important:** two boards with the same `BOOTH` number will not work properly.

---

### 6.8 Check the Serial Monitor

1. Start the server (`npm start` in the `server` folder) with `espUsed` set to `true`.
2. In the Arduino IDE, click the **Serial Monitor** icon (magnifier, top right).
3. Set the speed to **115200 baud**.
4. Press **RST** on the board.

| You see | Meaning | What to do |
|---|---|---|
| A list of networks | The networks the board can see | Ours should be in it |
| `rejected, reason: 201` | Network not found | Check `WIFI_SSID` and use 2.4 GHz |
| `rejected, reason: 15` or `204` | Wrong password | Check `WIFI_PASS` |
| `Wi-Fi ok, my IP: ...` | Wi-Fi works | Continue |
| `disconnected, retrying...` | Server not reached | **First check that `espUsed` is `true`** (see below), then that the server runs and `SERVER_IP` is right |
| `connected to server` | Everything works | Press the button |
| `button pressed` | The button works | Do the next board |

> ⚠️ **Keeps saying `disconnected, retrying...`?** This is often just the server setting. In `server/index.js`, `espUsed` must be `true`:
> ```js
> espUsed: true,
> ```
> With `false`, the server doesn't listen for the boards at all. Save and **restart the server** (Ctrl+C, then `npm start`).

**Done when:** all 4 boards show `connected to server`. Repeat steps 6 to 8 for each board.

<br>
<br>
<br>

---

# ONLY FOR `queueUsed = true`

**Not using the queue (`queueUsed = false`)? Skip section 7.**

## 7. Set up the queue

The queue runs through **Firebase**, an online database. Families get a number on their phone, and the server reads and writes it.

> ⚠️ **Important:** the server laptop needs **internet** ([repeater mode](#step-3-turn-on-repeater-mode) or a cable).

> ⚠️ **Important:** run **only one server** at a time. Two servers would both hand out numbers.

### Which project do you use?

| Situation | Do |
|---|---|
| Using the team's project (`boektopiateam16`) | Skip to [7.7](#77-add-the-key-file) |
| Setting up a **new** Firebase project | Follow [7.1](#71-create-the-project) to the end |

### 7.1 Create the project

1. Go to [console.firebase.google.com](https://console.firebase.google.com) and sign in with a Google account.
2. Click **Create a project** and give it a name.
3. Turn **Google Analytics** off.
4. Stay on the free **Spark** plan. No credit card is needed.

### 7.2 Create the database

1. Go to **Databases and storage → Firestore → Create database**.
2. Edition: **Standard**. Database ID: **`(default)`**.
3. Location: **`eur3 (Europe)`**.
4. Choose **production mode** and click **Create**.

> ⚠️ **Important:** choose **Firestore**, not *Realtime Database*. The location can't be changed later.

### 7.3 Add the queue document

In the **Data** tab:

1. Click **Start collection** and name it `queue`.
2. As document ID, type `status` yourself. Don't use Auto-ID.
3. Add these fields, then save:

| Field | Type | Value | Meaning |
|---|---|---|---|
| `nowServing` | int64 | `1` | Whose turn it is |
| `lastNumber` | int64 | `0` | The last number handed out |
| `roundsEnded` | int64 | `0` | How many rounds have ended |

The server adds the other fields (such as the magic word) by itself.

![Firestore Data tab: the queue collection with the status document and its fields](docs/firebase-database.png)

### 7.4 Turn on anonymous sign-in

This gives each phone a hidden ID, so nobody has to log in.

1. Go to **Security → Authentication → Get started → Sign-in method**.
2. Choose **Anonymous**, switch it **on** and **Save**.

![Authentication, Sign-in method: Anonymous is Enabled](docs/firebase-anonymous.png)

### 7.5 Publish the rules

The rules decide what phones are allowed to do.

1. Go to **Firestore → Rules**.
2. Replace everything with this:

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

3. Click **Publish**.

![Firestore Rules tab with the published rules](docs/firebase-rules.png)

### 7.6 Connect the website

1. Go to **Settings → Project settings → General** and scroll to **Your apps**.
2. Click the web icon **`</>`**, give it a name and click **Register app**. Leave Firebase Hosting unticked.
3. Copy these four values into `website/scripts/firebase.js`:
   ```js
   const firebaseConfig = {
     apiKey: "...",
     authDomain: "...",
     projectId: "...",
     appId: "...",
   };
   ```
4. Push the change to `main`, so the online website is rebuilt.

> ⚠️ **Important:** use the copy button. A capital `I` and a small `l` look the same.

![Project settings, General: the web app under Your apps](docs/firebase-webapp.png)

### 7.7 Add the key file

1. **Team project:** ask a teammate for **`firebase-key.json`**, for example on a USB stick.
   **New project:** go to **Settings → Project settings → Service accounts → Generate new private key**, and rename the download to `firebase-key.json`.
2. Put it in the **`server/`** folder.

> ⚠️ **Important:** this file is secret. Never put it on GitHub or send it in a chat.

![Project settings, Service accounts: the Generate new private key button](docs/firebase-key.png)

### 7.8 Tell the server where the key is

1. Open `server/.env` (create the file if it doesn't exist).
2. Add this line:
   ```
   GOOGLE_APPLICATION_CREDENTIALS=./firebase-key.json
   ```

### 7.9 Turn the queue on and start

1. In `server/index.js`, set `queueUsed: true`.
2. In a terminal:
   ```bash
   cd server
   npm install
   npm start
   ```
   `npm install` is only needed the first time, and needs internet.

> ⚠️ **Important:** always start the server **from the `server` folder**, or it can't find the key.

### 7.10 Test it

1. On your phone, open the team's website and join the queue.
2. Check that your phone shows a number and, when it is your turn, a **magic word**.
3. Type the word on the booth iPad.
4. The iPad continues to the age screen.

**Done when:** the magic word from your phone is accepted on the iPad.

### Empty the queue before the fair

In the [Firebase console](https://console.firebase.google.com), open **Firestore**:

1. Delete all documents in `tickets` (and in `requests`, if there are any).
2. In `queue/status`, set `lastNumber` to `0` and `nowServing` to `1`.

### When it doesn't work

| You see | What to do |
|---|---|
| `Could not load the default credentials` or `ENOENT` | The key isn't found. Check its name, the line in `.env`, and that you started from `server/` |
| `PERMISSION_DENIED` | The key belongs to another project or was deleted |
| `Cannot find package 'firebase-admin'` | Run `npm install` in `server/` |
| The phone keeps waiting for a number | Check that the server runs and has internet |

<br>
<br>
<br>

---

# START THE GAME

**For everyone, whatever your settings are.**

## 8. Start the game

### Install Node.js first

The server runs on **Node.js** (we used version 22). Check whether you already have it:

```bash
node -v
```

A version number such as `v22.20.0` means you can continue. An error means you need to install it:

- Download the installer from [nodejs.org/en/download](https://nodejs.org/en/download) and choose an **LTS** version.
- Need more help? Follow npm's guide: [Downloading and installing Node.js and npm](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm).

Close and reopen the terminal afterwards, then run `node -v` again.

Do steps 8.1 to 8.5 **once per laptop**, while you still have internet.

| | Step | How often |
|---|---|---|
| ☐ | [8.1 Install the packages](#81-install-the-packages) | Once |
| ☐ | [8.2 Create the certificate](#82-create-the-certificate) | Once a year |
| ☐ | [8.3 Create the .env file](#83-create-the-env-file) | Once |
| ☐ | [8.4 Place the Firebase key](#84-place-the-firebase-key) | Once, only with the queue |
| ☐ | [8.5 Build the iPad and screen apps](#85-build-the-ipad-and-screen-apps) | Once, and after code changes |
| ☐ | [8.6 Start the server](#86-start-the-server) | Every day |

All commands start from the **main project folder**.

### 8.1 Install the packages

```bash
cd server && npm install && cd ..
cd booth && npm install && cd ..
cd screen && npm install && cd ..
```

The `website/` folder is **not** needed: the website already runs online.

### 8.2 Create the certificate

The server uses HTTPS, so it needs two files in `server/`: `localhost.crt` and `localhost.key`.

**Mac or Linux**

```bash
cd server
openssl req -x509 -out localhost.crt -keyout localhost.key \
  -newkey rsa:2048 -nodes -sha256 -days 365 -subj '/CN=localhost' \
  -addext "subjectAltName=DNS:localhost" -addext "extendedKeyUsage=serverAuth"
cd ..
```

**Windows (PowerShell)**

```powershell
cd server
openssl req -x509 -out localhost.crt -keyout localhost.key -newkey rsa:2048 -nodes -sha256 -days 365 -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost" -addext "extendedKeyUsage=serverAuth"
cd ..
```

> ⚠️ **Important:** the certificate expires after a year. Check it before the fair.

### 8.3 Create the .env file

Create a file called `.env` in the **`server/`** folder:

```
NODE_ENV=development
PORT=3000
GOOGLE_APPLICATION_CREDENTIALS=./firebase-key.json
```

The last line is only needed with the queue.

> ⚠️ **Important:** without `PORT=3000` the server uses another port, and the addresses below won't work.

### 8.4 Place the Firebase key

Only when `queueUsed` is `true`.

1. Get `firebase-key.json` ([step 7.7](#77-add-the-key-file)).
2. Put it here:
   ```
   server/firebase-key.json
   ```

> ⚠️ **Important:** this file is secret. Never put it on GitHub or send it in a chat.

### 8.5 Build the iPad and screen apps

```bash
cd booth && npm run build && cd ..
cd screen && npm run build && cd ..
```

> ⚠️ **Important:** the server shows the **built** version. After any change in `booth/` or `screen/`, build again.

### 8.6 Start the server

```bash
cd server
npm start
```

This **one** server runs everything. Leave the terminal open all day.

| Open | On | Address |
|---|---|---|
| Big screen | The server laptop | `https://<laptop-ip>:3000` |
| Booth | Each iPad | `https://<laptop-ip>:3000/booth/` |

Replace `<laptop-ip>` with the address the terminal prints. The browser warns about the certificate: choose to continue.

**Done when:** the big screen shows the setup screen and counts every iPad.

<details>
<summary><strong>For developers: run with live reload</strong></summary>

Use three terminals:

| Terminal | Commands | Address |
|---|---|---|
| 1 | `cd server` then `npm start` | `https://<laptop-ip>:3000` |
| 2 | `cd booth` then `npm run dev -- --host` | `https://<laptop-ip>:5173/booth/` |
| 3 | `cd screen` then `npm run dev -- --host` | `http://<laptop-ip>:5174` |

Start the server first, or the other two show connection errors.

</details>
