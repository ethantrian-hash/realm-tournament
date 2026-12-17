// Realm Tournament — props and architecture.
import * as THREE from 'three';
import { P, paint, basic, M, G, GEO, jitter, glowSprite, starSprite, signBoard, signTexture, rng, mergeStatic } from './art.js';
import { hasBlender, bmClone, bmFind } from './blender.js';

// ============================================================ THE CROOKED HOUSE
function createHouseFromBlender(stage = 0, opts = {}) {
  const house = new THREE.Group(); const refs = { rooms: {}, windows: [] };
  const root = bmClone('house'); house.add(root); refs.root = root;
  const f = (n) => bmFind(root, n);
  for (let i = 1; i <= 5; i++) { const r = f('Room' + i); refs.rooms[i] = r; if (r) r.visible = stage >= i; }
  refs.up = f('UpperFloor'); refs.chimney = f('Chimney'); refs.smokeAnchor = f('SmokeAnchor') || root;
  // warm halos on the front windows; the painted glass in the Blender house does the rest
  for (const [x, y, z, col, size, op] of [[-2.15, 1.62, 2.7, '#ffc46a', 1.7, 0.07], [2.3, 1.62, 2.7, '#ffc46a', 1.7, 0.07], [0.2, 2.0, 2.85, '#ffd58a', 1.2, 0.05]]) {
    const gl = glowSprite(col, size, op, 1.0); gl.position.set(x, y, z); root.add(gl); refs.windows.push(gl);
  }
  // hanging crooked sign by the door
  signBoard(house, 'THE CROOKED\nHOUSE', [-2.05, 3.18, 2.74], { w: 1.55, h: 0.86, bg: '#2a1a5e', ry: 0.04 });
  const woodD = paint('#2c1818', { style: 'wood', rough: 0.42 });
  M(house, GEO.cyl(0.03, 0.03, 0.6, 5), woodD, [-2.65, 3.66, 2.68], { rz: 0.24 });
  M(house, GEO.cyl(0.03, 0.03, 0.6, 5), woodD, [-1.45, 3.66, 2.68], { rz: -0.24 });
  house.userData = refs; return house;
}

