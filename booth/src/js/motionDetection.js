//IMPORTS
import * as tf from '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgpu';
import '@tensorflow/tfjs-backend-webgl';
import * as poseDetection from '@tensorflow-models/pose-detection';

//GLOBALS
let detector = undefined;
let modelLoading = null; // promise, so the model only loads once
let video = undefined;
let canvas = undefined;
let ctx = undefined;
let onSpell = undefined;
let animationId = undefined;
let stream = undefined;
let running = false;
let frameCanvas = undefined;
let frameCtx = undefined;
const minScore = 0.2; //min certainity
let booth = undefined;
let hat = undefined;
const hats = {
    1: { src: 'images/hats/triangle.avif', lift: -0.3 },
    2: { src: 'images/hats/circle.avif',   lift: -0.3 },
    3: { src: 'images/hats/square.avif',   lift: -0.3 },
    4: { src: 'images/hats/diamond.avif',  lift: -0.6 },
};
const hatStyle = {
    width: 2.5,
    smoothing: 0.3,
};
let hatPosition = null;
const spell = {
    raisedMargin: 0.3,
    minStroke: 0.5,
    turnsNeeded: 2,
    turnTimeout: 1000,
    cooldown: 1000,
};
//STATE
const newArmState = () => ({
    start: null,
    peak: null,
    turns: 0,
    lastTurnAt: 0,
});
const spellState = {
    arms: { left: newArmState(), right: newArmState() },
    cooldownUntil: 0,
};

//GROUP: MODEL

//LOAD
export const loadModel = () => {
    modelLoading ??= createModel().catch(forgetModel);
    return modelLoading;
};

//BACKEND
const chooseBackend = async () => {
    try {
        if (await tf.setBackend('webgpu')) return;
    } catch (error) {
        // no WebGPU on this device
    }
    await tf.setBackend('webgl');
};

//CREATE
const createModel = async () => {
    await chooseBackend();
    await tf.ready();
    return poseDetection.createDetector(
        poseDetection.SupportedModels.MoveNet,
        {
            modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
            modelUrl: import.meta.env.BASE_URL + 'models/movenet/model.json', //LOCAL MODEL
        }
    );
};

//FORGET
const forgetModel = (error) => {
    modelLoading = null; // try again next round
    console.error('pose model failed:', error);
};

//GROUP: CAMERA

//START
export const motionDetection = async (spellCallback, boothNumber) => {
    onSpell = spellCallback;
    booth = boothNumber;
    running = true;

    //HAT
    await loadHat();

    //WEBCAM
    video = document.querySelector("video");
    const constraints = {
        audio: false,
        video: {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 }
        }
    };
    await getMedia(constraints);
    if (!running) return stopCamera();

    if (!stream) return;

    //FRAME CANVAS
    frameCanvas = document.createElement('canvas');
    frameCanvas.width = video.videoWidth;
    frameCanvas.height = video.videoHeight;
    frameCtx = frameCanvas.getContext('2d');

    //OVERLAY FOR DRAWING
    canvas = document.querySelector("#overlay__canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx = canvas.getContext("2d");

    //MODEL
    detector = await loadModel();
    if (!running) return stopSpellDetection();
    if (!detector) return; // loading failed, the tap button still works

    detect();

};

//STREAM
async function getMedia(constraints) {
    try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = stream;
        await new Promise(resolve => video.onloadedmetadata = resolve);
        await video.play();
    } catch (err) {
    }
}

//STOP
const stopCamera = () => {
    stream?.getTracks().forEach(track => track.stop());
    stream = undefined;
    if (video) video.srcObject = null;
};

//SHUTDOWN
export const stopSpellDetection = () => {
    running = false;
    if (animationId) cancelAnimationFrame(animationId);
    animationId = undefined;

    stopCamera();

    detector?.reset(); // forget the last player's pose, keep the model
    detector = undefined;

    resetSpell();
    spellState.cooldownUntil = 0;

    hat = undefined;
    hatPosition = null;
};

//GROUP: POSE TRACKING

//DETECT
const detect = async () => {
    if (!running) return;

    frameCtx.drawImage(video, 0, 0);
    const poses = await detector.estimatePoses(frameCanvas); //Get the keypoints
    if (!running) return;

    if (poses.length > 0) {
        drawHat(poses[0]);
        const left = measureArm(poses[0], 'left'); //POSES[0] -> ONLY ONE PERSON
        const right = measureArm(poses[0], 'right');

        const now = performance.now();
        updateSpell('left', left, now);
        updateSpell('right', right, now);
    }

    animationId = requestAnimationFrame(detect);
}

//KEYPOINTS
const drawKeypoints = (poses) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (poses.length === 0) return; // nobody in view

    ctx.fillStyle = "lime";
    poses[0].keypoints.forEach((keypoint) => {
        if (keypoint.score < minScore) return;
        ctx.beginPath();
        ctx.arc(keypoint.x, keypoint.y, 15, 0, Math.PI * 2);
        ctx.fill();
    });
}

