import * as THREE from 'three/webgpu';

//for glow effect
import { pass, screenUV, uniform } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { gaussianBlur } from 'three/addons/tsl/display/GaussianBlurNode.js'; // softens the haze

import { createGround } from './objects/ground';
import { createSky } from './objects/sky';
import { createWall } from './objects/wall';
import { createBookshelf } from './objects/bookshelf';
import { createSmallBookshelf } from './objects/smallBookshelf';
import { createBookcase } from './objects/bookcase';
import { createCeiling } from './objects/ceiling';
import { createHaze, createLightBlocker } from './objects/haze';
import { WindowLight } from './constants/windowLight';
import { resizeRendererToDisplaySize } from './helpers/resizeRenderer';
import { Colors } from './constants/colors';
import { createWizard } from './objects/wizard';
import { Wizard } from './constants/wizard';
import { createDragon } from './objects/dragon';
import { Dragon } from './constants/dragon';
import { createSpell } from './objects/spell';
import { Spell } from './constants/spell';
import { Camera } from './constants/camera';



const wizards = {};
let scene = null;  // kept here, so a new round can swap the wizards without rebuilding everything
let dragon = null;

//DRAGON BREATHING
const wizardBreath = (wizard, time) => {
    const t = (Math.sin(time * 0.002) + 1) / 2; // wave from 0 to 1, slowly
    wizard.scale.y = Wizard.height * THREE.MathUtils.lerp(1, 1.03, t); // if t is 0, scale is 1; if t is 1, scale is 1.03
}

//DRAGON BREATHING
const dragonBreath = (dragon, time) => {
    const t = (Math.sin(time * 0.0012) + 1) / 2; // wave from 0 to 1, about once every 5 seconds
    dragon.scale.y = Dragon.height * THREE.MathUtils.lerp(1, 1.04, t);
}

//DRAGON SPRITE SHEET ANIMATION
const dragonFlap = (dragon, time) => {
    const frame = Math.floor(time / 1000 * Dragon.fps) % Dragon.playedFrames;
    dragon.material.map.offset.x = frame / Dragon.frames;
}

const wizardSpell = (entry, time) => {
    if (entry.spellStart === null) return; // not casting
    const frame = Math.floor((time - entry.spellStart) / 1000 * Wizard.fps);

    if (frame >= Wizard.frames) {
        entry.wizard.material.map.offset.x = 0; // done: back to the first frame
        entry.spellStart = null;
    } else {
        entry.wizard.material.map.offset.x = frame / Wizard.frames;
    }
};

// removes the previous round's wizards and spells, and adds one per playing booth
export const setWizards = (playingBooths = []) => {
    if (!scene) return; // the scene isn't built yet: init() calls this itself

    for (const booth of Object.keys(wizards)) {
        const { wizard, spell } = wizards[booth];
        scene.remove(wizard, spell);
        spell.geometry.dispose(); // free the GPU memory of the old beam
        spell.material.dispose();
        delete wizards[booth];
    }

    playingBooths.forEach((boothNumber) => {
        const position = Wizard.positions[boothNumber - 1]; // booth numbers start at 1, positions array starts at 0
        if (!position) return; // more booths than positions, ignore extras
        const wizard = createWizard(boothNumber);
        wizard.position.set(position.x, position.y, position.z);
        scene.add(wizard);

        const spell = createSpell(boothNumber, position, dragon.position);
        scene.add(spell);

        wizards[boothNumber] = {wizard, spell, spellStart: null };
    });
};

