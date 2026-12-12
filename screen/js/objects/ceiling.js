//IMPORTS
import * as THREE from 'three/webgpu';
import { CEILING } from '../constants/ceiling';
import { COLORS } from '../constants/colors';

//GROUP: CEILING

//CREATE
export const createCeiling = () => {
  const geometry = new THREE.PlaneGeometry(CEILING.width, CEILING.depth);
  const material = new THREE.MeshLambertMaterial({ color: COLORS.wall });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(CEILING.position.x, CEILING.position.y, CEILING.position.z);
  mesh.rotation.x = Math.PI * .5;
  mesh.receiveShadow = true;

  return mesh;
};
