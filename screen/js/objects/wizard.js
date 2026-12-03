import * as THREE from 'three/webgpu';
import { Wizard } from '../constants/wizard';

// where each wizard stands on the ground, in metres. the order matches the booths: booth 1 is on the left, booth 4 on the right
// they stand in a row close to the camera, so they show at the bottom of the picture with the dragon behind them
const playerAssets = [
  '/gameAssets/TRIANGLE.avif',
  '/gameAssets/CIRCLE.avif',
  '/gameAssets/SQUARE.avif',
  '/gameAssets/DIAMOND.avif',
];

export const createWizard = (booth) => {

  const texture = new THREE.TextureLoader().load(playerAssets[booth - 1], (loaded) => {
    const aspect = loaded.image.width / Wizard.frames / loaded.image.height; // one frame
    mesh.scale.set(Wizard.height * aspect, Wizard.height, 1);
  });
  texture.repeat.x = 1 / Wizard.frames; // show one frame of the sheet
  texture.colorSpace = THREE.SRGBColorSpace; //don't wash out the image


  const geometry = new THREE.PlaneGeometry(1, 1); // 1 by 1 metre, scaled to the image size above
  const material = new THREE.MeshLambertMaterial({
    map: texture,
    transparent: true, // use the image's transparency
    alphaTest: 0.5,    // fully skip almost-transparent pixels
    side: THREE.DoubleSide, //needed to cas shadows
  });
  material.color.setScalar(6)

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true; //shadow of the wizard

  return mesh;
};
