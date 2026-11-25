import * as THREE from 'three/webgpu';
import { SmallBookshelf } from '../constants/smallBookshelf';
import { Colors } from '../constants/colors';

export const createSmallBookshelf = () => {
  const geometry = new THREE.BoxGeometry(SmallBookshelf.width, SmallBookshelf.height, SmallBookshelf.depth);
  const material = new THREE.MeshLambertMaterial({ color: Colors.bookshelf });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(SmallBookshelf.position.x, SmallBookshelf.position.y, SmallBookshelf.position.z);

  return mesh;
};
