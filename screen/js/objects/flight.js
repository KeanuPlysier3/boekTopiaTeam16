import * as THREE from 'three/webgpu';
import { Flight } from '../constants/flight';

//EASING
const ease = (t) => t * t * (3 - 2 * t);

//UPRIGHT
const uprightFacing = (room) => {
  const length = new THREE.Vector3(0, 1, 0);         
  const thickness = new THREE.Vector3(0, 0, -room);
  const pages = new THREE.Vector3(-room, 0, 0);      

  //ROTATION BASED ON THE THREE VECTORS
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(length, thickness, pages));
};

//START FLIGHT (START, END POINTS AND ROTATION)
export const startFlight = (book, slot, room, start, onArrive, ...arriveArgs) => {
  const { length, thickness } = book.size;
  const quaternion = uprightFacing(room);

  const sideways = new THREE.Vector3(0, 1, 0).applyQuaternion(quaternion).multiplyScalar(thickness / 2); // half the book's thickness, pointing along the wall
  const target = slot.clone().add(new THREE.Vector3(0, length / 2, 0)).sub(sideways);//final position

  book.flight = {
    start,
    from: { position: book.mesh.position.clone(), quaternion: book.mesh.quaternion.clone() },
    up: book.mesh.position.clone().add(new THREE.Vector3(0, Flight.lift, 0)),//increase heihgt
    front: target.clone().add(new THREE.Vector3(room * Flight.front, 0, 0)), 
    to: { position: target, quaternion },
    onArrive, 
    arriveArgs, 
  };
};

//UPDATE FLIGHT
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
  flight.onArrive(...flight.arriveArgs);  // tell whoever started the flight
};
