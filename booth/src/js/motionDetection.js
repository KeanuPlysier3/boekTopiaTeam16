import * as tf from '@tensorflow/tfjs-core';
// Add the WebGPU backend to the global backend registry.
import '@tensorflow/tfjs-backend-webgpu';
import '@tensorflow/tfjs-backend-webgl';

import * as poseDetection from '@tensorflow-models/pose-detection';


//GLOBALS
let detector = undefined;
let video = undefined;
let canvas = undefined;
let ctx = undefined;
let onSpell = undefined;
let animationId = undefined; 
let stream = undefined; 
let running = false; 

// Safari on iPad has a known bug: a <video> handed straight to the GPU (WebGPU/WebGL) arrives upside down,
// so MoveNet measured people upside down. copying each frame onto a normal 2D canvas first avoids that bug,
// so MoveNet always measures this canvas, never the video itself

let frameCanvas = undefined;
let frameCtx = undefined;

const minScore = 0.2; //min certainity
let booth = undefined; // this booth's number (1-4), picks the hat
let hat = undefined;   // the loaded hat image, undefined until loaded or without a booth number


//HAT SETTINGS
const hats = {
    1: { src: 'gameAssets/TRIANGLE_hat.avif', lift: -0.3 },
    2: { src: 'gameAssets/CIRCLE_hat.avif',   lift: -0.3 },
    3: { src: 'gameAssets/SQUARE_hat.avif',   lift: -0.3 },
    4: { src: 'gameAssets/DIAMOND_hat.avif',  lift: -0.6 },
};

const hatStyle = {
    width: 2.5,     // hat width, in ear-to-ear distances
    smoothing: 0.3, // 0 to 1: how much the hat follows the new position per frame, lower is calmer
};

let hatPosition = null; // the smoothed { x, y, width, angle }, so the hat doesn't tremble


//SPELL SETTINGS
const spell = {
    raisedMargin: 0.3,
    minStroke: 0.5, 
    turnsNeeded: 2,    
    turnTimeout: 1000,  
    cooldown: 1000,
};


//SPELL MEMORY
const newArmState = () => ({
    start: null,  
    peak: null,    
    turns: 0,     
    lastTurnAt: 0, 
});

const spellState = {
    arms: { left: newArmState(), right: newArmState() },
    cooldownUntil: 0, // no new spell before this moment (ms)
};


//START DETECTION
export const motionDetection = async (spellCallback, boothNumber) => {
    onSpell = spellCallback;
    booth = boothNumber;
    running = true;

    //HAT
    await loadHat();

    //BACKEND
    const success = await tf.setBackend('webgpu') || await tf.setBackend('webgl');

    await tf.ready();
    if (!running) return; // stopped while starting up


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
    detector = await poseDetection.createDetector(
        poseDetection.SupportedModels.MoveNet,
        {
            modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
            modelUrl: import.meta.env.BASE_URL + 'models/movenet/model.json', //LOCAL MODEL
        }
    );
    if (!running) return stopSpellDetection(); // stopped while the model was loading

    detect();


};


//STOP CAMERA
// turns the camera off: clearing srcObject alone keeps it running
const stopCamera = () => {
    stream?.getTracks().forEach(track => track.stop());
    stream = undefined;
    if (video) video.srcObject = null;
};

//RESET WAVING
// forgets the turns counted so far, so a new answer starts from 0
export const resetSpell = () => {
    spellState.arms.left = newArmState();
    spellState.arms.right = newArmState();
};

//STOP DETECTION
// undoes everything motionDetection set up, safe to call at any moment
export const stopSpellDetection = () => {
    running = false;
    if (animationId) cancelAnimationFrame(animationId);
    animationId = undefined;

    stopCamera();

    detector?.dispose(); // frees the model's memory, a new round loads it again
    detector = undefined;

    resetSpell();
    spellState.cooldownUntil = 0;

    hat = undefined;
    hatPosition = null;
};

//GET CAMERA
async function getMedia(constraints) {
    try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = stream;
        await new Promise(resolve => video.onloadedmetadata = resolve);
        await video.play();
    } catch (err) {
        // no camera, or access refused: the answer can still be confirmed with the button
    }
}


