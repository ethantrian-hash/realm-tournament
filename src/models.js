// Realm Tournament — characters, creatures and bosses, built from primitives with visible corners.
import * as THREE from 'three';
import { P, paint, basic, M, G, GEO, jitter, glowSprite, starSprite, ghostMaterial, rng, mergeStatic } from './art.js';
import { hasBlender, bmClone, bmFind } from './blender.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ============================================================ BLENDER BOSSES AND REGULAR FOES
// Each wrapper clones a Blender GLB and keeps the same userData refs as the procedural original.
function createBrindleFromBlender() {
  const g = new THREE.Group(); const refs = {};
  const root = bmClone('brindle'); g.add(root); refs.root = root;
  const f = (n) => bmFind(root, n);
  refs.body = f('Body'); refs.head = f('Head'); refs.armL = f('ArmL'); refs.armR = f('ArmR'); refs.ladle = f('Ladle');
  if (refs.armL) refs.armL.rotation.set(0, 0, -0.42);
  if (refs.armR) refs.armR.rotation.set(-0.3, 0, 0.6);
  if (refs.ladle) refs.ladle.rotation.set(1.05, 0, -0.2);
  if (refs.head) for (const s of [-1, 1]) { const gl = glowSprite('#ffd23a', 0.3, 0.4, 1.15); gl.position.set(s * 0.145, 0.085, 0.35); refs.head.add(gl); }
  g.userData = refs; return g;
}

function createFiddlerFromBlender() {
  const g = new THREE.Group(); const refs = {};
  const root = bmClone('fiddler'); g.add(root); refs.root = root;
  const f = (n) => bmFind(root, n);
  refs.body = f('Body'); refs.head = f('Head'); refs.armL = f('ArmL'); refs.armR = f('ArmR');
  refs.bowArm = f('BowArm'); refs.bow = f('Bow'); refs.violin = f('Violin'); refs.notes = f('Notes');
  refs.legL = f('LegL'); refs.legR = f('LegR');
  if (refs.armL) refs.armL.rotation.set(0.72, 0, -0.55);
  if (refs.bowArm) refs.bowArm.rotation.set(-0.9, 0, -0.4);
  if (refs.notes) for (let i = 0; i < 3; i++) { const n = starSprite('#b8ff38', 0.36, 0.8); n.position.set(-0.7 + i * 0.6, 2.2 + (i % 2) * 0.5, 0.2); refs.notes.add(n); }
  if (refs.head) for (const s of [-1, 1]) { const gl = glowSprite('#b8ff38', 0.36, 0.65, 1.15); gl.position.set(s * 0.14, 0.085, 0.35); refs.head.add(gl); }
  g.userData = refs; return g;
}

function createRootQueenFromBlender() {
  const g = new THREE.Group(); const refs = {};
  const root = bmClone('rootqueen'); g.add(root); refs.root = root;
  const f = (n) => bmFind(root, n);
  refs.body = f('Body'); refs.head = f('Head'); refs.armL = f('ArmL'); refs.armR = f('ArmR'); refs.vines = f('Vines'); refs.pot = f('SeedlingPot');
  if (refs.armL) refs.armL.rotation.set(0.15, 0, -0.82);
  if (refs.armR) refs.armR.rotation.set(0.15, 0, 0.82);
  if (refs.head) for (const s of [-1, 1]) { const gl = glowSprite('#b8ff38', 0.25, 0.36, 1.15); gl.position.set(s * 0.135, 0.07, 0.35); refs.head.add(gl); }
  if (refs.pot) { const gl = glowSprite('#c4ff4a', 1.1, 0.5, 1.1); gl.position.set(0, 0.58, 0.03); refs.pot.add(gl); }
  g.userData = refs; return g;
}

function createAuctioneerFromBlender() {
  const g = new THREE.Group(); const refs = {};
  const root = bmClone('auctioneer'); g.add(root); refs.root = root;
  const f = (n) => bmFind(root, n);
  refs.body = f('Body'); refs.head = f('Head'); refs.armL = f('ArmL'); refs.armR = f('ArmR'); refs.gavelArm = f('GavelArm'); refs.scales = f('Scales');
  if (refs.armL) refs.armL.rotation.set(0.2, 0, -0.9);
  if (refs.armR) refs.armR.rotation.set(0.25, 0, 0.9);
  if (refs.gavelArm) refs.gavelArm.rotation.set(-0.4, 0, 0);
  refs.parts = []; g.userData = refs; return g;
}

// Regular foes: clone the GLB, restore the rest poses and expose the same refs as before.
function createEnemyFromBlender(model) {
  const m = bmClone(model); if (!m) return null;
  const refs = {}; const f = (n) => bmFind(m, n);
  refs.body = f('Body') || m;
  const head = f('Head'); if (head) refs.head = head;
  const wingL = f('WingL'), wingR = f('WingR');
  if (wingL && wingR) {
    if (model === 'maskrow') { wingL.rotation.set(0, 0.25, 0.9); wingR.rotation.set(0, -0.25, -0.9); }
    else { wingL.rotation.set(0, 0.3, 1.2); wingR.rotation.set(0, -0.3, -1.2); }
    refs.wingL = wingL; refs.wingR = wingR;
  }
  const flame = f('Flame'); if (flame) refs.flame = flame;
  const mouth = f('Mouth'); if (mouth) refs.mouth = mouth;
  if (model === 'marrowmutt') { const tail = f('Tail'); if (tail) { tail.rotation.set(-0.7, 0, 0); refs.tail = tail; } }
  for (const [key, node] of [['legL', 'LegL'], ['legR', 'LegR'], ['legF', 'LegF'], ['legF2', 'LegF2'], ['legB', 'LegB'], ['legB2', 'LegB2'], ['bowArm', 'BowArm'], ['spoonArm', 'SpoonArm']]) {
    const o = f(node); if (o) refs[key] = o;
  }
  // soft living glow around the light-bearing foes
  const halo = { mothkin: ['#b58cff', 1.8, 0.2, 1.0, 1.5], potboggart: ['#ff9b3a', 2.0, 0.24, 1.0, 1.5], lanternwisp: ['#ffb13a', 2.05, 0.28, 1.1, 1.65] }[model];
  if (halo) { const gl = glowSprite(halo[0], halo[1], halo[2], halo[3]); gl.position.set(0, halo[4], 0); m.add(gl); }
  m.userData.refs = refs;
  return m;
}

// ============================================================ PIP
// Blender hero Pip. Keeps the same userData refs (body, head, arms, legs, staff, hat parts, pupils) so every
// scene animation and hat swap works unchanged.
function createPipFromBlender(opts = {}) {
  const g = new THREE.Group(); const refs = {};
  const root = bmClone('pip'); g.add(root); refs.root = root;
  const f = (n) => bmFind(root, n);
  refs.body = f('Body'); refs.torso = f('Torso'); refs.head = f('Head'); refs.beard = f('Beard');
  refs.legL = f('LegL'); refs.legR = f('LegR'); refs.armL = f('ArmL'); refs.armR = f('ArmR');
  refs.hatGroup = f('HatGroup'); refs.hatBrim = f('HatBrim'); refs.hatCrown = f('HatCrown'); refs.hatBand = f('HatBand'); refs.hatBent = f('HatBent');
  refs.staff = f('Staff'); refs.staffTip = f('StaffTip') || new THREE.Group();
  if (refs.staffTip.parent !== refs.staff && refs.staff) refs.staff.add(refs.staffTip);
  refs.eyeWhites = [f('EyeWhiteL'), f('EyeWhiteR')].filter(Boolean);
  refs.pupils = [f('PupilL'), f('PupilR')].filter(Boolean);
  // living light: star at the staff tip, soft lantern glow, blink-ready eye glints
  const tipStar = starSprite('#ffd166', 0.95, 1); tipStar.position.set(0, 0.02, 0); refs.staffTip.add(tipStar); refs.tipStar = tipStar;
  if (refs.staff) { const staffGlow = glowSprite('#ffc24d', 1.25, 0.42, 1.05); staffGlow.position.set(-0.02, 2.9, 0.02); refs.staff.add(staffGlow); refs.staffGlow = staffGlow; }
  for (const side of [-1, 1]) {
    const eg = glowSprite('#ffd166', 0.44, 0.9, 1.4); eg.position.set(side * 0.155, 0.06, 0.5); eg.visible = false; if (refs.head) refs.head.add(eg);
    refs[side < 0 ? 'eyeGlowL' : 'eyeGlowR'] = eg;
  }
  g.userData = refs;
  g.scale.setScalar(opts.scale || 0.64);
  if (opts.ghost) {
    const gm = ghostMaterial(opts.ghostColor || '#67ccff');
    g.traverse(o => {
      if (o.isMesh) { o.material = gm; o.castShadow = false; o.receiveShadow = false; }
      else if (o.isSprite) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.55); o.material.opacity *= 0.55; }
    });
    if (refs.body) refs.body.position.set(0, -0.62, 0);
    g.position.y = 0.62;
  }
  return g;
}

