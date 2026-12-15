//IMPORTS
import * as THREE from 'three/webgpu';
import { WALL } from '../constants/wall';

//GROUP: WALL

//CREATE
export const createWall = () => {
  const texture = new THREE.TextureLoader().load("./textures/environment/backwall.avif");

  texture.colorSpace = THREE.SRGBColorSpace;
  const geometry = new THREE.PlaneGeometry(WALL.width, WALL.height);
  const material = new THREE.MeshLambertMaterial({ map: texture, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(WALL.position.x, WALL.position.y, WALL.position.z);
  mesh.castShadow = true;

  return mesh;
};
