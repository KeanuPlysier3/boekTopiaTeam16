import * as THREE from 'three/webgpu';
import RAPIER from '@dimforge/rapier3d-compat';
import { createArena } from './objects/arena.js';
import { createPlayer } from './objects/player.js';
import { Colors } from './constants/colors.js';
import { createControls } from './controls.js';

// SCENE: the renderer, the camera and every object the game updates, filled in init
let canvas;
let renderer;
let scene;
let camera;
let playerMesh;
let joints; // the player's shoulder and elbow pivots
let controls; // the mouse look: controls.getLook() gives the yaw and pitch to send to the opponent

// makes the renderer's drawing size match the size its canvas has on the page. returns true when it had to resize,
// so the caller can update the camera's aspect
const resizeRendererToDisplaySize = (renderer) => {
    const canvas = renderer.domElement;
    const pixelRatio = window.devicePixelRatio;
    const width = Math.floor(canvas.clientWidth * pixelRatio);
    const height = Math.floor(canvas.clientHeight * pixelRatio);
    const needResize = canvas.width !== width || canvas.height !== height;
    if (needResize) {
        renderer.setSize(width, height, false);
    }
    return needResize;
};

export const init = async () => {
    canvas = document.querySelector('#c');
    renderer = new THREE.WebGPURenderer({
        canvas,
        alpha: true,
        antialias: true
    });
    await renderer.init(); // WebGPU starts up asynchronously, nothing can be rendered before this resolves
    renderer.shadowMap.enabled = true;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(Colors.background);

    // light, with a shadow map covering the arena
    const light = new THREE.DirectionalLight(0xffffff, 15);
    light.position.set(10, 20, 20);
    light.castShadow = true;
    light.shadow.mapSize.width = 2048;
    light.shadow.mapSize.height = 2048;
    const d = 10;
    light.shadow.camera.left = -d;
    light.shadow.camera.right = d;
    light.shadow.camera.top = d;
    light.shadow.camera.bottom = -d;
    light.shadow.camera.near = 1;
    light.shadow.camera.far = 50;
    light.shadow.bias = 0.001; // against shadow acne (the arena shadowing itself)
    scene.add(light);

    // objects
    const arena = createArena();
    scene.add(arena);

    // the local player: its camera is attached to its head, so this is the camera the scene is rendered with
    const player = createPlayer({ firstPerson: true });
    playerMesh = player.player;
    joints = player.joints;
    camera = player.camera;
    scene.add(player.player);

    // mouse look: click the canvas to lock the mouse, then moving it turns the player and tilts the head
    controls = createControls(canvas, player.player, player.headPivot);

    renderer.setAnimationLoop(render);

    return { renderer, scene, camera, playerMesh, joints, controls };
};

const render = () => {
    if (resizeRendererToDisplaySize(renderer)) {
        camera.aspect = renderer.domElement.clientWidth / renderer.domElement.clientHeight;
        camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
};
