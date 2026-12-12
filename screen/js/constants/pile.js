export const PILE = {
  //LAYOUT
  position: { x: 0, z: 2 },
  rows: [4, 4, 3, 3, 2, 2], // books per row, bottom up
  leaning: 2, // one against each end of the bottom row

  //SPREAD
  gap: { min: 0, max: 0.15 },
  rowShift: 0.35,
  jitter: 0.12,
  turn: 0.18, // radians
  lean: { min: 0.9, max: 1.15 }, // radians, 1.57 is upright
};
