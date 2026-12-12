export const BOOKCASE = {
  //SIZE
  width: 12, // along the wall
  height: 9,
  depth: 0.6, // from the wall into the room
  shelves: 5,
  board: 0.15, // thickness of sides and shelves

  //POSITION
  positions: [
    { x: -7.2, z: 0, rotationY: Math.PI * .5 }, // left
    { x: 7.2, z: 0, rotationY: Math.PI * -.5 }, // right
  ],

  //COLORS
  colors: {
    wood: 0xb8946f,
    back: 0x2a1e36,
    books: [0x2b5f56, 0x56386c, 0x926a92, 0x6e7fb5, 0xc2a252, 0x814f76], // rows of spines.avif
  },
};
