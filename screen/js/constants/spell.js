// constants/spell.js: all sizes in metres
export const Spell = {
  radius: 0.08, // how thick the beam is
  fadeSpeed: 0.05, // how much of the remaining glow disappears each frame, from 0 to 1

  // the glow (bloom): only pixels brighter than glowThreshold glow, so the beam is made brighter than everything else
  brightness: 3, // the beam's colour is multiplied by this, a normal object is at most 1
  glowStrength: 1.5, // how much light the beam gives off
  glowRadius: 0.5, // how far the glow spreads, from 0 to 1
  glowThreshold: 1, // only pixels brighter than a normal object glow
};