export function createPip(opts = {}) {
  if (hasBlender('pip')) return createPipFromBlender(opts);
  const g = new THREE.Group();
  const refs = {};
  const body = G(g); refs.body = body;
  // legs
  for (const side of [-1, 1]) {
    const leg = G(body, [side * 0.2, 0.62, 0]);
    M(leg, GEO.box(0.25, 0.34, 0.27), paint('#1b1948', { rough: 0.42 }), [0, -0.17, 0]);
    M(leg, GEO.box(0.29, 0.2, 0.46), paint('#3d2b72', { rough: 0.3 }), [0, -0.39, 0.09]);
    M(leg, GEO.box(0.31, 0.08, 0.49), paint(P.gold, { style: 'metal', metal: 0.55, rough: 0.24 }), [0, -0.5, 0.09]);
    refs[side < 0 ? 'legL' : 'legR'] = leg;
  }
  // torso
  const torso = G(body, [0, 0.62, 0]); refs.torso = torso;
  M(torso, GEO.cyl(0.36, 0.64, 1.04, 6), paint('#272cb8', { rough: 0.34 }), [0, 0.5, 0]);
  // robe collar & hem
  M(torso, GEO.cyl(0.5, 0.67, 0.14, 6), paint('#3d1f86', { rough: 0.34 }), [0, 0.02, 0]);
  M(torso, GEO.cyl(0.39, 0.45, 0.16, 6), paint(P.gold, { style: 'metal', metal: 0.52, rough: 0.24 }), [0, 0.75, 0]);
  M(torso, GEO.oct(0.12), paint(P.gold, { style: 'metal', metal: 0.55, rough: 0.2, emissive: P.gold, emissiveIntensity: 0.25 }), [0, 0.75, 0.41], { sz: 0.5 });
  // little constellation on the robe
  if (!opts.ghost) {
    [[-0.2, 0.42, 0.5], [0.17, 0.3, 0.57], [0.02, 0.16, 0.61], [-0.24, 0.04, 0.59], [0.25, 0.58, 0.45]].forEach((p, i) => {
      M(torso, GEO.oct(0.055 + (i % 2) * 0.02), basic('#ffe39a', { mult: 1.2 }), p, { cast: false, recv: false, sz: 0.5, sy: 1.4 });
    });
  }
  mergeStatic(torso, { directOnly: true });
  // arms
  const armL = G(torso, [-0.45, 0.94, 0.02], { rz: -0.2 }); refs.armL = armL;
  M(armL, GEO.cyl(0.12, 0.18, 0.58, 6), paint('#272cb8'), [0, -0.28, 0]);
  M(armL, GEO.cyl(0.16, 0.17, 0.08, 6), paint(P.gold, { style: 'metal', metal: 0.5, rough: 0.24 }), [0, -0.56, 0]);
  M(armL, GEO.sph(0.17, 6, 5), paint('#f1e2ca', { rough: 0.4 }), [0, -0.67, 0.02], { sx: 0.95, sy: 0.8, sz: 1.05 });
  M(armL, GEO.sph(0.07, 5, 4), paint('#f1e2ca', { rough: 0.4 }), [0.13, -0.63, 0.08]);
  const armR = G(torso, [0.45, 0.94, 0.02], { rz: 0.28 }); refs.armR = armR;
  M(armR, GEO.cyl(0.12, 0.18, 0.58, 6), paint('#272cb8'), [0, -0.28, 0]);
  M(armR, GEO.cyl(0.16, 0.17, 0.08, 6), paint(P.gold, { style: 'metal', metal: 0.5, rough: 0.24 }), [0, -0.56, 0]);
  M(armR, GEO.sph(0.17, 6, 5), paint('#f1e2ca', { rough: 0.4 }), [0, -0.67, 0.08], { sx: 0.95, sy: 0.8, sz: 1.05 });
  // head
  const head = G(torso, [0, 1.34, 0.04]); refs.head = head;
  M(head, GEO.sph(0.4, 8, 6), paint(P.skinPale, { rough: 0.36 }), [0, 0, 0], { sy: 0.94, sz: 0.94 });
  M(head, GEO.ico(0.09), paint('#e8b08d'), [-0.4, -0.02, 0], { sx: 0.5 }); M(head, GEO.ico(0.09), paint('#e8b08d'), [0.4, -0.02, 0], { sx: 0.5 });
  // big eyes
  refs.pupils = []; refs.eyeWhites = [];
  for (const side of [-1, 1]) {
    const white = M(head, GEO.sph(0.105, 7, 5), paint('#fff6e6', { rough: 0.18 }), [side * 0.155, 0.065, 0.335], { sx: 1.02, sy: 1.16, sz: 0.55 }); white.userData.noMerge = true;
    const pupil = M(head, GEO.sph(0.058, 6, 4), paint('#161133', { rough: 0.1 }), [side * 0.155 + side * 0.01, 0.06, 0.397], { sx: 0.9, sy: 1.08, sz: 0.45 }); pupil.userData.noMerge = true;
    M(head, GEO.sph(0.02, 5, 4), basic('#fffbe8', { mult: 1.2 }), [side * 0.155 + side * 0.03, 0.095, 0.425], { cast: false, recv: false });
    refs.eyeWhites.push(white); refs.pupils.push(pupil);
    M(head, GEO.box(0.17, 0.055, 0.08), paint('#faf3e4', { rough: 0.6 }), [side * 0.16, 0.225, 0.355], { rz: side * 0.24 });
    const eg = glowSprite('#ffd166', 0.44, 0.9, 1.4); eg.position.set(side * 0.155, 0.06, 0.48); eg.visible = false; head.add(eg); refs[side < 0 ? 'eyeGlowL' : 'eyeGlowR'] = eg;
  }
  M(head, GEO.ico(0.095), paint('#e8b08d'), [0, -0.035, 0.42], { sy: 0.85 });
  // moustache + beard
  M(head, GEO.sph(0.14, 6, 4), paint('#fbf5e8', { rough: 0.46 }), [-0.13, -0.145, 0.395], { sx: 1.15, sy: 0.44, sz: 0.5, rz: 0.28 });
  M(head, GEO.sph(0.14, 6, 4), paint('#fbf5e8', { rough: 0.46 }), [0.13, -0.145, 0.395], { sx: 1.15, sy: 0.44, sz: 0.5, rz: -0.28 });
  mergeStatic(head, { directOnly: true });
  const beard = G(head, [0, -0.22, 0.2]);
  M(beard, GEO.cone(0.27, 0.9, 6), paint('#f8f1e2', { rough: 0.48 }), [0, -0.4, 0.1], { rx: Math.PI });
  M(beard, GEO.cone(0.17, 0.55, 5), paint('#efe7d6', { rough: 0.48 }), [-0.2, -0.28, 0.04], { rx: Math.PI, rz: 0.18 });
  M(beard, GEO.cone(0.17, 0.55, 5), paint('#efe7d6', { rough: 0.48 }), [0.2, -0.28, 0.04], { rx: Math.PI, rz: -0.18 });
  refs.beard = beard;
  // tall crooked hat
  const hat = G(head, [0, 0.3, 0]);
  const hatBrim = M(hat, GEO.cyl(0.55, 0.63, 0.08, 8), paint('#1a176c', { rough: 0.32 }), [0, 0.02, 0], { rz: -0.06 });
  const hatCrown = M(hat, GEO.cone(0.43, 1.0, 6), paint('#2a2fc2', { rough: 0.3 }), [-0.02, 0.55, 0], { rz: -0.08, rx: 0.04 });
  const hatBand = M(hat, GEO.cyl(0.43, 0.46, 0.14, 6), paint(P.gold, { style: 'metal', metal: 0.45, rough: 0.26 }), [-0.01, 0.12, 0], { rz: -0.07 });
  const hatBent = M(hat, GEO.cone(0.2, 0.55, 6), paint('#2a2fc2', { rough: 0.3 }), [0.17, 0.99, 0], { rz: -0.78 });
  M(hat, GEO.oct(0.075), basic('#ffe08a', { mult: 1.25 }), [0.37, 1.14, 0], { cast: false, recv: false });
  refs.hatGroup = hat; refs.hatCrown = hatCrown; refs.hatBent = hatBent; refs.hatBand = hatBand; refs.hatBrim = hatBrim;
  // staff — kept upright in the right hand, separate from the arm so it reads from any camera angle
  const staff = G(g, [0.7, 0, 0.12]); refs.staff = staff;
  const wood = paint('#6b4226', { style: 'wood', rough: 0.38 });
  M(staff, GEO.cyl(0.055, 0.075, 2.12, 6), wood, [0, 1.08, 0]);
  M(staff, GEO.cyl(0.08, 0.08, 0.1, 6), paint(P.gold, { style: 'metal', metal: 0.55, rough: 0.24 }), [0, 2.06, 0]);
  M(staff, GEO.ico(0.1), wood, [0.02, 2.12, 0]);
  M(staff, GEO.cyl(0.05, 0.052, 0.5, 6), wood, [0.1, 2.34, 0], { rz: -0.52 });
  M(staff, GEO.ico(0.085), wood, [0.24, 2.52, 0]);
  M(staff, GEO.cyl(0.043, 0.05, 0.42, 6), wood, [0.12, 2.7, 0], { rz: 0.62 });
  mergeStatic(staff, { directOnly: true });
  const tip = G(staff, [-0.02, 2.9, 0]); refs.staffTip = tip;
  M(tip, GEO.oct(0.17), basic('#ffe08a', { mult: 1.4 }), [0, 0, 0], { cast: false, recv: false, sx: 0.8, sy: 1.35, sz: 0.6 });
  const tipStar = starSprite('#ffd166', 0.85, 1); tip.add(tipStar); refs.tipStar = tipStar;
  const staffGlow = glowSprite('#ffc24d', 1.15, 0.42, 1.1); staffGlow.position.set(-0.02, 2.9, 0); staff.add(staffGlow); refs.staffGlow = staffGlow;
  // hidden hood-rim glow for when the hat is on
  g.userData = refs;
  g.scale.setScalar(opts.scale || 0.64);
  if (opts.ghost) {
    const gm = ghostMaterial(opts.ghostColor || '#67ccff');
    g.traverse(o => {
      if (o.isMesh) { o.material = gm; o.castShadow = false; o.receiveShadow = false; }
      else if (o.isSprite) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.55); o.material.opacity *= 0.55; }
    });
    refs.body.position.y = -0.62; // pivot at hips for easy rotation
    refs.body.position.set(0, -0.62, 0);
    g.position.y = 0.62;
  }
  return g;
}

export function applyHatToPip(pip, hat) {
  if (!pip || !hat) return;
  const r = pip.userData;
  const crown = paint(hat.color, { rough: 0.3 });
  const accent = paint(hat.accent || P.gold, { style: 'metal', metal: 0.4, rough: 0.26 });
  const brim = paint(new THREE.Color(hat.color).multiplyScalar(0.55).getStyle(), { rough: 0.34 });
  if (r.hatCrown) r.hatCrown.material = crown;
  if (r.hatBent) r.hatBent.material = crown;
  if (r.hatBand) r.hatBand.material = accent;
  if (r.hatBrim) r.hatBrim.material = brim;
}

// ============================================================ SIR VAEL
function createVaelFromBlender(opts = {}) {
  const g = new THREE.Group(); const refs = {};
  const root = bmClone('vael'); g.add(root); refs.root = root;
  const f = (n) => bmFind(root, n);
  refs.legL = f('LegL'); refs.legR = f('LegR'); refs.torso = f('Torso'); refs.armL = f('ArmL'); refs.armR = f('ArmR');
  refs.sword = f('Sword'); refs.cape = f('Cape'); refs.head = f('Head'); refs.visor = f('Visor'); refs.redEyes = f('RedEyes'); refs.face = f('Face');
  // Rest pose from the original knight: grounded blade, cape settled, shoulders relaxed.
  if (refs.armL) refs.armL.rotation.set(0.1, 0, -0.14);
  if (refs.armR) refs.armR.rotation.set(-0.22, 0, 0.42);
  if (refs.sword) refs.sword.rotation.set(1.12, 0, -0.32);
  if (refs.cape) refs.cape.rotation.x = 0.16;
  // ember eyes: two soft red glows riding on the visor
  if (refs.redEyes) for (const s of [-1, 1]) { const gl = glowSprite('#ff334d', 0.38, 0.85, 1.3); gl.position.set(s * 0.13, 0.07, 0.16); refs.redEyes.add(gl); }
  g.userData = refs;
  setVaelVisor(g, !!opts.openVisor);
  return g;
}

export function createVael(opts = {}) {
  if (hasBlender('vael')) return createVaelFromBlender(opts);
  const g = new THREE.Group(); const refs = {};
  const armor = paint(P.steel, { style: 'armor', metal: 0.55, rough: 0.26 });
  const armorDark = paint(P.steelDark, { style: 'armor', metal: 0.5, rough: 0.3 });
  const cloth = paint('#8f162c', { rough: 0.52 });
  const gold = paint(P.gold, { style: 'metal', metal: 0.55, rough: 0.24 });
  // legs
  for (const s of [-1, 1]) {
    const leg = G(g, [s * 0.25, 1.0, 0]);
    M(leg, GEO.box(0.32, 0.66, 0.36), armorDark, [0, -0.34, 0]);
    M(leg, GEO.cyl(0.2, 0.16, 0.22, 6), armor, [0, -0.66, 0]);
    M(leg, GEO.box(0.36, 0.26, 0.54), armor, [0, -0.86, 0.07]);
    M(leg, GEO.cone(0.15, 0.24, 5), armor, [0, -0.05, 0.18], { rx: Math.PI / 2 });
    mergeStatic(leg);
    refs[s < 0 ? 'legL' : 'legR'] = leg;
  }
  // torso & cuirass
  const torso = G(g, [0, 1.02, 0]); refs.torso = torso;
  M(torso, GEO.cyl(0.42, 0.36, 0.86, 6), armor, [0, 0.43, 0], { sz: 0.84 });
  M(torso, GEO.cyl(0.45, 0.4, 0.15, 6), gold, [0, 0.05, 0], { sz: 0.86 });
  M(torso, GEO.box(0.42, 0.64, 0.08), armorDark, [0, 0.4, 0.34], { rx: 0.06 });
  M(torso, GEO.oct(0.11), gold, [0, 0.52, 0.41], { sz: 0.45 });
  // tabard
  M(torso, GEO.box(0.42, 0.86, 0.06), cloth, [0, -0.22, 0.33], { rx: 0.05 });
  M(torso, GEO.box(0.2, 0.22, 0.065), cloth, [-0.14, -0.7, 0.34], { rz: 0.18 });
  M(torso, GEO.box(0.2, 0.22, 0.065), cloth, [0.14, -0.7, 0.34], { rz: -0.18 });
  // cape
  const cape = G(torso, [0, 0.78, -0.3], { rx: 0.16 });
  M(cape, GEO.box(1.06, 1.55, 0.08), cloth, [0, -0.75, 0]);
  M(cape, GEO.box(0.46, 0.34, 0.08), cloth, [-0.22, -1.6, 0.02], { rz: 0.12 });
  M(cape, GEO.box(0.36, 0.28, 0.08), cloth, [0.3, -1.56, 0.02], { rz: -0.16 });
  mergeStatic(cape);
  refs.cape = cape;
  // pauldrons
  for (const s of [-1, 1]) {
    M(torso, GEO.ico(0.31, 1), paint(P.steel, { style: 'armor', metal: 0.52, rough: 0.26 }), [s * 0.58, 0.78, 0], { sx: 1.1, sy: 0.72, sz: 1.05 });
    M(torso, GEO.cone(0.12, 0.36, 5), armor, [s * 0.8, 0.94, 0], { rz: -s * 0.7 });
  }
  mergeStatic(torso, { directOnly: true });
  // arms
  const armL = G(torso, [-0.6, 0.68, 0.02], { rz: -0.14, rx: 0.1 }); refs.armL = armL;
  M(armL, GEO.cyl(0.15, 0.19, 0.56, 6), armorDark, [0, -0.3, 0]);
  M(armL, GEO.ico(0.16), armor, [0, -0.62, 0.02]);
  M(armL, GEO.sph(0.17, 6, 4), armor, [0, -0.8, 0.04]);
  mergeStatic(armL);
  const armR = G(torso, [0.6, 0.68, 0.02], { rz: 0.42, rx: -0.22 }); refs.armR = armR;
  M(armR, GEO.cyl(0.15, 0.19, 0.56, 6), armorDark, [0, -0.3, 0]);
  M(armR, GEO.ico(0.16), armor, [0, -0.62, 0.02]);
  M(armR, GEO.sph(0.17, 6, 4), armor, [0, -0.8, 0.04]);
  mergeStatic(armR);
  // sword in right hand
  const sword = G(armR, [0.02, -0.86, 0.08], { rx: 1.12, rz: -0.32 }); refs.sword = sword;
  M(sword, GEO.cyl(0.06, 0.065, 0.42, 6), paint('#3a2418', { style: 'wood' }), [0, 0.12, 0]);
  M(sword, GEO.box(0.56, 0.09, 0.12), gold, [0, 0.36, 0]);
  M(sword, GEO.box(0.12, 1.5, 0.045), paint('#d7e2f6', { style: 'armor', metal: 0.7, rough: 0.16 }), [0, 1.14, 0]);
  M(sword, GEO.cone(0.1, 0.32, 4), paint('#d7e2f6', { style: 'armor', metal: 0.7, rough: 0.16 }), [0, 2.04, 0], { sz: 0.45 });
  M(sword, GEO.ico(0.1), gold, [0, -0.08, 0]);
  mergeStatic(sword);
  // head & helmet
  const head = G(torso, [0, 1.18, 0.02]); refs.head = head;
  // human face underneath
  const face = G(head, [0, 0.04, 0.05]); refs.face = face;
  M(face, GEO.sph(0.27, 8, 6), paint('#d9a98e', { rough: 0.4 }), [0, 0, 0.09], { sy: 1.08, sz: 0.86 });
  M(face, GEO.box(0.12, 0.085, 0.06), paint('#d9a98e'), [0, -0.03, 0.36], { rx: 0.2 });
  M(face, GEO.box(0.15, 0.035, 0.045), paint('#6c4e45', { rough: 0.5 }), [0, -0.13, 0.33]);
  for (const s of [-1, 1]) {
    M(face, GEO.sph(0.065, 6, 4), paint('#fff1dc', { rough: 0.2 }), [s * 0.105, 0.035, 0.32], { sx: 1, sy: 0.6, sz: 0.4 });
    M(face, GEO.sph(0.033, 5, 4), paint('#2a335e', { rough: 0.1 }), [s * 0.105, 0.03, 0.352], { sy: 0.9, sz: 0.4 });
    M(face, GEO.box(0.13, 0.045, 0.04), paint('#6e665f', { rough: 0.6 }), [s * 0.105, 0.115, 0.3], { rz: -s * 0.18 });
    M(face, GEO.box(0.12, 0.025, 0.03), paint('#8a6a64'), [s * 0.105, -0.03, 0.325]);
  }
  // grey hair at temples
  M(face, GEO.ico(0.14), paint('#b9b3ad', { rough: 0.7 }), [-0.26, 0.02, 0.08], { sx: 0.5, sy: 1.25, sz: 0.8 });
  M(face, GEO.ico(0.14), paint('#b9b3ad', { rough: 0.7 }), [0.26, 0.02, 0.08], { sx: 0.5, sy: 1.25, sz: 0.8 });
  mergeStatic(face);
  // helmet shell
  M(head, GEO.cyl(0.33, 0.36, 0.5, 7), armor, [0, 0.22, 0]);
  M(head, GEO.cone(0.34, 0.36, 7), armor, [0, 0.61, 0], { rx: 0.04 });
  M(head, GEO.cyl(0.39, 0.39, 0.07, 7), gold, [0, -0.02, 0]);
  M(head, GEO.box(0.08, 0.5, 0.08), armorDark, [0, 0.28, -0.33]);
  M(head, GEO.cone(0.1, 0.5, 5), paint('#b21f39', { rough: 0.5 }), [0, 0.82, -0.06], { rx: -0.4 }); // red plume
  // side cheek guards
  M(head, GEO.box(0.1, 0.42, 0.34), armorDark, [-0.33, 0.06, 0.06]); M(head, GEO.box(0.1, 0.42, 0.34), armorDark, [0.33, 0.06, 0.06]);
  mergeStatic(head, { directOnly: true });
  // visor
  const visor = G(head, [0, 0.08, 0.31]); refs.visor = visor;
  M(visor, GEO.box(0.58, 0.3, 0.12), paint(P.steel, { style: 'armor', metal: 0.55, rough: 0.24 }), [0, 0.02, 0.02], { rx: 0.08 });
  M(visor, GEO.box(0.44, 0.075, 0.06), basic('#0c081c', { mult: 0.5 }), [0, 0.06, 0.085], { cast: false, recv: false });
  M(visor, GEO.box(0.12, 0.34, 0.05), armorDark, [0, -0.05, 0.085]);
  M(visor, GEO.box(0.05, 0.14, 0.05), armorDark, [-0.22, -0.05, 0.085]); M(visor, GEO.box(0.05, 0.14, 0.05), armorDark, [0.22, -0.05, 0.085]);
  const redEyes = G(visor); refs.redEyes = redEyes;
  for (const s of [-1, 1]) {
    M(redEyes, GEO.box(0.09, 0.05, 0.03), basic('#ff334d', { mult: 1.5 }), [s * 0.13, 0.07, 0.118], { cast: false, recv: false });
    const gl = glowSprite('#ff334d', 0.36, 0.85, 1.3); gl.position.set(s * 0.13, 0.07, 0.16); redEyes.add(gl);
  }
  // gold rivets
  M(visor, GEO.ico(0.026), gold, [-0.24, 0.14, 0.09], { cast: false }); M(visor, GEO.ico(0.026), gold, [0.24, 0.14, 0.09], { cast: false });
  mergeStatic(visor, { directOnly: true });
  g.userData = refs;
  setVaelVisor(g, !!opts.openVisor);
  return g;
}
export function setVaelVisor(vael, open) {
  const r = vael.userData;
  r.visorOpen = open;
  r.redEyes.visible = !open;
  if (open) { r.visor.position.set(0, 0.36, 0.27); r.visor.rotation.x = -1.08; }
  else { r.visor.position.set(0, 0.08, 0.31); r.visor.rotation.x = 0; }
}

