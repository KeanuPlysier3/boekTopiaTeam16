// constants/books.js: all sizes in metres
// one loose book on the floor, with its pages visible, as big as the books in the bookcases
export const Books = {
  length: { min: 0.95, max: 1.45 },    // along the spine
  width: { min: 0.42, max: 0.55 },     // from the spine to the open side
  thickness: { min: 0.1, max: 0.22 },  // from cover to cover
  cover: 0.02,      // thickness of the front cover, back cover and spine
  overhang: 0.02,   // how far the covers stick out past the paper
  glow: 1.112,       // how much light the books give off themselves: 0 is none, around 1 starts to bloom

  colors: {
    paper: 0xefe3c2, // yellowish white
  },
};
