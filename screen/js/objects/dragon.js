//IMPORTS
import * as THREE from 'three/webgpu';
import { DRAGON } from '../constants/dragon';

//GROUP: DRAGON

//CREATE
export const createDragon = () => {
  const texture = new THREE.TextureLoader().load('/textures/dragon/dragonSheet.avif', (loaded) => {
    const aspect = (loaded.image.width / DRAGON.columns) / (loaded.image.height / DRAGON.rows);
    mesh.scale.set(DRAGON.height * aspect, DRAGON.height, 1);
  });
  texture.repeat.set(1 / DRAGON.columns, 1 / DRAGON.rows);
  texture.colorSpace = THREE.SRGBColorSpace;

  //ANGRY SHEET
  const angry = new THREE.TextureLoader().load('/textures/dragon/angryDragonSheet.avif');
  angry.repeat.x = 1 / DRAGON.angryFrames;
  angry.colorSpace = THREE.SRGBColorSpace;

  const geometry = new THREE.PlaneGeometry(1, 1);
  const material = new THREE.MeshLambertMaterial({
    map: texture,
    transparent: true, // use the image's transparency
    alphaTest: 0.5, // fully skip almost-transparent pixels
  });

  material.color.setScalar(4)

  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData.sheets = { normal: texture, angry };
  mesh.receiveShadow = true;
  mesh.castShadow = true;

  return mesh;
};
