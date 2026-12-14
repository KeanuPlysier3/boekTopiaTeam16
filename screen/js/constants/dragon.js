export const DRAGON = {
  //SIZE
  height: 6,
  width: 10,
  depth: .2,

  //POSITION
  position: { x: 0, y: 3, z: -4 },

  //SHEET
  columns: 12,
  rows: 2,
  frames: 22, // 12 on the first row, 10 on the second
  fps: 14,
  pushFrame: 4, // frame where the wing starts to push down, the flap sound starts here

  //ANGRY
  angryFrames: 11,
  angryFps: 10,
  angryAfter: 11, // frame of the normal sheet where it starts
  reactDelay: 400, // ms, the spell needs time to arrive
};
