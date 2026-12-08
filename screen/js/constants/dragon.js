export const Dragon = {
  height: 6,
  width: 10, // along x
  depth: .2, // along z

  
  // the sprite sheet
  frames: 12,       // columns in the sheet
  playedFrames: 11, // the 7th frame is the same as the 1st, so it is skipped

  fps: 10,          // frames per second: higher flaps faster

  // the angry sheet, played once when a spell hits
  angryFrames: 6,   // columns in the angry sheet
  angryFps: 10,
  reactDelay: 400,  // ms: the spell needs time to reach the dragon before it reacts
  angryAfter: 5,    // the angry sheet starts after this frame of the normal sheet (frame 6, counted from 0)

  position: { x: 0, y: 3, z: -4 }, // centred, floating above the floor
};
