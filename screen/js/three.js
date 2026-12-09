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
import { createPile } from './objects/pile';
import { createCeiling } from './objects/ceiling';
import { createHaze, createLightBlocker } from './objects/haze';
import { WindowLight } from './constants/windowLight';
import { resizeRendererToDisplaySize } from './helpers/resizeRenderer';
import { Colors } from './constants/colors';
import { createWizard } from './objects/wizard';
import { Wizard } from './constants/wizard';
import { createDragon } from './objects/dragon';
import { Dragon } from './constants/dragon';
import { createSpell, aimSpell, createAura, removeAura } from './objects/spell';
import { Spell } from './constants/spell';
import { Camera } from './constants/camera';
import { startFlight, updateFlight } from './objects/flight';
import { Flight } from './constants/flight';



const wizards = {};
let scene = null;  // kept here, so a new round can swap the wizards without rebuilding everything
let dragon = null;
let pile = []; // every book on the floor, with its position and shelf destination, for the spells later
const slots = { left: [], right: [] }; // the free gaps in each bookcase
let flying = []; // the books flying to their bookcase right now
let fadingAuras = []; // auras of books whose wizard already cast a newer spell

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

//DRAGON STATE
const dragonAnim = {
    state: 'flap',   // 'flap', 'waiting' or 'angry'
    flapStart: 0,    // when the normal sheet started, so it can continue where it stopped
    angryStart: 0,   // when the angry sheet started
    reactAt: 0,      // the dragon may not get angry before this moment
};

//SWAP SHEET
const setSheet = (dragon, texture) => {
    dragon.material.map = texture;
    dragon.material.needsUpdate = true; // tell three.js the image changed
};

//DRAGON SPRITE SHEET ANIMATION
const dragonFlap = (dragon, time) => {
    const { normal, angry } = dragon.userData.sheets;

    //ANGRY
    if (dragonAnim.state === 'angry') {
        const frame = Math.floor((time - dragonAnim.angryStart) / 1000 * Dragon.angryFps);
        if (frame < Dragon.angryFrames) {
            angry.offset.x = frame / Dragon.angryFrames;
            return;
        }
        // done: continue the normal sheet right after the frame where it stopped
        dragonAnim.state = 'flap';
        dragonAnim.flapStart = time - (Dragon.angryAfter + 1) / Dragon.fps * 1000;
        setSheet(dragon, normal);
    }

    //FLAP
    const frame = Math.floor((time - dragonAnim.flapStart) / 1000 * Dragon.fps) % Dragon.playedFrames;

    //WAITING
    if (dragonAnim.state === 'waiting' && time >= dragonAnim.reactAt && frame === Dragon.angryAfter + 1) { // frame 7 would show now
        dragonAnim.state = 'angry';
        dragonAnim.angryStart = time;
        angry.offset.x = 0;
        setSheet(dragon, angry);
        return;
    }

    normal.offset.x = frame / Dragon.frames;
}

//WIZARD SPELL ANIMATION
// casting: up to the pointing frame. pointing: held there until the book is in the case. lowering: the rest, then back
const wizardSpell = (entry, time) => {
    if (entry.spellStart === null) return; // not casting
    const sheet = entry.wizard.material.map;

    //CASTING AND POINTING
    if (entry.lowerStart === null) {
        const frame = Math.floor((time - entry.spellStart) / 1000 * Wizard.fps);
        sheet.offset.x = Math.min(frame, Wizard.pointFrame) / Wizard.frames;
        return;
    }

    //LOWERING
    const frame = Wizard.pointFrame + 1 + Math.floor((time - entry.lowerStart) / 1000 * Wizard.fps);
    if (frame >= Wizard.frames) {
        sheet.offset.x = 0; // back to the base position
        entry.spellStart = null;
        entry.lowerStart = null;
    } else {
        sheet.offset.x = frame / Wizard.frames;
    }
};