export function createHouse(stage = 0, opts = {}) {
  if (hasBlender('house')) return createHouseFromBlender(stage, opts);
  const house = new THREE.Group(); const refs = { rooms: {}, windows: [] };
  const plaster = paint('#d6c3a2', { style: 'stone', rough: 0.4 }); const plaster2 = paint('#b7a2cd', { style: 'stone', rough: 0.42 });
  const wood = paint('#4d2c21', { style: 'wood', rough: 0.36 }); const woodD = paint('#2c1818', { style: 'wood', rough: 0.42 });
  const roof = paint('#7c213d', { rough: 0.36 }); const roof2 = paint('#4f183a', { rough: 0.4 });
  const stone = paint('#454074', { style: 'stone', rough: 0.45 });
  const glowWin = basic('#ffd88a', { mult: 0.95 }); const glowWin2 = basic('#ffbf6a', { mult: 0.9 });
  // foundation
  M(house, GEO.box(8.5, 0.55, 5.0), stone, [0, 0.28, 0]);
  // ground floor
  const gFloor = G(house, [0, 1.6, 0]); refs.gFloor = gFloor;
  M(gFloor, GEO.box(7.5, 2.2, 4.3), plaster, [0, 0, 0]);
  // crooked timber frame
  for (const x of [-3.66, -1.3, 1.2, 3.66]) M(gFloor, GEO.box(0.2, 2.26, 4.38), wood, [x, 0, 0]);
  for (const y of [-0.98, 0.98]) M(gFloor, GEO.box(7.64, 0.19, 4.44), wood, [0, y, 0]);
  M(gFloor, GEO.box(0.17, 2.7, 0.18), wood, [-2.5, 0.05, 2.2], { rz: -0.68 }); M(gFloor, GEO.box(0.17, 2.7, 0.18), wood, [2.55, 0.02, 2.2], { rz: 0.7 });
  M(gFloor, GEO.box(0.17, 2.6, 0.18), wood, [-2.5, 0.05, -2.2], { rz: 0.68 }); M(gFloor, GEO.box(0.17, 2.6, 0.18), wood, [2.55, 0.02, -2.2], { rz: -0.7 });
  // front door (local y = 1.6 + offset)
  M(house, GEO.box(1.42, 2.06, 0.2), woodD, [0.2, 1.52, 2.16]);
  M(house, GEO.box(1.14, 1.86, 0.14), paint('#2a3b8e', { style: 'wood', rough: 0.32 }), [0.2, 1.48, 2.23]);
  M(house, GEO.box(0.86, 0.68, 0.06), paint('#3548a8', { style: 'wood', rough: 0.3 }), [0.2, 1.9, 2.31]); M(house, GEO.box(0.86, 0.68, 0.06), paint('#263486', { style: 'wood', rough: 0.3 }), [0.2, 1.13, 2.31]);
  M(house, GEO.cyl(0.1, 0.1, 0.09, 7), paint(P.gold, { style: 'metal', metal: 0.55, rough: 0.22 }), [0.55, 1.5, 2.36], { rx: Math.PI / 2 });
  M(house, GEO.box(0.34, 0.44, 0.06), glowWin2, [0.2, 1.95, 2.345], { cast: false });
  M(house, GEO.box(0.07, 0.44, 0.08), woodD, [0.2, 1.95, 2.36]); M(house, GEO.box(0.34, 0.07, 0.08), woodD, [0.2, 1.95, 2.36]);
  M(house, GEO.box(1.8, 0.22, 0.9), stone, [0.2, 0.38, 2.6]); M(house, GEO.box(1.62, 0.2, 0.62), stone, [0.2, 0.22, 2.82]);
  // porch posts and tiny roof
  M(house, GEO.cyl(0.09, 0.11, 2.1, 6), wood, [-0.95, 1.55, 2.9]); M(house, GEO.cyl(0.09, 0.11, 2.1, 6), wood, [1.35, 1.55, 2.9]);
  M(house, GEO.box(2.9, 0.16, 1.25), roof2, [0.2, 2.68, 2.65], { rx: 0.12 });
  // ground-floor windows (front + sides)
  const addWindow = (parent, x, y, z, w, h, ry = 0) => {
    const win = G(parent, [x, y, z], { ry });
    M(win, GEO.box(w + 0.22, h + 0.22, 0.12), woodD, [0, 0, 0]);
    const glass = M(win, GEO.box(w, h, 0.07), glowWin, [0, 0, 0.06], { cast: false, recv: false });
    M(win, GEO.box(0.07, h, 0.1), woodD, [0, 0, 0.08]); M(win, GEO.box(w, 0.07, 0.1), woodD, [0, 0, 0.08]);
    M(win, GEO.box(w + 0.36, 0.12, 0.25), wood, [0, -h / 2 - 0.13, 0.02]);
    const gl = glowSprite('#ffc46a', 1.9, 0.22, 1.0); gl.position.set(0, 0, 0.25); win.add(gl);
    refs.windows.push(glass);
    return win;
  };
  addWindow(gFloor, -2.15, 0.05, 2.18, 1.05, 1.08); addWindow(gFloor, 2.3, 0.05, 2.18, 0.95, 1.08);
  addWindow(gFloor, -3.78, 0.05, 0.6, 0.95, 1.05, -Math.PI / 2); addWindow(gFloor, 3.78, 0.05, 0.2, 0.95, 1.05, Math.PI / 2);
  // window boxes
  M(gFloor, GEO.box(1.3, 0.2, 0.36), wood, [-2.15, -0.66, 2.33]); for (let i = 0; i < 5; i++) { M(gFloor, GEO.ico(0.11), paint(i % 2 ? '#d23a62' : '#b8ff38'), [-2.62 + i * 0.24, -0.52, 2.35]); M(gFloor, GEO.cone(0.05, 0.2, 4), paint('#3f8f52'), [-2.62 + i * 0.24, -0.45, 2.35]); }
  // upper floor — crooked
  const up = G(house, [0.32, 3.55, -0.15], { rz: 0.035 }); refs.up = up;
  M(up, GEO.box(6.6, 2.05, 3.7), plaster2, [0, 0, 0]);
  for (const x of [-3.2, -1.1, 1.1, 3.2]) M(up, GEO.box(0.2, 2.1, 3.78), wood, [x, 0, 0]);
  M(up, GEO.box(6.72, 0.19, 4.36), wood, [0, -0.92, 0.28]); M(up, GEO.box(6.72, 0.19, 3.82), wood, [0, 0.94, 0]);
  M(up, GEO.box(0.16, 2.5, 0.18), wood, [-2.2, 0, 1.9], { rz: 0.66 }); M(up, GEO.box(0.16, 2.5, 0.18), wood, [2.2, 0, 1.9], { rz: -0.66 });
  addWindow(up, -1.95, 0.0, 1.88, 0.95, 1.1); addWindow(up, 1.85, 0.0, 1.88, 1.15, 1.1);
  // tiny sill plant
  M(up, GEO.cyl(0.17, 0.13, 0.26, 6), paint(P.copper, { metal: 0.35, rough: 0.3 }), [1.85, -0.72, 2.05]); M(up, GEO.cone(0.14, 0.55, 5), paint('#4b9b58'), [1.85, -0.38, 2.05]); M(up, GEO.ico(0.12), paint('#7a45e6'), [1.95, -0.2, 2.06]);
  // roof slabs — steep, bent, shingled with patches
  const roofG = G(house, [0.15, 5.25, -0.12]);
  M(roofG, GEO.box(4.95, 0.26, 5.15), roof, [-2.05, 0.1, 0], { rz: 0.74, ry: 0.02 });
  M(roofG, GEO.box(4.95, 0.26, 5.15), roof, [2.0, 0.1, 0], { rz: -0.74 });
  M(roofG, GEO.box(0.34, 0.34, 5.3), roof2, [-0.06, 1.72, 0], { rz: 0.02 });
  // shingle patches
  for (let i = 0; i < 8; i++) { const side = i % 2 ? 1 : -1; M(roofG, GEO.box(0.85, 0.12, 0.7), i % 3 === 0 ? roof2 : paint('#9b2b49', { rough: 0.42 }), [side * (1.2 + (i % 4) * 0.62), 0.55 + (i % 4) * 0.44, -1.7 + (i % 3) * 1.3], { rz: -side * 0.74 }); }
  // glowing attic moon hole
  addWindow(roofG, 0.28, 0.32, 2.32, 0.62, 0.62);
  // twisted chimney stack
  const chim = G(house, [2.55, 5.45, -1.25], { rz: -0.16 });
  M(chim, GEO.box(0.95, 2.1, 0.95), stone, [0, 0.4, 0]); M(chim, GEO.box(1.05, 0.2, 1.05), woodD, [0, 1.38, 0]); M(chim, GEO.box(0.88, 0.85, 0.88), stone, [0, 1.85, 0], { rz: 0.22 });
  M(chim, GEO.box(1.02, 0.16, 1.02), roof2, [-0.14, 2.3, 0], { rz: 0.22 });
  M(chim, GEO.cyl(0.27, 0.25, 0.42, 6), paint('#2d2854', { style: 'stone' }), [-0.18, 2.6, 0], { rz: 0.22 });
  const smoke = G(chim, [-0.26, 2.95, 0]); refs.smokeAnchor = smoke;
  // hanging crooked sign by the door
  signBoard(house, 'THE CROOKED\nHOUSE', [-1.9, 2.85, 2.42], { w: 1.5, h: 0.86, bg: '#2a1a5e', ry: 0.04 });
  M(house, GEO.cyl(0.03, 0.03, 0.55, 5), woodD, [-2.55, 3.2, 2.42], { rz: 0.25 }); M(house, GEO.cyl(0.03, 0.03, 0.55, 5), woodD, [-1.3, 3.2, 2.42], { rz: -0.25 });

  // ---------- ROOM 1: potion shelf (left bay) ----------
  const r1 = G(house, [-4.15, 1.25, 0.15], { ry: 0.08 });
  M(r1, GEO.box(1.75, 2.65, 1.75), wood, [0, 1.25, 0]);
  M(r1, GEO.box(1.42, 2.28, 0.12), paint('#1a1238', { rough: 0.5 }), [0, 1.28, 0.86]);
  for (let s = 0; s < 4; s++) {
    M(r1, GEO.box(1.42, 0.09, 0.3), paint('#6c4128', { style: 'wood' }), [0, 0.34 + s * 0.6, 0.88]);
    for (let i = 0; i < 5; i++) {
      const col = ['#ff5d6f', '#6fb8ff', '#a9f23c', '#ffd166', '#c38bff'][(i + s * 2) % 5];
      const bx = -0.5 + i * 0.25, by = 0.39 + s * 0.6;
      M(r1, GEO.cyl(0.045, 0.075, 0.22 + (i % 2) * 0.08, 6), basic(col, { mult: 0.95, opacity: 0.92 }), [bx, by + 0.12, 0.93], { cast: false });
      M(r1, GEO.cyl(0.032, 0.045, 0.09, 6), paint('#f1e2c4'), [bx, by + 0.27 + (i % 2) * 0.04, 0.93]);
    }
  }
  M(r1, GEO.box(2.0, 0.16, 2.05), roof2, [0, 2.63, 0], { rz: 0.1, rx: 0.06 });
  const r1g = glowSprite('#ffb86b', 2.8, 0.26, 1.0); r1g.position.set(0, 1.25, 1.0); r1.add(r1g);
  refs.rooms[1] = r1;

  // ---------- ROOM 2: music room (right wing) ----------
  const r2 = G(house, [4.45, 1.45, 0.35], { rz: -0.03 });
  M(r2, GEO.box(2.25, 2.75, 2.6), paint('#6f58b3', { style: 'stone', rough: 0.38 }), [0, 1.38, 0]);
  for (const x of [-1.06, 1.06]) M(r2, GEO.box(0.18, 2.8, 2.68), wood, [x, 1.38, 0]);
  M(r2, GEO.box(2.3, 0.2, 2.68), wood, [0, 2.66, 0]);
  M(r2, GEO.box(1.9, 0.24, 1.95), roof, [-0.85, 3.25, 0], { rz: 0.72 }); M(r2, GEO.box(1.9, 0.24, 1.95), roof, [0.85, 3.25, 0], { rz: -0.72 });
  // huge golden gramophone horn perched on the roof
  const horn = G(r2, [0.3, 3.9, 0.2], { rx: -0.52, rz: -0.16 });
  M(horn, GEO.cyl(0.09, 0.12, 0.8, 6), paint(P.goldDeep, { style: 'metal', metal: 0.5, rough: 0.25 }), [0, 0, 0]);
  M(horn, GEO.cyl(0.24, 0.14, 0.95, 9), paint(P.gold, { style: 'metal', metal: 0.6, rough: 0.2, side: THREE.DoubleSide }), [0, 0.86, 0]);
  M(horn, GEO.torus(0.26, 0.055, 6, 14), paint('#ffe4a0', { style: 'metal', metal: 0.6, rough: 0.18 }), [0, 1.34, 0], { rx: Math.PI / 2 });
  for (let i = 0; i < 4; i++) { const n = starSprite('#ffd166', 0.44, 0.95); n.position.set(-0.9 + i * 0.55, 3.35 + (i % 2) * 0.5, 0.85); r2.add(n); }
  addWindow(r2, 0, 1.45, 1.32, 0.92, 0.95);
  M(r2, GEO.cyl(0.32, 0.3, 0.25, 7), paint(P.gold, { style: 'metal', metal: 0.5, rough: 0.26 }), [0.6, 3.95, 0.2]);
  refs.rooms[2] = r2;

  // ---------- ROOM 3: greenhouse (glass dome, above the potion bay) ----------
  const r3 = G(house, [-4.25, 3.52, 0.2]);
  M(r3, GEO.cyl(1.05, 1.12, 0.52, 8), wood, [0, 0, 0]);
  const glassMat = new THREE.MeshStandardMaterial({ color: '#a9ffe0', transparent: true, opacity: 0.28, roughness: 0.12, metalness: 0.1, flatShading: true, emissive: '#4dffcf', emissiveIntensity: 0.12, side: THREE.DoubleSide, depthWrite: false });
  M(r3, GEO.sph(0.98, 8, 5), glassMat, [0, 0.5, 0], { sy: 0.95, cast: false, recv: false });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI; M(r3, GEO.torus(1.0, 0.025, 4, 14, Math.PI), paint('#d8c99c', { style: 'metal', metal: 0.35, rough: 0.3 }), [0, 0.5, 0], { rx: Math.PI / 2, rz: a, sy: 0.95 }); }
  M(r3, GEO.cyl(0.035, 0.045, 1.5, 5), paint('#477a42'), [0.05, 0.78, 0.05], { rz: 0.1 });
  M(r3, GEO.cone(0.24, 0.7, 5), paint('#5fbc54'), [-0.25, 0.92, 0.08], { rz: 0.8 }); M(r3, GEO.cone(0.22, 0.62, 5), paint('#3f9e59'), [0.3, 1.0, 0], { rz: -0.8 });
  M(r3, GEO.ico(0.2, 1), paint('#d62e4e'), [0.08, 1.55, 0.1]); M(r3, GEO.cone(0.25, 0.38, 5), paint('#d62e4e'), [0.08, 1.38, 0.1], { rx: Math.PI });
  M(r3, GEO.oct(0.09), basic('#ffe08a', { mult: 1.2 }), [0.08, 1.48, 0.26], { cast: false });
  const r3g = glowSprite('#8fffc6', 2.6, 0.28, 1.0); r3g.position.set(0, 0.9, 0.2); r3.add(r3g);
  refs.rooms[3] = r3;

  // ---------- ROOM 4: map attic (top tower with orrery) ----------
  const r4 = G(house, [1.45, 6.15, -0.7], { rz: -0.025 });
  M(r4, GEO.box(2.35, 1.75, 2.2), plaster, [0, 0.85, 0]);
  for (const x of [-1.13, 1.13]) M(r4, GEO.box(0.2, 1.8, 2.28), wood, [x, 0.85, 0]);
  M(r4, GEO.box(2.4, 0.2, 2.28), wood, [0, 1.62, 0]);
  M(r4, GEO.cone(1.82, 1.45, 4), roof, [0, 2.38, 0], { ry: Math.PI / 4, rz: -0.03 });
  M(r4, GEO.box(1.05, 0.85, 0.1), basic('#2b2a7a', { mult: 0.9 }), [0, 0.9, 1.12], { cast: false });
  for (let i = 0; i < 6; i++) { const n = starSprite(i % 2 ? '#ffd166' : '#d7b8ff', 0.24, 0.9); n.position.set(-0.35 + (i % 3) * 0.35, 0.68 + Math.floor(i / 3) * 0.42, 1.2); r4.add(n); }
  M(r4, GEO.cyl(0.06, 0.06, 0.95, 5), woodD, [0, 0.9, 1.18]); M(r4, GEO.box(1.1, 0.07, 0.08), woodD, [0, 0.9, 1.18]);
  // telescope & rolled maps
  const tel = G(r4, [-0.5, 2.0, 0.5], { rx: -0.6, rz: 0.5 }); M(tel, GEO.cyl(0.14, 0.2, 1.1, 7), paint(P.gold, { style: 'metal', metal: 0.5, rough: 0.26 }), [0, 0.4, 0]); M(tel, GEO.cyl(0.17, 0.17, 0.09, 7), paint('#3a2a6a'), [0, 0.98, 0]);
  M(r4, GEO.cyl(0.1, 0.1, 0.55, 6), paint('#e8d7a8', { rough: 0.5 }), [1.15, 1.86, 0.3], { rz: 0.6, rx: 0.3 });
  // orrery
  const orr = G(r4, [2.2, 1.4, 1.1]); M(orr, GEO.cyl(0.035, 0.035, 0.8, 5), paint(P.gold, { style: 'metal', metal: 0.5 }), [0, 0, 0]); M(orr, GEO.torus(0.42, 0.028, 4, 18), paint(P.gold, { style: 'metal', metal: 0.55, rough: 0.22 }), [0, 0.35, 0], { rx: Math.PI / 2 }); M(orr, GEO.torus(0.28, 0.022, 4, 16), paint('#ffe5a6', { style: 'metal', metal: 0.5 }), [0, 0.47, 0], { rx: Math.PI / 2, rz: 0.3 }); M(orr, GEO.ico(0.08), basic('#b8ff38', { mult: 1.2 }), [0.42, 0.36, 0], { cast: false });
  refs.orrery = orr;
  refs.rooms[4] = r4;

  // ---------- ROOM 5: the locked child's bedroom (small dormer) ----------
  const r5 = G(house, [-1.05, 4.72, 1.36]);
  M(r5, GEO.box(1.95, 1.6, 1.35), paint('#3a4ca8', { style: 'stone', rough: 0.38 }), [0, 0.3, 0]);
  M(r5, GEO.box(2.05, 0.14, 1.45), wood, [0, -0.46, 0]);
  M(r5, GEO.box(1.35, 0.2, 1.6), roof2, [-0.53, 1.22, 0], { rz: 0.56 }); M(r5, GEO.box(1.35, 0.2, 1.6), roof2, [0.53, 1.22, 0], { rz: -0.56 });
  M(r5, GEO.box(1.86, 0.16, 0.16), woodD, [0, -0.48, 0.72]);
  // little door
  const doorMat = new THREE.MeshStandardMaterial({ map: (paint('#24327f', { style: 'wood' })).map, color: '#9fb4ff', roughness: 0.32, metalness: 0.05, flatShading: true, emissive: new THREE.Color('#ffcf6a'), emissiveIntensity: 0 });
  M(r5, GEO.box(0.78, 1.12, 0.12), woodD, [-0.28, 0.08, 0.7]);
  const bedDoor = M(r5, GEO.box(0.62, 0.98, 0.08), doorMat, [-0.28, 0.06, 0.78]);
  M(r5, GEO.oct(0.055), basic('#ffe08a', { mult: 1.05 }), [-0.28, 0.2, 0.84], { cast: false, recv: false });
  M(r5, GEO.cyl(0.04, 0.04, 0.08, 6), paint(P.gold, { style: 'metal', metal: 0.55 }), [-0.06, 0.02, 0.84], { rx: Math.PI / 2 });
  // round window with star mobile
  M(r5, GEO.cyl(0.33, 0.33, 0.09, 10), woodD, [0.48, 0.38, 0.7], { rx: Math.PI / 2 });
  const winMat = basic('#ffd88a', { mult: 0.8, unique: true });
  M(r5, GEO.cyl(0.26, 0.26, 0.1, 10), winMat, [0.48, 0.38, 0.74], { rx: Math.PI / 2, cast: false, recv: false });
  M(r5, GEO.box(0.04, 0.52, 0.05), woodD, [0.48, 0.38, 0.8]); M(r5, GEO.box(0.52, 0.04, 0.05), woodD, [0.48, 0.38, 0.8]);
  // tiny star mobile on a little bracket
  M(r5, GEO.cyl(0.02, 0.02, 0.55, 4), woodD, [0.42, -0.22, 0.95], { rz: 1.1 });
  for (let i = 0; i < 3; i++) { M(r5, GEO.cyl(0.012, 0.012, 0.3 + (i % 2) * 0.15, 4), woodD, [0.24 + i * 0.16, -0.32 - (i % 2) * 0.07, 0.95]); const st = starSprite(i === 1 ? '#ffd166' : '#c7b8ff', 0.26, 0.95); st.position.set(0.24 + i * 0.16, -0.52 - (i % 2) * 0.14, 0.96); r5.add(st); }
  const bedGlow = glowSprite('#ffb85c', 1.8, 0.28, 1.0); bedGlow.position.set(0, 0.2, 0.95); bedGlow.visible = false; r5.add(bedGlow);
  refs.bedroomDoor = bedDoor; refs.bedroomDoorMat = doorMat; refs.bedroomGlow = bedGlow; refs.bedroomWinMat = winMat;
  refs.rooms[5] = r5;

  // visibility
  for (let i = 1; i <= 5; i++) { refs.rooms[i].visible = stage >= i; }
  for (const grp of [gFloor, up, roofG, chim, r1, r2, r3, r4, r5]) mergeStatic(grp);
  mergeStatic(house, { directOnly: true });
  house.userData = refs;
  return house;
}

// ============================================================ NIB'S STALL
function createStallFromBlender() {
  const g = new THREE.Group(); const refs = {};
  const root = bmClone('stall'); g.add(root); refs.root = root;
  // hanging sign + strings, as on the old stall
  signBoard(g, 'NIB · HONEST PRICES', [0, 2.26, 1.28], { w: 2.35, h: 0.6, bg: '#2c1a55', fg: '#ffe3a0' });
  const woodD = paint('#2f1c1c', { style: 'wood', rough: 0.42 });
  M(g, GEO.cyl(0.022, 0.022, 0.3, 4), woodD, [-0.95, 2.63, 1.28]); M(g, GEO.cyl(0.022, 0.022, 0.3, 4), woodD, [0.95, 2.63, 1.28]);
  const gl = glowSprite('#ffd166', 3.6, 0.18, 1.0); gl.position.set(0, 1.9, 0.6); g.add(gl);
  refs.glow = gl; g.userData = refs; return g;
}

