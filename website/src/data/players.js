// One entry per booth, in booth order (booth 1 is the first one).
// Same order as the booth app (booth/src/components/Age.vue and Game.vue), decided by our UX designer.
const BASE = import.meta.env.BASE_URL; // "/" locally, "/bookTopiaTeam16/" on GitHub Pages
export const players = [
  { src: BASE + "wizards/TRIANGLE.avif", alt: "TRIANGLE", result: BASE + "characterImages/result-character1.avif" },
  { src: BASE + "wizards/CIRCLE.avif", alt: "CIRCLE", result: BASE + "characterImages/result-character2.avif" },
  { src: BASE + "wizards/SQUARE.avif", alt: "SQUARE", result: BASE + "characterImages/result-character3.avif" },
  { src: BASE + "wizards/DIAMOND.avif", alt: "DIAMOND", result: BASE + "characterImages/result-character4.avif" },
];
