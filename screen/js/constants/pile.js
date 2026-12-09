// constants/pile.js: all sizes in metres
// the pile of loose books in the middle of the floor: a wide mound, with a book leaning against each end
export const Pile = {
  position: { x: 0, z: 2 },     // the centre of the pile on the floor
  rows: [4, 4, 3, 3, 2, 2],     // books per row, from the bottom up: 18 books
  leaning: 2,                   // one book leaning against each end of the bottom row: 20 books in total

  gap: { min: 0, max: 0.15 },          // space between two books next to each other
  rowShift: 0.35,                      // how far a row may slide left or right, so the mound is not perfectly even
  jitter: 0.12,                        // how far a book may slide forward or back
  turn: 0.18,                          // how far a leaning book may turn (radians), so it doesn't stand perfectly straight
  lean: { min: 0.9, max: 1.15 },       // how steep the leaning books stand (radians, 1.57 is upright)
};
