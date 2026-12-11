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
import { createBookcase, removeBookcase } from './objects/bookcase';
import { createPile, removePile } from './objects/pile';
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
let scene = null; 
let dragon = null;
let pile = []; // the books still waiting to be saved: a spell takes the first one
let books = []; // every book of this round, also the ones already saved
let bookcases = [];
const slots = { left: [], right: [] };
let flying = [];
let fadingAuras = [];

//LIBRARY
const buildLibrary = () => {
    bookcases = [createBookcase(0), createBookcase(1)];
    scene.add(...bookcases);
    slots.left = bookcases[0].userData.slots;
    slots.right = bookcases[1].userData.slots;

    books = createPile();
    pile = [...books]; // a copy: shift() empties this one, books keeps them all
    books.forEach((book) => scene.add(book.mesh));
};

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

//SHOW FRAME
// frame 0–11 is the top row, 12–21 the bottom row
const showFrame = (sheet, frame) => {
    const column = frame % Dragon.columns;
    const row = Math.floor(frame / Dragon.columns);
    sheet.offset.x = column / Dragon.columns;
    sheet.offset.y = 1 - (row + 1) / Dragon.rows; // three.js counts from the bottom of the image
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
    const frame = Math.floor((time - dragonAnim.flapStart) / 1000 * Dragon.fps) % Dragon.frames;

    //WAITING
    if (dragonAnim.state === 'waiting' && time >= dragonAnim.reactAt && frame === Dragon.angryAfter + 1) { // the frame after angryAfter would show now
        dragonAnim.state = 'angry';
        dragonAnim.angryStart = time;
        angry.offset.x = 0;
        setSheet(dragon, angry);
        return;
    }

    showFrame(normal, frame);
}

//WIZARD SPELL ANIMATION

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

    //BOOKCASES AND BOOK PILE
    buildLibrary();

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

        //FLYING 
        flying.forEach((book) => updateFlight(book, time));
        flying = flying.filter((book) => book.flight); // landed books flight object is deleted so they are no longer flying

        //BEAMS
        Object.values(wizards).forEach((entry) => {
            if (entry.spell.material.opacity < 0.01) return; // invisible: no need to rebuild
            const target = entry.book?.flight ? centreOf(entry.book) : entry.spell.userData.target;
            aimSpell(entry.spell, target, time);
        });

        //AURAS
        Object.values(wizards).forEach((entry) => {
            if (!entry.aura) return;
            entry.aura.material.opacity = entry.spell.material.opacity * Spell.auraOpacity;
            if (time >= entry.holdUntil && entry.spell.material.opacity < 0.01) {
                removeAura(entry.aura);
                entry.aura = null;
            }
        });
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
const centreOf = (book) => new THREE.Box3().setFromObject(book.mesh).getCenter(new THREE.Vector3());

//RESET SCENE
export const resetScene = () => {
    if (!scene) return; // the scene isn't built yet

    Object.values(wizards).forEach((entry) => {
        if (entry.aura) removeAura(entry.aura);
        entry.aura = null;
        entry.book = null;
    });
    fadingAuras.forEach(removeAura);
    fadingAuras = [];
    flying = [];

    bookcases.forEach(removeBookcase);
    removePile(books);
    buildLibrary();
};

//RELEASE SPELL
const releaseSpell = (entry, id) => {
    if (entry.spellId !== id) return; // a newer spell is running
    entry.holdUntil = 0;                   // the beam may start fading
    entry.lowerStart = performance.now();  // the wizard lowers the wand
};

// onSaved runs when the book is in a bookcase, so host.js can tell the server
export const castSpell = (boothNumber, onSaved = () => {}) => {
    const entry = wizards[boothNumber];
    if (!entry) return;

    //THIS SPELL
    const id = ++entry.spellId;

    //TARGET
    const book = pile.shift(); 
    aimSpell(entry.spell, book ? centreOf(book) : dragon.position);
    entry.book = book ?? null;

    //AURA
    if (entry.aura) fadingAuras.push(entry.aura);
    entry.aura = book ? createAura(boothNumber, book.size) : null;

    if (entry.aura) book.mesh.add(entry.aura); //AURA AS CHILD OF BOOK

    entry.spellStart = performance.now();
    entry.lowerStart = null;
    entry.holdUntil = Infinity; //TILL BOOK IN CASE OR NO BOOK

    if (dragonAnim.state === 'flap') { // already waiting or angry: keep going
        dragonAnim.state = 'waiting';
        dragonAnim.reactAt = performance.now() + Dragon.reactDelay;
    }

    setTimeout(showBeam, 200, entry, id, book, onSaved); 
};

//SHOW BEAM
const showBeam = (entry, id, book, onSaved) => {
    entry.spell.material.opacity = 1;

    if (!book) { // no book to save: hold the beam for a moment, then let go
        setTimeout(releaseSpell, Spell.hold, entry, id);
        return;
    }
    setTimeout(flyBook, Flight.delay, entry, id, book, onSaved);
};

//FLY
const flyBook = (entry, id, book, onSaved) => {
    const slot = takeSlot(book.destination);
    if (!slot) { // every gap is full: the book disappears
        scene.remove(book.mesh);
        bookLanded(entry, id, onSaved); 
        return;
    }
    startFlight(book, slot.position, slot.room, performance.now(), bookLanded, entry, id, onSaved);
    flying.push(book);
};

//LANDED
const bookLanded = (entry, id, onSaved) => {
    releaseSpell(entry, id);
    onSaved();
};

//TAKE SLOT
const takeSlot = (destination) => {
    const order = destination === 'left' ? ['left', 'right'] : ['right', 'left'];
    for (const side of order) {
        const free = slots[side];
        if (free.length === 0) continue;//skip to the next side
        const [position] = free.splice(Math.floor(Math.random() * free.length), 1);
        return { position, room: side === 'left' ? 1 : -1 }; // the left case faces +x, the right one -x
    }
    return null;
};