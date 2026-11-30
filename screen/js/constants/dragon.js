export const Dragon = {
  height: 6,
  width: 10, // along x
  depth: .2, // along z

  
  // the sprite sheet
  frames: 7,       // columns in the sheet
  playedFrames: 6, // the 7th frame is the same as the 1st, so it is skipped
  fps: 3,          // frames per second: higher flaps faster

  position: { x: 0, y: 3, z: 0 }, // centred, floating above the floor
};
