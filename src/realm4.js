// Realm IV — The Biting Garden: trellis seals, frightened seedlings, and a mother who is only defending her children.
import * as THREE from 'three';
import { paint, basic, M, G, GEO, glowSprite, starSprite, signBoard } from './art.js';
import { createTree } from './props.js';
import { createRootQueen } from './models.js';
import { addIsle, tree, rock, crystals, flower, lamp, starsAt, addQuestNpc, crate, barrel, banner } from './scene_kit.js';
import { createTrellisSeal, createChimeCrystal, createSeedlingPod, createScreamingBloom } from './props.js';

const PAL4 = {
  sky1: '#1a0614', sky2: '#4a0f2a', sky3: '#a3263f', sky4: '#ffb36b', seed: 41, fog: '#2a0a1e', fogDensity: 0.011,
  rock: '#3a1a2c', rock2: '#5c2438', crystal: '#b8ff38',
  hemiSky: '#ffb0a0', hemiGround: '#2a0f1e', hemiI: 1.25, sun: '#ffe0c0', sunI: 2.3, rimA: '#ff5c6e', rimB: '#b8ff38'
};

export function buildRealm4(g) {
  const s = g.state;
  g.beginWorld('realm4', PAL4, { theme: 'realm4', camYaw: 0, camPitch: 0.84 });

  // ----- the garden terraces
  addIsle(g, 0, 17, 9.5, PAL4, 'garden', { crystals: ['#b8ff38', '#ff5c6e'] });
  addIsle(g, 0, 3, 12.0, PAL4, 'garden', { visY: -0.05, crystals: ['#b8ff38', '#ffb36b'] });
  addIsle(g, 0, -14, 10.0, PAL4, 'garden', { visY: -0.1, crystals: ['#ff5c6e', '#b8ff38'] });
  banner(g, 'THE BITING GARDEN', 0, 2.6, 24.0, { w: 3.4, h: 0.8, bg: '#3a1020' });

  // ----- A: the garden gate
  addQuestNpc(g, 'radish', { ry: 0.35 });
  tree(g, 'twisted', -6.4, 21.0, 1.0, 0.5, { leaf: '#4d8f3a', leaf2: '#8a2f4a', blossomColor: '#ff5c6e' });
  tree(g, 'twisted', 6.6, 20.2, 0.95, 2.2, { leaf: '#4d8f3a', leaf2: '#8a2f4a', blossomColor: '#ffb36b' });
  tree(g, 'bramble', -7.8, 13.2, 0.9, 1.2);
  tree(g, 'bramble', 7.8, 14.0, 0.85, 2.6);
  rock(g, -2.6, 24.0, 0.8, '#3a1a2c', 3); rock(g, 8.4, 18.2, 0.6, '#4a2236', 5);
  crystals(g, '#b8ff38', -8.8, 18.0, 0.6); crystals(g, '#ff5c6e', 8.8, 22.2, 0.55);
  for (const [x, z, c] of [[-4.2, 19.2, '#ffb7d1'], [4.4, 22.6, '#ffe9a8'], [-7.2, 15.4, '#f0c8ff'], [6.2, 16.4, '#ffb7d1']]) flower(g, x, z, c, '#ffe9a8', true, 1.0);
  for (const [x, z, c] of [[-6.2, 20.4, '#ffb36b'], [6.4, 19.6, '#ff5c6e'], [-2.4, 23.2, '#b8ff38'], [7.2, 13.4, '#ffb36b']]) lamp(g, c, x, z, Math.atan2(-x, 17 - z));
  starsAt(g, [[-6.2, 20.4], [6.4, 19.6], [-2.4, 23.2], [7.2, 13.4], [-4.8, 18.2], [4.2, 21.0]]);
  g.addCheckpointZone(0, 20.0, 2.2);
  g.addReturnGate(-6.8, 21.6, 2.1, { color: '#b8ff38', label: 'The moon mirror', prompt: 'Step back through the moon mirror to the Crooked House' });
  g.spawnEnemy('thornling', -4.5, 15.5, { key: 'r4thornA' });

  // ----- moonberries and hungry blooms
  const berryDefs = [{ flag: 'r4BerryA', x: -7.6, z: 18.0 }, { flag: 'r4BerryB', x: 5.2, z: 17.6 }, { flag: 'r4BerryC', x: 0.4, z: 22.8 }];
  for (const d of berryDefs) {
    const grp = new THREE.Group(); grp.position.set(d.x, 0, d.z); grp.visible = !s.flags[d.flag]; g.root.add(grp);
    M(grp, GEO.cyl(0.06, 0.08, 0.45, 5), paint('#4d8f3a', { rough: 0.5 }), [0, 0.22, 0]);
    for (const [ox, oy, oz] of [[0, 0.55, 0], [-0.16, 0.46, 0.05], [0.15, 0.47, -0.04]]) M(grp, GEO.ico(0.14, 1), paint('#ff7fb0', { style: 'crystal', rough: 0.3 }), [ox, oy, oz]);
    const gl = glowSprite('#ffb7d1', 1.3, 0.35, 0.9); gl.position.set(0, 0.55, 0); grp.add(gl);
    g.addInteractable({
      x: d.x, z: d.z, radius: 2.1, prompt: () => (s.flags[d.flag] ? 'Moonberry bush — picked' : 'Pick a moonberry'), enabled: () => !s.flags[d.flag],
      action: () => {
        s.flags[d.flag] = true; s.flags.r4Berries = (s.flags.r4Berries || 0) + 1; grp.visible = false; g.saveGame(); g.audio.sfx('note1'); g.fxBurst(d.x, 0.6, d.z, '#ffb7d1', 8, 0.5);
        g.toast(`Moonberry picked. You carry ${s.flags.r4Berries}. Feed a hungry bloom.`, 'good', 3200);
      }
    });
  }
  const feedBlooms = [];
  const hungryBloomDefs = [{ flag: 'r4BloomA', x: -3.2, z: 17.0 }, { flag: 'r4BloomB', x: 3.2, z: 17.0 }, { flag: 'r4BloomC', x: 0, z: 22.0 }];
  for (const d of hungryBloomDefs) {
    const grp = new THREE.Group(); grp.position.set(d.x, 0, d.z); g.root.add(grp);
    M(grp, GEO.cyl(0.13, 0.2, 1.0, 6), paint('#3f7a46', { rough: 0.45 }), [0, 0.5, 0]);
    const head = new THREE.Group(); head.position.set(0, 1.05, 0); grp.add(head);
    const petals = [];
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2; const petal = M(head, GEO.cone(0.22, 0.62, 5), paint(i % 2 ? '#ff7a9a' : '#ff9b63', { rough: 0.4 }), [Math.cos(a) * 0.34, 0.06, Math.sin(a) * 0.34], { rz: -Math.cos(a) * 0.95, rx: Math.sin(a) * 0.95 });
      petals.push(petal);
    }
    M(head, GEO.ico(0.28, 1), paint('#b8ff38', { style: 'crystal', rough: 0.3 }), [0, 0.08, 0]);
    const gl = glowSprite('#ffb7d1', 1.9, 0.25, 0.9); gl.position.set(0, 1.1, 0); grp.add(gl);
    const bloom = { grp, head, petals, gl, flag: d.flag }; feedBlooms.push(bloom);
    g.addInteractable({
      x: d.x, z: d.z, radius: 2.4, tone: 'good',
      prompt: () => (s.flags[d.flag] ? 'The fed bloom purrs softly' : 'Feed the hungry bloom (needs a moonberry)'),
      action: async () => {
        if (s.flags[d.flag]) { g.toast('The bloom hums, full and sleepy.', '', 2600); return; }
        if ((s.flags.r4Berries || 0) <= 0) { g.toast('The bloom sniffs your pockets and sulks. Find a moonberry first.', 'warn', 3200); return; }
        s.flags.r4Berries -= 1; s.flags[d.flag] = true; g.saveGame(); g.addTokens(1); g.audio.sfx('soothe'); g.fxBurst(d.x, 1.2, d.z, '#ffb7d1', 12, 0.7);
        const n = hungryBloomDefs.filter(q => s.flags[q.flag]).length;
        if (n >= 3 && !s.flags.r4BloomsFed) { s.flags.r4BloomsFed = true; g.addTokens(2); g.saveGame(); g.toast('All three blooms are fed. They close their mouths and sing softly. (+2 tokens)', 'gold', 4600); }
        else g.toast(`The bloom eats from your hand. (${n}/3 fed)`, 'good', 3000);
      }
    });
  }

  // ----- spore puff gliding
  let glideT = 0;
  const puff = new THREE.Group(); puff.position.set(4.2, 0, 12.8); g.root.add(puff);
  M(puff, GEO.cyl(0.3, 0.44, 1.05, 8), paint('#ffe9c4', { rough: 0.6 }), [0, 0.52, 0]);
  M(puff, GEO.ico(0.92, 2), paint('#c46a9a', { rough: 0.4 }), [0, 1.22, 0], { sy: 0.45 });
  for (const [ox, oz, s2] of [[0.35, 0.25, 0.17], [-0.3, 0.3, 0.12], [0.05, -0.42, 0.14]]) M(puff, GEO.ico(s2, 1), paint('#ffe9a8', { rough: 0.5 }), [ox, 1.48, oz]);
  const puffGl = glowSprite('#ffb7d1', 2.6, 0.36, 0.9); puffGl.position.set(0, 1.2, 0); puff.add(puffGl);
  const glideGl = glowSprite('#ffd6e8', 1.8, 0, 0.9); glideGl.position.set(0, 0.3, 0); g.root.add(glideGl);
  g.addInteractable({
    x: 4.2, z: 12.8, radius: 2.4, prompt: () => (glideT > 0 ? 'The spore puff is refilling' : 'Ride the spore puff and glide'), enabled: () => glideT <= 0,
    action: () => {
      const a = g.actor; if (!a) return; glideT = 7.5; a.vy = 10.5; a.grounded = false; g.audio.sfx('jump'); g.fxBurst(4.2, 1.3, 12.8, '#ffd6e8', 14, 0.8);
      g.toast('Hold a direction to float on the spore puff. You drift down slowly.', 'good', 3800);
    }
  });

  // ----- the Hollow of Hats
  const hollow = new THREE.Group(); hollow.position.set(-8.6, 0, 4.8); g.root.add(hollow);
  M(hollow, GEO.cyl(0.9, 1.05, 0.8, 9), paint('#3a2030', { style: 'wood' }), [0, 0.4, 0]);
  for (const [ox, oz, oy, c, ry, rz] of [[0, 0, 0.95, '#8f6bff', 0.2, 0.15], [0.42, 0.2, 0.92, '#ff9b63', -0.4, -0.2], [-0.38, 0.26, 0.9, '#b8ff38', 0.6, 0.25], [0.08, -0.42, 0.92, '#ffb7d1', 1.5, -0.15], [-0.1, 0.05, 1.25, '#ffd166', 0.9, 0.1]]) {
    M(hollow, GEO.cone(0.3, 0.62, 7), paint(c, { rough: 0.45 }), [ox, oy + 0.31, oz], { ry, rz });
    M(hollow, GEO.cyl(0.46, 0.48, 0.06, 10), paint(c, { rough: 0.45 }), [ox, oy, oz], { ry });
  }
  const hollowGl = glowSprite('#ffb7d1', 2.4, 0.3, 0.9); hollowGl.position.set(0, 1.4, 0); hollow.add(hollowGl);
  g.addBlockerCircle(-8.6, 4.8, 1.0);
  g.addInteractable({
    x: -8.2, z: 5.6, radius: 2.6, prompt: () => (s.flags.r4Hollow ? 'Look at the Hollow of Hats' : 'Look into the Hollow of Hats'),
    action: async () => {
      if (s.flags.r4Hollow) { g.toast('Every hat in the hollow is humming a different tune.', '', 2800); return; }
      s.flags.r4Hollow = true; g.addTokens(2); g.saveGame(); g.audio.sfx('hat'); g.fxBurst(-8.6, 1.5, 4.8, '#ffb7d1', 12, 0.7);
      await g.dialogue([['Narrator', 'Behind the roots is a hollow filled with hats. Every one has a small tooth-mark in the brim.'], ['Pip', 'They were all someone\'s favourite once.'], ['Narrator', 'You straighten the smallest hat. Two moon tokens were tucked inside it.']]);
    }
  });

  // ----- B: the wide garden
  const fern = new THREE.Group(); fern.position.set(-10.1, 0, 8.6); g.root.add(fern);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.3; M(fern, GEO.cone(0.16, 1.5, 5), paint(i % 2 ? '#3f7a46' : '#4d8f3a', { rough: 0.4 }), [Math.cos(a) * 0.4, 0.75, Math.sin(a) * 0.4], { rz: -Math.cos(a) * 0.8, rx: Math.sin(a) * 0.8 }); }
  banner(g, 'WEST FERN', -10.1, 2.2, 8.6, { w: 1.8, h: 0.5, bg: '#3a1020' });
  tree(g, 'twisted', -8.4, 10.2, 1.05, 0.3, { leaf: '#4d8f3a', leaf2: '#8a2f4a', blossomColor: '#ff5c6e' });
  tree(g, 'twisted', 8.6, 8.0, 0.95, 2.4, { leaf: '#4d8f3a', leaf2: '#8a2f4a', blossomColor: '#ffb36b' });
  tree(g, 'bramble', -7.6, -2.4, 0.9, 1.1);
  tree(g, 'bramble', 7.4, -3.6, 0.85, 2.9);
  tree(g, 'mushroom', -4.2, 11.2, 0.7, 0.2, { blocker: false, leaf: '#a13a6e' });
  rock(g, 9.2, 2.4, 0.7, '#3a1a2c', 7); rock(g, -9.4, 1.2, 0.6, '#4a2236', 9);
  crystals(g, '#b8ff38', 6.2, 10.2, 0.6); crystals(g, '#ff5c6e', -6.4, 6.2, 0.55);
  for (const [x, z, c] of [[-5.2, 8.6, '#ffb7d1'], [5.4, 6.2, '#ffe9a8'], [-6.8, -4.6, '#f0c8ff'], [6.6, -5.2, '#ffb7d1'], [0.8, 2.2, '#ffe9a8']]) flower(g, x, z, c, '#ffe9a8', true, 1.0);
  for (const [x, z, c] of [[-8.4, 9.6, '#ffb36b'], [8.6, 7.4, '#ff5c6e'], [-7.6, -2.4, '#b8ff38'], [7.4, -3.6, '#ffb36b'], [0.6, 10.8, '#ff5c6e'], [-2.6, 8.0, '#b8ff38']]) lamp(g, c, x, z, Math.atan2(-x, 3 - z));
  starsAt(g, [[-8.4, 9.6], [8.6, 7.4], [-7.6, -2.4], [7.4, -3.6], [0.6, 10.8], [-2.6, 8.0], [-4.2, 5.2], [4.6, -1.2]]);
  g.addCollectibles([{ type: 'drawing', index: 3, x: -9.0, y: 1.35, z: 0.5 }]);
  g.addCheckpointZone(0, 6.0, 2.2);
  g.addCheckpointZone(0, -4.0, 2.2);
  g.spawnEnemy('skullflower', -4.6, 5.2, { key: 'r4skullA' });
  g.spawnEnemy('skullflower', 5.2, 1.2, { key: 'r4skullB' });
  g.spawnEnemy('briarling', 2.2, 8.4, { key: 'r4briar' });

  // ----- the trellis seals: ring a chime, Echo it into the seal
  const barrier = g.addBlockerRect(0, -6.5, 16, 1.4);
  const barrierGrp = new THREE.Group(); g.root.add(barrierGrp);
  for (let i = 0; i < 4; i++) { const t = createTree('bramble', { scale: 0.9 }); t.position.set(-7.0 + i * 4.6, 0, -6.5); t.rotation.y = i * 0.9; barrierGrp.add(t); }
  let opened = !!s.flags.r4BarrierOpen;
  if (opened) { barrier.active = false; barrierGrp.visible = false; }
  g._lastChime = -1;
  const sealOpen = [false, false, false];
  const sealGroups = [];
  const sealBlockers = [];
  function openSeal(i) {
    if (sealOpen[i]) return;
    sealOpen[i] = true; sealGroups[i].visible = false; if (sealBlockers[i]) sealBlockers[i].active = false;
    g.audio.sfx('gate'); g.fxBurst(-4.6 + i * 4.6, 1.4, -6.5, '#b8ff38', 10, 0.7);
    g.toast('The trellis seal opens with a sound like a held breath.', 'good', 2600);
    if (sealOpen.every(Boolean)) {
      opened = true; s.flags.r4BarrierOpen = true; barrier.active = false; barrierGrp.visible = false;
      g.audio.sfx('gate'); g.fxBurst(0, 1.4, -6.5, '#b8ff38', 18, 1.0);
      g.toast('The bramble wall lets go. The Root Queen\'s clearing is open.', 'good', 4400);
      g.setCheckpoint(0, -4.6, true); g.saveGame();
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = -4.6 + i * 4.6;
    const seal = createTrellisSeal(); seal.position.set(x, 0, -6.5); seal.rotation.y = 0.1; barrierGrp.add(seal); sealGroups.push(seal);
    sealBlockers.push(g.addBlockerCircle(x, -6.5, 0.7));
    const chime = createChimeCrystal(); chime.position.set(x + 1.0, 0, -5.2); g.root.add(chime);
    g.addInteractable({
      x: x + 1.0, z: -5.2, radius: 2.2, prompt: 'Ring the chime crystal',
      enabled: () => !sealOpen[i],
      action: () => { g._lastChime = i; g.audio.sfx('note' + i); g.fxBurst(x + 1.0, 1.4, -5.2, '#ffd166', 6, 0.5); g.toast('The crystal rings. Echo it into the trellis seal beside it.', '', 3200); }
    });
    g.addSpellTarget({
      spell: 'echo', x, z: -6.5, radius: 3.2, label: 'Echo the chime into the trellis seal',
      enabled: () => !sealOpen[i] && g._lastChime === i,
      action: () => { openSeal(i); }
    });
  }
  if (opened) { sealOpen.fill(true); for (const b of sealBlockers) if (b) b.active = false; }
  banner(g, 'THE TRELLIS SEALS', 0, 2.2, -4.8, { w: 2.9, h: 0.7, bg: '#3a1020' });

  // ----- C: the Root Queen's clearing
  const queen = createRootQueen(); queen.position.set(0, 0, -18.5); queen.rotation.y = 0.02; g.root.add(queen);
  g.addBlockerCircle(0, -18.5, 1.0);
  const refs = queen.userData;
  const halo = glowSprite('#ffe08a', 4.0, 0, 1.15); halo.position.set(0, 3.2, 0); queen.add(halo);
  const podDefs = [[-5.6, -12.0], [5.6, -12.0], [0, -20.8]];
  const pods = []; const podCalm = [false, false, false];
  function calmPod(i) {
    if (podCalm[i]) return;
    podCalm[i] = true; pods[i].userData.setCalm(true); g.audio.sfx('soothe'); g.fxBurst(podDefs[i][0], 1.2, podDefs[i][1], '#b8ff38', 8, 0.6);
    g.toast('The seedling uncurls and goes back to sleep.', 'good', 2600);
    const b = g.bosses.rootqueen;
    if (b && b.active && podCalm.every(Boolean)) {
      b.data.pause = 6.5;
      g.toast('The Root Queen lowers her arms. Press E beside her to show her your empty hands.', 'good', 4800);
      g.audio.sfx('ring');
    }
  }
  for (let i = 0; i < 3; i++) {
    const [x, z] = podDefs[i]; const pod = createSeedlingPod(); pod.position.set(x, 0, z); pod.rotation.y = i * 1.4; g.root.add(pod); pods.push(pod);
    g.addBlockerCircle(x, z, 0.55);
    g.addInteractable({ x, z, radius: 2.6, tone: 'good', prompt: 'Hum to the frightened seedling', enabled: () => !podCalm[i], action: () => calmPod(i) });
    g.addSpellTarget({ spell: 'lullaby', x, z, radius: 3.0, label: 'Sing the seedling to sleep', enabled: () => !podCalm[i], action: () => calmPod(i) });
  }
  for (const [x, z, c] of [[-7.4, -14.2, '#ffb36b'], [7.2, -14.6, '#ff5c6e'], [-6.2, -22.2, '#b8ff38'], [6.4, -22.6, '#ffb36b']]) lamp(g, c, x, z, Math.atan2(-x, -14 - z));
  for (const [x, z, c] of [[-8.2, -18.0, '#f0c8ff'], [8.0, -18.4, '#ffe9a8'], [-4.2, -24.0, '#ffb7d1'], [4.4, -24.2, '#cfe0ff']]) flower(g, x, z, c, '#ffe9a8', true, 1.0);
  g.addCheckpointZone(0, -11.0, 2.2);
  g.addReturnGate(6.8, -20.6, -0.80, {
    color: '#b8ff38', label: 'The moon mirror',
    prompt: () => (g.bosses.rootqueen && g.bosses.rootqueen.done ? 'Step through the moon mirror to the Crooked House' : 'The moon mirror is dark until the Root Queen is at peace'),
    enabled: () => !!(g.bosses.rootqueen && g.bosses.rootqueen.done)
  });

  function showEmptyHands() {
    const b = g.bosses.rootqueen; if (!b || !b.active || b.data.pause <= 0) return;
    g.finishBoss('soothed');
  }
  g.addInteractable({
    x: 0, z: -18.5, radius: 4.4, tone: 'good',
    prompt: () => (g.bosses.rootqueen && g.bosses.rootqueen.active && g.bosses.rootqueen.data.pause > 0 ? 'Show the Root Queen your empty hands' : null),
    enabled: () => !!(g.bosses.rootqueen && g.bosses.rootqueen.active && g.bosses.rootqueen.data.pause > 0),
    action: showEmptyHands
  });

  const boss = g.registerBoss({
    id: 'rootqueen', name: 'The Root Queen', epithet: 'Mother of the Skull Flowers', hp: 220, x: 0, z: -18.5, y: 0,
    hitRadius: 1.8, hitY: 1.7, hitH: 3.2, lockY: 4.8, tokens: 7, firstDelay: 2.0,
    arena: { x: 0, z: -14.5, r: 8.6 }, mercyLabel: 'Empty hands — calm the seedlings', mercyPips: [false, false, false],
    startText: 'The Root Queen spreads her branches. Calm the three seedlings, or fight a mother in her own garden.',
    intro: [
      { who: 'The Root Queen', text: 'You walk through my garden as if you have done it before. You have. You stepped over that root the same way. Twice.', cam: [2.8, 2.6, -11.4], look: [0, 2.0, -18.5] },
      { who: 'Pip', text: 'I am sorry about the flowers.' },
      { who: 'The Root Queen', text: 'You did not hurt them. You only woke them. They bite because they are frightened. Everything small bites when it is frightened.', cam: [-2.6, 2.4, -11.2], look: [0, 1.8, -18.5] }
    ],
    onStart: (b) => {
      b.data = { pause: 0, pattern: 0, phase2: false };
      b.mercyPips = podCalm.map(c => !!c); b.phase = 1; halo.material.opacity = 0;
      refs.body.rotation.z = 0;
      if (podCalm.every(Boolean)) {
        b.data.pause = 6.5; g.audio.sfx('ring');
        g.toast('All three seedlings already sleep. The Root Queen lowers her arms — press E beside her to show your empty hands.', 'good', 4800);
      }
    },
    update: (b, dt, t, G) => {
      const a = G.actor; if (!a) return;
      refs.body.rotation.z = Math.sin(t * 0.9) * 0.03;
      refs.head.rotation.z = Math.sin(t * 0.7) * 0.05;
      refs.armL.rotation.z = -0.82 + Math.sin(t * 1.2) * 0.09;
      refs.armR.rotation.z = 0.82 - Math.sin(t * 1.2 + 0.5) * 0.09;
      if (refs.vines) refs.vines.rotation.y = Math.sin(t * 0.8) * 0.08;
      if (b.data.pause > 0) {
        b.data.pause -= dt;
        halo.material.opacity = 0.5 + 0.3 * Math.sin(t * 6);
        refs.armL.rotation.z = -0.4; refs.armR.rotation.z = 0.4;
        if (b.data.pause <= 0) { b.data.pause = 0; halo.material.opacity = 0; b.cooldown = 1.0; }
        return;
      }
      halo.material.opacity = 0;
      if (b.cooldown > 0) return;
      const p2 = b.data.phase2;
      b.data.pattern++;
      if (b.data.pattern % 2 === 1) {
        G.audio.sfx('telegraph');
        const n = p2 ? 4 : 3;
        for (let i = 0; i < n; i++) {
          const ang = Math.atan2(a.x - b.x, a.z - b.z) + (i - (n - 1) / 2) * 0.3;
          G.spawnOrb({ x: b.x, y: 2.2, z: b.z, tx: b.x + Math.sin(ang) * 12, ty: 1.0, tz: b.z + Math.cos(ang) * 12, speed: p2 ? 7.2 : 6.0, r: 0.32, dmg: 13, color: '#ff5c6e' });
        }
        b.cooldown = p2 ? 1.25 : 1.65;
      } else {
        G.audio.sfx('telegraph');
        G.spawnHazard({ x: a.x, z: a.z, r: 2.8, delay: 1.15, dmg: 14, owner: 'boss', color: '#ff5c6e' });
        G.spawnHazard({ x: a.x + 1.6, z: a.z - 1.2, r: 2.2, delay: 1.55, dmg: 12, owner: 'boss', color: '#b8ff38' });
        b.cooldown = p2 ? 1.35 : 1.8;
      }
      b.mercyPips = podCalm.map(c => !!c);
      if (podCalm.every(Boolean) && b.data.pause <= 0) {
        b.data.pause = 6.5;
        G.toast('The Root Queen lowers her arms. Press E beside her to show her your empty hands.', 'good', 4800);
        G.audio.sfx('ring');
      }
    },
    onDamage: (b, n, src, G) => {
      if (b.data.pause > 0) { b.data.pause = 0; halo.material.opacity = 0; G.toast('The Root Queen: “Do not touch me while my children are sleeping.”', 'warn', 2800); }
      return true;
    },
    onHp: (b, G) => {
      if (!b.data.phase2 && b.hp <= b.maxHp * 0.5) { b.data.phase2 = true; b.phase = 2; G.toast('The garden shivers. The Root Queen digs her roots in deeper.', 'warn', 3200); }
    },
    onFinish: async (b, mode, G) => {
      s.flags.r4done = true;
      if (!s.completedRealms.includes('realm4')) s.completedRealms.push('realm4');
      G.markMet('rootqueen'); halo.material.opacity = 0;
      if (mode === 'soothed') {
        await G.cutscene([
          { who: 'Narrator', text: 'The Root Queen looks at your empty hands for a long time. Then she folds her branches, slowly, like a door deciding to stay open.', cam: [2.6, 2.4, -12.4], look: [0, 2.0, -18.5] },
          { who: 'The Root Queen', text: 'You did not hurt them. You hummed, and they slept. Nobody has ever done that.' },
          { who: 'Pip', text: 'They were frightened. So was I.' },
          { who: 'The Root Queen', text: 'Every seed here is a forgotten thing. A name. A Tuesday. A song someone could not bear to finish. The first seedling was brought to me by a girl with starry pockets. She asked me to keep it safe until someone came back for it.' },
          { who: 'Pip', text: 'Did someone come back?' },
          { who: 'The Root Queen', text: 'You are standing on his foot.' },
          { who: 'Narrator', text: 'She presses a small, sleeping seed into your hand. It hums two notes, very softly, and goes still.' }
        ]);
      } else {
        await G.cutscene([
          { who: 'Narrator', text: 'The Root Queen sinks to her knees among her seedlings. She is not angry. She looks tired, and very old, and very green.', cam: [2.6, 2.4, -12.4], look: [0, 2.0, -18.5] },
          { who: 'The Root Queen', text: 'You fight like someone who has forgotten what he is fighting for. I know that look. I have worn it for years.' },
          { who: 'Pip', text: 'I am sorry. I did not want to hurt the garden.' },
          { who: 'The Root Queen', text: 'Then take this seed, and hum to it when it is frightened. The garden will remember you kindly. I will try to do the same.' }
        ]);
      }
      G.learnSpell('lullaby');
      G.setCheckpoint(0, -11.6, true);
      G.toast('The moon mirror in the clearing is awake.', 'gold', 4200);
      G.saveGame();
    }
  });
  void boss;

  g.addInteractable({
    x: 0, z: -17.2, radius: 3.4,
    prompt: () => (g.bosses.rootqueen && g.bosses.rootqueen.done ? 'Talk to the Root Queen' : 'Face the Root Queen'),
    enabled: () => !(g.bosses.rootqueen && g.bosses.rootqueen.active),
    action: () => { if (g.bosses.rootqueen && g.bosses.rootqueen.done) g.npcTalk('rootqueen'); else g.startBoss('rootqueen'); }
  });

  // ----- post-boss: two screaming blooms guard a hat and two stars
  const blooms = [];
  const bloomDefs = [[-6.8, -20.2], [-5.2, -17.6]];
  for (let i = 0; i < bloomDefs.length; i++) {
    const [x, z] = bloomDefs[i]; const bl = createScreamingBloom(); bl.position.set(x, 0, z); bl.rotation.y = i * 1.7; g.root.add(bl); blooms.push(bl);
    const blocker = g.addBlockerCircle(x, z, 0.7);
    g.addSpellTarget({ spell: 'lullaby', x, z, radius: 3.2, label: 'Sing the screaming bloom quiet', enabled: () => !bl.userData.quiet, action: () => { bl.userData.setQuiet(true); blocker.active = false; g.audio.sfx('soothe'); g.fxBurst(x, 1.4, z, '#9ff2d2', 8, 0.6); g.toast('The bloom closes its mouth and goes back to being a flower.', 'good', 2600); } });
  }
  g.addCollectibles([
    { type: 'hat', id: 'beesbonnet', x: -6.4, y: 1.35, z: -19.0, scale: 0.95 },
    { type: 'star', x: -7.4, y: 1.25, z: -18.2 }, { type: 'star', x: -5.6, y: 1.25, z: -21.0 }
  ]);

  g.addTicker((dt, t) => {
    const pa = g.actor;
    if (glideT > 0) {
      glideT -= dt;
      if (pa && !pa.grounded && pa.vy < -1.4) pa.vy = Math.min(-1.4, pa.vy + 21 * dt * 0.93);
    }
    if (pa) { glideGl.position.set(pa.x, pa.y + 0.4, pa.z); glideGl.material.opacity = glideT > 0 && !pa.grounded ? 0.4 + 0.15 * Math.sin(t * 8) : 0; }
    for (const bl of feedBlooms) {
      const fed = !!s.flags[bl.flag]; bl.head.rotation.y = fed ? 0 : Math.sin(t * 1.8 + bl.grp.position.x) * 0.15;
      bl.head.position.y = 1.05 + Math.sin(t * 1.5 + bl.grp.position.x) * 0.04; bl.gl.material.opacity = fed ? 0.5 + 0.15 * Math.sin(t * 3) : 0.24;
      bl.petals.forEach(p => { p.scale.setScalar(fed ? 1.22 : 0.82); });
    }
    puffGl.material.opacity = 0.24 + 0.12 * Math.sin(t * 2.6); hollowGl.material.opacity = 0.22 + 0.08 * Math.sin(t * 1.9);
    const b = g.bosses.rootqueen;
    if (!b || !b.active) {
      refs.body.rotation.z = Math.sin(t * 0.9) * 0.03;
      refs.head.rotation.z = Math.sin(t * 0.7) * 0.05;
      refs.armL.rotation.z = -0.82 + Math.sin(t * 1.2) * 0.09;
      refs.armR.rotation.z = 0.82 - Math.sin(t * 1.2 + 0.5) * 0.09;
      if (refs.vines) refs.vines.rotation.y = Math.sin(t * 0.8) * 0.08;
      halo.material.opacity = 0;
    }
    pods.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.2 + i) * 0.02; });
    blooms.forEach((bl, i) => { bl.rotation.z = Math.sin(t * 1.1 + i) * 0.02; });
    for (const l of g.lightables) if (l.lit && l.group && l.group.userData.light) l.group.userData.light.intensity = 8 + Math.sin(t * 7 + l.x) * 1.2;
  });

  return {
    playerStart: { x: 0, y: 0, z: 22.6, ry: Math.PI }, chapterKey: 'realm4',
    onEnter: async (G2) => {
      if (!s.flags.r4Seen) {
        s.flags.r4Seen = true; G2.saveGame();
        await G2.cutscene([
          { who: 'Narrator', text: 'The Biting Garden is beautiful in the way a mouth is beautiful: red, wet, and full of teeth. Every flower turns its head as you pass.', cam: [0, 7.2, 29.0], look: [0, 2.2, 5.0] },
          { who: 'Pip', text: 'I shall walk very politely. Nothing bites a polite wizard.' },
          { who: 'Narrator', text: 'A fern nibbles the hem of your robe, then pretends it did not.' }
        ]);
      }
    }
  };
}
