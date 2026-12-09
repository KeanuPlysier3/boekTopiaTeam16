# symbol-test

A small test for the Boektopia game: draw a symbol on your phone, and the computer guesses which one it is.
The idea comes from Magic Cat Academy, where you draw a symbol to beat the ghosts. Here you would draw a symbol to sort a falling book.

This is a test, not the final game.

## The restaurant analogy

Think of it as a small restaurant:

| Restaurant | Here | File |
|---|---|---|
| The **customer** writes down an order | You draw a symbol on your phone | `public/draw.html` |
| The **waiter** reads the order right at the table | The recognizer guesses the symbol, on the phone itself | `public/recognizer.js` |
| The **kitchen pass** where orders come in | The server receives the result and passes it on | `server.js` |
| The **order screen** in the kitchen that everyone can see | The laptop page with the QR code and the last 10 results | `public/index.html` |

The waiter (recognizer) works at the table, so the kitchen (server) only gets the finished order: the symbol, the scores and the drawn points.

## Run it

1. Put your laptop and your phone on **the same Wi-Fi**.
2. In this folder, run once:
   ```bash
   npm install
   ```
3. Start it:
   ```bash
   npm start
   ```
   `server.js` looks up your laptop's address on the Wi-Fi, prints two links in the terminal, and opens the laptop page in your browser.
4. The laptop page (`public/index.html`) shows a big QR code. The QR code holds `http://<your-laptop-ip>:3000/draw`, not `localhost`, because your phone can't reach "localhost" on your laptop.
5. Scan the QR code with your phone's camera. The drawing page opens (`public/draw.html`).
6. Draw one of the five symbols with your finger: `|` `—` `^` `v` `ϟ`.
7. Lift your finger. `public/recognizer.js` guesses the symbol on the phone, and the phone shows the result in big letters.
8. The phone sends the result to `server.js`, which passes it on to the laptop page. There it appears at the top of the list, with a small picture of what you drew.

After `npm install` nothing needs the internet: the pages, Socket.io and the QR code all come from your laptop.

**Doesn't open on the phone?** Check that both are on the same Wi-Fi, and that your Mac's firewall allows Node (System Settings → Network → Firewall).

## The two recognizers

`public/recognizer.js` holds two methods, so you can compare them. The laptop page shows both scores for every drawing.

### 1. Direction codes

1. Walk along the stroke in small steps.
2. For each step, write down the direction: **U**p, **D**own, **L**eft or **R**ight.
3. Collapse repeats: `DDDDRRRDDD` becomes `DRD`.
4. Throw away tiny wobbles (fewer than 3 steps in a row).
5. Compare the code with the templates. `DRD` is the lightning, `UD` is the caret `^`.

The score drops when the codes differ, and also when a lot of the stroke was wobbles (that's how a scribble gets a low score).

### 2. $1 Unistroke Recognizer

From Wobbrock, Wilson & Li (2007):

1. Spread 64 points evenly over the stroke.
2. Scale it to a fixed size and move its centre to the middle.
3. Lay it over every template and measure how far apart the points are on average. The closest template wins.

Two changes from the original paper:
- **No rotation.** The original turns every drawing upright first. We skip that, otherwise `|` and `—`, and `^` and `v`, would look the same.
- **One scale factor for width and height.** The original stretches every drawing to a square, which would blow up the small wobble in a straight line into a zigzag.

The big result on the phone follows the $1 method. The direction method is shown small underneath.

## Tune the threshold

At the top of `public/recognizer.js`:

```js
const THRESHOLD = 0.8;
```

Every match scores between 0 and 1. Below the threshold it counts as "Niet herkend" (not recognised).

- **Too many scribbles get recognised as a symbol?** Raise it, for example to `0.85`.
- **Good drawings come back as "not recognised"?** Lower it, for example to `0.75`.

Look at the scores on the laptop page while you test: they show how close you are to the line.

## Add a new symbol

Say you want a circle `o`. All of this happens in `public/recognizer.js`.

1. Add it to `SYMBOLS`, with the character to show:
   ```js
   circle: 'o',
   ```
2. **$1:** add the shape to `DOLLAR_TEMPLATES` as a few points on a 0-100 grid (y goes down):
   ```js
   { name: 'circle', points: [{ x: 50, y: 0 }, { x: 0, y: 50 }, { x: 50, y: 100 }, { x: 100, y: 50 }, { x: 50, y: 0 }] },
   ```
   The reversed direction is added for you.
3. **Direction codes:** add the codes it could make to `DIRECTION_TEMPLATES`:
   ```js
   { name: 'circle', codes: ['LDRU', 'RDLU'] },
   ```
4. Add a hint to the top of `public/draw.html`: `<li>o</li>`.
5. Refresh both pages and test it a few times.

Pick symbols that look different from the ones you already have, otherwise the recognizers mix them up.