export function createStall() {
  if (hasBlender('stall')) return createStallFromBlender();
  const g = new THREE.Group(); const refs = {};
  const wood = paint('#5b3525', { style: 'wood', rough: 0.38 }); const woodD = paint('#2f1c1c', { style: 'wood', rough: 0.42 });
  const red = paint('#b5213c', { rough: 0.4 }); const gold = paint(P.gold, { rough: 0.36 });
  // counter + shelves
  M(g, GEO.box(3.3, 0.95, 1.15), wood, [0, 0.5, 0.15]);
  M(g, GEO.box(3.5, 0.13, 1.35), woodD, [0, 1.02, 0.15]);
  M(g, GEO.box(3.2, 0.08, 0.06), gold, [0, 0.7, 0.74]);
  for (const s of [-1, 1]) M(g, GEO.cyl(0.09, 0.11, 2.75, 6), woodD, [s * 1.6, 1.38, 0.1]);
  M(g, GEO.box(3.5, 0.16, 1.3), woodD, [0, 2.78, 0.1]);
  // striped awning
  for (let i = 0; i < 9; i++) {
    M(g, GEO.box(0.42, 0.12, 2.05), i % 2 ? gold : red, [-1.68 + i * 0.42, 2.86, 0.36], { rx: 0.26 });
    M(g, GEO.box(0.42, 0.34, 0.06), i % 2 ? gold : red, [-1.68 + i * 0.42, 2.57, 1.31], { rx: 0.1 });
  }
  M(g, GEO.box(0.12, 0.12, 2.2), woodD, [-1.7, 2.56, 0.3]); M(g, GEO.box(0.12, 0.12, 2.2), woodD, [1.7, 2.56, 0.3]);
  // hanging sign
  signBoard(g, 'NIB · HONEST PRICES', [0, 2.26, 1.28], { w: 2.35, h: 0.6, bg: '#2c1a55', fg: '#ffe3a0' });
  M(g, GEO.cyl(0.022, 0.022, 0.3, 4), woodD, [-0.95, 2.63, 1.28]); M(g, GEO.cyl(0.022, 0.022, 0.3, 4), woodD, [0.95, 2.63, 1.28]);
  // goods on the counter & back shelf
  const goods = [['#ff5d6f', -1.2], ['#6fb8ff', -0.75], ['#a9f23c', -0.3], ['#ffd166', 0.15], ['#c38bff', 0.6], ['#ff8b52', 1.05]];
  goods.forEach(([col, x], i) => {
    M(g, GEO.cyl(0.055, 0.085, 0.24, 6), basic(col, { mult: 0.95 }), [x, 1.22, 0.36 + (i % 2) * 0.22], { cast: false });
    M(g, GEO.cyl(0.036, 0.05, 0.1, 6), paint('#f1e2c4'), [x, 1.39, 0.36 + (i % 2) * 0.22]);
    M(g, GEO.cyl(0.06, 0.08, 0.22, 6), basic(col, { mult: 0.8 }), [x * 0.86, 2.42, -0.32], { cast: false });
  });
  M(g, GEO.box(0.62, 0.2, 0.44), paint('#4a2b22', { style: 'wood' }), [-0.9, 1.62, -0.28]);
  M(g, GEO.cyl(0.18, 0.22, 0.2, 7), paint(P.gold, { style: 'metal', metal: 0.5, rough: 0.24 }), [0.95, 1.58, -0.3]); M(g, GEO.cyl(0.04, 0.04, 0.95, 5), paint(P.gold, { style: 'metal', metal: 0.5 }), [0.95, 2.05, -0.3]);
  // hanging moon tokens / trinkets
  for (let i = 0; i < 4; i++) { const s = starSprite(i % 2 ? '#ffd166' : '#c7b8ff', 0.3, 0.9); s.position.set(-1.35 + i * 0.88, 2.42, 1.05); g.add(s); }
  // crate beside stall
  M(g, GEO.box(0.75, 0.65, 0.7), wood, [2.0, 0.33, -0.1], { ry: 0.2 }); M(g, GEO.box(0.8, 0.1, 0.75), woodD, [2.0, 0.68, -0.1], { ry: 0.2 });
  const gl = glowSprite('#ffd166', 3.6, 0.18, 1.0); gl.position.set(0, 1.9, 0.6); g.add(gl);
  refs.glow = gl; mergeStatic(g); g.userData = refs; return g;
}

// ============================================================ LANTERNS / CANDLES / FLOWERS
function createLanternFromBlender(color = '#ffd166', opts = {}) {
  const g = new THREE.Group(); const refs = {};
  const root = bmClone('lantern'); g.add(root); refs.root = root; refs.top = root;
  const h = opts.height || 2.05; root.scale.setScalar(h / 2.05);
  const glass = bmFind(root, 'Glass');
  const glassMat = basic(color, { mult: 0.3, unique: true, opacity: 0.9 });
  if (glass) glass.material = glassMat;
  const flame = M(root, GEO.cone(0.085, 0.24, 5), basic('#fff0b0', { mult: 1.5 }), [0, 1.8, 0.42], { cast: false, recv: false }); flame.visible = false;
  const glow = glowSprite(color, 1.15, 0.24, 1.15); glow.position.set(0, 1.82, 0.44); root.add(glow); glow.visible = false;
  const light = new THREE.PointLight(color, 0, 7, 2); light.position.set(0, 1.82, 0.58); root.add(light);
  refs.glass = glass; refs.glassMat = glassMat; refs.flame = flame; refs.glow = glow; refs.light = light; refs.color = color; refs.lit = false;
  g.userData = refs;
  g.userData.setLit = (lit, silent = false) => {
    refs.lit = !!lit;
    if (refs.glassMat) refs.glassMat.color.set(new THREE.Color(color).multiplyScalar(lit ? 1.3 : 0.28));
    refs.flame.visible = !!lit; refs.glow.visible = !!lit;
    refs.light.intensity = lit ? 8 : 0;
  };
  g.userData.setLit(!!opts.lit, true);
  return g;
}

export function createLantern(color = '#ffd166', opts = {}) {
  if (hasBlender('lantern')) return createLanternFromBlender(color, opts);
  const g = new THREE.Group(); const refs = {};
  const metal = paint('#2b2a56', { style: 'metal', metal: 0.45, rough: 0.3 });
  const h = opts.height || 2.05;
  M(g, GEO.cyl(0.07, 0.12, 0.24, 6), metal, [0, 0.12, 0]);
  M(g, GEO.cyl(0.045, 0.06, h, 6), metal, [0, h / 2, 0], { rz: opts.crooked === false ? 0 : 0.035 });
  M(g, GEO.cyl(0.05, 0.05, 0.08, 6), metal, [0, h * 0.55, 0]);
  // arm reaching forward
  const top = G(g, [0, h - 0.05, 0]);
  M(top, GEO.box(0.07, 0.07, 0.5), metal, [0, 0.08, 0.2]);
  M(top, GEO.cone(0.26, 0.24, 6), metal, [0, 0.06, 0.42]);
  const glassMat = basic(color, { mult: 0.3, unique: true, opacity: 0.9 });
  const glass = M(top, GEO.cyl(0.17, 0.21, 0.36, 6), glassMat, [0, -0.2, 0.42], { cast: false, recv: false });
  M(top, GEO.cyl(0.22, 0.22, 0.08, 6), metal, [0, -0.42, 0.42]);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; M(top, GEO.box(0.035, 0.46, 0.035), metal, [Math.cos(a) * 0.19, -0.2, 0.42 + Math.sin(a) * 0.19]); }
  M(top, GEO.torus(0.08, 0.025, 4, 8), metal, [0, 0.22, 0.42]);
  const flame = M(top, GEO.cone(0.09, 0.26, 5), basic('#fff0b0', { mult: 1.5 }), [0, -0.22, 0.42], { cast: false, recv: false }); flame.visible = false;
  const glow = glowSprite(color, 2.0, 0.55, 1.15); glow.position.set(0, -0.2, 0.42); top.add(glow); glow.visible = false;
  const light = new THREE.PointLight(color, 0, 7, 2); light.position.set(0, -0.2, 0.55); top.add(light);
  refs.glass = glass; refs.glassMat = glassMat; refs.flame = flame; refs.glow = glow; refs.light = light; refs.color = color; refs.top = top; refs.lit = false;
  g.userData = refs;
  g.userData.setLit = (lit, silent = false) => {
    refs.lit = !!lit;
    refs.glassMat.color.set(new THREE.Color(color).multiplyScalar(lit ? 1.3 : 0.28));
    refs.flame.visible = !!lit; refs.glow.visible = !!lit;
    refs.light.intensity = lit ? 9 : 0;
  };
  glass.userData.noMerge = true; flame.userData.noMerge = true;
  g.userData.setLit(!!opts.lit, true);
  mergeStatic(g);
  return g;
}

export function createCandle(opts = {}) {
  const g = new THREE.Group(); const refs = {};
  M(g, GEO.cyl(0.19, 0.22, 0.06, 8), paint(P.gold, { style: 'metal', metal: 0.5, rough: 0.26 }), [0, 0.03, 0]);
  const wax = M(g, GEO.cyl(0.075, 0.1, opts.h || 0.42, 7), paint('#efe3c6', { rough: 0.45 }), [0, 0.06 + (opts.h || 0.42) / 2, 0]);
  M(g, GEO.ico(0.09), paint('#efe3c6', { rough: 0.45 }), [0.02, 0.07, 0.06], { sy: 0.4, sz: 1.3 });
  M(g, GEO.cyl(0.014, 0.014, 0.08, 4), paint('#2b1b16'), [0, 0.27 + (opts.h || 0.42) / 2, 0]);
  const flame = M(g, GEO.cone(0.06, 0.2, 5), basic('#ffd36b', { mult: 1.5 }), [0, 0.38 + (opts.h || 0.42) / 2, 0], { cast: false, recv: false });
  const glow = glowSprite('#ffbe55', 1.15, 0.6, 1.1); glow.position.set(0, 0.38 + (opts.h || 0.42) / 2, 0); g.add(glow);
  const light = new THREE.PointLight('#ffbe55', 0, 4.5, 2); light.position.set(0, 0.45, 0.1); g.add(light);
  refs.flame = flame; refs.glow = glow; refs.light = light; refs.wax = wax; flame.userData.noMerge = true;
  g.userData = refs;
  g.userData.setLit = (lit) => { refs.flame.visible = !!lit; refs.glow.visible = !!lit; refs.light.intensity = lit ? 5.5 : 0; };
  g.userData.setLit(!!opts.lit);
  mergeStatic(g);
  return g;
}

function createMoonflowerFromBlender(opts = {}) {
  const g = new THREE.Group(); const refs = {};
  const root = bmClone('moonflower'); g.add(root); refs.root = root;
  const h = opts.h || 1.3; root.scale.set(1, Math.max(0.55, h / 0.95), 1);
  const head = bmFind(root, 'Head') || root; refs.head = head;
  const petals = bmFind(root, 'Petals') || new THREE.Group(); refs.petals = petals;
  const col = opts.color || '#f0c8ff'; const col2 = opts.color2 || '#ffe9a8';
  if (petals.material) {
    const pm = petals.material.clone(); const pc = new THREE.Color(col); pc.offsetHSL(0, 0.24, -0.16); pm.color = pc.clone().multiplyScalar(0.82); pm.emissive = pc.clone().multiplyScalar(0.75); pm.emissiveIntensity = opts.lit ? 0.28 : 0.05; pm.roughness = 0.5; pm.metalness = 0; petals.material = pm;
  }
  const core = bmFind(root, 'Core');
  if (core && core.material) { const cm = core.material.clone(); const cc = new THREE.Color(col2); cc.offsetHSL(0, 0.15, -0.12); cm.color = cc.clone().multiplyScalar(0.85); cm.emissive = cc.clone().multiplyScalar(0.8); cm.emissiveIntensity = 0.32; core.material = cm; }
  const glow = glowSprite(col, 1.0, 0.2, 1.1); glow.position.set(0, 0.2, 0.15); head.add(glow);
  const light = new THREE.PointLight(col2, 0, 5, 2); light.position.set(0, 0.42, 0.3); head.add(light);
  refs.glow = glow; refs.light = light; refs.col = col;
  g.userData = refs;
  g.userData.setLit = (lit) => {
    refs.petals.scale.setScalar(lit ? 1 : 0.46); refs.petals.rotation.x = lit ? 0.42 : 1.05;
    refs.glow.visible = !!lit; refs.glow.material.opacity = lit ? 0.2 : 0; refs.light.intensity = lit ? 4 : 0;
    if (petals.material) petals.material.emissiveIntensity = lit ? 0.28 : 0.05;
  };
  g.userData.setLit(!!opts.lit);
  return g;
}

