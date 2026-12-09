export const Dragon = {
  height: 6,
  width: 10, // along x
  depth: .2, // along z

  
  // the sprite sheet
  columns: 12,      // frames per row in the sheet
  rows: 2,          // rows in the sheet
  frames: 22,       // frames in total: 12 on the first row, 10 on the second

  fps: 14,          // frames per second: higher flaps faster

  // the angry sheet, played once when a spell hits
  angryFrames: 11,  // columns in the angry sheet (one row)
  angryFps: 10,
  reactDelay: 400,  // ms: the spell needs time to reach the dragon before it reacts
  angryAfter: 11,   // the angry sheet starts after this frame of the normal sheet (frame 12, counted from 0)

  position: { x: 0, y: 3, z: -4 }, // centred, floating above the floor
};
