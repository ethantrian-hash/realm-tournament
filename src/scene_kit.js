// Realm Tournament — shared scene-building helpers for the five realms.
import * as THREE from 'three';
import { P, paint, basic, M, G, GEO, createIsland, glowSprite, starSprite, signBoard, mergeStatic } from './art.js';
import { createPool, createStall, createCrate, createBarrel, createBrambleKnot, createRock, createCrystalCluster, createLantern, createMoonflower, createTree } from './props.js';
import { QUESTS } from './content.js';

export function addIsle(g, x, z, r, pal, ground = 'meadow', opts = {}) {
  const isle = createIsland(r + 0.22, pal, ground, { crystals: opts.crystals || [pal.crystal || '#b8ff38', '#ffd166'], seg: opts.seg || 26, topSeg: opts.topSeg || 56, repeat: opts.repeat || 4 });
  isle.position.set(x, (opts.y || 0) - 0.06 + (opts.visY || 0), z); if (opts.ry) isle.rotation.y = opts.ry; g.root.add(isle);
  const zone = g.addZone(x, z, r + 0.1, { y: opts.y || 0, tag: opts.tag });
  return { isle, zone };
}

export function bridge(g, cx, cz, w, d, color = '#5b3a2a', ropes = true) {
  const wood = paint(color, { style: 'wood', rough: 0.4 }); const beam = paint('#3a211c', { style: 'wood' });
  const along = d >= w, len = along ? d : w, width = along ? w : d, n = Math.max(3, Math.round(len / 0.62));
  const grp = new THREE.Group(); g.root.add(grp);
  for (let i = 0; i < n; i++) {
    const off = -len / 2 + (i + 0.5) * (len / n);
    const px = along ? cx + Math.sin(i * 2.1) * 0.05 : cx + off, pz = along ? cz + off : cz + Math.sin(i * 1.7) * 0.05;
    M(grp, GEO.box(along ? width : len / n - 0.05, 0.13, along ? len / n - 0.05 : width), wood, [px, 0.02, pz], { ry: (i % 3 - 1) * 0.025, rz: (i % 2 ? 1 : -1) * 0.006 });
  }
  if (ropes && along) {
    for (const sx of [-1, 1]) {
      M(grp, GEO.box(0.09, 0.1, len), beam, [cx + sx * (width / 2 - 0.06), 0.09, cz]);
      for (let i = 0; i <= 4; i++) { M(grp, GEO.cyl(0.055, 0.075, 1.12, 5), beam, [cx + sx * (width / 2 + 0.03), 0.5, cz - len / 2 + i * len / 4]); if (i < 4) M(grp, GEO.box(0.05, 0.05, len / 4), beam, [cx + sx * (width / 2 + 0.03), 0.92, cz - len / 2 + (i + 0.5) * len / 4], { rx: 0.06 * sx }); }
    }
  } else if (ropes) {
    for (const sz of [-1, 1]) M(grp, GEO.box(len, 0.1, 0.09), beam, [cx, 0.09, cz + sz * (width / 2 - 0.06)]);
  }
  mergeStatic(grp);
  return g.addRectZone(cx, cz, w, d);
}