export function createMoonflower(opts = {}) {
  if (hasBlender('moonflower')) return createMoonflowerFromBlender(opts);
  const g = new THREE.Group(); const refs = {};
  const stem = paint('#3d8f6d', { rough: 0.4 }); const col = opts.color || '#f0c8ff'; const col2 = opts.color2 || '#ffe9a8';
  M(g, GEO.cyl(0.06, 0.11, opts.h || 1.3, 6), stem, [0, (opts.h || 1.3) / 2, 0], { rz: opts.lean || 0.08 });
  M(g, GEO.cone(0.23, 0.62, 5), stem, [-0.26, 0.45, 0.02], { rz: 0.95, rx: 0.2 }); M(g, GEO.cone(0.2, 0.55, 5), stem, [0.26, 0.62, 0.02], { rz: -0.95, rx: 0.2 });
  const head = G(g, [0, (opts.h || 1.3), 0], { rx: 0.48 }); head.userData.noMerge = true;
  const petals = G(head); refs.petals = petals;
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    const p = G(petals, [0, 0, 0], { rz: a });
    M(p, GEO.cone(0.21, 0.72, 5), paint(col, { rough: 0.3, side: THREE.DoubleSide, emissive: col, emissiveIntensity: opts.lit ? 0.4 : 0.05 }), [0, 0.42, 0], { rx: 0.22, sz: 0.32 });
  }
  mergeStatic(petals);
  M(head, GEO.ico(0.18, 1), paint(col2, { rough: 0.3 }), [0, 0.04, 0.1], { sy: 0.7, sz: 0.8 });
  const glow = glowSprite(col, 2.1, 0.5, 1.1); glow.position.set(0, 0.18, 0.15); head.add(glow);
  const light = new THREE.PointLight(col2, 0, 5, 2); light.position.set(0, 0.4, 0.3); head.add(light);
  refs.head = head; refs.glow = glow; refs.light = light;
  g.userData = refs;
  g.userData.setLit = (lit) => {
    refs.petals.scale.setScalar(lit ? 1.0 : 0.46); refs.petals.rotation.x = lit ? 0.42 : 1.05;
    refs.glow.visible = !!lit; refs.glow.material.opacity = lit ? 0.55 : 0; refs.light.intensity = lit ? 6 : 0;
  };
  g.userData.setLit(!!opts.lit);
  mergeStatic(g);
  return g;
}

// ============================================================ TREES & ROCKS
const TREE_GLB = { twisted: 'tree_twisted', pine: 'tree_pine', mushroom: 'tree_mushroom' };
const TREE_TOP = { twisted: 3.2, pine: 5.35, mushroom: 1.9 };
function createTreeFromBlender(kind, opts = {}) {
  const g = new THREE.Group(); const root = bmClone(TREE_GLB[kind]); g.add(root);
  const refs = { root };
  if (kind === 'twisted') {
    const col = opts.blossomColor || '#ffd166';
    for (let i = 0; i < (opts.blossoms ?? 5); i++) { const a = i * 2.2; const gl = glowSprite(col, 0.8, 0.34, 1.0); gl.position.set(Math.cos(a) * 1.35, 2.9 + Math.sin(a * 1.7) * 0.9, 0.35 + Math.sin(a) * 0.55); g.add(gl); }
  } else if (kind === 'pine') {
    if (opts.star !== false) { const st = starSprite('#ffe08a', 1.0, 0.95); st.position.set(0, TREE_TOP.pine, 0); g.add(st); refs.star = st; }
  } else {
    const gl = glowSprite(opts.glow || '#ff7dc2', 2.8, 0.22, 1.0); gl.position.set(0, 1.7, 0); g.add(gl); refs.glow = gl;
  }
  g.scale.setScalar(opts.scale || 1);
  g.userData = refs; return g;
}

export function createTree(kind = 'twisted', opts = {}) {
  if (hasBlender(TREE_GLB[kind] || '')) return createTreeFromBlender(kind, opts);
  const g = new THREE.Group(); const s = opts.scale || 1; const refs = {};
  if (kind === 'twisted') {
    const wood = paint('#3d2b4d', { style: 'wood', rough: 0.4 }); const leafA = paint(opts.leaf || '#2d7d74', { rough: 0.4 }); const leafB = paint(opts.leaf2 || '#3d3b9e', { rough: 0.4 });
    M(g, GEO.cyl(0.24, 0.42, 1.8, 6), wood, [0.1, 0.9, 0]); M(g, GEO.cyl(0.18, 0.25, 1.25, 6), wood, [-0.18, 2.25, 0.04], { rz: 0.32 });
    M(g, GEO.cyl(0.12, 0.17, 1.0, 5), wood, [-0.62, 2.55, 0.1], { rz: 0.9 });
    [[-0.78, 3.0, 0.1, 1.0, leafA], [0.2, 3.2, -0.1, 1.15, leafB], [0.95, 2.7, 0.2, 0.85, leafA], [-0.15, 3.85, -0.1, 0.8, leafB], [0.55, 3.5, 0.25, 0.65, leafA]].forEach(([x, y, z, sc, m], i) => {
      M(g, jitter(GEO.ico(0.72, 1), 0.22, i + 4), m, [x, y, z], { s: sc, sy: 0.82 });
    });
    for (let i = 0; i < (opts.blossoms ?? 5); i++) { const a = i * 2.2; const p = [Math.cos(a) * 1.05, 2.75 + Math.sin(a * 1.7) * 0.85, 0.3 + Math.sin(a) * 0.45]; M(g, GEO.oct(0.11), basic(opts.blossomColor || '#ffd166', { mult: 1.3 }), p, { cast: false, recv: false, sy: 1.5 }); const gl = glowSprite(opts.blossomColor || '#ffb347', 0.75, 0.4, 1.0); gl.position.set(p[0], p[1], p[2]); g.add(gl); }
  } else if (kind === 'pine') {
    const wood = paint('#3b2434', { style: 'wood', rough: 0.42 }); const needle = paint(opts.leaf || '#164a47', { rough: 0.4 }); const needle2 = paint(opts.leaf2 || '#1d6272', { rough: 0.4 });
    M(g, GEO.cyl(0.2, 0.34, 1.7, 6), wood, [0, 0.85, 0]);
    [[0, 2.1, 1.55, needle], [0.04, 3.05, 1.25, needle2], [-0.03, 3.9, 0.95, needle], [0.02, 4.6, 0.64, needle2]].forEach(([x, y, sc, m], i) => M(g, jitter(GEO.cone(sc, 1.65, 6), 0.14, i + 3), m, [x, y, 0], { rz: (i % 2 ? 1 : -1) * 0.04 }));
    for (let i = 0; i < 4; i++) { const a = i * 2.5; const p = [Math.cos(a) * 0.8, 1.7 + i * 0.65, Math.sin(a) * 0.6]; M(g, GEO.oct(0.09), basic(i % 2 ? '#ffd166' : '#cf3b55', { mult: 1.25 }), p, { cast: false, sy: 1.4 }); }
    if (opts.star !== false) { const st = starSprite('#ffe08a', 0.9, 0.95); st.position.set(0, 5.45, 0); g.add(st); }
  } else if (kind === 'mushroom') {
    const stem = paint('#d9c8b4', { rough: 0.42 }); const cap = paint(opts.leaf || '#a13a6e', { rough: 0.34 }); const cap2 = paint('#d9538f', { rough: 0.32 });
    M(g, GEO.cyl(0.22, 0.4, 1.5, 7), stem, [0, 0.75, 0], { rz: 0.07 });
    M(g, GEO.cyl(0.95, 0.72, 0.44, 8), cap, [0.08, 1.62, 0], { rx: 0.08, rz: -0.05 }); M(g, GEO.cone(0.96, 0.42, 8), cap2, [0.08, 2.02, 0], { rz: -0.05 });
    for (let i = 0; i < 7; i++) { const a = i * 2.3; M(g, GEO.ico(0.12), basic(i % 2 ? '#ffe58a' : '#b8ff38', { mult: 1.15 }), [0.08 + Math.cos(a) * 0.55, 2.04 + (i % 3) * 0.08, Math.sin(a) * 0.5], { cast: false, sy: 0.35 }); }
    M(g, GEO.torus(0.3, 0.05, 5, 10, Math.PI), paint('#9f8a7c'), [0.05, 1.37, 0.15], { rx: 0.4 });
    g.add(glowSprite(opts.glow || '#ff7dc2', 2.8, 0.22, 1.0));
  } else if (kind === 'dead') {
    const bone = paint('#b7a9c8', { style: 'stone', rough: 0.44 }); const dark = paint('#3e3568', { style: 'stone', rough: 0.46 });
    M(g, GEO.cyl(0.16, 0.34, 2.1, 6), dark, [0.06, 1.05, 0], { rz: 0.08 }); M(g, GEO.cyl(0.1, 0.16, 1.6, 5), dark, [-0.42, 2.4, 0.05], { rz: 0.72 }); M(g, GEO.cyl(0.1, 0.14, 1.35, 5), dark, [0.52, 2.3, 0], { rz: -0.64 });
    M(g, GEO.cyl(0.07, 0.1, 1.25, 5), bone, [-0.96, 2.5, 0.06], { rz: 1.35 }); M(g, GEO.cyl(0.07, 0.1, 1.15, 5), bone, [0.9, 2.15, 0], { rz: -1.3 }); M(g, GEO.cyl(0.06, 0.09, 0.95, 5), bone, [-0.35, 3.5, 0], { rz: 0.2 });
    for (let i = 0; i < 4; i++) M(g, GEO.cone(0.08, 0.5, 4), bone, [-1.25 + i * 0.72, 2.6 + (i % 2) * 0.55, 0], { rz: (i % 2 ? 1 : -1) * 0.7 });
    if (opts.candles) for (let i = 0; i < 3; i++) { const c = G(g, [-0.9 + i * 0.9, 2.65 + (i % 2) * 0.35, 0.15]); M(c, GEO.cyl(0.05, 0.06, 0.3, 5), paint('#e9ddc4'), [0, 0.15, 0]); M(c, GEO.cone(0.05, 0.17, 4), basic('#ffd36b', { mult: 1.4 }), [0, 0.4, 0], { cast: false }); const gl = glowSprite('#ffbe55', 0.85, 0.5, 1.05); gl.position.set(0, 0.4, 0); c.add(gl); }
  } else if (kind === 'bramble') {
    const wood = paint('#3a2738', { style: 'wood', rough: 0.42 }); const leaf = paint('#4d8f3a', { rough: 0.4 });
    for (let i = 0; i < 4; i++) { const a = i * 1.6; M(g, GEO.cyl(0.11, 0.2, 1.9 + i * 0.2, 5), wood, [Math.cos(a) * 0.4, 0.95, Math.sin(a) * 0.4], { rz: Math.cos(a) * 0.32, rx: Math.sin(a) * 0.32 }); }
    for (let i = 0; i < 7; i++) { const a = i * 2.4; M(g, GEO.cone(0.11, 0.5, 4), i % 2 ? leaf : paint('#71405d'), [Math.cos(a) * 0.55, 1.1 + (i % 3) * 0.35, Math.sin(a) * 0.55], { rz: -a + 1.3, rx: 0.4 }); }
    for (let i = 0; i < 5; i++) { const a = i * 2.1; M(g, GEO.ico(0.1), paint('#d32d4e'), [Math.cos(a) * 0.48, 1.5 + (i % 2) * 0.45, Math.sin(a) * 0.48]); const gl = glowSprite('#ffb347', 0.7, 0.3, 1.0); gl.position.set(Math.cos(a) * 0.48, 1.5 + (i % 2) * 0.45, Math.sin(a) * 0.48); g.add(gl); }
  }
  mergeStatic(g);
  g.scale.setScalar(s);
  g.userData = refs;
  return g;
}

export function createRock(scale = 1, color = '#3b3476', seed = 2) {
  const m = M(new THREE.Group(), jitter(GEO.ico(0.62, 0), 0.28, seed), paint(color, { style: 'stone', rough: 0.42 }), [0, 0.35 * scale, 0], { s: scale, recast: true, sy: 0.7 });
  return m.parent;
}

