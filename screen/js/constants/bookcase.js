// constants/bookcase.js: all sizes in metres
// the filled bookcases against the left and right walls, styled like the example image
export const Bookcase = {
  width: 12, // along the wall
  height: 9, // along y
  depth: 0.6, // from the wall into the room
  shelves: 5, // number of rows of books
  board: 0.15, // thickness of the wooden sides and shelves

  // x is the wall (±7.5) plus half the depth, so the back touches the wall
  // rotationY turns the open front towards the middle of the room
  positions: [
    { x: -7.2, z: 0, rotationY: Math.PI * .5 }, // left
    { x: 7.2, z: 0, rotationY: Math.PI * -.5 }, // right
  ],

  colors: {
    wood: 0xb8946f, // warm sandy wood, dimmed so it sits in the dark room
    back: 0x2a1e36, // dark shadowy purple inside of the case
    // the background colour of each row of public/gameAssets/spines.avif
    books: [0x2b5f56, 0x56386c, 0x926a92, 0x6e7fb5, 0xc2a252, 0x814f76], // teal, dark purple, lilac, blue, yellow, magenta
  },
};
