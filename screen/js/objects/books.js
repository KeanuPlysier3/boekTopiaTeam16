//IMPORTS
import * as THREE from 'three/webgpu';
import { BOOKS } from '../constants/books';
import { BOOKCASE } from '../constants/bookcase';
import { atlas, COLUMNS, ROWS, INSET } from './bookcase';

//GLOBALS
//GLOW
const glowing = (options, color) => new THREE.MeshLambertMaterial({
  ...options,
  emissive: color,
  emissiveIntensity: BOOKS.glow,
});

const paperMaterial = glowing({ color: BOOKS.colors.paper }, BOOKS.colors.paper);

const coverMaterials = BOOKCASE.colors.books.map((color) => glowing({ color }, color)); // one per spine colour

const spineMaterial = glowing({ map: atlas, emissiveMap: atlas }, 0xffffff);

//GROUP: HELPERS

//RANDOM
const between = ({ min, max }) => min + Math.random() * (max - min);

//GROUP: BOOK

//CREATE
export const createBooks = (makePlace) => {
  const { cover, overhang } = BOOKS;

  //SIZE
  const length = between(BOOKS.length);
  const width = between(BOOKS.width);
  const thickness = between(BOOKS.thickness);
  const size = { length, width, thickness };

  //SPINE
  const spine = Math.floor(Math.random() * COLUMNS * ROWS);
  const coverMaterial = coverMaterials[Math.floor(spine / COLUMNS)];

  //PARTS
  const book = new THREE.Group();
  addBox(book, coverMaterial, { x: length, y: cover, z: width }, { x: 0, y: cover / 2, z: 0 }); // back cover
  addBox(book, coverMaterial, { x: length, y: cover, z: width }, { x: 0, y: thickness - cover / 2, z: 0 }); // front cover
  addBox(book, coverMaterial, { x: length, y: thickness, z: cover }, { x: 0, y: thickness / 2, z: -width / 2 + cover / 2 }); // spine
  addBox(book, paperMaterial, // paper
    { x: length - 2 * overhang, y: thickness - 2 * cover, z: width - cover - overhang },
    { x: 0, y: thickness / 2, z: (cover - overhang) / 2 },
  );
  addSpineImage(book, spine, length, thickness, -width / 2);

  //PLACE
  const { position, angle, tilt } = makePlace(size);
  book.position.set(position.x, position.y, position.z);
  book.rotation.set(0, angle, tilt, 'YXZ');

  return {
    mesh: book,
    position,
    angle,
    tilt,
    size,
    spine,
    destination: Math.random() < 0.5 ? 'left' : 'right',
  };
};

//BOX
const addBox = (book, material, size, position) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), material);
  mesh.position.set(position.x, position.y, position.z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  book.add(mesh);
};

//SPINE
const addSpineImage = (book, spine, length, thickness, z) => {
  const geometry = new THREE.PlaneGeometry(length, thickness);
  const column = spine % COLUMNS;
  const row = Math.floor(spine / COLUMNS);
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const u = INSET + uv.getY(i) * (1 - 2 * INSET);
    const v = INSET + uv.getX(i) * (1 - 2 * INSET);
    uv.setXY(i, (column + u) / COLUMNS, (ROWS - 1 - row + v) / ROWS);
  }

  const mesh = new THREE.Mesh(geometry, spineMaterial);
  mesh.rotation.y = Math.PI;
  mesh.position.set(0, thickness / 2, z - 0.002);
  book.add(mesh);
};
