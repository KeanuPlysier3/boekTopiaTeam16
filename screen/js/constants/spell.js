// constants/spell.js: all sizes in metres
export const Spell = {
  radius: 0.08, // how thick the beam is
  arc: 0.05, // how high the beam arcs, as part of its length
  endRadius: 0.25, // how thick the beam is at the target, compared to the wand: 1 is the same, lower is thinner
  sway: 0.15, // how far the beam sways, in metres
  segments: 32, // how smooth the curve is: more is rounder
  auraPadding: 0.05, // how far the box around a saved book sticks out past the book
  auraOpacity: 0.35, // how see-through that box is, compared to the beam
  hold: 1500, // ms the beam stays at full strength before it fades
  fadeSpeed: 0.05, // how much of the remaining glow disappears each frame, from 0 to 1

  // the glow (bloom): only pixels brighter than glowThreshold glow, so the beam is made brighter than everything else
  brightness: 3, // the beam's colour is multiplied by this, a normal object is at most 1
  glowStrength: 1.5, // how much light the beam gives off
  glowRadius: 0.5, // how far the glow spreads, from 0 to 1
  glowThreshold: 1, // only pixels brighter than a normal object glow

  colors : [
    0xff2a2a, // booth 1: triangle, red wand
    0xffb21a, // booth 2: circle, golden wand
    0x9b3dff, // booth 3: square, purple wand
    0x18b4ff, // booth 4: diamond, blue wand
  ],

  // where the wand's tip is in frame 5, measured from the centre of the wizard, in metres
  wandOffsets: [
    { x: 0.45, y: 0.37 }, // booth 1: triangle, wand on the right
    { x: 0.51, y: 0.37 }, // booth 2: circle, wand on the right
    { x: -0.41, y: 0.44 }, // booth 3: square, wand on the left
    { x: -0.42, y: 0.42 }, // booth 4: diamond, wand on the left
  ],
};
