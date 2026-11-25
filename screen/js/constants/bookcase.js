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
    books: [0x7b4fa0, 0x4b2e6b, 0x3c5f9e, 0x3d8c8a, 0xe6c35c, 0x9c3c7e], // purple, dark purple, blue, teal, yellow, a little magenta
  },
};