export function tree(g, kind, x, z, scale = 1, ry = 0, opts = {}) {
  const t = createTree(kind, Object.assign({ scale }, opts)); t.position.set(x, opts.y || 0, z); t.rotation.y = ry; g.root.add(t);
  if (opts.blocker !== false && kind !== 'mushroom') g.addBlockerCircle(x, z, 0.58 * scale);
  return t;
}
export function rock(g, x, z, s = 1, col = '#3b3476', seed = 2, y = 0) { const r = createRock(s, col, seed); r.position.set(x, y, z); r.rotation.y = seed * 1.3; g.root.add(r); return r; }
export function crystals(g, color, x, z, s = 1, y = 0) { const c = createCrystalCluster(color, s); c.position.set(x, y, z); g.root.add(c); return c; }
export function flower(g, x, z, color = '#f0c8ff', color2 = '#ffe9a8', lit = true, h = 1.1) { const f = createMoonflower({ lit, color, color2, h }); f.position.set(x, 0, z); g.root.add(f); return f; }
export function lamp(g, color, x, z, yaw = 0, lit = true) { const l = createLantern(color, { lit }); l.position.set(x, 0, z); l.rotation.y = yaw; g.root.add(l); return l; }
export function starsAt(g, pts, y = 1.25) { g.addCollectibles(pts.map(([x, z, yy]) => ({ type: 'star', x, z, y: yy ?? y }))); }
export function fenceLine(g, x, z, len, ry = 0, color = '#4b2d2a') {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.root.add(grp);
  const wood = paint(color, { style: 'wood', rough: 0.4 }); const n = Math.max(2, Math.round(len / 0.8));
  for (let i = 0; i < n; i++) { const px = -len / 2 + (i / (n - 1)) * len; M(grp, GEO.box(0.13, 1.08, 0.13), wood, [px, 0.54, 0], { rz: (i % 2 ? 1 : -1) * 0.05 }); }
  M(grp, GEO.box(len + 0.2, 0.1, 0.09), wood, [0, 0.78, 0]); M(grp, GEO.box(len + 0.2, 0.1, 0.09), wood, [0, 0.38, 0]); mergeStatic(grp); return grp;
}
export function crate(g, x, z, s = 0.7, y = 0, ry = 0) { const c = createCrate(s); c.position.set(x, y, z); c.rotation.y = ry; g.root.add(c); return c; }
export function barrel(g, x, z, s = 0.8, y = 0) { const b = createBarrel(s); b.position.set(x, y, z); g.root.add(b); return b; }
export function banner(g, text, x, y, z, opts = {}) { return signBoard(g.root, text, [x, y, z], opts); }

// A cold stove burner that Starburst can light.
export function createBurner(color = '#ff8a3a') {
  const g = new THREE.Group(); const refs = {}; const iron = paint('#31304f', { style: 'armor', metal: 0.45, rough: 0.32 });
  M(g, GEO.cyl(0.68, 0.84, 0.56, 8), iron, [0, 0.28, 0]);
  M(g, GEO.torus(0.7, 0.09, 5, 16), paint('#c98a3a', { style: 'metal', metal: 0.5, rough: 0.26 }), [0, 0.56, 0], { rx: Math.PI / 2 });
  const coalMat = basic('#3a2a3e', { mult: 0.8, unique: true });
  M(g, GEO.ico(0.52, 1), coalMat, [0, 0.58, 0], { sy: 0.3 });
  const flame = glowSprite(color, 2.8, 0.72, 1.15); flame.position.set(0, 1.2, 0); g.add(flame);
  const light = new THREE.PointLight(color, 0, 9, 2); light.position.set(0, 1.4, 0); g.add(light);
  const flames = new THREE.Group(); flames.position.set(0, 0.62, 0); g.add(flames);
  for (let i = 0; i < 5; i++) { const a = i * 1.26; M(flames, GEO.cone(0.16, 0.5 + (i % 2) * 0.2, 5), basic(i % 2 ? '#ffb238' : '#ff7a2e', { mult: 1.35 }), [Math.cos(a) * 0.24, 0.25, Math.sin(a) * 0.24], { cast: false }); }
  refs.flames = flames; refs.flame = flame; refs.light = light; refs.coalMat = coalMat; refs.lit = false; flames.visible = false; flame.visible = false;
  g.userData = refs;
  g.userData.setLit = (lit) => { refs.lit = !!lit; refs.flames.visible = !!lit; refs.flame.visible = !!lit; refs.light.intensity = lit ? 12 : 0; refs.coalMat.color.set(lit ? new THREE.Color(color).multiplyScalar(1.3) : new THREE.Color('#3a2a3e').multiplyScalar(0.8)); };
  return g;
}

