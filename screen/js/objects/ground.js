import * as THREE from 'three/webgpu';
import { Ground } from '../constants/ground';
import { Colors, SelfLight } from '../constants/colors';

export const createGround = () => {
  const geometry = new THREE.PlaneGeometry(Ground.width, Ground.depth);
  const material = new THREE.MeshPhongMaterial({ color: Colors.grass, emissive: Colors.grass, emissiveIntensity: SelfLight });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = Math.PI * -.5; // a plane stands upright by default, lay it flat
  mesh.receiveShadow = true;

  return mesh;
};
