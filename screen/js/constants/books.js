export const BOOKS = {
  //SIZE
  length: { min: 0.95, max: 1.45 }, // along the spine
  width: { min: 0.42, max: 0.55 },
  thickness: { min: 0.1, max: 0.22 },
  cover: 0.02,
  overhang: 0.02, // covers past the paper

  //LOOK
  glow: 1.112, // 0 is none, around 1 blooms
  colors: {
    paper: 0xefe3c2,
  },
};