// ============================================================ THE FIVE FOLK (side quest givers)
export function createFolkModel(kind) {
  const g = new THREE.Group(); const refs = {};
  if (kind === 'mottle') {
    const fuzz = paint('#c9b6ff', { rough: 0.5 }); const body = G(g); refs.body = body;
    M(body, GEO.cyl(0.34, 0.54, 1.05, 7), fuzz, [0, 0.62, 0]);
    M(body, GEO.ico(0.36, 1), fuzz, [0, 1.44, 0.04], { sy: 0.95 });
    M(body, GEO.sph(0.44, 7, 5), paint('#efe4ff', { rough: 0.6 }), [0, 1.08, 0], { sy: 0.42 });
    for (const s of [-1, 1]) {
      M(body, GEO.sph(0.12, 6, 4), paint('#fff6e6', { rough: 0.2 }), [s * 0.15, 1.5, 0.32], { sz: 0.5, sy: 1.15 }); M(body, GEO.sph(0.062, 5, 4), paint('#2a1a4e'), [s * 0.15, 1.49, 0.385], { sz: 0.5 });
      M(body, GEO.cone(0.05, 0.52, 4), fuzz, [s * 0.2, 1.96, 0.02], { rz: -s * 0.35 }); M(body, GEO.ico(0.07), basic('#ffe08a', { mult: 1.2 }), [s * 0.3, 2.18, 0.02], { cast: false });
      const w = G(body, [s * 0.3, 1.12, -0.2], { rz: s * 0.7 });
      M(w, new THREE.ConeGeometry(0.42, 1.1, 4).scale(1, 1, 0.15), paint('#8f72dc', { rough: 0.4, side: THREE.DoubleSide }), [s * 0.42, 0.3, 0]); M(w, new THREE.ConeGeometry(0.3, 0.8, 4).scale(1, 1, 0.15), paint('#b79cf3', { side: THREE.DoubleSide }), [s * 0.36, -0.2, 0.02]); refs[s < 0 ? 'wingL' : 'wingR'] = w;
    }
    g.scale.setScalar(0.82);
  } else if (kind === 'barmy') {
    const crock = paint('#b8763f', { rough: 0.34 }); const dough = paint('#f3e2bd', { rough: 0.5, style: 'mottled' }); const body = G(g);
    M(body, GEO.cyl(0.62, 0.5, 0.85, 9), crock, [0, 0.42, 0]); M(body, GEO.torus(0.62, 0.07, 5, 16), paint('#7c4426', { rough: 0.4 }), [0, 0.85, 0], { rx: Math.PI / 2 });
    const blob = G(body, [0, 0.95, 0]); refs.blob = blob;
    M(blob, GEO.sph(0.5, 8, 6), dough, [0, 0.18, 0], { sy: 0.85 }); M(blob, GEO.ico(0.2, 1), dough, [0.12, 0.6, 0]); M(blob, GEO.ico(0.13, 1), dough, [-0.26, 0.52, 0.04]);
    for (const s of [-1, 1]) { M(blob, GEO.sph(0.085, 6, 4), paint('#fff8ea', { rough: 0.2 }), [s * 0.16, 0.2, 0.4], { sz: 0.5 }); M(blob, GEO.sph(0.045, 5, 4), paint('#2a1a2e'), [s * 0.16, 0.19, 0.45], { sz: 0.5 }); }
    M(blob, GEO.torus(0.08, 0.028, 4, 8, Math.PI), paint('#5b2f22'), [0, 0.07, 0.44], { rz: Math.PI });
    M(body, GEO.box(0.3, 0.035, 0.035), paint('#d94a52'), [0, 0.62, 0.52]);
    mergeStatic(body, { directOnly: true });
    g.scale.setScalar(0.95);
  } else if (kind === 'tibby') {
    const paper = paint('#efe3c8', { rough: 0.6 }); const body = G(g); refs.body = body;
    M(body, GEO.box(0.72, 0.95, 0.06), paper, [0, 1.1, 0], { rz: 0.08 }); M(body, GEO.box(0.5, 0.16, 0.06), paper, [0.2, 1.72, 0], { rz: 0.5, sx: 0.8 });
    for (let i = 0; i < 4; i++) M(body, GEO.box(0.46, 0.025, 0.07), paint('#3a2a5a'), [-0.03, 1.38 - i * 0.14, 0.02], { rz: 0.08 });
    for (const s of [-1, 1]) {
      M(body, GEO.sph(0.075, 6, 4), paint('#fff8ea'), [s * 0.14, 1.27, 0.05], { sz: 0.4 }); M(body, GEO.sph(0.036, 5, 4), paint('#221044'), [s * 0.14, 1.26, 0.085], { sz: 0.5 });
      M(body, GEO.box(0.05, 0.32, 0.05), paint('#3a2a5a'), [s * 0.44, 1.0, 0], { rz: s * 0.8 });
    }
    M(body, GEO.torus(0.06, 0.022, 4, 8, Math.PI), paint('#5b2f22'), [0, 1.12, 0.06]);
    M(body, GEO.oct(0.1), basic('#ffd166', { mult: 1.2 }), [-0.18, 1.82, 0], { cast: false });
    g.scale.setScalar(0.92);
  } else if (kind === 'radish') {
    const root = paint('#f6dfe6', { rough: 0.4 }); const pink = paint('#e86a8f', { rough: 0.42 }); const leaf = paint('#5aa04f', { rough: 0.45 }); const body = G(g); refs.body = body;
    M(body, GEO.sph(0.46, 8, 6), root, [0, 0.75, 0], { sy: 1.15, sz: 0.95 }); M(body, GEO.ico(0.3, 1), root, [0, 0.42, 0], { sy: 1.25, sz: 0.8 }); M(body, GEO.cone(0.1, 0.34, 5), pink, [0, 0.18, 0], { rx: Math.PI });
    for (let i = 0; i < 4; i++) { const a = i * 1.5; M(body, GEO.cone(0.14, 0.62, 5), i % 2 ? leaf : paint('#4b8b46'), [Math.cos(a) * 0.18, 1.42, Math.sin(a) * 0.12], { rz: -Math.cos(a) * 0.55, rx: Math.sin(a) * 0.5 }); }
    for (const s of [-1, 1]) { M(body, GEO.sph(0.085, 6, 4), paint('#fffaf2'), [s * 0.16, 0.88, 0.4], { sz: 0.4, sy: 1.1 }); M(body, GEO.sph(0.045, 5, 4), paint('#3a1a34'), [s * 0.15, 0.86, 0.45], { sz: 0.5 }); M(body, GEO.ico(0.07), pink, [s * 0.28, 0.74, 0.34], { sz: 0.4 }); }
    M(body, GEO.box(0.12, 0.035, 0.05), paint('#8a3048'), [0, 0.68, 0.43]);
    for (const s of [-1, 1]) M(body, GEO.cyl(0.035, 0.04, 0.34, 5), root, [s * 0.44, 0.72, 0.08], { rz: s * 0.9 });
    g.scale.setScalar(0.98);
  } else {
    const robe = paint('#5b2a8e', { rough: 0.42 }); const mask = paint('#f3ead6', { rough: 0.3 }); const gold = paint('#ffd166', { style: 'metal', metal: 0.5, rough: 0.24 }); const body = G(g); refs.body = body;
    M(body, GEO.cyl(0.34, 0.72, 1.75, 7), robe, [0, 0.88, 0]);
    for (let i = 0; i < 3; i++) M(body, GEO.torus(0.52 - i * 0.1, 0.05, 5, 14), i % 2 ? paint('#8f4ccd') : gold, [0, 0.32 + i * 0.42, 0], { rx: Math.PI / 2 });
    M(body, GEO.cyl(0.36, 0.44, 0.2, 7), gold, [0, 1.78, 0]);
    M(body, GEO.ico(0.34, 1), paint('#2a1746', { rough: 0.5 }), [0, 2.14, 0.02], { sy: 1.05 });
    const m = G(body, [0, 2.14, 0.27]); refs.mask = m;
    M(m, GEO.sph(0.28, 8, 5), mask, [0, 0, 0], { sz: 0.42, sy: 1.12 });
    for (const s of [-1, 1]) { M(m, GEO.sph(0.07, 5, 4), paint('#1a1030'), [s * 0.11, 0.05, 0.11], { sz: 0.4, sy: 0.7 }); M(m, GEO.cone(0.06, 0.26, 4), gold, [s * 0.12, 0.2, 0.1], { rz: -s * 0.9 }); }
    M(m, GEO.torus(0.07, 0.022, 4, 8, Math.PI), paint('#b5243d'), [0, -0.1, 0.1]);
    M(body, GEO.cyl(0.62, 0.66, 0.08, 9), robe, [0, 2.46, 0], { rz: 0.06 }); M(body, GEO.cone(0.34, 0.62, 7), robe, [0.06, 2.78, 0], { rz: -0.1 }); M(body, GEO.cyl(0.35, 0.37, 0.1, 7), gold, [0.04, 2.54, 0], { rz: -0.08 });
    for (let i = 0; i < 3; i++) M(body, GEO.cone(0.07, 0.7, 4), i === 1 ? paint('#e6b52f') : paint('#c53c6c'), [0.42 + i * 0.08, 2.78, 0.04], { rz: -0.7 - i * 0.25 });
    for (const s of [-1, 1]) { const arm = G(body, [s * 0.5, 1.62, 0.04], { rz: s * 0.7 }); M(arm, GEO.cyl(0.1, 0.14, 0.62, 6), robe, [0, -0.3, 0]); M(arm, GEO.sph(0.11, 6, 4), paint('#f1e2ca'), [0, -0.64, 0.02]); refs[s < 0 ? 'armL' : 'armR'] = arm; }
    M(body, GEO.cyl(0.02, 0.02, 1.0, 4), paint('#3a211c'), [-0.62, 1.72, 0.2], { rz: 0.2 }); M(body, GEO.ico(0.16, 1), basic('#9ff2d2', { mult: 0.95 }), [-0.72, 2.26, 0.2], { sz: 0.4 });
    g.scale.setScalar(0.8);
  }
  if (refs.body) mergeStatic(refs.body, { directOnly: true });
  for (const k of ['blob', 'wingL', 'wingR', 'mask', 'armL', 'armR']) {
    const grp = refs[k]; if (grp && grp.isObject3D) mergeStatic(grp);
  }
  g.userData = refs; return g;
}

