import * as THREE from 'three/webgpu';
import { Spell } from '../constants/spell';
import { Colors } from '../constants/colors';

//SWAY
// a slow wobble for one pull point of the curve. offset makes every beam and pull point move differently
const sway = (time, offset) => new THREE.Vector3(
  Math.sin(time * 0.004 + offset) * Spell.sway,
  Math.cos(time * 0.003 + offset) * Spell.sway,
  0,
);

//BEAM CURVE
// from the wand, first upwards, then curving down onto the target, swaying a little
const beamCurve = (from, to, time, seed) => {
  const lift = new THREE.Vector3(0, from.distanceTo(to) * Spell.arc, 0); // how high the arc goes, grows with the distance
  return new THREE.CubicBezierCurve3(
    from,
    from.clone().lerp(to, 0.25).add(lift).add(sway(time, seed)),     // first pull point: early in the beam, upwards
    from.clone().lerp(to, 0.75).add(lift).add(sway(time, seed + 2)), // second pull point: late in the beam, upwards
    to,
  );
};

//TAPERED TUBE
// a tube along the curve that gets thinner towards the target
// the tube is made of rings, one per segment: every ring is pulled towards the middle of the beam a bit more
const RADIAL = 8; // corners per ring
const taperedTube = (curve) => {
  const geometry = new THREE.TubeGeometry(curve, Spell.segments, Spell.radius, RADIAL);
  const position = geometry.attributes.position;
  const vertex = new THREE.Vector3();

  for (let ring = 0; ring <= Spell.segments; ring++) {
    const t = ring / Spell.segments; // 0 at the wand, 1 at the target
    const centre = curve.getPointAt(t); // the middle of the beam at this ring, the same point the tube used
    const scale = THREE.MathUtils.lerp(1, Spell.endRadius, t);

    for (let corner = 0; corner <= RADIAL; corner++) {
      const index = ring * (RADIAL + 1) + corner;
      vertex.fromBufferAttribute(position, index).sub(centre).multiplyScalar(scale).add(centre);
      position.setXYZ(index, vertex.x, vertex.y, vertex.z);
    }
  }

  return geometry;
};

export const createSpell = (boothNumber, from, to) => {
  const wand = Spell.wandOffsets[boothNumber - 1]; // the tip of this wizard's wand

  const tip = new THREE.Vector3(from.x + wand.x, from.y + wand.y, from.z); //tip of the wand

  const target = new THREE.Vector3(to.x, to.y, to.z); //dragon position
  const curve = beamCurve(tip, target, 0, boothNumber); //tube geometry needs a curve to follow.

  const geometry = taperedTube(curve);
  const material = new THREE.MeshBasicMaterial({
    color: new THREE.Color(Spell.colors[boothNumber - 1]).multiplyScalar(Spell.brightness), // brighter than anything else, so only the beam glows
    transparent: true,
    opacity: 0, // invisible until the player casts
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData.tip = tip; // remembered, so the beam can be aimed again later
  mesh.userData.target = target; // where it points now, so it can keep swaying at the same spot
  mesh.userData.seed = boothNumber; // every wizard's beam sways differently

  return mesh;
};

//AIM SPELL
// rebuilds the beam from the wand tip to a target, curved and swaying at this moment in time
export const aimSpell = (spell, to, time = performance.now()) => {
  spell.userData.target = to.clone();
  const curve = beamCurve(spell.userData.tip, to, time, spell.userData.seed);
  spell.geometry.dispose(); // free the old beam's memory
  spell.geometry = taperedTube(curve);
};

//AURA
// a see-through box around a saved book, in the wizard's colour, with the same glow as the beam
export const createAura = (boothNumber, size) => {
  const geometry = new THREE.BoxGeometry(
    size.length + Spell.auraPadding * 2,
    size.thickness + Spell.auraPadding * 2,
    size.width + Spell.auraPadding * 2,
  );
  const material = new THREE.MeshBasicMaterial({
    color: new THREE.Color(Spell.colors[boothNumber - 1]).multiplyScalar(Spell.brightness), // brighter than 1, so the bloom picks it up
    transparent: true,
    opacity: 0,        // invisible until the beam appears
    depthWrite: false, // see-through: it doesn't hide the book inside it
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = size.thickness / 2; // the book's centre point is on its bottom cover, the box goes around the middle
  return mesh;
};

//REMOVE AURA
// takes the box off its book and frees its memory
export const removeAura = (aura) => {
  aura.removeFromParent();
  aura.geometry.dispose();
  aura.material.dispose();
};
