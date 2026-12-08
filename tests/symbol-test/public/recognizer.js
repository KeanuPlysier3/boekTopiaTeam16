//GLOBALS
const THRESHOLD = 0.8;
const N = 64;
const SIZE = 250;
const HALF_DIAGONAL = 0.5 * Math.sqrt(2 * SIZE * SIZE);

//DIFFERENT SYMBOLS
const SYMBOLS = {
  line: '|',
  dash: '—',
  caret: '^',
  v: 'v',
  lightning: 'ϟ',
};

//DISTANCE BETWEEN TWO POINTS
const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

//LENGTH OF DRAWN STROKE
const pathLength = (points) => {
  let length = 0;
  for (let i = 1; i < points.length; i++) length += distance(points[i - 1], points[i]);
  return length;
};

//FAST AND SLOW POINTS TREATMENT
const resample = (points, n) => {
  const step = pathLength(points) / (n - 1);// gaps between points
  const pts = points.map(p => ({ x: p.x, y: p.y }));
  const out = [pts[0]];
  let walked = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = distance(pts[i - 1], pts[i]);
    if (walked + d >= step && d > 0) {
      const t = (step - walked) / d; //HOW FAR IN PERCENTAGE UNTIL NEXT STEP

      const q = { x: pts[i - 1].x + t * (pts[i].x - pts[i - 1].x), y: pts[i - 1].y + t * (pts[i].y - pts[i - 1].y) };
      out.push(q);
      pts.splice(i, 0, q);
      walked = 0;
    } else {
      walked += d;
    }
  }
  while (out.length < n) out.push(pts[pts.length - 1]);
  return out.slice(0, n);
};

// both directions of every template, because people draw a line top-down or bottom-up
const withReversed = (templates) => templates.flatMap(t => [t, { ...t, points: [...t.points].reverse() }]);


// ---------- method 1: direction codes ----------
// Walk along the stroke in small steps, write down U/D/L/R for each step,
// collapse repeats ("DDDRRR" -> "DR"), drop tiny wobbles, then compare with the templates.

const DIRECTION_TEMPLATES = [
  { name: 'line', codes: ['D', 'U'] },
  { name: 'dash', codes: ['R', 'L'] },
  { name: 'caret', codes: ['UD'] },
  { name: 'v', codes: ['DU'] },
  { name: 'lightning', codes: ['DRD', 'LRL', 'URU', 'RLR', 'DLD', 'ULU'] },
];

const toDirections = (points) => {
  const pts = resample(points, 32);
  const steps = [];
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i].x - pts[i - 1].x;
    const dy = pts[i].y - pts[i - 1].y;
    steps.push(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
  }

  //D D D D D D D D D R D R R R R R R R D D D D D D D D D D D D D => D9 R1 D1 R7 D13
  const runs = [];
  steps.forEach(step => {
    const last = runs[runs.length - 1];
    if (last && last.dir === step) last.count++;
    else runs.push({ dir: step, count: 1 });
  });

  //D9 R1 D1 R7 D13 => D9 R7 D13
  const kept = runs.filter(run => run.count >= 3);


  //D9 R7 D13 => DRD
  const code = kept.map(run => run.dir).filter((dir, i, all) => dir !== all[i - 1]).join('');


  //VALUE BETWEEN 1 AND 0, HOW MUCH OF THE STROKE IS KEPT (SCRIBBLE DETECTION)
  const coverage = kept.reduce((sum, run) => sum + run.count, 0) / steps.length;

  return { code, coverage };
};

//HOW MANY CHANGES ARE NEEDED TO TURN ONE STRING INTO ANOTHER (EDIT DISTANCE)
const editDistance = (a, b) => {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = temp;
    }
  }
  return row[b.length];
};


//DECIDE DIRECTION BASED ON EDIT DISTANCE AND COVERAGE (SCRIBBLE DETECTION)
const recognizeDirections = (points) => {
  const { code, coverage } = toDirections(points);
  let best = { name: null, score: 0 };
  DIRECTION_TEMPLATES.forEach(template => {
    template.codes.forEach(c => {
      const score = (1 - editDistance(code, c) / Math.max(code.length, c.length, 1)) * Math.min(1, coverage / 0.6);
      if (score > best.score) best = { name: template.name, score };
    });
  });
  return { name: best.score >= THRESHOLD ? best.name : null, score: best.score, code };
};

//SCALE THE POINTS TO A SIZE SIMILAR TO THE TEMPLATE SIZE
const scale = (points) => {
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  const biggest = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1;
  return points.map(p => ({ x: (p.x * SIZE) / biggest, y: (p.y * SIZE) / biggest }));
};


//CENTER THE POINTS AROUND (0,0)
const centre = (points) => {
  const cx = points.reduce((sum, p) => sum + p.x, 0) / points.length;
  const cy = points.reduce((sum, p) => sum + p.y, 0) / points.length;
  return points.map(p => ({ x: p.x - cx, y: p.y - cy }));
};

//CENTRE AND SCALE THE POINTS TO A FIXED SIZE, THEN RESAMPLE TO N POINTS
const normalise = (points) => centre(scale(resample(points, N)));

//THE NORMALISED TEMPLATE POINTS 
const DOLLAR_TEMPLATES = withReversed([
  { name: 'line', points: [{ x: 50, y: 0 }, { x: 50, y: 100 }] },
  { name: 'dash', points: [{ x: 0, y: 50 }, { x: 100, y: 50 }] },
  { name: 'caret', points: [{ x: 0, y: 100 }, { x: 50, y: 0 }, { x: 100, y: 100 }] },
  { name: 'v', points: [{ x: 0, y: 0 }, { x: 50, y: 100 }, { x: 100, y: 0 }] },
  { name: 'lightning', points: [{ x: 70, y: 0 }, { x: 30, y: 50 }, { x: 70, y: 50 }, { x: 30, y: 100 }] },
]).map(t => ({ name: t.name, points: normalise(t.points) }));


//RECOGNISE THE DRAWN STROKE
const recognizeDollar = (points) => {
  const candidate = normalise(points);
  let best = { name: null, distance: Infinity };

  DOLLAR_TEMPLATES.forEach(template => {
    const d = candidate.reduce((sum, p, i) => sum + distance(p, template.points[i]), 0) / N; //AVG DISTANCE PER POINT
    if (d < best.distance) best = { name: template.name, distance: d };
  });

  const score = Math.max(0, 1 - best.distance / HALF_DIAGONAL); //0 = GOOD -> 0 = BAD
  return { name: score >= THRESHOLD ? best.name : null, score };
};


const recognize = (points) => {
  if (points.length < 2 || pathLength(points) < 20) return null; // a tap, not a stroke
  return { directions: recognizeDirections(points), dollar: recognizeDollar(points) };
};

export { recognize, SYMBOLS };