export function addQuestNpc(g, qid, opts = {}) {
  const q = QUESTS[qid]; const [x, z] = q.npcPos; const y = opts.y ?? (g.groundY(x, z, 5) ?? 0);
  const model = createFolkModel(qid); model.position.set(x, y, z); model.rotation.y = opts.ry ?? 0.3; g.root.add(model);
  g.addBlockerCircle(x, z, opts.br ?? 0.72);
  g.spawnQuestPickup(qid);
  g.addInteractable({ x, z, y, radius: 2.5, prompt: `Talk to ${q.npc}`, action: () => g.questTalk(qid) });
  g.addTicker((dt, t) => {
    const r = model.userData, a = g.actor;
    if (a && Math.hypot(a.x - x, a.z - z) < 5) model.rotation.y = g.lerpAngle(model.rotation.y, Math.atan2(a.x - x, a.z - z), 1 - Math.exp(-dt * 4));
    else model.rotation.y = g.lerpAngle(model.rotation.y, opts.ry ?? 0.3, 1 - Math.exp(-dt * 2));
    if (r.body) r.body.position.y = Math.sin(t * 2.2 + x) * 0.04;
    if (r.blob) r.blob.scale.set(1 + Math.sin(t * 2.6) * 0.05, 1 - Math.sin(t * 2.6) * 0.06, 1 + Math.sin(t * 2.6) * 0.05);
    if (r.wingL && r.wingR) { const f = Math.sin(t * 3.2) * 0.18; r.wingL.rotation.z = 0.7 + f; r.wingR.rotation.z = -0.7 - f; }
    if (r.mask) r.mask.rotation.z = Math.sin(t * 1.3) * 0.06;
  });
  return model;
}
