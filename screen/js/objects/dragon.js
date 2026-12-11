import * as THREE from 'three/webgpu';
import { Dragon } from '../constants/dragon';

export const createDragon = () => {
  // the dragon's image, with its transparent background

  const texture = new THREE.TextureLoader().load('/gameAssets/dragonSheet.avif', (loaded) => {
    const aspect = (loaded.image.width / Dragon.columns) / (loaded.image.height / Dragon.rows); // the size of one frame
    mesh.scale.set(Dragon.height * aspect, Dragon.height, 1);
  });
  texture.repeat.set(1 / Dragon.columns, 1 / Dragon.rows); // show one frame of the sheet
  texture.colorSpace = THREE.SRGBColorSpace; // show the image's own colours, not washed out

  //ANGRY SHEET
  const angry = new THREE.TextureLoader().load('/gameAssets/angryDragonSheet.avif');
  angry.repeat.x = 1 / Dragon.angryFrames;
  angry.colorSpace = THREE.SRGBColorSpace;

  // a flat plane instead of a box: only the image shows, the transparent parts stay invisible
  const geometry = new THREE.PlaneGeometry(1, 1); // 1 by 1 metre, scaled to the image size above
  const material = new THREE.MeshLambertMaterial({ // Lambert reacts to light, so the wizards' shadows can fall on the dragon
    map: texture,
    transparent: true, // use the image's transparency
    alphaTest: 0.5,    // fully skip almost-transparent pixels
  });

  material.color.setScalar(4)

  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData.sheets = { normal: texture, angry }; // three.js' own place for extra data on an object
  mesh.receiveShadow = true;
  mesh.castShadow = true; // the dragon blocks the moonlight from the windows: its shadow falls on the floor

  return mesh;
};
