# How the recognizer works

This explains `public/recognizer.js` step by step: where the idea comes from, what every function does, and why.
The main part is the **$1 Unistroke Recognizer**. The direction-code method is explained more briefly at the end.

---

## 1. Where it comes from

The $1 recognizer comes from a scientific paper:

> Jacob O. Wobbrock, Andrew D. Wilson & Yang Li (2007).
> *Gestures without Libraries, Toolkits or Training: A $1 Recognizer for User Interface Prototypes.*
> Presented at UIST 2007, a conference about user interfaces.

The authors wanted a gesture recognizer that **anyone could build in an afternoon**:

- no libraries, no machine learning, no training data;
- about 100 lines of code, using only basic maths (adding, multiplying, Pythagoras);
- one example drawing per symbol is enough to start.

That's where the name comes from: **$1** means "it costs almost nothing". In the paper it got around 97% of gestures right with one template per symbol, and 99% with three or more.

$1 is a **recipe, not a package**. The paper describes the steps in pseudocode, and you write them yourself. That's what `recognizer.js` does. Because `$1` isn't a valid name in JavaScript, our functions say `dollar` instead.

"Unistroke" means **one stroke**: from finger down to finger up. A symbol that needs two strokes (like `+` or `x`) is not something $1 can do.

---

## 2. The big idea in one picture

The recognizer doesn't "understand" a `^`. It only does this:

```
  your drawing            every template
       │                        │
       ▼                        ▼
  ┌──────────┐            ┌──────────┐
  │ normalise│            │ normalise│      make both the same:
  └──────────┘            └──────────┘      same number of points, same size, same place
       │                        │
       └─────────┬──────────────┘
                 ▼
     lay them on top of each other
     and measure how far apart they are
                 │
                 ▼
     the closest template wins
```

It's like holding two drawings on top of each other against a window. First you slide them until they line up and make them the same size. Then you look at how well the lines match.

---

## 3. The four steps from the paper

The paper prepares every drawing in four steps. We use three of them.

| Step in the paper | Why | In our code |
|---|---|---|
| 1. Resample | fast and slow drawing look the same | `resample` |
| 2. Rotate | a tilted drawing still matches | **skipped on purpose** (see 3.2) |
| 3. Scale | small and big drawing look the same | `scale` |
| 4. Translate | drawing anywhere on the screen looks the same | `centre` |

All three run together in one line:

```js
const normalise = (points) => centre(scale(resample(points, N)));
```

Read it from the inside out: first `resample`, then `scale`, then `centre`.

---

### 3.1 Step 1: resample (same number of points)

**The problem.** The phone records a point every few milliseconds. So the number of points depends on your **speed**, not on the shape:

```
drawn slowly:  ••••••••••••••••••••••••   many points, close together
drawn quickly: •      •       •       •   few points, far apart
```

Both are the same line. But later we compare point 1 with point 1, point 2 with point 2… That only works if both drawings have **the same number of points**, spread **evenly**.

**The fix.** Walk along the stroke like a ruler, and put a new point every `step` pixels:

```
before:  •─────•──•───────────•────•     (uneven)
after:   •───•───•───•───•───•───•       (N points, equal distances)
```

```js
const N = 64;

const resample = (points, n) => {
  const step = pathLength(points) / (n - 1);   // the gap between two new points
  const pts = points.map(p => ({ x: p.x, y: p.y }));   // a copy: we insert points into it
  const out = [pts[0]];                        // the result starts with the first point
  let walked = 0;                              // distance since the last new point
  for (let i = 1; i < pts.length; i++) {
    const d = distance(pts[i - 1], pts[i]);    // length of this piece
    if (walked + d >= step && d > 0) {
      const t = (step - walked) / d;           // how far into this piece the new point goes (0 to 1)
      const q = { x: pts[i - 1].x + t * (pts[i].x - pts[i - 1].x), y: pts[i - 1].y + t * (pts[i].y - pts[i - 1].y) };
      out.push(q);                             // q is a new, evenly spaced point
      pts.splice(i, 0, q);                     // measure on from q in the next round
      walked = 0;
    } else {
      walked += d;                             // not far enough yet: keep walking
    }
  }
  while (out.length < n) out.push(pts[pts.length - 1]);   // rounding can leave us one short
  return out.slice(0, n);
};
```

**Why `n - 1`?** The fence-post rule: `n` points have `n - 1` gaps between them.

```
n = 5 points:  •────•────•────•────•
                 1    2    3    4      ← 4 gaps
```

**What `t` and `q` do.** Say `step` is 100, we've walked 70 since the last point, and the next piece is 60 long. We need 30 more, so the new point goes 30/60 = **halfway** into this piece (`t = 0.5`):

```
last new point                            
      •────── walked 70 ──────•────────────────•
                                ←── 30 ──→ q
                              piece start     piece end
```

`q` is put into the copy with `splice`. The next round then measures from `q`, so a long piece can get several new points, each exactly `step` apart.

---

