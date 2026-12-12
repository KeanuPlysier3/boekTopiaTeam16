//IMPORTS
import * as THREE from 'three/webgpu';
import { BOOKSHELF } from '../constants/bookshelf';
import { COLORS } from '../constants/colors';

//GROUP: BOOKSHELF

//CREATE
export const createBookshelf = (side) => {
  const geometry = new THREE.PlaneGeometry(BOOKSHELF.length, BOOKSHELF.height);
  const material = new THREE.MeshLambertMaterial({ color: COLORS.bookshelf });
  const mesh = new THREE.Mesh(geometry, material);

  const position = BOOKSHELF.positions[side];
  mesh.position.set(position.x, position.y, position.z);
  mesh.rotation.y = side === 0 ? Math.PI * .5 : Math.PI * -.5;

  return mesh;
};