// ============================================================ NIB
function createNibFromBlender() {
  const g = new THREE.Group(); const refs = {};
  const root = bmClone('nib'); g.add(root); refs.root = root;
  const f = (n) => bmFind(root, n);
  refs.body = f('Body'); refs.head = f('Head'); refs.armL = f('ArmL'); refs.armR = f('ArmR'); refs.nose = f('Nose');
  if (refs.armL) refs.armL.rotation.set(0.2, 0, -0.55);
  if (refs.armR) refs.armR.rotation.set(0.2, 0, 0.68);
  g.userData = refs; return g;
}

export function createNib() {
  if (hasBlender('nib')) return createNibFromBlender();
  const g = new THREE.Group(); const refs = {}; const body = G(g); refs.body = body;
  const coat = paint('#6c2b56', { rough: 0.42 });
  const coat2 = paint('#8a3a3a', { rough: 0.42 });
  const skin = paint('#9dbb58', { rough: 0.36 });
  const skinDark = paint('#7c9942', { rough: 0.4 });
  // feet
  M(body, GEO.box(0.28, 0.2, 0.52), paint('#2c1a30', { rough: 0.4 }), [-0.21, 0.11, 0.1]); M(body, GEO.box(0.28, 0.2, 0.52), paint('#2c1a30', { rough: 0.4 }), [0.21, 0.11, 0.1]);
  // coat and belly
  M(body, GEO.cyl(0.34, 0.5, 0.86, 7), coat, [0, 0.64, 0]);
  M(body, GEO.cone(0.5, 0.34, 8), coat2, [0, 0.32, 0]);
  M(body, GEO.sph(0.34, 7, 5), paint('#b5833f', { rough: 0.45 }), [0, 0.62, 0.25], { sz: 0.55, sy: 0.95 }); // waistcoat belly
  M(body, GEO.cyl(0.4, 0.42, 0.12, 7), paint('#30203c', { rough: 0.4 }), [0, 0.46, 0]);
  M(body, GEO.box(0.15, 0.12, 0.06), paint(P.gold, { style: 'metal', metal: 0.5, rough: 0.24 }), [0, 0.46, 0.42]);
  // arms
  const armL = G(body, [-0.45, 1.0, 0.02], { rz: -0.55, rx: 0.2 }); refs.armL = armL;
  M(armL, GEO.cyl(0.11, 0.16, 0.62, 6), coat, [0, -0.3, 0]); M(armL, GEO.sph(0.15, 6, 5), skin, [0, -0.68, 0.02], { sx: 0.9, sy: 0.75, sz: 1.05 });
  const armR = G(body, [0.45, 1.0, 0.02], { rz: 0.68, rx: 0.2 }); refs.armR = armR;
  M(armR, GEO.cyl(0.11, 0.16, 0.62, 6), coat, [0, -0.3, 0]); M(armR, GEO.sph(0.15, 6, 5), skin, [0, -0.68, 0.02], { sx: 0.9, sy: 0.75, sz: 1.05 });
  // pack with wares
  M(body, GEO.box(0.62, 0.72, 0.42), paint('#4b2b22', { style: 'wood', rough: 0.5 }), [0, 0.86, -0.42]);
  M(body, GEO.cyl(0.14, 0.17, 0.34, 6), paint(P.copper, { metal: 0.4, rough: 0.3 }), [-0.22, 1.28, -0.42]);
  M(body, GEO.sph(0.16, 6, 4), paint(P.gold, { style: 'metal', metal: 0.5, rough: 0.25 }), [0.21, 1.24, -0.42], { sy: 0.8 });
  mergeStatic(body, { directOnly: true });
  // head
  const head = G(body, [0, 1.48, 0.04]); refs.head = head;
  M(head, GEO.ico(0.42, 1), skin, [0, 0, 0], { sy: 0.9, sz: 0.92 });
  // ears
  M(head, GEO.cone(0.2, 0.64, 5), skin, [-0.52, 0.08, -0.02], { rz: 1.22, sy: 0.8 }); M(head, GEO.cone(0.2, 0.64, 5), skin, [0.52, 0.08, -0.02], { rz: -1.22, sy: 0.8 });
  M(head, GEO.ico(0.1), skinDark, [-0.48, 0.08, 0.03], { sx: 1.7, sy: 0.5 }); M(head, GEO.ico(0.1), skinDark, [0.48, 0.08, 0.03], { sx: 1.7, sy: 0.5 });
  // huge nose
  const nose = G(head, [0, -0.03, 0.36]); refs.nose = nose;
  M(nose, GEO.ico(0.19, 1), paint('#d94a45', { rough: 0.28 }), [0, 0, 0.14], { sx: 0.95, sy: 0.9, sz: 1.3 });
  M(nose, GEO.ico(0.065), paint('#ff8a7a', { rough: 0.2 }), [-0.06, 0.09, 0.26]);
  // sly eyes
  for (const s of [-1, 1]) {
    M(head, GEO.sph(0.095, 6, 5), paint('#ffe27a', { rough: 0.2, emissive: '#ffb300', emissiveIntensity: 0.25 }), [s * 0.175, 0.14, 0.335], { sx: 0.9, sy: 0.9, sz: 0.45 });
    M(head, GEO.sph(0.036, 5, 4), paint('#1a1028', { rough: 0.1 }), [s * 0.175 - 0.015, 0.125, 0.378], { sz: 0.5 });
    M(head, GEO.box(0.16, 0.045, 0.06), skinDark, [s * 0.17, 0.25, 0.32], { rz: s * 0.3 });
  }
  // wide grin
  M(head, GEO.box(0.46, 0.12, 0.08), basic('#260d1b', { mult: 0.5 }), [0, -0.22, 0.34], { rx: 0.1 });
  for (let i = 0; i < 6; i++) M(head, GEO.box(0.06, 0.08, 0.06), paint('#fff4d6', { rough: 0.25 }), [-0.185 + i * 0.074, -0.205, 0.372]);
  M(head, GEO.box(0.5, 0.05, 0.07), paint('#8a6c1e'), [0, -0.275, 0.33], { rx: 0.15 });
  mergeStatic(head, { directOnly: true });
  // red cap
  const cap = G(head, [0.02, 0.34, 0]);
  M(cap, GEO.cyl(0.38, 0.42, 0.16, 7), paint('#bc1e35', { rough: 0.36 }), [0, 0.02, 0], { rz: 0.06 });
  M(cap, GEO.cone(0.38, 0.86, 6), paint('#cf2038', { rough: 0.34 }), [0.14, 0.45, 0], { rz: -0.34, rx: 0.1 });
  M(cap, GEO.cone(0.16, 0.5, 5), paint('#cf2038', { rough: 0.34 }), [0.44, 0.68, 0], { rz: -0.95 });
  M(cap, GEO.ico(0.08), paint(P.gold, { style: 'metal', metal: 0.5, rough: 0.24 }), [0.62, 0.52, 0]);
  mergeStatic(cap);
  g.userData = refs;
  return g;
}

