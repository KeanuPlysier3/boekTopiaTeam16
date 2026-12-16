//IMPORTS
import * as THREE from 'three/webgpu';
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
import { WINDOW_LIGHT } from './constants/windowLight';
import { resizeRendererToDisplaySize } from './helpers/resizeRenderer';
import { COLORS } from './constants/colors';
import { createWizard } from './objects/wizard';
import { WIZARD } from './constants/wizard';
import { createDragon } from './objects/dragon';
import { DRAGON } from './constants/dragon';
import { createSpell, aimSpell, createAura, removeAura } from './objects/spell';
import { SPELL } from './constants/spell';
import { CAMERA } from './constants/camera';
import { startFlight, updateFlight } from './objects/flight';
import { FLIGHT } from './constants/flight';

//GLOBALS
const wizards = {};
let scene = null;
let dragon = null;
let pile = [];
let books = [];
let bookcases = [];
const slots = { left: [], right: [] };
let flying = [];
let fadingAuras = [];

const dragonAnim = {
    state: 'flap', // 'flap', 'waiting' or 'angry'
    flapStart: 0,
    angryStart: 0,
    reactAt: 0,
    lastFrame: -1,
};
 
let flapListener = () => {};
let jumpListener = () => {};
let roarListener = () => {};
let explodeListener = () => {};

//GROUP: SCENE SETUP

//LISTENER
export const setExplodeListener = (listener) => {
    explodeListener = listener;
};

//LISTENER
export const setRoarListener = (listener) => {
    roarListener = listener;
};

//LISTENER
export const setJumpListener = (listener) => {
    jumpListener = listener;
};

//LISTENER
export const setFlapListener = (listener) => {
  flapListener = listener;
};

//INIT
export const init = async (playingBooths=[]) => {
    const canvas = document.querySelector('#c');

    const renderer = new THREE.WebGPURenderer({
        canvas,
        alpha: true,
        antialias: true
    });

    renderer.shadowMap.enabled = true;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(COLORS.background);

    //WINDOW LIGHTING
    const light = new THREE.DirectionalLight(0xfff3e3, .7);
    light.position.set(0, 5, 12);
    light.target.position.set(DRAGON.position.x, 0, DRAGON.position.z);
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    scene.add(light, light.target);

    const windowLight = new THREE.SpotLight(WINDOW_LIGHT.color, WINDOW_LIGHT.intensity);
    windowLight.position.set(WINDOW_LIGHT.position.x, WINDOW_LIGHT.position.y, WINDOW_LIGHT.position.z);
    windowLight.angle = Math.PI / 6; // cone width
    windowLight.penumbra = 0.3;
    windowLight.target.position.set(DRAGON.position.x, 0, 4);
    windowLight.castShadow = true; // blocked by the wall
    windowLight.shadow.mapSize.set(2048, 2048); // sharper shadows
    windowLight.layers.enable(WINDOW_LIGHT.layer);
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
    dragon.position.set(DRAGON.position.x, DRAGON.position.y, DRAGON.position.z);
    scene.add(dragon);

    //WIZARDS
    setWizards(playingBooths);

    //CAMERA
    const camera = new THREE.PerspectiveCamera(CAMERA.fov, 2, CAMERA.near, CAMERA.far);
    camera.position.set(CAMERA.position.x, CAMERA.position.y, CAMERA.position.z);
    camera.lookAt(CAMERA.lookAt.x, CAMERA.lookAt.y, CAMERA.lookAt.z);

    const renderPipeline = new THREE.RenderPipeline(renderer);
    const scenePass = pass(scene, camera);
    const sceneColor = scenePass.getTextureNode('output');
    const glow = bloom(sceneColor, SPELL.glowStrength, SPELL.glowRadius, SPELL.glowThreshold);

    haze.material.depthNode = scenePass.getTextureNode('depth').sample(screenUV);
    const hazeLayers = new THREE.Layers();
    hazeLayers.disableAll();
    hazeLayers.enable(WINDOW_LIGHT.layer); // do not redraw the room

    const hazePass = pass(scene, camera, { depthBuffer: false });
    hazePass.setLayers(hazeLayers);
    hazePass.setResolutionScale(WINDOW_LIGHT.haze.resolution);
    const rays = gaussianBlur(hazePass, uniform(WINDOW_LIGHT.haze.blur));

    renderPipeline.outputNode = sceneColor.add(glow).add(rays);

    const render = (time) => {
        if (resizeRendererToDisplaySize(renderer)) {
            const canvas = renderer.domElement;
            camera.aspect = canvas.clientWidth / canvas.clientHeight;
            camera.updateProjectionMatrix();
        }

        Object.values(wizards).forEach((entry) => {
            if (time < entry.holdUntil) return;
            entry.spell.material.opacity = THREE.MathUtils.lerp(entry.spell.material.opacity, 0, SPELL.fadeSpeed);
        });

        renderPipeline.render();

        Object.values(wizards).forEach(({ wizard }) => wizardBreath(wizard, time));
        dragonBreath(dragon, time);
        dragonFlap(dragon, time);
        Object.values(wizards).forEach((entry) => wizardSpell(entry, time));
        Object.values(wizards).forEach((entry) => wizardFail(entry, time));
        Object.values(wizards).forEach((entry) => wizardJump(entry, time));

        //FLYING
        flying.forEach((book) => updateFlight(book, time));
        flying = flying.filter((book) => book.flight);

        //BEAMS
        Object.values(wizards).forEach((entry) => {
            if (entry.spell.material.opacity < 0.01) return;
            const target = entry.book?.flight ? centreOf(entry.book) : entry.spell.userData.target;
            aimSpell(entry.spell, target, time);
        });

        //AURAS
        Object.values(wizards).forEach((entry) => {
            if (!entry.aura) return;
            entry.aura.material.opacity = entry.spell.material.opacity * SPELL.auraOpacity;
            if (time >= entry.holdUntil && entry.spell.material.opacity < 0.01) {
                removeAura(entry.aura);
                entry.aura = null;
            }
        });
        fadingAuras.forEach((aura) => {
            aura.material.opacity = THREE.MathUtils.lerp(aura.material.opacity, 0, SPELL.fadeSpeed);
            if (aura.material.opacity < 0.01) removeAura(aura);
        });
        fadingAuras = fadingAuras.filter((aura) => aura.parent);
    };

    await renderer.init();
    renderer.setAnimationLoop(render);

    return { scene, camera, renderer };
};