### 3.2 Step 2: rotate (we skip this)

**What the paper does.** It turns every drawing so that the line from its centre to its first point always points the same way. Then a slightly tilted symbol still matches. It even searches a little around that angle (±45°) for the best fit.

**Why we skip it.** Rotation makes these the same shape:

```
|  turned 90°  →  —
^  turned 180° →  v
```

For our game they must be **different** symbols. So rotation is turned off: the angle you draw at counts.

The downside: a `^` drawn very tilted scores lower. That's fine, because players draw these symbols upright.

---

### 3.3 Step 3: scale (same size)

**The problem.** A small `^` in a corner and a huge `^` across the screen have the same shape, but every point is in a very different place.

**The fix.** Make every drawing the same size: its longest side becomes `SIZE` (250).

```
small:  /\            big:      /\
                               /  \           →  both 250 wide
                              /    \
```

```js
const SIZE = 250;

const scale = (points) => {
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  const biggest = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1;
  return points.map(p => ({ x: (p.x * SIZE) / biggest, y: (p.y * SIZE) / biggest }));
};
```

- `Math.max(...xs) - Math.min(...xs)` is the **width**; the same with `ys` gives the **height**.
- `biggest` is the larger of the two. `|| 1` prevents dividing by 0 when you only tapped.
- Every `x` **and** every `y` is multiplied by the same factor `SIZE / biggest`.

**Our change: one factor for width and height.** The paper stretches width and height **separately** to fill a square. For most shapes that's fine, but a straight line has almost no width:

```
your |, drawn with a tiny wobble:      stretched to a square (paper):
          │                              ╲  ╱╲  ╱
          │  (2 px wide)        →         ╲╱  ╲╱      the wobble becomes a zigzag
          │
```

So we scale both sides by the **same** factor. The line stays a line.

---

### 3.4 Step 4: centre (same place)

**The problem.** A perfect `^` at the top of the screen and the template in the middle are far apart, even though the shapes match.

**The fix.** Move every drawing so its **centre** sits at (0, 0).

```js
const centre = (points) => {
  const cx = points.reduce((sum, p) => sum + p.x, 0) / points.length;   // average x
  const cy = points.reduce((sum, p) => sum + p.y, 0) / points.length;   // average y
  return points.map(p => ({ x: p.x - cx, y: p.y - cy }));               // shift everything by that
};
```

The centre is the **average** of all points (the paper calls it the *centroid*). Subtracting it from every point moves the whole drawing so that average becomes (0, 0).

```
before:                          after:
┌─────────────────┐              ┌─────────────────┐
│  /\             │              │                 │
│                 │      →       │       /\        │
│                 │              │     (0,0)       │
└─────────────────┘              └─────────────────┘
```

---

## 4. The templates

A template is the "perfect" version of a symbol. We only write down its **corners** on a 0–100 grid (y goes down, like the screen):

```js
const DOLLAR_TEMPLATES = withReversed([
  { name: 'line', points: [{ x: 50, y: 0 }, { x: 50, y: 100 }] },
  { name: 'dash', points: [{ x: 0, y: 50 }, { x: 100, y: 50 }] },
  { name: 'caret', points: [{ x: 0, y: 100 }, { x: 50, y: 0 }, { x: 100, y: 100 }] },
  { name: 'v', points: [{ x: 0, y: 0 }, { x: 50, y: 100 }, { x: 100, y: 0 }] },
  { name: 'lightning', points: [{ x: 70, y: 0 }, { x: 30, y: 50 }, { x: 70, y: 50 }, { x: 30, y: 100 }] },
]).map(t => ({ name: t.name, points: normalise(t.points) }));
```

The caret, on the grid:

```
(0,0) ────────────────── (100,0)
  │          • (50,0)       │
  │         ╱ ╲             │
  │        ╱   ╲            │
  │       ╱     ╲           │
  • (0,100)      • (100,100)
```

Two things happen to every template, **once**, when the file loads:

1. **`withReversed`** adds a reversed copy. Point order matters in $1, and people draw a `|` top-down *or* bottom-up. With both directions, either way matches.
   ```js
   const withReversed = (templates) => templates.flatMap(t => [t, { ...t, points: [...t.points].reverse() }]);
   ```
2. **`normalise`** runs on the template too. `resample` turns the 3 corners of the caret into 64 evenly spaced points along its lines:
   ```
   3 corners             →    64 points
       •                          ••••
      ╱ ╲                       ••    ••
     ╱   ╲                    ••        ••
    •     •                  •            •
   ```

Now every template and every drawing has exactly 64 points, the same size, centred on (0, 0).

---

## 5. Comparing: the path distance

This is the heart of $1. Lay your normalised drawing on each normalised template, and measure point by point:

```
your point 0 ↔ template point 0
your point 1 ↔ template point 1
...
your point 63 ↔ template point 63
```

```
template ^:   •  •  •  •
                       ╲          ┊ ┊ ┊   distances between partner points
your ^:       •  •  •   •
```

