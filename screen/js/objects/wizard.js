//IMPORTS
import * as THREE from 'three/webgpu';
import { WIZARD } from '../constants/wizard';

//GLOBALS
const playerAssets = [
  '/textures/wizards/triangle.avif',
  '/textures/wizards/circle.avif',
  '/textures/wizards/square.avif',
  '/textures/wizards/diamond.avif',
];

const explodeAssets = [
  '/textures/wizards/explode-red.avif',
  '/textures/wizards/explode-yellow.avif',
  '/textures/wizards/explode-purple.avif',
  '/textures/wizards/explode-blue.avif',
];

//GROUP: WIZARD

//CREATE
export const createWizard = (booth) => {
  const texture = new THREE.TextureLoader().load(playerAssets[booth - 1], (loaded) => {
    const aspect = loaded.image.width / WIZARD.frames / loaded.image.height; // one frame
    mesh.scale.set(WIZARD.height * aspect, WIZARD.height, 1);
  });
  texture.repeat.x = 1 / WIZARD.frames;
  texture.colorSpace = THREE.SRGBColorSpace;

  const geometry = new THREE.PlaneGeometry(1, 1);
  const material = new THREE.MeshLambertMaterial({
    map: texture,
    transparent: true, // use the image's transparency
    alphaTest: 0.5, // fully skip almost-transparent pixels
    side: THREE.DoubleSide, // needed for shadows
  });
  material.color.setScalar(6)

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;

  //FAILED SPELL SHEET
  const explode = new THREE.TextureLoader().load(explodeAssets[booth - 1], (loaded) => {
    mesh.userData.explodeScaleX = WIZARD.height * loaded.image.width / WIZARD.explodeFrames / loaded.image.height;
  });
  explode.repeat.x = 1 / WIZARD.explodeFrames;
  explode.colorSpace = THREE.SRGBColorSpace;
  mesh.userData.explode = explode;

  return mesh;
};
