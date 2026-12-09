import * as THREE from 'three/webgpu';
import { Books } from '../constants/books';
import { Bookcase } from '../constants/bookcase';
import { atlas, COLUMNS, ROWS, INSET } from './bookcase';

//SHARED
// Lambert materials keep the light and shadow of the room, like the bookcases
// the emissive part makes them give off a little light of their own, so they glow a bit
const glowing = (options, color) => new THREE.MeshLambertMaterial({
  ...options,
  emissive: color,
  emissiveIntensity: Books.glow,
});
const paperMaterial = glowing({ color: Books.colors.paper }, Books.colors.paper);
const coverMaterials = Bookcase.colors.books.map((color) => glowing({ color }, color)); // one per spine colour
const spineMaterial = glowing({ map: atlas, emissiveMap: atlas }, 0xffffff); // the spine image glows in its own colours

//RANDOM
const between = ({ min, max }) => min + Math.random() * (max - min);

//BOX
// adds one cuboid to the book, size and position inside the book
const addBox = (book, material, size, position) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), material);
  mesh.position.set(position.x, position.y, position.z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  book.add(mesh);
};

//SPINE IMAGE
// a plane on the outside of the spine, showing one spine out of the big image
// the book lies flat, so the image is turned a quarter: its height runs along the length of the book
const addSpineImage = (book, spine, length, thickness, z) => {
  const geometry = new THREE.PlaneGeometry(length, thickness);
  const column = spine % COLUMNS;
  const row = Math.floor(spine / COLUMNS); // counted from the top of the image
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const u = INSET + uv.getY(i) * (1 - 2 * INSET); // across the spine image = across the thickness
    const v = INSET + uv.getX(i) * (1 - 2 * INSET); // along the spine image = along the length
    uv.setXY(i, (column + u) / COLUMNS, (ROWS - 1 - row + v) / ROWS);
  }

  const mesh = new THREE.Mesh(geometry, spineMaterial);
  mesh.rotation.y = Math.PI; // face outwards, away from the paper
  mesh.position.set(0, thickness / 2, z - 0.002); // just in front of the spine
  book.add(mesh);
};

//CREATE BOOKS
// one book with a random size and spine, built around its own bottom centre
// inside the book: x runs along the spine, y goes up, the spine is at -z and the open side at +z
// makePlace: a function from the pile that gets the size and gives back { position, angle, tilt }
// angle turns the book around y, tilt leans it over around z
export const createBooks = (makePlace) => {
  const { cover, overhang } = Books;

  //SIZE
  const length = between(Books.length);
  const width = between(Books.width);
  const thickness = between(Books.thickness);
  const size = { length, width, thickness };

  //SPINE
  const spine = Math.floor(Math.random() * COLUMNS * ROWS);
  const coverMaterial = coverMaterials[Math.floor(spine / COLUMNS)]; // the cover gets the colour of its spine

  //PARTS
  const book = new THREE.Group();
  addBox(book, coverMaterial, { x: length, y: cover, z: width }, { x: 0, y: cover / 2, z: 0 });                 // back cover
  addBox(book, coverMaterial, { x: length, y: cover, z: width }, { x: 0, y: thickness - cover / 2, z: 0 });     // front cover
  addBox(book, coverMaterial, { x: length, y: thickness, z: cover }, { x: 0, y: thickness / 2, z: -width / 2 + cover / 2 }); // spine
  addBox(book, paperMaterial,                                                                                     // paper
    { x: length - 2 * overhang, y: thickness - 2 * cover, z: width - cover - overhang },
    { x: 0, y: thickness / 2, z: (cover - overhang) / 2 },
  );
  addSpineImage(book, spine, length, thickness, -width / 2);

  //PLACE
  const { position, angle, tilt } = makePlace(size); // the pile decides, it needs the size to fit the book in
  book.position.set(position.x, position.y, position.z);
  book.rotation.set(0, angle, tilt, 'YXZ'); // first turn around y, then lean over

  return {
    mesh: book,
    position,
    angle,
    tilt,
    size,
    spine,
    destination: Math.random() < 0.5 ? 'left' : 'right', // the bookcase this book flies to
  };
};
