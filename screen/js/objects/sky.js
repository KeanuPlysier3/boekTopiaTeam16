import * as THREE from 'three/webgpu';
import { Sky } from '../constants/sky';

export const createSky = () => {
  const texture = new THREE.TextureLoader().load('/gameAssets/sky.avif');
  texture.colorSpace = THREE.SRGBColorSpace; // show the image's own colours, not washed out

  const geometry = new THREE.PlaneGeometry(Sky.width, Sky.height);
  const material = new THREE.MeshBasicMaterial({ map: texture }); // Basic: the sky is the outside, where the moonlight comes from, so it shows at full brightness
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(Sky.position.x, Sky.position.y, Sky.position.z);

  return mesh;
};
