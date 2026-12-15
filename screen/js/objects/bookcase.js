//IMPORTS
import * as THREE from 'three/webgpu';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BOOKCASE } from '../constants/bookcase';

//GLOBALS
const box = new THREE.BoxGeometry(1, 1, 1);
const sideMaterial = new THREE.MeshLambertMaterial({ vertexColors: true });


//EXPORTS
export const atlas = new THREE.TextureLoader().load('/textures/books/spines.avif');
atlas.colorSpace = THREE.SRGBColorSpace;
export const spineMaterial = new THREE.MeshLambertMaterial({ map: atlas });
export const COLUMNS = 10;
export const ROWS = 6;
export const INSET = 0.02;


//GROUP: BOOK SHAPES

//BOX
const bookBox = ({ size, position }, color) => {
  const geometry = new THREE.BoxGeometry(size.x, size.y, size.z).translate(position.x, position.y, position.z);
  const { r, g, b } = new THREE.Color(color);
  const colorList = new Float32Array(geometry.attributes.position.count * 3);
  for (let i = 0; i < colorList.length; i += 3) colorList.set([r, g, b], i);
  geometry.setAttribute('color', new THREE.BufferAttribute(colorList, 3));
  return geometry;
};

//FRONT
const bookFront = ({ size, position }, spine) => {
  const geometry = new THREE.PlaneGeometry(size.x, size.y)
    .translate(position.x, position.y, position.z + size.z / 2 + 0.002);
  const column = spine % COLUMNS;
  const row = Math.floor(spine / COLUMNS);
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const u = INSET + uv.getX(i) * (1 - 2 * INSET);
    const v = INSET + uv.getY(i) * (1 - 2 * INSET);
    uv.setXY(i, (column + u) / COLUMNS, (ROWS - 1 - row + v) / ROWS);
  }
  return geometry;
};

//ADD
const addBox = (group, material, size, position) => {
  const mesh = new THREE.Mesh(box, material);
  mesh.scale.set(size.x, size.y, size.z);
  mesh.position.set(position.x, position.y, position.z);
  group.add(mesh);
};

//GROUP: BOOKCASE

//BUILD
export const buildCase = ({ width, height, depth, shelves, board }) => {
  const { colors } = BOOKCASE;
  const group = new THREE.Group();

  const wood = new THREE.MeshLambertMaterial({ color: colors.wood });
  const back = new THREE.MeshLambertMaterial({ color: colors.back });
  const sides = [];
  const fronts = [];
  const slots = [];

  addBox(group, back, { x: width, y: height, z: 0.05 }, { x: 0, y: height / 2, z: -depth / 2 });
  addBox(group, wood, { x: board, y: height, z: depth }, { x: -width / 2 + board / 2, y: height / 2, z: 0 }); // left side
  addBox(group, wood, { x: board, y: height, z: depth }, { x: width / 2 - board / 2, y: height / 2, z: 0 }); // right side

  const rowHeight = (height - board) / shelves;

  for (let row = 0; row <= shelves; row++) {
    addBox(group, wood, { x: width, y: board, z: depth }, { x: 0, y: row * rowHeight + board / 2, z: 0 });
    if (row === shelves) break;

    const floor = row * rowHeight + board;
    const space = rowHeight - board; // free height above it
    let x = -width / 2 + board;

    while (true) {
      const bookWidth = 0.1 + Math.random() * 0.12;
      if (x + bookWidth > width / 2 - board) break; // the row is full

      if (Math.random() < 0.06) {
        slots.push(new THREE.Vector3(x + 0.15, floor, 0));
        x += 0.3;
        continue;
      }

      const bookHeight = space * (0.6 + Math.random() * 0.3);
      const spine = Math.floor(Math.random() * COLUMNS * ROWS);
      const book = {
        size: { x: bookWidth * 0.95, y: bookHeight, z: depth * 0.8 },
        position: { x: x + bookWidth / 2, y: floor + bookHeight / 2, z: 0 },
      };
      sides.push(bookBox(book, colors.books[Math.floor(spine / COLUMNS)]));
      fronts.push(bookFront(book, spine));
      x += bookWidth;
    }
  }

  group.add(new THREE.Mesh(mergeGeometries(sides), sideMaterial));
  group.add(new THREE.Mesh(mergeGeometries(fronts), spineMaterial));
  group.userData.slots = slots;

  return group;
};

//CREATE
export const createBookcase = (side) => {
  const group = buildCase(BOOKCASE);

  const position = BOOKCASE.positions[side];
  group.position.set(position.x, 0, position.z);
  group.rotation.y = position.rotationY;

  //SLOTS IN THE WORLD
  group.updateMatrixWorld();
  group.userData.slots = group.userData.slots.map((slot) => group.localToWorld(slot));

  return group;
};

//REMOVE
export const removeBookcase = (group) => {
  group.removeFromParent();
  group.children.forEach((part) => {
    if (part.geometry !== box) part.geometry.dispose(); // the shared box stays
    if (part.material !== sideMaterial && part.material !== spineMaterial) part.material.dispose();
  });
};
