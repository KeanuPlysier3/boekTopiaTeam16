// One entry per booth, in booth order (booth 1 is the first one).
// Same order as the booth app (booth/src/components/Age.vue and Game.vue), decided by our UX designer.
const BASE = import.meta.env.BASE_URL; // "/" locally, "/bookTopiaTeam16/" on GitHub Pages
export const players = [
  { src: BASE + "characters/TRIANGLE.avif", alt: "TRIANGLE" },
  { src: BASE + "characters/CIRCLE.avif", alt: "CIRCLE" },
  { src: BASE + "characters/SQUARE.avif", alt: "SQUARE" },
  { src: BASE + "characters/DIAMOND.avif", alt: "DIAMOND" },
];