//MEASURE
const measureArm = (pose, side) => {
    const shoulder = point(pose, side + '_shoulder');
    const elbow = point(pose, side + '_elbow');
    const wrist = point(pose, side + '_wrist');

    if ([shoulder, elbow, wrist].some((p) => p.score < minScore)) return null;

    const upperArm = Math.hypot(elbow.x - shoulder.x, elbow.y - shoulder.y); //UPPER ARM LENGTH

    return {
        shoulder, elbow, wrist, upperArm,
        raised: wrist.y <= shoulder.y + upperArm * spell.raisedMargin,
    };
};

//ARM
const drawArm = (arm) => {
    if (!arm) return;
    ctx.strokeStyle = performance.now() < spellState.cooldownUntil ? 'limegreen' // just cast a spell
        : arm.raised ? 'blue'                                                       // raised, now wave
            : 'yellow';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(arm.shoulder.x, arm.shoulder.y);
    ctx.lineTo(arm.elbow.x, arm.elbow.y);
    ctx.lineTo(arm.wrist.x, arm.wrist.y);
    ctx.stroke();
};

//GROUP: VECTOR MATH

//POINT
const point = (pose, name) => pose.keypoints.find((keypoint) => keypoint.name === name);

//DISTANCE
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

//SUBTRACT
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });

//DOT
const dot = (a, b) => a.x * b.x + a.y * b.y;

//GROUP: WIZARD HAT

//LOAD
const loadHat = async () => {
    if (!hats[booth]) return;
    const image = new Image();
    image.src = import.meta.env.BASE_URL + hats[booth].src;
    try {
        await image.decode();
        hat = image;
    } catch (error) {
        hat = undefined;
    }
};

//DRAW
const drawHat = (pose) => {
     ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!hat) return;

    const leftEar = point(pose, 'left_ear');
    const rightEar = point(pose, 'right_ear');
    const leftEye = point(pose, 'left_eye');
    const rightEye = point(pose, 'right_eye');
    if ([leftEar, rightEar, leftEye, rightEye].some((p) => p.score < minScore)) return; // head not visible enough

    const earWidth = dist(leftEar, rightEar);
    const angle = Math.atan2(leftEar.y - rightEar.y, leftEar.x - rightEar.x); // head tilt

    const target = {
        x: (leftEye.x + rightEye.x) / 2,                            // between the eyes
        y: (leftEye.y + rightEye.y) / 2 - earWidth * hats[booth].lift,
        width: earWidth * hatStyle.width,
        angle,
    };

    //SMOOTHING
    if (!hatPosition) hatPosition = { ...target };
    Object.keys(target).forEach((key) => {
        hatPosition[key] += (target[key] - hatPosition[key]) * hatStyle.smoothing;
    });

    //DRAW
    const { x, y, width } = hatPosition;
    const height = width * (hat.naturalHeight / hat.naturalWidth); // keep the image's shape
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(hatPosition.angle);
    ctx.drawImage(hat, -width / 2, -height, width, height);
    ctx.restore();
};

//GROUP: SPELL GESTURE

//UPDATE
const updateSpell = (side, arm, now) => {
    const wrist = arm && { x: arm.wrist.x, y: arm.wrist.y };

    //RAISED
    if (!arm || !arm.raised) {
        spellState.arms[side] = newArmState();
        return;
    }

    const state = spellState.arms[side];
    const size = arm.upperArm;

    if (!state.start || now - state.lastTurnAt > spell.turnTimeout) {
        Object.assign(state, newArmState(), { start: wrist, peak: wrist, lastTurnAt: now });
        return;
    }

    //STROKE
    if (dist(wrist, state.start) > dist(state.peak, state.start)) state.peak = wrist;

    //TURN LONG ENOUGH
    const strokeLong = dist(state.peak, state.start) >= spell.minStroke * size;
    const cameBack = dist(wrist, state.peak) >= spell.minStroke * size;
    const opposite = dot(sub(wrist, state.peak), sub(state.peak, state.start)) < 0; // pointing back

    if (strokeLong && cameBack && opposite) {
        state.turns++;
        state.lastTurnAt = now;
        state.start = state.peak;
        state.peak = wrist;
    }

    if (now < spellState.cooldownUntil) return; // still in cooldown

    //ENOUGHT TURNS
    if (state.turns >= spell.turnsNeeded) {
        resetSpell();
        spellState.cooldownUntil = now + spell.cooldown;
        spellCast(side);
    }
};

//CAST
const spellCast = (side) => {
    if (onSpell) onSpell(side);
};

//RESET
export const resetSpell = () => {
    spellState.arms.left = newArmState();
    spellState.arms.right = newArmState();
};
