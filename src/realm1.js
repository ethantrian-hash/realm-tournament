// Realm I — Moonflower Meadows: lanterns, moths, and a knight who has lost before.
import * as THREE from 'three';
import { paint, basic, M, G, GEO, glowSprite, starSprite, signBoard } from './art.js';
import { createLantern, createTree, createStall } from './props.js';
import { createVael, setVaelVisor, createNib } from './models.js';
import { addIsle, bridge, tree, rock, crystals, flower, lamp, starsAt, addQuestNpc, crate, barrel, fenceLine, banner } from './scene_kit.js';

const PAL1 = {
  sky1: '#07103a', sky2: '#122a78', sky3: '#2a6bd0', sky4: '#ffd88a', seed: 11, fog: '#0f1c55', fogDensity: 0.009,
  rock: '#20215c', rock2: '#333b88', crystal: '#ffd166',
  hemiSky: '#9fb4ff', hemiGround: '#1b1a4a', hemiI: 1.3, sun: '#fff0cc', sunI: 2.45, rimA: '#ff7ec8', rimB: '#4be0d0'
};

export function buildRealm1(g) {
  const s = g.state;
  g.beginWorld('realm1', PAL1, { theme: 'realm1', camYaw: 0, camPitch: 0.84 });
  const baseHemi = g.hemi.intensity, baseSun = g.sun.intensity, baseRimA = g.rimA.intensity, baseRimB = g.rimB.intensity;
  const baseFogHex = g.scene.fog ? g.scene.fog.color.getHex() : 0x0f1c55, baseFogD = g.scene.fog ? g.scene.fog.density : 0.009;

  // ----- three floating meadows and a hidden islet
  addIsle(g, 0, 16, 10.5, PAL1, 'meadow', { crystals: ['#ffd166', '#ffb347'] });
  addIsle(g, 0, -11, 10.5, PAL1, 'meadow', { visY: -0.05, crystals: ['#ffd166', '#b8ff38'] });
  addIsle(g, 0, -32.5, 9.8, PAL1, 'meadow', { visY: -0.1, crystals: ['#c59bff', '#ffd166'] });
  addIsle(g, 11.6, 18.2, 2.7, PAL1, 'meadow', { y: 0.55, seg: 16, topSeg: 28, repeat: 2, crystals: ['#ffd166'] });
  bridge(g, 0, 2.5, 4.8, 9.2);
  bridge(g, 0, -22.4, 5.0, 9.6);
  banner(g, 'MOONFLOWER MEADOWS', 0, 2.5, 24.8, { w: 3.4, h: 0.8, bg: '#1a2a6e' });

  // ===== Realm I mechanic: glowing moonflowers close under the Moon's gaze
  const meadowFlowers = [];
  const mf = (x, z, c, c2, h = 1.0) => { const f = flower(g, x, z, c, c2, true, h); meadowFlowers.push(f); return f; };
  for (const [x, z, c, c2] of [[-2.8, 19.8, '#f0c8ff', '#ffe9a8'], [2.9, 18.4, '#ffb7d1', '#ffe9a8'], [-2.6, 14.4, '#ffe9a8', '#ffd166'], [2.2, 12.0, '#cfe0ff', '#ffe9a8'], [-2.4, 8.4, '#f0c8ff', '#ffe9a8'], [3.1, 7.6, '#ffb7d1', '#ffe9a8'], [-3.8, -2.6, '#ffe9a8', '#ffe9a8'], [3.8, -3.2, '#f0c8ff', '#ffe9a8'], [-4.6, -8.8, '#cfe0ff', '#ffe9a8'], [4.6, -12.4, '#ffb7d1', '#ffe9a8'], [0.8, -17.0, '#ffe9a8', '#ffd166']]) mf(x, z, c, c2, 1.0 + ((x + z) % 0.25));

  // stone arches: Pip is hidden from the gaze while standing inside the ring
  const arches = [];
  function stoneArch(x, z, ry = 0) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.root.add(grp);
    const st = paint('#5b5a9c', { style: 'stone', rough: 0.46 }), st2 = paint('#7c73bb', { style: 'stone', rough: 0.4 });
    for (const sx of [-1.85, 1.85]) { M(grp, GEO.box(0.58, 2.7, 0.62), st, [sx, 1.35, 0], { rz: sx * 0.03 }); M(grp, GEO.box(0.86, 0.3, 0.86), st2, [sx, 0.15, 0]); }
    const top = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.34, 6, 16, Math.PI), st); top.position.set(0, 2.68, 0); grp.add(top);
    M(grp, GEO.box(0.7, 0.24, 0.7), st2, [0, 4.73, 0]);
    const lampGlow = glowSprite('#ffe7a8', 1.5, 0.42, 1.1); lampGlow.position.set(0, 3.4, 0.5); grp.add(lampGlow);
    const ringMat = basic('#bfe9ff', { mult: 1.0, opacity: 0.35, transparent: true, unique: true });
    const ring = M(grp, new THREE.RingGeometry(2.05, 2.2, 28), ringMat, [0, 0.06, 0], { rx: -Math.PI / 2, cast: false, recv: false });
    arches.push({ x, z, r: 2.35, ring, ringMat, grp });
  }
  stoneArch(0, 17.2); stoneArch(-4.6, 12.6, 0.3); stoneArch(-3.4, 7.4, -0.2);

  // sleeping mirror stones: turn each mirror to state 1 to bend the Moon's gaze away
  const mirrors = [];
  function sleepingMirror(id, x, z, baseYaw) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = baseYaw + (s.flags[id] || 0) * Math.PI / 2; g.root.add(grp);
    const st = paint('#4d4b88', { style: 'stone', rough: 0.44 }), metal = paint('#c9d4ff', { style: 'metal', metal: 0.7, rough: 0.18 });
    M(grp, GEO.cyl(0.55, 0.75, 0.36, 7), st, [0, 0.18, 0]); M(grp, GEO.cyl(0.34, 0.44, 0.95, 6), st, [0, 0.82, 0]);
    M(grp, new THREE.TorusGeometry(1.05, 0.2, 5, 16), metal, [0, 2.25, 0], { cast: false });
    const face = M(grp, new THREE.CircleGeometry(0.95, 18), basic('#bcd4ff', { mult: 1.15, opacity: 0.78, transparent: true, unique: true }), [0, 2.25, 0.04], { cast: false, recv: false });
    const gl = glowSprite('#cfe2ff', 1.8, 0.36, 1.15); gl.position.set(0, 2.25, 0.25); grp.add(gl);
    g.addBlockerCircle(x, z, 0.72);
    mirrors.push({ id, grp, face, gl, x, z, baseYaw });
    const idx = mirrors.length - 1;
    g.addInteractable({
      x, z: z + 0.5, radius: 2.5,
      prompt: () => (s.flags.r1Mirrors ? 'The sleeping mirror is turned aside' : 'Turn the sleeping mirror stone'),
      action: () => turnMirror(idx)
    });
  }
  sleepingMirror('r1MirrorA', -7.2, 16.0, 0.5);
  sleepingMirror('r1MirrorB', 3.6, 10.4, -0.7);
  function updateMirrorVisuals(instant = false) {
    for (const m of mirrors) {
      const target = m.baseYaw + (s.flags.r1Mirrors ? 1 : (s.flags[m.id] || 0)) * Math.PI / 2;
      if (instant) m.grp.rotation.y = target;
    }
  }
  updateMirrorVisuals(true);
  async function turnMirror(i) {
    if (s.flags.r1Mirrors) { await g.dialogue([['Narrator', 'The sleeping mirror is already turned aside. The Moon\'s light runs along its face and away across the grass.']]); return; }
    const id = mirrors[i].id, next = ((s.flags[id] || 0) + 1) % 4; s.flags[id] = next; g.saveGame();
    if (next === 1) { g.audio.sfx('ring'); g.toast('The mirror catches the moonlight.', 'good', 2200); } else g.audio.sfx('ui');
    if ((s.flags.r1MirrorA === 1) && (s.flags.r1MirrorB === 1)) {
      s.flags.r1Mirrors = true; g.saveGame(); g.audio.sfx('gate'); g.fxBurst(-2, 1.8, 13.2, '#cfe2ff', 14, 0.9);
      gazePhase = 'calm'; gazeT = 12.5; for (const f of meadowFlowers) f.userData.setLit(true);
      await g.dialogue([
        ['Narrator', 'Both sleeping mirrors turn. The Moon\'s light bends away across the grass, and the closed flowers open again.'],
        ['Pip', 'Much better. I do dislike being looked at.']
      ]);
    }
  }

  // secret: a moon path that appears only when Pip stands still on the pale ring
  const secretSpot = { x: 7.4, z: 16.2 };
  const secretStones = [];
  for (let i = 0; i < 7; i++) {
    const tt = i / 6, st = M(g.root, GEO.cyl(0.52 - i * 0.02, 0.6 - i * 0.02, 0.14, 7), basic('#cfe2ff', { mult: 1.1, opacity: 0.85, transparent: true, unique: true }), [8.0 + tt * 2.6, 0.14 + tt * 0.36, 16.6 + tt * 1.3], { cast: false, recv: false });
    st.visible = !!s.flags.r1SecretPath; secretStones.push(st);
  }
  const secretRingMat = basic('#bfe9ff', { mult: 1.0, opacity: 0.42, transparent: true, unique: true });
  M(g.root, new THREE.RingGeometry(1.15, 1.38, 28), secretRingMat, [secretSpot.x, 0.07, secretSpot.z], { rx: -Math.PI / 2, cast: false, recv: false });
  const secretGlow = glowSprite('#cfe2ff', 1.8, 0.3, 1.1); secretGlow.position.set(secretSpot.x, 0.5, secretSpot.z); g.root.add(secretGlow);

  // Nib's roadside stall: one free potion on the first visit
  const stall = createStall(); stall.position.set(-5.6, 0, 20.2); stall.rotation.y = -0.5; g.root.add(stall); g.addBlockerCircle(-5.6, 20.2, 1.5);
  const nib = createNib(); nib.position.set(-4.9, 0, 19.6); nib.rotation.y = -0.5; g.root.add(nib);
  const nibBlocker = g.addBlockerCircle(-4.9, 19.6, 0.65); void nibBlocker;
  g.addInteractable({
    x: -4.0, z: 19.0, radius: 2.6, prompt: "Talk to Nib at his roadside stall",
    action: async () => {
      if (!s.flags.r1NibGift) {
        s.flags.r1NibGift = true; s.potions.red = Math.min(4, (s.potions.red || 0) + 1); g.saveGame(); g.audio.sfx('buy');
        await g.dialogue([
          ['Nib', 'A customer! On the road! Champion, you look tired around the hat. Here. One red potion, free, because I like your face. Do not tell the other customers.'],
          ['Pip', 'That is very kind. What is the catch?'],
          ['Nib', 'Catch? There is no catch. Only a refund policy. There are no refunds.'],
          ['Narrator', 'A red potion clinks into your pouch. Potions ease the road, but each one adds a little to the curse.'],
          ['Nib', 'Go on. The Moon is watching the flowers. When the sky brightens, hide under a stone arch.']
        ]);
      } else {
        await g.dialogue([['Nib', 'Honest prices, friend! The Moon is still looking, so keep an arch nearby.']]);
      }
    }
  });

  // firefly favour: catch the lost firefly and bring it back to its jar family
  const firefly = new THREE.Group(); firefly.position.set(8.2, 1.55, -4.6); g.root.add(firefly);
  { const core = M(firefly, GEO.ico(0.16, 1), basic('#eaff8c', { mult: 1.6 }), [0, 0, 0], { cast: false, recv: false }); void core; const gl = glowSprite('#d8ff6b', 1.5, 0.72, 1.15); firefly.add(gl); const wl = M(firefly, GEO.ico(0.13), basic('#d8ffd0', { mult: 1.2 }), [-0.18, 0.08, 0], { sy: 0.3, sz: 0.7, cast: false }); void wl; }
  firefly.visible = !s.flags.r1FireflyCaught;
  const jarFamily = new THREE.Group(); jarFamily.position.set(-5.8, 0, -4.2); g.root.add(jarFamily);
  for (let i = 0; i < 5; i++) { const jx = -0.7 + i * 0.35, jz = (i % 2) * 0.28; M(jarFamily, GEO.cyl(0.13, 0.16, 0.34, 7), basic(i === 2 ? '#5a6a4a' : '#cfe6ff', { mult: i === 2 ? 0.7 : 1.0, opacity: 0.7, transparent: true }), [jx, 0.42, jz], { cast: false }); M(jarFamily, GEO.cyl(0.11, 0.11, 0.05, 7), paint('#8a6a4a', { style: 'wood' }), [jx, 0.61, jz], { cast: false }); const gs = glowSprite(i === 2 ? '#61705a' : '#d8ff6b', i === 2 ? 0.7 : 1.0, i === 2 ? 0.2 : 0.62, 1.1); gs.position.set(jx, 0.48, jz); jarFamily.add(gs); }
  M(jarFamily, GEO.box(2.2, 0.2, 0.7), paint('#4b3024', { style: 'wood' }), [0, 0.25, 0.12]);
  g.addInteractable({ x: 8.2, z: -4.6, radius: 2.4, prompt: 'Catch the lost firefly', enabled: () => !s.flags.r1FireflyCaught, action: async () => {
    s.flags.r1FireflyCaught = true; firefly.visible = false; g.saveGame(); g.audio.sfx('star'); g.fxBurst(8.2, 1.5, -4.6, '#d8ff6b', 8, 0.6);
    await g.dialogue([['Narrator', 'A lost firefly bumps against your sleeve, blinking in a small, put-out way.'], ['Pip', 'There you are. Somebody has been looking for you.'], ['Narrator', 'Somewhere west, five little jars glow on a log.']]);
  } });
  g.addInteractable({ x: -5.8, z: -4.2, radius: 2.5, prompt: 'Return the firefly to its jar family', enabled: () => !!s.flags.r1FireflyCaught && !s.flags.r1FireflyReturned, action: async () => {
    s.flags.r1FireflyReturned = true; g.saveGame(); g.addTokens(2); g.audio.sfx('hat'); g.fxBurst(-5.8, 0.6, -4.2, '#d8ff6b', 12, 0.7);
    await g.dialogue([['Narrator', 'You open your hands. The lost firefly zips home to the middle jar, and all five blink together, once, in thanks.'], ['Pip', 'Good. Now stay near your family.'], ['Narrator', 'Two moon tokens clink into your pouch.']]);
  } });

  // ----- arrival meadow: Mottle, her bell, and the way back
  addQuestNpc(g, 'mottle', { ry: 0.35 });
  tree(g, 'twisted', -6.6, 21.6, 1.05, 0.4, { leaf: '#2d7d74', leaf2: '#3d3b9e' });
  tree(g, 'twisted', 6.4, 21.2, 0.95, 2.2, { leaf: '#2f7f6a', leaf2: '#4a3f9e' });
  tree(g, 'twisted', -8.2, 11.6, 0.9, 1.2, { leaf: '#2d7d74', leaf2: '#3d3b9e' });
  tree(g, 'twisted', 2.8, 24.2, 0.85, 2.8);
  rock(g, -2.8, 25.2, 0.9, '#2b2a66', 3);
  rock(g, 8.6, 18.4, 0.7, '#34327a', 5);
  rock(g, -9.4, 19.2, 0.6, '#2b2a66', 7);
  crystals(g, '#ffd166', -9.8, 16.2, 0.7);
  crystals(g, '#ffb347', 9.4, 22.6, 0.6);
  for (const [x, z, c, c2] of [[-4.4, 18.6, '#f0c8ff', '#ffe9a8'], [4.2, 22.4, '#ffb7d1', '#ffe9a8'], [-7.8, 13.4, '#ffe9a8', '#ffd166'], [7.6, 14.2, '#cfe0ff', '#ffe9a8'], [-1.2, 12.4, '#f0c8ff', '#ffe9a8']]) mf(x, z, c, c2, 1.0 + ((x + z) % 0.3));
  lamp(g, '#ffd166', -4.4, 18.6, Math.atan2(4.4, -2.6));
  lamp(g, '#ff9b63', 4.2, 22.4, Math.atan2(-4.2, -6.4));
  lamp(g, '#c59bff', 7.6, 14.2, Math.atan2(-7.6, 1.8));
  crate(g, -5.6, 24.0, 0.6, 0, 0.3); barrel(g, -6.4, 23.2, 0.7);
  fenceLine(g, -2.0, 25.6, 4.2, 0.1);
  starsAt(g, [[-4.2, 19.8], [3.6, 21.6], [7.8, 15.4], [-1.5, 24.4]]);
  g.addCollectibles([{ type: 'drawing', index: 0, x: -7.4, y: 1.35, z: 22.4 }]);
  g.addCheckpointZone(0, 20.5, 2.2);
  const gateA = g.addReturnGate(3.4, 23.4, -2.71, { color: '#ffd166', label: 'The moon mirror', prompt: 'Step back through the moon mirror to the Crooked House' });

  // ----- hidden islet: lamplighter's cap and one star
  lamp(g, '#ffd166', 12.2, 18.0, Math.atan2(-12.2, -18.0));
  tree(g, 'mushroom', 12.6, 19.4, 0.55, 0.4, { blocker: false, leaf: '#a13a6e' });
  g.addCollectibles([
    { type: 'hat', id: 'lamplighter', x: 11.8, y: 1.75, z: 18.4, scale: 0.95 },
    { type: 'star', x: 10.9, y: 1.85, z: 19.2 }
  ]);

  // ----- the Lantern Pond: three lights keep the brambles asleep
  const barrier = g.addBlockerRect(0, -19.0, 13.5, 1.4);
  const barrierGrp = new THREE.Group(); g.root.add(barrierGrp);
  for (let i = 0; i < 5; i++) { const t = createTree('bramble', { scale: 0.95 }); t.position.set(-6 + i * 3, 0, -19.0); t.rotation.y = i * 0.8; barrierGrp.add(t); }
  banner(g, 'THE LANTERN POND', 0, 2.2, -4.4, { w: 2.9, h: 0.7, bg: '#1a2a6e' });
  const pond = new THREE.Group(); pond.position.set(-2.6, 0, -11.8); g.root.add(pond);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(2.0, 26), new THREE.MeshStandardMaterial({ color: '#1c3d8f', roughness: 0.06, metalness: 0.3, transparent: true, opacity: 0.8, emissive: '#1a2f92', emissiveIntensity: 0.35, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = 0.05; pond.add(pool);
  M(pond, GEO.torus(2.05, 0.2, 6, 24), paint('#4a458a', { style: 'stone', rough: 0.38 }), [0, 0.08, 0], { rx: Math.PI / 2, sz: 0.7 });
  g.addBlockerCircle(-2.6, -11.8, 1.55);
  tree(g, 'twisted', -8.4, -9.6, 1.0, 0.6);
  tree(g, 'twisted', 8.6, -7.2, 0.95, 2.4);
  tree(g, 'twisted', -7.2, -16.4, 0.85, 1.1);
  tree(g, 'twisted', 7.4, -16.8, 0.9, 2.9);
  rock(g, -9.2, -13.4, 0.7, '#2b2a66', 9); rock(g, 9.4, -14.6, 0.6, '#34327a', 11);
  crystals(g, '#b8ff38', 6.2, -4.2, 0.6); crystals(g, '#ffd166', -6.8, -5.4, 0.55);
  for (const [x, z, c] of [[-4.8, -6.2, '#f0c8ff'], [4.4, -10.2, '#ffe9a8'], [-5.2, -14.2, '#ffb7d1'], [3.2, -16.2, '#cfe0ff'], [0.6, -6.8, '#ffe9a8']]) mf(x, z, c, '#ffe9a8', 1.0);
  starsAt(g, [[-7.8, -6.4], [7.9, -12.6], [-6.8, -15.2], [3.4, -17.6], [-0.8, -3.4]]);
  g.addCheckpointZone(0, -3.0, 2.2);
  g.addCheckpointZone(0, -17.4, 2.2);

  let opened = !!s.flags.r1BarrierOpen;
  if (opened) { barrier.active = false; barrierGrp.visible = false; }
  const lamps = [];
  function openBarrier() {
    if (opened) return; opened = true; s.flags.r1BarrierOpen = true; barrier.active = false; barrierGrp.visible = false;
    g.audio.sfx('gate'); g.fxBurst(0, 1.2, -19.0, '#b8ff38', 14, 0.9);
    g.toast('The brambles let go of the path. The tourney ground is open.', 'good', 4400);
    g.setCheckpoint(0, -17.2, true); g.saveGame();
  }
  function checkLamps() { if (lamps.length && lamps.every(l => l.lit)) openBarrier(); }
  const lampDefs = [[-5.6, -7.2, '#ffd166'], [5.8, -8.0, '#ffb347'], [0.2, -15.8, '#c59bff']];
  for (let i = 0; i < lampDefs.length; i++) {
    const [x, z, color] = lampDefs[i];
    const l = createLantern(color, { lit: false }); l.position.set(x, 0, z); l.rotation.y = Math.atan2(-x, -11 - z); g.root.add(l);
    g.addBlockerCircle(x, z, 0.42);
    lamps.push(g.addLightable({ id: `lamp${i + 1}`, group: l, x, z, y: 0, radius: 2.7, spellRadius: 9.5, color, prompt: 'Wake the lantern with Starburst', onLit: checkLamps }));
  }
  checkLamps();

  // ----- enemies of the meadow
  g.spawnEnemy('mothkin', -4.2, -13.2, { key: 'r1mothA' });
  g.spawnEnemy('mothkin', 4.8, -13.6, { key: 'r1mothB' });
  g.spawnEnemy('thornling', 5.2, -4.6, { key: 'r1thorn' });

  // ----- the tourney ground and Sir Vael
  tree(g, 'twisted', -8.0, -28.6, 0.95, 0.5);
  tree(g, 'twisted', 8.2, -29.4, 0.9, 2.2);
  tree(g, 'twisted', -7.4, -36.0, 0.85, 1.4);
  tree(g, 'twisted', 7.6, -35.4, 0.9, 2.7);
  rock(g, -8.8, -32.4, 0.8, '#2b2a66', 13); rock(g, 8.6, -33.2, 0.7, '#34327a', 15);
  crystals(g, '#c59bff', -6.4, -26.8, 0.7); crystals(g, '#ffd166', 6.8, -26.2, 0.6);
  for (const [x, z, c] of [[-5.2, -28.2, '#f0c8ff'], [5.4, -28.8, '#ffe9a8'], [-6.6, -34.2, '#ffb7d1'], [6.2, -35.0, '#cfe0ff']]) mf(x, z, c, '#ffe9a8', 1.05);
  starsAt(g, [[-6.2, -30.4], [6.4, -31.2], [-4.8, -37.2], [4.6, -37.6], [0.4, -27.6]]);
  g.addCheckpointZone(0, -29.0, 2.2);
  const gateC = g.addReturnGate(-5.8, -37.6, 0.85, {
    color: '#ffd166', label: 'The moon mirror',
    prompt: () => (g.bosses.vael && g.bosses.vael.done ? 'Step through the moon mirror to the Crooked House' : 'The moon mirror is dark until the duel is done'),
    enabled: () => !!(g.bosses.vael && g.bosses.vael.done)
  });
  void gateA; void gateC;

  const vaelModel = createVael(); vaelModel.position.set(0, 0, -36.2); vaelModel.rotation.y = 0; g.root.add(vaelModel);
  g.addBlockerCircle(0, -36.2, 0.85);
  const refs = vaelModel.userData;
  const halo = glowSprite('#ffe08a', 3.6, 0, 1.15); halo.position.set(0, 2.7, 0); vaelModel.add(halo);
  const kneelPrompt = g.addInteractable({
    x: 0, z: -36.2, radius: 4.4, tone: 'good',
    prompt: () => (g.bosses.vael && g.bosses.vael.active && g.bosses.vael.data.kneel > 0 ? 'Lower your staff — offer Sir Vael your hand' : null),
    enabled: () => !!(g.bosses.vael && g.bosses.vael.active && g.bosses.vael.data.kneel > 0),
    action: () => { if (g.bosses.vael && g.bosses.vael.active) g.finishBoss('soothed'); }
  });
  void kneelPrompt;

  function setDark(on) {
    if (on) {
      g.hemi.intensity = 0.24; g.sun.intensity = 0.2; g.rimA.intensity = 4; g.rimB.intensity = 4;
      if (g.scene.fog) { g.scene.fog.color.set('#05040f'); g.scene.fog.density = 0.044; }
    } else {
      g.hemi.intensity = baseHemi; g.sun.intensity = baseSun; g.rimA.intensity = baseRimA; g.rimB.intensity = baseRimB;
      if (g.scene.fog) { g.scene.fog.color.setHex(baseFogHex); g.scene.fog.density = baseFogD; }
    }
  }
  function kneel() {
    const b = g.bosses.vael; if (!b || !b.active) return;
    b.data.pips = 0; b.mercyPips = [true, true, true]; b.data.kneel = 6.5; setDark(false);
    g.toast('Sir Vael plants his sword and catches his breath. Press E beside him.', 'good', 4800);
    g.audio.sfx('ring'); g.fxBurst(0, 1.4, -36.2, '#ffe08a', 10, 0.7);
  }

  const boss = g.registerBoss({
    id: 'vael', name: 'Sir Vael', epithet: 'The Silver Knight', hp: 170, x: 0, z: -36.2, y: 0,
    hitRadius: 1.5, hitY: 1.5, hitH: 2.8, lockY: 4.2, tokens: 5, firstDelay: 2.0,
    arena: { x: 0, z: -32.6, r: 8.3 }, mercyLabel: 'Respect — lower your staff', mercyPips: [false, false, false],
    startText: 'Sir Vael raises his blade. Watch the red rings, and roll at the last moment.',
    intro: [
      { who: 'Sir Vael', text: 'Stop there, wizard. I know that walk. Left foot first, staff a little crooked, eyebrows apologising before the fight has even started.', cam: [2.8, 2.3, -31.6], look: [0, 1.6, -36.2] },
      { who: 'Pip', text: 'Have we met, sir?' },
      { who: 'Sir Vael', text: 'Every night for longer than I care to polish. Draw your staff, Pip Ambercap. Let us see if tonight is the night I finally get to go home.', cam: [-2.6, 2.1, -31.4], look: [0, 1.5, -34.6] }
    ],
    onStart: (b) => {
      b.data = { pips: 0, kneel: 0, pattern: 0 };
      b.mercyPips = [false, false, false]; b.phase = 1; setDark(false);
      setVaelVisor(vaelModel, false); halo.material.opacity = 0;
      refs.torso.rotation.x = 0; refs.head.rotation.x = 0; refs.torso.position.y = 1.02;
    },
    update: (b, dt, t, G) => {
      const a = G.actor; if (!a) return;
      refs.torso.position.y = 1.02 + Math.sin(t * 1.6) * 0.025;
      refs.cape.rotation.x = 0.08 + Math.sin(t * 1.3) * 0.04;
      refs.armR.rotation.z = 0.42 + Math.sin(t * 1.1) * 0.05;
      if (b.data.kneel > 0) {
        b.data.kneel -= dt;
        halo.material.opacity = 0.5 + 0.3 * Math.sin(t * 6);
        refs.torso.rotation.x = 0.2; refs.head.rotation.x = 0.24;
        if (b.data.kneel <= 0) {
          b.data.kneel = 0; b.mercyPips = [false, false, false]; halo.material.opacity = 0;
          refs.torso.rotation.x = 0; refs.head.rotation.x = 0; b.cooldown = 1.1; setDark(b.phase >= 3);
        }
        return;
      }
      halo.material.opacity = 0;
      if (b.cooldown > 0) return;
      const p2 = b.phase >= 2, p3 = b.phase >= 3;
      b.data.pattern++;
      if (b.data.pattern % 3 === 0) {
        // charge: red rings race along the line of Sir Vael's charge
        G.audio.sfx('telegraph'); G.toast('Sir Vael charges!', 'warn', 1300);
        const dx = a.x - b.x, dz = a.z - b.z, dl = Math.hypot(dx, dz) || 1;
        for (let i = 0; i < 4; i++) { const k = 2.4 + i * 2.0; G.spawnHazard({ x: b.x + dx / dl * k, z: b.z + dz / dl * k, r: 1.9, delay: 0.82 + i * 0.17, dmg: 12, owner: 'boss', color: '#ff5a4d' }); }
        refs.torso.rotation.x = 0.26; refs.armR.rotation.z = 0.16; refs.sword.rotation.x = -1.4;
      } else if (b.data.pattern % 3 === 1) {
        G.audio.sfx('telegraph');
        G.spawnHazard({ x: a.x, z: a.z, r: 2.5, delay: 1.05, dmg: 13, owner: 'boss', color: '#ff5a4d' });
        if (p2) G.spawnHazard({ x: a.x + (a.x - b.x) * 0.3, z: a.z + (a.z - b.z) * 0.3, r: 2.2, delay: 1.7, dmg: 11, owner: 'boss', color: '#ffb347' });
        if (p3) G.spawnHazard({ x: a.x + (a.x - b.x) * 0.3, z: a.z + (a.z - b.z) * 0.3, r: 2.0, delay: 2.2, dmg: 10, owner: 'boss', color: '#ff5a4d' });
        refs.torso.rotation.x = 0; refs.armR.rotation.z = 0.42; refs.sword.rotation.x = -1.4;
      } else if (p2) {
        // shield throw: a ring of red rings around Pip
        G.audio.sfx('telegraph'); G.toast('Sir Vael throws his shield!', 'warn', 1300);
        const n = p3 ? 8 : 6;
        for (let i = 0; i < n; i++) { const ang = i / n * Math.PI * 2; G.spawnHazard({ x: a.x + Math.cos(ang) * 2.7, z: a.z + Math.sin(ang) * 2.7, r: 1.8, delay: 0.95 + i * 0.05, dmg: 11, owner: 'boss', color: i % 2 ? '#ffb347' : '#ff5a4d' }); }
        G.spawnHazard({ x: a.x, z: a.z, r: 1.9, delay: 1.35, dmg: 11, owner: 'boss', color: '#ff5a4d' });
        refs.torso.rotation.x = 0; refs.armR.rotation.z = 0.42; refs.sword.rotation.x = 0.3;
      } else {
        G.audio.sfx('telegraph');
        const offs = [[0, 0], [1.7, 1.0], [-1.7, -1.0]];
        offs.forEach(([ox, oz], i) => G.spawnHazard({ x: a.x + ox, z: a.z + oz, r: 2.0, delay: 0.95 + i * 0.22, dmg: 11, owner: 'boss', color: i % 2 ? '#ffb347' : '#ff5a4d' }));
        refs.torso.rotation.x = 0; refs.armR.rotation.z = 0.42; refs.sword.rotation.x = 0.3;
      }
      b.cooldown = p3 ? 1.1 : p2 ? 1.3 : 1.8;
      b.data.pips = Math.min(3, (b.data.pips || 0) + 1);
      b.mercyPips = [0, 1, 2].map(i => i < b.data.pips);
      if (b.data.pips >= 3) kneel();
    },
    onPerfectDodge: (b, G) => {
      if (b.data.kneel > 0) return;
      b.data.pips = Math.min(3, (b.data.pips || 0) + 1);
      b.mercyPips = [0, 1, 2].map(i => i < b.data.pips);
      if (b.data.pips >= 3) kneel();
      void G;
    },
    onDamage: (b) => (b.data.kneel > 0 ? false : true),
    onHp: (b, G) => {
      if (b.phase < 2 && b.hp <= b.maxHp * 0.66) {
        b.phase = 2; G.audio.sfx('ring');
        G.toast('Sir Vael spins his shield. Watch for the ring of red rings!', 'warn', 3400);
      }
      if (b.phase < 3 && b.hp <= b.maxHp * 0.33) {
        b.phase = 3; setDark(true); setVaelVisor(vaelModel, false); G.audio.sfx('ring');
        G.toast('The meadow goes dark. Only two red eyes remain. Watch the rings!', 'warn', 4000);
      }
    },
    onFinish: async (b, mode, G) => {
      setDark(false);
      s.flags.r1done = true;
      if (!s.completedRealms.includes('realm1')) s.completedRealms.push('realm1');
      G.markMet('vael');
      setVaelVisor(vaelModel, mode === 'soothed');
      halo.material.opacity = 0; refs.torso.rotation.x = 0; refs.head.rotation.x = 0;
      if (mode === 'soothed') {
        await G.cutscene([
          { who: 'Narrator', text: 'Sir Vael plants his sword in the grass and lets his shield fall. For a long moment he simply breathes.', cam: [2.4, 2.0, -32.6], look: [0, 1.5, -36.2] },
          { who: 'Sir Vael', text: 'You lowered your staff. Nobody has ever lowered their staff.' },
          { who: 'Pip', text: 'You looked tired. I thought you might like to stop.' },
          { who: 'Narrator', text: 'He lifts his visor. Underneath is a tired, human face, with a red dent across the nose where the steel has rested for years.' },
          { who: 'Sir Vael', text: 'Vael. Just Vael. I had a house once, with a red door. I think I should like to see if it is still there. When the tournament lets me go.' },
          { who: 'Pip', text: 'Then we shall both try to remember what we are owed.' },
          { who: 'Sir Vael', text: 'Take this, before I change my mind. A knight\'s favour: the trick of stepping sideways through the dark. You will find it useful where there is no floor.' },
          { who: 'Narrator', text: 'He touches two fingers to your forehead. The night tilts, and for a heartbeat you are standing just beside yourself.' }
        ]);
      } else {
        await G.cutscene([
          { who: 'Narrator', text: 'Sir Vael\'s sword spins away into the grass. He sits down rather heavily, and laughs — a rusty, surprised sound.', cam: [2.4, 2.0, -32.6], look: [0, 1.5, -36.2] },
          { who: 'Sir Vael', text: 'Well struck, Pip Ambercap. The same crooked staff, the same apologising eyebrows, and still I fall for it.' },
          { who: 'Pip', text: 'You fought well. I am sorry.' },
          { who: 'Sir Vael', text: 'Do not be. A duel is a conversation with clearer rules. Take my favour: step sideways through the dark. You will need it where there is no floor.' }
        ]);
      }
      G.learnSpell('moonstep');
      G.setCheckpoint(0, -30.0, true);
      G.toast('The moon mirror at the edge of the tourney ground is awake.', 'gold', 4400);
      G.saveGame();
    }
  });
  void boss;

  g.addInteractable({
    x: 0, z: -35.0, radius: 3.6,
    prompt: () => (g.bosses.vael && g.bosses.vael.done ? 'Talk to Sir Vael' : 'Duel Sir Vael, the Silver Knight'),
    enabled: () => !(g.bosses.vael && g.bosses.vael.active),
    action: () => { if (g.bosses.vael && g.bosses.vael.done) g.npcTalk('vael'); else g.startBoss('vael'); }
  });

  // ----- Realm I mechanics: Moon gaze, arches, mirrors, secret path, firefly and Nib
  let gazePhase = 'calm', gazeT = 8.5, gazeStrike = 0.55, standT = 0;
  g.worldHooks.r1Get = () => ({
    gazePhase, gazeT: +gazeT.toFixed(2), standT: +standT.toFixed(2), mirrors: !!s.flags.r1Mirrors, mirrorA: s.flags.r1MirrorA || 0, mirrorB: s.flags.r1MirrorB || 0,
    flowersLit: meadowFlowers.filter(f => f.userData.glow && f.userData.glow.visible).length, flowers: meadowFlowers.length, arches: arches.length,
    secretPath: !!s.flags.r1SecretPath, fireflyCaught: !!s.flags.r1FireflyCaught, fireflyReturned: !!s.flags.r1FireflyReturned, nibGift: !!s.flags.r1NibGift
  });
  g.worldHooks.r1SetGaze = (v) => { if (v === 'look') { gazePhase = 'look'; gazeT = 4.2; gazeStrike = 0.2; if (!s.flags.r1Mirrors) for (const f of meadowFlowers) f.userData.setLit(false); } else { gazePhase = 'calm'; gazeT = typeof v === 'number' ? v : 8.5; for (const f of meadowFlowers) f.userData.setLit(true); } };
  g.addTicker((dt, t) => {
    const a = g.actor, bossOn = !!(g.bosses.vael && g.bosses.vael.active), aligned = !!s.flags.r1Mirrors;
    if ((bossOn || s.flags.r1done) && gazePhase === 'look') { gazePhase = 'calm'; gazeT = 8.5; for (const f of meadowFlowers) f.userData.setLit(true); }
    for (const m of mirrors) {
      const target = m.baseYaw + (aligned ? 1 : (s.flags[m.id] || 0)) * Math.PI / 2; m.grp.rotation.y += (target - m.grp.rotation.y) * Math.min(1, dt * 7);
      const facesPath = aligned || s.flags[m.id] === 1; m.face.material.opacity = facesPath ? 0.95 : 0.72; m.gl.material.opacity = facesPath ? 0.52 : 0.34;
    }
    firefly.position.set(8.2 + Math.sin(t * 1.7) * 0.55, 1.55 + Math.sin(t * 3.1) * 0.22 + (s.flags.r1FireflyCaught ? 3 : 0), -4.6 + Math.cos(t * 1.3) * 0.45);
    if (nib.userData) { if (nib.userData.body) nib.userData.body.position.y = Math.sin(t * 2.1) * 0.03; if (nib.userData.head) nib.userData.head.rotation.z = Math.sin(t * 1.3) * 0.06; }
    // secret path: stand still on the pale ring
    if (a && !s.flags.r1SecretPath) {
      const still = Math.hypot(a.x - secretSpot.x, a.z - secretSpot.z) < 1.45 && a.grounded && (a.moveAmt || 0) < 0.06;
      standT = still ? standT + dt : Math.max(0, standT - dt * 2.2);
      const k = Math.min(1, standT / 2.6); secretRingMat.opacity = 0.32 + 0.42 * k + 0.07 * Math.sin(t * 4); secretGlow.material.opacity = 0.22 + 0.38 * k;
      if (standT >= 2.6) {
        s.flags.r1SecretPath = true; for (const st of secretStones) st.visible = true;
        g.audio.sfx('star'); g.fxBurst(secretSpot.x, 0.9, secretSpot.z, '#cfe2ff', 12, 0.8); g.toast('A secret path of moonlight appears.', 'gold', 3400); g.saveGame();
      }
    } else if (s.flags.r1SecretPath) { secretRingMat.opacity = 0.22; secretGlow.material.opacity = 0.2; }
    // stone arch rings: bright while the Moon looks
    const inArch = !!(a && arches.find(ar => Math.hypot(a.x - ar.x, a.z - ar.z) < ar.r));
    for (const ar of arches) { const here = !!(a && Math.hypot(a.x - ar.x, a.z - ar.z) < ar.r); ar.ringMat.opacity = gazePhase === 'look' ? (here ? 0.86 : 0.34 + 0.2 * Math.abs(Math.sin(t * 5))) : 0.22; }
    // the Moon's gaze
    if (a && !bossOn && !s.flags.r1done) {
      if (gazePhase === 'calm') {
        gazeT -= dt;
        if (gazeT <= 0) {
          gazePhase = 'look'; gazeT = 4.2; gazeStrike = 0.55; g.audio.sfx('telegraph');
          if (!aligned) { for (const f of meadowFlowers) f.userData.setLit(false); g.toast('The Moon looks at the meadow. Hide under a stone arch!', 'warn', 3600); }
          else g.toast('The mirrors turn the Moon\'s gaze aside. The flowers stay open.', 'good', 3000);
        }
      } else {
        gazeT -= dt;
        if (!aligned) {
          gazeStrike -= dt;
          if (gazeStrike <= 0) {
            gazeStrike = 1.45;
            if (!inArch) { g.audio.sfx('telegraph'); g.fxRing(a.x, a.y + 0.15, a.z, '#bfe9ff', 0.35, 2.6, 0.4, 0.9); g.fxBurst(a.x, a.y + 1.3, a.z, '#cfe8ff', 8, 0.6); g.damagePlayer(8, {}); }
            else g.toast('The arch hides you from the Moon\'s eye.', '', 1500);
          }
        }
        if (gazeT <= 0) {
          gazePhase = 'calm'; gazeT = aligned ? 12.5 : 8.5; for (const f of meadowFlowers) f.userData.setLit(true);
          if (!aligned) g.toast('The Moon looks away. The flowers open again.', '', 2400);
        }
      }
    }
  });

  // ----- idle animation & lantern flicker
  g.addTicker((dt, t) => {
    const b = g.bosses.vael;
    if (b && b.active) return;
    refs.torso.position.y = Math.sin(t * 1.4) * 0.02;
    refs.cape.rotation.x = 0.08 + Math.sin(t * 1.2) * 0.04;
    refs.armR.rotation.z = 0.42 + Math.sin(t * 0.9) * 0.05;
    refs.head.rotation.y = Math.sin(t * 0.6) * 0.08;
    halo.material.opacity = 0;
    for (const l of lamps) if (l.lit && l.group && l.group.userData.light) l.group.userData.light.intensity = 8 + Math.sin(t * 7 + l.x) * 1.2;
    barrierGrp.children.forEach((c, i) => { c.rotation.z = Math.sin(t * 0.7 + i) * 0.02; });
  });

  return {
    playerStart: { x: 0, y: 0, z: 21.8, ry: Math.PI }, chapterKey: 'realm1',
    onEnter: async (G2) => {
      setDark(false);
      if (!s.flags.r1Seen) {
        s.flags.r1Seen = true; G2.saveGame();
        await G2.cutscene([
          { who: 'Narrator', text: 'Moonflower Meadows opens like a held breath: teal grass, gold lanterns, and moths the size of teacups minding their own business.', cam: [0, 7.2, 30.0], look: [0, 2.0, 6.0] },
          { who: 'Pip', text: 'A meadow. How pleasant. Nothing here has ever tried to eat anyone, I am sure.' },
          { who: 'Narrator', text: 'Somewhere south, past a pond of sleeping lanterns, someone in silver armour is waiting very patiently.' }
        ]);
      }
      if (G2.bosses.vael && G2.bosses.vael.done) setVaelVisor(vaelModel, G2.bosses.vael.resolvedMode === 'soothed');
    },
    onRespawn: () => { setDark(false); halo.material.opacity = 0; refs.torso.rotation.x = 0; refs.head.rotation.x = 0; }
  };
}