// ============================================================ MOTHER BRINDLE
export function createBrindle() {
  if (hasBlender('brindle')) return createBrindleFromBlender();
  const g = new THREE.Group(); const refs = {}; const body = G(g); refs.body = body;
  const dress = paint('#54257a', { rough: 0.42 }); const dress2 = paint('#7a3bb0', { rough: 0.4 });
  const apron = paint('#e9ddba', { rough: 0.5 }); const skin = paint('#d9c6b8', { rough: 0.38 });
  M(body, GEO.cyl(0.55, 0.95, 2.0, 7), dress, [0, 1.0, 0]);
  M(body, GEO.cyl(0.6, 0.98, 0.28, 7), dress2, [0, 0.18, 0]);
  M(body, GEO.cyl(0.38, 0.62, 1.18, 7), apron, [0, 0.86, 0.3], { rx: -0.07, sz: 0.5 });
  M(body, GEO.cyl(0.42, 0.46, 0.16, 7), paint('#c23a58', { rough: 0.4 }), [0, 1.22, 0]);
  // apron strings & pocket
  M(body, GEO.box(0.3, 0.24, 0.06), paint('#f2e7c9', { rough: 0.5 }), [0.05, 0.68, 0.62], { rx: -0.08 });
  M(body, GEO.box(0.07, 0.4, 0.05), paint('#9c2e4b', { rough: 0.45 }), [0, 0.68, 0.65], { rx: -0.08 });
  // elongated shoulders and arms
  const armL = G(body, [-0.46, 1.74, 0.02], { rz: -0.42 }); refs.armL = armL;
  M(armL, GEO.cyl(0.1, 0.2, 0.54, 6), dress2, [0, -0.26, 0]);
  M(armL, GEO.cyl(0.085, 0.1, 0.5, 6), skin, [0, -0.76, 0.02]);
  M(armL, GEO.sph(0.13, 6, 4), skin, [0, -1.04, 0.03], { sy: 0.75, sz: 1.1 });
  mergeStatic(armL);
  const armR = G(body, [0.46, 1.74, 0.02], { rz: 0.6, rx: -0.3 }); refs.armR = armR;
  M(armR, GEO.cyl(0.1, 0.2, 0.54, 6), dress2, [0, -0.26, 0]);
  M(armR, GEO.cyl(0.085, 0.1, 0.5, 6), skin, [0, -0.76, 0.02]);
  M(armR, GEO.sph(0.13, 6, 4), skin, [0, -1.04, 0.03], { sy: 0.75, sz: 1.1 });
  mergeStatic(armR);
  // big ladle in right hand
  const ladle = G(armR, [0, -1.05, 0.08], { rx: 1.05, rz: -0.2 }); refs.ladle = ladle;
  M(ladle, GEO.cyl(0.045, 0.055, 1.55, 6), paint('#7a4a2c', { style: 'wood', rough: 0.4 }), [0, 0.52, 0]);
  M(ladle, GEO.sph(0.21, 7, 5), paint(P.copper, { metal: 0.45, rough: 0.25 }), [0, -0.32, 0], { sy: 0.72, sz: 1.05 });
  M(ladle, GEO.ico(0.08), paint('#5b3a22'), [0, 1.3, 0]);
  // collar
  M(body, GEO.cone(0.5, 0.42, 7), dress2, [0, 1.88, 0], { rx: Math.PI });
  mergeStatic(body, { directOnly: true });
  // head
  const head = G(body, [0, 2.16, 0.12]); refs.head = head;
  M(head, GEO.ico(0.32, 1), skin, [0, 0, 0], { sy: 1.12, sz: 0.9 });
  M(head, GEO.cone(0.1, 0.36, 5), paint('#c9a99a'), [0, -0.07, 0.36], { rx: Math.PI / 2, rz: 0.1 });
  M(head, GEO.cone(0.05, 0.16, 5), paint('#b98d86'), [-0.07, -0.17, 0.31], { rx: 1.2 });
  // yellow cat eyes
  for (const s of [-1, 1]) {
    M(head, GEO.sph(0.125, 6, 5), basic('#ffd63a', { mult: 1.15 }), [s * 0.14, 0.09, 0.26], { sx: 1.1, sy: 0.8, sz: 0.42 });
    M(head, GEO.sph(0.04, 5, 4), basic('#120c1e', { mult: 0.5 }), [s * 0.14, 0.09, 0.305], { sx: 0.38, sy: 1.5, sz: 0.4 });
    const gl = glowSprite('#ffd23a', 0.4, 0.55, 1.1); gl.position.set(s * 0.14, 0.09, 0.34); head.add(gl);
    M(head, GEO.box(0.19, 0.045, 0.06), paint('#3b2250'), [s * 0.14, 0.255, 0.23], { rz: s * 0.42 });
  }
  M(head, GEO.box(0.18, 0.035, 0.04), paint('#6b2046'), [0, -0.18, 0.29], { rx: 0.1 });
  // wild hair tower
  const hair = paint('#7c2e9a', { rough: 0.5 }); const hair2 = paint('#d94a82', { rough: 0.5 });
  M(head, GEO.ico(0.34, 1), hair, [0, 0.18, -0.16], { sy: 1.05, sz: 0.95 });
  M(head, GEO.ico(0.11), hair2, [-0.25, -0.1, -0.1]); M(head, GEO.ico(0.1), hair2, [0.27, -0.07, -0.08]);
  M(head, GEO.ico(0.3, 1), hair, [-0.06, 0.52, -0.2], { sy: 0.9 });
  M(head, GEO.ico(0.22, 1), hair2, [-0.02, 0.8, -0.22]);
  M(head, GEO.cone(0.3, 0.72, 6), hair, [0.08, 0.6, -0.22], { rz: -0.36 });
  // two knitting needles in the bun
  M(head, GEO.cyl(0.02, 0.02, 0.7, 5), paint(P.gold, { style: 'metal', metal: 0.5 }), [0.26, 0.92, -0.22], { rz: -0.45 }); M(head, GEO.cyl(0.02, 0.02, 0.62, 5), paint(P.gold, { style: 'metal', metal: 0.5 }), [0.34, 0.84, -0.2], { rz: -0.15 });
  mergeStatic(head);
  g.userData = refs; return g;
}

// ============================================================ THE FIDDLER
export function createFiddler() {
  if (hasBlender('fiddler')) return createFiddlerFromBlender();
  const g = new THREE.Group(); const refs = {}; const body = G(g); refs.body = body;
  const bone = paint('#efe4c8', { rough: 0.4 }); const coat = paint('#272a78', { rough: 0.4 }); const coatRed = paint('#9b1d3d', { rough: 0.45 });
  // legs & boots
  for (const s of [-1, 1]) {
    const leg = G(body, [s * 0.18, 0.95, 0]);
    M(leg, GEO.cyl(0.05, 0.06, 0.72, 5), bone, [0, -0.34, 0]);
    M(leg, GEO.ico(0.08), bone, [0, -0.05, 0.03]);
    M(leg, GEO.box(0.22, 0.22, 0.42), paint('#2a1a36', { rough: 0.4 }), [0, -0.82, 0.08]);
    mergeStatic(leg);
    refs[s < 0 ? 'legL' : 'legR'] = leg;
  }
  // tailcoat torso
  M(body, GEO.cyl(0.34, 0.42, 0.82, 6), coat, [0, 1.35, 0]);
  M(body, GEO.cone(0.42, 0.5, 6), coat, [0, 0.88, 0], { rx: Math.PI });
  M(body, GEO.box(0.34, 0.56, 0.08), coatRed, [0, 1.28, 0.31]);
  M(body, GEO.box(0.4, 0.5, 0.08), coat, [-0.22, 0.66, -0.26], { rx: 0.22, rz: 0.14 }); M(body, GEO.box(0.4, 0.5, 0.08), coat, [0.22, 0.66, -0.26], { rx: 0.22, rz: -0.14 });
  // exposed ribs & buttons
  for (let i = 0; i < 3; i++) { M(body, GEO.box(0.3, 0.035, 0.04), bone, [0, 1.18 + i * 0.15, 0.36]); M(body, GEO.cyl(0.05, 0.05, 0.1, 5), bone, [0, 1.12 + i * 0.15, 0.36], { rx: Math.PI / 2 }); }
  M(body, GEO.cyl(0.055, 0.06, 1.72, 6), bone, [0, 1.42, -0.08]);
  // buttons
  for (let i = 0; i < 3; i++) M(body, GEO.ico(0.045), paint(P.gold, { style: 'metal', metal: 0.5, rough: 0.24 }), [-0.14, 1.2 + i * 0.16, 0.37]);
  mergeStatic(body, { directOnly: true });
  // arms
  const armL = G(body, [-0.42, 1.64, 0.04], { rz: -0.55, rx: 0.72 }); refs.armL = armL;
  M(armL, GEO.cyl(0.055, 0.065, 0.62, 5), bone, [0, -0.3, 0]);
  M(armL, GEO.ico(0.075), bone, [0, -0.63, 0]);
  M(armL, GEO.cyl(0.05, 0.06, 0.5, 5), bone, [0, -0.9, 0.12], { rx: 0.5 });
  M(armL, GEO.sph(0.09, 6, 4), bone, [0, -1.14, 0.3]);
  mergeStatic(armL);
  const armR = G(body, [0.42, 1.64, 0.04]); refs.armR = armR;
  M(armR, GEO.cyl(0.055, 0.065, 0.62, 5), bone, [0, -0.3, 0]);
  M(armR, GEO.ico(0.075), bone, [0, -0.63, 0]);
  mergeStatic(armR);
  // bow arm (right) — animated; extends toward the violin
  const bowArm = G(armR, [0, -0.64, 0.08], { rx: -0.9, rz: -0.4 }); refs.bowArm = bowArm;
  M(bowArm, GEO.cyl(0.05, 0.06, 0.5, 5), bone, [0, -0.22, 0.05]);
  M(bowArm, GEO.sph(0.09, 6, 4), bone, [0, -0.48, 0.1]);
  mergeStatic(bowArm, { directOnly: true });
  const bow = G(bowArm, [0, -0.5, 0.12], { rz: 1.18 }); refs.bow = bow;
  M(bow, GEO.cyl(0.02, 0.024, 1.32, 5), paint('#5a3320', { style: 'wood', rough: 0.35 }), [0, 0.12, 0]);
  M(bow, GEO.cyl(0.012, 0.012, 1.16, 4), basic('#fff4da', { mult: 0.95 }), [0.06, 0.12, 0], { cast: false });
  mergeStatic(bow);
  // violin under chin (left side)
  const violin = G(body, [-0.34, 1.78, 0.4], { rz: -0.48, ry: 0.3, rx: 0.15 }); refs.violin = violin;
  const vwood = paint('#b8652f', { style: 'wood', rough: 0.22 });
  M(violin, GEO.ico(0.26, 1), vwood, [0, -0.34, 0], { sx: 0.95, sy: 1.25, sz: 0.34 });
  M(violin, GEO.ico(0.19, 1), vwood, [0, 0.08, 0], { sx: 0.95, sy: 1.1, sz: 0.34 });
  M(violin, GEO.box(0.075, 0.78, 0.055), paint('#472a20', { style: 'wood' }), [0, 0.58, 0]);
  M(violin, GEO.box(0.14, 0.2, 0.08), vwood, [0, 1.02, 0], { rz: 0.2 });
  for (const x of [-0.045, 0, 0.045]) M(violin, GEO.cyl(0.008, 0.008, 1.45, 4), basic('#fff2cc', { mult: 0.8 }), [x, 0.32, 0.085], { cast: false });
  M(violin, GEO.box(0.14, 0.055, 0.06), basic('#2b1a16', { mult: 0.5 }), [0, -0.3, 0.09]);
  mergeStatic(violin);
  // skull
  const head = G(body, [0, 2.12, 0.04]); refs.head = head;
  M(head, GEO.ico(0.31, 1), bone, [0, 0.04, 0], { sy: 1.06, sz: 0.95 });
  M(head, GEO.box(0.36, 0.2, 0.26), bone, [0, -0.22, 0.14], { rx: 0.08 });
  M(head, GEO.box(0.35, 0.028, 0.03), basic('#2b1626', { mult: 0.5 }), [0, -0.22, 0.283], { cast: false, recv: false });
  for (let i = 0; i < 6; i++) M(head, GEO.box(0.032, 0.14, 0.035), bone, [-0.15 + i * 0.06, -0.18, 0.277]);
  for (const s of [-1, 1]) {
    M(head, GEO.sph(0.1, 6, 4), basic('#1a102a', { mult: 0.4 }), [s * 0.14, 0.07, 0.25], { sz: 0.4, sy: 1.05 });
    M(head, GEO.sph(0.035, 5, 4), basic('#b8ff38', { mult: 1.5 }), [s * 0.14, 0.065, 0.3], { sz: 0.5 });
    const gl = glowSprite('#b8ff38', 0.32, 0.65, 1.1); gl.position.set(s * 0.14, 0.07, 0.33); head.add(gl);
    M(head, GEO.box(0.17, 0.045, 0.06), bone, [s * 0.14, 0.23, 0.22], { rz: -s * 0.35 });
  }
  M(head, GEO.cone(0.075, 0.16, 4), basic('#1a102a', { mult: 0.4 }), [0, -0.04, 0.31], { rx: Math.PI });
  // tiny black concert hat
  M(head, GEO.cyl(0.26, 0.28, 0.05, 7), coat, [0.06, 0.37, -0.02], { rz: -0.16 });
  M(head, GEO.cyl(0.18, 0.2, 0.28, 7), coat, [0.06, 0.53, -0.02], { rz: -0.16 });
  M(head, GEO.cyl(0.185, 0.2, 0.06, 7), coatRed, [0.09, 0.42, -0.02], { rz: -0.16 });
  mergeStatic(head);
  // little floating music notes
  const notes = G(g);
  for (let i = 0; i < 3; i++) { const n = starSprite('#b8ff38', 0.36, 0.8); n.position.set(-0.7 + i * 0.6, 2.2 + (i % 2) * 0.5, 0.2); notes.add(n); }
  refs.notes = notes;
  g.userData = refs; return g;
}

