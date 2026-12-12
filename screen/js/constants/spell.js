export const SPELL = {
  //BEAM
  radius: 0.08,
  endRadius: 0.25, // at the target, relative to the wand
  arc: 0.05, // as part of its length
  sway: 0.15,
  segments: 32,
  hold: 1500, // ms at full strength
  fadeSpeed: 0.05, // glow lost per frame, 0 to 1

  //AURA
  auraPadding: 0.05,
  auraOpacity: 0.35,

  //GLOW
  brightness: 3, // normal objects are at most 1
  glowStrength: 1.5,
  glowRadius: 0.5,
  glowThreshold: 1,

  //BOOTHS
  colors: [
    0xff2a2a, // booth 1
    0xffb21a, // booth 2
    0x9b3dff, // booth 3
    0x18b4ff, // booth 4
  ],

  // wand tip in frame 5, from the wizard's centre
  wandOffsets: [
    { x: 0.45, y: 0.37 }, // booth 1
    { x: 0.51, y: 0.37 }, // booth 2
    { x: -0.41, y: 0.44 }, // booth 3
    { x: -0.42, y: 0.42 }, // booth 4
  ],
};