//WIZARDS
export const setWizards = (playingBooths = []) => {
    if (!scene) return;

    for (const booth of Object.keys(wizards)) {
        const { wizard, spell, aura } = wizards[booth];
        if (aura) removeAura(aura);
        scene.remove(wizard, spell);
        spell.geometry.dispose();
        spell.material.dispose();
        delete wizards[booth];
    }

    playingBooths.forEach((boothNumber) => {
        const position = WIZARD.positions[boothNumber - 1];
        if (!position) return;
        const wizard = createWizard(boothNumber);
        wizard.position.set(position.x, position.y, position.z);
        scene.add(wizard);

        const spell = createSpell(boothNumber, position, dragon.position);
        scene.add(spell);

        wizards[boothNumber] = { wizard, spell, spellStart: null, lowerStart: null, holdUntil: 0, book: null, aura: null, spellId: 0, baseX: position.x, baseY: position.y, baseScaleX: 0, failStart: null, failFrame: -1, normalMap: null, normalScaleX: 0, jumpStart: null, nextJump: performance.now() + randomJumpDelay() };
    });
};

//LIBRARY
const buildLibrary = () => {
    bookcases = [createBookcase(0), createBookcase(1)];
    scene.add(...bookcases);
    slots.left = bookcases[0].userData.slots;
    slots.right = bookcases[1].userData.slots;

    books = createPile();
    pile = [...books];
    books.forEach((book) => scene.add(book.mesh));
};

