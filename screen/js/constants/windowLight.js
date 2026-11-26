// constants/windowLight.js: all sizes in metres
// the moonlight from outside, and the haze in the room that makes its rays visible
export const WindowLight = {
  color: 0xb8a8ff,     // lilac moonlight, matching the sky outside
  intensity: 4000,     // high, because a SpotLight fades with distance
  position: { x: 0, y: 11, z: -18 }, // outside, behind the back wall and not too high, so the rays reach far into the room

  // the haze: an invisible box of "air" in the room that the moonlight shines through
  haze: {
    strength: 0.14,    // how thick the air is: higher gives brighter rays
    steps: 16,         // samples per pixel: more is smoother but slower
    resolution: 0.25,  // the haze is drawn at a quarter of the screen size, much lighter for the laptop
    blur: 0.6,         // softens the low-resolution haze
    size: { x: 15, y: 9, z: 21 },          // the whole room, from the back wall to behind the camera
    position: { x: 0, y: 4.5, z: 4.5 },
  },

  layer: 10, // a separate layer: only the haze and the moonlight are drawn in the haze pass
};