export function createCrystalCluster(color = '#b8ff38', scale = 1) {
  const g = new THREE.Group(); const mat = paint(color, { rough: 0.16, metal: 0.1, emissive: color, emissiveIntensity: 0.45 });
  [[0, 0.8, 0, 0.25, 1.7], [-0.35, 0.5, 0.1, 0.18, 1.2], [0.32, 0.55, -0.05, 0.16, 1.1], [0.08, 0.4, 0.28, 0.13, 0.9]].forEach(([x, y, z, r, h], i) => M(g, GEO.oct(r), mat, [x, y, z], { sy: h / (r * 2.2), rz: (i - 1.5) * 0.2, rx: 0.08 * (i % 2) }));
  g.add(glowSprite(color, 2.6 * scale, 0.35, 1.0)); mergeStatic(g); g.scale.setScalar(scale); return g;
}

// ============================================================ CAULDRONS & BOSS PROPS
// Blender cauldron: authored at radius 1.45, height 1.25; scaled to the caller's size and recoloured here.
function createCauldronFromBlender(opts = {}) {
  const g = new THREE.Group(); const refs = {};
  const r = opts.radius || 1.45, h = opts.height || 1.25;
  const root = bmClone('cauldron'); g.add(root);
  root.scale.set(r / 1.45, h / 1.25, r / 1.45);
  const col = new THREE.Color(opts.color || '#2e2c70'), trim = new THREE.Color(opts.trim || '#c98a3a');
  const hex = (c) => '#' + c.getHexString();
  const white = new THREE.Color('#fff6e0');
  const swap = {
    Cauldron_Pot: [hex(col), { style: 'armor', metal: 0.5, rough: 0.34 }],
    Cauldron_PotLight: [hex(col.clone().lerp(white, 0.26)), { style: 'armor', metal: 0.55, rough: 0.3 }],
    Cauldron_PotDeep: [hex(col.clone().multiplyScalar(0.58)), { style: 'armor', metal: 0.45, rough: 0.42 }],
    Cauldron_Trim: [hex(trim), { style: 'metal', metal: 0.72, rough: 0.26 }],
    Cauldron_TrimLight: [hex(trim.clone().lerp(white, 0.32)), { style: 'metal', metal: 0.76, rough: 0.22 }],
    Cauldron_TrimDeep: [hex(trim.clone().multiplyScalar(0.62)), { style: 'metal', metal: 0.66, rough: 0.34 }],
    Cauldron_Rivet: [hex(trim.clone().lerp(white, 0.4)), { style: 'metal', metal: 0.8, rough: 0.2 }],
  };
  root.traverse((o) => {
    if (!o.isMesh || !o.material || !swap[o.material.name]) return;
    const [c, st] = swap[o.material.name]; o.material = paint(c, st);
  });
  const liquidColor = opts.liquid || '#9cff4a';
  const liquidMat = basic(liquidColor, { mult: 1.0, opacity: 0.95, unique: true });
  const liquid = new THREE.Mesh(GEO.cyl(1.245, 1.245, 0.08, 28), liquidMat);
  liquid.position.set(0, 1.3625, 0); liquid.castShadow = false; liquid.receiveShadow = false; root.add(liquid);
  const glow = glowSprite(liquidColor, r * 4.2, 0.42, 1.05); glow.position.set(0, h * 1.5, 0); g.add(glow);
  const bubbles = [];
  for (let i = 0; i < 6; i++) { const b = M(g, GEO.sph(0.09 + (i % 3) * 0.04, 6, 4), basic(opts.bubble || '#d8ff8a', { mult: 1.1, opacity: 0.65 }), [0, h * 1.12, 0], { cast: false, recv: false }); b.userData = { phase: i * 1.3, r: r * (0.15 + (i % 4) * 0.15), ang: i * 2.1 }; bubbles.push(b); }
  const light = new THREE.PointLight(liquidColor, opts.light ?? 6, opts.lightDist || 9, 2); light.position.set(0, h * 1.5, 0); g.add(light);
  refs.body = root; refs.liquid = liquid; refs.liquidMat = liquidMat; refs.glow = glow; refs.bubbles = bubbles; refs.light = light; refs.h = h; refs.r = r; refs.radius = r;
  g.userData = refs;
  g.userData.update = (t) => {
    bubbles.forEach((b, i) => { const p = (t * 0.35 + b.userData.phase) % 1; b.position.set(Math.cos(b.userData.ang + t * 0.3) * b.userData.r, h * 1.1 + p * 0.75, Math.sin(b.userData.ang + t * 0.3) * b.userData.r); b.scale.setScalar(0.5 + (1 - p) * 0.8); });
  };
  return g;
}

