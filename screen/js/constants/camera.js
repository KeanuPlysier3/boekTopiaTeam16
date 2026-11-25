// where the camera stands, in world space: all sizes are in metres
export const Camera = {
  fov: 40, // vertical field of view, in degrees: narrow, so the layers look flat like the drawing
  near: 0.1,
  far: 200,
  position: { x: 0, y: 2.2, z: 13.5 }, // just above the hats, behind the wizards
  lookAt: { x: 0, y: 2.2, z: 0 }, // straight ahead, so the floor's horizon sits in the middle of the screen
};
