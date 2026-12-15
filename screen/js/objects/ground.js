//IMPORTS
import * as THREE from 'three/webgpu';
import { GROUND } from '../constants/ground';
import { COLORS } from '../constants/colors';

//GROUP: GROUND

//CREATE
export const createGround = () => {
    const texture = new THREE.TextureLoader().load("./textures/environment/ground.avif");

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping; // and along z
    texture.repeat.set(GROUND.width / 5, GROUND.depth / 5);

  const geometry = new THREE.PlaneGeometry(GROUND.width, GROUND.depth);
  const material = new THREE.MeshPhongMaterial({   map: texture, color: COLORS.grass});
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = Math.PI * -.5;
  mesh.receiveShadow = true;

  return mesh;
};