```js
const recognizeDollar = (points) => {
  const candidate = normalise(points);
  let best = { name: null, distance: Infinity };

  DOLLAR_TEMPLATES.forEach(template => {
    const d = candidate.reduce((sum, p, i) => sum + distance(p, template.points[i]), 0) / N; // average distance per point
    if (d < best.distance) best = { name: template.name, distance: d };
  });

  const score = Math.max(0, 1 - best.distance / HALF_DIAGONAL);
  return { name: score >= THRESHOLD ? best.name : null, score };
};
```

**Step by step:**

1. **`distance(p, template.points[i])`** is the straight line between partner points, using Pythagoras:
   ```js
   const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);   // √(dx² + dy²)
   ```
   ```
           b
          ╱│
   line  ╱ │ dy
        ╱  │
       a───┘
         dx
   ```
2. **`reduce`** adds up all 64 distances. `sum` is the running total, `p` the current point, `i` its position.
3. **`/ N`** turns the total into the **average distance per point**: `d`.
4. **The smallest `d` wins.** `best` starts at `Infinity`; every template that lies closer becomes the new best.

Example, for a neat `^`:

| Template | average distance `d` |
|---|---|
| `|` | 70 |
| `—` | 65 |
| **`^`** | **8** ← winner |
| `v` | 90 |
| `ϟ` | 55 |

---

## 6. From distance to score

The winner is known, but **how good** is the match? A distance of "8" on its own says nothing. So it's turned into a score from 0 to 1, the same way as in the paper:

```js
const HALF_DIAGONAL = 0.5 * Math.sqrt(2 * SIZE * SIZE);   // ≈ 177
const score = Math.max(0, 1 - best.distance / HALF_DIAGONAL);
```

**What `HALF_DIAGONAL` is.** Every drawing fits in a 250 × 250 square, centred on (0, 0). From the centre to a corner is half the diagonal: √(250² + 250²) / 2 ≈ **177**. That's about the furthest two partner points can sensibly be apart.

```
┌───────────┐
│         ╱ │
│   177 ╱   │
│     ╱     │
│   •       │  ← (0, 0)
│           │
└───────────┘
```

**Why `1 -`.** Distance and score run the opposite way:

| | 0 means | 1 means |
|---|---|---|
| distance | perfect | – |
| score | no match | perfect |

`1 - distance / 177` flips it:

| average distance `d` | `d / 177` | score |
|---|---|---|
| 0 | 0 | **1.0** perfect |
| 18 | 0.1 | **0.9** |
| 88 | 0.5 | **0.5** |
| 177 or more | 1+ | **0** (`Math.max(0, …)` stops it going negative) |

**The threshold.** Even the best template can be a bad match, for example with a scribble. So below `THRESHOLD` (0.8) the result is `null`, which the phone shows as "Niet herkend":

```js
const THRESHOLD = 0.8;
return { name: score >= THRESHOLD ? best.name : null, score };
```

---

## 7. What $1 can and can't do

**Good at:**
- single-stroke symbols with a clear shape;
- any speed, size or place on the screen;
- adding a new symbol: just write down its corners.

**Not good at (from the paper, and from testing):**
- **More than one stroke.** `+` or `x` need two strokes.
- **Very thin shapes.** That's why we scale with one factor.
- **Shapes that only differ in rotation**, if rotation is on. We turned it off, so `|`/`—` and `^`/`v` work, but tilted drawings score a bit lower.
- **Drawing a symbol the "wrong" way round.** Point order matters. `withReversed` covers drawing it backwards, but not every possible order. A `ϟ` started from the middle won't match.

---

## 8. The other method: direction codes (short)

This one isn't from a paper; it's a simple idea to compare with.

1. **Resample** to 32 points (same `resample` as above), giving 31 small steps.
2. **Give each step a letter:** U, D, L or R, whichever way it moves most.
   ```js
   steps.push(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
   ```
3. **Group repeats:** `D D D D D D D D D R D R R R R R R R D…` becomes `D9 R1 D1 R7 D13`.
4. **Drop wobbles** (runs shorter than 3): `D9 R7 D13`.
5. **Keep the letters:** `DRD`.
6. **Compare with the templates** using the edit distance: how many letters must change to turn `DRD` into `UD`? Fewer changes means more alike.
7. **Coverage:** how much of the stroke survived step 4? A scribble loses almost everything, so its score drops:
   ```js
   const score = (1 - editDistance(code, c) / Math.max(code.length, c.length, 1)) * Math.min(1, coverage / 0.6);
   ```

**$1 vs direction codes:**

| | $1 | Direction codes |
|---|---|---|
| Looks at | the **shape** (where the points are) | the **order of directions** |
| Diagonals (`^`, `v`) | fine | wobble between two letters |
| Scribbles | usually low score | needs `coverage` to catch them |
| Where from | Wobbrock et al., 2007 | our own simple idea |

The phone's big result follows $1. The laptop shows both, so you can compare them while testing.
