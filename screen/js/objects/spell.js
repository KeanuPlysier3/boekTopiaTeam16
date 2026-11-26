import * as THREE from 'three/webgpu';
import { Spell } from '../constants/spell';
import { Colors } from '../constants/colors';

export const createSpell = (from, to) => {
  const curve = new THREE.LineCurve3( //tube geometry needs a curve to follow.
    new THREE.Vector3(from.x, from.y, from.z), //wizard position
    new THREE.Vector3(to.x, to.y, to.z), //dragon position
  );

  const geometry = new THREE.TubeGeometry(curve, 1, Spell.radius, 8);
  const material = new THREE.MeshBasicMaterial({
    color: new THREE.Color(Colors.spell).multiplyScalar(Spell.brightness), // brighter than anything else, so only the beam glows
    transparent: true,
    opacity: 0, // invisible until the player casts
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geometry, material);

  return mesh;
};
