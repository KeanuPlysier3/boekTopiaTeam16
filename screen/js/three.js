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

const wizardBreath = (wizard, time) => {
    const t = (Math.sin(time * 0.002) + 1) / 2; // wave from 0 to 1, slowly
    wizard.scale.y = Wizard.height * THREE.MathUtils.lerp(1, 1.03, t); // if t is 0, scale is 1; if t is 1, scale is 1.03
}

// the dragon breathes slower and deeper than the wizards, it's a big beast
const dragonBreath = (dragon, time) => {
    const t = (Math.sin(time * 0.0012) + 1) / 2; // wave from 0 to 1, about once every 5 seconds
    dragon.scale.y = Dragon.height * THREE.MathUtils.lerp(1, 1.04, t);
}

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

        const spell = createSpell(position, dragon.position);
        scene.add(spell);

        wizards[boothNumber] = { wizard, spell };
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

    // window light: moonlight from outside, behind the back wall, shining in through the windows
    // the wall casts a shadow, so only the light through the (transparent) windows reaches the room
    const windowLight = new THREE.SpotLight(WindowLight.color, WindowLight.intensity);
    windowLight.position.set(WindowLight.position.x, WindowLight.position.y, WindowLight.position.z); // outside, high above and behind the wall
    windowLight.angle = Math.PI / 6;         // how wide the cone is: wide enough to cover all windows
    windowLight.penumbra = 0.3;              // slightly soft edge on the cone
    windowLight.target.position.set(Dragon.position.x, 0, 4); // the floor in the middle of the room, where the rays now land
    windowLight.castShadow = true;           // the wall and the dragon block this light
    windowLight.shadow.mapSize.set(2048, 2048); // sharper shadow edges
    windowLight.layers.enable(WindowLight.layer); // this light also lights the haze
    scene.add(windowLight, windowLight.target);

    // objects
    scene.add(createGround());

    // the room: sky, back wall and bookshelves (flat colours for now, textures come later)
    scene.add(createSky());
    scene.add(createWall());
    scene.add(createBookshelf(0), createBookshelf(1));
    scene.add(createSmallBookshelf());
    scene.add(createCeiling());
    scene.add(createBookcase(0), createBookcase(1)); // filled bookcases on both sides: remove this line (and the import) to take them out
    // visible moonlight rays: haze in the room, and an invisible wall above the real one so light only comes in through the windows
    const haze = createHaze();
    scene.add(haze, createLightBlocker());

    // dragon
    dragon = createDragon();
    dragon.position.set(Dragon.position.x, Dragon.position.y, Dragon.position.z);
    scene.add(dragon);

    // wizards and spells
    setWizards(playingBooths);

    // camera
    const camera = new THREE.PerspectiveCamera(Camera.fov, 2, Camera.near, Camera.far); // 2 is the canvas default aspect
    camera.position.set(Camera.position.x, Camera.position.y, Camera.position.z);
    camera.lookAt(Camera.lookAt.x, Camera.lookAt.y, Camera.lookAt.z);

    // GLOW: instead of drawing straight to the screen, every frame goes through these steps
    // 1. pass() draws the scene into a hidden texture instead of the canvas. the texture keeps
    //    brightness above 1, so the spells (brightness 3) stay brighter than everything else (1)

    // 2. bloom() keeps only the pixels brighter than glowThreshold (the spells), blurs them outward

    //    (glowRadius: how far) and scales the result (glowStrength: how bright): an image of only the glow
    // 3. .add() lays that glow image on top of the normal scene, pixel by pixel

    // 4. renderPipeline.render() (in render) shows the combined image on the canvas,
    //    converting the colours back to what the screen can show

    const renderPipeline = new THREE.RenderPipeline(renderer);
    const scenePass = pass(scene, camera);
    const sceneColor = scenePass.getTextureNode('output');
    const glow = bloom(sceneColor, Spell.glowStrength, Spell.glowRadius, Spell.glowThreshold);

    // RAYS: a second pass draws only the haze (its own layer), at low resolution, then it gets blurred
    // and laid on top as well. the scene's depth tells the haze where walls and objects are, so it stops there
    haze.material.depthNode = scenePass.getTextureNode('depth').sample(screenUV);
    const hazeLayers = new THREE.Layers();
    hazeLayers.disableAll();
    hazeLayers.enable(WindowLight.layer);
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

        renderPipeline.render(); // renders the scene with the glow

        Object.values(wizards).forEach(({ wizard }) => wizardBreath(wizard, time));
        dragonBreath(dragon, time);
    };

    await renderer.init();
    renderer.setAnimationLoop(render);

    return { scene, camera, renderer };
};

export const castSpell = (boothNumber) => {
    const entry = wizards[boothNumber];
    if (!entry) return; // the scene isn't ready yet, or there's no wizard for this booth
    entry.spell.material.opacity = 1;
};