export function createCauldron(opts = {}) {
  if (hasBlender('cauldron')) return createCauldronFromBlender(opts);
  const g = new THREE.Group(); const refs = {};
  const copper = paint(opts.color || '#2e2c70', { style: 'armor', metal: 0.45, rough: 0.3 }); const copper2 = paint(opts.trim || '#c98a3a', { style: 'metal', metal: 0.5, rough: 0.24 });
  const r = opts.radius || 1.45, h = opts.height || 1.25;
  const body = G(g, [0, 0, 0]);
  M(body, GEO.cyl(r * 0.92, r * 0.7, h, 10), copper, [0, h * 0.62, 0]);
  M(body, GEO.ico(r * 0.86, 1), paint(opts.color || '#2e2c70', { style: 'armor', metal: 0.42, rough: 0.32 }), [0, h * 0.42, 0], { sy: 0.55 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * 6.3 + 0.5; M(body, GEO.cyl(0.13, 0.2, h * 0.6, 6), copper2, [Math.cos(a) * r * 0.62, h * 0.26, Math.sin(a) * r * 0.62], { rx: Math.sin(a) * 0.2, rz: -Math.cos(a) * 0.2 }); M(body, GEO.ico(0.19), copper2, [Math.cos(a) * r * 0.72, 0.08, Math.sin(a) * r * 0.72], { sy: 0.6 }); }
  M(body, GEO.torus(r * 0.97, 0.13, 6, 18), copper2, [0, h * 1.14, 0], { rx: Math.PI / 2 });
  // handles
  for (const s of [-1, 1]) M(body, GEO.torus(r * 0.22, 0.075, 5, 12, Math.PI), copper2, [s * r * 1.05, h * 0.82, 0], { rz: s * 1.57 });
  const liquidMat = basic(opts.liquid || '#9cff4a', { mult: 1.0, opacity: 0.95, unique: true });
  const liquid = M(body, GEO.cyl(r * 0.86, r * 0.86, 0.08, 12), liquidMat, [0, h * 1.09, 0], { cast: false, recv: false });
  const glow = glowSprite(opts.liquid || '#9cff4a', r * 4.2, 0.42, 1.05); glow.position.set(0, h * 1.5, 0); body.add(glow);
  // bubbles
  const bubbles = [];
  for (let i = 0; i < 6; i++) { const b = M(body, GEO.sph(0.09 + (i % 3) * 0.04, 6, 4), basic(opts.bubble || '#d8ff8a', { mult: 1.1, opacity: 0.65 }), [0, h * 1.12, 0], { cast: false, recv: false }); b.userData = { phase: i * 1.3, r: r * (0.15 + (i % 4) * 0.15), ang: i * 2.1 }; bubbles.push(b); }
  const light = new THREE.PointLight(opts.liquid || '#9cff4a', opts.light ?? 6, opts.lightDist || 9, 2); light.position.set(0, h * 1.5, 0); body.add(light);
  refs.body = body; refs.liquid = liquid; refs.liquidMat = liquidMat; refs.glow = glow; refs.bubbles = bubbles; refs.light = light; refs.h = h; refs.r = r; refs.radius = r;
  g.userData = refs;
  g.userData.update = (t) => {
    bubbles.forEach((b, i) => { const p = (t * 0.35 + b.userData.phase) % 1; b.position.set(Math.cos(b.userData.ang + t * 0.3) * b.userData.r, h * 1.1 + p * 0.75, Math.sin(b.userData.ang + t * 0.3) * b.userData.r); b.scale.setScalar(0.5 + (1 - p) * 0.8); });
  };
  return g;
}

export function createBrambleKnot() {
  const g = new THREE.Group(); const refs = {};
  const wood = paint('#47324a', { style: 'wood', rough: 0.42 }); const leaf = paint('#79a839', { rough: 0.4 });
  M(g, GEO.ico(0.42, 1), wood, [0, 0.3, 0], { sy: 0.75, sz: 0.9 });
  for (let i = 0; i < 6; i++) { const a = i * 1.1; M(g, GEO.cone(0.09, 0.5, 4), wood, [Math.cos(a) * 0.34, 0.42, Math.sin(a) * 0.34], { rz: -Math.cos(a) * 0.9, rx: Math.sin(a) * 0.9 }); }
  for (let i = 0; i < 3; i++) { const a = i * 2.1; M(g, GEO.cone(0.14, 0.56, 5), leaf, [Math.cos(a) * 0.4, 0.56, Math.sin(a) * 0.4], { rz: -Math.cos(a) * 0.7, rx: Math.sin(a) * 0.7 }); }
  const glow = glowSprite('#b8ff38', 2.1, 0.48, 1.05); glow.position.set(0, 0.7, 0); g.add(glow); refs.glow = glow;
  const tendril = G(g, [0, 0.4, 0]); refs.tendril = tendril;
  for (let i = 0; i < 2; i++) M(tendril, GEO.cyl(0.035, 0.045, 0.65, 5), paint('#4b8f3c'), [i ? 0.25 : -0.22, 0.2, 0.05], { rz: i ? -0.5 : 0.5 });
  g.userData = refs; return g;
}

export function createBrambleLadder(height = 2.6) {
  const g = new THREE.Group(); const refs = {};
  const vine = paint('#3f7a3a', { rough: 0.4 }); const vine2 = paint('#6c9e35', { rough: 0.38 }); const wood = paint('#5b3525', { style: 'wood' });
  for (const s of [-1, 1]) M(g, GEO.cyl(0.065, 0.085, height + 0.35, 6), vine, [s * 0.52, (height + 0.35) / 2, 0], { rz: s * 0.05 });
  const rungs = Math.ceil(height / 0.42);
  for (let i = 0; i < rungs; i++) { M(g, GEO.cyl(0.055, 0.055, 1.12, 6), i % 3 === 0 ? wood : vine2, [0, 0.35 + i * (height - 0.25) / (rungs - 1), 0], { rz: Math.PI / 2 }); const a = i * 1.8; M(g, GEO.cone(0.13, 0.34, 4), vine2, [(i % 2 ? 1 : -1) * 0.58, 0.35 + i * (height - 0.25) / (rungs - 1), 0], { rz: (i % 2 ? -1 : 1) * 1.1 }); }
  for (let i = 0; i < 4; i++) { const a = i * 1.9; M(g, GEO.ico(0.09), basic('#ffd166', { mult: 1.1 }), [Math.cos(a) * 0.5, height * (0.35 + 0.17 * i), 0.16], { cast: false }); }
  mergeStatic(g); refs.height = height; g.userData = refs; return g;
}

export function createListeningHorn(color = '#9b6bff', label = 'VIOLET') {
  const g = new THREE.Group(); const refs = {};
  const stone = paint('#39356e', { style: 'stone', rough: 0.42 }); const brass = paint('#d6a24a', { style: 'metal', metal: 0.58, rough: 0.24 });
  M(g, GEO.cyl(0.42, 0.55, 0.34, 7), stone, [0, 0.17, 0]); M(g, GEO.box(0.36, 0.3, 0.36), stone, [0, 0.5, 0]);
  const horn = G(g, [0, 0.98, 0], { rx: -0.58 });
  M(horn, GEO.cyl(0.11, 0.2, 0.9, 7), brass, [0, 0.1, 0]); M(horn, GEO.cyl(0.48, 0.16, 0.9, 9), paint('#f1c66d', { style: 'metal', metal: 0.55, rough: 0.24, side: THREE.DoubleSide }), [0, 0.84, 0]); M(horn, GEO.torus(0.49, 0.06, 6, 16), brass, [0, 1.29, 0], { rx: Math.PI / 2 });
  const gemMat = basic(color, { mult: 0.5, unique: true }); const gem = M(g, GEO.oct(0.19), gemMat, [0, 0.56, 0.36], { sy: 1.3, cast: false, recv: false });
  const glow = glowSprite(color, 3.0, 0.65, 1.15); glow.position.set(0, 1.9, 0.3); g.add(glow);
  const notes = G(g); for (let i = 0; i < 3; i++) { const s = starSprite(color, 0.34, 0.85); s.position.set(-0.5 + i * 0.5, 2.15 + (i % 2) * 0.35, 0.1); notes.add(s); }
  refs.gemMat = gemMat; refs.glow = glow; refs.notes = notes; refs.color = color;
  g.userData = refs;
  g.userData.setLit = (lit) => { refs.lit = !!lit; gemMat.color.set(new THREE.Color(color).multiplyScalar(lit ? 1.4 : 0.35)); refs.glow.visible = !!lit; refs.glow.material.opacity = lit ? 0.68 : 0.15; refs.notes.visible = !!lit; };
  g.userData.setLit(false);
  mergeStatic(g);
  return g;
}

export function createToneCrystal(color = '#9b6bff', size = 1.0) {
  const g = new THREE.Group(); const refs = {};
  const mat = new THREE.MeshStandardMaterial({ map: (paint(color, { rough: 0.16 })).map, color: '#ffffff', roughness: 0.14, metalness: 0.12, flatShading: true, emissive: new THREE.Color(color), emissiveIntensity: 0.65, envMapIntensity: 0.9 });
  const cg = G(g, [0, 0, 0]); refs.cg = cg;
  M(cg, GEO.cyl(0.5, 0.66, 0.26, 7), paint('#2c285c', { style: 'stone' }), [0, 0.13, 0]);
  const crystal = M(cg, GEO.oct(0.34 * size), mat, [0, 1.18 * size, 0], { sy: 2.1 });
  const crystal2 = M(cg, GEO.oct(0.17 * size), mat, [0.36 * size, 0.8 * size, 0.1], { sy: 1.8, rz: -0.3 }); const crystal3 = M(cg, GEO.oct(0.15 * size), mat, [-0.34 * size, 0.72 * size, -0.06], { sy: 1.6, rz: 0.3 });
  const glow = glowSprite(color, 3.2 * size, 0.55, 1.1); glow.position.set(0, 1.25 * size, 0); cg.add(glow);
  const light = new THREE.PointLight(color, 4.5, 7, 2); light.position.set(0, 1.5 * size, 0); cg.add(light);
  refs.mat = mat; refs.crystal = crystal; refs.glow = glow; refs.light = light; refs.cg = cg; refs.baseIntensity = mat.emissiveIntensity;
  g.userData = refs; return g;
}

// ============================================================ REALM V SEALS
export function createSilentBell() {
  const g = new THREE.Group(); const refs = {};
  const wood = paint('#4d2e2a', { style: 'wood' }); const brass = paint('#c99842', { style: 'metal', metal: 0.6, rough: 0.24 });
  M(g, GEO.box(1.15, 0.34, 1.15), paint('#2e294f', { style: 'stone' }), [0, 0.17, 0]);
  for (const s of [-1, 1]) M(g, GEO.cyl(0.085, 0.11, 2.15, 6), wood, [s * 0.46, 1.24, 0.2], { rz: s * 0.08 });
  M(g, GEO.cyl(0.07, 0.07, 1.25, 6), wood, [0, 2.32, 0.2], { rz: Math.PI / 2 });
  const bell = G(g, [0, 1.82, 0.2]); refs.bell = bell; bell.userData.noMerge = true;
  M(bell, GEO.cone(0.48, 0.62, 8), brass, [0, 0.2, 0]); M(bell, GEO.torus(0.36, 0.045, 5, 14), brass, [0, -0.12, 0], { rx: Math.PI / 2 }); M(bell, GEO.ico(0.13), paint('#4d2e26'), [0, -0.3, 0]); M(bell, GEO.torus(0.09, 0.03, 4, 8), brass, [0, 0.56, 0]);
  const glow = glowSprite('#ffd166', 2.6, 0.0, 1.1); glow.position.set(0, 1.85, 0.2); g.add(glow); refs.glow = glow;
  mergeStatic(g);
  g.userData = refs; return g;
}
export function createShoutingStall() {
  const g = new THREE.Group(); const refs = {};
  const wood = paint('#5b3525', { style: 'wood' }); const red = paint('#b5213c', { rough: 0.4 }); const gold = paint(P.gold, { rough: 0.35 });
  M(g, GEO.box(2.2, 0.9, 1.1), wood, [0, 0.46, 0]); M(g, GEO.box(2.3, 0.12, 1.2), paint('#2f1c1c', { style: 'wood' }), [0, 0.94, 0]);
  for (const s of [-1, 1]) M(g, GEO.cyl(0.08, 0.1, 2.3, 6), paint('#2f1c1c'), [s * 1.0, 1.3, -0.1]);
  for (let i = 0; i < 6; i++) M(g, GEO.box(0.4, 0.1, 1.5), i % 2 ? '#7b57d6' : gold, [-0.99 + i * 0.4, 2.48, 0.15], { rx: 0.24 });
  signBoard(g, 'LOWEST PRICES!\n(probably)', [0, 2.02, 0.56], { w: 1.65, h: 0.76, bg: '#2a1a55' });
  // megaphone + bobbing crate with face
  const hailer = G(g, [0.35, 1.42, 0.1]); refs.hailer = hailer; hailer.userData.noMerge = true;
  M(hailer, GEO.ico(0.3, 1), paint('#8eaa4e', { rough: 0.36 }), [0, 0, 0], { sy: 0.9 });
  M(hailer, GEO.cyl(0.09, 0.32, 0.56, 7), paint('#d6a24a', { style: 'metal', metal: 0.55, rough: 0.24 }), [0.4, 0.12, 0.05], { rz: -1.15 });
  for (const s of [-1, 1]) { M(hailer, GEO.sph(0.07, 5, 4), basic('#fff0d0', { mult: 0.95 }), [s * 0.11, 0.06, 0.27], { sz: 0.4 }); M(hailer, GEO.sph(0.03, 5, 4), paint('#1a1028'), [s * 0.11, 0.06, 0.31]); }
  M(hailer, GEO.box(0.22, 0.06, 0.05), basic('#3a0c1b', { mult: 0.5 }), [0, -0.11, 0.245]);
  const waves = G(g, [0, 1.4, 0.4]); refs.waves = waves; waves.userData.noMerge = true;
  for (let i = 0; i < 3; i++) { const w = M(waves, GEO.torus(0.4 + i * 0.28, 0.025, 4, 14, Math.PI * 0.6), basic('#ffe07a', { mult: 1.15, opacity: 0.75, additive: true, depthWrite: false }), [0.6 + i * 0.25, 0.25 + i * 0.1, 0], { rz: -0.5, ry: 0.5, cast: false, recv: false }); w.userData.i = i; }
  refs.glow = glowSprite('#ffd166', 2.8, 0.3, 1.0); refs.glow.position.set(0, 1.6, 0.5); g.add(refs.glow);
  mergeStatic(g);
  g.userData = refs; return g;
}
export function createTrellisSeal() {
  const g = new THREE.Group(); const refs = {};
  const wood = paint('#4d2e2a', { style: 'wood' }); const vine = paint('#4b8f3c', { rough: 0.4 }); const v2 = paint('#8a4cb5', { rough: 0.4 });
  for (const s of [-1, 1]) M(g, GEO.cyl(0.07, 0.09, 2.1, 6), wood, [s * 0.6, 1.05, 0], { rz: s * 0.06 });
  for (let i = 0; i < 3; i++) M(g, GEO.box(1.35, 0.08, 0.08), wood, [0, 0.5 + i * 0.58, 0]);
  // sleeping vines just starting to curl
  M(g, GEO.cyl(0.045, 0.06, 0.9, 5), vine, [-0.45, 0.7, 0.06], { rz: -0.35 }); M(g, GEO.cyl(0.04, 0.055, 0.8, 5), vine, [0.4, 0.86, 0.06], { rz: 0.5 }); M(g, GEO.ico(0.14), v2, [0.1, 1.34, 0.08], { sy: 0.8 });
  const glow = glowSprite('#b8ff38', 2.4, 0.42, 1.05); glow.position.set(0, 1.2, 0.2); g.add(glow); refs.glow = glow;
  mergeStatic(g);
  g.userData = refs; return g;
}
export function createChimeCrystal() {
  const c = createToneCrystal('#ffd166', 0.62); return c;
}

// ============================================================ GARDEN BOSS PROPS
export function createScreamingBloom() {
  const g = new THREE.Group(); const refs = {};
  const leaf = paint('#3f7a46', { rough: 0.4 }); const petal = paint('#c42549', { rough: 0.32 }); const petal2 = paint('#9a1c55', { rough: 0.32 });
  M(g, GEO.cyl(0.13, 0.24, 1.25, 6), leaf, [0, 0.62, 0], { rz: 0.08 });
  M(g, GEO.cone(0.26, 0.8, 5), leaf, [-0.4, 0.45, 0.05], { rz: 1.0, rx: 0.25 }); M(g, GEO.cone(0.24, 0.7, 5), leaf, [0.42, 0.42, 0.02], { rz: -1.0, rx: 0.25 });
  const head = G(g, [0, 1.42, 0.08], { rx: 0.2 }); refs.head = head; head.userData.noMerge = true;
  M(head, GEO.ico(0.44, 1), paint('#2c4b38', { rough: 0.4 }), [0, 0, 0], { sz: 0.8, sy: 0.9 });
  // two big lips, upper and lower
  const upper = G(head, [0, 0.14, 0.16], { rx: 0.2 }); refs.upper = upper;
  for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; M(upper, GEO.cone(0.17, 0.55, 5), i % 2 ? petal : petal2, [Math.sin(a) * 0.46, Math.cos(a) * 0.36, 0.1], { rz: -a, rx: 0.42, sz: 0.72 }); }
  const lower = G(head, [0, -0.14, 0.16], { rx: -0.2 }); refs.lower = lower;
  for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; M(lower, GEO.cone(0.16, 0.5, 5), i % 2 ? petal2 : petal, [Math.sin(a) * 0.42, -Math.cos(a) * 0.34, 0.1], { rz: Math.PI - a, rx: -0.42, sz: 0.7 }); }
  M(head, GEO.box(0.42, 0.2, 0.16), basic('#2b0b1c', { mult: 0.5 }), [0, 0, 0.26], { cast: false });
  for (let i = 0; i < 5; i++) M(head, GEO.cone(0.05, 0.2, 4), paint('#fff0d0', { rough: 0.24 }), [-0.16 + i * 0.08, 0.09, 0.3]);
  // tiny indignant eyes on stalks above
  for (const s of [-1, 1]) { M(head, GEO.cyl(0.025, 0.03, 0.3, 4), leaf, [s * 0.18, 0.36, -0.05], { rz: -s * 0.3 }); M(head, GEO.sph(0.08, 6, 4), basic('#ffe15a', { mult: 1.1 }), [s * 0.24, 0.53, 0.08], { sz: 0.45 }); M(head, GEO.sph(0.035, 5, 4), basic('#1a1020', { mult: 0.4 }), [s * 0.24, 0.53, 0.12], { sz: 0.5 }); }
  const sound = G(g); refs.sound = sound;
  for (let i = 0; i < 3; i++) { const w = M(sound, GEO.torus(0.55 + i * 0.26, 0.035, 4, 14, Math.PI * 0.7), basic('#ff9eaa', { mult: 1.1, opacity: 0.62, additive: true, depthWrite: false }), [0.5 + i * 0.18, 1.5 + i * 0.12, 0.2], { rx: 0.2, ry: 0.6, rz: -0.3, cast: false, recv: false }); w.userData.i = i; }
  const glow = glowSprite('#ff6a8a', 2.7, 0.38, 1.0); glow.position.set(0, 1.5, 0.35); g.add(glow); refs.glow = glow;
  g.userData = refs;
  g.userData.setQuiet = (quiet) => {
    refs.quiet = !!quiet;
    refs.upper.rotation.x = quiet ? -0.46 : 0.2; refs.lower.rotation.x = quiet ? 0.46 : -0.2; refs.upper.position.y = quiet ? -0.08 : 0.14; refs.lower.position.y = quiet ? 0.08 : -0.14;
    refs.sound.visible = !quiet; refs.glow.material.color.set(quiet ? '#9ff2d2' : '#ff6a8a'); refs.glow.material.opacity = quiet ? 0.24 : 0.4;
    refs.head.rotation.x = quiet ? 0.42 : 0.2;
  };
  g.userData.setQuiet(false);
  mergeStatic(g);
  return g;
}
export function createSeedlingPod() {
  const g = new THREE.Group(); const refs = {};
  const leaf = paint('#4b9652', { rough: 0.38 }); const soil = paint('#3e2b40', { style: 'stone', rough: 0.45 }); const petal = paint('#b82345', { rough: 0.34 });
  M(g, GEO.cyl(0.62, 0.5, 0.34, 8), soil, [0, 0.17, 0]); M(g, GEO.torus(0.6, 0.07, 5, 14), paint('#7a4a2c', { style: 'wood' }), [0, 0.34, 0], { rx: Math.PI / 2 });
  const pod = G(g, [0, 0.42, 0]); refs.pod = pod; pod.userData.noMerge = true;
  M(pod, GEO.ico(0.42, 1), paint('#7aa04c', { rough: 0.36 }), [0, 0.4, 0], { sy: 1.15 });
  // sleepy seed face
  for (const s of [-1, 1]) { M(pod, GEO.torus(0.075, 0.026, 4, 8, Math.PI), basic('#1a2210', { mult: 0.6 }), [s * 0.15, 0.46, 0.36], { rz: Math.PI }); M(pod, GEO.ico(0.1), paint('#e7b2a4', { rough: 0.5 }), [s * 0.25, 0.34, 0.32], { sz: 0.25, sy: 0.5 }); }
  M(pod, GEO.torus(0.075, 0.025, 4, 8, Math.PI), basic('#1a2210', { mult: 0.6 }), [0, 0.26, 0.39]);
  // petals curled over it like a blanket
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.3; const p = G(pod, [0, 0.72, 0], { ry: a }); M(p, GEO.cone(0.2, 0.62, 5), i % 2 ? petal : leaf, [0, 0.14, 0.26], { rx: 0.85, sz: 0.55 }); }
  M(pod, GEO.cone(0.13, 0.5, 5), leaf, [-0.28, 0.96, 0], { rz: 0.5 }); M(pod, GEO.cone(0.13, 0.44, 5), leaf, [0.28, 1.0, 0], { rz: -0.5 });
  const glow = glowSprite('#b8ff38', 2.3, 0.4, 1.05); glow.position.set(0, 1.0, 0.15); g.add(glow); refs.glow = glow;
  g.userData = refs;
  g.userData.setCalm = (calm) => {
    refs.calm = !!calm; refs.glow.material.color.set(calm ? '#b8ff38' : '#ff8098'); refs.glow.material.opacity = calm ? 0.58 : 0.26;
    pod.rotation.z = calm ? 0.12 : 0; pod.position.y = calm ? 0.48 : 0.42;
  };
  g.userData.setCalm(false);
  mergeStatic(g);
  return g;
}

