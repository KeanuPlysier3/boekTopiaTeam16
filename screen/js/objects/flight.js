import * as THREE from 'three/webgpu';
import { Flight } from '../constants/flight';

//EASING
// slow at the start and the end, fast in the middle, so the movement doesn't look mechanical
const ease = (t) => t * t * (3 - 2 * t);

//UPRIGHT
// how a book stands in a bookcase: its length points up, its spine faces the room, its pages face the wall
// inside the book: x runs along the spine, y is the thickness, the spine is at -z (see books.js)
const uprightFacing = (room) => { // room: 1 if the room is towards +x (left case), -1 if towards -x (right case)
  const length = new THREE.Vector3(0, 1, 0);         // the book's x: up
  const thickness = new THREE.Vector3(0, 0, -room);   // the book's y: along the wall
  const pages = new THREE.Vector3(-room, 0, 0);       // the book's z: towards the wall, so the spine (-z) faces the room
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(length, thickness, pages));
};

//START FLIGHT
// book: one book from the pile. slot: the bottom centre of its gap, in the world
// room: 1 for the left bookcase, -1 for the right one. onArrive: called once the book is in the case
export const startFlight = (book, slot, room, start, onArrive) => {
  const { length, thickness } = book.size;
  const quaternion = uprightFacing(room);

  // the book's own centre point is the middle of its length, on its bottom cover: stand it on the shelf
  // and slide it half its thickness along the wall, so it sits in the middle of the gap
  const sideways = new THREE.Vector3(0, 1, 0).applyQuaternion(quaternion).multiplyScalar(thickness / 2);
  const target = slot.clone().add(new THREE.Vector3(0, length / 2, 0)).sub(sideways);

  book.flight = {
    start,
    from: { position: book.mesh.position.clone(), quaternion: book.mesh.quaternion.clone() },
    up: book.mesh.position.clone().add(new THREE.Vector3(0, Flight.lift, 0)),
    front: target.clone().add(new THREE.Vector3(room * Flight.front, 0, 0)), // in the room, in front of the gap
    to: { position: target, quaternion },
    onArrive, // kept, so updateFlight can call it when the book is in the case
  };
};

//UPDATE FLIGHT
// moves the book along its flight, called every frame. it knows where the book is from the time alone
export const updateFlight = (book, time) => {
  const flight = book.flight;
  if (!flight) return;

  const { mesh } = book;
  const { lift, hold, turn, travel, slide } = Flight.durations;
  let elapsed = time - flight.start;

  //LIFT
  if (elapsed < lift) {
    mesh.position.lerpVectors(flight.from.position, flight.up, ease(elapsed / lift));
    return;
  }
  elapsed -= lift;

  //HOLD
  if (elapsed < hold) {
    mesh.position.copy(flight.up);
    mesh.position.y += Math.sin(elapsed / hold * Math.PI) * Flight.bob; // one soft bob
    return;
  }
  elapsed -= hold;

  //TURN
  if (elapsed < turn) {
    mesh.position.copy(flight.up);
    mesh.quaternion.slerpQuaternions(flight.from.quaternion, flight.to.quaternion, ease(elapsed / turn));
    return;
  }
  elapsed -= turn;
  mesh.quaternion.copy(flight.to.quaternion);

  //TRAVEL
  if (elapsed < travel) {
    mesh.position.lerpVectors(flight.up, flight.front, ease(elapsed / travel));
    return;
  }
  elapsed -= travel;

  //SLIDE
  if (elapsed < slide) {
    mesh.position.lerpVectors(flight.front, flight.to.position, ease(elapsed / slide));
    return;
  }

  //ARRIVED
  mesh.position.copy(flight.to.position); // exactly in the gap, no rounding leftovers
  book.flight = null;                     // done flying, updateFlight skips it from now on
  flight.onArrive();                      // tell whoever started the flight
};
