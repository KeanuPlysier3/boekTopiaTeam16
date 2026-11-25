import * as THREE from 'three/webgpu';

//for glow effect
import { pass } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';

import { createGround } from './objects/ground';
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
    const light = new THREE.DirectionalLight(0xffffff, 4);
    light.position.set(0, 5, 12);
    light.target.position.set(Dragon.position.x, 0, Dragon.position.z); // the light points at the dragon
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048); 
    scene.add(light, light.target);

    // objects
    scene.add(createGround());

    // dragon
    dragon = createDragon();
    dragon.position.set(Dragon.position.x, Dragon.position.y, Dragon.position.z);
    scene.add(dragon);

    // wizards and spells
    setWizards(playingBooths);


    // Wizard.positions.forEach((position, index) => {
    //     const booth = index + 1; // positions are in booth order, left to right

    //     const wizard = createWizard();
    //     wizard.position.set(position.x, position.y, position.z);
    //     scene.add(wizard);

    //     const spell = createSpell(position, dragon.position);
    //     scene.add(spell);

    //     wizards[booth] = { wizard, spell };
    // });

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
    renderPipeline.outputNode = sceneColor.add(bloom(sceneColor, Spell.glowStrength, Spell.glowRadius, Spell.glowThreshold));

    const render = () => {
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
