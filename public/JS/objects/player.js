import * as THREE from 'three/webgpu';
import { Player } from '../constants/player.js';
import { Colors } from '../constants/colors.js';
import { Outline } from '../constants/outline.js';
import { createOutlineMesh } from '../helpers/outline.js';
import { Arena } from '../constants/arena.js';


export const playerMaterial = new THREE.MeshBasicMaterial({ color: Colors.player });

// firstPerson = true builds the local player: a camera is attached to its head and its own head is hidden.
// firstPerson = false builds a plain body, which is what the opponent's clone will be: no camera, head visible
export const createPlayer = ({ firstPerson = false } = {}) => {
    const joints = { left: {}, right: {} };
    const player = new THREE.Object3D();


    const headGeometry = new THREE.SphereGeometry(Player.headRadius, 32, 32);
    const headMesh = new THREE.Mesh(headGeometry, playerMaterial);
    headMesh.position.set(0, Player.headY, 0);
    headMesh.castShadow = true;
    player.add(headMesh);

    // head outline
    const headOutlineGeometry = new THREE.SphereGeometry(Player.headRadius + Outline.thickness, 32, 32);
    const headOutlineMesh = createOutlineMesh(headOutlineGeometry);
    headMesh.add(headOutlineMesh);

 
    const torsoGeometry = new THREE.BoxGeometry(Player.torsoWidth, Player.torsoHeight, Player.torsoDepth);
    const torsoMesh = new THREE.Mesh(torsoGeometry, playerMaterial);
    torsoMesh.position.set(0, Player.hipY + Player.torsoHeight / 2, 0);
    torsoMesh.castShadow = true;
    player.add(torsoMesh);

    // torso outline
    const torsoOutlineGeometry = new THREE.BoxGeometry(Player.torsoWidth + Outline.thickness * 2, Player.torsoHeight + Outline.thickness * 2, Player.torsoDepth + Outline.thickness * 2);
    const torsoOutlineMesh = createOutlineMesh(torsoOutlineGeometry);
    torsoMesh.add(torsoOutlineMesh);

    const legWidth = Player.legRadius * 2; 
    [Player.legSpacing, -Player.legSpacing].forEach((x) => {

        const legGeometry = new THREE.BoxGeometry(legWidth, Player.legLength, legWidth);
        const legMesh = new THREE.Mesh(legGeometry, playerMaterial);
        legMesh.position.set(x, Player.hipY - Player.legLength / 2, 0);
        legMesh.castShadow = true;
        player.add(legMesh);

        // leg outline
        const legOutlineGeometry = new THREE.BoxGeometry(legWidth + Outline.thickness * 2, Player.legLength + Outline.thickness * 2, legWidth + Outline.thickness * 2);
        const legOutlineMesh = createOutlineMesh(legOutlineGeometry);
        legMesh.add(legOutlineMesh);

     
        const footGeometry = new THREE.BoxGeometry(Player.footWidth, Player.footHeight, Player.footLength);
        const footMesh = new THREE.Mesh(footGeometry, playerMaterial);
        footMesh.position.set(x, Player.footHeight / 2, (Player.footLength - legWidth) / 2);
        footMesh.castShadow = true;
        player.add(footMesh);

        // foot outline
        const footOutlineGeometry = new THREE.BoxGeometry(Player.footWidth + Outline.thickness * 2, Player.footHeight + Outline.thickness * 2, Player.footLength + Outline.thickness * 2);
        const footOutlineMesh = createOutlineMesh(footOutlineGeometry);
        footMesh.add(footOutlineMesh);
    });

// arms
    const armWidth = Player.armRadius * 2; 
    [Player.shoulderX, -Player.shoulderX].forEach((x) => {
        const shoulder = new THREE.Object3D();
        shoulder.position.set(x, Player.shoulderY, 0);
        player.add(shoulder);

        const upperArmGeometry = new THREE.BoxGeometry(armWidth, Player.upperArmLength, armWidth);
        const upperArmMesh = new THREE.Mesh(upperArmGeometry, playerMaterial);
        upperArmMesh.position.y = -Player.upperArmLength / 2; // half its length below the shoulder, so its top is at the joint
        upperArmMesh.castShadow = true;
        shoulder.add(upperArmMesh);

        // upper arm outline
        const upperArmOutlineGeometry = new THREE.BoxGeometry(armWidth + Outline.thickness * 2, Player.upperArmLength + Outline.thickness * 2, armWidth + Outline.thickness * 2);
        const upperArmOutlineMesh = createOutlineMesh(upperArmOutlineGeometry);
        upperArmMesh.add(upperArmOutlineMesh);

        const elbow = new THREE.Object3D();
        elbow.position.y = -Player.upperArmLength; // the bottom end of the upper arm
        shoulder.add(elbow);

        const lowerArmGeometry = new THREE.BoxGeometry(armWidth, Player.forearmLength, armWidth);
        const lowerArmMesh = new THREE.Mesh(lowerArmGeometry, playerMaterial);
        lowerArmMesh.position.y = -Player.forearmLength / 2; // half its length below the elbow
        lowerArmMesh.castShadow = true;
        elbow.add(lowerArmMesh);

        // lower arm outline
        const lowerArmOutlineGeometry = new THREE.BoxGeometry(armWidth + Outline.thickness * 2, Player.forearmLength + Outline.thickness * 2, armWidth + Outline.thickness * 2);
        const lowerArmOutlineMesh = createOutlineMesh(lowerArmOutlineGeometry);
        lowerArmMesh.add(lowerArmOutlineMesh);

        // arm side
        const side = x > 0 ? 'left' : 'right';
        joints[side].shoulder = shoulder;
        joints[side].elbow = elbow;
    });

       player.position.set(Arena.spots[0].x, -Arena.thickness, Arena.spots[0].z);// the player is 1.5 metres from the hoop, facing it
       player.rotation.y = 3 * Math.PI/2; // the player faces +z, the hoop is at -z, so turn the player around

    // FIRST PERSON CAMERA
    // the structure is:  player (yaw) -> headPivot (pitch) -> camera
    // yaw (turning left and right) is on the whole player, so the body turns with the view and walking can follow it.
    // pitch (looking up and down) is on a separate pivot at the head, so only the view tilts and the body stays upright.
    // two objects also keep the camera from ever rolling sideways, which happens when both rotations are on one object
    let camera = null;
    let headPivot = null;
    if (firstPerson) {
        headPivot = new THREE.Object3D();
        headPivot.position.set(0, Player.headY, 0); // the middle of the head, where the pitch rotation happens
        player.add(headPivot);

        const fov = 90;   // first person games use a wider field of view than a camera looking at the scene
        const aspect = 2; // the canvas default, three.js fixes it on the first frame
        const near = 0.05; // very close, so the arms right in front of the camera are not cut off
        const far = 100;
        camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
        camera.position.set(0, 0, Player.headRadius); // the eyes: on the surface of the head, in front of its middle
        camera.rotation.y = Math.PI; // a camera looks down its own -z, but the player faces +z, so turn it around
        headPivot.add(camera);

        // the camera is inside the head, so the head would show as the inside of a sphere. hide it for the local player.
        // the head outline is a child of the head mesh, so it is hidden with it
        headMesh.visible = false;
        torsoMesh.visible = false;
    }

    return { player, joints, camera, headPivot };
};
