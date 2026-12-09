import * as THREE from 'three/webgpu';
import { Spell } from '../constants/spell';
import { Colors } from '../constants/colors';

const RADIAL = 8; // corners per ring of the tube

//WOBBLE
const sway = (time, offset) => new THREE.Vector3(
  Math.sin(time * 0.004 + offset) * Spell.sway,
  Math.cos(time * 0.003 + offset) * Spell.sway,
  0,
);

//BEAM CURVE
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
const taperedTube = (curve) => {
  const geometry = new THREE.TubeGeometry(curve, Spell.segments, Spell.radius, RADIAL);
  const position = geometry.attributes.position;
  const vertex = new THREE.Vector3();

  for (let ring = 0; ring <= Spell.segments; ring++) {
    const t = ring / Spell.segments; // 0 at the wand, 1 at the target
    const centre = curve.getPointAt(t); //middle of that specific ring.
    const scale = THREE.MathUtils.lerp(1, Spell.endRadius, t); // how much smaller the ring is than the wand's tip

  //scale each ring down
  for (let corner = 0; corner <= RADIAL; corner++) {
      const index = ring * (RADIAL + 1) + corner;//Index of point in the position array
      vertex.fromBufferAttribute(position, index).sub(centre).multiplyScalar(scale).add(centre);
      position.setXYZ(index, vertex.x, vertex.y, vertex.z);
    }
  }
  return geometry;
};


export const createSpell = (boothNumber, from, to) => {
  const wand = Spell.wandOffsets[boothNumber - 1]; //WAND POSITION OFFSETS

  const tip = new THREE.Vector3(from.x + wand.x, from.y + wand.y, from.z); //WAND POSITION

  const target = new THREE.Vector3(to.x, to.y, to.z); //later changed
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
export const aimSpell = (spell, to, time = performance.now()) => {
  spell.userData.target = to.clone();
  const curve = beamCurve(spell.userData.tip, to, time, spell.userData.seed);
  spell.geometry.dispose(); // free the old beam's memory
  spell.geometry = taperedTube(curve);//REPLACED WITH NEW BEAM AND TARGET
};

//AURA
export const createAura = (boothNumber, size) => {
  const geometry = new THREE.BoxGeometry(
    size.length + Spell.auraPadding * 2,
    size.thickness + Spell.auraPadding * 2,
    size.width + Spell.auraPadding * 2,
  );
  const material = new THREE.MeshBasicMaterial({
    color: new THREE.Color(Spell.colors[boothNumber - 1]).multiplyScalar(Spell.brightness),
    transparent: true,
    opacity: 0,       
    depthWrite: false, 
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = size.thickness / 2;
  return mesh;
};

//REMOVE AURA
export const removeAura = (aura) => {
  aura.removeFromParent();
  aura.geometry.dispose();
  aura.material.dispose();
};
