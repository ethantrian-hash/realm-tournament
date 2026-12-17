// Realm III — The Bone Orchestra: a hall of ribs, a great organ, and a fiddler who cannot stop.
import * as THREE from 'three';
import { paint, basic, M, G, GEO, glowSprite, starSprite, signBoard } from './art.js';
import { createFiddler } from './models.js';
import { addIsle, tree, rock, crystals, flower, lamp, starsAt, addQuestNpc, crate, barrel, banner } from './scene_kit.js';
import { createOrgan, createCandle } from './props.js';

const PAL3 = {
  sky1: '#0a0926', sky2: '#1d1a5c', sky3: '#463aa4', sky4: '#c8ff6a', seed: 31, fog: '#100d3a', fogDensity: 0.011,
  rock: '#231f56', rock2: '#3a3080', crystal: '#b8ff38',
  hemiSky: '#b0a8ff', hemiGround: '#191440', hemiI: 1.25, sun: '#f2ecff', sunI: 2.35, rimA: '#b8ff38', rimB: '#8f6bff'
};

export function buildRealm3(g) {
  const s = g.state;
  g.beginWorld('realm3', PAL3, { theme: 'realm3', camYaw: 0, camPitch: 0.84 });

  // ----- foyer, great hall, and the organ stage across a gap
  addIsle(g, 0, 17, 10.5, PAL3, 'bone', { crystals: ['#b8ff38', '#efe3ca'] });
  addIsle(g, 0, -1.5, 9.2, PAL3, 'bone', { visY: -0.05, crystals: ['#b8ff38', '#8f6bff'] });
  addIsle(g, 0, -20.5, 6.6, PAL3, 'bone', { visY: -0.1, seg: 20, topSeg: 36, repeat: 3, crystals: ['#efe3ca', '#b8ff38'] });
  banner(g, 'THE BONE ORCHESTRA', 0, 2.6, 24.4, { w: 3.4, h: 0.8, bg: '#1a1648' });

  // ----- A: foyer of ribs
  addQuestNpc(g, 'tibby', { ry: 0.3 });
  const boneCol = '#e9ddc4';
  for (const [x, z, h, ry] of [[-6.8, 12.6, 4.2, 0.2], [6.2, 22.0, 4.6, -0.3], [-5.2, 21.8, 3.8, 0.4], [7.0, 12.8, 4.0, 0.1]]) {
    const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; g.root.add(p);
    M(p, GEO.cyl(0.42, 0.55, h, 7), paint(boneCol, { style: 'stone', rough: 0.4 }), [0, h / 2, 0]);
    M(p, GEO.torus(0.5, 0.1, 5, 12), paint('#c9bda6', { style: 'stone' }), [0, h * 0.22, 0], { rx: Math.PI / 2 });
    M(p, GEO.torus(0.46, 0.09, 5, 12), paint('#c9bda6', { style: 'stone' }), [0, h * 0.62, 0], { rx: Math.PI / 2 });
    M(p, GEO.ico(0.5, 1), paint(boneCol, { style: 'stone' }), [0, h, 0], { sy: 0.6 });
    g.addBlockerCircle(x, z, 0.62);
  }
  for (const [x, z, ry] of [[-2.8, 14.6, 0.4], [2.6, 19.2, -0.5], [-3.4, 23.4, 0.2]]) {
    const arch = new THREE.Group(); arch.position.set(x, 0, z); arch.rotation.y = ry; g.root.add(arch);
    for (const s2 of [-1, 1]) M(arch, GEO.cyl(0.16, 0.22, 3.0, 6), paint(boneCol, { style: 'stone' }), [s2 * 1.1, 1.5, 0]);
    M(arch, GEO.torus(1.1, 0.16, 5, 14, Math.PI), paint(boneCol, { style: 'stone' }), [0, 3.0, 0]);
    for (let i = 0; i < 3; i++) M(arch, GEO.cyl(0.05, 0.05, 0.5, 4), paint('#c9bda6'), [-0.6 + i * 0.6, 3.35, 0], { rz: 0.2 - i * 0.2 });
  }
  for (const [x, z, c] of [[-8.6, 18.6, '#b8ff38'], [7.4, 16.2, '#efe3ca'], [-3.2, 9.4, '#8f6bff'], [8.2, 21.2, '#b8ff38'], [-6.0, 22.6, '#efe3ca']]) lamp(g, c, x, z, Math.atan2(-x, 17 - z));
  for (const [x, z, c] of [[-4.2, 12.2, '#f0c8ff'], [4.6, 23.2, '#ffe9a8'], [-8.0, 15.2, '#ffb7d1'], [2.2, 12.0, '#cfe0ff']]) flower(g, x, z, c, '#ffe9a8', true, 0.95);
  starsAt(g, [[-6.0, 22.6], [7.4, 16.2], [-3.2, 9.4], [8.2, 21.2], [-8.8, 18.6]]);
  g.addCollectibles([{ type: 'drawing', index: 2, x: 1.2, y: 1.35, z: 25.6 }]);
  g.addCheckpointZone(0, 20.0, 2.2);
  g.addReturnGate(-8.6, 22.0, 2.09, { color: '#b8ff38', label: 'The moon mirror', prompt: 'Step back through the moon mirror to the Crooked House' });
  g.spawnEnemy('rattlebones', 2.6, 20.4, { key: 'r3rattleA' });

  // ----- colour-and-symbol melody stones (red triangle, blue circle, gold star)
  const songSeq = ['tri', 'cir', 'star']; let songInput = [];
  const songDefs = [
    { id: 'tri', name: 'red triangle', sym: '▲', color: '#ff5d6f', x: -4.6, z: 16.6 },
    { id: 'cir', name: 'blue circle', sym: '●', color: '#6fb8ff', x: -3.4, z: 17.3 },
    { id: 'star', name: 'gold star', sym: '★', color: '#ffd166', x: -2.2, z: 16.6 }
  ];
  banner(g, 'SONG · RED TRIANGLE · BLUE CIRCLE · GOLD STAR', -3.4, 3.6, 16.0, { w: 3.1, h: 0.5, bg: '#1a1648' });
  const songStones = [];
  for (const d of songDefs) {
    const grp = new THREE.Group(); grp.position.set(d.x, 0, d.z); g.root.add(grp);
    M(grp, GEO.cyl(0.34, 0.44, 0.62, 7), paint('#c9bda6', { style: 'stone' }), [0, 0.31, 0]);
    if (d.id === 'tri') M(grp, GEO.cone(0.3, 0.62, 3), paint(d.color, { style: 'crystal', rough: 0.3 }), [0, 1.05, 0]);
    else if (d.id === 'cir') M(grp, GEO.torus(0.26, 0.09, 6, 16), paint(d.color, { style: 'crystal', rough: 0.3 }), [0, 1.05, 0]);
    else { const st = starSprite(d.color, 1.15, 0.95); st.position.set(0, 1.1, 0); grp.add(st); }
    const gl = glowSprite(d.color, 1.6, 0.35, 0.9); gl.position.set(0, 1.05, 0); grp.add(gl);
    songStones.push(grp);
    g.addInteractable({
      x: d.x, z: d.z, radius: 2.1,
      prompt: () => `Ring the ${d.name} stone (${d.sym})`,
      action: () => {
        if (s.flags.r3SongDone) { g.toast('The three stones hum together, softly.', '', 2600); return; }
        songInput.push(d.id); const n = songInput.length;
        g.audio.sfx('note' + Math.min(3, n - 1)); g.fxBurst(d.x, 1.1, d.z, d.color, 7, 0.5);
        const ok = songInput.every((v, i) => v === songSeq[i]);
        if (!ok) { songInput = []; g.audio.sfx('back'); g.toast('A wrong note. Start again: red triangle (▲), blue circle (●), gold star (★).', 'warn', 4200); return; }
        if (n < 3) { g.toast(`${d.sym} ${d.name}. ${3 - n} note${n === 2 ? '' : 's'} to go.`, 'good', 2800); return; }
        s.flags.r3SongDone = true; g.addTokens(3); g.saveGame(); g.audio.sfx('note3'); g.fxBurst(-3.4, 1.6, 16.8, '#ffd166', 18, 1.0);
        g.toast('The stones ring together. A hidden note folds open: three moon tokens.', 'gold', 4600);
      }
    });
  }

  // ----- the quiet crypt: sleeping ghouls wake to spells and rolls
  let cryptWoke = false, wakeCd = 0; const ghouls = [];
  for (const [x, z] of [[-7.6, 0.2], [7.4, -0.8]]) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); g.root.add(grp);
    M(grp, GEO.box(1.15, 0.42, 2.0), paint('#2c2858', { style: 'stone' }), [0, 0.21, 0]);
    M(grp, GEO.ico(0.3, 1), paint('#e9ddc4', { style: 'stone' }), [0, 0.56, 0.62], { sy: 0.9 });
    for (const sx of [-0.11, 0.11]) M(grp, GEO.box(0.09, 0.03, 0.03), basic('#1a1648'), [sx, 0.6, 0.9]);
    const gl = glowSprite('#b8ff38', 1.5, 0.22, 0.9); gl.position.set(0, 0.7, 0); grp.add(gl);
    g.addBlockerCircle(x, z, 0.85); ghouls.push({ grp, x, z });
  }
  const cryptRing = M(g.root, GEO.torus(0.95, 0.07, 5, 20), paint('#ffd166', { style: 'crystal', rough: 0.3 }), [0, 0.08, 1.2], { rx: Math.PI / 2, cast: false });
  cryptRing.renderOrder = 1;
  banner(g, 'THE QUIET CRYPT · DO NOT CAST OR ROLL', 0, 3.2, 4.0, { w: 3.4, h: 0.48, bg: '#1a1648' });

  // ----- B: the great hall
  const carpet = M(g.root, GEO.plane(3.2, 17.0), paint('#7c1f3d', { rough: 0.7 }), [0, 0.03, 2.0], { rx: -Math.PI / 2, cast: false });
  carpet.renderOrder = 1;
  for (const [x, z, ry] of [[-6.4, 3.8, 0.2], [6.2, 3.2, -0.2], [-5.8, -4.2, 0.1], [5.6, -4.6, -0.1]]) {
    const pew = new THREE.Group(); pew.position.set(x, 0, z); pew.rotation.y = ry; g.root.add(pew);
    M(pew, GEO.box(2.4, 0.16, 0.6), paint('#4a2b3a', { style: 'wood' }), [0, 0.55, 0]);
    M(pew, GEO.box(2.4, 0.7, 0.12), paint('#3a2030', { style: 'wood' }), [0, 0.9, -0.3]);
    for (const s2 of [-1, 1]) M(pew, GEO.box(0.14, 0.55, 0.5), paint('#3a2030', { style: 'wood' }), [s2 * 1.0, 0.28, 0]);
    g.addBlockerRect(x, z, 2.5, 0.8, { ry });
  }
  for (const [x, z, c] of [[-4.4, 5.8, '#b8ff38'], [4.2, 5.6, '#efe3ca'], [4.0, -7.0, '#8f6bff'], [-3.8, -7.8, '#b8ff38'], [1.6, 6.4, '#efe3ca']]) lamp(g, c, x, z, Math.atan2(-x, -1.5 - z));
  for (const [x, z, c] of [[-3.6, 6.8, '#f0c8ff'], [3.8, 6.4, '#ffe9a8'], [-2.8, -8.4, '#ffb7d1'], [3.2, -8.8, '#cfe0ff']]) flower(g, x, z, c, '#ffe9a8', true, 0.9);
  starsAt(g, [[-5.6, 5.0], [6.0, 5.0], [4.8, -6.2], [-4.6, -7.2], [0.4, 5.6]]);
  g.addCheckpointZone(0, 6.4, 2.0);
  g.addCheckpointZone(0, -6.8, 2.2);
  g.spawnEnemy('rattlebones', 5.4, -2.2, { key: 'r3rattleB' });
  g.spawnEnemy('marrowmutt', -3.8, -5.2, { key: 'r3mutt' });

  // choir loft (bramble ladder)
  const loft = new THREE.Group(); loft.position.set(-8.2, 0, -1.4); g.root.add(loft);
  const wood = paint('#4a2b3a', { style: 'wood' }); const woodD = paint('#2c1826', { style: 'wood' });
  M(loft, GEO.box(4.0, 0.24, 4.0), wood, [0, 2.73, 0]);
  M(loft, GEO.box(4.1, 0.1, 4.1), woodD, [0, 2.58, 0]);
  for (const [x, z] of [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]]) M(loft, GEO.cyl(0.09, 0.11, 2.6, 6), woodD, [x, 1.3, z]);
  for (let i = 0; i < 3; i++) M(loft, GEO.box(4.0, 0.08, 0.08), wood, [0, 3.4 + i * 0.22, -1.95]);
  for (let i = 0; i < 4; i++) M(loft, GEO.box(0.06, 0.9, 0.06), wood, [-1.95 + i * 1.3, 3.0, -1.95]);
  for (let i = 0; i < 3; i++) { const c = createCandle({ h: 0.34 }); c.position.set(-1.2 + i * 1.2, 2.85, 1.4); loft.add(c); }
  g.addRectZone(-8.2, -1.4, 4.2, 4.2, { y: 2.85 });
  g.addBrambleLadder({ id: 'loft', x: -8.0, z: 0.95, topX: -8.2, topZ: -1.3, topY: 2.85, label: 'Grow a bramble ladder to the choir loft', facing: 0.4 });
  g.addCollectibles([
    { type: 'star', x: -9.4, y: 4.1, z: -2.2 }, { type: 'star', x: -6.8, y: 4.1, z: -0.6 },
    { type: 'lot', x: -7.6, y: 3.35, z: -2.6 }
  ]);
  banner(g, 'CHOIR LOFT', -8.2, 4.4, 0.6, { w: 2.2, h: 0.55, bg: '#1a1648' });

  // ----- the gap and the moon-rune crossing
  for (let i = 0; i < 5; i++) { const st = M(g.root, GEO.cyl(0.55, 0.7, 0.22, 7), paint('#c9bda6', { style: 'stone' }), [Math.sin(i * 1.7) * 1.4, -0.4 - i * 0.3, -11.4 - i * 0.55], { cast: false }); st.rotation.y = i; }
  g.addRunePair('organGap', 0, -9.9, 0, -15.2, { color: '#8fb7ff', enabled: () => !(g.boss && g.boss.active) });
  banner(g, 'MOONSTEP ACROSS', 0, 2.2, -10.6, { w: 2.6, h: 0.6, bg: '#1a1648' });

  // ----- the organ stage
  const organ = createOrgan(); organ.position.set(0, 0, -23.8); g.root.add(organ);
  g.addBlockerRect(0, -23.2, 5.6, 2.6);
  const organGlow = organ.userData.glow;
  for (const [x, z, c] of [[-5.4, -18.6, '#efe3ca'], [5.2, -18.2, '#b8ff38'], [-4.8, -22.6, '#8f6bff']]) lamp(g, c, x, z, Math.atan2(-x, -20.5 - z));
  for (const [x, z, c] of [[-5.8, -16.4, '#f0c8ff'], [5.6, -16.8, '#ffe9a8'], [-3.2, -25.2, '#ffb7d1']]) flower(g, x, z, c, '#ffe9a8', true, 0.9);
  starsAt(g, [[-3.6, -16.4], [0, -16.8], [3.4, -23.6]]);
  g.addCollectibles([{ type: 'hat', id: 'bonechina', x: 3.8, y: 1.35, z: -25.3, scale: 0.95 }]);
  g.addCheckpointZone(0, -17.2, 2.0);
  g.addReturnGate(-3.9, -24.2, 0.81, {
    color: '#b8ff38', label: 'The moon mirror',
    prompt: () => (g.bosses.fiddler && g.bosses.fiddler.done ? 'Step through the moon mirror to the Crooked House' : 'The moon mirror is dark until the recital is done'),
    enabled: () => !!(g.bosses.fiddler && g.bosses.fiddler.done)
  });

  // ----- the missing players: drummer, harpist and singer
  const bandFolk = [];
  const bandDefs = [
    { flag: 'r3Drummer', name: 'drummer', x: -3.8, z: -17.5, color: '#ff7a9a', kind: 'drum' },
    { flag: 'r3Harpist', name: 'harpist', x: 3.5, z: -17.6, color: '#8fd0ff', kind: 'harp' },
    { flag: 'r3Singer', name: 'singer', x: 4.5, z: -21.4, color: '#ffd166', kind: 'singer' }
  ];
  for (const d of bandDefs) {
    const grp = new THREE.Group(); grp.position.set(d.x, 0, d.z); g.root.add(grp);
    M(grp, GEO.cyl(0.2, 0.26, 1.25, 7), paint('#e9ddc4', { style: 'stone' }), [0, 0.63, 0]);
    M(grp, GEO.ico(0.26, 1), paint('#e9ddc4', { style: 'stone' }), [0, 1.48, 0], { sy: 0.95 });
    for (const sx of [-0.09, 0.09]) M(grp, GEO.ico(0.04, 5), basic(d.color), [sx, 1.53, 0.21]);
    if (d.kind === 'drum') { M(grp, GEO.cyl(0.42, 0.42, 0.36, 10), paint('#8a2f4a', { style: 'wood' }), [0, 0.72, 0.46], { rx: Math.PI / 2 }); M(grp, GEO.cyl(0.3, 0.3, 0.04, 10), paint('#ffe9a8', { rough: 0.6 }), [0, 0.72, 0.65], { rx: Math.PI / 2 }); }
    if (d.kind === 'harp') { M(grp, GEO.torus(0.45, 0.07, 5, 12, Math.PI), paint('#c98a3a', { style: 'metal', metal: 0.4, rough: 0.3 }), [0.45, 0.9, 0.3], { rz: -0.3 }); for (let i = 0; i < 4; i++) M(grp, GEO.cyl(0.018, 0.018, 0.7, 4), paint(d.color, { style: 'crystal' }), [0.22 + i * 0.14, 0.95, 0.3]); }
    if (d.kind === 'singer') { M(grp, GEO.cone(0.28, 0.42, 6), paint('#8f6bff', { rough: 0.4 }), [0, 1.85, 0]); }
    const gl = glowSprite(d.color, 1.4, 0.28, 0.9); gl.position.set(0, 1.5, 0); grp.add(gl);
    const folk = { grp, flag: d.flag, phase: bandFolk.length * 1.7 }; bandFolk.push(folk);
    g.addInteractable({
      x: d.x, z: d.z, radius: 2.2,
      prompt: () => (s.flags[d.flag] ? `The ${d.name} is ready to play` : `Ask the ${d.name} to rejoin the orchestra`),
      enabled: () => !s.flags[d.flag] && !(g.bosses.fiddler && g.bosses.fiddler.active),
      action: async () => {
        s.flags[d.flag] = true; g.addTokens(1); g.saveGame(); g.audio.sfx('note' + (bandFolk.indexOf(folk) % 3)); g.fxBurst(d.x, 1.3, d.z, d.color, 8, 0.6);
        const n = bandDefs.filter(q => s.flags[q.flag]).length;
        if (n >= 3 && !s.flags.r3Band) { s.flags.r3Band = true; g.addTokens(2); g.saveGame(); g.toast('The whole band is back. The Bone Orchestra sounds less empty already. (+2 tokens)', 'gold', 4600); }
        else g.toast(`${n} of 3 players are back in the band.`, 'good', 3000);
      }
    });
  }

  const fiddler = createFiddler(); fiddler.position.set(0, 0, -19.3); fiddler.rotation.y = 0.01; g.root.add(fiddler);
  g.addBlockerCircle(0, -19.3, 0.7);
  const refs = fiddler.userData;
  const halo = glowSprite('#ffe08a', 3.6, 0, 1.15); halo.position.set(0, 2.9, 0); fiddler.add(halo);
  const tune = ['#ffd166', '#9b6bff', '#ff7a9a', '#8fd0ff'];

  function playRest() {
    const b = g.bosses.fiddler; if (!b || !b.active || b.data.rest <= 0) return;
    b.data.restCount++; b.data.rest = 0; b.tuneStep = b.data.restCount;
    b.mercyPips = [0, 1, 2, 3].map(i => i < b.data.restCount);
    g.audio.sfx('note' + Math.min(3, b.data.restCount - 1)); g.fxBurst(0, 2.2, -19.3, tune[Math.min(3, b.data.restCount - 1)], 8, 0.6);
    if (b.data.restCount >= 4) { g.finishBoss('soothed'); return; }
    g.toast(b.data.restCount === 1 ? 'The Fiddler: “Oho! You know the tune!”' : b.data.restCount === 2 ? 'The Fiddler: “Two bars of quiet. That is the hard part.”' : 'The Fiddler: “Nearly there. Do not rush the rest.”', 'good', 4200);
    b.cooldown = 1.2;
  }
  g.addInteractable({
    x: 0, z: -19.3, radius: 4.2, tone: 'good',
    prompt: () => (g.bosses.fiddler && g.bosses.fiddler.active && g.bosses.fiddler.data.rest > 0 ? 'Play the rest with the Fiddler' : null),
    enabled: () => !!(g.bosses.fiddler && g.bosses.fiddler.active && g.bosses.fiddler.data.rest > 0),
    action: playRest
  });

  const boss = g.registerBoss({
    id: 'fiddler', name: 'The Fiddler', epithet: 'A Cheerful Skeleton', hp: 210, x: 0, z: -19.3, y: 0,
    hitRadius: 1.6, hitY: 1.6, hitH: 2.9, lockY: 4.4, tokens: 6, firstDelay: 1.8,
    arena: { x: 0, z: -20.0, r: 5.4 }, mercyLabel: 'The Rest — play it with him', mercyPips: [false, false, false, false],
    tune, tuneStep: 0,
    startText: 'The Fiddler draws his bow. Keep time with the red rings, or find the rest.',
    intro: [
      { who: 'The Fiddler', text: 'Oho! A guest! A guest with a hat! Sit, sit — the fourth movement is new, nobody knows who wrote it, and I have been dying to try it out.', cam: [2.4, 2.4, -15.8], look: [0, 1.8, -19.3] },
      { who: 'Pip', text: 'I am not sure I know the tune.' },
      { who: 'The Fiddler', text: 'Nobody does! That is the fun of it. Mind the notes — they bite.', cam: [-2.2, 2.2, -15.6], look: [0, 1.6, -19.3] }
    ],
    onStart: (b) => {
      b.data = { rest: 0, restCount: 0, pattern: 0, phase2: false };
      b.mercyPips = [false, false, false, false]; b.tuneStep = 0; b.phase = 1; halo.material.opacity = 0;
      refs.body.rotation.z = 0;
    },
    update: (b, dt, t, G) => {
      const a = G.actor; if (!a) return;
      refs.body.rotation.z = Math.sin(t * 2.4) * 0.05;
      refs.bowArm.rotation.z = -0.4 + Math.sin(t * 5.2) * 0.3;
      refs.armL.rotation.x = 0.72 + Math.sin(t * 5.2) * 0.08;
      if (refs.notes) { refs.notes.position.y = Math.sin(t * 2) * 0.06; refs.notes.rotation.y = Math.sin(t * 0.8) * 0.3; }
      if (b.data.rest > 0) {
        b.data.rest -= dt;
        halo.material.opacity = 0.5 + 0.3 * Math.sin(t * 6);
        refs.bowArm.rotation.z = -0.9 + Math.sin(t * 2) * 0.08;
        if (b.data.rest <= 0) { b.data.rest = 0; halo.material.opacity = 0; b.cooldown = 1.0; }
        return;
      }
      halo.material.opacity = 0;
      if (b.cooldown > 0) return;
      const p2 = b.data.phase2;
      b.data.pattern++;
      if (b.data.pattern % 2 === 1) {
        G.audio.sfx('telegraph');
        const n = p2 ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const spread = (i - (n - 1) / 2) * 0.22;
          const ang = Math.atan2(a.x - b.x, a.z - b.z) + spread;
          G.spawnOrb({ x: b.x, y: 2.0, z: b.z, tx: b.x + Math.sin(ang) * 12, ty: 1.0, tz: b.z + Math.cos(ang) * 12, speed: p2 ? 7.6 : 6.4, r: 0.3, dmg: 12, color: '#b8ff38' });
        }
        b.cooldown = p2 ? 1.2 : 1.6;
      } else {
        G.audio.sfx('telegraph');
        const beats = p2 ? [0.7, 1.1, 1.5, 1.9, 2.3] : [0.75, 1.25, 1.75, 2.25];
        beats.forEach((d, i) => G.spawnHazard({ x: a.x + Math.sin(i * 2.1) * 0.7, z: a.z + Math.cos(i * 2.1) * 0.7, r: 2.1, delay: d, dmg: 12, owner: 'boss', color: i % 2 ? '#9b6bff' : '#ff7a9a' }));
        b.cooldown = p2 ? 1.3 : 1.8;
      }
      if (b.data.pattern % 2 === 0) {
        b.data.rest = 6.0;
        G.toast('The Fiddler lifts his bow and waits. Press E beside him to play the rest.', 'good', 4600);
        G.audio.sfx('ring');
      }
    },
    onHp: (b, G) => {
      if (!b.data.phase2 && b.hp <= b.maxHp * 0.5) { b.data.phase2 = true; b.phase = 2; G.toast('The Fiddler plays faster. The bones in the walls begin to tap along.', 'warn', 3200); }
    },
    onFinish: async (b, mode, G) => {
      s.flags.r3done = true;
      if (!s.completedRealms.includes('realm3')) s.completedRealms.push('realm3');
      G.markMet('fiddler'); halo.material.opacity = 0;
      if (mode === 'soothed') {
        await G.cutscene([
          { who: 'Narrator', text: 'The Fiddler plays the rest: two bars of quiet, and then a note you remember from somewhere warm.', cam: [2.4, 2.2, -16.0], look: [0, 1.8, -19.3] },
          { who: 'The Fiddler', text: 'You played it. Nobody plays it. They clap, or they cover their ears, or they ask for something faster.' },
          { who: 'Pip', text: 'It was a good rest.' },
          { who: 'The Fiddler', text: 'A small critic used to sit on my music stand. Called me Uncle Rosin. Drew stars in the margins. She asked me to teach her the rest at the end. I said I did not know how.' },
          { who: 'Pip', text: 'And now?' },
          { who: 'The Fiddler', text: 'Now I think the rest is the part where you let someone else play. Take this, wizard: the trick of saying a thing again, so the right ears can hear it.' },
          { who: 'Narrator', text: 'He taps your staff with his bow. The note hangs in the air, then folds itself away, waiting to be said again.' }
        ]);
      } else {
        await G.cutscene([
          { who: 'Narrator', text: 'The bow slips from the Fiddler\'s fingers. He looks at his empty hands, then at you, and grins so hard his jaw comes loose.', cam: [2.4, 2.2, -16.0], look: [0, 1.8, -19.3] },
          { who: 'The Fiddler', text: 'Bravo! Bravo! You have knocked the tune clean out of me. I shall have to learn a new one.' },
          { who: 'Pip', text: 'I am sorry about your jaw.' },
          { who: 'The Fiddler', text: 'It does that. Take this: the trick of saying a thing again, so the right ears can hear it. And if you see a small critic with stars in her pockets — tell her Uncle Rosin is still working on the rest.' }
        ]);
      }
      G.learnSpell('echo');
      G.setCheckpoint(0, -17.6, true);
      G.toast('The moon mirror behind the organ is awake.', 'gold', 4200);
      G.saveGame();
    }
  });
  void boss;

  g.addInteractable({
    x: 0, z: -18.2, radius: 3.4,
    prompt: () => (g.bosses.fiddler && g.bosses.fiddler.done ? 'Talk to the Fiddler' : 'Duel the Fiddler'),
    enabled: () => !(g.bosses.fiddler && g.bosses.fiddler.active),
    action: () => { if (g.bosses.fiddler && g.bosses.fiddler.done) g.npcTalk('fiddler'); else g.startBoss('fiddler'); }
  });

  g.addTicker((dt, t) => {
    const a = g.actor;
    if (wakeCd > 0) wakeCd -= dt;
    if (a && !s.flags.r3StealthDone) {
      const loud = a.castT > 0.12 || a.dodgeT > 0.02 || a.recoilT > 0.1 || a.meleeT > 0.05;
      if (loud && wakeCd <= 0) {
        for (const gh of ghouls) {
          if (Math.hypot(a.x - gh.x, a.z - gh.z) < 5.8) {
            cryptWoke = true; wakeCd = 4.2; g.audio.sfx('telegraph');
            g.spawnHazard({ x: a.x, z: a.z, r: 2.4, delay: 0.95, dmg: 9, owner: 'boss', color: '#b8ff38' });
            g.toast('The crypt ghoul stirs! It wakes to spells, staff shots, sweeps and rolls. Walk quietly through the gold ring.', 'warn', 4200);
            break;
          }
        }
      }
      if (!cryptWoke && Math.hypot(a.x, a.z - 1.2) < 1.45) {
        s.flags.r3StealthDone = true; g.addTokens(2); g.saveGame(); g.audio.sfx('note2'); g.fxBurst(0, 1.0, 1.2, '#ffd166', 12, 0.7);
        g.toast('You cross the quiet crypt without a sound. Two moon tokens.', 'gold', 4200);
      }
    }
    cryptRing.material.opacity = s.flags.r3StealthDone ? 0.35 : 0.8 + 0.15 * Math.sin(t * 3);
    for (const st of songStones) st.position.y = s.flags.r3SongDone ? 0.08 + Math.sin(t * 2.2) * 0.05 : Math.sin(t * 1.5 + st.position.x) * 0.015;
    for (const f of bandFolk) f.grp.position.y = s.flags[f.flag] ? 0.05 + Math.sin(t * 3.2 + f.phase) * 0.06 : 0;
    const b = g.bosses.fiddler;
    if (!b || !b.active) {
      refs.body.rotation.z = Math.sin(t * 2.4) * 0.05;
      refs.bowArm.rotation.z = -0.4 + Math.sin(t * 5.2) * 0.3;
      refs.armL.rotation.x = 0.72 + Math.sin(t * 5.2) * 0.08;
      if (refs.notes) { refs.notes.position.y = Math.sin(t * 2) * 0.06; refs.notes.rotation.y = Math.sin(t * 0.8) * 0.3; }
      halo.material.opacity = 0;
    }
    if (organGlow) organGlow.material.opacity = 0.2 + 0.08 * Math.sin(t * 1.6);
    for (const l of g.lightables) if (l.lit && l.group && l.group.userData.light) l.group.userData.light.intensity = 8 + Math.sin(t * 7 + l.x) * 1.2;
  });

  return {
    playerStart: { x: 0, y: 0, z: 23.6, ry: Math.PI }, chapterKey: 'realm3',
    onEnter: async (G2) => {
      if (!s.flags.r3Seen) {
        s.flags.r3Seen = true; G2.saveGame();
        await G2.cutscene([
          { who: 'Narrator', text: 'The Bone Orchestra is built inside something enormous and long-dead. Ribs arch overhead. Somewhere below, an organ is breathing.', cam: [0, 7.2, 30.0], look: [0, 2.4, 6.0] },
          { who: 'Pip', text: 'I have been here before. I am almost certain. My knees remember the stairs.' },
          { who: 'Narrator', text: 'A page of sheet music flutters past, turns itself over, and hurries south.' }
        ]);
      }
    }
  };
}