// removes the previous round's wizards and spells, and adds one per playing booth
export const setWizards = (playingBooths = []) => {
    if (!scene) return; // the scene isn't built yet: init() calls this itself

    for (const booth of Object.keys(wizards)) {
        const { wizard, spell, aura } = wizards[booth];
        if (aura) removeAura(aura);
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

        wizards[boothNumber] = { wizard, spell, spellStart: null, lowerStart: null, holdUntil: 0, book: null, aura: null, spellId: 0 };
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

    //WINDOW LIGHTING
    const light = new THREE.DirectionalLight(0xfff3e3, .7);
    light.position.set(0, 5, 12);
    light.target.position.set(Dragon.position.x, 0, Dragon.position.z); // the light points at the dragon
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048); 
    scene.add(light, light.target);

    
    const windowLight = new THREE.SpotLight(WindowLight.color, WindowLight.intensity);
    windowLight.position.set(WindowLight.position.x, WindowLight.position.y, WindowLight.position.z); 
    windowLight.angle = Math.PI / 6;         // CONE WIDTH
    windowLight.penumbra = 0.3;              // slightly soft edge on the cone
    windowLight.target.position.set(Dragon.position.x, 0, 4); 
    windowLight.castShadow = true;           // BLOCKED BY WALL 
    windowLight.shadow.mapSize.set(2048, 2048); //SHARPER SHADOWS
    windowLight.layers.enable(WindowLight.layer);
    scene.add(windowLight, windowLight.target);

    //OBJECTS
    scene.add(createGround());

    //THE ROOM
    scene.add(createSky());
    scene.add(createWall());
    scene.add(createBookshelf(0), createBookshelf(1));
    scene.add(createSmallBookshelf());
    scene.add(createCeiling());
    const leftCase = createBookcase(0);
    const rightCase = createBookcase(1);
    scene.add(leftCase, rightCase);
    slots.left = leftCase.userData.slots;
    slots.right = rightCase.userData.slots;

    //BOOK PILE
    pile = createPile();
    pile.forEach((book) => scene.add(book.mesh));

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
        Object.values(wizards).forEach((entry) => {
            if (time < entry.holdUntil) return; // still holding at full strength
            entry.spell.material.opacity = THREE.MathUtils.lerp(entry.spell.material.opacity, 0, Spell.fadeSpeed);
        });

        renderPipeline.render(); 

        Object.values(wizards).forEach(({ wizard }) => wizardBreath(wizard, time));
        dragonBreath(dragon, time);
        dragonFlap(dragon, time);
        Object.values(wizards).forEach((entry) => wizardSpell(entry, time));

        //FLYING BOOKS
        flying.forEach((book) => updateFlight(book, time));
        flying = flying.filter((book) => book.flight); // landed books drop out

        //BEAMS
        // every visible beam is rebuilt each frame, so it sways. while its book flies, it follows the book
        Object.values(wizards).forEach((entry) => {
            if (entry.spell.material.opacity < 0.01) return; // invisible: no need to rebuild
            const target = entry.book?.flight ? centreOf(entry.book) : entry.spell.userData.target;
            aimSpell(entry.spell, target, time);
        });

        //AURAS
        // the aura shines along with its beam, and is removed once the beam has faded
        Object.values(wizards).forEach((entry) => {
            if (!entry.aura) return;
            entry.aura.material.opacity = entry.spell.material.opacity * Spell.auraOpacity;
            if (time >= entry.holdUntil && entry.spell.material.opacity < 0.01) {
                removeAura(entry.aura);
                entry.aura = null;
            }
        });
        // an aura that lost its beam to a newer spell fades by itself
        fadingAuras.forEach((aura) => {
            aura.material.opacity = THREE.MathUtils.lerp(aura.material.opacity, 0, Spell.fadeSpeed);
            if (aura.material.opacity < 0.01) removeAura(aura);
        });
        fadingAuras = fadingAuras.filter((aura) => aura.parent);
    };

    await renderer.init();
    renderer.setAnimationLoop(render);

    return { scene, camera, renderer };
};

//NEXT BOOK
// the middle of a book, also for a leaning one: the box around the whole book, and its centre
const centreOf = (book) => new THREE.Box3().setFromObject(book.mesh).getCenter(new THREE.Vector3());

export const castSpell = (boothNumber) => {
    const entry = wizards[boothNumber];
    if (!entry) return;

    //THIS SPELL
    // a new spell from the same wizard takes over the beam: older spells may no longer fade it or lower the wand
    const id = ++entry.spellId;
    const release = () => {
        if (entry.spellId !== id) return; // a newer spell is running
        entry.holdUntil = 0;                   // the beam may start fading
        entry.lowerStart = performance.now();  // the wizard lowers the wand
    };

    //TARGET
    const book = pile.shift(); // take the next book out of the line, so the next spell gets the one after it
    aimSpell(entry.spell, book ? centreOf(book) : dragon.position); // no books left: aim at the dragon
    entry.book = book ?? null; // the beam follows this book while it flies

    //AURA
    if (entry.aura) fadingAuras.push(entry.aura); // the previous book's aura fades by itself
    entry.aura = book ? createAura(boothNumber, book.size) : null;
    if (entry.aura) book.mesh.add(entry.aura); // a child of the book: it moves and turns along with it
    entry.spellStart = performance.now();
    entry.lowerStart = null;
    entry.holdUntil = Infinity; // full strength until the book is in the case
    if (dragonAnim.state === 'flap') { // already waiting or angry: keep going
        dragonAnim.state = 'waiting';
        dragonAnim.reactAt = performance.now() + Dragon.reactDelay;
    }

    setTimeout(() => {
        entry.spell.material.opacity = 1;

        if (!book) { // no book to save: hold the beam for a moment, then let go
            setTimeout(release, Spell.hold);
            return;
        }

        //FLY
        setTimeout(() => {
            const slot = takeSlot(book.destination);
            if (!slot) { // every gap is full: the book disappears
                scene.remove(book.mesh);
                release();
                return;
            }
            startFlight(book, slot.position, slot.room, performance.now(), release);
            flying.push(book);
        }, Flight.delay);
    }, 200);
};

//TAKE SLOT
// a random free gap in the book's own bookcase, or in the other one if that is full
const takeSlot = (destination) => {
    const order = destination === 'left' ? ['left', 'right'] : ['right', 'left'];
    for (const side of order) {
        const free = slots[side];
        if (free.length === 0) continue;
        const [position] = free.splice(Math.floor(Math.random() * free.length), 1);
        return { position, room: side === 'left' ? 1 : -1 }; // the left case faces +x, the right one -x
    }
    return null;
};