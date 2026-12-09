import * as THREE from 'three/webgpu';
import { Pile } from '../constants/pile';
import { createBooks } from './books';

//RANDOM
const between = ({ min, max }) => min + Math.random() * (max - min);
const spread = (amount) => (Math.random() * 2 - 1) * amount; // from -amount to +amount

const FRONT = Math.PI; // turned around, so the spine faces the camera

//CORNERS
const cornersOf = ({ length, thickness }, angle, tilt) => {
  const rotation = new THREE.Euler(0, angle, tilt, 'YXZ'); // the same order as in books.js
  return [
    [-length / 2, 0], [length / 2, 0], [-length / 2, thickness], [length / 2, thickness],
  ].map(([x, y]) => new THREE.Vector3(x, y, 0).applyEuler(rotation));
};

//FOOTPRINT
const footprintOf = ({ length, width }, angle) =>
  Math.abs(length * Math.cos(angle)) + Math.abs(width * Math.sin(angle));

//ROW
const layRow = (books, count, base) => {
  let cursor = 0; // left end of the row, centred afterwards
  let thickest = 0;
  const row = { left: Infinity, right: -Infinity };
  const rowBooks = [];

  for (let i = 0; i < count; i++) {
    const book = createBooks((size) => {
      const angle = Math.random() * Math.PI * 2; // turned any way around
      const footprint = footprintOf(size, angle);
      const x = cursor + footprint / 2;
      cursor += footprint + between(Pile.gap);
      return {
        position: { x, y: base, z: spread(Pile.jitter) },
        angle,
        tilt: 0, // flat
      };
    });

    const half = footprintOf(book.size, book.angle) / 2;
    thickest = Math.max(thickest, book.size.thickness);
    row.left = Math.min(row.left, book.position.x - half);
    row.right = Math.max(row.right, book.position.x + half);
    rowBooks.push(book);
  }

  //CENTRE
  const shift = -(row.left + row.right) / 2 + spread(Pile.rowShift);
  rowBooks.forEach((book) => {
    book.position.x += shift;
    books.push(book);
  });
  row.left += shift;
  row.right += shift;

  return { base, top: base + thickest, ...row }; // the next row lies on the thickest book of this one
};

//LEANING BOOK
const leanBook = (books, profile, side) => {
  const book = createBooks((size) => {
    let tilt = between(Pile.lean);
    const angle = (Math.random() < 0.5 ? FRONT : 0) + spread(Pile.turn); // spine or pages to the front
    let corners = cornersOf(size, angle, tilt);
    const highest = () => corners.reduce((a, b) => (b.y > a.y ? b : a));
    const lowest = () => corners.reduce((a, b) => (b.y < a.y ? b : a));

    // lean towards the pile: the top must be on the pile's side of the bottom
    if (Math.sign(highest().x - lowest().x) !== -side) {
      tilt = -tilt;
      corners = cornersOf(size, angle, tilt);
    }

    //STAND ON THE FLOOR
    const floor = -lowest().y;
    corners.forEach((corner) => { corner.y += floor; });

    //PILE-SIDE FACE
    const middle = (a, b) => (a.x + b.x) / 2;
    const towardsPile = (x) => x * -side; // bigger means closer to the pile
    const face = towardsPile(middle(corners[0], corners[1])) > towardsPile(middle(corners[2], corners[3]))
      ? [corners[0], corners[1]]
      : [corners[2], corners[3]];
    const [low, high] = face[0].y < face[1].y ? face : [face[1], face[0]];
    const faceX = (y) => low.x + (y - low.y) * (high.x - low.x) / (high.y - low.y); // where the face is at height y

    //PUSH AGAINST THE PILE
    let x = -side * Infinity; // start on the pile side, every row pushes it outwards
    profile.forEach((row) => {
      if (row.base >= high.y) return; // the row is above the book
      const height = Math.min(Math.max(row.top, low.y), high.y);
      const limit = (side < 0 ? row.left : row.right) - faceX(height);
      x = side < 0 ? Math.min(x, limit) : Math.max(x, limit);
    });

    // the book is turned a little, so its back corners stick out a bit further: keep that much extra room
    const room = size.width / 2 * Math.abs(Math.sin(angle)) + 0.03;
    return {
      position: { x: x + side * room, y: floor, z: spread(Pile.jitter) },
      angle,
      tilt,
    };
  });
  books.push(book);
};

//CREATE PILE
// no physics: every row lies flat on the top of the row below, the leaning books are placed by their corners
// the array is in the order the books get taken: a spell always takes the first one, so nothing is left floating
export const createPile = () => {
  const rows = [];    // the books of every row, from the bottom up
  const leaners = []; // the leaning books
  let base = 0;
  const profile = []; // every row's height and ends, for the leaning books

  Pile.rows.forEach((count) => {
    const rowBooks = [];
    const row = layRow(rowBooks, count, base);
    rows.push(rowBooks);
    profile.push(row);
    base = row.top;
  });

  if (Pile.leaning > 0) leanBook(leaners, profile, -1);  // left end
  if (Pile.leaning > 1) leanBook(leaners, profile, 1);   // right end

  //TAKE ORDER
  // first the leaning books (index 0 and 1), they rest on the pile; then the rows from the top down
  const books = [...leaners, ...rows.reverse().flat()];

  //MOVE TO THE PILE
  books.forEach((book) => {
    book.position.x += Pile.position.x;
    book.position.z += Pile.position.z;
    book.mesh.position.set(book.position.x, book.position.y, book.position.z);
  });

  return books; // every book with its mesh, position, angle, tilt, size, spine and destination
};

//REMOVE PILE
export const removePile = (books) => {
  books.forEach((book) => {
    book.mesh.removeFromParent();
    book.mesh.traverse((part) => part.geometry?.dispose());
  });
};