// ============================================================ THE ROOT QUEEN
export function createRootQueen() {
  if (hasBlender('rootqueen')) return createRootQueenFromBlender();
  const g = new THREE.Group(); const refs = {}; const body = G(g); refs.body = body;
  const bark = paint('#3b294d', { style: 'stone', rough: 0.42 }); const leaf = paint('#4d9b4d', { rough: 0.36 }); const leaf2 = paint('#7d49b8', { rough: 0.36 });
  const petal = paint('#c9233f', { rough: 0.32 }); const acid = basic('#c4ff4a', { mult: 1.25 });
  // root skirt
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.3; M(body, GEO.cone(0.3, 1.4, 5), i % 2 ? leaf : leaf2, [Math.cos(a) * 0.45, 0.7, Math.sin(a) * 0.45], { rx: Math.sin(a) * 0.34, rz: -Math.cos(a) * 0.34, sy: 1 + (i % 3) * 0.18 }); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.3 + 0.5; M(body, GEO.cone(0.14, 0.6, 5), bark, [Math.cos(a) * 0.72, 0.2, Math.sin(a) * 0.72], { rx: Math.sin(a) * 1.15, rz: -Math.cos(a) * 1.15 }); }
  // bodice
  M(body, GEO.cyl(0.3, 0.4, 1.15, 6), bark, [0, 1.75, 0]);
  M(body, GEO.cyl(0.35, 0.36, 0.12, 6), paint(P.gold, { style: 'metal', metal: 0.4, rough: 0.3 }), [0, 1.28, 0]);
  // leaf mantle
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.3; M(body, GEO.cone(0.34, 0.95, 5), i % 2 ? leaf : leaf2, [Math.cos(a) * 0.5, 2.18, Math.sin(a) * 0.5], { rx: Math.sin(a) * 1.0, rz: -Math.cos(a) * 1.0, sy: 0.8, sx: 1.1 }); }
  mergeStatic(body, { directOnly: true });
  // branch arms
  const armL = G(body, [-0.42, 2.12, 0.05], { rz: -0.82, rx: 0.15 }); refs.armL = armL;
  M(armL, GEO.cyl(0.075, 0.11, 0.95, 6), bark, [0, -0.46, 0]); M(armL, GEO.cyl(0.055, 0.07, 0.72, 5), bark, [0, -1.1, 0.15], { rx: 0.38 });
  M(armL, GEO.sph(0.17, 6, 4), leaf, [0, -1.48, 0.34], { sx: 0.7, sy: 0.5, sz: 1.3 }); M(armL, GEO.sph(0.13, 6, 4), leaf, [-0.12, -1.38, 0.4], { sx: 0.7, sy: 0.5, sz: 1.2, rz: 0.5 });
  mergeStatic(armL);
  const armR = G(body, [0.42, 2.12, 0.05], { rz: 0.82, rx: 0.15 }); refs.armR = armR;
  M(armR, GEO.cyl(0.075, 0.11, 0.95, 6), bark, [0, -0.46, 0]); M(armR, GEO.cyl(0.055, 0.07, 0.72, 5), bark, [0, -1.1, 0.12], { rx: 0.34 });
  M(armR, GEO.sph(0.17, 6, 4), leaf, [0, -1.48, 0.28], { sx: 0.7, sy: 0.5, sz: 1.3 }); M(armR, GEO.sph(0.13, 6, 4), leaf, [0.12, -1.36, 0.36], { sx: 0.7, sy: 0.5, sz: 1.2, rz: -0.5 });
  mergeStatic(armR);
  // tiny seedling she shelters
  const pot = G(body, [0, 1.42, 0.48]);
  M(pot, GEO.cyl(0.2, 0.15, 0.28, 6), paint(P.copper, { metal: 0.35, rough: 0.28 }), [0, 0, 0]); M(pot, GEO.cyl(0.23, 0.23, 0.07, 6), paint('#4a2b1c', { style: 'wood' }), [0, 0.16, 0]);
  M(pot, GEO.cyl(0.035, 0.045, 0.36, 5), leaf, [0, 0.34, 0]); M(pot, GEO.sph(0.12, 6, 4), leaf, [-0.09, 0.42, 0], { sz: 0.5, rz: 0.5 }); M(pot, GEO.sph(0.12, 6, 4), leaf, [0.09, 0.46, 0], { sz: 0.5, rz: -0.5 });
  M(pot, GEO.oct(0.09), basic('#ffe08a', { mult: 1.2 }), [0, 0.62, 0], { cast: false });
  mergeStatic(pot);
  // head
  const head = G(body, [0, 2.48, 0.04]); refs.head = head;
  M(head, GEO.ico(0.31, 1), paint('#7c9b57', { rough: 0.38 }), [0, 0, 0], { sy: 1.2, sz: 0.9 });
  M(head, GEO.box(0.1, 0.16, 0.1), paint('#7c9b57'), [0, -0.11, 0.3], { rx: 0.2 });
  for (const s of [-1, 1]) {
    M(head, GEO.sph(0.085, 6, 4), acid, [s * 0.13, 0.06, 0.25], { sx: 1.1, sy: 0.7, sz: 0.42 });
    M(head, GEO.sph(0.032, 5, 4), basic('#0b1a06', { mult: 0.4 }), [s * 0.13, 0.06, 0.29], { sx: 0.4, sy: 1.5, sz: 0.4 });
    const gl = glowSprite('#b8ff38', 0.34, 0.55, 1.1); gl.position.set(s * 0.13, 0.06, 0.32); head.add(gl);
    M(head, GEO.box(0.16, 0.04, 0.05), bark, [s * 0.13, 0.2, 0.23], { rz: s * 0.3 });
  }
  M(head, GEO.box(0.16, 0.03, 0.04), paint('#3b2038'), [0, -0.17, 0.27], { rx: 0.1 });
  mergeStatic(head, { directOnly: true });
  // crown of blood-red blossoms
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * 6.3; const px = Math.cos(a) * 0.34, pz = Math.sin(a) * 0.34;
    const f = G(head, [px, 0.34 + Math.sin(i * 2.1) * 0.06, pz]);
    for (let k = 0; k < 4; k++) { const b = k / 4 * 6.3 + i; M(f, GEO.ico(0.1, 0), petal, [Math.cos(b) * 0.1, 0, Math.sin(b) * 0.1], { sy: 0.55, sz: 1.2 }); }
    M(f, GEO.ico(0.065), basic('#ffd85c', { mult: 1.15 }), [0, 0.03, 0], { cast: false });
    mergeStatic(f);
  }
  // long vines behind
  const vines = G(body);
  for (let i = 0; i < 4; i++) { M(vines, GEO.cyl(0.045, 0.06, 1.9 + i * 0.25, 5), i % 2 ? leaf : bark, [(-0.6 + i * 0.38), 1.2, -0.42], { rz: (i - 1.5) * 0.24, rx: -0.25 }); }
  mergeStatic(vines);
  refs.vines = vines;
  g.userData = refs; return g;
}

// ============================================================ THE MOON
function createMoonFromBlender(opts = {}) {
  const g = new THREE.Group(); const s = opts.scale || 1;
  const root = bmClone('moon'); g.add(root);
  const face = bmFind(root, 'Face') || root;
  face.scale.multiplyScalar(s);
  const pupils = [bmFind(root, 'PupilL'), bmFind(root, 'PupilR')].filter(Boolean);
  const halo = glowSprite('#ffe7a8', 7.6 * s, 0.15, 1.0); g.add(halo);
  g.userData = { root, face, pupils, lids: [], halo };
  return g;
}

export function createMoon(opts = {}) {
  if (hasBlender('moon')) return createMoonFromBlender(opts);
  const g = new THREE.Group(); const refs = {}; const s = opts.scale || 1;
  const face = G(g, [0, 0, 0], { s });
  const cream = paint('#f3e2b4', { style: 'stone', rough: 0.42 }); const dark = paint('#c6a977', { style: 'stone', rough: 0.45 }); const light = paint('#fff3cf', { rough: 0.35 });
  M(face, GEO.sph(1.0, 18, 12), cream, [0, 0, 0], { sz: 0.96 });
  // faceted craters
  const craters = [[-0.55, 0.5, 0.62, 0.2], [0.62, -0.28, 0.7, 0.16], [-0.7, -0.22, 0.62, 0.15], [0.15, 0.72, 0.64, 0.14], [0.55, 0.42, 0.68, 0.11], [-0.15, -0.58, 0.78, 0.13], [0.3, -0.72, 0.6, 0.12]];
  craters.forEach(([x, y, z, r], i) => {
    const n = V(x, y, z).normalize(); const c = G(face, [n.x * 0.94, n.y * 0.94, n.z * 0.93]); c.lookAt(n.x * 2, n.y * 2, n.z * 2);
    M(c, new THREE.CircleGeometry(r, 7), dark, [0, 0, 0.01], { cast: false, recv: false });
    M(c, GEO.torus(r, 0.025, 4, 9), light, [0, 0, 0.02], { cast: false, recv: false });
  });
  // cheeks
  M(face, GEO.ico(0.2), paint('#e8b6a2', { rough: 0.5 }), [-0.6, -0.22, 0.68], { sz: 0.3, sy: 0.6 });
  M(face, GEO.ico(0.2), paint('#e8b6a2', { rough: 0.5 }), [0.6, -0.22, 0.68], { sz: 0.3, sy: 0.6 });
  // giant green cat eyes
  const pupils = [];
  for (const side of [-1, 1]) {
    const eye = G(face, [side * 0.37, 0.16, 0.86]);
    // dark almond rim
    M(eye, GEO.sph(0.27, 8, 5), basic('#071a0a', { mult: 0.5 }), [0, 0, 0], { sx: 1.0, sy: 0.68, sz: 0.16 });
    const lid = M(eye, GEO.sph(0.235, 8, 5), basic('#7dff62', { mult: 1.25 }), [0, 0, 0.035], { sx: 0.98, sy: 0.64, sz: 0.14 });
    M(eye, GEO.sph(0.2, 8, 5), basic('#c8ff8c', { mult: 1.05 }), [0, -0.02, 0.06], { sx: 0.8, sy: 0.44, sz: 0.12 });
    const pupil = M(eye, GEO.sph(0.06, 6, 4), basic('#04120a', { mult: 0.35 }), [0, 0, 0.09], { sx: 0.42, sy: 1.65, sz: 0.25 });
    pupil.userData.noMerge = true;
    pupils.push(pupil);
    const gl = glowSprite('#8dff5a', 0.9, 0.45, 1.15); gl.position.set(0, 0, 0.18); eye.add(gl);
    // sleepy lid slab above each eye
    M(eye, GEO.box(0.5, 0.09, 0.14), paint('#d7bd8e', { style: 'stone', rough: 0.4 }), [side * 0.02, 0.2, 0.04], { rz: side * 0.2 });
    // brow
    M(eye, GEO.box(0.42, 0.06, 0.08), paint('#8f7650', { rough: 0.5 }), [side * 0.04, 0.34, -0.02], { rz: side * -0.22 });
  }
  // nose
  M(face, GEO.ico(0.13), light, [0, -0.05, 0.98], { sx: 0.75, sy: 0.9, sz: 0.7 });
  M(face, GEO.ico(0.05), paint('#b39364', { rough: 0.5 }), [-0.06, -0.09, 1.05]); M(face, GEO.ico(0.05), paint('#b39364', { rough: 0.5 }), [0.06, -0.09, 1.05]);
  // enormous charming grin — a crescent arc with teeth
  const smile = G(face, [0, -0.2, 0.86], { rx: -0.14 });
  M(smile, GEO.torus(0.4, 0.065, 5, 14, Math.PI * 0.88), basic('#1b0d25', { mult: 0.45 }), [0, 0.19, 0], { rz: Math.PI + 0.06 * Math.PI, sz: 0.6 });
  const tooth = paint('#fff1cf', { rough: 0.24 });
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + 0.14 * Math.PI + (i / 6) * Math.PI * 0.72;
    const x = Math.cos(a) * 0.4, y = 0.19 + Math.sin(a) * 0.4;
    M(smile, GEO.box(0.105, 0.095, 0.055), tooth, [x, y + 0.026, 0.045], { rz: a - Math.PI / 2 });
  }
  // corner dimples
  M(face, GEO.ico(0.09), dark, [-0.46, -0.12, 0.82], { sz: 0.4, sy: 0.6 }); M(face, GEO.ico(0.09), dark, [0.46, -0.12, 0.82], { sz: 0.4, sy: 0.6 });
  mergeStatic(face, { skip: pupils });
  const halo = glowSprite('#ffe7a8', 7.6 * s, 0.16, 1.0); g.add(halo);
  g.userData = { face, pupils, lids: [], halo };
  refs.face = face; refs.pupils = pupils; refs.halo = halo; g.userData = refs;
  return g;
}

// ============================================================ WREN (small shadow holding a star)
export function createWrenShadow(opts = {}) {
  const g = new THREE.Group(); const refs = {}; const body = G(g);
  const shadow = paint('#08061c', { rough: 0.62, flat: true }); const shadow2 = paint('#151039', { rough: 0.6 });
  // cloak & little boots
  M(body, GEO.cyl(0.17, 0.42, 0.72, 6), shadow, [0, 0.46, 0]);
  M(body, GEO.ico(0.18, 0), shadow2, [0, 0.07, 0.05], { sx: 1.5, sy: 0.55, sz: 1.1 });
  // arms holding the star
  const armL = G(body, [-0.3, 0.85, 0.04], { rz: -0.6, rx: 0.8 }); M(armL, GEO.cyl(0.055, 0.07, 0.46, 5), shadow, [0, -0.22, 0]); M(armL, GEO.sph(0.09, 6, 4), shadow, [0, -0.47, 0.02], { sy: 0.75, sz: 1.05 });
  const armR = G(body, [0.3, 0.85, 0.04], { rz: 0.6, rx: 0.8 }); M(armR, GEO.cyl(0.055, 0.07, 0.46, 5), shadow, [0, -0.22, 0]); M(armR, GEO.sph(0.09, 6, 4), shadow, [0, -0.47, 0.02], { sy: 0.75, sz: 1.05 });
  // head with hair tufts, no face
  M(body, GEO.ico(0.27, 1), shadow, [0, 1.07, 0]);
  M(body, GEO.cone(0.13, 0.34, 5), shadow, [-0.16, 1.27, -0.04], { rz: 0.45 }); M(body, GEO.cone(0.13, 0.34, 5), shadow, [0.16, 1.27, -0.04], { rz: -0.45 });
  M(body, GEO.ico(0.16, 0), shadow, [0.03, 1.32, -0.1]);
  M(body, GEO.cone(0.11, 0.3, 5), shadow, [-0.26, 1.06, 0.03], { rz: 1.2 }); // stray braid
  // glowing star held in front
  const starG = G(body, [0, 0.78, 0.36]); refs.starG = starG;
  const core = M(starG, GEO.oct(0.16, 0), basic('#ffe08a', { mult: 1.4 }), [0, 0, 0], { cast: false, recv: false, sx: 0.8, sy: 1.35, sz: 0.6 });
  const sp = starSprite('#ffd166', 1.05, 1); starG.add(sp);
  const glow = glowSprite('#ffb347', 1.9, 0.5, 1.1); starG.add(glow);
  if (opts.scale) g.scale.setScalar(opts.scale);
  g.userData = refs; return g;
}

