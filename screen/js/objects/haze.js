//IMPORTS
import * as THREE from 'three/webgpu';
import { screenCoordinate, uniform, Fn } from 'three/tsl';
import { bayer16 } from 'three/addons/tsl/math/Bayer.js';
import { WINDOW_LIGHT } from '../constants/windowLight';
import { WALL } from '../constants/wall';

//GROUP: WINDOW LIGHT

//HAZE
export const createHaze = () => {
  const { haze } = WINDOW_LIGHT;

  const material = new THREE.VolumeNodeMaterial();
  material.steps = haze.steps;
  material.offsetNode = bayer16(screenCoordinate);
  material.scatteringNode = Fn(() => uniform(haze.strength)); // air thickness

  const mesh = new THREE.Mesh(new THREE.BoxGeometry(haze.size.x, haze.size.y, haze.size.z), material);
  mesh.position.set(haze.position.x, haze.position.y, haze.position.z);
  mesh.receiveShadow = true;
  mesh.layers.disableAll();
  mesh.layers.enable(WINDOW_LIGHT.layer);

  return mesh;
};

//BLOCKER
export const createLightBlocker = () => {
  const height = 30;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(40, height),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), // never visible
  );
  mesh.position.set(0, WALL.height + height / 2, WALL.position.z - 0.05);
  mesh.castShadow = true;

  return mesh;
};
