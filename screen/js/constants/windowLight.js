export const WINDOW_LIGHT = {
  //LIGHT
  color: 0xb8a8ff,
  intensity: 4000, // high, a SpotLight fades with distance
  position: { x: 0, y: 11, z: -18 },
  layer: 10, // only the haze and moonlight are drawn in the haze pass

  //HAZE
  haze: {
    strength: 0.14, // higher gives brighter rays
    steps: 16, // more is smoother but slower
    resolution: 0.25, // fraction of the screen size
    blur: 0.6,
    size: { x: 15, y: 9, z: 21 },
    position: { x: 0, y: 4.5, z: 4.5 },
  },
};
