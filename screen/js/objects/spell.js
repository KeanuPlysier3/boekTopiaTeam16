import * as THREE from 'three/webgpu';
import { Spell } from '../constants/spell';
import { Colors } from '../constants/colors';

export const createSpell = (boothNumber, from, to) => {
  const wand = Spell.wandOffsets[boothNumber - 1]; // the tip of this wizard's wand

  const curve = new THREE.LineCurve3( //tube geometry needs a curve to follow.
    new THREE.Vector3(from.x + wand.x, from.y + wand.y, from.z), //tip of the wand
    new THREE.Vector3(to.x, to.y, to.z), //dragon position
  );

  const geometry = new THREE.TubeGeometry(curve, 1, Spell.radius, 8);
  const material = new THREE.MeshBasicMaterial({
    color: new THREE.Color(Spell.colors[boothNumber - 1]).multiplyScalar(Spell.brightness), // brighter than anything else, so only the beam glows
    transparent: true,
    opacity: 0, // invisible until the player casts
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geometry, material);

  return mesh;
};
