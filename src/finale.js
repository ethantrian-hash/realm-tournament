// Finale — The Face of the Moon: three faded things, one enormous face, and a wish.
import * as THREE from 'three';
import { paint, basic, M, G, GEO, glowSprite, starSprite, signBoard } from './art.js';
import { createMoon, createWrenShadow } from './models.js';
import { addIsle, tree, rock, crystals, flower, lamp, starsAt, crate, barrel, banner } from './scene_kit.js';
import { createFadedObject } from './props.js';
import * as C from './content.js';

const PALF = {
  sky1: '#071a2a', sky2: '#124a5c', sky3: '#3fa6a0', sky4: '#ffe9a8', seed: 61, fog: '#0e2a3a', fogDensity: 0.008,
  rock: '#1e3a4a', rock2: '#2e5a64', crystal: '#9ff2d2',
  hemiSky: '#b8fff0', hemiGround: '#12303a', hemiI: 1.3, sun: '#fff4d8', sunI: 2.4, rimA: '#ffc0cf', rimB: '#9ff2d2'
};

export function buildFinale(g) {
  const s = g.state;
  g.beginWorld('finale', PALF, { theme: 'finale', camYaw: 0, camPitch: 0.84 });

  // ----- the path to the Moon
  addIsle(g, 0, 17, 9.5, PALF, 'moon', { crystals: ['#9ff2d2', '#ffc0cf'] });
  addIsle(g, 0, 2, 10.5, PALF, 'moon', { visY: -0.05, crystals: ['#9ff2d2', '#ffe9a8'] });
  addIsle(g, 0, -14, 11.0, PALF, 'moon', { visY: -0.1, crystals: ['#ffc0cf', '#9ff2d2'] });
  banner(g, 'THE FACE OF THE MOON', -8.6, 2.6, 23.4, { w: 3.6, h: 0.8, bg: '#123a4a', ry: 0.55 });

  // ----- A: the quiet path
  tree(g, 'twisted', -6.4, 21.0, 1.0, 0.5, { leaf: '#4d9b8a', leaf2: '#7d6bb8', blossomColor: '#9ff2d2' });
  tree(g, 'twisted', 6.6, 20.2, 0.95, 2.2, { leaf: '#4d9b8a', leaf2: '#7d6bb8', blossomColor: '#ffc0cf' });
  tree(g, 'pine', -8.4, 13.6, 0.85, 0.4, { leaf: '#2a6b62', leaf2: '#3a8a7a' });
  tree(g, 'pine', 8.4, 14.2, 0.8, 2.6, { leaf: '#2a6b62', leaf2: '#3a8a7a' });
  rock(g, -2.6, 24.0, 0.8, '#1e3a4a', 3); rock(g, 8.4, 18.2, 0.6, '#2e5a64', 5);
  crystals(g, '#9ff2d2', -8.8, 18.0, 0.6); crystals(g, '#ffc0cf', 8.8, 22.2, 0.55);
  for (const [x, z, c] of [[-4.2, 19.2, '#ffb7d1'], [4.4, 22.6, '#ffe9a8'], [-7.2, 15.4, '#f0c8ff'], [6.2, 16.4, '#ffb7d1']]) flower(g, x, z, c, '#ffe9a8', true, 1.0);
  for (const [x, z, c] of [[-6.2, 20.2, '#9ff2d2'], [6.4, 19.4, '#ffc0cf'], [-2.2, 23.0, '#ffe9a8']]) lamp(g, c, x, z, Math.atan2(-x, 17 - z));
  starsAt(g, [[-6.2, 20.2], [6.4, 19.4], [0.4, 23.0]]);
  g.addCollectibles([{ type: 'hat', id: 'wrenscarf', x: -6.8, y: 1.35, z: 20.6, scale: 0.95 }]);
  g.addCheckpointZone(0, 20.0, 2.2);
  g.addReturnGate(-7.4, 22.0, 2.1, { color: '#9ff2d2', label: 'The moon mirror', prompt: 'Step back through the moon mirror to the Crooked House' });

  // ----- B: three faded things
  const fadedDefs = [
    { kind: 'kite', x: -6.4, z: 5.2, label: 'Remember the faded kite' },
    { kind: 'teacup', x: 6.2, z: 4.6, label: 'Remember the faded teacup' },
    { kind: 'bed', x: 0, z: -1.8, label: 'Remember the faded bed' }
  ];
  const faded = []; const restored = [false, false, false];
  const wall = g.addBlockerRect(0, -6.2, 16, 1.4);
  const wallGrp = new THREE.Group(); g.root.add(wallGrp);
  for (let i = 0; i < 7; i++) {
    const pane = M(wallGrp, GEO.plane(2.4, 3.0), basic('#b8c8ff', { mult: 0.8, opacity: 0.14, transparent: true, depthWrite: false, side: THREE.DoubleSide }), [-6.0 + i * 2.0, 1.5, -6.2], { ry: 0.1 * (i % 3 - 1), cast: false, recv: false });
    pane.renderOrder = 2;
    const gl = glowSprite('#9ff2d2', 2.6, 0.18, 1.0); gl.position.set(-6.0 + i * 2.0, 1.6, -6.2); wallGrp.add(gl);
  }
  function allRestored() { return restored.every(Boolean); }
  function openWall() {
    if (!allRestored()) return;
    wall.active = false; wallGrp.visible = false;
    if (!s.flags.finaleWallOpen) {
      s.flags.finaleWallOpen = true; g.saveGame();
      g.audio.sfx('gate'); g.fxBurst(0, 1.6, -6.2, '#9ff2d2', 18, 1.0);
      g.toast('The faded wall remembers its edges and opens.', 'good', 4400);
      g.setCheckpoint(0, -4.6, true);
    }
  }
  for (let i = 0; i < fadedDefs.length; i++) {
    const d = fadedDefs[i]; const obj = createFadedObject(d.kind); obj.position.set(d.x, 0, d.z); obj.rotation.y = i * 1.2; g.root.add(obj); faded.push(obj);
    if (s.flags['finaleRestored' + i]) { restored[i] = true; obj.userData.setRestored(true); }
    g.addSpellTarget({
      spell: 'remember', x: d.x, z: d.z, radius: 3.2, label: d.label, exclusive: false,
      enabled: () => !restored[i],
      action: () => {
        restored[i] = true; s.flags['finaleRestored' + i] = true; obj.userData.setRestored(true);
        g.audio.sfx('ring'); g.fxBurst(d.x, 1.2, d.z, '#ffc0cf', 10, 0.7);
        g.toast('The faded thing remembers its edges.', 'good', 2800);
        if (allRestored()) openWall();
        g.saveGame();
      }
    });
  }
  if (allRestored()) { wall.active = false; wallGrp.visible = false; s.flags.finaleWallOpen = true; }
  for (const [x, z, c] of [[-7.4, 8.4, '#9ff2d2'], [8.6, 7.2, '#ffc0cf'], [-7.6, -2.4, '#ffe9a8'], [7.4, -3.4, '#9ff2d2']]) lamp(g, c, x, z, Math.atan2(-x, 2 - z));
  for (const [x, z, c] of [[-5.2, 8.6, '#ffb7d1'], [5.4, 6.2, '#ffe9a8'], [-6.8, -4.6, '#f0c8ff'], [6.6, -5.2, '#ffb7d1']]) flower(g, x, z, c, '#ffe9a8', true, 1.0);
  starsAt(g, [[-7.4, 8.4], [8.6, 7.2], [-7.6, -2.4], [7.4, -3.4]]);
  g.addCollectibles([{ type: 'hat', id: 'remembering', x: -8.6, y: 1.35, z: -0.6, scale: 0.95 }]);
  g.addCheckpointZone(0, 6.0, 2.2);
  g.addCheckpointZone(0, -4.0, 2.2);
  g.spawnEnemy('lanternwisp', -3.2, 8.2, { key: 'fWispA' });
  g.spawnEnemy('maskrow', 4.8, 2.2, { key: 'fMaskA', illusion: true });
  const wren = createWrenShadow({ scale: 0.62 }); wren.position.set(0, 0, -4.2); wren.rotation.y = 0.2; wren.visible = false; g.root.add(wren);
  g.addInteractable({
    x: 0, z: -4.2, radius: 2.8, prompt: 'Talk to the small shadow',
    enabled: () => allRestored() && !!(g.bosses.moon && g.bosses.moon.done),
    action: () => g.npcTalk('wren')
  });

  // ----- C: the face of the Moon
  const skyMoon = createMoon({ scale: 6.5 }); skyMoon.position.set(0, 12.0, -38.0); skyMoon.rotation.y = 0.12; g.root.add(skyMoon);
  const moon = createMoon({ scale: 2.2 }); moon.position.set(0, 3.2, -21.5); moon.rotation.y = 0.02; g.root.add(moon);
  const refs = moon.userData;
  const halo = glowSprite('#ffe08a', 5.0, 0, 1.15); halo.position.set(0, 0, 0); moon.add(halo);
  for (const [x, z, c] of [[-6.4, -12.2, '#9ff2d2'], [6.2, -13.0, '#ffc0cf'], [-2.4, -21.2, '#ffe9a8']]) lamp(g, c, x, z, Math.atan2(-x, -14 - z));
  for (const [x, z, c] of [[-7.4, -17.2, '#ffb7d1'], [7.2, -17.6, '#ffe9a8'], [-5.6, -23.0, '#f0c8ff'], [5.4, -23.2, '#cfe0ff']]) flower(g, x, z, c, '#ffe9a8', true, 1.0);
  starsAt(g, [[-6.4, -12.2], [6.2, -13.0], [0.4, -23.0]]);
  g.addCheckpointZone(0, -11.0, 2.2);
  g.addReturnGate(6.8, -22.0, -0.78, {
    color: '#9ff2d2', label: 'The moon mirror',
    prompt: () => (g.bosses.moon && g.bosses.moon.done ? 'Step through the moon mirror to the Crooked House' : 'The moon mirror is dark until the wish is made'),
    enabled: () => !!(g.bosses.moon && g.bosses.moon.done)
  });
  g.spawnEnemy('lanternwisp', -4.2, -10.2, { key: 'fWispB' });
  g.spawnEnemy('maskrow', 4.8, -11.0, { key: 'fMaskB' });

  // ----- the Stair of Dreams and the quiet Bedroom
  const stairGlows = [];
  const stairGrp = new THREE.Group(); stairGrp.position.set(2.7, 0, 0); g.root.add(stairGrp);
  for (let i = 0; i < 5; i++) {
    const step = new THREE.Group(); step.position.set(0, 0.14 + i * 0.17, -7.0 - i * 0.78); stairGrp.add(step);
    M(step, GEO.box(1.5, 0.15, 0.6), paint('#2e6f78', { style: 'stone', rough: 0.4 }), [0, 0, 0]);
    M(step, GEO.box(1.36, 0.04, 0.48), paint(i % 2 ? '#9ff2d2' : '#ffc0cf', { style: 'crystal', rough: 0.3 }), [0, 0.1, 0]);
    const gl = glowSprite(i % 2 ? '#9ff2d2' : '#ffc0cf', 1.9, 0.34, 0.9); gl.position.set(0, 0.2, 0); step.add(gl); stairGlows.push(gl);
  }
  banner(g, 'STAIR OF DREAMS', 2.7, 3.0, -8.4, { w: 2.1, h: 0.5, bg: '#123a4a' });
  g.addInteractable({
    x: 2.7, z: -6.9, radius: 2.5, tone: 'good',
    prompt: () => (s.flags.finaleStairDone ? 'Rest on the Stair of Dreams' : 'Climb the Stair of Dreams'),
    enabled: () => !!(s.flags.finaleWallOpen && !(g.bosses.moon && g.bosses.moon.active)),
    action: async () => {
      if (s.flags.finaleStairDone) { g.toast('The dream steps hum under your boots.', '', 2600); return; }
      s.flags.finaleStairDone = true;
      if (g.actor) { g.actor.hp = Math.min(g.actor.maxHp, g.actor.hp + 30); g.actor.mp = Math.min(g.actor.maxMp, g.actor.mp + 30); }
      g.saveGame(); g.audio.sfx('ring'); g.fxBurst(2.7, 1.4, -8.2, '#9ff2d2', 14, 0.8);
      await g.dialogue([['Narrator', 'The Stair of Dreams rises under your boots, one soft step at a time.'], ['Dream', 'A kitchen with too many chairs. One of them is yours.'], ['Dream', 'An orchestra with one music stand empty. The rests are written in a child\'s hand.'], ['Dream', 'A market stall that sold drawings for nothing. A girl with stars in her pockets waves.'], ['Pip', 'I am coming. I am almost there.']]);
      g.toast('The dream steps steady you. Health and magic return.', 'good', 3200);
    }
  });

  const bedGrp = new THREE.Group(); bedGrp.position.set(-2.8, 0, -8.0); bedGrp.rotation.y = 0.34; g.root.add(bedGrp);
  M(bedGrp, GEO.box(1.55, 0.28, 2.3), paint('#3a2a4a', { style: 'wood' }), [0, 0.28, 0]);
  M(bedGrp, GEO.box(1.4, 0.26, 2.1), paint('#e8e0d0', { rough: 0.8 }), [0, 0.52, 0]);
  M(bedGrp, GEO.box(0.72, 0.16, 0.46), paint('#fff4e0', { rough: 0.9 }), [0, 0.72, -0.72]);
  M(bedGrp, GEO.box(1.42, 0.1, 1.15), paint('#5a8aa8', { rough: 0.7 }), [0, 0.69, 0.42]);
  for (const sx of [-0.7, 0.7]) for (const sz of [-1.05, 1.05]) M(bedGrp, GEO.box(0.12, 0.55, 0.12), paint('#2c1e38', { style: 'wood' }), [sx, 0.3, sz]);
  M(bedGrp, GEO.cyl(0.34, 0.34, 0.62, 8), paint('#4a3040', { style: 'wood' }), [1.12, 0.31, -0.78]);
  M(bedGrp, GEO.cyl(0.1, 0.13, 0.34, 8), basic('#ffe9a8', { opacity: 0.72, depthWrite: false }), [1.12, 0.8, -0.78]);
  const bedBottleGl = glowSprite('#ffe9a8', 2.1, 0.38, 0.95); bedBottleGl.position.set(1.12, 0.9, -0.78); bedGrp.add(bedBottleGl);
  banner(g, 'A QUIET BEDROOM', -2.8, 2.7, -8.9, { w: 2.4, h: 0.5, bg: '#123a4a' });
  g.addInteractable({
    x: -2.4, z: -7.2, radius: 2.5, tone: 'good',
    prompt: () => (s.flags.finaleBedroomDone ? 'Rest in the quiet bedroom' : 'Enter the quiet bedroom and open the bottle'),
    enabled: () => !!(s.flags.finaleWallOpen && !(g.bosses.moon && g.bosses.moon.active)),
    action: async () => {
      if (s.flags.finaleBedroomDone) { g.toast('The bedroom is warm. The bottle is empty and still glows.', '', 2800); return; }
      s.flags.finaleBedroomDone = true;
      if (g.actor) { g.actor.hp = g.actor.maxHp; g.actor.mp = g.actor.maxMp; g.actor.invulnT = Math.max(g.actor.invulnT || 0, 1.2); }
      g.saveGame(); g.audio.sfx('ring'); g.fxBurst(-2.8, 1.0, -8.0, '#ffe9a8', 14, 0.8);
      const lines = [
        ['Narrator', 'Behind the stair, a door you have not seen before opens on a small bedroom. Two beds. One is made. One is not.'],
        ['Pip', 'The bed is smaller than I remember. Or I am bigger.'],
        ['Narrator', 'On the nightstand waits a bottle of warm light. You open it. It smells of toast and rain on the roof.'],
        ['Pip', 'I did not forget you. I only could not carry you.'],
        ['Narrator', 'You drink the warm light. Health and magic return. The quiet room stays with you.']
      ];
      if (s.flags.r2JarOpened) lines.push(['Narrator', 'Far away, a jar you once let out raises its lid in a small salute.']);
      if (s.flags.r3Band && s.flags.r3SongDone) lines.push(['Narrator', 'Downstairs, the whole band plays the song you solved, soft as a heartbeat.']);
      await g.dialogue(lines);
      g.toast('The bottle of warm light fills your candle and bottle. You are ready for the Moon.', 'good', 3600);
    }
  });

  function rememberWithMoon() {
    const b = g.bosses.moon; if (!b || !b.active || b.data.memory <= 0) return;
    b.data.memories++; b.data.memory = 0; b.mercyPips = [0, 1, 2].map(i => i < b.data.memories);
    g.audio.sfx('note' + Math.min(3, b.data.memories - 1)); g.fxBurst(0, 3.2, -21.5, '#ffe08a', 10, 0.7);
    if (b.data.memories >= 3) { g.finishBoss('soothed'); return; }
    g.toast(b.data.memories === 1 ? 'The Moon: “Oh. You kept the small bed.”' : 'The Moon: “Two cups. You are remembering her on purpose. I did not think you could.”', 'good', 4400);
    b.cooldown = 1.3;
  }
  g.addInteractable({
    x: 0, z: -21.5, radius: 5.0, tone: 'good',
    prompt: () => (g.bosses.moon && g.bosses.moon.active && g.bosses.moon.data.memory > 0 ? 'Remember with the Moon' : null),
    enabled: () => !!(g.bosses.moon && g.bosses.moon.active && g.bosses.moon.data.memory > 0),
    action: rememberWithMoon
  });

  const boss = g.registerBoss({
    id: 'moon', name: 'The Moon', epithet: 'Host of the Tournament', hp: 260, x: 0, z: -21.5, y: 0,
    hitRadius: 2.4, hitY: 3.2, hitH: 4.0, lockY: 6.2, tokens: 10, firstDelay: 2.2,
    arena: { x: 0, z: -15.0, r: 10.0 }, mercyLabel: 'Memory — remember with it', mercyPips: [false, false, false],
    startText: 'The Moon opens its green cat eyes. Watch the rings; it is very fond of you, and very hungry.',
    intro: [
      { who: 'The Moon', text: 'There you are, little champion. You always look at your boots, then the lanterns, then me. Then you say: “Oh. It is you.”', cam: [2.8, 3.0, -13.0], look: [0, 3.2, -21.5] },
      { who: 'Pip', text: 'It is you.' },
      { who: 'The Moon', text: 'There! Word for word. I could set my tides by you.', cam: [-2.6, 2.8, -12.8], look: [0, 3.2, -21.5] },
      { who: 'Pip', text: 'I did not come to play tonight. I came to ask about the second cup.' },
      { who: 'The Moon', text: 'Then you have remembered more than I intended. One last game, Pip. Win, and the wish is yours.' }
    ],
    onStart: (b) => {
      b.data = { memory: 0, memories: 0, pattern: 0 };
      b.mercyPips = [false, false, false]; b.phase = 1; halo.material.opacity = 0;
    },
    update: (b, dt, t, G) => {
      const a = G.actor; if (!a) return;
      moon.position.y = 3.2 + Math.sin(t * 1.1) * 0.18;
      refs.pupils.forEach((p, i) => { p.position.x = Math.sin(t * 0.5 + i) * 0.04; });
      if (b.data.memory > 0) {
        b.data.memory -= dt;
        halo.material.opacity = 0.5 + 0.3 * Math.sin(t * 6);
        if (b.data.memory <= 0) { b.data.memory = 0; halo.material.opacity = 0; b.cooldown = 1.0; }
        return;
      }
      halo.material.opacity = 0;
      if (b.cooldown > 0) return;
      const p2 = b.phase >= 2, p3 = b.phase >= 3;
      b.data.pattern++;
      if (b.data.pattern % 2 === 1) {
        // Phase 1: the Moon watches. Phase 2: it copies Pip's ring of stars. Phase 3: the rings crowd in.
        G.audio.sfx('telegraph');
        const offs = p3 ? [[0, 0], [2.2, 0], [-2.2, 0], [0, 2.2], [0, -2.2], [1.6, 1.6], [-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6]]
          : p2 ? [[0, 0], [2.2, 0], [-2.2, 0], [0, 2.2], [0, -2.2]] : [[0, 0], [1.9, 1.1], [-1.9, -1.1]];
        offs.forEach(([ox, oz], i) => G.spawnHazard({ x: a.x + ox, z: a.z + oz, r: 2.1, delay: (p3 ? 0.82 : 0.95) + i * 0.2, dmg: p3 ? 14 : 13, owner: 'boss', color: i % 2 ? '#9ff2d2' : '#ffc0cf' }));
        b.cooldown = p3 ? 1.1 : p2 ? 1.3 : 1.7;
      } else {
        G.audio.sfx('telegraph');
        const n = p3 ? 3 : p2 ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const ang = Math.atan2(a.x - b.x, a.z - b.z) + (i - (n - 1) / 2) * 0.26;
          G.spawnOrb({ x: b.x, y: 3.0, z: b.z, tx: b.x + Math.sin(ang) * 14, ty: 1.0, tz: b.z + Math.cos(ang) * 14, speed: p2 ? (p3 ? 8.4 : 7.8) : 6.6, r: 0.34, dmg: 13, color: p3 ? '#cfe0ff' : '#ffe9a8' });
        }
        b.cooldown = p3 ? 1.55 : p2 ? 1.35 : 1.8;
      }
      if (b.data.pattern % 2 === 0 || p3) {
        b.data.memory = p3 ? 8.0 : 6.5;
        G.toast(p3 ? 'The Moon begs: “Forget with me, Pip. It will not hurt.” Press E beside it to remember.' : 'The Moon closes its eyes and hums. Press E beside it to remember with it.', 'good', p3 ? 5200 : 4800);
        G.audio.sfx('ring');
      }
    },
    onRemember: (b, G) => { if (b.data.memory > 0) rememberWithMoon(); void G; },
    onDamage: (b, n, src, G) => {
      if (b.data.memory > 0) { b.data.memory = 0; halo.material.opacity = 0; G.toast('The Moon: “Oh. You would rather fight than remember. Very well.”', 'warn', 3000); }
      return true;
    },
    onHp: (b, G) => {
      if (b.phase < 2 && b.hp <= b.maxHp * 0.66) {
        b.phase = 2; G.audio.sfx('ring');
        G.toast('The Moon stops smiling. It imitates your stance and copies your rings.', 'warn', 3600);
      }
      if (b.phase < 3 && b.hp <= b.maxHp * 0.33) {
        b.phase = 3; G.audio.sfx('ring');
        G.toast('The Moon begins to beg: “Forget with me, Pip. It will not hurt.”', 'warn', 4200);
      }
    },
    onFinish: async (b, mode, G) => {
      halo.material.opacity = 0; wren.visible = true;
      if (mode === 'soothed') {
        await G.cutscene([
          { who: 'Narrator', text: 'The Moon closes its green eyes. When it opens them again, it is only a frightened face in the dark, older than the sky and very tired of being alone.', cam: [2.8, 3.0, -14.0], look: [0, 3.2, -21.5] },
          { who: 'The Moon', text: 'You remembered her. On purpose. In front of everyone. I did not think you could do that.' },
          { who: 'Pip', text: 'Neither did I.' },
          { who: 'The Moon', text: 'I ate your sorrow because you asked me to. I kept you coming back because I did not want to be alone. I think that is the same as being loved, but I am not sure. I have never been sure.' },
          { who: 'Wren', text: 'You are not alone. You never were. You had me, and I had a star, and Pip had a smaller bed he could not explain.' },
          { who: 'Narrator', text: 'A small shadow steps out of the air with a star in each pocket. It is Wren. She is exactly as tall as the second bed.' },
          { who: 'Wren', text: 'You are late, you know. I kept the star warm. I told you I would.' },
          { who: 'Pip', text: 'Wren. I— I wished to forget you.' },
          { who: 'Wren', text: 'You wished to stop hurting. That is different. I only wish you had let me carry some of it with you.' }
        ]);
      } else {
        await G.cutscene([
          { who: 'Narrator', text: 'The Moon cracks like a plate, very quietly, and then puts itself back together. It looks smaller now. It looks almost your size.', cam: [2.8, 3.0, -14.0], look: [0, 3.2, -21.5] },
          { who: 'The Moon', text: 'You fought me. Nobody fights me. They wish, and they forget, and they come back.' },
          { who: 'Wren', text: 'He is not going to forget this time. Are you, Pip?' },
          { who: 'Narrator', text: 'A small shadow steps out of the air with a star in each pocket. It is Wren. She is exactly as tall as the second bed.' },
          { who: 'Pip', text: 'Wren. I— I wished to forget you.' },
          { who: 'Wren', text: 'You wished to stop hurting. That is different. I only wish you had let me carry some of it with you.' }
        ]);
      }
      const secretReady = s.drawings.length >= 5 && G.curseLevel() <= 1;
      const choice = await G.ui.dialogue({
        lines: [
          { who: 'Wren', text: 'The wish is yours, Pip. But you do not have to spend it on magic. Some things only become true once you say them out loud.' },
          { who: 'The Moon', text: 'One wish. Exactly one. Choose carefully; I am very good at taking things literally.' }
        ],
        choices: [
          { text: 'Wish to forget again.', hint: 'The house will keep the small bed. You will wake with an ache you cannot name.', value: 'loop' },
          { text: 'Take the Moon\'s place so the others can go home.', hint: 'The Moon is tired of being alone. You know how that feels.', value: 'trade' },
          { text: 'Wish for Wren to come home.', hint: 'The Moon cannot give a star back. You can still say her name out loud.', value: 'release' },
          { text: 'Wish that everyone remember.', hint: secretReady ? 'All five drawings found, and your eyes are clear.' : 'Find all five drawings and keep your curse low to unlock this.', value: 'unforgotten', disabled: !secretReady }
        ]
      });
      const id = choice || 'release';
      s.ending = id; if (!s.seenEndings.includes(id)) s.seenEndings.push(id);
      s.flags.finaleDone = true; s.flags.replayUnlocked = true; G.saveGame();
      const mins = Math.round((s.timePlayed || 0) / 60);
      const time = mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins} min`;
      G.ui.openModal('ending', {
        ending: C.ENDINGS[id],
        stats: { stars: Math.min(100, s.stars), hats: s.hats.length, drawings: s.drawings.length, soothed: s.soothed || 0, defeated: s.defeated || 0, time, curse: G.curseLevel() }
      });
    }
  });
  void boss;

  g.addInteractable({
    x: 0, z: -17.8, radius: 3.6,
    prompt: () => (g.bosses.moon && g.bosses.moon.done ? 'Talk to the Moon' : 'Face the Moon'),
    enabled: () => !(g.bosses.moon && g.bosses.moon.active),
    action: async () => {
      if (g.bosses.moon && g.bosses.moon.done) await g.npcTalk('moon');
      else g.startBoss('moon');
    }
  });

  g.addTicker((dt, t) => {
    stairGlows.forEach((gl, i) => { gl.material.opacity = (s.flags.finaleWallOpen ? 0.4 : 0.18) + 0.12 * Math.sin(t * 2.2 + i * 0.8); });
    bedBottleGl.material.opacity = (s.flags.finaleBedroomDone ? 0.3 : 0.42) + 0.12 * Math.sin(t * 2.8);
    skyMoon.rotation.y = 0.12 + Math.sin(t * 0.18) * 0.05;
    skyMoon.userData.pupils.forEach((p, i) => { p.position.x = Math.sin(t * 0.4 + i) * 0.03; });
    const b = g.bosses.moon;
    if (!b || !b.active) {
      moon.position.y = 3.2 + Math.sin(t * 1.1) * 0.18;
      refs.pupils.forEach((p, i) => { p.position.x = Math.sin(t * 0.5 + i) * 0.04; });
      halo.material.opacity = 0;
    }
    if (wren.visible) { wren.position.y = Math.sin(t * 1.8) * 0.06; wren.rotation.y = 0.2 + Math.sin(t * 0.7) * 0.16; }
    for (const l of g.lightables) if (l.lit && l.group && l.group.userData.light) l.group.userData.light.intensity = 8 + Math.sin(t * 7 + l.x) * 1.2;
  });

  return {
    playerStart: { x: 0, y: 0, z: 22.6, ry: Math.PI }, chapterKey: 'finale',
    onEnter: async (G2) => {
      if (!s.spells.includes('remember')) {
        G2.learnSpell('remember');
        await G2.dialogue([
          ['Narrator', 'At the edge of the Moon\'s light, the air is thin enough to see through. Something old unfolds in your chest, like a map you have carried folded for years.'],
          ['Pip', 'Remember. Of course. I knew that one. I have always known that one.'],
          ['Narrator', 'Remember breaks illusions and gives lost things back their edges. Cast it near the faded things on the path.'],
          ['Wren', 'You are late, you know. I kept the star warm.']
        ]);
      }
      if (!s.flags.finaleSeen) {
        s.flags.finaleSeen = true; G2.saveGame();
        await G2.cutscene([
          { who: 'Narrator', text: 'The path to the Moon is made of everything you have been trying not to look at: a kite, a teacup, a small bed. They are faded at the edges, like drawings left in the rain.', cam: [0, 7.4, 30.0], look: [0, 3.0, 4.0] },
          { who: 'The Moon', text: 'Come in, little champion. The tournament is nearly over. You have won it so many times. Do you remember any of them?' },
          { who: 'Pip', text: 'No. But I remember a smaller bed.' },
          { who: 'Pip', text: 'And I set out two cups tonight. I want to know who the second one is for.' },
          { who: 'The Moon', text: '...Do you, now. Then come up and face me, little champion. I will show you what you asked me to carry.' }
        ]);
      }
      if (G2.bosses.moon && G2.bosses.moon.done) wren.visible = true;
    }
  };
}