//RESET
export const resetScene = () => {
    if (!scene) return;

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

//GROUP: WIZARD ANIMATION

//WIZARD
const wizardBreath = (wizard, time) => {
    const t = (Math.sin(time * 0.002) + 1) / 2;
    wizard.scale.y = WIZARD.height * THREE.MathUtils.lerp(1, 1.03, t);
}

//JUMP
const wizardJump = (entry, time) => {
    const { wizard } = entry;

    //WAITING
    if (entry.jumpStart === null) {
        if (time < entry.nextJump || entry.spellStart !== null || entry.failStart !== null) return; // never during a spell
        entry.jumpStart = time;
        entry.baseScaleX = wizard.scale.x;
        jumpListener();
    }

    //SPELL INTERRUPTS
    const progress = (time - entry.jumpStart) / WIZARD.jumpTime;
    const interrupted = entry.spellStart !== null;
    if (progress >= 1 || interrupted) {
        endJump(entry, time);
        return;
    }

    //KEYFRAMES
    const next = nextJumpFrame(progress);
    const [fromAt, fromX, fromY, fromLift] = WIZARD.jumpFrames[next - 1];
    const [toAt, toX, toY, toLift] = WIZARD.jumpFrames[next];
    const t = (progress - fromAt) / (toAt - fromAt);
    const eased = (1 - Math.cos(t * Math.PI)) / 2;
    const squashX = THREE.MathUtils.lerp(fromX, toX, eased);
    const squashY = THREE.MathUtils.lerp(fromY, toY, eased);
    const lift = THREE.MathUtils.lerp(fromLift, toLift, eased);

    //APPLY
    wizard.scale.x = entry.baseScaleX * squashX;
    const breathY = wizard.scale.y;
    wizard.scale.y = breathY * squashY;
    wizard.position.y = entry.baseY + lift * WIZARD.jumpHeight + (wizard.scale.y - breathY) / 2; // feet stay down
};

//END
const endJump = (entry, time) => {
    entry.wizard.scale.x = entry.baseScaleX;
    entry.wizard.position.y = entry.baseY;
    entry.jumpStart = null;
    entry.nextJump = time + randomJumpDelay();
};

//FRAME
const nextJumpFrame = (progress) => {
    let next = 1;
    while (WIZARD.jumpFrames[next][0] <= progress) next++;
    return next;
};

//DELAY
const randomJumpDelay = () => WIZARD.jumpMin + Math.random() * (WIZARD.jumpMax - WIZARD.jumpMin);

//CASTING
const wizardSpell = (entry, time) => {
    if (entry.spellStart === null) return; // not casting
    const sheet = entry.wizard.material.map;

    //CASTING AND POINTING
    if (entry.lowerStart === null) {
        const frame = Math.floor((time - entry.spellStart) / 1000 * WIZARD.fps);
        sheet.offset.x = Math.min(frame, WIZARD.pointFrame) / WIZARD.frames;
        return;
    }

    //LOWERING
    const frame = WIZARD.pointFrame + 1 + Math.floor((time - entry.lowerStart) / 1000 * WIZARD.fps);
    if (frame >= WIZARD.frames) {
        sheet.offset.x = 0;
        entry.spellStart = null;
        entry.lowerStart = null;
    } else {
        sheet.offset.x = frame / WIZARD.frames;
    }
};

//FAILING
const wizardFail = (entry, time) => {
    if (entry.failStart === null) return;

    const frame = Math.floor((time - entry.failStart) / 1000 * WIZARD.explodeFps);
    if (frame >= WIZARD.explodeFrames) {
        endFail(entry, time);
        return;
    }

    entry.wizard.userData.explode.offset.x = frame / WIZARD.explodeFrames;
    if (frame >= WIZARD.explodeFrame && entry.failFrame < WIZARD.explodeFrame) explodeListener();
    entry.failFrame = frame;
};

//END
const endFail = (entry, time) => {
    const { wizard } = entry;
    setWizardSheet(wizard, entry.normalMap);
    wizard.scale.x = entry.normalScaleX;
    wizard.position.x = entry.baseX;
    entry.failStart = null;
    entry.nextJump = time + randomJumpDelay();
};

//SHEET
const setWizardSheet = (wizard, texture) => {
    wizard.material.map = texture;
    wizard.material.needsUpdate = true;
};

//DRAGON
const dragonBreath = (dragon, time) => {
    const t = (Math.sin(time * 0.0012) + 1) / 2;
    dragon.scale.y = DRAGON.height * THREE.MathUtils.lerp(1, 1.04, t);
}

//FLAP
const dragonFlap = (dragon, time) => {
    const { normal, angry } = dragon.userData.sheets;

    //ANGRY
    if (dragonAnim.state === 'angry') {
        const frame = Math.floor((time - dragonAnim.angryStart) / 1000 * DRAGON.angryFps);
        if (frame < DRAGON.angryFrames) {
            angry.offset.x = frame / DRAGON.angryFrames;
            return;
        }
        dragonAnim.state = 'flap';
        dragonAnim.flapStart = time; // the angry sheet ends on normal frame 21, so the flap continues at frame 0
        setSheet(dragon, normal);
    }

    //FLAP
    const frame = Math.floor((time - dragonAnim.flapStart) / 1000 * DRAGON.fps) % DRAGON.frames;

    //WAITING
    if (dragonAnim.state === 'waiting' && time >= dragonAnim.reactAt && frame === DRAGON.angryAfter) {
        dragonAnim.state = 'angry';
        dragonAnim.angryStart = time;
        angry.offset.x = 0;
        setSheet(dragon, angry);
        roarListener();
        return;
    }

    if (frame !== dragonAnim.lastFrame && frame === DRAGON.pushFrame) flapListener();
    dragonAnim.lastFrame = frame;

    showFrame(normal, frame);
}

//SHEET
const setSheet = (dragon, texture) => {
    dragon.material.map = texture;
    dragon.material.needsUpdate = true;
};

//FRAME
const showFrame = (sheet, frame) => {
    const column = frame % DRAGON.columns;
    const row = Math.floor(frame / DRAGON.columns);
    sheet.offset.x = column / DRAGON.columns;
    sheet.offset.y = 1 - (row + 1) / DRAGON.rows;
};

//GROUP: SPELL CASTING

//CAST
export const castSpell = (boothNumber, onSaved = () => {}) => {
    const entry = wizards[boothNumber];
    if (!entry) return;

    if (entry.failStart !== null) endFail(entry, performance.now());

    //THIS SPELL
    const id = ++entry.spellId;

    //TARGET
    const book = pile.shift();
    aimSpell(entry.spell, book ? centreOf(book) : dragon.position);
    entry.book = book ?? null;

    //AURA
    if (entry.aura) fadingAuras.push(entry.aura);
    entry.aura = book ? createAura(boothNumber, book.size) : null;

    if (entry.aura) book.mesh.add(entry.aura);

    entry.spellStart = performance.now();
    entry.lowerStart = null;
    entry.holdUntil = Infinity;

    if (dragonAnim.state === 'flap') {
        dragonAnim.state = 'waiting';
        dragonAnim.reactAt = performance.now() + DRAGON.reactDelay;
    }

    setTimeout(showBeam, 200, entry, id, book, onSaved);
};

export const failSpell = (boothNumber) => {
    const entry = wizards[boothNumber];
    if (!entry || entry.spellStart !== null || entry.failStart !== null) return;

    const { wizard } = entry;
    const explode = wizard.userData.explode;
    if (!wizard.userData.explodeScaleX) return; // sheet not loaded yet

    if (entry.jumpStart !== null) endJump(entry, performance.now());

    entry.normalMap = wizard.material.map;
    entry.normalScaleX = wizard.scale.x;
    setWizardSheet(wizard, explode);
    wizard.scale.x = wizard.userData.explodeScaleX;
    wizard.position.x = entry.baseX + WIZARD.explodeShift[boothNumber - 1];

    explode.offset.x = 0;
    entry.failStart = performance.now();
    entry.failFrame = -1;
};

//BEAM
const showBeam = (entry, id, book, onSaved) => {
    entry.spell.material.opacity = 1;

    if (!book) {
        setTimeout(releaseSpell, SPELL.hold, entry, id);
        return;
    }
    setTimeout(flyBook, FLIGHT.delay, entry, id, book, onSaved);
};

//FLY
const flyBook = (entry, id, book, onSaved) => {
    const slot = takeSlot(book.destination);
    if (!slot) {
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

//RELEASE
const releaseSpell = (entry, id) => {
    if (entry.spellId !== id) return;
    entry.holdUntil = 0;
    entry.lowerStart = performance.now();
};

//SLOT
const takeSlot = (destination) => {
    const order = destination === 'left' ? ['left', 'right'] : ['right', 'left'];
    for (const side of order) {
        const free = slots[side];
        if (free.length === 0) continue;
        const [position] = free.splice(Math.floor(Math.random() * free.length), 1);
        return { position, room: side === 'left' ? 1 : -1 };
    }
    return null;
};

//CENTRE
const centreOf = (book) => new THREE.Box3().setFromObject(book.mesh).getCenter(new THREE.Vector3());
