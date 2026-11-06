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
let animationId = undefined; // the requestAnimationFrame id, so it can be cancelled when the component is destroyed
let stream = undefined; // the camera stream, so it can be stopped
let running = false; // false stops the detect loop, even mid-frame
// Safari on iPad has a known bug: a <video> handed straight to the GPU (WebGPU/WebGL) arrives upside down,
// so MoveNet measured people upside down. copying each frame onto a normal 2D canvas first avoids that bug,
// so MoveNet always measures this canvas, never the video itself
let frameCanvas = undefined;
let frameCtx = undefined;

const minScore = 0.2; //min certainity

// the thresholds for recognising a spell, in one place so they can be tuned by feel
const spell = {
    readyMaxAngle: 90,   // elbow bent at least this far, hand above the shoulder
    minDrop: 0.6,        // how far the hand must swing down, in upper-arm lengths
    castMinAngle: 120,   // the arm counts as opened past this
    swingTimeout: 800,   // ms between ready and cast: a swing is quick
    cooldown: 1000,
};


//spell memory
const spellState = {
    readyAt: { left: null, right: null },      // when the arm was last in the ready pose (ms), null = not ready
    readyWristY: { left: null, right: null },  // how high the wrist was at that moment, in pixels
    cooldownUntil: 0,                          // no new spell before this moment (ms)
};


export const motionDetection = async (spellCallback) => {
    onSpell = spellCallback;
    running = true;

    //the backend
    const success = await tf.setBackend('webgpu') || await tf.setBackend('webgl');

    await tf.ready();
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

    if (!stream) return; // no camera: the answer can still be confirmed with the button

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

    detector?.dispose(); // frees the model's memory, a new round loads it again
    detector = undefined;

    spellState.readyAt.left = null;
    spellState.readyAt.right = null;
    spellState.readyWristY.left = null;
    spellState.readyWristY.right = null;
    spellState.cooldownUntil = 0;
};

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


const detect = async () => {
    if (!running) return; // stopped before this frame started

    frameCtx.drawImage(video, 0, 0); // copy the frame onto the 2D canvas, see the Safari bug at the top
    const poses = await detector.estimatePoses(frameCanvas);
    if (!running) return; // stopped while estimatePoses was busy

    drawKeypoints(poses);

    if (poses.length > 0) {
        const left = measureArm(poses[0], 'left');
        const right = measureArm(poses[0], 'right');
        drawArm(left);
        drawArm(right);


        const now = performance.now(); // ms since the page loaded
        updateSpell('left', left, now);
        updateSpell('right', right, now);
    }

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
        ctx.arc(keypoint.x, keypoint.y, 15, 0, Math.PI * 2); // a full circle, radius 10 px
        ctx.fill();
    });
}

// finds a keypoint by its name, e.g. 'left_wrist'
const point = (pose, name) => pose.keypoints.find((keypoint) => keypoint.name === name);



// the angle at the elbow, between the upper arm (to the shoulder) and the forearm (to the wrist)
const angleAt = (a, b, c) => {
    const ab = { x: a.x - b.x, y: a.y - b.y };
    const cb = { x: c.x - b.x, y: c.y - b.y };
    const dot = ab.x * cb.x + ab.y * cb.y;
    const lengths = Math.hypot(ab.x, ab.y) * Math.hypot(cb.x, cb.y);
    const cos = Math.min(1, Math.max(-1, dot / lengths)); // rounding can push it a hair past ±1, which would give NaN
    return Math.acos(cos) * 180 / Math.PI; // acos gives radians, convert to degrees
};


const measureArm = (pose, side) => {
    //capure points
    const shoulder = point(pose, side + '_shoulder');
    const elbow = point(pose, side + '_elbow');
    const wrist = point(pose, side + '_wrist');
    const nose = point(pose, 'nose');

    if ([shoulder, elbow, wrist, nose].some((p) => p.score < minScore)) return null; // if any of the points are not visible enough, return null

    const elbowAngle = angleAt(shoulder, elbow, wrist);
    const wristAboveHead = wrist.y < nose.y;
    const handMid = wrist.y > shoulder.y; // wrist below the shoulder, used for loaded
    const forearm = Math.hypot(wrist.x - elbow.x, wrist.y - elbow.y);
    const handLow = wrist.y > elbow.y + forearm * 0.3; // wrist clearly below the elbow
    const upperArm = Math.hypot(elbow.x - shoulder.x, elbow.y - shoulder.y);
    const handHigh = wrist.y < shoulder.y - upperArm * 0.25; // wrist clearly above the shoulder


    return {

        shoulder, elbow, wrist, elbowAngle, upperArm,
        ready: wrist.y < shoulder.y && elbowAngle <= spell.readyMaxAngle, // hand above the shoulder, elbow bent 90° or less

    };

};

// draws line between shoulder, elbow and wrist.
const drawArm = (arm) => {
    if (!arm) return;
    ctx.strokeStyle = performance.now() < spellState.cooldownUntil ? 'limegreen' // just cast a spell
    : arm.ready ? 'blue'                                                    // ready to swing
    : 'yellow';   
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(arm.shoulder.x, arm.shoulder.y);
    ctx.lineTo(arm.elbow.x, arm.elbow.y);
    ctx.lineTo(arm.wrist.x, arm.wrist.y);
    ctx.stroke();
};


const updateSpell = (side, arm, now) => {
    if (now < spellState.cooldownUntil) return; // still in cooldown
    if (!arm) return; // arm not visible enough this frame

    // 1. READY: remember when and where the hand was, every frame the pose is held
    if (arm.ready) {
        spellState.readyAt[side] = now;
        spellState.readyWristY[side] = arm.wrist.y;
        return;
    }

    const readyAt = spellState.readyAt[side];
    if (readyAt === null) return; // this arm was never ready, nothing to swing from

    // too long since the ready pose: a swing is quick, so forget it
    if (now - readyAt > spell.swingTimeout) {
        spellState.readyAt[side] = null;
        spellState.readyWristY[side] = null;
        return;
    }

    // 2. SWING: how far the hand moved down since it was ready (y grows downwards)
    const drop = arm.wrist.y - spellState.readyWristY[side];
    const swung = drop > arm.upperArm * spell.minDrop;

    // 3. CAST: the arm opened, or the hand reached shoulder height (when the arm points at the camera, the angle can't be read)
    const opened = arm.elbowAngle > spell.castMinAngle;
    const forward = arm.wrist.y >= arm.shoulder.y - arm.upperArm * 0.3;

    if (swung && (opened || forward)) {
        spellState.readyAt.left = null;
        spellState.readyAt.right = null;
        spellState.readyWristY.left = null;
        spellState.readyWristY.right = null;
        spellState.cooldownUntil = now + spell.cooldown;
        spellCast(side);
    }
};


const spellCast = (side) => {
    if (onSpell) onSpell(side); // the only place onSpell is called
};