export const init = async (playingBooths=[]) => {
    const canvas = document.querySelector('#c');

    const renderer = new THREE.WebGPURenderer({
        canvas,
        alpha: true,
        antialias: true
    });

    renderer.shadowMap.enabled = true;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(Colors.background);

    // light: behind the wizards (on the camera's side), shining towards the dragon,
    // so the wizards' shadows fall towards the dragon
    const light = new THREE.DirectionalLight(0xfff3e3, .7);
    light.position.set(0, 5, 12);
    light.target.position.set(Dragon.position.x, 0, Dragon.position.z); // the light points at the dragon
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048); 
    scene.add(light, light.target);

    
    const windowLight = new THREE.SpotLight(WindowLight.color, WindowLight.intensity);
    windowLight.position.set(WindowLight.position.x, WindowLight.position.y, WindowLight.position.z); // outside, high above and behind the wall
    windowLight.angle = Math.PI / 6;         // how wide the cone is: wide enough to cover all windows
    windowLight.penumbra = 0.3;              // slightly soft edge on the cone
    windowLight.target.position.set(Dragon.position.x, 0, 4); // the floor in the middle of the room, where the rays now land
    windowLight.castShadow = true;           // the wall and the dragon block this light
    windowLight.shadow.mapSize.set(2048, 2048); // sharper shadow edges
    windowLight.layers.enable(WindowLight.layer); // this light also lights the haze
    scene.add(windowLight, windowLight.target);

    //OBJECTS
    scene.add(createGround());

    //THE ROOM
    scene.add(createSky());
    scene.add(createWall());
    scene.add(createBookshelf(0), createBookshelf(1));
    scene.add(createSmallBookshelf());
    scene.add(createCeiling());
    scene.add(createBookcase(0), createBookcase(1));

    //THE HAZE 
    const haze = createHaze();
    scene.add(haze, createLightBlocker());

    //DRAGON
    dragon = createDragon();
    dragon.position.set(Dragon.position.x, Dragon.position.y, Dragon.position.z);
    scene.add(dragon);

    //WIZARDS 
    setWizards(playingBooths);

    //CAMERA
    const camera = new THREE.PerspectiveCamera(Camera.fov, 2, Camera.near, Camera.far); // 2 is the canvas default aspect
    camera.position.set(Camera.position.x, Camera.position.y, Camera.position.z);
    camera.lookAt(Camera.lookAt.x, Camera.lookAt.y, Camera.lookAt.z);

    //RENDER PIPELINE scene -> glow -> haze -> screen
    const renderPipeline = new THREE.RenderPipeline(renderer);
    const scenePass = pass(scene, camera);
    const sceneColor = scenePass.getTextureNode('output');
    const glow = bloom(sceneColor, Spell.glowStrength, Spell.glowRadius, Spell.glowThreshold);

    haze.material.depthNode = scenePass.getTextureNode('depth').sample(screenUV); //the haze needs the depth buffer from the scene pass, to know where the wall and dragon are
    const hazeLayers = new THREE.Layers();
    hazeLayers.disableAll();
    hazeLayers.enable(WindowLight.layer); //prevent redrawing the room
    
    const hazePass = pass(scene, camera, { depthBuffer: false });
    hazePass.setLayers(hazeLayers);
    hazePass.setResolutionScale(WindowLight.haze.resolution);
    const rays = gaussianBlur(hazePass, uniform(WindowLight.haze.blur));

    renderPipeline.outputNode = sceneColor.add(glow).add(rays);

    const render = (time) => { // setAnimationLoop passes the time in milliseconds
        if (resizeRendererToDisplaySize(renderer)) {
            const canvas = renderer.domElement;
            camera.aspect = canvas.clientWidth / canvas.clientHeight;
            camera.updateProjectionMatrix();
        }

        // fade every spell back towards invisible, a little each frame
        Object.values(wizards).forEach(({ spell }) => {
            spell.material.opacity = THREE.MathUtils.lerp(spell.material.opacity, 0, Spell.fadeSpeed);
        });

        renderPipeline.render(); 

        Object.values(wizards).forEach(({ wizard }) => wizardBreath(wizard, time));
        dragonBreath(dragon, time);
        dragonFlap(dragon, time);
        Object.values(wizards).forEach((entry) => wizardSpell(entry, time));
    };

    await renderer.init();
    renderer.setAnimationLoop(render);

    return { scene, camera, renderer };
};

export const castSpell = (boothNumber) => {
    const entry = wizards[boothNumber];
    if (!entry) return;
    entry.spellStart = performance.now();

    setTimeout(() => {
           entry.spell.material.opacity = 1;
    }, 200);
};