// ============================================================ THE GREAT ORGAN
function createOrganFromBlender() {
  const g = new THREE.Group(); const refs = { pipes: [] };
  const root = bmClone('organ'); g.add(root);
  root.traverse((o) => { if (/^Pipe\d+$/.test(o.name)) refs.pipes.push(o); });
  for (const nm of ['CandelabraL', 'CandelabraR']) { const c = bmFind(root, nm); if (c) { const gl = glowSprite('#ffbe55', 2.8, 0.42, 1.05); gl.position.set(0, 1.15, 0); c.add(gl); } }
  const glow = glowSprite('#8b6bff', 10, 0.26, 1.0); glow.position.set(0, 4.2, 1.8); g.add(glow); refs.glow = glow;
  g.userData = refs; return g;
}

export function createOrgan() {
  if (hasBlender('organ')) return createOrganFromBlender();
  const g = new THREE.Group(); const refs = { pipes: [] };
  const wood = paint('#2a1a44', { style: 'wood', rough: 0.38 }); const wood2 = paint('#46285e', { style: 'wood', rough: 0.36 }); const bone = paint('#e9ddc4', { style: 'stone', rough: 0.34 }); const gold = paint(P.gold, { style: 'metal', metal: 0.55, rough: 0.26 });
  // back wall
  M(g, GEO.box(15, 8.6, 0.6), wood, [0, 4.3, -0.4]);
  M(g, GEO.box(15.2, 0.5, 0.9), wood2, [0, 8.5, -0.3]); M(g, GEO.box(15.2, 0.4, 0.9), wood2, [0, 0.3, -0.3]);
  // arch of giant ribs
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const rib = M(g, GEO.torus(2.2 + i * 0.55, 0.11, 5, 18, Math.PI * 0.75), bone, [s * 6.3, 1.0, 0.6 + i * 0.06], { rz: s > 0 ? -0.35 : Math.PI + 0.35, ry: 0, rx: 0.1 }); } }
  // pipe rows — tall bone-white organ pipes of different heights
  const heights = [5.6, 6.6, 4.8, 7.5, 5.9, 8.1, 6.3, 7.0, 5.2, 6.7, 4.6, 5.8, 7.3];
  heights.forEach((h, i) => {
    const x = -5.4 + i * 0.9;
    const pipe = G(g, [x, 0.9, 0.15]);
    M(pipe, GEO.cyl(0.26, 0.3, h, 8), i % 3 === 1 ? paint('#bcb3d8', { style: 'metal', metal: 0.42, rough: 0.3 }) : bone, [0, h / 2, 0]);
    M(pipe, GEO.cyl(0.31, 0.31, 0.35, 8), gold, [0, h * 0.16, 0]); M(pipe, GEO.cyl(0.33, 0.33, 0.22, 8), gold, [0, h - 0.2, 0]);
    M(pipe, GEO.box(0.24, 0.44, 0.2), basic('#120c2c', { mult: 0.5 }), [0, h * 0.52, 0.28], { cast: false });
    refs.pipes.push(pipe);
  });
  // console center
  const cons = G(g, [0, 0, 1.15]);
  M(cons, GEO.box(4.6, 1.05, 1.0), wood2, [0, 0.55, 0]); M(cons, GEO.box(4.9, 0.16, 1.2), wood, [0, 1.12, 0]);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { M(cons, GEO.box(0.24, 0.07, 0.34), bone, [-1.65 + i * 0.3, 1.24 + r * 0.12, 0.18 + r * 0.1], { rx: -0.12, cast: false }); M(cons, GEO.box(0.1, 0.04, 0.14), basic('#1a1238', { mult: 0.5 }), [-1.65 + i * 0.3, 1.27 + r * 0.12, -0.02 + r * 0.1], { rx: -0.12, cast: false }); }
  // glowing candelabra on both sides
  for (const s of [-1, 1]) {
    M(g, GEO.cyl(0.09, 0.14, 2.5, 6), wood2, [s * 6.0, 1.25, 1.2]); M(g, GEO.box(1.3, 0.11, 0.11), wood2, [s * 6.0, 2.55, 1.2]);
    for (let i = -1; i <= 1; i++) { const c = G(g, [s * 6.0 + i * 0.52, 2.62, 1.2]); M(c, GEO.cyl(0.055, 0.07, 0.34, 5), bone, [0, 0.17, 0]); M(c, GEO.cone(0.06, 0.2, 4), basic('#ffd36b', { mult: 1.4 }), [0, 0.45, 0], { cast: false }); const gl = glowSprite('#ffbe55', 1.1, 0.55, 1.05); gl.position.set(0, 0.45, 0); c.add(gl); }
  }
  const glow = glowSprite('#8b6bff', 10, 0.26, 1.0); glow.position.set(0, 4.2, 1.8); g.add(glow); refs.glow = glow;
  mergeStatic(g);
  g.userData = refs; return g;
}

