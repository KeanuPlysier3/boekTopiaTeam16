import * as THREE from 'three/webgpu';
import { Arena } from '../constants/arena.js';
import { Colors, SelfLight } from '../constants/colors.js';
import { Outline } from '../constants/outline.js';
import { createOutlineMesh } from '../helpers/outline.js';



export const createArena = () => {
    // court
    const court = new THREE.Object3D();

    // surround
    const surroundGeometry = new THREE.PlaneGeometry(Arena.surroundWidth, Arena.surroundDepth);
    const surroundMaterial = new THREE.MeshPhongMaterial({ color: Colors.surround, emissive: Colors.surround, emissiveIntensity: SelfLight });
    const surroundMesh = new THREE.Mesh(surroundGeometry, surroundMaterial);
    surroundMesh.rotation.x = Math.PI * -.5; // a plane stands upright by default, lay it flat
    surroundMesh.position.y = -Arena.thickness; // lower than the playing surface, two surfaces at the same height would flicker
    surroundMesh.receiveShadow = true;
    court.add(surroundMesh);



    return court;
};
