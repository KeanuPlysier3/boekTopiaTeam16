import * as THREE from 'three/webgpu';
import { Bookcase } from '../constants/bookcase';

// one 1x1x1 box, reused for every part and scaled to size: much lighter than a new geometry per book
const box = new THREE.BoxGeometry(1, 1, 1);

// adds a box of the given size, position and material to the group
const addBox = (group, material, size, position) => {
  const mesh = new THREE.Mesh(box, material);
  mesh.scale.set(size.x, size.y, size.z);
  mesh.position.set(position.x, position.y, position.z);
  group.add(mesh);
};

// side: 0 for the left bookcase, 1 for the right one
export const createBookcase = (side) => {
  const { width, height, depth, shelves, board, colors } = Bookcase;
  const group = new THREE.Group(); // all parts in one group, so the whole case moves and rotates as one

  // Lambert materials: lit by the scene lights, they do not glow by themselves
  const wood = new THREE.MeshLambertMaterial({ color: colors.wood });
  const back = new THREE.MeshLambertMaterial({ color: colors.back });
  const bookMaterials = colors.books.map((color) => new THREE.MeshLambertMaterial({ color }));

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

      if (Math.random() < 0.06) { x += 0.3; continue; } // now and then a gap, like in the image

      const bookHeight = space * (0.6 + Math.random() * 0.3);
      const material = bookMaterials[Math.floor(Math.random() * bookMaterials.length)];
      addBox(group, material,
        { x: bookWidth * 0.95, y: bookHeight, z: depth * 0.8 },
        { x: x + bookWidth / 2, y: floor + bookHeight / 2, z: 0 });
      x += bookWidth;
    }
  }

  const position = Bookcase.positions[side];
  group.position.set(position.x, 0, position.z);
  group.rotation.y = position.rotationY;

  return group;
};
