// where the camera stands, in world space: all sizes are in metres
export const Camera = {
  fov: 60, // vertical field of view, in degrees
  near: 0.1,
  far: 200,
  position: { x: 0, y: 1.2, z: 11 }, // high up and back, looking down at the middle
  lookAt: { x: 0, y: 5, z: 0 },
};