// ============================================================ THE EMPTY ARMOR (Prologue boss)
export function createEmptyArmor() {
  const g = new THREE.Group(); const refs = {}; const body = G(g); refs.body = body;
  const steel = paint('#5b6690', { style: 'armor', metal: 0.5, rough: 0.28 }); const dark = paint('#262a58', { style: 'armor', metal: 0.45, rough: 0.34 }); const gold = paint(P.gold, { style: 'metal', metal: 0.55, rough: 0.24 });
  const glow = basic('#b98cff', { mult: 1.35 });
  const parts = [];
  // floating greaves
  for (const s of [-1, 1]) {
    const leg = G(body, [s * 0.26, 0.8, 0]); parts.push(leg);
    M(leg, GEO.box(0.3, 0.62, 0.34), dark, [0, 0, 0]); M(leg, GEO.box(0.38, 0.14, 0.3), steel, [0, 0.26, 0.04]); M(leg, GEO.box(0.34, 0.22, 0.5), steel, [0, -0.4, 0.08]);
    M(leg, GEO.cone(0.13, 0.3, 5), steel, [0, 0.12, 0.2], { rx: Math.PI / 2 });
    mergeStatic(leg);
  }
  // hollow chest plate
  const torso = G(body, [0, 1.42, 0]); parts.push(torso); refs.torso = torso;
  M(torso, GEO.box(0.86, 0.82, 0.44), steel, [0, 0.34, 0]); M(torso, GEO.box(0.5, 0.56, 0.48), basic('#06041a', { mult: 0.35 }), [0, 0.3, 0.02], { cast: false, recv: false });
  M(torso, GEO.box(0.86, 0.14, 0.52), gold, [0, 0.76, 0]); M(torso, GEO.box(0.9, 0.12, 0.5), dark, [0, -0.08, 0]);
  M(torso, GEO.oct(0.12), glow, [0, 0.42, 0.27], { cast: false, recv: false, sz: 0.45 });
  mergeStatic(torso, { directOnly: true });
  // pauldrons
  for (const s of [-1, 1]) {
    const p = G(torso, [s * 0.62, 0.66, 0]); parts.push(p);
    M(p, GEO.ico(0.3, 1), steel, [0, 0, 0], { sx: 1.2, sy: 0.72, sz: 1.1 }); M(p, GEO.cone(0.1, 0.42, 5), gold, [s * 0.24, 0.2, 0], { rz: -s * 0.8 });
  }
  // floating gauntlets
  for (const s of [-1, 1]) {
    const a = G(body, [s * 0.86, 1.58, 0.12]); parts.push(a);
    M(a, GEO.cyl(0.13, 0.16, 0.5, 6), dark, [0, -0.2, 0]); M(a, GEO.ico(0.2, 1), steel, [0, -0.5, 0.04], { sy: 0.85 });
    refs[s < 0 ? 'armL' : 'armR'] = a;
  }
  // floating helmet
  const head = G(body, [0, 2.28, 0.04]); parts.push(head); refs.head = head;
  M(head, GEO.cyl(0.3, 0.36, 0.52, 7), steel, [0, 0.1, 0]); M(head, GEO.cone(0.34, 0.42, 7), dark, [0, 0.52, 0]); M(head, GEO.cyl(0.38, 0.38, 0.07, 7), gold, [0, -0.14, 0]);
  M(head, GEO.box(0.42, 0.14, 0.08), basic('#06041a', { mult: 0.4 }), [0, 0.08, 0.31], { cast: false });
  for (const s of [-1, 1]) { M(head, GEO.box(0.1, 0.055, 0.04), glow, [s * 0.12, 0.08, 0.36], { cast: false, recv: false }); const gl = glowSprite('#b98cff', 0.42, 0.8, 1.3); gl.position.set(s * 0.12, 0.08, 0.42); head.add(gl); }
  M(head, GEO.cone(0.08, 0.34, 5), steel, [-0.36, 0.28, 0], { rz: 0.7 }); M(head, GEO.cone(0.08, 0.34, 5), steel, [0.36, 0.28, 0], { rz: -0.7 });
  mergeStatic(head);
  // halberd held near right gauntlet (child of body so it can swing separately)
  const halberd = G(body, [0.98, 0.2, 0.1], { rx: -0.08, rz: -0.08 }); refs.halberd = halberd;
  M(halberd, GEO.cyl(0.045, 0.055, 3.1, 6), paint('#4b3b6b', { style: 'wood' }), [0, 1.5, 0]);
  M(halberd, GEO.box(0.68, 0.34, 0.07), steel, [0.2, 2.75, 0], { rz: -0.2 }); M(halberd, GEO.cone(0.14, 0.5, 4), steel, [0, 3.28, 0], { sz: 0.4 }); M(halberd, GEO.cone(0.1, 0.38, 4), glow, [0.52, 2.78, 0], { rz: -Math.PI / 2, cast: false });
  mergeStatic(halberd);
  refs.parts = parts;
  g.userData = refs; return g;
}

// ============================================================ THE GILDED AUCTIONEER (Realm V boss)
export function createAuctioneer() {
  if (hasBlender('auctioneer')) return createAuctioneerFromBlender();
  const g = new THREE.Group(); const refs = {}; const body = G(g); refs.body = body;
  const coat = paint('#241a50', { rough: 0.38 }); const coat2 = paint('#47287e', { rough: 0.38 }); const gold = paint(P.gold, { style: 'metal', metal: 0.6, rough: 0.22 });
  const feather = paint('#3d2b6e', { rough: 0.4 }); const mask = paint('#f2e7cd', { rough: 0.36 });
  // long bird legs
  for (const s of [-1, 1]) {
    M(body, GEO.cyl(0.055, 0.07, 0.86, 5), gold, [s * 0.22, 0.48, 0]); M(body, GEO.ico(0.13, 0), gold, [s * 0.22, 0.9, 0.02], { sy: 0.7 });
    M(body, GEO.box(0.2, 0.13, 0.44), gold, [s * 0.22, 0.07, 0.1]);
  }
  // body & waistcoat
  M(body, GEO.ico(0.52, 1), coat, [0, 1.42, 0], { sx: 0.9, sy: 1.08, sz: 0.82 });
  M(body, GEO.cyl(0.38, 0.52, 0.86, 7), coat, [0, 1.35, 0]);
  M(body, GEO.cyl(0.36, 0.42, 0.56, 7), coat2, [0, 1.38, 0.1], { sz: 0.82 });
  for (let i = 0; i < 3; i++) M(body, GEO.ico(0.05), gold, [0, 1.58 - i * 0.18, 0.51]);
  // pocket watch chain
  M(body, GEO.torus(0.2, 0.02, 4, 10, Math.PI), gold, [0.18, 1.18, 0.43], { rz: 0.2 });
  M(body, GEO.cyl(0.1, 0.1, 0.05, 8), gold, [0.36, 1.12, 0.4], { rx: Math.PI / 2 });
  M(body, GEO.cyl(0.075, 0.075, 0.06, 8), basic('#f6ecd0', { mult: 0.85 }), [0.36, 1.12, 0.44], { rx: Math.PI / 2, cast: false });
  // tail feathers / coat tails
  for (let i = 0; i < 5; i++) { const t = G(body, [(i - 2) * 0.16, 0.96, -0.36], { rx: 0.36, rz: (i - 2) * -0.16 }); M(t, GEO.box(0.17, 0.95, 0.06), i % 2 ? coat : feather, [0, -0.42, 0]); M(t, GEO.box(0.1, 0.18, 0.065), i % 2 ? feather : coat2, [0, -0.92, 0]); }
  // starched white collar
  M(body, GEO.cyl(0.34, 0.42, 0.22, 8), paint('#f1e6cf', { rough: 0.5 }), [0, 2.02, 0]);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.3; M(body, GEO.cone(0.15, 0.36, 4), paint('#f1e6cf', { rough: 0.5 }), [Math.cos(a) * 0.35, 2.06, Math.sin(a) * 0.35], { rx: Math.sin(a) * 1.1, rz: -Math.cos(a) * 1.1 }); }
  mergeStatic(body, { directOnly: true });
  // left wing with scales
  const armL = G(body, [-0.52, 1.68, 0.05], { rz: -0.9, rx: 0.2 }); refs.armL = armL;
  M(armL, GEO.box(0.2, 0.74, 0.26), feather, [0, -0.34, 0]); M(armL, GEO.box(0.14, 0.52, 0.24), coat2, [0, -0.82, 0.03]);
  for (let i = 0; i < 3; i++) M(armL, GEO.box(0.05, 0.46, 0.18), feather, [-0.12 - i * 0.07, -0.68, -0.04], { rz: 0.28 + i * 0.2 });
  mergeStatic(armL, { directOnly: true });
  const scales = G(armL, [0, -0.98, 0.12]);
  M(scales, GEO.cyl(0.035, 0.035, 0.86, 5), gold, [0, 0, 0], { rz: Math.PI / 2 });
  M(scales, GEO.cyl(0.015, 0.015, 0.58, 4), gold, [0, -0.28, 0]); M(scales, GEO.ico(0.11, 0), gold, [-0.26, -0.5, 0], { sy: 0.35 }); M(scales, GEO.ico(0.11, 0), gold, [0.26, -0.5, 0], { sy: 0.35 });
  mergeStatic(scales);
  // right wing with the terrible gavel
  const armR = G(body, [0.52, 1.68, 0.05], { rz: 0.9, rx: 0.25 }); refs.armR = armR;
  M(armR, GEO.box(0.2, 0.74, 0.26), feather, [0, -0.34, 0]); M(armR, GEO.box(0.14, 0.52, 0.24), coat2, [0, -0.82, 0.03]);
  for (let i = 0; i < 3; i++) M(armR, GEO.box(0.05, 0.46, 0.18), feather, [0.12 + i * 0.07, -0.68, -0.04], { rz: -0.28 - i * 0.2 });
  mergeStatic(armR, { directOnly: true });
  const gavelArm = G(armR, [0, -0.98, 0.1], { rx: -0.4 }); refs.gavelArm = gavelArm;
  M(gavelArm, GEO.cyl(0.04, 0.045, 0.82, 6), paint('#5b2b1e', { style: 'wood' }), [0, -0.34, 0]);
  M(gavelArm, GEO.box(0.5, 0.28, 0.28), paint('#7a3a25', { style: 'wood', rough: 0.3 }), [0, -0.78, 0]); M(gavelArm, GEO.cyl(0.17, 0.17, 0.53, 7), gold, [0, -0.78, 0], { rz: Math.PI / 2 });
  // head — a round feathered magistrate with a white mask-face
  const head = G(body, [0, 2.42, 0.02]); refs.head = head;
  M(head, GEO.ico(0.42, 1), feather, [0, 0.04, -0.04], { sy: 0.95, sz: 0.95 });
  M(head, GEO.cyl(0.35, 0.37, 0.16, 9), mask, [0, 0.02, 0.14], { rx: Math.PI / 2, sz: 0.14 });
  // mask eye holes & painted smile
  for (const s of [-1, 1]) {
    M(head, GEO.sph(0.105, 7, 5), basic('#0c081e', { mult: 0.4 }), [s * 0.15, 0.09, 0.36], { sy: 0.82, sz: 0.35 });
    M(head, GEO.sph(0.036, 5, 4), basic('#ffd166', { mult: 1.2 }), [s * 0.15, 0.09, 0.395], { sz: 0.4 });
    M(head, GEO.torus(0.11, 0.026, 4, 10, Math.PI), gold, [s * 0.15, 0.2, 0.36], { rz: s * 0.25 });
  }
  M(head, GEO.box(0.3, 0.05, 0.07), basic('#7b1435', { mult: 0.8 }), [0, -0.12, 0.36]); M(head, GEO.box(0.17, 0.045, 0.07), basic('#7b1435', { mult: 0.8 }), [-0.2, -0.08, 0.35], { rz: 0.45 }); M(head, GEO.box(0.17, 0.045, 0.07), basic('#7b1435', { mult: 0.8 }), [0.2, -0.08, 0.35], { rz: -0.45 });
  // golden beak
  M(head, GEO.cone(0.15, 0.46, 4), gold, [0, -0.03, 0.5], { rx: Math.PI / 2, sz: 0.75 });
  // monocle
  M(head, GEO.torus(0.14, 0.025, 5, 14), gold, [0.15, 0.09, 0.41]);
  M(head, GEO.atan ? GEO.torus(0.01, 0.01, 3, 3) : GEO.torus(0.01, 0.01, 3, 3), gold, [0.22, -0.1, 0.38], { rz: -0.3 });
  // tall top hat
  M(head, GEO.cyl(0.54, 0.56, 0.09, 9), coat, [0, 0.39, -0.02], { rz: -0.07 });
  M(head, GEO.cyl(0.36, 0.4, 0.72, 8), coat, [0.03, 0.78, -0.02], { rz: -0.07 });
  M(head, GEO.cyl(0.4, 0.41, 0.14, 8), paint('#b6203c', { rough: 0.38 }), [0.03, 0.5, -0.02], { rz: -0.07 });
  M(head, GEO.box(0.16, 0.2, 0.05), gold, [0.09, 0.51, 0.38], { rz: -0.07 });
  // feather plume
  M(head, GEO.cone(0.12, 0.72, 5), paint('#9f2a4a', { rough: 0.45 }), [0.42, 0.72, -0.1], { rz: -0.7, sz: 0.6 });
  mergeStatic(head);
  refs.parts = []; g.userData = refs; return g;
}

