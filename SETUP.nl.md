# Opstellen: Boektopia's Boekverslinder

Welkom! Deze handleiding helpt je om het hele spel stap voor stap op te stellen. **Je hebt geen technische ervaring nodig.** Neem je tijd en volg de onderdelen in volgorde.

*Prefer English? Read [SETUP.md](SETUP.md).*

**Zo werkt deze handleiding**

- Doe één stap tegelijk en sla niets over.
- Veel stappen eindigen met **Klaar als:**. Controleer dat voor je verdergaat.
- Een kader met ⚠️ is iets dat vaak misgaat. Lees het voor je verdergaat.
- Zit je vast? Ga een stap terug en kijk alles na. Meestal is het iets kleins, zoals een kabel of een typfout.

**Woorden die je zult tegenkomen**

| Woord | Wat het betekent |
|---|---|
| **Server** | Het programma op de laptop dat het spel draait. Die laptop noemen we ook "de server" |
| **Router** | Het kastje dat ons eigen wifinetwerk maakt |
| **IP-adres** | Het "huisnummer" van een toestel op het netwerk, bijvoorbeeld `10.42.0.116` |
| **MAC-adres** | Het eigen serienummer van een toestel. De router herkent het toestel daaraan |
| **ESP32** | Een piepkleine computer in elke booth die de knop leest en de ledstrip laat oplichten |
| **Terminal** | Een venster waarin je opdrachten typt. [Zo open je het](#12-zo-gebruik-je-de-terminal) |

| | Onderdeel | Wat je doet |
|---|---|---|
| | **Deel A: De laptop klaarmaken** | |
| ☐ | [1. De laptop klaarmaken](#1-de-laptop-klaarmaken) | Alles installeren wat het spel nodig heeft |
| | **Deel B: Voorbereiden** | |
| ☐ | [2. Controleer de materiaallijst](#2-controleer-de-materiaallijst) | Kijken of je alles hebt |
| ☐ | [3. Hoe het systeem in elkaar zit](#3-hoe-het-systeem-in-elkaar-zit) | Lezen hoe de onderdelen samenwerken |
| | **Deel C: Netwerk** | |
| ☐ | [4. Router](#4-router) | Ons eigen wifinetwerk instellen |
| | **Deel D: Instellingen** | |
| ☐ | [5. Instellingen van de server](#5-instellingen-van-de-server) | Knoppen en wachtrij aan of uit |
| | **Deel E: Booths** (alleen als `espUsed` op `true` staat) | |
| ☐ | [6. Een booth bouwen](#6-een-booth-bouwen) | De elektronica aansluiten |
| ☐ | [7. De ESP32's programmeren](#7-de-esp32s-programmeren) | Ons programma erop zetten |
| | **Deel F: Wachtrij** (alleen als `queueUsed` op `true` staat) | |
| ☐ | [8. De wachtrij instellen](#8-de-wachtrij-instellen) | Firebase verbinden |
| | **Deel G: Spelen** | |
| ☐ | [9. Het spel starten](#9-het-spel-starten) | De server starten en de schermen openen |
| | **Deel H: Podium** (bouw voor Deel E) | |
| ☐ | [10. Het podium bouwen](#10-het-podium-bouwen) | De vier podia maken |

<br>
<br>
<br>

---

# Deel A: De laptop klaarmaken

## 1. De laptop klaarmaken

Doe dit **één keer**, op de laptop die het spel gaat draaien, terwijl je internet hebt. Zonder deze stappen kan het spel niet starten.

| | Stap |
|---|---|
| ☐ | [1.1 Haal de bestanden van het project op](#11-haal-de-bestanden-van-het-project-op) |
| ☐ | [1.2 Zo gebruik je de terminal](#12-zo-gebruik-je-de-terminal) |
| ☐ | [1.3 Installeer Node.js](#13-installeer-nodejs) |
| ☐ | [1.4 Installeer de pakketten](#14-installeer-de-pakketten) |
| ☐ | [1.5 Maak het certificaat](#15-maak-het-certificaat) |
| ☐ | [1.6 Maak het .env-bestand](#16-maak-het-env-bestand) |
| ☐ | [1.7 Bouw de apps voor iPad en scherm](#17-bouw-de-apps-voor-ipad-en-scherm) |

### 1.1 Haal de bestanden van het project op

1. Ga naar [github.com/KeanuPlysier3/boekTopiaTeam16](https://github.com/KeanuPlysier3/boekTopiaTeam16). Zie je de pagina niet, vraag dan toegang aan het team.
2. Klik op de groene knop **Code** en dan op **Download ZIP**.
3. Pak het gedownloade bestand uit:

   | Mac | Windows |
   |---|---|
   | Dubbelklik op het bestand | Klik er met de rechtermuisknop op, kies **Alles uitpakken** en klik op **Uitpakken** |

4. Zet de map op een plek die je makkelijk terugvindt, zoals je bureaublad. Dit is de **hoofdmap van het project**.

### 1.2 Zo gebruik je de terminal

De terminal is een venstertje waarin je je computer opdrachten geeft door ze te typen. Het ziet er misschien wat eng uit, maar je hoeft alleen te kopiëren, plakken en op **Enter** te drukken.

We gebruiken de terminal in **Visual Studio Code** (VS Code), een gratis programma. Heb je het nog niet, [download het dan hier](https://code.visualstudio.com) en installeer het zoals elke andere app.

1. **Open het project.** Start VS Code. Klik bovenaan op **File → Open Folder** en kies de hoofdmap van het project die je net uitgepakt hebt. Links zie je nu mappen zoals `server` en `booth`.
2. **Open een terminal.** Klik bovenaan op **Terminal → New Terminal**. Onderaan het scherm verschijnt een venster.
3. **Alleen op Windows:** klik in dat venster op het pijltje naast de **+**, kies **Select Default Profile** en dan **Command Prompt**. Sluit de terminal en open een nieuwe. Dit moet je maar één keer doen.

**Een opdracht geven** gaat zo: kopieer een grijs kader uit deze handleiding, plak het in de terminal en druk op **Enter**. Wacht dan tot je weer kunt typen. Soms duurt dat enkele minuten, en dat is niet erg.

> **Goed om te weten:** je ziet veel tekst voorbijrollen. Dat is normaal. Maak je pas zorgen als je het woord `error` of `ERR` ziet.

### 1.3 Installeer Node.js

**Node.js** is een gratis programma dat het spel laat draaien. Kijk eerst of je het al hebt. Kopieer dit in de terminal en druk op **Enter**:

```bash
node -v
```

- **Zie je een nummer, zoals `v22.20.0`?** Super, je hebt het al. Ga naar de volgende stap.
- **Zie je een foutmelding?** Geen probleem, je moet het gewoon even installeren:
  1. Ga naar [nodejs.org/en/download](https://nodejs.org/en/download).
  2. Download de versie met **LTS** en installeer ze zoals elke andere app.
  3. Sluit VS Code, open het opnieuw en probeer `node -v` nog eens.

Meer hulp nodig? Er is een [extra handleiding om Node.js te installeren](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm).

### 1.4 Installeer de pakketten

Het spel gebruikt bouwstenen die andere mensen gemaakt hebben. In deze stap haalt je computer ze op, dus je hebt internet nodig. Je doet dit voor drie mappen, één per keer.

**1. De map `server`**

Klik in de lijst links met je **rechter**muisknop op de map `server` en kies **Open in Integrated Terminal**. Kopieer dan dit erin en druk op **Enter**:

```bash
npm install
```

Wacht tot je weer kunt typen.

**2. De map `booth`**

Klik in de lijst links met je **rechter**muisknop op de map `booth` en kies **Open in Integrated Terminal**. Kopieer dan dit erin en druk op **Enter**:

```bash
npm install
```

Wacht tot je weer kunt typen.

**3. De map `screen`**

Klik in de lijst links met je **rechter**muisknop op de map `screen` en kies **Open in Integrated Terminal**. Kopieer dan dit erin en druk op **Enter**:

```bash
npm install
```

Wacht tot je weer kunt typen.

De map `website` mag je overslaan: de website staat al online.

**Klaar als:** alle drie klaar zijn zonder het woord `error`.

### 1.5 Maak het certificaat

De iPads laten het spel alleen de camera gebruiken als de verbinding beveiligd is. Daarvoor heeft de server twee kleine bestanden nodig, samen een **certificaat**. Je hoeft ze niet te begrijpen: één opdracht maakt ze allebei voor je.

Open een nieuwe terminal (**Terminal → New Terminal**) en kopieer dan het kader voor **jouw** computer.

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

**Gelukt?** Dan zie je nu `localhost.crt` en `localhost.key` in de map `server`.

**Zegt Windows dat `'openssl'` niet herkend wordt?** Dan ontbreekt er een hulpprogramma:

1. Installeer [Git for Windows](https://git-scm.com/downloads/win).
2. Kopieer het Windows-kader opnieuw, maar vervang het eerste woord `openssl` door `"C:\Program Files\Git\usr\bin\openssl.exe"` (met de aanhalingstekens).

> ⚠️ **Belangrijk:** deze bestanden werken na een jaar niet meer. Maak nieuwe als die van jou ouder zijn.

### 1.6 Maak het .env-bestand

Dit is een piepklein bestand met enkele instellingen voor de server.

1. Klik in de lijst links met je **rechter**muisknop op de map `server` en kies **New File**.
2. Noem het exact `.env`, met de punt vooraan, en druk op **Enter**.
3. Kopieer dit in het lege bestand:

```
NODE_ENV=development
PORT=3000
GOOGLE_APPLICATION_CREDENTIALS=./firebase-key.json
```

4. Bewaar met **Cmd+S** (Mac) of **Ctrl+S** (Windows).

De laatste regel wordt alleen door de wachtrij gebruikt. Hij kan geen kwaad als je die niet gebruikt.

> ⚠️ **Belangrijk:** controleer dat de regel `PORT=3000` erin staat. Zonder die regel werken de webadressen verderop niet.

### 1.7 Bouw de apps voor iPad en scherm

Bijna klaar! Nu zet de computer de pagina's in elkaar die de iPads en het grote scherm gaan tonen.

**1. De map `booth`**

Klik in de lijst links met je **rechter**muisknop op de map `booth` en kies **Open in Integrated Terminal**. Kopieer dan dit erin en druk op **Enter**:

```bash
npm run build
```

Wacht tot je weer kunt typen.

**2. De map `screen`**

Klik in de lijst links met je **rechter**muisknop op de map `screen` en kies **Open in Integrated Terminal**. Kopieer dan dit erin en druk op **Enter**:

```bash
npm run build
```

Wacht tot je weer kunt typen.

> ⚠️ **Belangrijk:** heeft iemand later iets aangepast in de map `booth` of `screen`? Doe deze stap dan opnieuw, anders zie je nog de oude versie.

**Klaar als:** beide klaar zijn zonder het woord `error`. Goed gedaan, je laptop is klaar!

<br>
<br>
<br>

---

# Deel B: Voorbereiden

## 2. Controleer de materiaallijst

Controleer voor je begint of je alles hieronder hebt. Vink elk onderdeel af.

De aantallen zijn voor de volledige opstelling met **4 booths**.

### 2.1 Centrale opstelling

| ✓ | Onderdeel | Aantal | Opmerking |
|---|---|---|---|
| ☐ | Laptop + oplader | 1 | Draait de server en stuurt het grote scherm aan |
| ☐ | Groot scherm + stroomkabel | 1 | |
| ☐ | HDMI-kabel | 1 | Plus een adapter als de laptop geen HDMI-poort heeft |
| ☐ | Wifirouter + adapter: GL.iNet GL-SFT1200 (Opal) | 1 | Gebruik het 2,4 GHz-netwerk |
| ☐ | Adapter van USB-C naar ethernet: TP-Link UE300C | 1 | |
| ☐ | Ethernetkabel (netwerkkabel) | 1 | Tussen de adapter van de laptop en de router |
| ☐ | Internet voor de router of laptop | 1 | Alleen nodig voor de wachtrij |
| ☐ | Stekkerdozen / verlengkabels | 5 | 1 centraal, 1 per booth |

### 2.2 Booths

| ✓ | Onderdeel | Per booth | Totaal | Opmerking |
|---|---|---|---|---|
| ☐ | Booth / podium | 1 | 4 | Zie sectie 10 |
| ☐ | iPad | 1 | 4 | |
| ☐ | iPad-oplader + kabel | 1 | 4 | |

### 2.3 Elektronica

**Aangeraden voor stevige booths:**
- Verbind draden met kroonsteentjes (suikerklontjes).
- Soldeer de onderdelen op een soldeerbaar breadboard (printplaatje).
- Gebruik geen jumperdraadjes: die komen makkelijk los. Gebruik dunne, buigzame draad.

| ✓ | Onderdeel | Per booth | Totaal | Opmerking |
|---|---|---|---|---|
| ☐ | ESP32-S3-ontwikkelbord | 1 | 4 | |
| ☐ | USB-C-kabel (voor data, niet alleen opladen) | – | 1 | Alleen om de code over te zetten |
| ☐ | Stroomadapter, **alleen 5 V**, 3 A, ronde stekker 5,5 × 2,1 mm | 1 | 4 | Voedt de hele booth. Een hogere spanning kan alles kapotmaken |
| ☐ | DC-aansluiting met schroefklemmen (5,5 × 2,1 mm) | 1 | 4 | Verbindt de adapter met de draden |
| ☐ | Strook kroonsteentjes | 1 strook | 4 stroken | Verbindt de 5V-draden en de GND-draden |
| ☐ | Stroomdraad, 0,75 mm² (rood en zwart) | 1 m van elk | 4 m van elk | 5 V en GND |
| ☐ | Dunne, buigzame draad, 0,14–0,35 mm² | 1 m | 4 m | Ledsignaal en knop |
| ☐ | Grote arcadeknop met led, 60 mm, wit | 1 | 4 | |
| ☐ | Soldeerbaar breadboard | 1 | 4 | |
| ☐ | Weerstand, 330 ohm | 1 | 4 | Tussen de ESP32 en de data-ingang van de ledstrip |
| ☐ | RGB-led (diode), WS2812D-F5 | 1 | 4 | 5 besteld |
| ☐ | Keramische condensator, 100 nF 50 V | 1 | 4 | 10 besteld |
| ☐ | Elektrolytische condensator, 1000 µF 25 V | 1 | 4 | 5 besteld |
| ☐ | Ledstrip WS2812B, 5 m, 60 leds per meter (IP20) | 1 | 4 | 300 leds. IP20 is niet waterbestendig |
| ☐ | Verlengkabel JST-SM met 3 pinnen, 30 cm | 1 | 4 | Voor de ledstrip |

### 2.4 Reserve

| ✓ | Onderdeel | Aantal |
|---|---|---|
| ☐ | ESP32-S3-bord | 1 |
| ☐ | USB-C-datakabel | 1 |
| ☐ | 5V-adapter, arcadeknop | 1 van elk |
| ☐ | Draad, kroonsteentjes, weerstanden, condensatoren, diodes | Enkele van elk |

<br>
<br>
<br>

---

## 3. Hoe het systeem in elkaar zit

Dit onderdeel hoef je alleen te lezen, je moet nog niets doen. Kort gezegd: **één laptop draait het spel, en al de rest maakt er verbinding mee** via ons eigen wifinetwerk.

![Overzicht van het netwerk: de iPads, ESP32’s, MacBook en het grote scherm zitten op ons eigen lokale netwerk. De router haalt internet door de wifi van Boektopia te herhalen. Wachtende gezinnen scannen een QR-poster, laden de website van GitHub Pages en nemen een nummer in Firestore, waar de MacBook naar luistert.](docs/network.png)

### 3.1 De onderdelen

| Onderdeel | Map | Wat het doet |
|---|---|---|
| **Server** (MacBook) | `server/` | Het brein. Het beslist alles: de timer, welke antwoorden juist zijn, hoeveel boeken gered zijn en het scorebord |
| **Groot scherm** (MacBook, via HDMI) | `screen/` | Toont de draak, de tovenaars en het scorebord |
| **iPads in de booths** | `booth/` | Tonen de raadsels en sturen de antwoorden door |
| **ESP32's** | `esp32/` | Lezen de knop en laten de ledstrip oplichten |
| **Website** (online) | `website/` | De wachtrij en de boeken achter de QR-code |

Een *map* is gewoon een map in de bestanden van het project. In `shared/` staat wat de onderdelen delen, zoals de raadsels.

### 3.2 Hoe ze met elkaar praten

- **iPads en groot scherm ↔ server:** via ons eigen wifinetwerk.
- **ESP32's ↔ server:** via dezelfde wifi. Een druk op de knop gaat naar de server, en de server zegt tegen de ledstrip wanneer die moet oplichten.
- **Server ↔ Firebase ↔ gsm van het gezin:** via het internet. Firebase is een online dienst van Google die de wachtrij bijhoudt. De gsm praat nooit rechtstreeks met de laptop.

De iPads, het scherm en de ESP32's praten nooit onderling: alles gaat via de server.

<br>
<br>
<br>

---

# Deel C: Netwerk

## 4. Router

De router maakt een eigen wifinetwerk voor het spel. Je stelt hem in via een webpagina, het **beheerpaneel**. Dat moet je maar één keer doen.

### 4.1 Kies een router

Wij gebruikten de **GL.iNet GL-SFT1200 (Opal)**. Hij is klein en goedkoop, en genoeg voor 4 booths.

Koop je een nieuwe, neem dan een **gewone, grote router** in plaats van een reisrouter: sterkere antennes en processor, en minder weggevallen verbindingen. Deze modellen van GL.iNet hebben hetzelfde soort beheerpaneel, dus de stappen hieronder blijven gelden:

| Router | Waarom |
|---|---|
| **Flint 2** (GL-MT6000) | Wifi 6 met grote externe antennes. Onze aanrader |
| **Flint 3** (GL-BE9300) | Het nieuwere model met wifi 7, als je de meeste reserve wilt |
| **Flint** (GL-AX1800) | Een ouder, goedkoper model met wifi 6 dat nog veel sterker is dan de Opal |

**Voor de minste onderbrekingen:** kan de organisatie je een netwerkkabel geven, steek die dan in de internetpoort van de router in plaats van de repeaterstand te gebruiken. Een kabel heeft geen last van een hal vol wifi.

**Doe deze in volgorde:**

| | Stap |
|---|---|
| ☐ | [4.2 Open het beheerpaneel](#42-open-het-beheerpaneel) |
| ☐ | [4.3 Stel ons netwerkadres in](#43-stel-ons-netwerkadres-in) |
| ☐ | [4.4 Zet de repeaterstand aan](#44-zet-de-repeaterstand-aan) |
| ☐ | [4.5 Zet privé-wifiadressen uit](#45-zet-privé-wifiadressen-uit) |
| ☐ | [4.6 Reserveer de IP-adressen](#46-reserveer-de-ip-adressen) |

---

### 4.2 Open het beheerpaneel

1. Steek de router in het stopcontact en wacht ongeveer een minuut.
2. Klik op je laptop op het wifi-icoon en maak verbinding met de **2,4 GHz**-wifi van de router: `BoektopiaTeam16-2.4Ghz` (de onze). Bij een nieuwe router staan de naam en het wachtwoord op een sticker: kies de naam met **2.4G** erin.
3. **Zorg dat je laptop zijn MAC-adres niet verbergt.**


   | Mac | Windows |
   |---|---|
   | 1. Open het Apple-menu → **Systeeminstellingen → Wifi** | 1. Open **Instellingen → Netwerk en internet → Wi-Fi → Bekende netwerken beheren** |
   | 2. Klik op **Details** naast het **2,4 GHz**-netwerk | 2. Klik op het **2,4 GHz**-netwerk |
   | 3. Zet **Privé-wifiadres** op **Uit** | 3. Zet **Willekeurige hardwareadressen** op **Uit** |
   | 4. Zet de wifi uit en weer aan | 4. Zet de wifi uit en weer aan |

4. Open een webbrowser (zoals Chrome of Safari).
5. Klik bovenaan in de adresbalk, typ `192.168.8.1` (een nieuwe router) of `10.42.0.1` (de onze) en druk op **Enter**.
6. Log in met het beheerwachtwoord. Een nieuwe router vraagt je om er een te verzinnen. Schrijf het op.

**Klaar als:** je het beheerpaneel (Admin Panel) ziet.

---

### 4.3 Stel ons netwerkadres in

Zo krijgt de router een vast adres, en klopt de rest van deze handleiding met wat jij ziet.

1. Klik in het menu links op **Network** en dan op **LAN**.
2. Verander het IP-adres van de router in `10.42.0.1` en klik op **Apply**.
3. Je wifi valt even weg. Dat is normaal. Maak opnieuw verbinding met het **2,4 GHz**-netwerk.
4. Typ `10.42.0.1` in de adresbalk van de browser.

> ⚠️ **Belangrijk:** laat **AP Isolation** uit staan, anders kunnen de toestellen elkaar niet bereiken.

![Network → LAN: het adres van de router, AP Isolation uit en het DHCP-bereik](docs/router-lan.png)

**Klaar als:** het beheerpaneel opent op `10.42.0.1`.

---

### 4.4 Zet de repeaterstand aan

In de repeaterstand haalt de router internet van een ander wifinetwerk (dat van Boektopia) en deelt hij het met ons eigen netwerk. Internet is alleen nodig voor de wachtrij.

1. Klik in het menu links op **Internet**.
2. Klik onder **Repeater** op **Connect**.
3. Kies de wifi van Boektopia uit de lijst (neem die van **5 GHz** als die er is) en typ het wachtwoord. Vraag het aan de organisatie als je het niet hebt.
4. Klik op **Apply** en wacht tot er staat dat hij verbonden is.

![Internetpagina met de repeater verbonden](docs/router-repeater.png)

> ⚠️ **Belangrijk:** gebruik **Repeater** op de pagina Internet. Zet de **Network Mode** niet op Extender, Access Point of WDS: dan kan de router geen adressen meer reserveren.

> ⚠️ **Belangrijk:** ons eigen netwerk moet onder **Wireless** nog altijd **2,4 GHz** aanbieden, want de ESP32's kunnen geen 5 GHz gebruiken.

![Pagina Wireless: het 2,4 GHz-netwerk staat aan, met WPA2 en een zichtbare naam](docs/router-wireless.png)

**Klaar als:** de repeater verbonden is en het 2,4 GHz-netwerk aan staat.

---

### 4.5 Zet privé-wifiadressen uit

De router herkent elk toestel aan zijn MAC-adres (zijn eigen serienummer). iPads en laptops verzinnen vaak een nepadres om je privacy te beschermen. Dan herkent de router ze niet meer, dus zetten we dat uit voor ons netwerk. Doe dit **voor** stap 4.6.

| Toestel | Wat je doet |
|---|---|
| [A. iPads](#a-ipads) | Privé-wifiadres uitzetten |
| [B. Server](#b-server-de-laptop) | Verbinden met de kabel |
| [C. ESP32's](#c-esp32s) | Niets |

#### A. iPads

Doe dit op **elke** iPad:

1. Open **Instellingen → Wifi** en kies ons **2,4 GHz**-netwerk, `BoektopiaTeam16-2.4Ghz`.
2. Tik op **ⓘ** ernaast.
3. Zet **Privé-wifiadres** op **Uit**.
4. Maak opnieuw verbinding als dat gevraagd wordt.

#### B. Server (de laptop)

1. Steek de netwerkkabel in de router en in je laptop. Heeft de laptop geen netwerkpoort? Gebruik dan de UE300C-adapter.
2. Zet de wifi van de laptop **uit**:

   | Mac | Windows |
   |---|---|
   | Klik rechts**boven** op het wifi-icoon en zet het uit | Klik rechts**onder** op het netwerkicoon en klik op de knop **Wi-Fi** zodat die uitgaat |

Meer niet: het MAC-adres van de kabelverbinding verandert niet.

<details>
<summary><strong>Geen kabel? Gebruik dan wifi (niet aangeraden)</strong></summary>

> ⚠️ **Belangrijk:** valt de wifi van de server weg, dan stopt het spel in elke booth.

| Mac | Windows |
|---|---|
| 1. Verbind met `BoektopiaTeam16-2.4Ghz` | 1. Verbind met `BoektopiaTeam16-2.4Ghz` |
| 2. Open **Systeeminstellingen → Wifi → Details** | 2. Open **Instellingen → Netwerk en internet → Wi-Fi → Bekende netwerken beheren** |
| 3. Zet **Privé-wifiadres** op **Uit** | 3. Klik op ons **2,4 GHz**-netwerk |
| 4. Laat **Verbind automatisch met dit netwerk** aan | 4. Zet **Willekeurige hardwareadressen** op **Uit** |
| 5. Zet de wifi uit en weer aan | 5. Zet de wifi uit en weer aan |

**Daarna, bij stap 4.6**

- Zoek het **wifi**-IP-adres van je laptop op onder **Clients** en reserveer dat ([zo doe je dat](#zoek-het-ip-adres-van-je-laptop)).
- Dit is een ander adres dan met de kabel, dus zet het ook in de code van de ESP32.

</details>

#### C. ESP32's

Niets te doen: hun adres verandert niet.

**Klaar als:** op elke iPad het privé-wifiadres **uit** staat, en de server met de kabel verbonden is.

---

### 4.6 Reserveer de IP-adressen

Nu geven we elk toestel een eigen vast "huisnummer", zodat de andere het altijd terugvinden.

| Toestel | Vast adres |
|---|---|
| Jouw laptop (kabel, of wifi als het niet anders kan) | **Je eigen adres**, zie hieronder |
| ESP32 van booth 1 tot 4 | `10.42.0.21` tot `10.42.0.24` |

> ⚠️ **Voor je begint:** zet **Privé-wifiadres uit** op elke iPad, en op de MacBook als die wifi gebruikt ([stap 4.5](#45-zet-privé-wifiadressen-uit)). Anders ziet de router later een ander MAC-adres en werkt de reservering niet meer.

> ⚠️ **Welke wifi:** verbind elk toestel met ons **2,4 GHz**-netwerk, `BoektopiaTeam16-2.4Ghz`. Niet dat van 5 GHz.

1. Verbind het toestel met `BoektopiaTeam16-2.4Ghz`, zodat de router het kan zien.
2. Ga naar **Network → LAN → Address Reservation** en klik op **Add**.
3. Kies het MAC-adres van het toestel, typ het IP-adres uit de tabel, geef het een naam en bevestig.
4. Verbreek de verbinding en verbind opnieuw (een ESP32 herstart je). Pas dan krijgt het toestel het nieuwe adres.

![Lijst met gereserveerde adressen op de LAN-pagina](docs/router-reservation.png)

#### Zoek het IP-adres van je laptop

Elke laptop heeft een eigen adres, dus dat van jou is niet hetzelfde als het onze.

1. Verbind je laptop met ons netwerk, zoals je hem op de beurs zult gebruiken (kabel **of** wifi).
2. Klik in het menu links van de router op **Clients**.
3. Zoek je laptop in de lijst. Het IP-adres staat naast de naam en ziet eruit als `10.42.0.116`.
4. **Schrijf het op.** Reserveer dit adres voor je laptop, en gebruik het overal waar in deze handleiding `<laptop-ip>` staat.

> ⚠️ **Belangrijk:** zet dit adres in de code van de ESP32: vul het in bij `SERVER_IP` in `esp32/websocket/websocket.ino` ([onderdeel 7.5](#75-open-de-code-en-stel-het-serveradres-in)).

> ⚠️ **Gewisseld tussen kabel en wifi, of een andere laptop?** Dan verandert het adres. Zoek het opnieuw op, pas `SERVER_IP` aan en **zet de code opnieuw op alle 4 de ESP32's**.

**Klaar als:** elk toestel uit de tabel zijn eigen adres krijgt na opnieuw verbinden.

<br>
<br>
<br>

---

# Deel D: Instellingen

**Lees dit voor je verdergaat: deze twee schakelaars bepalen wat je nog moet instellen.**

## 5. Instellingen van de server

Het spel heeft twee instellingen die je aan (`true`) of uit (`false`) kunt zetten. Zie ze als lichtschakelaars. Kies ze allebei **voor** de beurs.

Twijfel je? Het makkelijkst is allebei op `false`: dan heb je alleen de router, de laptop, het scherm en de iPads nodig.

| Instelling | `true` (aan) | `false` (uit) |
|---|---|---|
| [A. `espUsed`](#52-espused-echte-knoppen) | Echte knoppen en ledstrips | Knoppen op het scherm van de iPad |
| [B. `queueUsed`](#53-queueused-de-wachtrij) | Gezinnen schuiven aan met hun gsm | Iedereen kan zomaar komen spelen |

> ⚠️ **Wil je de wachtrij?** Die stel je in bij onderdeel 8. Laat `queueUsed` tot dan op `false`, anders start de server niet goed.

### 5.1 Zo verander je een instelling

Je verandert een instelling door één woord in een bestand aan te passen. Gebruik daarvoor een code-editor zoals [Visual Studio Code](https://code.visualstudio.com) (gratis). Gebruik geen Word.

1. Open in de projectmap de map `server` en dan het bestand `index.js`.
2. Zoek `serverSettings`:

   | Mac | Windows |
   |---|---|
   | Druk op **Cmd+F** | Druk op **Ctrl+F** |

   Je ziet dit:
   ```js
   const serverSettings = {
     espUsed: false,  // physical buttons
     queueUsed: true, // queue system
   };
   ```
3. Verander alleen het woord `true` of `false`. Laat de komma's en haakjes staan.
4. Bewaar het bestand:

   | Mac | Windows |
   |---|---|
   | Druk op **Cmd+S** | Druk op **Ctrl+S** |

5. Draait het spel al, **herstart het dan:** klik in de [terminal](#12-zo-gebruik-je-de-terminal), druk op **Ctrl+C**, typ `npm start` en druk op **Enter**.
6. Vernieuw de pagina op het grote scherm en de iPads.

---

### 5.2 `espUsed`: echte knoppen

| | `true` | `false` |
|---|---|---|
| **Meedoen en starten** | Met de knop op de booth | Door op de iPad te tikken |
| **Ledstrips** | Lichten op | Blijven uit |
| **Materiaal nodig** | ESP32, knop en strip per booth | Alleen de iPads |

**Kies `false`** als de elektronica stuk is of nog niet gebouwd. Je kunt het spel dan nog volledig spelen.

---

### 5.3 `queueUsed`: de wachtrij

**Met `true`**

1. Een gezin neemt met de gsm een nummer op de website.
2. Als het hun beurt is, toont de gsm een **toverwoord**.
3. Ze typen dat woord op de iPad om te beginnen.
4. Begint er niemand binnen **3 minuten**, dan wordt het nummer overgeslagen.

**Met `false`**

- Geen nummers en geen toverwoord: wie bij de booths staat, kan spelen.

| | `true` | `false` |
|---|---|---|
| **Internet op de server** | Nodig | Niet nodig |
| **Sleutelbestand van Firebase** | Nodig ([onderdeel 8](#8-de-wachtrij-instellen)) | Niet nodig |

> ⚠️ **Belangrijk:** met `false` kan de website geen nummers uitdelen. Toon bezoekers dan geen link of QR-code naar de wachtrij.

> ⚠️ **Belangrijk:** geen internet op de locatie? Zet `queueUsed` op `false`.

<br>
<br>
<br>

---

# Deel E: Booths (alleen als `espUsed = true`)

**Gebruik je de knoppen op de iPad (`espUsed = false`)? Sla onderdeel 6 en 7 over.**

## 6. Een booth bouwen

In dit onderdeel sluit je de elektronica in een booth aan. Het lijkt een beetje op bouwen met LEGO: volg de tekening, draad per draad. Heb je nog nooit gesoldeerd, vraag dan de eerste keer hulp aan iemand die het wel kan.

Bouw **eerst één booth, test die, en bouw dan de andere drie**.

![Bedrading van één booth: de 5V-adapter en DC-aansluiting voeden een 5V-rail en een GND-rail; ESP32, knop, ledstrip en condensator zijn daarop aangesloten](docs/wiring.png)

### Regels voor je begint

> ⚠️ **Trek de adapter uit** terwijl je bouwt of iets aanpast.

> ⚠️ **Alleen 5 V.** Een adapter van 9 V of 12 V kan het bord en de strip kapotmaken.

> ⚠️ **Voed de ledstrip nooit via de ESP32.** De strip haalt zijn 5 V rechtstreeks van de 5V-rail.

**Eerst enkele woorden**

| Woord | Wat het betekent |
|---|---|
| **5 V** | De "plus" van de stroom |
| **GND** (massa) | De "min" van de stroom |
| **Rail** | Eén gedeeld punt waar veel draden van dezelfde soort samenkomen |
| **GPIO 4**, **GPIO 6** | Genummerde pinnen op de ESP32. Het nummer staat naast de pin gedrukt |
| **Kroonsteentje** | Een blokje waarin je draden aan elkaar schroeft |

**Draden verbinden:** soldeer waar je kunt. Waar dat niet gaat, of waar je het later wilt losmaken, gebruik je een kroonsteentje. Geen jumperdraadjes.

| Draad | Dikte | Aangeraden kleur |
|---|---|---|
| 5 V | 0,75 mm² | Rood |
| GND | 0,75 mm² | Zwart |
| Ledsignaal | 0,14–0,35 mm² | Groen |
| Knopsignaal | 0,14–0,35 mm² | Geel |

---

### 6.1 Stroom

1. Schroef een **rode** draad in de **+**-klem van de DC-aansluiting.
2. Schroef een **zwarte** draad in de **−**-klem.
3. Breng de rode draad naar de **5V-rail** (kroonsteentje of gesoldeerde draad).
4. Breng de zwarte draad naar de **GND-rail**.

---

### 6.2 ESP32

1. Soldeer de ESP32 op het soldeerbare breadboard.
2. Verbind de pin **5V** met de 5V-rail.
3. Verbind een pin **GND** met de GND-rail.

---

### 6.3 Knop

Je gebruikt alleen het kleine schakelaartje (microswitch) onder de knop. Het heeft drie contacten.

| Contact | Verbinden met |
|---|---|
| **NO** | **GPIO 6** |
| **COM** | GND-rail |
| **NC** | Niets |

---

### 6.4 Ledstrip

1. Zoek het **begin** van de strip: het uiteinde met **DIN**. De pijltjes op de strip wijzen daarvan weg.
2. Verbind **5V** van de strip met de 5V-rail.
3. Verbind **GND** van de strip met de GND-rail.
4. Verbind **GPIO 4** via de **weerstand van 330 Ω** met **DIN**. Zet de weerstand dicht bij de strip.

> ⚠️ **Belangrijk:** kijk naar wat er op de strip gedrukt staat (`5V`, `GND`, `DIN`) en vertrouw niet op de draadkleuren van de stekker.

---

### 6.5 Condensator (1000 µF)

| Pootje | Verbinden met |
|---|---|
| **Lang pootje (+)** | 5V-rail |
| **Kort pootje (−)**, de kant met de streep | GND-rail |

> ⚠️ **Belangrijk:** zit de condensator verkeerd om, dan kan hij ontploffen.

---

### 6.6 Controleer voor je de stekker insteekt

| ✓ | Controle |
|---|---|
| ☐ | Op de adapter staat **5 V** |
| ☐ | Geen losse draadjes, en rood raakt zwart nergens |
| ☐ | Alle GND-draden komen samen op de GND-rail: adapter, ESP32, strip, knop, condensator |
| ☐ | De knop zit op **GPIO 6**, het ledsignaal op **GPIO 4** |
| ☐ | Het lange pootje van de condensator zit op 5 V |
| ☐ | Het signaal gaat in **DIN**, niet in het andere uiteinde van de strip |
| ☐ | Als je zachtjes aan elke draad trekt, komt er niets los |

**Klaar als:** alles aangevinkt is. Programmeer daarna het bord in onderdeel 7.

<br>
<br>
<br>

---

## 7. De ESP32's programmeren

Alleen nodig als `espUsed` op `true` staat ([onderdeel 5](#5-instellingen-van-de-server)).

Een nieuwe ESP32 is leeg. In dit onderdeel zet je ons programma erop, met een gratis app: de **Arduino IDE**. Het programma erop zetten heet **uploaden**.

**Je hebt nodig:** een laptop met internet, één USB-C-**datakabel** en de 4 ESP32-S3-borden.

> ⚠️ **Belangrijk:** doe het installeren (stap 1 tot 3) thuis of op school, waar je internet hebt.

| | Stap | Hoe vaak |
|---|---|---|
| ☐ | [1. Installeer de Arduino IDE](#71-installeer-de-arduino-ide) | Eén keer |
| ☐ | [2. Installeer de ESP32-borden](#72-installeer-de-esp32-borden) | Eén keer |
| ☐ | [3. Installeer de bibliotheken](#73-installeer-de-bibliotheken) | Eén keer |
| ☐ | [4. Maak het secrets-bestand](#74-maak-het-secrets-bestand) | Eén keer |
| ☐ | [5. Open de code en stel het serveradres in](#75-open-de-code-en-stel-het-serveradres-in) | Eén keer |
| ☐ | [6. Kies het bord en de poort](#76-kies-het-bord-en-de-poort) | Elk bord |
| ☐ | [7. Stel het boothnummer in en upload](#77-stel-het-boothnummer-in-en-upload) | Elk bord |
| ☐ | [8. Controleer de Serial Monitor](#78-controleer-de-serial-monitor) | Elk bord |

---

### 7.1 Installeer de Arduino IDE

1. Ga naar [arduino.cc/en/software](https://www.arduino.cc/en/software).
2. Download **Arduino IDE 2** voor jouw computer en installeer het.

---

### 7.2 Installeer de ESP32-borden

1. Open de instellingen:

   | Mac | Windows |
   |---|---|
   | **Arduino IDE → Settings** | **File → Preferences** |

2. Plak dit bij **Additional boards manager URLs**:
   ```
   https://espressif.github.io/arduino-esp32/package_esp32_index.json
   ```
3. Klik op **OK**.
4. Klik op het icoon **Boards Manager** (het tweede in de balk links).
5. Zoek naar `esp32`.
6. Installeer **esp32 by Espressif Systems**. Wij gebruikten versie **3.3.7**.

> ⚠️ **Belangrijk:** niet "Arduino ESP32 Boards". Dat is een ander pakket.

![Boards Manager met esp32 by Espressif Systems geïnstalleerd](docs/arduino-boards.png)

---

### 7.3 Installeer de bibliotheken

Klik op het icoon **Library Manager** (het derde in de balk links) en installeer deze twee.

#### WebSockets by Markus Sattler (versie 2.7.2)

Verbindt het bord met de server.

![Library Manager met WebSockets by Markus Sattler](docs/arduino-websockets.png)

#### Adafruit NeoPixel by Adafruit (versie 1.15.5)

Stuurt de ledstrip aan.

![Library Manager met Adafruit NeoPixel](docs/arduino-neopixel.png)

> ⚠️ **Belangrijk:** kies exact deze namen en makers. Er zijn bibliotheken die erop lijken.

---

### 7.4 Maak het secrets-bestand

Dit bestand vertelt het bord met welke wifi het moet verbinden.

1. Open de map `esp32/websocket/` op je computer.
2. Maak een kopie van `secrets.example.h`.
3. Hernoem de kopie naar **`secrets.h`**: haal het stukje `.example` weg. Zorg eerst dat je computer de volledige bestandsnamen toont:

   | Mac | Windows |
   |---|---|
   | 1. Klik bovenaan op **Finder** → **Instellingen → Geavanceerd** | 1. Klik in de Verkenner op **Weergave → Weergeven** |
   | 2. Vink **Toon alle bestandsnaamextensies** aan | 2. Vink **Bestandsnaamextensies** aan |

4. Open `secrets.h` en vervang de twee voorbeeldwaarden. Laat de aanhalingstekens staan:
   ```cpp
   #define WIFI_SSID "BoektopiaTeam16-2.4Ghz"
   #define WIFI_PASS "het-wifi-wachtwoord"
   ```

![secrets.h voor je de twee waarden invult](docs/arduino-secrets.png)

> ⚠️ **Belangrijk:** gebruik het **2,4 GHz**-netwerk. De ESP32 ziet het 5 GHz-netwerk niet. De naam moet exact kloppen, ook de hoofdletters.

> ⚠️ **Belangrijk:** in `secrets.h` staat een wachtwoord. Het komt nooit op GitHub, dus elke nieuwe laptop heeft zijn eigen kopie nodig.

---

### 7.5 Open de code en stel het serveradres in

1. Klik in de Arduino IDE op **File → Open**.
2. Kies `esp32/websocket/websocket.ino`. Er opent ook een tabblad voor `secrets.h`.
3. Zoek `SERVER_IP` (rond regel 11).
4. Vul **het IP-adres van jouw laptop** in, dat je in de lijst **Clients** van de router gevonden hebt ([zo doe je dat](#zoek-het-ip-adres-van-je-laptop)).

![De regel SERVER_IP in de code](docs/arduino-server-ip.png)

> ⚠️ **Belangrijk:** het adres op de foto is een voorbeeld. Klopt het niet met jouw serverlaptop, dan krijgt het bord wel wifi maar maakt het nooit verbinding.

---

### 7.6 Kies het bord en de poort

> ⚠️ **Belangrijk:** zit het bord al in een booth? **Trek de 5V-adapter uit voor je de USB-kabel aansluit.**

1. Sluit het bord aan op je laptop. Gebruik de USB-C-poort op het bord met **UART** (of **COM**).
2. Klik bovenaan op **Select Board → Select other board and port**.
3. Zoek `esp32s3 dev` en kies **ESP32S3 Dev Module**.

![ESP32S3 Dev Module kiezen](docs/arduino-select-board.png)

4. Kies rechts de **poort**. Het is die die verschijnt als je het bord aansluit:

   | Mac | Windows |
   |---|---|
   | Begint met `/dev/cu.usb` | Is een `COM`-nummer, zoals `COM3` |

5. Klik op **OK**.

> ⚠️ **Belangrijk:** verschijnt er geen nieuwe poort? Dan kan je kabel waarschijnlijk alleen opladen. Probeer een andere kabel.

---

### 7.7 Stel het boothnummer in en upload

1. Verander `BOOTH` (rond regel 8) in de booth waar dit bord bij hoort: `1`, `2`, `3` of `4`.

![De regel BOOTH in de code](docs/arduino-booth.png)

2. Klik op **Upload** (de knop met →, linksboven).

![De knoppen Verify en Upload](docs/arduino-upload.png)

3. Wacht op **Done uploading**. Blijft hij hangen op *Connecting...*? Houd **BOOT** op het bord ingedrukt tot hij verdergaat.
4. **Plak een etiket met het boothnummer op het bord.**

> ⚠️ **Belangrijk:** twee borden met hetzelfde nummer werken niet goed.

---

### 7.8 Controleer de Serial Monitor

De Serial Monitor is een venstertje waarin het bord vertelt wat het aan het doen is.

1. Start de server (`npm start` in de map `server`) met `espUsed` op `true`.
2. Klik in de Arduino IDE op het icoon **Serial Monitor** (vergrootglas, rechtsboven).
3. Zet de snelheid op **115200 baud**.
4. Druk op **RST** op het bord.

| Je ziet | Betekenis | Wat je doet |
|---|---|---|
| Een lijst met netwerken | De netwerken die het bord ziet | Het onze moet erbij staan |
| `rejected, reason: 201` | Netwerk niet gevonden | Controleer `WIFI_SSID` en gebruik 2,4 GHz |
| `rejected, reason: 15` of `204` | Verkeerd wachtwoord | Controleer `WIFI_PASS` |
| `Wi-Fi ok, my IP: ...` | De wifi werkt | Ga verder |
| `disconnected, retrying...` | De server is niet bereikbaar | **Controleer eerst of `espUsed` op `true` staat** (zie hieronder), daarna of de server draait en `SERVER_IP` klopt |
| `connected to server` | Alles werkt | Druk op de knop |
| `button pressed` | De knop werkt | Doe het volgende bord |

> ⚠️ **Blijft er `disconnected, retrying...` staan?** Vaak is het gewoon de instelling van de server. In `server/index.js` moet `espUsed` op `true` staan:
> ```js
> espUsed: true,
> ```
> Met `false` luistert de server helemaal niet naar de borden. Bewaar en **herstart de server** (Ctrl+C, dan `npm start`).

**Klaar als:** alle 4 de borden `connected to server` tonen. Herhaal stap 6 tot 8 voor elk bord.

<br>
<br>
<br>

---

# Deel F: Wachtrij (alleen als `queueUsed = true`)

**Gebruik je de wachtrij niet (`queueUsed = false`)? Sla onderdeel 8 over.**

## 8. De wachtrij instellen

Met de wachtrij nemen gezinnen een nummer op hun gsm in plaats van in de rij te staan. De nummers worden bijgehouden in **Firebase**, een gratis online dienst van Google.

**Gebruik je het project van het team? Dan heb je alleen stap 8.7 tot 8.10 nodig.** Dat is veel minder werk.

> ⚠️ **Belangrijk:** de serverlaptop heeft **internet** nodig ([repeaterstand](#44-zet-de-repeaterstand-aan) of een kabel).

> ⚠️ **Belangrijk:** laat maar **één server** tegelijk draaien. Twee servers zouden allebei nummers uitdelen.

### Welk project gebruik je?

| Situatie | Wat je doet |
|---|---|
| Je gebruikt het project van het team (`boektopiateam16`) | Ga naar [8.7](#87-voeg-het-sleutelbestand-toe) |
| Je maakt een **nieuw** Firebase-project | Volg alles vanaf [8.1](#81-maak-het-project) |

### 8.1 Maak het project

1. Ga naar [console.firebase.google.com](https://console.firebase.google.com) en log in met een Google-account.
2. Klik op **Create a project** en geef het een naam.
3. Zet **Google Analytics** uit.
4. Blijf op het gratis **Spark**-plan. Je hebt geen kredietkaart nodig.

### 8.2 Maak de databank

1. Ga naar **Databases and storage → Firestore → Create database**.
2. Edition: **Standard**. Database ID: **`(default)`**.
3. Location: **`eur3 (Europe)`**.
4. Kies **production mode** en klik op **Create**.

> ⚠️ **Belangrijk:** kies **Firestore**, niet *Realtime Database*. De locatie kun je later niet meer veranderen.

### 8.3 Voeg het wachtrijdocument toe

In het tabblad **Data**:

1. Klik op **Start collection** en noem ze `queue`.
2. Typ als document-ID zelf `status`. Gebruik geen Auto-ID.
3. Voeg deze velden toe en bewaar:

| Field | Type | Value | Betekenis |
|---|---|---|---|
| `nowServing` | int64 | `1` | Wie aan de beurt is |
| `lastNumber` | int64 | `0` | Het laatst uitgedeelde nummer |
| `roundsEnded` | int64 | `0` | Hoeveel rondes er gespeeld zijn |

De server voegt de andere velden (zoals het toverwoord) zelf toe.

![Tabblad Data in Firestore: de verzameling queue met het document status en zijn velden](docs/firebase-database.png)

### 8.4 Zet anoniem inloggen aan

Zo krijgt elke gsm een verborgen nummer, en moet niemand inloggen.

1. Ga naar **Security → Authentication → Get started → Sign-in method**.
2. Kies **Anonymous**, zet het **aan** en klik op **Save**.

![Authentication, Sign-in method: Anonymous staat op Enabled](docs/firebase-anonymous.png)

### 8.5 Publiceer de regels

De regels bepalen wat gsm's mogen doen.

1. Ga naar **Firestore → Rules**.
2. Vervang alles door dit:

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

3. Klik op **Publish**.

![Tabblad Rules in Firestore met de gepubliceerde regels](docs/firebase-rules.png)

### 8.6 Verbind de website

1. Ga naar **Settings → Project settings → General** en scrol naar **Your apps**.
2. Klik op het web-icoon **`</>`**, geef een naam en klik op **Register app**. Vink Firebase Hosting niet aan.
3. Kopieer deze vier waarden naar `website/scripts/firebase.js`:
   ```js
   const firebaseConfig = {
     apiKey: "...",
     authDomain: "...",
     projectId: "...",
     appId: "...",
   };
   ```
4. Push de wijziging naar `main`, zodat de online website opnieuw gebouwd wordt. Weet je niet wat dat is, vraag dan een ontwikkelaar van het team.

> ⚠️ **Belangrijk:** gebruik de kopieerknop. Een hoofdletter `I` en een kleine `l` zien er hetzelfde uit.

![Project settings, General: de webapp onder Your apps](docs/firebase-webapp.png)

### 8.7 Voeg het sleutelbestand toe

1. **Project van het team:** vraag aan een teamlid het bestand **`firebase-key.json`**, bijvoorbeeld op een USB-stick.
   **Nieuw project:** ga naar **Settings → Project settings → Service accounts → Generate new private key** en hernoem de download naar `firebase-key.json`.
2. Zet het in de map **`server/`**.

> ⚠️ **Belangrijk:** dit bestand is geheim. Zet het nooit op GitHub en stuur het niet via een chat.

![Project settings, Service accounts: de knop Generate new private key](docs/firebase-key.png)

### 8.8 Vertel de server waar de sleutel staat

1. Open `server/.env` (maak het bestand als het nog niet bestaat).
2. Voeg deze regel toe:
   ```
   GOOGLE_APPLICATION_CREDENTIALS=./firebase-key.json
   ```

### 8.9 Zet de wachtrij aan en start

1. Zet in `server/index.js` `queueUsed: true`.
2. Typ in een [terminal](#12-zo-gebruik-je-de-terminal):
   ```bash
   cd server
   npm start
   ```

> ⚠️ **Belangrijk:** start de server altijd **vanuit de map `server`**, anders vindt hij de sleutel niet.

### 8.10 Test het

1. Open op je gsm de website van het team en ga in de wachtrij.
2. Controleer dat je gsm een nummer toont en, als je aan de beurt bent, een **toverwoord**.
3. Typ het woord op de iPad van de booth.
4. De iPad gaat verder naar het leeftijdsscherm.

**Klaar als:** de iPad het toverwoord van je gsm aanvaardt.

### 8.11 Maak de wachtrij leeg voor de beurs

Open **Firestore** in de [Firebase-console](https://console.firebase.google.com):

1. Verwijder alle documenten in `tickets` (en in `requests`, als er zijn).
2. Zet in `queue/status` `lastNumber` op `0` en `nowServing` op `1`.

### 8.12 Als het niet werkt

| Je ziet | Wat je doet |
|---|---|
| `Could not load the default credentials` of `ENOENT` | De sleutel wordt niet gevonden. Controleer de naam, de regel in `.env`, en of je vanuit `server/` gestart bent |
| `PERMISSION_DENIED` | De sleutel hoort bij een ander project of is verwijderd |
| `Cannot find package 'firebase-admin'` | Typ `npm install` in de map `server/` |
| De gsm blijft wachten op een nummer | Controleer of de server draait en internet heeft |

<br>
<br>
<br>

---

# Deel G: Spelen

**Voor iedereen, welke instellingen je ook hebt.**

## 9. Het spel starten

Doe dit **elke dag** van de beurs. De laptop moet eerst klaargemaakt zijn ([onderdeel 1](#1-de-laptop-klaarmaken)).

### 9.1 Start de server

**Eerst: zorg dat de laptop niet in slaap valt.** Slaapt hij, dan stopt het spel. Laat hem in het stopcontact zitten.

| Mac | Windows |
|---|---|
| 1. Open **Systeeminstellingen → Batterij → Opties** | 1. Open **Instellingen → Systeem → Energie en batterij** |
| 2. Zet de optie aan die automatisch slapen op netstroom voorkomt als het beeldscherm uit is | 2. Klik op de instellingen voor scherm en slaapstand |
| 3. Open **Systeeminstellingen → Toegangsscherm** | 3. Zet de opties voor het scherm **op netstroom** op **Nooit** |
| 4. Zet het uitschakelen van het beeldscherm op netstroom op **Nooit** | 4. Zet de opties voor de slaapstand **op netstroom** op **Nooit** |

**Start nu de server:**

```bash
cd server
npm start
```

Deze **ene** server draait alles. Laat de terminal de hele dag open: sluit je hem, dan stopt het spel.

| Wat | Waarop | Adres |
|---|---|---|
| Groot scherm | De serverlaptop | `https://<laptop-ip>:3000` |
| Booth | Elke iPad | `https://<laptop-ip>:3000/booth/` |

Vervang `<laptop-ip>` door de cijfers die de terminal toont, bijvoorbeeld `https://10.42.0.116:3000`. Jouw cijfers zijn waarschijnlijk anders.

De browser waarschuwt dat de verbinding niet privé is. Dat is normaal, want we hebben het certificaat zelf gemaakt.

- **Op de laptop:** klik op **Geavanceerd** en dan op **Doorgaan**.
- **Op een iPad:** tik op **Toon details** en dan op **bezoek deze website**.

**Vraagt je computer of Node verbindingen mag ontvangen?** Klik op **Sta toe** / **Toestaan**. Op Windows vink je **Privénetwerken** aan (en **Openbare netwerken** als onze wifi als openbaar staat).

<details>
<summary><strong>Kunnen de iPads de pagina niet openen? Controleer de firewall</strong></summary>

| Mac | Windows |
|---|---|
| 1. Open **Systeeminstellingen → Netwerk → Firewall** (uit? Dan ligt het daar niet aan) | 1. Open **Windows-beveiliging → Firewall- en netwerkbeveiliging → Een app via de firewall toestaan** |
| 2. Klik op **Opties** | 2. Klik op **Instellingen wijzigen** |
| 3. Zoek **node** in de lijst. Staat het er niet? Klik op **+** en voeg het toe | 3. Zoek **Node.js**. Staat het er niet? Klik op **Een andere app toestaan** en kies `C:\Program Files\nodejs\node.exe` |
| 4. Sta inkomende verbindingen toe | 4. Vink **Privé** aan (en **Openbaar** als dat nodig is) en klik op **OK** |

</details>

**Daarna, op het grote scherm**

1. Verbind het grote scherm met de laptop via de HDMI-kabel.

   | Mac | Windows |
   |---|---|
   | Open **Systeeminstellingen → Beeldschermen** en gebruik het scherm als **uitgebreid** bureaublad | Druk op **Windows-toets + P** en kies **Uitbreiden** |

2. Sleep het browservenster naar het grote scherm.
3. Scan met elke iPad de QR-code op het scherm.
4. Zijn alle iPads geteld, klik dan op **Volgende**. Het spel is klaar voor spelers.

**Klaar als:** het grote scherm het opstartscherm toont en elke iPad telt.

<details>
<summary><strong>Voor ontwikkelaars: draaien met live herladen</strong></summary>

Gebruik drie terminals:

| Terminal | Opdrachten | Adres |
|---|---|---|
| 1 | `cd server` en dan `npm start` | `https://<laptop-ip>:3000` |
| 2 | `cd booth` en dan `npm run dev -- --host` | `https://<laptop-ip>:5173/booth/` |
| 3 | `cd screen` en dan `npm run dev -- --host` | `http://<laptop-ip>:5174` |

Start eerst de server, anders geven de andere twee verbindingsfouten.

</details>

<br>
<br>
<br>

---

---

# Deel H: Podium

## 10. Het podium bouwen

Elke booth staat op een podium. Bouw de vier podia **voor** je aan sectie 6 begint, want de elektronica wordt erin bevestigd.

Het podium moet voor iedereen werken: een jong kind, een tiener, een volwassene en iemand in een rolstoel. Daarom bestaat het uit **twee delen die in elkaar schuiven** en kan het op elke hoogte tussen **750 mm en 1100 mm** worden gezet.

### 10.1 Wie gebruikt het podium

Het podium gaat van **750 mm** tot **1100 mm**. Zet de bovenplaat ongeveer op **ellebooghoogte** van de speler (0,62 x lichaamslengte, afgerond op 50 mm). De lengtes komen uit de Belgische tabellen (DINBelg).

![Vijf gebruikers naast het podium, met lichaamslengte, ooghoogte en podiumhoogte in mm](docs/podium/users-heights.png)

| Speler | Lichaamslengte | Ooghoogte | Zet het podium op |
|---|---|---|---|
| Kind, 6 jaar (kleinste 5%) | 1085 | 959 | 750 |
| Kind, 11 jaar (gemiddeld) | 1463 | 1345 | 900 |
| Volwassene in een rolstoel (gemiddeld) | 1380 (hoofd, zittend) | 1262 | 750 |
| Volwassene, kleinste 5% | 1551 | 1446 | 950 |
| Volwassene, grootste 5% | 1861 | 1743 | 1100 |

Alle maten zijn in mm. Oranje is lichaamslengte en blauw is ooghoogte in de tekening.

**Het podium gebruiken in een rolstoel**

![Vooraanzicht: het podium op 750 naast een rolstoel van 630 breed](docs/podium/user-wheelchair-check.png)

1. Laat minstens **1,5 m vrije vloer** rond het podium, zodat de rolstoel kan aanrijden en draaien.
2. Zet het podium op **750 mm** en draai de knop vast (zie 10.2).
3. De rolstoel is **630 mm** breed over de wielen en de voet van het podium is maar **459 mm**, dus de stoel rijdt naast het podium.
4. De speler bereikt de iPad en de knop met de arm. De spreuk gaat met een zwaai van de arm, of met de **tikknop** op de iPad. Niemand hoeft op te staan of een stap terug te doen.

> ⚠️ Leg geen kabels of stekkerdoos op de vloer voor het podium. Een rolstoel (en een klein kind) kan erin blijven haken. Leg ze achter het podium.

### 10.2 Hoe het podium in elkaar zit

Het podium heeft een **onderdeel** en een **bovendeel**. Het bovendeel houdt de iPad vast en schuift door een opening in het onderdeel omhoog en omlaag. Met een **knop** (een bout met draaiknop) zet je het vast op de juiste hoogte.

![Tekening van het onder- en bovendeel en hoe de knop ze vastzet](docs/podium/podium-assembly.png)

- Het **bovendeel** schuift door de **opening** in de achterkant van het onderdeel.
- De **knop** drukt de achterkant van het bovendeel tegen de achterkant van het onderdeel. Hij klemt beter als de twee stukken niet door de zijstukken worden tegengehouden.
- De kleine **zijstukjes** zorgen er alleen voor dat de achterkant van het bovendeel niet naar voren valt. Ze dragen geen gewicht.
- Laagste hoogte is **750 mm**, hoogste is **1100 mm**.

### 10.3 De onderdelen maken

Wij sneden alle onderdelen met een **lasersnijder** uit **MDF**.

1. Open de podiumtekening in Figma (bestand *BAP16 Illustration FINAL Summary*, pagina *Design Decision*).
2. Exporteer de onderdelen als **SVG**, een bestand per onderdeel.
3. Controleer in de lasersoftware dat de tekening 1:1 is (1 eenheid is 1 mm) en dat de lijnkleuren kloppen met de instellingen van je lasersnijder (snijlijn, graveerlijn).
4. Doe eerst een **proefsnede** met een klein stuk. De laserstraal brandt een dun streepje materiaal weg (de *kerf*), waardoor sleuven te los kunnen zitten. Passen de stukken niet strak, maak de sleuven dan iets smaller in de tekening.
5. Snijd alle onderdelen. Dik MDF snijden gaat traag en ruikt sterk, dus gebruik de afzuiging en vraag het aan de persoon die de machine beheert.
6. Schuur de randen. Verbrande MDF-randen zijn zwart en scherp.
7. Monteer met **houtlijm**, een onderdeel per keer, en veeg lijm weg die eruit komt. Laat een paar uur drogen.
8. Schuif het bovendeel door de opening en monteer de knop. Controleer dat het bovendeel soepel beweegt en op 750 mm en 1100 mm stevig vastzit.
9. Verf of verzegel het MDF. Kaal MDF zwelt op bij water en slijt snel waar handen komen.

**Klaar als:** het bovendeel soepel schuift, met de knop vastzit en niet wiebelt op 750 mm of op 1100 mm.

### 10.4 Andere materialen en wat ze kosten

MDF is goedkoop en snijdt netjes, maar het is niet sterk, het zwelt bij water en het breekt als het op een hoek valt. Moet het podium langer meegaan dan een beurs, kies dan een steviger materiaal.

**Wat onze podia kostten.** We maakten alle vier de podia van MDF en houtlijm:

| Onderdeel | Prijs (euro) |
|---|---|
| MDF-onderdelen | 12 |
| Houtlijm | 10 |
| **Totaal** | **22** |

De tabellen hieronder zijn voor het bouwen van de podia met andere, steviger materialen.

Dit zijn **schattingen** voor **2 platen van 18 mm, 244 x 122 cm**. Dat is ongeveer 6 m² materiaal, genoeg voor vier podia met verlies (we nemen ongeveer 1 m² onderdelen per podium; controleer dit met je tekening). Prijzen zijn inclusief btw, zonder transport en snijden.

| Materiaal | Prijs per plaat | Prijs voor 2 platen | Voordeel | Nadeel |
|---|---|---|---|---|
| [MDF, gewoon](https://www.gamma.be/nl/assortiment/mdf-plaat-244-x-122-cm-18-mm/p/B284873) (wat wij gebruikten, wat we echt betaalden) | n/a | 12 | Goedkoopst, heel glad, snijdt netjes | Zwelt bij water, bros, zwaar |
| [MDF, vochtwerend](https://www.gamma.be/nl/assortiment/mdf-plaat-244-x-122-cm-18-mm-vochtwerend/p/B284877) | 70 tot 80 | 140 tot 160 | Even netjes te snijden, kan tegen een natte vloer of een gemorst drankje | Nog steeds bros |
| [Multiplex, basis](https://www.gamma.nl/assortiment/multiplex-garantplaat-18-mm-250x122-cm/p/B447189) | 65 tot 95 | 130 tot 190 | Veel sterker aan de randen, lichter | Lagen kunnen ongelijk branden in een lasersnijder |
| [Berken multiplex](https://www.gamma.nl/assortiment/multiplex-plaat-berken-244-x-122-cm-18-mm/p/B436641) | 140 | 280 | Sterkst en mooist, houdt schroeven goed vast | Duur, dikke platen zijn traag te lasersnijden |

Ons advies:

- **Zoals nu, voor een paar beurzen:** vochtwerend MDF, geverfd. Ongeveer 150 euro voor alle vier de podia.
- **Voor jaren gebruik, of om te verhuren:** berken multiplex, ongeveer 280 euro. Kan de lasersnijder geen 18 mm multiplex aan, stuur de bestanden dan naar een CNC-freesdienst of een plaatselijke schrijnwerker en vraag een prijs per plaat.
- Controleer de prijzen in de winkel voor je koopt. Ze veranderen vaak en verschillen per winkel en per land. De prijzen hierboven komen van winkelwebsites in 2026.

Bij multiplex of hardhout kan een lasersnijder 18 mm vaak niet helemaal doorsnijden. Vraag de beheerder van de machine naar de maximale dikte voor je kiest.
