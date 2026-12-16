export const WIZARD = {
  //SIZE
  height: 1.8,
  width: .5,
  depth: .2,

  //POSITION
  positions: [
    { x: -2.25, y: .9, z: 9 }, // booth 1
    { x: -.75, y: .9, z: 9 }, // booth 2
    { x: .75, y: .9, z: 9 }, // booth 3
    { x: 2.25, y: .9, z: 9 }, // booth 4
  ],

  //SPELL
  frames: 7,
  fps: 20,
  pointFrame: 4, // frame 5, wand furthest out, held until the book is in the case

  //FAILED SPELL
  explodeFrames: 12,
  explodeFps: 10,
  explodeFrame: 5, // frame 6, the burst is biggest, the sound plays here
  explodeShift: [0.129, 0.089, -0.116, -0.206], // world units per booth, the wizard sits differently in each explode sheet

  //JUMP
  jumpMin: 3000, // ms between jumps
  jumpMax: 8000,
  jumpTime: 600, // ms
  jumpHeight: 0.3,
  jumpFrames: [ // [progress, squash x, squash y, lift]
    [0, 1, 1, 0],
    [0.2, 1.08, 0.9, 0],
    [0.5, 0.95, 1.07, 1],
    [0.8, 1.05, 0.95, 0],
    [1, 1, 1, 0],
  ],
};
