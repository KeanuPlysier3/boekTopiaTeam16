import * as THREE from 'three/webgpu';
import { screenCoordinate, uniform, Fn } from 'three/tsl';
import { bayer16 } from 'three/addons/tsl/math/Bayer.js';
import { WindowLight } from '../constants/windowLight';
import { Wall } from '../constants/wall';


export const createHaze = () => {
  const { haze } = WindowLight;

  const material = new THREE.VolumeNodeMaterial(); //creates the inside of the box
  material.steps = haze.steps;
  material.offsetNode = bayer16(screenCoordinate);           
  material.scatteringNode = Fn(() => uniform(haze.strength)); //air thickness

  const mesh = new THREE.Mesh(new THREE.BoxGeometry(haze.size.x, haze.size.y, haze.size.z), material);
  mesh.position.set(haze.position.x, haze.position.y, haze.position.z);
  mesh.receiveShadow = true;           // dark where the wall and the dragon block the moonlight
  mesh.layers.disableAll();            // only drawn in the haze pass, not in the normal scene
  mesh.layers.enable(WindowLight.layer);

  return mesh;
};

// LIGHT BLOCKER: the wall is lower than the moonlight, so without this the light would also come in
// OVER the wall. this invisible wall above the real one is never drawn, it only casts a shadow
export const createLightBlocker = () => {
  const height = 30;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(40, height),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), // never visible
  );
  mesh.position.set(0, Wall.height + height / 2, Wall.position.z - 0.05); // right on top of the wall, just behind it
  mesh.castShadow = true;

  return mesh;
};
