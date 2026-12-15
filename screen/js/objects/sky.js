//IMPORTS
import * as THREE from 'three/webgpu';
import { SKY } from '../constants/sky';

//GROUP: SKY

//CREATE
export const createSky = () => {
  const texture = new THREE.TextureLoader().load('/textures/environment/sky.avif');
  texture.colorSpace = THREE.SRGBColorSpace;

  const geometry = new THREE.PlaneGeometry(SKY.width, SKY.height);
  const material = new THREE.MeshBasicMaterial({ map: texture });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(SKY.position.x, SKY.position.y, SKY.position.z);

  return mesh;
};
