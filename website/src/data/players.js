// One entry per booth, in booth order (booth 1 is the first one).
// Same order as the booth app (booth/src/components/Age.vue and Game.vue), decided by our UX designer.
const BASE = import.meta.env.BASE_URL; // "/" locally, "/bookTopiaTeam16/" on GitHub Pages
export const players = [
  { src: BASE + "images/wizards/triangle.avif", alt: "TRIANGLE", result: BASE + "images/wizards/results/result1.avif" },
  { src: BASE + "images/wizards/circle.avif", alt: "CIRCLE", result: BASE + "images/wizards/results/result2.avif" },
  { src: BASE + "images/wizards/square.avif", alt: "SQUARE", result: BASE + "images/wizards/results/result3.avif" },
  { src: BASE + "images/wizards/diamond.avif", alt: "DIAMOND", result: BASE + "images/wizards/results/result4.avif" },
];
