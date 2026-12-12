//IMPORTS
import * as THREE from 'three/webgpu';
import { SPELL } from '../constants/spell';
import { COLORS } from '../constants/colors';

//GLOBALS
const RADIAL = 8;

//GROUP: BEAM

//CREATE
export const createSpell = (boothNumber, from, to) => {
  const wand = SPELL.wandOffsets[boothNumber - 1];

  const tip = new THREE.Vector3(from.x + wand.x, from.y + wand.y, from.z);

  const target = new THREE.Vector3(to.x, to.y, to.z); // aimed again every frame
  const curve = beamCurve(tip, target, 0, boothNumber);

  const geometry = taperedTube(curve);
  const material = new THREE.MeshBasicMaterial({
    color: new THREE.Color(SPELL.colors[boothNumber - 1]).multiplyScalar(SPELL.brightness),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData.tip = tip;
  mesh.userData.target = target;
  mesh.userData.seed = boothNumber;

  return mesh;
};

//AIM
export const aimSpell = (spell, to, time = performance.now()) => {
  spell.userData.target = to.clone();
  const curve = beamCurve(spell.userData.tip, to, time, spell.userData.seed);
  spell.geometry.dispose();
  spell.geometry = taperedTube(curve);
};

//CURVE
const beamCurve = (from, to, time, seed) => {
  const lift = new THREE.Vector3(0, from.distanceTo(to) * SPELL.arc, 0);
  return new THREE.CubicBezierCurve3(
    from,
    from.clone().lerp(to, 0.25).add(lift).add(sway(time, seed)),
    from.clone().lerp(to, 0.75).add(lift).add(sway(time, seed + 2)),
    to,
  );
};

//TAPER
const taperedTube = (curve) => {
  const geometry = new THREE.TubeGeometry(curve, SPELL.segments, SPELL.radius, RADIAL);
  const position = geometry.attributes.position;
  const vertex = new THREE.Vector3();

  for (let ring = 0; ring <= SPELL.segments; ring++) {
    const t = ring / SPELL.segments;
    const centre = curve.getPointAt(t);
    const scale = THREE.MathUtils.lerp(1, SPELL.endRadius, t);

    //SHRINK RING
    for (let corner = 0; corner <= RADIAL; corner++) {
      const index = ring * (RADIAL + 1) + corner;
      vertex.fromBufferAttribute(position, index).sub(centre).multiplyScalar(scale).add(centre);
      position.setXYZ(index, vertex.x, vertex.y, vertex.z);
    }
  }
  return geometry;
};

//SWAY
const sway = (time, offset) => new THREE.Vector3(
  Math.sin(time * 0.004 + offset) * SPELL.sway,
  Math.cos(time * 0.003 + offset) * SPELL.sway,
  0,
);

//GROUP: AURA

//CREATE
export const createAura = (boothNumber, size) => {
  const geometry = new THREE.BoxGeometry(
    size.length + SPELL.auraPadding * 2,
    size.thickness + SPELL.auraPadding * 2,
    size.width + SPELL.auraPadding * 2,
  );
  const material = new THREE.MeshBasicMaterial({
    color: new THREE.Color(SPELL.colors[boothNumber - 1]).multiplyScalar(SPELL.brightness),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = size.thickness / 2;
  return mesh;
};

//REMOVE
export const removeAura = (aura) => {
  aura.removeFromParent();
  aura.geometry.dispose();
  aura.material.dispose();
};
