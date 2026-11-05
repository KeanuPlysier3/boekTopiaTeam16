import * as THREE from 'three/webgpu';
import { Wizard } from '../constants/wizard';
import { Colors, SelfLight } from '../constants/colors';

// where each wizard stands on the ground, in metres. the order matches the booths: booth 1 is on the left, booth 4 on the right
// they stand in a row close to the camera, so they show at the bottom of the picture with the dragon behind them

export const createWizard = () => {
  const geometry = new THREE.BoxGeometry(Wizard.width, Wizard.height, Wizard.depth);
  const material = new THREE.MeshPhongMaterial({ color: Colors.wizard, emissive: Colors.wizard, emissiveIntensity: SelfLight });
  const mesh = new THREE.Mesh(geometry, material);

  mesh.receiveShadow = true;

  return mesh;
};
