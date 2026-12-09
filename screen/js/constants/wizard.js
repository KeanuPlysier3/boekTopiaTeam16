export const Wizard = {
  height: 1.8,
  width: .5, // along x
  depth: .2, // along z

  
  positions: [
  { x: -2.25, y: .9, z: 9 },   // booth 1
  { x: -.75, y: .9, z: 9 },    // booth 2
  { x: .75, y: .9, z: 9 },     // booth 3
  { x: 2.25, y: .9, z: 9 },    // booth 4
],

frames: 7, // columns in the spell sheet
fps: 20,   // speed of the spell animation
pointFrame: 4, // frame 5, counted from 0: the wand furthest out, where the beam starts. held until the book is in the case
};
