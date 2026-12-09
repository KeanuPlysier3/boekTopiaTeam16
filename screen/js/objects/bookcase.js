import * as THREE from 'three/webgpu';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Bookcase } from '../constants/bookcase';

// one 1x1x1 box, reused for every part and scaled to size: much lighter than a new geometry per book
const box = new THREE.BoxGeometry(1, 1, 1);

// all 60 spines in one image: 10 per row, one row per colour
export const atlas = new THREE.TextureLoader().load('/gameAssets/spines.avif');
atlas.colorSpace = THREE.SRGBColorSpace; // otherwise the colours look washed out
export const spineMaterial = new THREE.MeshLambertMaterial({ map: atlas });
const sideMaterial = new THREE.MeshLambertMaterial({ vertexColors: true }); // every book brings its own colour

export const COLUMNS = 10;
export const ROWS = 6;
export const INSET = 0.02; // stay a little inside each spine, so the neighbour doesn't bleed in

// the coloured box of one book
const bookBox = ({ size, position }, color) => {
  const geometry = new THREE.BoxGeometry(size.x, size.y, size.z).translate(position.x, position.y, position.z);
  const { r, g, b } = new THREE.Color(color);
  const colorList = new Float32Array(geometry.attributes.position.count * 3);
  for (let i = 0; i < colorList.length; i += 3) colorList.set([r, g, b], i);
  geometry.setAttribute('color', new THREE.BufferAttribute(colorList, 3));
  return geometry;
};

// the front of one book, showing one spine out of the big image
const bookFront = ({ size, position }, spine) => {
  const geometry = new THREE.PlaneGeometry(size.x, size.y)
    .translate(position.x, position.y, position.z + size.z / 2 + 0.002); // just in front of the box
  const column = spine % COLUMNS;
  const row = Math.floor(spine / COLUMNS); // counted from the top of the image
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const u = INSET + uv.getX(i) * (1 - 2 * INSET);
    const v = INSET + uv.getY(i) * (1 - 2 * INSET);
    uv.setXY(i, (column + u) / COLUMNS, (ROWS - 1 - row + v) / ROWS);
  }
  return geometry;
};

// adds a box of the given size, position and material to the group
const addBox = (group, material, size, position) => {
  const mesh = new THREE.Mesh(box, material);
  mesh.scale.set(size.x, size.y, size.z);
  mesh.position.set(position.x, position.y, position.z);
  group.add(mesh);
};

// a filled case of any size, standing on the floor at the group's origin, open side facing +z
// also used by the small bookshelf in front of the back wall
export const buildCase = ({ width, height, depth, shelves, board }) => {
  const { colors } = Bookcase;
  const group = new THREE.Group(); // all parts in one group, so the whole case moves and rotates as one

  // Lambert materials: lit by the scene lights, they do not glow by themselves
  const wood = new THREE.MeshLambertMaterial({ color: colors.wood });
  const back = new THREE.MeshLambertMaterial({ color: colors.back });
  const sides = []; // geometry of every book, merged into one object at the end
  const fronts = [];
  const slots = []; // the gaps between the books, where saved books can go

  // inside the group: x runs along the wall, y goes up from the floor, +z is the open front
  addBox(group, back, { x: width, y: height, z: 0.05 }, { x: 0, y: height / 2, z: -depth / 2 });
  addBox(group, wood, { x: board, y: height, z: depth }, { x: -width / 2 + board / 2, y: height / 2, z: 0 }); // left side
  addBox(group, wood, { x: board, y: height, z: depth }, { x: width / 2 - board / 2, y: height / 2, z: 0 });  // right side

  const rowHeight = (height - board) / shelves; // one shelf board plus the space above it

  for (let row = 0; row <= shelves; row++) {
    // the shelf board itself (row 0 is the bottom, the last one is the top)
    addBox(group, wood, { x: width, y: board, z: depth }, { x: 0, y: row * rowHeight + board / 2, z: 0 });
    if (row === shelves) break; // no books on top of the case

    // fill the row with books from left to right
    const floor = row * rowHeight + board; // top of this shelf board
    const space = rowHeight - board;       // free height above it
    let x = -width / 2 + board;

    while (true) {
      const bookWidth = 0.1 + Math.random() * 0.12;
      if (x + bookWidth > width / 2 - board) break; // the row is full

      if (Math.random() < 0.06) { // now and then a gap, like in the image
        slots.push(new THREE.Vector3(x + 0.15, floor, 0)); // its bottom centre, inside the case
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

  // two objects for all books: much faster to prepare than one per book or per spine
  group.add(new THREE.Mesh(mergeGeometries(sides), sideMaterial));
  group.add(new THREE.Mesh(mergeGeometries(fronts), spineMaterial));
  group.userData.slots = slots;

  return group;
};

// side: 0 for the left bookcase, 1 for the right one
export const createBookcase = (side) => {
  const group = buildCase(Bookcase);

  const position = Bookcase.positions[side];
  group.position.set(position.x, 0, position.z);
  group.rotation.y = position.rotationY;

  //SLOTS IN THE WORLD
  // the gaps were measured inside the case: turn them into room positions, now the case is placed
  group.updateMatrixWorld();
  group.userData.slots = group.userData.slots.map((slot) => group.localToWorld(slot));

  return group;
};

//REMOVE BOOKCASE
// takes a case out of the scene and frees what only this case uses
export const removeBookcase = (group) => {
  group.removeFromParent();
  group.children.forEach((part) => {
    if (part.geometry !== box) part.geometry.dispose();                                   // the shared box stays
    if (part.material !== sideMaterial && part.material !== spineMaterial) part.material.dispose(); // so do the shared materials
  });
};
