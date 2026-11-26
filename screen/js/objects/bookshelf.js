import * as THREE from 'three/webgpu';
import { Bookshelf } from '../constants/bookshelf';
import { Colors } from '../constants/colors';

// side: 0 for the left bookshelf, 1 for the right one
export const createBookshelf = (side) => {
  const geometry = new THREE.PlaneGeometry(Bookshelf.length, Bookshelf.height);
  const material = new THREE.MeshLambertMaterial({ color: Colors.bookshelf });
  const mesh = new THREE.Mesh(geometry, material);

  const position = Bookshelf.positions[side];
  mesh.position.set(position.x, position.y, position.z);
  mesh.rotation.y = side === 0 ? Math.PI * .5 : Math.PI * -.5; // turn the plane sideways, facing the middle of the room

  return mesh;
};
