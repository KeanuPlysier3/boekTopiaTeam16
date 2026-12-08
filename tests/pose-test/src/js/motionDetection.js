import * as tf from '@tensorflow/tfjs-core';
// Add the WebGPU backend to the global backend registry.
import '@tensorflow/tfjs-backend-webgpu';
import '@tensorflow/tfjs-backend-webgl';

import * as poseDetection from '@tensorflow-models/pose-detection';


let detector = undefined;
let video = undefined;
let canvas = undefined;
let ctx = undefined;
let onSpell = undefined; // the function to call once per cast spell, handed in by the Vue component
let onStats = undefined; // the function that gets the live numbers every frame, so they can be tuned on screen
let animationId = undefined; // the requestAnimationFrame id, so it can be cancelled when the component is destroyed
let stream = undefined; // the camera stream, so it can be stopped
let running = false; // false stops the detect loop, even mid-frame
// Safari on iPad has a known bug: a <video> handed straight to the GPU (WebGPU/WebGL) arrives upside down,
// so MoveNet measured people upside down. copying each frame onto a normal 2D canvas first avoids that bug,
// so MoveNet always measures this canvas, never the video itself
let frameCanvas = undefined;
let frameCtx = undefined;
let backend = ''; // which backend tf ended up using, shown on screen
let lastFrame = 0; // when the previous frame was measured (ms), for the fps

const minScore = 0.2; //min certainity

// the thresholds for recognising a spell, in one place so they can be tuned by feel
// the gesture: arm up (wrist about shoulder height or higher), then wave back and forth in any direction
export const spell = {
    raisedMargin: 0.3,  // the wrist may be this far below the shoulder and still count as raised, in upper-arm lengths
    minStroke: 0.5,     // how far one stroke must go before a turn counts, in upper-arm lengths
    turnsNeeded: 2,     // there, back, there = 2 turns
    turnTimeout: 1000,  // ms: no new turn in time, the count starts over
    cooldown: 1000,
};


//spell memory, per arm
const newArmState = () => ({
    start: null,    // where the current stroke started
    peak: null,     // the farthest point of the current stroke
    turns: 0,       // how many times the hand turned back
    lastTurnAt: 0,  // when the last turn (or the start) happened (ms)
});

const spellState = {
    arms: { left: newArmState(), right: newArmState() },
    cooldownUntil: 0, // no new spell before this moment (ms)
};


export const motionDetection = async (spellCallback, statsCallback) => {
    onSpell = spellCallback;
    onStats = statsCallback;
    running = true;

    //the backend
    const success = await tf.setBackend('webgpu') || await tf.setBackend('webgl');

    await tf.ready();
    backend = tf.getBackend();
    if (!running) return; // stopped while starting up


    //the webcam, playing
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
    if (!running) return stopCamera(); // stopped while the camera was starting

    if (!stream) return; // no camera

    // the hidden canvas every camera frame is copied onto, the same size as the camera image
    frameCanvas = document.createElement('canvas');
    frameCanvas.width = video.videoWidth;
    frameCanvas.height = video.videoHeight;
    frameCtx = frameCanvas.getContext('2d');

    //the overlay gets the same size in pixels as the video, so keypoint x/y can be drawn as they are
    canvas = document.querySelector("#overlay__canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx = canvas.getContext("2d");


    detector = await poseDetection.createDetector(
        poseDetection.SupportedModels.MoveNet,
        {
            modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
            modelUrl: import.meta.env.BASE_URL + 'models/movenet/model.json', // local copy, no internet needed
        }
    );
    if (!running) return stopSpellDetection(); // stopped while the model was loading

    detect();


};


// turns the camera off: clearing srcObject alone keeps it running
const stopCamera = () => {
    stream?.getTracks().forEach(track => track.stop());
    stream = undefined;
    if (video) video.srcObject = null;
};

// undoes everything motionDetection set up, safe to call at any moment
export const stopSpellDetection = () => {
    running = false;
    if (animationId) cancelAnimationFrame(animationId);
    animationId = undefined;

    stopCamera();

    detector?.dispose(); // frees the model's memory
    detector = undefined;

    spellState.arms.left = newArmState();
    spellState.arms.right = newArmState();
    spellState.cooldownUntil = 0;
};

async function getMedia(constraints) {
    try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = stream;
        await new Promise(resolve => video.onloadedmetadata = resolve);
        await video.play();
    } catch (err) {
        // no camera, or access refused
    }
}


