import * as THREE from 'three/webgpu';
import { Ceiling } from '../constants/ceiling';
import { Colors } from '../constants/colors';

export const createCeiling = () => {
  const geometry = new THREE.PlaneGeometry(Ceiling.width, Ceiling.depth);
  const material = new THREE.MeshLambertMaterial({ color: Colors.wall }); // the same dark purple as the wall, lit by the scene lights
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(Ceiling.position.x, Ceiling.position.y, Ceiling.position.z);
  mesh.rotation.x = Math.PI * .5; // a plane stands upright by default: lay it flat, facing down into the room
  mesh.receiveShadow = true;

  return mesh;
};
