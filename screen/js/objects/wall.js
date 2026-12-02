import * as THREE from 'three/webgpu';
import { Wall } from '../constants/wall';

export const createWall = () => {
  const texture = new THREE.TextureLoader().load("./gameAssets/Backwall.avif"); // size comes from Wall, not from the image

  texture.colorSpace = THREE.SRGBColorSpace; //don't wash out the image
  const geometry = new THREE.PlaneGeometry(Wall.width, Wall.height);
  const material = new THREE.MeshLambertMaterial({ map: texture, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(Wall.position.x, Wall.position.y, Wall.position.z);
  mesh.castShadow = true; // blocks the moonlight, except through the transparent windows

  return mesh;
};