const detect = async () => {
    if (!running) return; // stopped before this frame started

    frameCtx.drawImage(video, 0, 0); // copy the frame onto the 2D canvas, see the Safari bug at the top
    const poses = await detector.estimatePoses(frameCanvas);
    if (!running) return; // stopped while estimatePoses was busy

    drawKeypoints(poses);

    const now = performance.now(); // ms since the page loaded
    const fps = lastFrame ? 1000 / (now - lastFrame) : 0;
    lastFrame = now;

    let left = null;
    let right = null;
    if (poses.length > 0) {
        left = measureArm(poses[0], 'left');
        right = measureArm(poses[0], 'right');
        drawArm(left);
        drawArm(right);

        updateSpell('left', left, now);
        updateSpell('right', right, now);
    }

    sendStats(fps, left, right);

    animationId = requestAnimationFrame(detect);
}

// a green circle on every keypoint the model is reasonably sure about
const drawKeypoints = (poses) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // wipe the previous frame's dots
    if (poses.length === 0) return; // nobody in view

    ctx.fillStyle = "lime";
    poses[0].keypoints.forEach((keypoint) => {
        if (keypoint.score < minScore) return;
        ctx.beginPath();
        ctx.arc(keypoint.x, keypoint.y, 15, 0, Math.PI * 2); // a full circle, radius 15 px
        ctx.fill();
    });
}

// finds a keypoint by its name, e.g. 'left_wrist'
const point = (pose, name) => pose.keypoints.find((keypoint) => keypoint.name === name);


const measureArm = (pose, side) => {
    //capure points
    const shoulder = point(pose, side + '_shoulder');
    const elbow = point(pose, side + '_elbow');
    const wrist = point(pose, side + '_wrist');

    if ([shoulder, elbow, wrist].some((p) => p.score < minScore)) return null; // if any of the points are not visible enough, return null

    const upperArm = Math.hypot(elbow.x - shoulder.x, elbow.y - shoulder.y); // the ruler: everything is measured in upper-arm lengths, so it doesn't matter how far the player stands

    return {
        shoulder, elbow, wrist, upperArm,
        raised: wrist.y <= shoulder.y + upperArm * spell.raisedMargin, // wrist around shoulder height or higher (y grows downwards)
    };
};

// small helpers for points: the distance between two points, the step from one to the other, and the dot product
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
const dot = (a, b) => a.x * b.x + a.y * b.y; // below 0: the two steps point (roughly) opposite ways

// draws line between shoulder, elbow and wrist.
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


const updateSpell = (side, arm, now) => {
    const wrist = arm && { x: arm.wrist.x, y: arm.wrist.y }; // a copy, so the stored points don't change with the next frame

    // 1. RAISED: only a raised arm counts, lowering the arm starts over
    if (!arm || !arm.raised) {
        spellState.arms[side] = newArmState();
        return;
    }

    const state = spellState.arms[side];
    const size = arm.upperArm; // the ruler, so it doesn't matter how far the player stands

    // a new wave starts here: the arm just went up, or the last turn was too long ago
    if (!state.start || now - state.lastTurnAt > spell.turnTimeout) {
        Object.assign(state, newArmState(), { start: wrist, peak: wrist, lastTurnAt: now });
        return;
    }

    // 2. STROKE: remember the farthest point from the start
    if (dist(wrist, state.start) > dist(state.peak, state.start)) state.peak = wrist;

    // 3. TURN: the stroke was long enough, and the hand came back far enough the other way
    const strokeLong = dist(state.peak, state.start) >= spell.minStroke * size;
    const cameBack = dist(wrist, state.peak) >= spell.minStroke * size;
    const opposite = dot(sub(wrist, state.peak), sub(state.peak, state.start)) < 0; // pointing back

    if (strokeLong && cameBack && opposite) {
        state.turns++;
        state.lastTurnAt = now;
        state.start = state.peak; // the turning point starts the next stroke
        state.peak = wrist;
    }

    if (now < spellState.cooldownUntil) return; // still in cooldown

    // 4. CAST: enough turns
    if (state.turns >= spell.turnsNeeded) {
        spellState.arms.left = newArmState();
        spellState.arms.right = newArmState();
        spellState.cooldownUntil = now + spell.cooldown;
        spellCast(side);
    }
};


const sendStats = (fps, left, right) => {
    if (!onStats) return;
    const armStats = (arm, side) => arm
        ? { raised: arm.raised, turns: spellState.arms[side].turns }
        : null; // arm not visible enough
    onStats({ fps, backend, left: armStats(left, 'left'), right: armStats(right, 'right') });
};


const spellCast = (side) => {
    if (onSpell) onSpell(side); // the only place onSpell is called
};