// ============================================================ ENEMIES
export function createEnemyModel(model) {
  if (hasBlender(model)) { const bm = createEnemyFromBlender(model); if (bm) return bm; }
  const g = new THREE.Group(); const refs = {};
  if (model === 'mothkin') {
    const body = G(g, [0, 1.45, 0]); refs.body = body;
    M(body, GEO.ico(0.42, 1), paint('#b697ee', { rough: 0.4 }), [0, 0, 0], { sy: 0.9, sz: 1.05 });
    M(body, GEO.ico(0.26, 1), paint('#8b6bd8', { rough: 0.4 }), [0, 0.36, 0.06], { sy: 0.9 });
    for (const s of [-1, 1]) {
      M(body, GEO.sph(0.1, 6, 4), paint('#fff3da', { rough: 0.2 }), [s * 0.14, 0.02, 0.37], { sy: 1.1, sz: 0.5 }); M(body, GEO.sph(0.05, 5, 4), paint('#221044', { rough: 0.1 }), [s * 0.14, 0.02, 0.42], { sz: 0.5 });
      M(body, GEO.cone(0.04, 0.42, 4), paint('#ffe08a', { rough: 0.3 }), [s * 0.13, 0.62, 0.06], { rz: -s * 0.35, rx: -0.2 });
      M(body, GEO.ico(0.05), basic('#ffd166', { mult: 1.2 }), [s * 0.26, 0.82, 0.02], { cast: false });
      M(body, GEO.cyl(0.035, 0.045, 0.3, 4), paint('#6c4e9e'), [s * 0.15, -0.42, 0.1], { rx: 0.3 });
      M(body, GEO.ico(0.06), paint('#5a408a'), [s * 0.15, -0.58, 0.18]);
    }
    // angular wings
    const wingGeo = new THREE.ConeGeometry(0.42, 1.15, 4); wingGeo.scale(1, 1, 0.12);
    refs.wingL = G(body, [-0.28, 0.16, -0.12], { rz: 1.2, ry: 0.3 }); M(refs.wingL, wingGeo, paint('#d9c1ff', { rough: 0.42, side: THREE.DoubleSide }), [-0.5, 0.28, 0]); M(refs.wingL, new THREE.ConeGeometry(0.28, 0.82, 4).scale(1, 1, 0.12), paint('#8a62d8', { side: THREE.DoubleSide }), [-0.36, -0.12, 0.03], { rz: 0.44 });
    refs.wingR = G(body, [0.28, 0.16, -0.12], { rz: -1.2, ry: -0.3 }); M(refs.wingR, wingGeo.clone(), paint('#d9c1ff', { rough: 0.42, side: THREE.DoubleSide }), [0.5, 0.28, 0]); M(refs.wingR, new THREE.ConeGeometry(0.28, 0.82, 4).scale(1, 1, 0.12), paint('#8a62d8', { side: THREE.DoubleSide }), [0.36, -0.12, 0.03], { rz: -0.44 });
    g.add(glowSprite('#b58cff', 2.2, 0.26, 1.0));
  } else if (model === 'thornling') {
    const body = G(g, [0, 0.62, 0]); refs.body = body;
    const ballGeo = jitter(GEO.ico(0.6, 1), 0.12, 12);
    M(body, ballGeo, paint('#6fa02e', { rough: 0.42 }), [0, 0, 0]);
    for (let i = 0; i < 12; i++) { const a = i * 2.4, el = (i % 3 - 1) * 0.75; const dir = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)); M(body, GEO.cone(0.09, 0.42, 4), paint(i % 3 === 0 ? '#c72746' : '#395a24', { rough: 0.4 }), [dir.x * 0.64, dir.y * 0.58, dir.z * 0.64], { rx: Math.atan2(Math.sqrt(dir.x * dir.x + dir.z * dir.z), dir.y), ry: -a + Math.PI / 2, cast: false }); }
    for (const s of [-1, 1]) { M(body, GEO.sph(0.11, 6, 4), basic('#ffe15a', { mult: 1.1 }), [s * 0.2, 0.14, 0.48], { sz: 0.4 }); M(body, GEO.sph(0.04, 5, 4), basic('#1a1020', { mult: 0.4 }), [s * 0.2, 0.14, 0.53], { sz: 0.5 }); M(body, GEO.cone(0.04, 0.28, 4), paint('#b8ff38'), [s * 0.16, 0.52, 0.36], { rz: s * 0.4, rx: -0.3 }); }
    // petal mouth
    const mouth = G(body, [0, -0.14, 0.5]); refs.mouth = mouth;
    M(mouth, GEO.sph(0.18, 6, 4), basic('#3a0c1c', { mult: 0.5 }), [0, 0, 0], { sz: 0.45 });
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.3; M(mouth, GEO.cone(0.08, 0.2, 4), paint('#d22e4d', { rough: 0.3 }), [Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0.06], { rz: -a + Math.PI / 2, rx: 0.5 }); }
    refs.legL = G(body, [-0.28, -0.52, 0]); M(refs.legL, GEO.box(0.2, 0.24, 0.34), paint('#3f5c27'), [0, 0, 0.04]);
    refs.legR = G(body, [0.28, -0.52, 0]); M(refs.legR, GEO.box(0.2, 0.24, 0.34), paint('#3f5c27'), [0, 0, 0.04]);
  } else if (model === 'potboggart') {
    const body = G(g, [0, 0.86, 0]); refs.body = body;
    const copper = paint('#b8653a', { style: 'metal', metal: 0.45, rough: 0.28 }); const dark = paint('#4d2b27', { rough: 0.4 });
    M(body, GEO.cyl(0.62, 0.5, 0.74, 8), copper, [0, 0, 0]); M(body, GEO.torus(0.6, 0.07, 6, 14), paint('#d99052', { style: 'metal', metal: 0.5, rough: 0.24 }), [0, 0.38, 0], { rx: Math.PI / 2 });
    M(body, GEO.cyl(0.5, 0.5, 0.07, 8), basic('#63221f', { mult: 0.8 }), [0, 0.4, 0], { cast: false });
    M(body, GEO.ico(0.36), basic('#ffb23a', { mult: 1.1 }), [0, 0.38, 0], { sy: 0.3, cast: false });
    // flames
    const flame = G(body, [0, 0.72, 0]); refs.flame = flame;
    M(flame, GEO.cone(0.28, 0.72, 5), basic('#ff8c2e', { mult: 1.15 }), [0, 0, 0]); M(flame, GEO.cone(0.17, 0.48, 5), basic('#ffe16a', { mult: 1.2 }), [0.05, 0.04, 0.08]); M(flame, GEO.cone(0.12, 0.38, 4), basic('#ff5d3a', { mult: 1.15 }), [-0.2, -0.08, 0], { rz: 0.4 });
    // angry face
    for (const s of [-1, 1]) { M(body, GEO.sph(0.12, 6, 4), paint('#fff2dc', { rough: 0.2 }), [s * 0.2, 0.16, 0.51], { sy: 0.8, sz: 0.4 }); M(body, GEO.sph(0.05, 5, 4), paint('#201024'), [s * 0.2, 0.15, 0.56], { sz: 0.5 }); M(body, GEO.box(0.19, 0.05, 0.05), dark, [s * 0.2, 0.29, 0.48], { rz: s * 0.42 }); }
    M(body, GEO.box(0.22, 0.045, 0.06), basic('#200c18', { mult: 0.5 }), [0, -0.14, 0.54], { rx: 0.1 });
    // handles & feet
    for (const s of [-1, 1]) { M(body, GEO.torus(0.17, 0.045, 5, 10, Math.PI), dark, [s * 0.65, 0.06, 0], { rz: s * 1.57 }); M(body, GEO.box(0.28, 0.22, 0.42), dark, [s * 0.3, -0.48, 0.08]); M(body, GEO.cyl(0.04, 0.05, 0.4, 5), copper, [s * 0.68, 0.1, 0.1], { rz: s * 1.0 }); }
    g.add(glowSprite('#ff9b3a', 2.4, 0.3, 1.0));
  } else if (model === 'spoonimp') {
    const body = G(g, [0, 0.8, 0]); refs.body = body;
    const skin = paint('#cf5540', { rough: 0.38 }); const cream = paint('#f0e7d0', { rough: 0.45 });
    M(body, GEO.cyl(0.26, 0.36, 0.6, 6), cream, [0, -0.1, 0]); M(body, GEO.cyl(0.3, 0.32, 0.13, 6), paint('#9b2f48'), [0, -0.36, 0]);
    for (const s of [-1, 1]) { M(body, GEO.box(0.2, 0.2, 0.38), paint('#40243a'), [s * 0.2, -0.66, 0.06]); M(body, GEO.cyl(0.06, 0.08, 0.32, 5), skin, [s * 0.45, 0.0, 0.04], { rz: -s * 0.7 }); }
    const head = G(body, [0, 0.48, 0.04]); refs.head = head;
    M(head, GEO.ico(0.34, 1), skin, [0, 0, 0], { sy: 0.95 });
    for (const s of [-1, 1]) { M(head, GEO.cone(0.1, 0.34, 4), skin, [s * 0.28, 0.1, 0], { rz: -s * 1.1 }); M(head, GEO.sph(0.09, 6, 4), basic('#fff0d0', { mult: 0.95 }), [s * 0.13, 0.08, 0.28], { sz: 0.4 }); M(head, GEO.sph(0.045, 5, 4), paint('#1a1028'), [s * 0.13, 0.08, 0.33], { sz: 0.5 }); M(head, GEO.box(0.15, 0.045, 0.05), paint('#6e222a'), [s * 0.13, 0.22, 0.27], { rz: s * 0.38 }); }
    M(head, GEO.cone(0.08, 0.22, 4), paint('#e68070'), [0, -0.02, 0.35], { rx: Math.PI / 2 });
    M(head, GEO.box(0.26, 0.11, 0.06), basic('#2c0d1b', { mult: 0.5 }), [0, -0.18, 0.29]); for (let i = 0; i < 4; i++) M(head, GEO.box(0.045, 0.07, 0.04), basic('#fff3d8', { mult: 0.9 }), [-0.09 + i * 0.06, -0.175, 0.325], { cast: false });
    // tall chef's hat
    M(head, GEO.cyl(0.24, 0.27, 0.22, 7), cream, [0, 0.42, 0]); M(head, GEO.ico(0.28, 1), cream, [0, 0.62, 0], { sy: 0.6 }); M(head, GEO.ico(0.14, 0), cream, [-0.2, 0.59, 0.05]); M(head, GEO.ico(0.14, 0), cream, [0.2, 0.59, -0.04]);
    // giant spoon
    const spoonArm = G(body, [0.46, 0.12, 0.14], { rx: -0.45, rz: -0.36 }); refs.spoonArm = spoonArm;
    M(spoonArm, GEO.cyl(0.045, 0.055, 1.5, 5), paint('#8a572e', { style: 'wood' }), [0, 0.44, 0]); M(spoonArm, GEO.sph(0.26, 7, 5), paint('#a66c3a', { style: 'wood', rough: 0.3 }), [0, 1.28, 0], { sy: 0.42, sz: 0.8 });
  } else if (model === 'rattlebones') {
    const body = G(g, [0, 1.35, 0]); refs.body = body;
    const bone = paint('#efe4c8', { rough: 0.4 }); const coat = paint('#2b2a70', { rough: 0.4 }); const wood = paint('#a65b2e', { style: 'wood', rough: 0.25 });
    M(body, GEO.cyl(0.25, 0.36, 0.58, 6), coat, [0, 0.1, 0]); M(body, GEO.cone(0.34, 0.42, 6), coat, [0, -0.34, 0], { rx: Math.PI });
    for (let i = 0; i < 3; i++) M(body, GEO.box(0.28, 0.035, 0.04), bone, [0, 0.24 - i * 0.13, 0.29]);
    M(body, GEO.cyl(0.045, 0.05, 1.4, 5), bone, [0, 0.2, -0.12]);
    // hover in the air: ragged skirts instead of legs
    for (let i = 0; i < 4; i++) { const a = i * 1.7; M(body, GEO.cone(0.13, 0.52, 4), coat, [Math.cos(a) * 0.22, -0.62, Math.sin(a) * 0.22], { rx: Math.PI + Math.sin(a) * 0.2 }); M(body, GEO.ico(0.06), bone, [Math.cos(a) * 0.22, -0.9, Math.sin(a) * 0.22]); }
    const head = G(body, [0, 0.56, 0.02]); refs.head = head;
    M(head, GEO.ico(0.25, 1), bone, [0, 0, 0], { sy: 1.05 }); M(head, GEO.box(0.28, 0.14, 0.2), bone, [0, -0.18, 0.08]);
    for (const s of [-1, 1]) { M(head, GEO.sph(0.075, 6, 4), basic('#171026', { mult: 0.4 }), [s * 0.11, 0.05, 0.2], { sz: 0.4 }); M(head, GEO.sph(0.028, 5, 4), basic('#b8ff38', { mult: 1.3 }), [s * 0.11, 0.05, 0.235], { sz: 0.5 }); }
    M(head, GEO.box(0.22, 0.025, 0.03), basic('#2b1626', { mult: 0.5 }), [0, -0.16, 0.19], { cast: false }); for (let i = 0; i < 4; i++) M(head, GEO.box(0.024, 0.08, 0.03), bone, [-0.075 + i * 0.05, -0.14, 0.188]);
    // cello
    const cello = G(body, [0.28, -0.02, 0.32], { rz: -0.24, ry: 0.26 });
    M(cello, GEO.ico(0.24, 1), wood, [0, -0.18, 0], { sx: 0.9, sy: 1.15, sz: 0.3 }); M(cello, GEO.ico(0.17, 1), wood, [0, 0.14, 0], { sx: 0.9, sy: 1.0, sz: 0.3 }); M(cello, GEO.box(0.06, 0.72, 0.05), paint('#4b2c20'), [0, 0.58, 0]); M(cello, GEO.cyl(0.03, 0.03, 1.8, 5), bone, [0.08, 0.05, -0.06], { rz: 0.12 });
    // bow arm
    const bowArm = G(body, [-0.32, 0.24, 0.1], { rx: -0.8, rz: -0.5 }); refs.bowArm = bowArm;
    M(bowArm, GEO.cyl(0.045, 0.055, 0.44, 5), bone, [0, -0.2, 0.06]); M(bowArm, GEO.cyl(0.02, 0.02, 1.25, 4), bone, [0.35, -0.45, 0.2], { rz: 1.1 });
  } else if (model === 'marrowmutt') {
    const body = G(g, [0, 0.95, 0]); refs.body = body;
    const bone = paint('#e9ddc0', { rough: 0.42 }); const boneD = paint('#b7a785', { rough: 0.5 });
    M(body, GEO.cyl(0.26, 0.3, 0.86, 6), boneD, [0, 0.1, 0], { rx: Math.PI / 2, sz: 0.8 });
    for (let i = 0; i < 4; i++) M(body, GEO.torus(0.34, 0.035, 4, 10, Math.PI), bone, [0, 0.12, -0.32 + i * 0.22], { rz: Math.PI, sx: 0.8, sz: 0.7 });
    M(body, GEO.cyl(0.05, 0.06, 1.0, 5), bone, [0, 0.2, -0.1], { rx: Math.PI / 2 });
    // head
    const head = G(body, [0, 0.25, 0.62]); refs.head = head;
    M(head, GEO.ico(0.28, 1), bone, [0, 0.05, 0], { sy: 0.9 }); M(head, GEO.box(0.24, 0.2, 0.36), bone, [0, -0.02, 0.26]); M(head, GEO.box(0.26, 0.07, 0.3), bone, [0, -0.13, 0.22]);
    M(head, GEO.box(0.18, 0.04, 0.24), basic('#2a1225', { mult: 0.5 }), [0, -0.09, 0.27], { cast: false });
    for (const s of [-1, 1]) { M(head, GEO.box(0.08, 0.07, 0.13), bone, [-0.24, -0.05, 0.22]); M(head, GEO.cone(0.09, 0.34, 4), paint('#4b3d6b'), [s * 0.2, 0.3, -0.06], { rz: -s * 0.4 }); M(head, GEO.sph(0.07, 6, 4), basic('#151026', { mult: 0.4 }), [s * 0.16, 0.1, 0.22], { sz: 0.4 }); M(head, GEO.sph(0.03, 5, 4), basic('#b8ff38', { mult: 1.3 }), [s * 0.16, 0.1, 0.255], { sz: 0.5 }); }
    M(head, GEO.ico(0.06), paint('#2a1225'), [0, 0.01, 0.45]);
    const tail = G(body, [0, 0.2, -0.58], { rx: -0.7 }); refs.tail = tail; M(tail, GEO.cyl(0.04, 0.06, 0.56, 5), bone, [0, 0.3, 0]); M(tail, GEO.ico(0.09, 0), bone, [0.08, 0.58, 0], { sy: 0.7 });
    // legs
    const legF = G(body, [0.29, -0.2, 0.34]); refs.legF = legF; M(legF, GEO.cyl(0.055, 0.06, 0.82, 5), bone, [0, -0.38, 0]); M(legF, GEO.ico(0.11), boneD, [0, -0.1, 0]); M(legF, GEO.box(0.18, 0.14, 0.28), bone, [0, -0.8, 0.06]);
    const legF2 = G(body, [-0.29, -0.2, 0.34]); refs.legF2 = legF2; M(legF2, GEO.cyl(0.055, 0.06, 0.82, 5), bone, [0, -0.38, 0]); M(legF2, GEO.ico(0.11), boneD, [0, -0.1, 0]); M(legF2, GEO.box(0.18, 0.14, 0.28), bone, [0, -0.8, 0.06]);
    const legB = G(body, [0.29, -0.2, -0.3]); refs.legB = legB; M(legB, GEO.cyl(0.055, 0.06, 0.82, 5), bone, [0, -0.38, 0]); M(legB, GEO.ico(0.11), boneD, [0, -0.1, 0]); M(legB, GEO.box(0.18, 0.14, 0.28), bone, [0, -0.8, 0.06]);
    const legB2 = G(body, [-0.29, -0.2, -0.3]); refs.legB2 = legB2; M(legB2, GEO.cyl(0.055, 0.06, 0.82, 5), bone, [0, -0.38, 0]); M(legB2, GEO.ico(0.11), boneD, [0, -0.1, 0]); M(legB2, GEO.box(0.18, 0.14, 0.28), bone, [0, -0.8, 0.06]);
  } else if (model === 'skullflower') {
    const body = G(g, [0, 0, 0]); refs.body = body;
    const leaf = paint('#4c8e44', { rough: 0.4 }); const dark = paint('#1e3a2c', { rough: 0.45 });
    M(body, GEO.cyl(0.15, 0.24, 1.7, 6), leaf, [0, 0.85, 0], { rz: 0.06 });
    M(body, GEO.cone(0.22, 0.9, 5), leaf, [-0.44, 0.46, 0.04], { rz: 0.9, rx: 0.3 }); M(body, GEO.cone(0.22, 0.9, 5), leaf, [0.44, 0.46, 0.04], { rz: -0.9, rx: 0.3 });
    // little root feet
    for (let i = 0; i < 3; i++) { const a = i * 2.1; M(body, GEO.cone(0.1, 0.55, 4), dark, [Math.cos(a) * 0.24, 0.06, Math.sin(a) * 0.24], { rx: Math.sin(a) * 1.2, rz: -Math.cos(a) * 1.2 }); }
    // head (jaw flower)
    const head = G(body, [0, 1.78, 0.08], { rx: 0.16 }); refs.head = head;
    M(head, GEO.ico(0.5, 1), dark, [0, 0, 0], { sz: 0.6 });
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.3; M(head, GEO.cone(0.24, 0.82, 5), paint(i % 2 ? '#cf2640' : '#9f1b48', { rough: 0.34 }), [Math.cos(a) * 0.5, Math.sin(a) * 0.44, -0.12], { rz: -a + Math.PI / 2, rx: 0.3 + Math.cos(a) * 0.1, rz: -a + Math.PI / 2 }); }
    // jaw & teeth
    M(head, GEO.box(0.5, 0.16, 0.26), paint('#6d1a3e', { rough: 0.38 }), [0, -0.26, 0.2]);
    for (let i = 0; i < 6; i++) { M(head, GEO.cone(0.055, 0.2, 4), paint('#fff0d2', { rough: 0.25 }), [-0.2 + i * 0.08, 0.04, 0.31], { rx: Math.PI }); M(head, GEO.cone(0.05, 0.17, 4), paint('#fff0d2', { rough: 0.25 }), [-0.19 + i * 0.075, -0.2, 0.31]); }
    for (const s of [-1, 1]) { M(head, GEO.sph(0.095, 6, 4), basic('#ffe15a', { mult: 1.1 }), [s * 0.22, 0.25, 0.25], { sz: 0.45 }); M(head, GEO.sph(0.04, 5, 4), basic('#1a1020', { mult: 0.4 }), [s * 0.22, 0.25, 0.3], { sz: 0.5 }); M(head, GEO.leaf ? GEO.box(0.02, 0.02, 0.02) : GEO.cone(0.02, 0.02, 3), leaf, [0, 0, 0], { cast: false }); }
  } else if (model === 'maskrow') {
    const body = G(g, [0, 1.45, 0]); refs.body = body;
    const feather = paint('#3c2c82', { rough: 0.42 }); const feather2 = paint('#6b3fb3', { rough: 0.4 }); const white = paint('#f1e8d4', { rough: 0.36 }); const gold = paint(P.gold, { style: 'metal', metal: 0.45, rough: 0.25 });
    M(body, GEO.ico(0.42, 1), feather, [0, -0.06, 0], { sx: 0.94, sy: 1.15, sz: 0.9 });
    for (let i = 0; i < 5; i++) M(body, GEO.cone(0.12, 0.5, 4), i % 2 ? feather2 : feather, [-0.16 + i * 0.08, -0.48, -0.14], { rx: Math.PI - 0.3, rz: (i - 2) * 0.16 });
    for (const s of [-1, 1]) { M(body, GEO.box(0.16, 0.22, 0.38), paint('#2e1c38'), [s * 0.2, -0.56, 0.06]); M(body, GEO.cone(0.06, 0.26, 4), gold, [s * 0.2, -0.68, 0.24], { rx: 1.1 }); }
    // wings
    const wl = G(body, [-0.3, 0.08, -0.08], { rz: 0.9, ry: 0.25 }); refs.wingL = wl; M(wl, new THREE.ConeGeometry(0.34, 1.0, 4).scale(1, 1, 0.12), feather2, [-0.4, 0.2, 0]); M(wl, new THREE.ConeGeometry(0.24, 0.7, 4).scale(1, 1, 0.12), feather, [-0.38, -0.24, 0.03], { rz: 0.3 });
    const wr = G(body, [0.3, 0.08, -0.08], { rz: -0.9, ry: -0.25 }); refs.wingR = wr; M(wr, new THREE.ConeGeometry(0.34, 1.0, 4).scale(1, 1, 0.12), feather2, [0.4, 0.2, 0]); M(wr, new THREE.ConeGeometry(0.24, 0.7, 4).scale(1, 1, 0.12), feather, [0.38, -0.24, 0.03], { rz: -0.3 });
    // head with white theatre mask
    const head = G(body, [0, 0.42, 0.08]); refs.head = head;
    M(head, GEO.ico(0.32, 1), feather, [0, 0, -0.04]);
    M(head, GEO.cyl(0.31, 0.28, 0.16, 9), white, [0, 0.02, 0.22], { rx: Math.PI / 2, sz: 0.2 });
    for (const s of [-1, 1]) { M(head, GEO.sph(0.085, 6, 4), basic('#120c22', { mult: 0.4 }), [s * 0.115, 0.08, 0.295], { sy: 0.8, sz: 0.3 }); M(head, GEO.sph(0.03, 5, 4), basic('#ffd166', { mult: 1.25 }), [s * 0.115, 0.08, 0.32], { sz: 0.4 }); M(head, GEO.torus(0.09, 0.02, 4, 8, Math.PI), paint('#201030'), [s * 0.11, 0.2, 0.28], { rz: s * 0.32 }); }
    M(head, GEO.torus(0.1, 0.025, 4, 8, Math.PI), basic('#8a1438', { mult: 0.8 }), [0, -0.15, 0.29], { rx: -0.1 });
    // beak
    M(head, GEO.cone(0.13, 0.42, 4), gold, [0, -0.06, 0.46], { rx: Math.PI / 2, sz: 0.8 });
    M(head, GEO.cone(0.08, 0.3, 4), gold, [0, -0.16, 0.4], { rx: Math.PI / 2 - 0.3, sz: 0.7 });
    // tiny cap
    M(head, GEO.cyl(0.26, 0.3, 0.05, 7), paint('#1a1038'), [0.04, 0.34, -0.03], { rz: -0.15 }); M(head, GEO.cyl(0.17, 0.2, 0.26, 7), paint('#201347'), [0.05, 0.48, -0.03], { rz: -0.15 });
  } else if (model === 'lanternwisp') {
    const body = G(g, [0, 1.42, 0]); refs.body = body;
    const paper = paint('#e8b25c', { rough: 0.38, emissive: '#ff9d2e', emissiveIntensity: 0.35 }); const dark = paint('#5b2430', { rough: 0.4 }); const gold = paint(P.gold, { style: 'metal', metal: 0.45, rough: 0.25 });
    M(body, GEO.cyl(0.36, 0.42, 0.72, 7), paper, [0, 0, 0]); M(body, GEO.cyl(0.3, 0.38, 0.1, 7), dark, [0, 0.4, 0]); M(body, GEO.cyl(0.38, 0.3, 0.1, 7), dark, [0, -0.4, 0]);
    for (let i = 0; i < 3; i++) { M(body, GEO.torus(0.4 - i * 0.02, 0.025, 4, 12), dark, [0, 0.25 - i * 0.25, 0], { rx: Math.PI / 2, sx: 0.95, sz: 0.95 }); }
    M(body, GEO.torus(0.2, 0.03, 4, 10, Math.PI), gold, [0, 0.4, 0], { rz: Math.PI });
    // face
    for (const s of [-1, 1]) { M(body, GEO.sph(0.095, 6, 4), basic('#2b0d1a', { mult: 0.45 }), [s * 0.15, 0.04, 0.38], { sy: 1.2, sz: 0.3 }); M(body, GEO.sph(0.03, 5, 4), basic('#fff0b0', { mult: 1.2 }), [s * 0.15 + 0.015, 0.065, 0.405], { sz: 0.4 }); }
    M(body, GEO.torus(0.1, 0.025, 4, 8, Math.PI), basic('#3a0f1b', { mult: 0.5 }), [0, -0.2, 0.39], { rx: 0.1 });
    // flame tuft & tassels
    const flame = G(body, [0, 0.48, 0]); refs.flame = flame; M(flame, GEO.cone(0.18, 0.5, 5), basic('#ff9e32', { mult: 1.15 }), [0, 0.16, 0]); M(flame, GEO.cone(0.1, 0.34, 5), basic('#ffe37a', { mult: 1.2 }), [0.03, 0.14, 0.04]);
    for (const s of [-1, 1]) { M(body, GEO.cyl(0.025, 0.03, 0.42, 4), paint('#b3213a'), [s * 0.18, -0.62, 0]); M(body, GEO.ico(0.055), gold, [s * 0.18, -0.86, 0]); M(body, GEO.cyl(0.02, 0.02, 0.3, 4), gold, [s * 0.42, 0.02, 0], { rz: s * 0.3 }); }
    const gl = glowSprite('#ffb13a', 2.7, 0.42, 1.1); body.add(gl);
  }
  if (refs.body) mergeStatic(refs.body, { directOnly: true });
  if (refs.head) mergeStatic(refs.head);
  for (const k of ['wingL', 'wingR', 'flame', 'mouth', 'legL', 'legR', 'legF', 'legF2', 'legB', 'legB2', 'tail', 'bowArm', 'spoonArm']) {
    const grp = refs[k]; if (grp && grp.isObject3D) mergeStatic(grp);
  }
  g.userData.refs = refs;
  return g;
}