// ============================================================ HUB ODDITIES / INTERACTIVE PROPS
export function createPool() {
  const g = new THREE.Group(); const refs = {};
  const stone = paint('#4a458a', { style: 'stone', rough: 0.38 }); const rim = paint('#6c62b3', { style: 'stone', rough: 0.36 });
  const ring = M(g, GEO.torus(1.75, 0.28, 7, 26), rim, [0, 0.12, 0], { rx: Math.PI / 2, sz: 0.7 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.3; M(g, jitter(GEO.ico(0.32, 0), 0.12, i + 4), stone, [Math.cos(a) * 1.95, 0.14, Math.sin(a) * 1.95], { sy: 0.55, s: 0.85 }); }
  const waterMat = new THREE.MeshStandardMaterial({ color: '#1c3d8f', roughness: 0.06, metalness: 0.3, transparent: true, opacity: 0.78, emissive: '#1a2f92', emissiveIntensity: 0.35, envMapIntensity: 1.4, depthWrite: false });
  const water = M(g, new THREE.CircleGeometry(1.62, 28), waterMat, [0, 0.16, 0], { rx: -Math.PI / 2, cast: false, recv: false });
  const glow = glowSprite('#6a9cff', 4.5, 0.22, 1.0); glow.position.set(0, 0.3, 0); g.add(glow);
  // lily pads / little stars
  for (let i = 0; i < 5; i++) { const a = i * 1.37; M(g, GEO.cyl(0.28, 0.28, 0.04, 6), paint('#39936b'), [Math.cos(a) * 1.25, 0.2, Math.sin(a) * 1.25], { rz: 0.1, ry: a }); }
  refs.water = water; refs.waterMat = waterMat; refs.glow = glow;
  mergeStatic(g);
  g.userData = refs; return g;
}

export function createFence(len = 4, color = '#4b2d2a') {
  const g = new THREE.Group(); const wood = paint(color, { style: 'wood', rough: 0.4 });
  const n = Math.max(2, Math.round(len / 0.8));
  for (let i = 0; i < n; i++) { const x = -len / 2 + (i / (n - 1)) * len; M(g, GEO.box(0.12, 1.05, 0.12), wood, [x, 0.52, 0], { rz: (i % 2 ? 1 : -1) * 0.05 }); }
  M(g, GEO.box(len + 0.2, 0.1, 0.09), wood, [0, 0.76, 0]); M(g, GEO.box(len + 0.2, 0.1, 0.09), wood, [0, 0.36, 0]);
  mergeStatic(g);
  g.userData = { len }; return g;
}
export function createCrate(s = 0.7) {
  const g = new THREE.Group(); const wood = paint('#5b3525', { style: 'wood', rough: 0.4 }); const woodD = paint('#33201c', { style: 'wood' });
  M(g, GEO.box(s, s, s), wood, [0, s / 2, 0]); for (const sx of [-1, 1]) { M(g, GEO.box(s * 0.12, s * 1.04, s * 1.04), woodD, [sx * s * 0.42, s / 2, 0]); } M(g, GEO.box(s * 1.04, s * 0.12, s * 1.04), woodD, [0, s * 0.9, 0]); M(g, GEO.box(s * 1.04, s * 0.12, s * 1.04), woodD, [0, s * 0.1, 0]);
  mergeStatic(g);
  g.userData = { size: s }; return g;
}
export function createBarrel(s = 0.8) {
  const g = new THREE.Group(); const wood = paint('#4b302b', { style: 'wood', rough: 0.38 }); const metal = paint('#7a7a9a', { style: 'metal', metal: 0.45, rough: 0.3 });
  M(g, GEO.cyl(s * 0.42, s * 0.46, s, 9), wood, [0, s / 2, 0], { sy: 0.94 }); M(g, GEO.cyl(s * 0.49, s * 0.49, s * 0.7, 9), wood, [0, s / 2, 0]);
  for (const y of [0.2, 0.5, 0.8]) M(g, GEO.torus(s * 0.48, 0.035, 4, 14), metal, [0, s * y, 0], { rx: Math.PI / 2, sz: 0.94 });
  mergeStatic(g);
  g.userData = { size: s }; return g;
}
export function createBottle(color = '#6fb8ff', s = 1) {
  const g = new THREE.Group();
  M(g, GEO.cyl(0.07, 0.11, 0.28, 6), basic(color, { mult: 0.95 }), [0, 0.14, 0], { cast: false }); M(g, GEO.cyl(0.04, 0.06, 0.12, 6), paint('#f1e2c4'), [0, 0.33, 0]); M(g, GEO.ico(0.07), paint('#8a5a2c'), [0, 0.42, 0]);
  g.scale.setScalar(s); return g;
}

export function createFadedObject(kind = 'bed') {
  const g = new THREE.Group(); const refs = {};
  const mat = new THREE.MeshStandardMaterial({ color: '#b8c8ff', transparent: true, opacity: 0.26, roughness: 0.25, metalness: 0.1, flatShading: true, emissive: new THREE.Color('#7fa0ff'), emissiveIntensity: 0.5, depthWrite: false });
  const geo = [];
  if (kind === 'bed') {
    // a small bed
    M(g, GEO.box(1.35, 0.16, 2.1), mat, [0, 0.42, 0]); M(g, GEO.box(1.35, 0.78, 0.13), mat, [0, 0.68, -1.02]); M(g, GEO.box(1.25, 0.22, 1.8), mat, [0, 0.6, 0.04]);
    for (const sx of [-1, 1]) { for (const sz of [-1, 1]) M(g, GEO.box(0.13, 0.5, 0.13), mat, [sx * 0.6, 0.22, sz * 0.95]); }
    M(g, GEO.ico(0.33, 1), mat, [0, 0.78, -0.68], { sy: 0.45, sx: 1.25 });
    const st = starSprite('#ffd166', 0.55, 0.85); st.position.set(0, 0.95, 0.2); g.add(st);
  } else if (kind === 'kite') {
    M(g, GEO.oct(0.6), mat, [0, 1.0, 0], { sy: 1.35, sz: 0.18 }); M(g, GEO.box(0.06, 1.5, 0.06), mat, [0, 1.0, 0.02]); M(g, GEO.box(1.0, 0.06, 0.06), mat, [0, 1.08, 0.02]);
    for (let i = 0; i < 4; i++) M(g, GEO.oct(0.11), mat, [0.12 * Math.sin(i * 1.7), 0.34 - i * 0.34, 0], { sy: 1.3 });
  } else if (kind === 'teacup') {
    M(g, GEO.cyl(0.34, 0.24, 0.36, 8), mat, [0, 0.84, 0]); M(g, GEO.torus(0.2, 0.05, 4, 10, Math.PI), mat, [0.36, 0.86, 0], { rz: -1.57 }); M(g, GEO.cyl(0.42, 0.42, 0.06, 10), mat, [0, 0.62, 0]);
    for (let i = 0; i < 2; i++) M(g, GEO.torus(0.13, 0.035, 4, 8, Math.PI * 0.8), mat, [-0.12 + i * 0.2, 1.14 + i * 0.18, 0], { rz: 0.5 });
  } else if (kind === 'lantern') {
    M(g, GEO.cyl(0.3, 0.34, 0.72, 6), mat, [0, 1.15, 0]); M(g, GEO.cone(0.4, 0.34, 6), mat, [0, 1.68, 0]); M(g, GEO.cyl(0.36, 0.36, 0.12, 6), mat, [0, 0.76, 0]); M(g, GEO.torus(0.14, 0.04, 4, 8), mat, [0, 1.96, 0]);
  } else {
    // paper star
    M(g, GEO.oct(0.42), mat, [0, 1.25, 0], { sy: 1.3, sz: 0.5 }); const sp = starSprite('#ffe08a', 1.1, 0.8); sp.position.set(0, 1.3, 0); g.add(sp);
  }
  const glow = glowSprite('#9fb8ff', 3.0, 0.22, 1.0); glow.position.set(0, 1.1, 0); g.add(glow);
  refs.mat = mat; refs.glow = glow;
  g.userData = refs;
  g.userData.setRestored = (restored) => {
    refs.restored = !!restored;
    mat.opacity = restored ? 0.96 : 0.26; mat.color.set(restored ? '#ffe4a8' : '#b8c8ff'); mat.emissive.set(restored ? '#ffb347' : '#7fa0ff'); mat.emissiveIntensity = restored ? 0.55 : 0.5; mat.transparent = !restored; mat.depthWrite = restored;
    refs.glow.material.color.set(restored ? '#ffd166' : '#9fb8ff'); refs.glow.material.opacity = restored ? 0.45 : 0.22;
  };
  g.userData.setRestored(false);
  return g;
}

// ============================================================ INTERIOR FURNITURE
export function createBed(small = false) {
  const g = new THREE.Group(); const refs = {};
  const wood = paint(small ? '#5967bd' : '#6e452b', { style: 'wood', rough: 0.38 }); const sheet = paint(small ? '#e9dcc4' : '#d9c8ae', { rough: 0.5 }); const blanket = paint(small ? '#3d49b8' : '#8a2c52', { rough: 0.44 });
  const w = small ? 1.15 : 1.65, l = small ? 1.95 : 2.35;
  // headboard tall crooked
  M(g, GEO.box(w + 0.14, 0.18, 0.18), wood, [0, 0.36, -l / 2]); M(g, GEO.box(w + 0.14, 0.18, 0.18), wood, [0, 0.36, l / 2]);
  const hb = G(g, [0, 0.4, -l / 2 - 0.02], { rz: small ? 0.035 : -0.03 });
  M(hb, GEO.box(w + 0.2, 1.32, 0.14), wood, [0, 0.64, 0]);
  for (const s of [-1, 1]) { M(hb, GEO.cyl(0.09, 0.11, 1.48, 6), wood, [s * (w / 2 + 0.02), 0.7, 0], { rz: s * 0.06 }); M(hb, GEO.ico(0.13), wood, [s * (w / 2 + 0.01), 1.48, 0]); }
  M(hb, GEO.box(w - 0.12, 0.72, 0.08), paint(small ? '#2d3c9e' : '#8a5a36', { style: 'wood', rough: 0.36 }), [0, 0.72, 0.1]);
  if (small) { const st = starSprite('#ffd166', 0.36, 0.95); st.position.set(0, 0.86, 0.2); hb.add(st); M(hb, GEO.oct(0.07), basic('#ffe08a', { mult: 1.2 }), [0, 0.86, 0.18], { cast: false }); }
  // frame + mattress
  M(g, GEO.box(w, 0.22, l), wood, [0, 0.46, 0]); M(g, GEO.box(w - 0.14, 0.28, l - 0.2), sheet, [0, 0.68, 0.04]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) M(g, GEO.box(0.15, 0.42, 0.15), wood, [sx * (w / 2 - 0.02), 0.21, sz * (l / 2 - 0.02)]);
  // blanket, neatly folded at the foot (crooked house charm)
  const bl = G(g, [0, 0.84, 0.3], { rz: small ? 0.02 : -0.015 });
  M(bl, GEO.box(w + 0.04, 0.1, l * 0.55), blanket, [0, 0, l * 0.2]);
  M(bl, GEO.box(w - 0.18, 0.08, 0.28), paint(small ? '#f0cf76' : '#e9d8b4', { rough: 0.48 }), [0, 0.08, -l * 0.06]);
  // pillow
  M(g, GEO.ico(0.3, 1), sheet, [0, 0.92, -l / 2 + 0.44], { sx: small ? 1.55 : 1.75, sy: 0.55, sz: 1.05 });
  if (!small) { M(g, GEO.box(w - 0.2, 0.08, 0.24), paint('#e8d7b8'), [0.05, 0.9, -l / 2 + 0.78], { rz: -0.02 }); }
  hb.userData.noMerge = true; mergeStatic(g); refs.w = w; refs.l = l; refs.hb = hb; g.userData = refs; return g;
}

export function createFireplace() {
  const g = new THREE.Group(); const refs = {};
  const stone = paint('#56508e', { style: 'stone', rough: 0.42 }); const stone2 = paint('#7770b5', { style: 'stone', rough: 0.4 }); const wood = paint('#3b2320', { style: 'wood', rough: 0.42 });
  M(g, GEO.box(3.6, 3.0, 0.75), stone, [0, 1.5, 0]);
  M(g, GEO.box(3.95, 0.3, 1.05), stone2, [0, 3.05, 0.1]); M(g, GEO.box(0.52, 2.6, 0.8), stone2, [-1.45, 1.35, 0.18]); M(g, GEO.box(0.52, 2.6, 0.8), stone2, [1.45, 1.35, 0.18]);
  M(g, GEO.box(2.4, 1.8, 0.3), basic('#120b26', { mult: 0.45 }), [0, 1.12, 0.34], { cast: false, recv: false });
  // logs
  M(g, GEO.cyl(0.17, 0.19, 1.4, 6), wood, [-0.15, 0.44, 0.6], { rz: Math.PI / 2, ry: 0.2 }); M(g, GEO.cyl(0.14, 0.16, 1.15, 6), wood, [0.18, 0.55, 0.56], { rz: Math.PI / 2, ry: -0.28 });
  // flames & embers
  const flames = new G(g, [0, 0.55, 0.55]); refs.flames = flames; flames.userData.noMerge = true;
  const fl = [[0, 0.25, 0, 0.3, 0.95, '#ff8a2a'], [-0.32, 0.14, 0.02, 0.2, 0.68, '#ff5b2e'], [0.34, 0.12, 0.02, 0.2, 0.6, '#ffb238'], [0.04, 0.36, 0.1, 0.17, 0.72, '#ffe27a']];
  refs.flameMeshes = fl.map(([x, y, z, r, h, c], i) => M(flames, GEO.cone(r, h, 5), basic(c, { mult: 1.3 }), [x, y + h * 0.32, z], { cast: false, recv: false, rz: (i - 1.5) * 0.09 }));
  const glow = glowSprite('#ff9b3a', 5.2, 0.46, 1.1); glow.position.set(0, 1.25, 0.75); g.add(glow); refs.glow = glow;
  const light = new THREE.PointLight('#ff9a3e', 15, 12, 2); light.position.set(0, 1.5, 1.3); g.add(light); refs.light = light;
  // mantel props: clock, jars, crooked candlesticks
  M(g, GEO.box(3.1, 0.16, 0.6), wood, [0, 3.35, 0.25]);
  M(g, GEO.box(0.62, 0.72, 0.38), paint('#6c4128', { style: 'wood' }), [1.0, 3.78, 0.22]);
  M(g, GEO.cyl(0.2, 0.2, 0.08, 10), paint('#f0e2c0', { rough: 0.4 }), [1.0, 3.8, 0.43], { rx: Math.PI / 2 }); M(g, GEO.box(0.03, 0.14, 0.03), paint('#2a1a2a'), [1.0, 3.84, 0.48]); M(g, GEO.box(0.1, 0.03, 0.03), paint('#2a1a2a'), [1.03, 3.8, 0.48]);
  for (let i = 0; i < 3; i++) { M(g, GEO.cyl(0.11, 0.14, 0.3 + i * 0.05, 6), basic(['#ff5d6f', '#a9f23c', '#6fb8ff'][i], { mult: 0.8 }), [-1.15 + i * 0.35, 3.58, 0.25], { cast: false }); M(g, GEO.cyl(0.07, 0.09, 0.1, 6), paint('#e9dcc0'), [-1.15 + i * 0.35, 3.78 + i * 0.025, 0.25]); }
  mergeStatic(g);
  g.userData = refs; return g;
}

export function createTable() {
  const g = new THREE.Group(); const wood = paint('#5b3525', { style: 'wood', rough: 0.38 }); const woodD = paint('#3c241b', { style: 'wood' });
  M(g, GEO.box(2.2, 0.14, 1.25), wood, [0, 1.0, 0], { rz: 0.02 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) M(g, GEO.box(0.13, 1.0, 0.13), woodD, [sx * 0.9, 0.5, sz * 0.46], { rz: sx * 0.05 });
  M(g, GEO.box(1.8, 0.06, 0.1), woodD, [0, 0.65, 0.46]);
  // note, cup, quill, candle
  M(g, GEO.box(0.55, 0.025, 0.4), paint('#efe1bf', { rough: 0.6 }), [-0.4, 1.085, 0.1], { ry: 0.24 });
  M(g, GEO.cyl(0.1, 0.08, 0.18, 6), paint('#d8c8a8', { rough: 0.36 }), [0.34, 1.16, -0.12]); M(g, GEO.torus(0.07, 0.022, 4, 8, Math.PI), paint('#d8c8a8'), [0.44, 1.16, -0.12], { rz: -1.57 }); M(g, GEO.cyl(0.085, 0.085, 0.02, 6), basic('#4b2a1f', { mult: 0.8 }), [0.34, 1.255, -0.12], { cast: false });
  M(g, GEO.cyl(0.02, 0.015, 0.5, 4), paint('#e9dcc0'), [0.72, 1.35, 0.06], { rz: -0.55, rx: 0.3 }); M(g, GEO.ico(0.07), paint('#d6b25e'), [0.84, 1.55, 0.1], { sy: 1.6 });
  mergeStatic(g);
  g.userData = {}; return g;
}

export function createSmallChair() {
  const g = new THREE.Group(); const wood = paint('#4d2e2a', { style: 'wood', rough: 0.4 }); const cushion = paint('#6c50b8', { rough: 0.45 });
  M(g, GEO.box(0.86, 0.14, 0.82), wood, [0, 0.62, 0]); M(g, GEO.box(0.72, 0.12, 0.7), cushion, [0, 0.74, 0.02]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) M(g, GEO.box(0.11, 0.62, 0.11), wood, [sx * 0.34, 0.31, sz * 0.3]);
  M(g, GEO.box(0.86, 0.95, 0.12), wood, [0, 1.12, -0.36], { rx: -0.12 }); M(g, GEO.box(0.62, 0.58, 0.08), cushion, [0, 1.15, -0.3], { rx: -0.12 }); M(g, GEO.box(0.98, 0.14, 0.14), wood, [0, 1.62, -0.4], { rx: -0.12 });
  mergeStatic(g);
  g.userData = {}; return g;
}
