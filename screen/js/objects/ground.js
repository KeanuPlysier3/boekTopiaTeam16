import * as THREE from 'three/webgpu';
import { Ground } from '../constants/ground';
import { Colors } from '../constants/colors';

export const createGround = () => {

    const texture = new THREE.TextureLoader().load("./gameAssets/ground.avif"); // size comes from Ground, the texture repeats to fill it
  
    texture.colorSpace = THREE.SRGBColorSpace; //don't wash out the image
    texture.wrapS = THREE.RepeatWrapping; // repeat the image along x instead of stretching it
    texture.wrapT = THREE.RepeatWrapping; // and along z
    texture.repeat.set(Ground.width / 5, Ground.depth / 5); // one tile per 5 metres

  const geometry = new THREE.PlaneGeometry(Ground.width, Ground.depth);
  const material = new THREE.MeshPhongMaterial({   map: texture, color: Colors.grass});
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = Math.PI * -.5; // a plane stands upright by default, lay it flat
  mesh.receiveShadow = true;

  return mesh;
};