//DETECT LOOP
const detect = async () => {
    if (!running) return;

    frameCtx.drawImage(video, 0, 0);
    const poses = await detector.estimatePoses(frameCanvas); //Get the keypoints 
    if (!running) return;

    drawKeypoints(poses);

    if (poses.length > 0) {
        drawHat(poses[0]);
        const left = measureArm(poses[0], 'left'); //POSES[0] -> ONLY ONE PERSON 
        const right = measureArm(poses[0], 'right');
        drawArm(left);
        drawArm(right);


        const now = performance.now(); // ms since the page loaded
        updateSpell('left', left, now);
        updateSpell('right', right, now);
    }

    animationId = requestAnimationFrame(detect);
}

//DRAW KEYPOINTS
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

//FIND POINT
const point = (pose, name) => pose.keypoints.find((keypoint) => keypoint.name === name);


//POINT MATH
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
const dot = (a, b) => a.x * b.x + a.y * b.y; // below 0: the two steps point (roughly) opposite ways


//LOAD HAT
const loadHat = async () => {
    if (!hats[booth]) return; // no (valid) booth number: no hat
    const image = new Image();
    image.src = import.meta.env.BASE_URL + hats[booth].src;
    try {
        await image.decode(); // wait until the image can be drawn
        hat = image;
    } catch (error) {
        hat = undefined; // image missing: the game works without a hat
    }
};


//DRAW HAT
const drawHat = (pose) => {
    if (!hat) return;

    const leftEar = point(pose, 'left_ear');
    const rightEar = point(pose, 'right_ear');
    const leftEye = point(pose, 'left_eye');
    const rightEye = point(pose, 'right_eye');
    if ([leftEar, rightEar, leftEye, rightEye].some((p) => p.score < minScore)) return; // head not visible enough

    const earWidth = dist(leftEar, rightEar); // the ruler for the head
    const angle = Math.atan2(leftEar.y - rightEar.y, leftEar.x - rightEar.x); // head tilt

    const target = {
        x: (leftEye.x + rightEye.x) / 2,                            // between the eyes
        y: (leftEye.y + rightEye.y) / 2 - earWidth * hats[booth].lift, // moved up above the head
        width: earWidth * hatStyle.width,
        angle,
    };

    //SMOOTHING
    if (!hatPosition) hatPosition = { ...target }; // first frame: jump straight there
    Object.keys(target).forEach((key) => {
        hatPosition[key] += (target[key] - hatPosition[key]) * hatStyle.smoothing;
    });

    //DRAW
    const { x, y, width } = hatPosition;
    const height = width * (hat.naturalHeight / hat.naturalWidth); // keep the image's shape
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(hatPosition.angle);
    ctx.drawImage(hat, -width / 2, -height, width, height); // bottom centre of the hat on the point
    ctx.restore();
};


//MEASURE ARM
const measureArm = (pose, side) => {
    const shoulder = point(pose, side + '_shoulder');
    const elbow = point(pose, side + '_elbow');
    const wrist = point(pose, side + '_wrist');

    if ([shoulder, elbow, wrist].some((p) => p.score < minScore)) return null; //NULL IF ANY POINT IS UNCERTAIN

    const upperArm = Math.hypot(elbow.x - shoulder.x, elbow.y - shoulder.y); //UPPER ARM LENGTH 

    return {
        shoulder, elbow, wrist, upperArm,
        raised: wrist.y <= shoulder.y + upperArm * spell.raisedMargin, //ARM RAISED OR NOT WITH MARGIN
    };
};

//DRAW ARM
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


//UPDATE SPELL
const updateSpell = (side, arm, now) => {
    const wrist = arm && { x: arm.wrist.x, y: arm.wrist.y }; // a copy, so the stored points don't change with the next frame

    //RAISED
    if (!arm || !arm.raised) {
        spellState.arms[side] = newArmState();
        return;
    }

    const state = spellState.arms[side];
    const size = arm.upperArm;

    //NEW MOVEMENT -> ARM JUST WENT UP OR MOVEMENT WAS TOO SLOW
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


//CAST SPELL
const spellCast = (side) => {
    if (onSpell) onSpell(side); // the only place onSpell is called
};
