# Setup: Boektopia's Boekverslinder

Welcome! This guide helps you set up the whole game, step by step. **You don't need any technical experience.** Take your time and follow the sections in order.

*Liever in het Nederlands? Lees [SETUP.nl.md](SETUP.nl.md).*

**How this guide works**

- Do one step at a time, and don't skip any.
- Many steps end with **Done when:**. Check that before you go on.
- A box with ⚠️ is something that often goes wrong. Read it before you continue.
- Stuck? Go back one step and check it again. Most problems are one small thing, such as a cable or a typo.

**Words you will see**

| Word | What it means |
|---|---|
| **Server** | The program on the laptop that runs the game. We also call that laptop "the server" |
| **Router** | The small box that makes our own Wi-Fi network |
| **IP address** | The "house number" of a device on the network, such as `10.42.0.116` |
| **MAC address** | A device's own serial number. The router uses it to recognise the device |
| **ESP32** | A tiny computer in each booth that reads the button and lights up the LED strip |
| **Terminal** | A window where you type commands. [How to open it](#12-how-to-use-the-terminal) |


| | Section | What you do |
|---|---|---|
| | **Part A: Prepare the laptop** | |
| ☐ | [1. Prepare the laptop](#1-prepare-the-laptop) | Install everything the game needs |
| | **Part B: Get ready** | |
| ☐ | [2. Check the material list](#2-check-the-material-list) | Make sure you have everything |
| ☐ | [3. How the system is built](#3-how-the-system-is-built) | Read how the parts work together |
| | **Part C: Network** | |
| ☐ | [4. Router](#4-router) | Set up our own Wi-Fi |
| | **Part D: Settings** | |
| ☐ | [5. Server options](#5-server-options) | Choose buttons and queue on or off |
| | **Part E: Booths** (only if `espUsed` is `true`) | |
| ☐ | [6. Build a booth](#6-build-a-booth) | Connect the electronics |
| ☐ | [7. Program the ESP32s](#7-program-the-esp32s) | Put our program on them |
| | **Part F: Queue** (only if `queueUsed` is `true`) | |
| ☐ | [8. Set up the queue](#8-set-up-the-queue) | Connect Firebase |
| | **Part G: Play** | |
| ☐ | [9. Start the game](#9-start-the-game) | Start the server and open the screens |
| | **Part H: Podium** (build before Part E) | |
| ☐ | [10. Build the podium](#10-build-the-podium) | Make the four podiums |

<br>
<br>
<br>

---

# Part A: Prepare the laptop

## 1. Prepare the laptop

Do this **once**, on the laptop that will run the game, while you have internet. Without these steps the game can't start.

| | Step |
|---|---|
| ☐ | [1.1 Get the project files](#11-get-the-project-files) |
| ☐ | [1.2 How to use the terminal](#12-how-to-use-the-terminal) |
| ☐ | [1.3 Install Node.js](#13-install-nodejs) |
| ☐ | [1.4 Install the packages](#14-install-the-packages) |
| ☐ | [1.5 Create the certificate](#15-create-the-certificate) |
| ☐ | [1.6 Create the .env file](#16-create-the-env-file) |
| ☐ | [1.7 Build the iPad and screen apps](#17-build-the-ipad-and-screen-apps) |

### 1.1 Get the project files

1. Go to [github.com/KeanuPlysier3/boekTopiaTeam16](https://github.com/KeanuPlysier3/boekTopiaTeam16). If you can't see the page, ask the team for access.
2. Click the green **Code** button, then **Download ZIP**.
3. Unpack the downloaded file:

   | Mac | Windows |
   |---|---|
   | Double-click the file | Right-click the file, choose **Extract All** and click **Extract** |

4. Put the folder somewhere easy to find, such as your Desktop. This is the **main project folder**.

### 1.2 How to use the terminal

The terminal is a little window where you can give your computer instructions by typing them. It may look a bit scary, but all you have to do is copy, paste and press **Enter**.

We use the terminal inside **Visual Studio Code** (VS Code), a free program. If you don't have it yet, [download it here](https://code.visualstudio.com) and install it like any other app.

1. **Open the project.** Start VS Code. At the top, click **File → Open Folder** and choose the main project folder you just unpacked. On the left you now see folders such as `server` and `booth`.
2. **Open a terminal.** At the top, click **Terminal → New Terminal**. A window appears at the bottom of the screen.
3. **Only on Windows:** click the small arrow next to the **+** in that window, choose **Select Default Profile** and then **Command Prompt**. Close the terminal and open a new one. You only need to do this once.

**Giving an instruction** works like this: copy a grey box from this guide, paste it into the terminal and press **Enter**. Then wait until you can type again. Sometimes that takes a few minutes, and that's fine.

> **Good to know:** you will see lots of text scrolling by. That's normal. You only need to worry if you see the word `error` or `ERR`.

### 1.3 Install Node.js

**Node.js** is a free program that makes the game run. Let's first check if you already have it. Copy this into the terminal and press **Enter**:

```bash
node -v
```

- **Do you see a number, such as `v22.20.0`?** Great, you already have it. Go to the next step.
- **Do you see an error?** No problem, you just need to install it:
  1. Go to [nodejs.org/en/download](https://nodejs.org/en/download).
  2. Download the version marked **LTS** and install it like any other app.
  3. Close VS Code, open it again and try `node -v` once more.

Need more help? There is an [extra guide on installing Node.js](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm).

### 1.4 Install the packages

The game uses some building blocks made by other people. In this step your computer downloads them, so you need internet. You do this for three folders, one at a time.

**1. The `server` folder**

In the list on the left, click the `server` folder with your **right** mouse button and choose **Open in Integrated Terminal**. Then copy this in and press **Enter**:

```bash
npm install
```

Wait until you can type again.

**2. The `booth` folder**

In the list on the left, click the `booth` folder with your **right** mouse button and choose **Open in Integrated Terminal**. Then copy this in and press **Enter**:

```bash
npm install
```

Wait until you can type again.

**3. The `screen` folder**

In the list on the left, click the `screen` folder with your **right** mouse button and choose **Open in Integrated Terminal**. Then copy this in and press **Enter**:

```bash
npm install
```

Wait until you can type again.

You can leave the `website` folder alone: the website is already online.

**Done when:** all three have finished without the word `error`.

### 1.5 Create the certificate

The iPads only let the game use their camera if the connection is secure. For that, the server needs two small files, called a **certificate**. You don't have to understand them: one instruction makes both for you.

Open a new terminal (**Terminal → New Terminal**), then copy the box for **your** computer.

#### Mac

```bash
cd server
openssl req -x509 -out localhost.crt -keyout localhost.key \
  -newkey rsa:2048 -nodes -sha256 -days 365 -subj '/CN=localhost' \
  -addext "subjectAltName=DNS:localhost" -addext "extendedKeyUsage=serverAuth"
cd ..
```

#### Windows

```bat
cd server
openssl req -x509 -out localhost.crt -keyout localhost.key -newkey rsa:2048 -nodes -sha256 -days 365 -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost" -addext "extendedKeyUsage=serverAuth"
cd ..
```

**Did it work?** You now see `localhost.crt` and `localhost.key` in the `server` folder.

**Does Windows say `'openssl' is not recognized`?** Then one tool is missing:

1. Install [Git for Windows](https://git-scm.com/downloads/win).
2. Copy the Windows box again, but replace the first word `openssl` with `"C:\Program Files\Git\usr\bin\openssl.exe"` (including the quotes).

> ⚠️ **Important:** these files stop working after a year. Make new ones if yours are older than that.

### 1.6 Create the .env file

This is a tiny file with a few settings for the server.

1. In the list on the left, click the `server` folder with your **right** mouse button and choose **New File**.
2. Name it exactly `.env`, with the dot at the front, and press **Enter**.
3. Copy this into the empty file:

```
NODE_ENV=development
PORT=3000
GOOGLE_APPLICATION_CREDENTIALS=./firebase-key.json
```

4. Save it with **Cmd+S** (Mac) or **Ctrl+S** (Windows).

The last line is only used by the queue. It does no harm if you don't use it.

> ⚠️ **Important:** check that the line `PORT=3000` is there. Without it, the web addresses later in this guide won't work.

### 1.7 Build the iPad and screen apps

Almost done! Now the computer puts together the pages that the iPads and the big screen will show.

**1. The `booth` folder**

In the list on the left, click the `booth` folder with your **right** mouse button and choose **Open in Integrated Terminal**. Then copy this in and press **Enter**:

```bash
npm run build
```

Wait until you can type again.

**2. The `screen` folder**

In the list on the left, click the `screen` folder with your **right** mouse button and choose **Open in Integrated Terminal**. Then copy this in and press **Enter**:

```bash
npm run build
```

Wait until you can type again.

> ⚠️ **Important:** did someone change something in the `booth` or `screen` folder later on? Then do this step again, or you will still see the old version.

**Done when:** both have finished without the word `error`. Well done, your laptop is ready!

<br>
<br>
<br>

---

# Part B: Get ready

## 2. Check the material list

Before you set anything up, check that you have everything below. Tick each item off.

Quantities are for the full installation with **4 booths**.

### 2.1 Central setup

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

### 2.2 Booths

| ✓ | Item | Per booth | Total | Notes |
|---|---|---|---|---|
| ☐ | Booth / podium | 1 | 4 | See section 10 |
| ☐ | iPad | 1 | 4 | |
| ☐ | iPad charger + cable | 1 | 4 | |

### 2.3 Electronics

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

### 2.4 Spares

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

## 3. How the system is built

You only have to read this section, there is nothing to do yet. In short: **one laptop runs the game, and everything else connects to it** through our own Wi-Fi.

![Network overview: the iPads, ESP32s, MacBook and big screen are on our own local network. The router gets internet by repeating the Boektopia Wi-Fi. Waiting families scan a QR poster, load the website from GitHub Pages and take a ticket in Firestore, which the MacBook listens to.](docs/network.png)

### 3.1 The parts

| Part | Folder | What it does |
|---|---|---|
| **Server** (MacBook) | `server/` | The brain. It decides everything: the timer, which answers are right, how many books are saved and the leaderboard |
| **Big screen** (MacBook, over HDMI) | `screen/` | Shows the dragon, the wizards and the leaderboard |
| **Booth iPads** | `booth/` | Show the riddles and send the player's answers |
| **ESP32s** | `esp32/` | Read the button and light up the LED strip |
| **Website** (online) | `website/` | The queue and the books behind the QR code |

A *folder* is just a folder in the project files. `shared/` holds what the parts have in common, such as the riddles.

### 3.2 How they talk to each other

- **iPads and big screen ↔ server:** over our own Wi-Fi network.
- **ESP32s ↔ server:** over the same Wi-Fi. A button press goes to the server, and the server tells the light strip when to light up.
- **Server ↔ Firebase ↔ family's phone:** over the internet. Firebase is an online service from Google that keeps track of the queue. The phone never talks to the laptop directly.

The iPads, screen and ESP32s never talk to each other: everything goes through the server.

<br>
<br>
<br>

---

# Part C: Network

## 4. Router

The router makes a private Wi-Fi network for the game. You set it up through a web page, called the **admin panel**. You only have to do this once.

### 4.1 Choose a router

We used the **GL.iNet GL-SFT1200 (Opal)**. It is small and cheap, and enough for 4 booths.

If you buy a new one, take a **full-size router** instead of a travel router: stronger antennas and processor, and fewer dropped connections. These GL.iNet models use the same kind of admin panel, so the steps below still apply:

| Router | Why choose it |
|---|---|
| **Flint 2** (GL-MT6000) | Wi-Fi 6 with large external antennas. Our recommendation |
| **Flint 3** (GL-BE9300) | The newer Wi-Fi 7 model, if you want the most headroom |
| **Flint** (GL-AX1800) | An older, cheaper Wi-Fi 6 model that is still much stronger than the Opal |

**For the fewest interruptions:** if the venue can give you a network cable, plug it into the router's internet port instead of using repeater mode. A cable doesn't suffer from a hall full of Wi-Fi.

**Do these in order:**

| | Step |
|---|---|
| ☐ | [4.2 Open the admin panel](#42-open-the-admin-panel) |
| ☐ | [4.3 Set our network address](#43-set-our-network-address) |
| ☐ | [4.4 Turn on repeater mode](#44-turn-on-repeater-mode) |
| ☐ | [4.5 Turn off private Wi-Fi addresses](#45-turn-off-private-wi-fi-addresses) |
| ☐ | [4.6 Reserve the IP addresses](#46-reserve-the-ip-addresses) |

---

### 4.2 Open the admin panel

1. Plug the router into power and wait about a minute.
2. On your laptop, click the Wi-Fi icon and connect to the router's **2.4 GHz** Wi-Fi: `BoektopiaTeam16-2.4Ghz` (ours). A new router has its name and password on a label: pick the name with **2.4G** in it.
3. **Stop your laptop from hiding its MAC address.**


   | Mac | Windows |
   |---|---|
   | 1. Open the Apple menu → **System Settings → Wi-Fi** | 1. Open **Settings → Network & internet → Wi-Fi → Manage known networks** |
   | 2. Click **Details** next to the **2.4 GHz** network | 2. Click the **2.4 GHz** network |
   | 3. Set **Private Wi-Fi Address** to **Off** | 3. Set **Random hardware addresses** to **Off** |
   | 4. Turn Wi-Fi off and on again | 4. Turn Wi-Fi off and on again |

4. Open a web browser (such as Chrome or Safari).
5. Click in the address bar at the top, type `192.168.8.1` (a new router) or `10.42.0.1` (ours) and press **Enter**.
6. Log in with the admin password. A new router asks you to make one up. Write it down.

**Done when:** you see the Admin Panel.

---

### 4.3 Set our network address

This gives the router a fixed address, so the rest of this guide matches your screen.

1. In the menu on the left, click **Network**, then **LAN**.
2. Change the router's IP address to `10.42.0.1` and click **Apply**.
3. Your Wi-Fi disconnects for a moment. That is normal. Connect to the **2.4 GHz** network again.
4. Type `10.42.0.1` in the browser's address bar.

> ⚠️ **Important:** Leave **AP Isolation** off, or the devices can't reach each other.

![Network → LAN: the router address, AP Isolation off and the DHCP range](docs/router-lan.png)

**Done when:** the Admin Panel opens on `10.42.0.1`.

---

### 4.4 Turn on repeater mode

In repeater mode the router takes internet from another Wi-Fi network (Boektopia's) and shares it with our own network. The internet is only needed for the queue.

1. In the menu on the left, click **Internet**.
2. Under **Repeater**, click **Connect**.
3. Choose Boektopia's Wi-Fi from the list (pick the **5 GHz** one if there is one) and type its password. Ask the organisers if you don't have it.
4. Click **Apply** and wait until it says it is connected.

![Internet page with the repeater connected](docs/router-repeater.png)

> ⚠️ **Important:** Use **Repeater** on the Internet page. Don't switch the **Network Mode** to Extender, Access Point or WDS: then the router can no longer reserve addresses.

> ⚠️ **Important:** Our own network must still offer **2.4 GHz** under **Wireless**, because the ESP32s can't use 5 GHz.

![Wireless page: the 2.4 GHz network is on, with WPA2 and a visible name](docs/router-wireless.png)

**Done when:** the repeater shows as connected and the 2.4 GHz network is on.

---

### 4.5 Turn off private Wi-Fi addresses

The router recognises each device by its MAC address (its own serial number). iPads and laptops often make up a fake one to protect your privacy. Then the router doesn't recognise them anymore, so we turn that off for our network. Do this **before** step 4.6.

| Device | What to do |
|---|---|
| [A. iPads](#a-ipads) | Turn Private Wi-Fi Address off |
| [B. Server](#b-server-the-laptop) | Connect it with the cable |
| [C. ESP32s](#c-esp32s) | Nothing |

#### A. iPads

Do this on **every** iPad:

1. Open **Settings → Wi-Fi** and join our **2.4 GHz** network, `BoektopiaTeam16-2.4Ghz`.
2. Tap **ⓘ** next to it.
3. Set **Private Wi-Fi Address** to **Off**.
4. Rejoin the network if asked.

#### B. Server (the laptop)

1. Plug the Ethernet cable into the router and into your laptop. No network port on the laptop? Use the UE300C adapter.
2. Turn the laptop's Wi-Fi **off**:

   | Mac | Windows |
   |---|---|
   | Click the Wi-Fi icon at the **top** right and switch it off | Click the network icon at the **bottom** right, then click the **Wi-Fi** button so it turns off |

That's all: the MAC address of the cable connection doesn't change.

<details>
<summary><strong>No cable? Use Wi-Fi instead (not recommended)</strong></summary>

> ⚠️ **Important:** if the server's Wi-Fi drops, the game stops for every booth.

| Mac | Windows |
|---|---|
| 1. Join `BoektopiaTeam16-2.4Ghz` | 1. Join `BoektopiaTeam16-2.4Ghz` |
| 2. Open **System Settings → Wi-Fi → Details** | 2. Open **Settings → Network & internet → Wi-Fi → Manage known networks** |
| 3. Set **Private Wi-Fi Address** to **Off** | 3. Click our **2.4 GHz** network |
| 4. Keep **Automatically join this network** on | 4. Set **Random hardware addresses** to **Off** |
| 5. Turn Wi-Fi off and on again | 5. Turn Wi-Fi off and on again |

**Then, in step 4.6**

- Find your laptop's **Wi-Fi** IP address under **Clients** and reserve that one ([how](#find-your-laptops-ip-address)).
- This is a different address than with the cable, so put it in the ESP32 code too.

</details>

#### C. ESP32s

Nothing to do: their address is fixed.

**Done when:** every iPad shows Private Wi-Fi Address **Off**, and the server is on the cable.

---

### 4.6 Reserve the IP addresses

Now we give every device its own fixed "house number", so the others always know where to find it.

| Device | Reserved address |
|---|---|
| Your laptop (cable, or Wi-Fi if you must) | **Your own**, see below |
| ESP32 booth 1 to 4 | `10.42.0.21` to `10.42.0.24` |

> ⚠️ **Before you start:** turn **Private Wi-Fi Address off** on every iPad, and on the MacBook if it uses Wi-Fi ([step 4.5](#45-turn-off-private-wi-fi-addresses)). Otherwise the router sees a different MAC address later, and the reservation stops working.

> ⚠️ **Which Wi-Fi:** connect every device to our **2.4 GHz** network, `BoektopiaTeam16-2.4Ghz`. Not the 5 GHz one.

1. Connect the device to `BoektopiaTeam16-2.4Ghz`, so the router can see it.
2. Go to **Network → LAN → Address Reservation** and click **Add**.
3. Choose the device's MAC address, type its IP address from the table, give it a name and submit.
4. Disconnect and reconnect the device (restart an ESP32). The new address only applies after that.

![Address Reservation list on the LAN page](docs/router-reservation.png)

#### Find your laptop's IP address

Every laptop has its own address, so yours is not the same as ours.

1. Connect your laptop to our network, the way you will use it at the fair (cable **or** Wi-Fi).
2. In the router's menu on the left, click **Clients**.
3. Find your laptop in the list. The IP address is next to its name and looks like `10.42.0.116`.
4. **Write it down.** Reserve this address for your laptop, and use it everywhere this guide says `<laptop-ip>`.

> ⚠️ **Important:** put this address in the ESP32 code: in `esp32/websocket/websocket.ino`, set `SERVER_IP` to it ([section 7.5](#75-open-the-code-and-set-the-server-address)).

> ⚠️ **Switched between cable and Wi-Fi, or using another laptop?** The address changes. Look it up again, change `SERVER_IP` and **upload the code to all 4 ESP32s again**.

**Done when:** every device in the table gets its own address after reconnecting.

<br>
<br>
<br>

---

# Part D: Settings

**Read this before going further: these two switches decide what else you need to set up.**

## 5. Server options

The game has two settings you can turn on (`true`) or off (`false`). Think of them as light switches. Decide on both **before** the fair.

Not sure? The easiest way to play is with both set to `false`: then you only need the router, the laptop, the screen and the iPads.

| Setting | `true` | `false` |
|---|---|---|
| [A. `espUsed`](#52-espused-physical-buttons) | Physical buttons and LED strips | Buttons on the iPad screen |
| [B. `queueUsed`](#53-queueused-the-queue) | Families queue with their phone | Anyone can walk up and play |

> ⚠️ **Want the queue?** You set it up in section 8. Until then, keep `queueUsed` on `false`, or the server can't start properly.

### 5.1 How to change a setting

You change a setting by editing one word in a file. Use a code editor such as [Visual Studio Code](https://code.visualstudio.com) (free). Don't use Word.

1. In the project folder, open the folder `server`, then open the file `index.js`.
2. Search for `serverSettings`:

   | Mac | Windows |
   |---|---|
   | Press **Cmd+F** | Press **Ctrl+F** |

   You see this:
   ```js
   const serverSettings = {
     espUsed: false,  // physical buttons
     queueUsed: true, // queue system
   };
   ```
3. Change only the word `true` or `false`. Leave the commas and brackets as they are.
4. Save the file:

   | Mac | Windows |
   |---|---|
   | Press **Cmd+S** | Press **Ctrl+S** |

5. If the game is already running, **restart it:** click in its [terminal](#12-how-to-use-the-terminal), press **Ctrl+C**, type `npm start` and press **Enter**.
6. Refresh the page on the big screen and the iPads.

---

### 5.2 `espUsed`: physical buttons

| | `true` | `false` |
|---|---|---|
| **Joining and starting** | With the button on the booth | By tapping on the iPad |
| **LED strips** | Light up | Stay off |
| **Hardware needed** | ESP32, button and strip per booth | Only the iPads |

**Choose `false`** if the electronics are broken or not built yet. The game stays fully playable.

---

### 5.3 `queueUsed`: the queue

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
| **Firebase key** | Needed ([section 8](#8-set-up-the-queue)) | Not needed |

> ⚠️ **Important:** with `false`, the website can't hand out numbers. Don't show visitors a link or QR code to the queue.

> ⚠️ **Important:** no internet at the venue? Set `queueUsed` to `false`.

<br>
<br>
<br>

---

# Part E: Booths (only if `espUsed = true`)

**Using the iPad buttons (`espUsed = false`)? Skip sections 6 and 7.**

## 6. Build a booth

In this section you connect the electronics inside a booth. It is a bit like building with LEGO: follow the drawing, one wire at a time. If you have never soldered before, ask someone who has to help you the first time.

Build **one booth, test it, then build the other three**.

![Wiring of one booth: 5 V adapter and DC jack feed a 5 V rail and a GND rail; ESP32, button, LED strip and capacitor connect to them](docs/wiring.png)

### Rules before you start

> ⚠️ **Unplug the adapter** while you build or change anything.

> ⚠️ **Only 5 V.** A 9 V or 12 V adapter can destroy the board and the strip.

> ⚠️ **Never power the LED strip through the ESP32.** It takes its 5 V straight from the 5 V rail.

**Some words first**

| Word | What it means |
|---|---|
| **5 V** | The "plus" side of the power |
| **GND** (ground) | The "minus" side of the power |
| **Rail** | One shared point where many wires of the same kind come together |
| **GPIO 4**, **GPIO 6** | Numbered pins on the ESP32. The number is printed next to the pin |
| **Terminal block** (*kroonsteentje*) | A small block where you screw wires together |

**Joining wires:** solder wherever you can. Where you can't, or where you want to take it apart later, use a terminal block (*kroonsteentje*). No jumper wires.

| Wire | Thickness | Suggested colour |
|---|---|---|
| 5 V | 0.75 mm² | Red |
| GND | 0.75 mm² | Black |
| LED data | 0.14–0.35 mm² | Green |
| Button signal | 0.14–0.35 mm² | Yellow |

---

### 6.1 Power

1. Screw a **red** wire into the **+** terminal of the DC jack.
2. Screw a **black** wire into the **−** terminal.
3. Bring the red wire to the **5 V rail** (terminal block or soldered bus wire).
4. Bring the black wire to the **GND rail**.

---

### 6.2 ESP32

1. Solder the ESP32 onto the solderable breadboard.
2. Connect its **5V** pin to the 5 V rail.
3. Connect a **GND** pin to the GND rail.

---

### 6.3 Button

Only the small switch (microswitch) under the button is used. It has three contacts.

| Contact | Connect to |
|---|---|
| **NO** | **GPIO 6** |
| **COM** | GND rail |
| **NC** | Nothing |

---

### 6.4 LED strip

1. Find the **start** of the strip: the end marked **DIN**. The arrows on the strip point away from it.
2. Connect the strip's **5V** to the 5 V rail.
3. Connect the strip's **GND** to the GND rail.
4. Connect **GPIO 4** through the **330 Ω resistor** to **DIN**. Put the resistor close to the strip.

> ⚠️ **Important:** check the print on the strip (`5V`, `GND`, `DIN`) instead of trusting the wire colours of the connector.

---

### 6.5 Capacitor (1000 µF)

| Leg | Connect to |
|---|---|
| **Long leg (+)** | 5 V rail |
| **Short leg (−)**, the side with the stripe | GND rail |

> ⚠️ **Important:** the wrong way round, the capacitor can burst.

---

### 6.6 Check before you plug in

| ✓ | Check |
|---|---|
| ☐ | The adapter says **5 V** |
| ☐ | No loose strands, and no red touching black |
| ☐ | All GNDs meet on the GND rail: adapter, ESP32, strip, button, capacitor |
| ☐ | Button on **GPIO 6**, LED data on **GPIO 4** |
| ☐ | Capacitor's long leg is on 5 V |
| ☐ | Data goes into **DIN**, not the other end of the strip |
| ☐ | Tugging each wire gently doesn't pull it loose |

**Done when:** every box is ticked. Then program the board in section 7.

<br>
<br>
<br>

---

## 7. Program the ESP32s

Only needed when `espUsed` is `true` ([section 5](#5-server-options)).

A new ESP32 is empty. In this section you copy our program onto it, using a free app called the **Arduino IDE**. Copying the program is called **uploading**.

**You need:** a laptop with internet, one USB-C **data** cable and the 4 ESP32-S3 boards.

> ⚠️ **Important:** do the installing (steps 1 to 3) at home or at school, where you have internet.

| | Step | How often |
|---|---|---|
| ☐ | [1. Install the Arduino IDE](#71-install-the-arduino-ide) | Once |
| ☐ | [2. Install the ESP32 boards](#72-install-the-esp32-boards) | Once |
| ☐ | [3. Install the libraries](#73-install-the-libraries) | Once |
| ☐ | [4. Create the secrets file](#74-create-the-secrets-file) | Once |
| ☐ | [5. Open the code and set the server address](#75-open-the-code-and-set-the-server-address) | Once |
| ☐ | [6. Select the board and port](#76-select-the-board-and-port) | Every board |
| ☐ | [7. Set the booth number and upload](#77-set-the-booth-number-and-upload) | Every board |
| ☐ | [8. Check the Serial Monitor](#78-check-the-serial-monitor) | Every board |

---

### 7.1 Install the Arduino IDE

1. Go to [arduino.cc/en/software](https://www.arduino.cc/en/software).
2. Download **Arduino IDE 2** for your computer and install it.

---

### 7.2 Install the ESP32 boards

1. Open the settings:

   | Mac | Windows |
   |---|---|
   | **Arduino IDE → Settings** | **File → Preferences** |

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

### 7.3 Install the libraries

Click the **Library Manager** icon (third in the left bar) and install these two.

#### WebSockets by Markus Sattler (version 2.7.2)

Connects the board to the server.

![Library Manager showing WebSockets by Markus Sattler](docs/arduino-websockets.png)

#### Adafruit NeoPixel by Adafruit (version 1.15.5)

Controls the LED strip.

![Library Manager showing Adafruit NeoPixel](docs/arduino-neopixel.png)

> ⚠️ **Important:** pick the exact names and authors. Several libraries look alike.

---

### 7.4 Create the secrets file

This file tells the board which Wi-Fi to join.

1. Open the folder `esp32/websocket/` in your file explorer.
2. Make a copy of `secrets.example.h`.
3. Rename the copy to **`secrets.h`**: remove the `.example` part. First make your computer show the full file names:

   | Mac | Windows |
   |---|---|
   | 1. Click **Finder** in the top bar → **Settings → Advanced** | 1. In File Explorer, click **View → Show** |
   | 2. Tick **Show all filename extensions** | 2. Tick **File name extensions** |

4. Open `secrets.h` and replace the two example values, keeping the quotes:
   ```cpp
   #define WIFI_SSID "BoektopiaTeam16-2.4Ghz"
   #define WIFI_PASS "the-wifi-password"
   ```

![secrets.h before filling in the two values](docs/arduino-secrets.png)

> ⚠️ **Important:** use the **2.4 GHz** network. The ESP32 can't see the 5 GHz one. The name must match exactly, including capitals.

> ⚠️ **Important:** `secrets.h` holds a password. It is never put on GitHub, so every new laptop needs its own copy.

---

### 7.5 Open the code and set the server address

1. In the Arduino IDE: **File → Open**.
2. Choose `esp32/websocket/websocket.ino`. A tab for `secrets.h` opens with it.
3. Find `SERVER_IP` (around line 11).
4. Set it to **your laptop's IP address**, the one you found in the router's **Clients** list ([how](#find-your-laptops-ip-address)).

![The SERVER_IP line in the code](docs/arduino-server-ip.png)

> ⚠️ **Important:** the address in the picture is an example. If it doesn't match your server laptop, the board gets Wi-Fi but never connects.

---

### 7.6 Select the board and port

> ⚠️ **Important:** board already built into a booth? **Unplug the 5 V adapter before connecting USB.**

1. Plug the board into your laptop. Use the USB-C port on the board marked **UART** (or **COM**).
2. At the top, click **Select Board → Select other board and port**.
3. Search for `esp32s3 dev` and choose **ESP32S3 Dev Module**.

![Choosing ESP32S3 Dev Module](docs/arduino-select-board.png)

4. On the right, choose the **port**. It is the one that appears when you plug the board in:

   | Mac | Windows |
   |---|---|
   | Starts with `/dev/cu.usb` | Is a `COM` number, such as `COM3` |

5. Click **OK**.

> ⚠️ **Important:** no new port? Your cable probably only charges. Try another cable.

---

### 7.7 Set the booth number and upload

1. Change `BOOTH` (around line 8) to the booth this board belongs to: `1`, `2`, `3` or `4`.

![The BOOTH line in the code](docs/arduino-booth.png)

2. Click **Upload** (the → button, top left).

![The Verify and Upload buttons](docs/arduino-upload.png)

3. Wait for **Done uploading**. Stuck on *Connecting...*? Hold **BOOT** on the board until it continues.
4. **Put a label with the booth number on the board.**

> ⚠️ **Important:** two boards with the same `BOOTH` number will not work properly.

---

### 7.8 Check the Serial Monitor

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

# Part F: Queue (only if `queueUsed = true`)

**Not using the queue (`queueUsed = false`)? Skip section 8.**

## 8. Set up the queue

With the queue, families take a number on their phone instead of standing in line. The numbers are kept in **Firebase**, a free online service from Google.

**Using the team's project? Then you only need steps 8.7 to 8.10.** That is much less work.

> ⚠️ **Important:** the server laptop needs **internet** ([repeater mode](#44-turn-on-repeater-mode) or a cable).

> ⚠️ **Important:** run **only one server** at a time. Two servers would both hand out numbers.

### Which project do you use?

| Situation | Do |
|---|---|
| Using the team's project (`boektopiateam16`) | Skip to [8.7](#87-add-the-key-file) |
| Setting up a **new** Firebase project | Follow [8.1](#81-create-the-project) to the end |

### 8.1 Create the project

1. Go to [console.firebase.google.com](https://console.firebase.google.com) and sign in with a Google account.
2. Click **Create a project** and give it a name.
3. Turn **Google Analytics** off.
4. Stay on the free **Spark** plan. No credit card is needed.

### 8.2 Create the database

1. Go to **Databases and storage → Firestore → Create database**.
2. Edition: **Standard**. Database ID: **`(default)`**.
3. Location: **`eur3 (Europe)`**.
4. Choose **production mode** and click **Create**.

> ⚠️ **Important:** choose **Firestore**, not *Realtime Database*. The location can't be changed later.

### 8.3 Add the queue document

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

### 8.4 Turn on anonymous sign-in

This gives each phone a hidden ID, so nobody has to log in.

1. Go to **Security → Authentication → Get started → Sign-in method**.
2. Choose **Anonymous**, switch it **on** and **Save**.

![Authentication, Sign-in method: Anonymous is Enabled](docs/firebase-anonymous.png)

### 8.5 Publish the rules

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

### 8.6 Connect the website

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

### 8.7 Add the key file

1. **Team project:** ask a teammate for **`firebase-key.json`**, for example on a USB stick.
   **New project:** go to **Settings → Project settings → Service accounts → Generate new private key**, and rename the download to `firebase-key.json`.
2. Put it in the **`server/`** folder.

> ⚠️ **Important:** this file is secret. Never put it on GitHub or send it in a chat.

![Project settings, Service accounts: the Generate new private key button](docs/firebase-key.png)

### 8.8 Tell the server where the key is

1. Open `server/.env` (create the file if it doesn't exist).
2. Add this line:
   ```
   GOOGLE_APPLICATION_CREDENTIALS=./firebase-key.json
   ```

### 8.9 Turn the queue on and start

1. In `server/index.js`, set `queueUsed: true`.
2. In a terminal:
   ```bash
   cd server
   npm start
   ```

> ⚠️ **Important:** always start the server **from the `server` folder**, or it can't find the key.

### 8.10 Test it

1. On your phone, open the team's website and join the queue.
2. Check that your phone shows a number and, when it is your turn, a **magic word**.
3. Type the word on the booth iPad.
4. The iPad continues to the age screen.

**Done when:** the magic word from your phone is accepted on the iPad.

### 8.11 Empty the queue before the fair

In the [Firebase console](https://console.firebase.google.com), open **Firestore**:

1. Delete all documents in `tickets` (and in `requests`, if there are any).
2. In `queue/status`, set `lastNumber` to `0` and `nowServing` to `1`.

### 8.12 When it doesn't work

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

# Part G: Play

**For everyone, whatever your settings are.**

## 9. Start the game

Do this **every day** of the fair. The laptop must be prepared first ([section 1](#1-prepare-the-laptop)).

### 9.1 Start the server

**First: stop the laptop from falling asleep.** If it sleeps, the game stops. Keep it plugged into power.

| Mac | Windows |
|---|---|
| 1. Open **System Settings → Battery → Options** | 1. Open **Settings → System → Power & battery** |
| 2. Turn on **Prevent automatic sleeping on power adapter when the display is off** | 2. Click **Screen, sleep, & hibernate timeouts** (on some laptops: **Screen and sleep**) |
| 3. Open **System Settings → Lock Screen** | 3. Set the screen options for **plugged in** to **Never** |
| 4. Set **Turn display off on power adapter when inactive** to **Never** | 4. Set the sleep options for **plugged in** to **Never** |

**Now start it:**

```bash
cd server
npm start
```

This **one** server runs everything. Leave the terminal open all day: if you close it, the game stops.

| Open | On | Address |
|---|---|---|
| Big screen | The server laptop | `https://<laptop-ip>:3000` |
| Booth | Each iPad | `https://<laptop-ip>:3000/booth/` |

Replace `<laptop-ip>` with the numbers the terminal shows, for example `https://10.42.0.116:3000`. Your numbers will probably be different.

The browser will warn that the connection is not private. That is expected, because we made the certificate ourselves.

- **On the laptop:** click **Advanced**, then **Continue**.
- **On an iPad:** tap **Show Details**, then **visit this website**.

**Did your computer ask whether Node may receive connections?** Click **Allow**. On Windows, tick **Private networks** (and **Public networks** if our Wi-Fi is marked as public).

<details>
<summary><strong>iPads can't open the page? Check the firewall</strong></summary>

| Mac | Windows |
|---|---|
| 1. Open **System Settings → Network → Firewall** (off? Then it isn't the problem) | 1. Open **Windows Security → Firewall & network protection → Allow an app through firewall** |
| 2. Click **Options** | 2. Click **Change settings** |
| 3. Find **node** in the list. Not there? Click **+** and add it | 3. Find **Node.js**. Not there? Click **Allow another app** and choose `C:\Program Files\nodejs\node.exe` |
| 4. Set it to **Allow incoming connections** | 4. Tick **Private** (and **Public** if needed) and click **OK** |

</details>

**Then, on the big screen**

1. Connect the big screen to the laptop with the HDMI cable.

   | Mac | Windows |
   |---|---|
   | Open **System Settings → Displays** and use the screen as an **extended** display | Press **Windows key + P** and choose **Extend** |

2. Drag the browser window onto the big screen.
3. Scan the QR code on the screen with each iPad.
4. When all iPads are counted, click **Volgende**. The game is ready for players.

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

<br>
<br>
<br>

---

---

# Part H: Podium

## 10. Build the podium

Every booth stands on a podium. Build the four podiums **before** you start section 6, because the electronics are fixed inside them.

The podium has to work for everyone: a young child, a teenager, an adult and a person in a wheelchair. That is why it has **two parts that slide into each other** and can be set to any height between **750 mm and 1100 mm**.

### 10.1 Who uses the podium

The podium goes from **750 mm** to **1100 mm**. Set the top plate about at **elbow height** of the player (0.62 x body height, rounded to 50 mm). Heights are from the Belgian population tables (DINBelg).

![Five users next to the podium, with body height, eye height and podium height in mm](docs/podium/users-heights.png)

| Player | Body height | Eye height | Set the podium to |
|---|---|---|---|
| Child, 6 years (smallest 5%) | 1085 | 959 | 750 |
| Child, 11 years (average) | 1463 | 1345 | 900 |
| Adult in a wheelchair (average) | 1380 (head, seated) | 1262 | 750 |
| Adult, smallest 5% | 1551 | 1446 | 950 |
| Adult, tallest 5% | 1861 | 1743 | 1100 |

All sizes are in mm. Orange is body height and blue is eye height in the drawing.

**Using the podium in a wheelchair**

![Front view: the podium at 750 next to a wheelchair that is 630 wide](docs/podium/user-wheelchair-check.png)

1. Leave at least **1.5 m of free floor** around the podium, so the wheelchair can drive up and turn.
2. Set the podium to **750 mm** and tighten the nob (see 10.2).
3. The wheelchair is **630 mm** wide over the wheels and the podium base is only **459 mm**, so the chair rolls up beside the podium.
4. The player reaches the iPad and the button with their arm. The spell is cast with a wave of the arm, or with the **tap button** on the iPad. Nobody has to stand up or step back.

> ⚠️ Do not put cables or the power strip on the floor in front of the podium. A wheelchair (and a small child) can get stuck on them. Run them behind the podium.

### 10.2 How the podium is built

The podium has a **lower part** and an **upper part**. The upper part holds the iPad and slides up and down through a gap in the lower part. A **nob** (a bolt with a knob) is tightened to lock it at the right height.

![Drawing of the lower and upper part, and how the nob locks them](docs/podium/podium-assembly.png)

- The **upper part** slides through the **gap** in the back of the lower part.
- The **nob** pushes the back of the upper part against the back of the lower part. It tightens better when the two pieces are not pressed by the pieces on the side.
- The small **side pieces** only stop the back of the upper part from falling forward. They do not carry weight.
- Lowest height is **750 mm**, highest is **1100 mm**.

### 10.3 Make the parts

We cut every part with a **laser cutter** out of **MDF**.

1. Open the podium drawing in Figma (file *BAP16 Illustration FINAL Summary*, page *Design Decision*).
2. Export the parts as **SVG**, one file per part.
3. Check in the laser software that the drawing is 1:1 (1 unit is 1 mm), and that the line colours match the settings of your laser cutter (cut line, engrave line).
4. Do a **test cut** of a small piece first. Laser beams burn away a thin line of material (the *kerf*), so slots can end up too loose. If the pieces do not fit tightly, make the slots a little narrower in the drawing.
5. Cut all parts. Cutting thick MDF is slow and smells strongly, so use the extraction and ask the person who runs the machine.
6. Sand the edges. Burnt MDF edges are black and sharp.
7. Assemble with **wood glue**, one part at a time, and wipe away glue that squeezes out. Let it dry for a few hours.
8. Slide the upper part through the gap and fit the nob. Check that the upper part moves smoothly and locks firmly at 750 mm and 1100 mm.
9. Paint or seal the MDF. Bare MDF swells when it gets wet and wears quickly where hands touch it.

**Done when:** the upper part slides smoothly, locks tight with the nob and does not wobble at either 750 mm or 1100 mm.

### 10.4 Other materials and what they cost

MDF is cheap and cuts cleanly, but it is not strong, it swells with water and it breaks if it is dropped on a corner. If the podium has to last longer than a fair, a sturdier material is better.

**What our podiums cost.** We made all four podiums from MDF and wood glue:

| Item | Price (euro) |
|---|---|
| MDF pieces | 12 |
| Wood glue | 10 |
| **Total** | **22** |

The tables below are for building the podiums from other, sturdier materials.

These are **estimates** for **2 sheets of 18 mm, 244 x 122 cm**. That is about 6 m² of material, enough for four podiums with waste (we assume about 1 m² of parts per podium; check this against your drawing). Prices include VAT and leave out transport and cutting.

| Material | Price per sheet | Price for 2 sheets | Good | Bad |
|---|---|---|---|---|
| [MDF, normal](https://www.gamma.be/nl/assortiment/mdf-plaat-244-x-122-cm-18-mm/p/B284873) (what we used, what we really paid) | n/a | 12 | Cheapest, very smooth, cuts cleanly | Swells with water, brittle, heavy |
| [MDF, moisture resistant](https://www.gamma.be/nl/assortiment/mdf-plaat-244-x-122-cm-18-mm-vochtwerend/p/B284877) | 70 to 80 | 140 to 160 | Same cut quality, survives a wet floor or a spilled drink | Still brittle |
| [Plywood, basic (multiplex)](https://www.gamma.nl/assortiment/multiplex-garantplaat-18-mm-250x122-cm/p/B447189) | 65 to 95 | 130 to 190 | Much stronger on the edges, lighter | Layers can burn unevenly in a laser cutter |
| [Birch plywood](https://www.gamma.nl/assortiment/multiplex-plaat-berken-244-x-122-cm-18-mm/p/B436641) | 140 | 280 | Strongest and nicest looking, holds screws well | Expensive, thick sheets are slow to laser cut |

Our advice:

- **Same as now, for a few fairs:** moisture-resistant MDF, painted. About 150 euro for all four podiums.
- **For years of use, or for rent to others:** birch plywood, about 280 euro. If the laser cutter cannot cut 18 mm plywood, send the files to a CNC milling service or a local carpenter. Ask them for a price per sheet.
- Check the prices in the shop before you buy. They change often and differ per shop and per country. The prices above are from shop websites in 2026.

If you use plywood or hardwood, a laser cutter often cannot cut all the way through 18 mm. Ask the owner of the machine for their maximum thickness before you choose.
