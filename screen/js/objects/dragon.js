import * as THREE from 'three/webgpu';
import { Dragon } from '../constants/dragon';
import { Colors, SelfLight } from '../constants/colors';

// where each wizard stands on the ground, in metres. the order matches the booths: booth 1 is on the left, booth 4 on the right
// they stand in a row close to the camera, so they show at the bottom of the picture with the dragon behind them

export const createDragon = () => {
  const geometry = new THREE.BoxGeometry(Dragon.width, Dragon.height, Dragon.depth);
  const material = new THREE.MeshPhongMaterial({ color: Colors.dragon, emissive: Colors.dragon, emissiveIntensity: SelfLight });
  const mesh = new THREE.Mesh(geometry, material);

  mesh.receiveShadow = true;

  return mesh;
};
