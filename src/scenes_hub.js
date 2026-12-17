// Realm Tournament — Prologue interior and the Crooked House hub.
import * as THREE from 'three';
import { P, paint, basic, M, G, GEO, createIsland, glowSprite, starSprite, cloudSprite, signBoard, createReturnGate } from './art.js';
import { createPool, createStall, createHouse, createBed, createFireplace, createTable, createSmallChair, createCrate, createBarrel, createCandle, createBrambleKnot, createCauldron, createRock, createCrystalCluster, createLantern, createMoonflower, createTree } from './props.js';
import { createNib, createVael, createBrindle, createFiddler, createRootQueen, createWrenShadow, createPip, createMoon, setVaelVisor } from './models.js';

const PAL_INTERIOR = {
  sky1: '#0b0730', sky2: '#241466', sky3: '#5b2bb8', sky4: '#ffb86b', seed: 4, fog: '#170f48', fogDensity: 0.0075,
  rock: '#3b2c6e', rock2: '#513a8f', crystal: '#ffd166', hemiSky: '#c9b6ff', hemiGround: '#3a2350', hemiI: 1.18, sun: '#ffe2b0', sunI: 1.9, rimA: '#ff7ec8', rimB: '#ffb86b'
};
export const HUB_PAL = {
  sky1: '#080627', sky2: '#211060', sky3: '#5b2db8', sky4: '#ff7ec8', seed: 7, fog: '#1a1152', fogDensity: 0.0085,
  rock: '#2a2360', rock2: '#3d2f7c', crystal: '#b8ff38', hemiSky: '#a39bff', hemiGround: '#261748', hemiI: 1.28, sun: '#ffe9c8', sunI: 2.35, rimA: '#ff5cae', rimB: '#3ad6c2'
};

function box(g, x, y, z, w, h, d, color, o = {}) {
  return M(g, GEO.box(w, h, d), paint(color, { style: o.style || 'wood', rough: o.rough ?? 0.42 }), [x, y, z], { ry: o.ry || 0, rz: o.rz || 0, rx: o.rx || 0 });
}

// ============================================================ PROLOGUE: INSIDE THE CROOKED HOUSE
export function buildInterior(g) {
  const s = g.state;
  g.beginWorld('interior', PAL_INTERIOR, { theme: 'prologue', camYaw: 0.05, camPitch: 0.8 });
  const root = g.root;
  const island = createIsland(6.8, PAL_INTERIOR, 'wood', { crystals: ['#ffd166', '#ffb86b', '#c59bff'], seg: 26, topSeg: 46, repeat: 3 });
  root.add(island);
  g.addZone(0, -0.1, 5.8);

  // ----- opening cinematic props: the watching Moon and a swirl of stars
  const moonCine = createMoon({ scale: 2.35 }); moonCine.position.set(0, 7.5, -12.5); moonCine.visible = false; root.add(moonCine);
  const moonLids = [];
  { const face = moonCine.userData.face, lidMat = paint('#e6d2a5', { style: 'stone', rough: 0.42 });
    for (const side of [-1, 1]) moonLids.push(M(face, GEO.sph(0.26, 9, 6), lidMat, [side * 0.37, 0.16, 1.0], { sx: 1.04, sy: 0.66, sz: 0.2, cast: false }));
  }
  const swirl = new THREE.Group(); swirl.position.set(0, 1.55, 0.3); swirl.visible = false; root.add(swirl);
  const swirlStars = [];
  for (let i = 0; i < 44; i++) {
    const col = i % 3 === 0 ? '#ffe08a' : i % 3 === 1 ? '#ffb3e6' : '#a8d4ff';
    const sp = starSprite(col, 0.17 + (i % 4) * 0.05, 0.95);
    const ang = i * 0.72, rad = 0.5 + (i / 44) * 2.9;
    sp.position.set(Math.cos(ang) * rad, Math.sin(ang * 2) * 0.35, Math.sin(ang) * rad);
    swirl.add(sp); swirlStars.push({ sp, ang, rad, i });
  }

  // rug
  M(root, new THREE.CircleGeometry(2.15, 30), paint('#7c2a54', { rough: 0.62 }), [0, 0.035, 0.35], { rx: -Math.PI / 2, cast: false });
  M(root, new THREE.RingGeometry(1.88, 2.15, 30), paint('#ffd166', { rough: 0.5 }), [0, 0.042, 0.35], { rx: -Math.PI / 2, cast: false });
  M(root, new THREE.RingGeometry(0.7, 0.8, 24), paint('#ffd166', { rough: 0.5 }), [0, 0.043, 0.35], { rx: -Math.PI / 2, cast: false });

  // crooked walls
  const plaster = '#6f5cae', beam = '#3b231e', wains = '#3f2c56';
  box(root, 0, 1.65, -5.12, 10.8, 3.3, 0.34, plaster, { style: 'stone' });
  box(root, 0, 0.55, -4.93, 10.8, 1.1, 0.12, wains, { style: 'wood' });
  box(root, 0, 3.2, -4.9, 11.0, 0.22, 0.5, beam, { style: 'wood' });
  for (const x of [-5.1, -2.6, 0, 2.6, 5.1]) box(root, x, 1.65, -4.9, 0.24, 3.3, 0.26, beam, { style: 'wood', rz: x === 0 ? 0.02 : (x % 2.6 === 0 ? -0.02 : 0.03) });
  box(root, -2.55, 1.7, -4.88, 0.2, 3.5, 0.22, beam, { style: 'wood', rz: 0.62 }); box(root, 2.6, 1.7, -4.88, 0.2, 3.5, 0.22, beam, { style: 'wood', rz: -0.64 });
  const lw = new THREE.Group(); lw.position.set(-5.25, 0, -2.0); lw.rotation.y = 0.82; root.add(lw);
  box(lw, 0, 1.55, 0, 5.2, 3.1, 0.3, plaster, { style: 'stone' }); box(lw, 0, 2.95, 0.06, 5.4, 0.22, 0.46, beam, { style: 'wood' });
  for (const x of [-2.2, -0.7, 0.8, 2.2]) box(lw, x, 1.55, 0.16, 0.22, 3.1, 0.22, beam, { style: 'wood' });
  const rw = new THREE.Group(); rw.position.set(5.25, 0, -2.0); rw.rotation.y = -0.82; root.add(rw);
  box(rw, 0, 1.55, 0, 5.2, 3.1, 0.3, plaster, { style: 'stone' }); box(rw, 0, 2.95, 0.06, 5.4, 0.22, 0.46, beam, { style: 'wood' });
  for (const x of [-2.2, -0.7, 0.8, 2.2]) box(rw, x, 1.55, 0.16, 0.22, 3.1, 0.22, beam, { style: 'wood' });
  g.addBlockerRect(0, -4.98, 11.4, 0.55); g.addBlockerCircle(-5.0, -2.2, 1.05); g.addBlockerCircle(5.0, -2.2, 1.05);
  // little star window on the back wall
  const win = G(root, [-3.6, 2.05, -4.93]);
  M(win, GEO.box(1.3, 1.5, 0.1), paint('#2a1a18', { style: 'wood' }), [0, 0, 0]);
  M(win, GEO.box(1.02, 1.22, 0.06), basic('#1f2a96', { mult: 0.8 }), [0, 0, 0.06], { cast: false });
  for (const [x, y] of [[-0.3, 0.3], [0.25, 0.4], [0.1, -0.1], [-0.2, -0.35], [0.35, -0.3]]) { const st = starSprite('#ffe6a8', 0.2, 0.95); st.position.set(x, y, 0.1); win.add(st); }
  M(win, GEO.box(0.06, 1.22, 0.08), paint('#2a1a18', { style: 'wood' }), [0, 0, 0.08]); M(win, GEO.box(1.02, 0.06, 0.08), paint('#2a1a18', { style: 'wood' }), [0, 0, 0.08]);
  // ceiling beams (open dollhouse roof)
  for (const [x, z, ry, len] of [[-2.4, -1.2, 0.5, 8.2], [2.4, -1.2, -0.5, 8.2], [0, -2.4, 0.0, 9.4], [0, 0.2, 0.0, 10.6]]) box(root, x, 3.75, z, len, 0.2, 0.26, beam, { ry, style: 'wood' });

  // ----- fireplace
  const fp = createFireplace(); fp.position.set(0, 0, -4.3); fp.scale.setScalar(0.8); root.add(fp);
  const fpr = fp.userData;
  g.addBlockerRect(0, -4.4, 3.5, 1.05);
  // picture above the mantel (a crooked house, painted by someone small)
  const pic = G(root, [0, 3.15, -4.86]);
  M(pic, GEO.box(1.15, 0.85, 0.08), paint('#3a211c', { style: 'wood' }), [0, 0, 0]);
  M(pic, GEO.box(0.95, 0.65, 0.06), paint('#e8d7b2', { rough: 0.7 }), [0, 0, 0.04]);
  M(pic, GEO.box(0.26, 0.3, 0.07), paint('#b8452f', { rough: 0.6 }), [-0.08, 0.02, 0.06], { rz: 0.16 }); M(pic, GEO.box(0.3, 0.12, 0.07), paint('#7a213d', { rough: 0.6 }), [-0.08, 0.24, 0.06], { rz: 0.14 });
  M(pic, GEO.box(0.08, 0.1, 0.07), basic('#2b2fa0', { mult: 0.9 }), [-0.25, -0.2, 0.06]); M(pic, GEO.box(0.06, 0.07, 0.07), basic('#2b2fa0', { mult: 0.9 }), [0.06, -0.2, 0.06]);

  // ----- staff prop leaning by the fire
  const staffProp = new THREE.Group(); staffProp.position.set(-1.95, 0, -3.55); staffProp.rotation.z = 0.16; root.add(staffProp);
  M(staffProp, GEO.cyl(0.055, 0.075, 2.1, 6), paint('#6b4226', { style: 'wood', rough: 0.38 }), [0, 1.05, 0]);
  M(staffProp, GEO.cyl(0.05, 0.052, 0.5, 6), paint('#6b4226', { style: 'wood' }), [0.1, 2.3, 0], { rz: -0.52 });
  M(staffProp, GEO.cyl(0.043, 0.05, 0.42, 6), paint('#6b4226', { style: 'wood' }), [0.12, 2.64, 0], { rz: 0.62 });
  const sStar = starSprite('#ffd166', 1.1, 1); sStar.position.set(0, 2.9, 0); staffProp.add(sStar);
  staffProp.visible = !s.flags.staffTaken;

  // ----- table, chairs, note, candle 1
  const table = createTable(); table.position.set(-2.35, 0, 0.35); table.scale.setScalar(0.95); table.rotation.y = 0.28; root.add(table);
  g.addBlockerCircle(-2.35, 0.35, 1.08);
  const chairA = createSmallChair(); chairA.position.set(-3.65, 0, -0.45); chairA.rotation.y = 2.3; root.add(chairA);
  const chairB = createSmallChair(); chairB.position.set(-1.3, 0, 1.45); chairB.rotation.y = -0.75; root.add(chairB);
  g.addBlockerCircle(-1.3, 1.45, 0.45);
  const c1 = createCandle({ h: 0.44 }); c1.position.set(-3.0, 1.03, 0.62); root.add(c1);
  // first clue: the table's own cup sits beside a second, much smaller cup
  const tinyCup = G(root, [-1.88, 1.045, 0.26]); tinyCup.scale.setScalar(0.4);
  M(tinyCup, GEO.cyl(0.1, 0.08, 0.18, 6), paint('#cfe0ff', { rough: 0.35 }), [0, 0, 0], { cast: false });
  M(tinyCup, GEO.torus(0.07, 0.022, 4, 8, Math.PI), paint('#cfe0ff', { rough: 0.35 }), [0.1, 0, 0], { rz: -1.57, cast: false });
  M(tinyCup, GEO.cyl(0.085, 0.085, 0.02, 6), basic('#4b2a1f', { mult: 0.8 }), [0, 0.095, 0], { cast: false });

  // ----- big bed (Pip's) and the small bed
  const bed = createBed(false); bed.position.set(2.85, 0, -1.5); bed.rotation.y = -1.22; root.add(bed);
  g.addBlockerCircle(2.85, -1.5, 1.05);
  const smallBed = createBed(true); smallBed.position.set(3.15, 0, 1.9); smallBed.rotation.y = -1.32; root.add(smallBed);
  g.addBlockerCircle(3.15, 1.9, 0.95);

  // ----- shelf with jars
  const shelf = new THREE.Group(); shelf.position.set(-4.25, 0, 1.95); shelf.rotation.y = 0.92; root.add(shelf);
  box(shelf, 0, 0.7, 0, 1.1, 1.4, 0.42, '#3c231d', { style: 'wood' });
  for (let i = 0; i < 3; i++) box(shelf, 0, 0.42 + i * 0.42, 0.24, 1.0, 0.07, 0.24, '#5b3a2a', { style: 'wood' });
  for (let i = 0; i < 6; i++) M(shelf, GEO.cyl(0.05, 0.07, 0.22, 6), basic(['#ff5d6f', '#6fb8ff', '#a9f23c', '#ffd166', '#c38bff', '#ff8f52'][i], { mult: 0.95 }), [-0.38 + i * 0.15, 0.56 + (i % 2) * 0.42, 0.26], { cast: false });
  g.addBlockerCircle(-4.25, 1.95, 0.8);
  const c3 = createCandle({ h: 0.36 }); c3.position.set(-3.78, 1.42, 1.6); root.add(c3);

  // ----- crate + candle 2
  const crate = createCrate(0.72); crate.position.set(1.2, 0, 3.35); crate.rotation.y = 0.3; root.add(crate);
  g.addBlockerCircle(1.2, 3.35, 0.55);
  const c2 = createCandle({ h: 0.4 }); c2.position.set(1.2, 0.74, 3.35); root.add(c2);
  // a few books & bottles
  const bookColors = ['#2a3bb0', '#8f2440', '#3f7a4d', '#c98a2f'];
  for (let i = 0; i < 4; i++) M(root, GEO.box(0.34, 0.09, 0.26), paint(bookColors[i], { rough: 0.6 }), [-3.7 + i * 0.02, 0.07 + i * 0.095, -2.3], { ry: 0.18 + i * 0.22, cast: false });

  // ----- front door
  const doorFrame = new THREE.Group(); doorFrame.position.set(0, 0, 5.32); root.add(doorFrame);
  box(doorFrame, -0.92, 1.35, 0, 0.24, 2.7, 0.44, '#3a211c', { style: 'wood' }); box(doorFrame, 0.92, 1.35, 0, 0.24, 2.7, 0.44, '#3a211c', { style: 'wood' });
  box(doorFrame, 0, 2.72, 0, 2.2, 0.26, 0.5, '#3a211c', { style: 'wood' });
  signBoard(doorFrame, 'MIND THE STEP', [0, 2.4, -0.14], { w: 1.3, h: 0.36, bg: '#2a1a5e' });
  const doorGlow = G(doorFrame, [0, 1.3, 0.1]); doorGlow.visible = false;
  M(doorGlow, GEO.plane(1.55, 2.4), basic('#ffe2a0', { mult: 1.25, opacity: 0.92, unique: true }), [0, 0, 0], { cast: false, recv: false });
  const doorPivot = G(doorFrame, [-0.78, 0, 0.16]);
  M(doorPivot, GEO.box(1.56, 2.42, 0.14), paint('#2b3a9a', { style: 'wood', rough: 0.34 }), [0.78, 1.22, 0]);
  M(doorPivot, GEO.box(0.92, 0.8, 0.06), paint('#3d4fbd', { style: 'wood', rough: 0.3 }), [0.78, 1.72, 0.09]); M(doorPivot, GEO.box(0.92, 0.8, 0.06), paint('#2b3a9a', { style: 'wood', rough: 0.3 }), [0.78, 0.78, 0.09]);
  M(doorPivot, GEO.cyl(0.09, 0.09, 0.1, 7), paint(P.gold, { style: 'metal', metal: 0.55, rough: 0.22 }), [1.26, 1.2, 0.14], { rx: Math.PI / 2 });
  const doorStar = starSprite('#ffd166', 0.6, 0.95); doorStar.position.set(0.78, 2.05, 0.14); doorPivot.add(doorStar);

  // ----- stars & bedcap hat
  g.addCollectibles([
    { type: 'star', x: -3.9, y: 1.35, z: 2.9 }, { type: 'star', x: 2.3, y: 1.35, z: 3.6 }, { type: 'star', x: 4.2, y: 1.35, z: -0.2 },
    { type: 'star', x: -0.6, y: 1.7, z: -2.9 }, { type: 'star', x: -4.4, y: 1.5, z: -0.6 },
    { type: 'hat', id: 'bedcap', x: 3.6, y: 0.95, z: 0.55, scale: 0.82 }
  ]);

  // ----- lightables: three candles
  const candles = [];
  const candleDefs = [['candle1', c1, -3.0, 0.62, 1.03, '#ffd166'], ['candle2', c2, 1.2, 3.35, 0.74, '#ffb347'], ['candle3', c3, -3.78, 1.6, 1.42, '#ffd166']];
  const litCount = () => candles.filter(c => c.lit).length;
  async function openHearth() {
    if (s.flags.hearthLit) return;
    s.flags.hearthLit = true; s.flags.doorOpen = true; g.saveGame();
    g.audio.sfx('gate'); g.fxBurst(0, 1.5, -3.8, '#ffb347', 16, 1.0);
    await g.cutscene([
      { who: 'Narrator', text: 'The candles catch one by one. In the grate, the fire sits up like a dog that has heard its name.', cam: [2.6, 2.6, 2.2], look: [0, 1.6, -4.0] },
      { who: 'Pip', text: 'There you are. Now — where was I going?' },
      { who: 'Narrator', text: 'The front door swings open on its own. Outside, flat stones hang in the sky above the clouds.', cam: [-1.8, 2.4, 2.6], look: [0.3, 1.3, 5.3] },
      { who: 'Pip', text: 'Mind the step, Pip. You always forget the step.' }
    ]);
    g.setCheckpoint(0, 2.4, true);
  }
  function onCandleLit() {
    const n = litCount();
    if (n < 3) g.toast(`${n} of 3 candles awake.`, '', 2000);
    else { openHearth(); }
  }
  for (const [id, grp, x, z, y, color] of candleDefs) {
    candles.push(g.addLightable({ id, group: grp, x, z, y, radius: 2.5, spellRadius: 14, color, prompt: 'Wake the candle with Starburst', onLit: onCandleLit }));
  }

  // ----- interactables
  g.addInteractable({
    x: -1.95, z: -3.35, radius: 1.9, enabled: () => !s.flags.staffTaken, prompt: 'Take your crooked staff',
    action: async () => {
      s.flags.staffTaken = true; s.flags.doorOpen = true; staffProp.visible = false; if (g.actor) g.actor.refs.staff.visible = true;
      g.audio.sfx('star'); g.fxBurst(-1.95, 1.5, -3.55, '#ffd166', 12, 0.8);
      await g.dialogue([
        ['Pip', 'Ah. There you are, you crooked thing.'],
        ['Narrator', 'The staff is warm, and a little heavier than you remember. Stars gather round its tip like children who have been waiting up.'],
        ['Pip', 'Starburst still works, then. Let us see about these candles.']
      ]);
      g.learnSpell('starburst'); g.saveGame();
      g.toast('Jump with Space. Cast Starburst with J or left click. Press E to talk or touch.', '', 6200);
    }
  });
  g.addInteractable({
    x: -2.5, z: 0.45, radius: 2.2, prompt: 'Read the note beside the two cups',
    action: async () => {
      await g.dialogue([
        ['Narrator', 'Two cups sit by the kettle. One is your own. The other is very small, and has been set out with care.'],
        ['Narrator', 'A note in your own handwriting, in ink that has been written over more than once.'],
        ['Pip', '“Tea. Candles. One wish. Do not forget what you came for.”'],
        ['Narrator', 'Underneath, smaller, pressed hard: “Whoever you are, if you are reading this again — you asked for it.”'],
        ['Pip', '...How sensible of me.']
      ]);
      s.flags.noteRead = true; g.saveGame();
    }
  });
  g.addInteractable({
    x: 3.15, z: 1.2, radius: 1.9, prompt: 'Look at the second, smaller bed',
    action: async () => {
      await g.dialogue([
        ['Narrator', 'Behind your own bed there is a second, smaller one, neatly made. A blue blanket. A star on the headboard. The pillow still has a dent in it.'],
        ['Pip', 'I live alone. I am quite sure I live alone.'],
        ['Narrator', 'You pat the blanket flat. You do it without thinking, the way you would tuck in a child.']
      ]);
      s.flags.sawSmallBed = true; g.saveGame();
    }
  });
  g.addInteractable({
    x: 0, z: 4.9, radius: 2.1, prompt: () => (litCount() >= 3 ? 'Open the front door and step outside' : 'The front door is stuck fast (wake the three candles)'),
    enabled: () => true,
    action: async () => {
      if (litCount() < 3) { g.audio.sfx('deny'); await g.dialogue([['Narrator', 'The door will not budge. It is waiting for the house to wake up first — for the three candles to be lit.']]); return; }
      g.audio.sfx('gate'); g.state.checkpoint = { scene: 'hub', x: 0, y: 0, z: 7.6, ry: Math.PI }; g.saveGame();
      await g.dialogue([['Narrator', 'You step over the crooked threshold. The night smells of rain that has not fallen yet.']]);
      g.enterScene('hub', { chapterKey: s.flags.hubPrologueSeen ? 'hub' : 'hubPrologue' });
    }
  });

  // ----- ticker: fire & door animation
  let doorOpen = !!s.flags.doorOpen;
  g.addTicker((dt, t) => {
    const boost = s.flags.hearthLit ? 1.55 : 0.85;
    fpr.flames.scale.setScalar(boost + Math.sin(t * 11) * 0.06);
    fpr.light.intensity = (s.flags.hearthLit ? 30 : 15) + Math.sin(t * 13) * 3;
    for (let i = 0; i < fpr.flameMeshes.length; i++) { const f = fpr.flameMeshes[i]; f.rotation.z = Math.sin(t * 7 + i * 1.7) * 0.12; f.scale.y = 1 + Math.sin(t * 12 + i * 2.1) * 0.16; }
    if (staffProp.visible) { staffProp.rotation.z = 0.16 + Math.sin(t * 1.3) * 0.015; }
    const want = !!s.flags.doorOpen; doorOpen = doorOpen || want;
    const target = want ? -1.85 : 0; doorPivot.rotation.y += (target - doorPivot.rotation.y) * Math.min(1, dt * 3.5);
    doorGlow.visible = want; if (want) doorGlow.children[0].material.opacity = 0.78 + 0.12 * Math.sin(t * 3);
  });

  return {
    playerStart: { x: 1.5, y: 0, z: 0.3, ry: Math.PI + 0.35 }, chapterKey: 'interior',
    onEnter: async (G2) => {
      if (G2.actor) G2.actor.refs.staff.visible = !!s.flags.staffTaken;
      if (!s.flags.introSeen) {
        s.flags.introSeen = true; G2.saveGame();
        const a = G2.actor, ui = G2.ui;
        // black screen: music box and the first line
        const blackout = document.createElement('div');
        blackout.style.cssText = 'position:absolute;inset:0;z-index:30;background:#040216;opacity:1;transition:opacity 0.9s ease;pointer-events:none;';
        ui.stage.appendChild(blackout); void blackout.offsetHeight;
        await G2.cutscene([{ who: 'Narrator', text: 'A music box plays in the dark.' }]);
        blackout.style.opacity = '0'; setTimeout(() => blackout.remove(), 1100);
        // stars swirl into a galaxy; Pip rises with arms spread
        let opening = true, lidOpen = 0; const t0 = performance.now();
        moonCine.visible = true; swirl.visible = true;
        if (a.shadow) a.shadow.visible = false;
        if (a.orbit) { a.orbit.visible = true; a.orbit.scale.setScalar(1.5); }
        a.group.position.set(0, -0.45, 0.3); a.group.rotation.set(0, 0.15, 0);
        const animate = () => {
          if (!opening) return;
          const tt = (performance.now() - t0) / 1000, k = Math.min(1, tt / 2.8), e = 1 - Math.pow(1 - k, 3);
          a.group.position.y = -0.45 + e * 0.95; a.group.rotation.y = 0.15 + Math.sin(tt * 0.8) * 0.12;
          a.refs.armL.rotation.z = -0.2 - e * 1.3; a.refs.armR.rotation.z = 0.28 + e * 1.25;
          swirl.rotation.y = tt * 0.9;
          for (const st of swirlStars) { const ang = st.ang + tt * 0.7, rad = st.rad * (0.55 + 0.45 * Math.min(1, tt / 2.2)); st.sp.position.set(Math.cos(ang) * rad, Math.sin(ang * 2 + tt * 1.3) * 0.38, Math.sin(ang) * rad); }
          if (a.orbit) a.orbit.rotation.y = tt * 1.4;
          // the Moon opens its eyes on its line
          const dlgEl = document.querySelector('#dialogue');
          if (dlgEl && dlgEl.innerText.includes('Oh. You came back.')) lidOpen = Math.min(1, lidOpen + 0.09);
          for (const lid of moonLids) { lid.position.y = 0.16 + lidOpen * 0.27; lid.scale.y = 0.66 - lidOpen * 0.4; }
          requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
        await G2.cutscene([
          { who: 'Narrator', text: 'Stars swirl into a galaxy. A small old wizard rises, arms wide, gold stars turning around him.', cam: [0, 3.6, 9.8], look: [0, 2.3, 0.3] },
          { who: 'The Moon', text: 'Oh. You came back.', cam: [0, 6.2, 7.2], look: [0, 6.9, -12.5] },
          { who: 'Narrator', text: 'You wake because the kettle is not singing, and that is how you know something is wrong.', cam: [4.5, 2.1, 1.3], look: [2.9, 1.2, -1.2] },
          { who: 'Pip', text: 'Bother. I have been dreaming about a door. Or through a door. Or... I have forgotten.' },
          { who: 'Narrator', text: 'You are Pip Ambercap, a small old wizard in a crooked house above the clouds. On the table, two cups wait beside the cold kettle. One is your size. The smaller one has a chipped star on its rim, and you have set it out with great care.', cam: [0.6, 4.5, 8.6], look: [0, 1.3, -1.2] },
          { who: 'Pip', text: 'One cup is mine. The other is... for later. Yes. For later.' },
          { who: 'Narrator', text: 'You know one thing for certain: you entered the Moon\'s tournament to wish for something. You cannot remember what.' },
          { who: 'Pip', text: 'Staff. Candles. Door. Two cups. Then I shall remember. That is the order of things.' }
        ]);
        opening = false; moonCine.visible = false; swirl.visible = false;
        if (a.orbit) { a.orbit.visible = true; a.orbit.scale.setScalar(1); }
        a.refs.armL.rotation.z = -0.2; a.refs.armR.rotation.z = 0.28;
        G2.setupPlayerActor(1.5, 0, 0.3, Math.PI + 0.35);
        if (G2.actor && G2.actor.shadow) G2.actor.shadow.visible = true;
        G2.toast('Move with WASD or the left stick. Drag the screen to look around.', '', 6400);
      }
    },
    onRespawn: (G2) => { if (G2.actor) G2.actor.refs.staff.visible = !!s.flags.staffTaken; }
  };
}

// ============================================================ HUB: THE CROOKED HOUSE & ITS GARDEN
export function buildHub(g) {
  const s = g.state; const stage = Math.min(5, s.completedRealms.length);
  // older saves that already entered a realm have passed the Prologue garden
  if (!s.flags.prologueGardenDone && (s.completedRealms.length > 0 || s.flags.r1BarrierOpen || s.flags.r1done)) s.flags.prologueGardenDone = true;
  g.beginWorld('hub', HUB_PAL, { theme: 'hub', camYaw: 0, camPitch: 0.82 });
  const root = g.root;
  root.add(createIsland(17.2, HUB_PAL, 'meadow', { crystals: ['#b8ff38', '#ffd166', '#ff7ec8'], seg: 30, topSeg: 68, repeat: 6 }));
  g.addZone(0, 0, 16.9);

  // ----- the house
  const house = new THREE.Group(); house.position.set(-4.0, 0, -6.2); root.add(house);
  const hm = createHouse(stage); house.add(hm); const hRefs = hm.userData;
  g.addBlockerRect(-4.3, -5.95, 9.6, 5.6);
  if (stage >= 2) g.addBlockerRect(0.95, -5.9, 2.2, 2.9);
  hm.updateWorldMatrix(true, true);
  const smokeAt = new THREE.Vector3(); if (hRefs.smokeAnchor) hRefs.smokeAnchor.getWorldPosition(smokeAt); else smokeAt.set(-1.5, 8.4, -7.4);
  const puffs = [];
  for (let i = 0; i < 8; i++) { const sp = cloudSprite('#d8ccff', 0.42); root.add(sp); puffs.push({ sp, off: i / 8 }); }

  // ----- Wren's shadow on the roof (only a small shadow holding a star)
  const wren = createWrenShadow({ scale: 0.62 }); wren.position.set(-1.25, 7.05, -4.6); wren.rotation.y = 0.35; root.add(wren);

  async function houseDoor() {
    const st = g.state, n = st.completedRealms.length;
    if (n >= 5 && !st.flags.bedroomOpened) {
      st.flags.bedroomOpened = true; g.saveGame(); g.audio.sfx('door');
      await g.cutscene([
        { who: 'Narrator', text: 'The little blue door under the eaves has no keyhole you recognise. You push it anyway, and it opens like a held breath.', cam: [-1.6, 5.4, 1.2], look: [-5.05, 4.75, -4.84] },
        { who: 'Narrator', text: 'Inside: a small bed with a star on the headboard. A pair of boots, neatly side by side. A window full of sky. It smells of crayons and rain.' },
        { who: 'Pip', text: 'I made this room. I do not remember making this room.' },
        { who: 'Narrator', text: 'On the pillow there is a note in a child\'s round hand: “Gone to keep the star warm. Back on Tuesday.”' },
        { who: 'Pip', text: '...I think I have been setting out a second cup for a very long time.' }
      ]);
    } else if (n >= 5) await g.dialogue([['Narrator', 'The little blue door stands open now. The small bed inside is made, and waiting.']]);
    else await g.dialogue([
      ['Narrator', n === 0 ? 'The Crooked House is warm under your palm. A potion shelf has already pushed out of its side, as if it has been waiting for you to leave.' : `The Crooked House hums under your palm. It has grown ${n} new room${n > 1 ? 's' : ''} since you woke.`],
      ['Pip', 'Grow as much as you like. I shall only be cross if you grow a staircase.']
    ]);
  }
  g.addInteractable({ x: -4.0, z: -2.5, radius: 2.3, prompt: () => (g.state.completedRealms.length >= 5 && !g.state.flags.bedroomOpened ? 'Open the little blue door under the eaves' : 'Look at the Crooked House'), action: houseDoor });

  // ----- Nib's stall
  const stall = createStall(); stall.position.set(8.2, 0, 1.4); stall.rotation.y = -1.26; root.add(stall);
  g.addBlockerCircle(8.5, 1.25, 1.45);
  const nib = createNib(); nib.position.set(8.96, 0, 1.15); nib.rotation.y = -1.26; root.add(nib);
  const residents = {};
  { const ch = C_CHAR('nib'); void ch; }
  g.addInteractable({ x: 6.65, z: 1.95, radius: 2.4, prompt: "Browse Nib's Honest Stall", action: () => { g.ui.openModal('shop'); } });

  // ----- Still Pool + lagging reflection
  const pool = createPool(); pool.position.set(5.6, 0, 6.4); pool.scale.setScalar(0.94); root.add(pool);
  g.addBlockerCircle(5.6, 6.4, 1.95);
  const ghost = createPip({ ghost: true, ghostColor: '#7fd8ff' }); ghost.position.set(5.6, 0.26, 6.4); root.add(ghost); ghost.traverse(o => { if (o.isSprite) o.visible = false; });
  g.addInteractable({
    x: 5.6, z: 8.6, radius: 2.7,
    prompt: () => (g.curseLevel() > 0 ? 'Cleanse in the Still Pool (give up the potions\' gift)' : 'Look into the Still Pool'),
    action: async () => {
      if (g.curseLevel() > 0) { await g.cleanseCurse(); return; }
      const lines = g.state.cleanseCount > 0
        ? [['Narrator', 'The Still Pool is quiet. Your reflection looks back — on time, on its own, with no shine in its eyes.'], ['Pip', 'Much better.']]
        : [['Narrator', 'The Still Pool lies flat as a held breath. You look down. A small old wizard with a tall hat looks up.'], ['Pip', 'Still me. Good. One can never be sure.'], ['Narrator', 'Somewhere under the surface, a second shadow holds a star. When you lean closer, it is only the clouds.']];
      await g.dialogue(lines);
    }
  });

  // ----- the Moon Gate
  const gate = createReturnGate('#b8a2ff', 'The Moon Gate'); gate.position.set(5.6, 0, -9.6); gate.rotation.y = -0.53; root.add(gate);
  signBoard(root, 'THE MOON GATE', [3.6, 3.1, -9.2], { w: 2.1, h: 0.6, bg: '#241458', ry: -0.28 });

  // ----- Prologue garden: three lanterns, a briar gate and the sky path
  const gardenDone = () => !!s.flags.prologueGardenDone;
  const gardenLanterns = [];
  const litGarden = () => gardenLanterns.filter(l => l.lit).length;
  const gardenDefs = [['gardenLantern1', -6.8, 7.2, '#ffd166'], ['gardenLantern2', 1.9, 11.0, '#ffb347'], ['gardenLantern3', 9.8, -4.6, '#ffd166']];
  for (const [id, x, z, color] of gardenDefs) {
    const l = createLantern(color, { lit: gardenDone(), height: 2.35 }); l.position.set(x, 0, z); l.rotation.y = Math.atan2(-x, -z); root.add(l);
    gardenLanterns.push(g.addLightable({ id, group: l, x, z, y: 0, radius: 2.5, spellRadius: 5, color, lit: gardenDone(), prompt: 'Wake the garden lantern with Starburst', enabled: () => !gardenDone(), onLit: () => onGardenLit() }));
  }
  // briar gate across the Moon Gate, visible until all three lanterns wake
  const gateVeil = new THREE.Group(); gateVeil.position.set(5.6, 0, -9.5); gateVeil.rotation.y = -0.53; root.add(gateVeil);
  { const thorn = paint('#4d2b72', { style: 'wood', rough: 0.4 });
    for (let i = 0; i < 7; i++) M(gateVeil, GEO.cyl(0.06, 0.09, 2.5 + (i % 3) * 0.3, 5), thorn, [-1.5 + i * 0.5, 1.25, 0], { rz: -0.22 + (i % 4) * 0.14 });
    for (let i = 0; i < 3; i++) M(gateVeil, GEO.box(3.6, 0.12, 0.14), thorn, [0, 0.66 + i * 0.62, 0], { rz: (i - 1) * 0.13 });
  }
  gateVeil.visible = !gardenDone();
  const gateBlock = g.addBlockerCircle(5.6, -9.5, 2.3, { active: !gardenDone() });
  // path of flat stones that stretches down into the clouds
  const skyPath = new THREE.Group(); root.add(skyPath);
  const pathStones = [], pathClouds = [], stoneMat = paint('#4a3d86', { style: 'stone', rough: 0.55 });
  for (let i = 0; i < 16; i++) {
    const tt = i / 15, st = M(skyPath, GEO.cyl(0.75 - i * 0.025, 0.82 - i * 0.025, 0.18, 7), stoneMat, [5.6 + Math.sin(tt * 2.4) * 3.2 + tt * 5.0, 0.15 - tt * tt * 5.0, -10.4 - tt * 13.5], { ry: tt * 0.7, cast: false });
    st.visible = false; pathStones.push(st);
  }
  for (let i = 0; i < 5; i++) {
    const tt = 0.66 + i * 0.07, cl = cloudSprite(i % 2 ? '#d8ccff' : '#ffe6f2', 1.25 - i * 0.1);
    cl.position.set(5.6 + Math.sin(tt * 2.4) * 3.2 + tt * 5.0 + (i - 2) * 0.95, 0.15 - tt * tt * 5.0 - 0.35, -10.4 - tt * 13.5 - (i % 2) * 0.8);
    cl.visible = false; root.add(cl); pathClouds.push(cl);
  }
  let pathShow = gardenDone() ? 1 : 0;
  function updatePathVisual(v) {
    for (let i = 0; i < pathStones.length; i++) pathStones[i].visible = gardenDone() && i / 15 <= v;
    for (let i = 0; i < pathClouds.length; i++) { const cl = pathClouds[i], show = gardenDone() && v > 0.55 + i * 0.08; cl.visible = show; if (show) cl.material.opacity = 0.72 * Math.min(1, (v - 0.55 - i * 0.08) * 4); }
  }
  function playPathReveal(duration = 3.2) {
    const t0 = performance.now();
    const step = () => {
      if (skyPath.parent !== root) return;
      const k = Math.min(1, (performance.now() - t0) / (duration * 1000));
      pathShow = Math.max(pathShow, k); updatePathVisual(pathShow);
      gateVeil.scale.y = Math.max(0.02, 1 - k * 1.15); gateVeil.rotation.z = k * 0.9;
      if (k >= 1) { gateVeil.visible = false; gateVeil.scale.y = 1; gateVeil.rotation.z = 0; return; }
      requestAnimationFrame(step);
    };
    step();
  }
  updatePathVisual(pathShow);
  async function onGardenLit() {
    const n = litGarden();
    if (n < 3) { g.toast(`${n} of 3 garden lanterns awake.`, '', 2200); return; }
    if (s.flags.prologueGardenDone) return;
    s.flags.prologueGardenDone = true; gateBlock.active = false; g.saveGame();
    g.audio.sfx('gate'); g.fxBurst(5.6, 1.7, -9.5, '#ffd166', 18, 1.0);
    playPathReveal(3.2);
    await g.cutscene([
      { who: 'Narrator', text: 'The third lantern opens its eye. The briar gate unwinds, thorn by thorn.', cam: [8.5, 3.4, 4.0], look: [5.6, 1.5, -9.2] },
      { who: 'Narrator', text: 'Beyond it, flat stones unfold from the island and stretch down into the clouds, one after another, like a path remembered.', cam: [10.0, 4.8, -1.5], look: [8.4, -1.4, -15.5] },
      { who: 'Pip', text: 'Well. That is either a road or a very tidy fall. Come along, Pip.' }
    ]);
    g.setCheckpoint(2.4, 9.6, true);
  }
  g.addInteractable({
    x: 5.6, z: -8.2, radius: 3.1,
    prompt: () => (gardenDone() ? 'The Moon Gate — step into a dreaming realm' : 'The Moon Gate is closed (wake the 3 garden lanterns)'),
    action: async () => {
      if (!gardenDone()) { g.audio.sfx('deny'); await g.dialogue([['Narrator', 'A gate of twisted briar sleeps across the Moon Gate. Three garden lanterns keep it bound. Wake them all with Starburst.']]); return; }
      g.audio.sfx('ui'); g.ui.openModal('gate', g.gateData());
    }
  });

  // ----- residents who move in as the house grows
  const addResident = (id, model, x, z, yaw, br, prompt) => {
    model.position.set(x, 0, z); model.rotation.y = yaw; root.add(model); if (br) g.addBlockerCircle(x, z, br);
    residents[id] = { model, refs: model.userData, x, z, homeYaw: yaw, next: 0 };
    if (!g.state.metChars.includes(id)) g.state.metChars.push(id);
    g.addInteractable({ x, z, radius: 2.6, prompt, action: async () => { await g.npcTalk(id); if (g.state.talks[id] >= 3) g.audio.sfx('star'); } });
  };
  if (stage >= 1) addResident('vael', createVael(), 2.8, -2.6, -0.27, 0.78, 'Talk to Sir Vael');
  if (stage >= 2) {
    addResident('brindle', createBrindle(), 10.6, -2.8, -0.8, 0.72, 'Talk to Mother Brindle');
    const pot = createCauldron({ radius: 0.95, height: 0.95, color: '#2e2c70', trim: '#c98a3a', liquid: '#9cff4a', light: 5, lightDist: 6 }); pot.position.set(9.25, 0, -1.35); pot.scale.setScalar(0.62); root.add(pot); residents.__pot = pot;
    g.addBlockerCircle(9.25, -1.35, 0.9);
  }
  if (stage >= 4) addResident('fiddler', createFiddler(), 3.3, -6.3, -0.25, 0.78, 'Talk to the Fiddler');
  if (stage >= 3) {
    addResident('rootqueen', createRootQueen(), 11.5, 7.3, -1.52, 1.55, 'Talk to the Root Queen');
    for (const [x, z, c, c2] of [[9.1, 8.6, '#f0c8ff', '#ffe9a8'], [13.0, 5.3, '#ffb7d1', '#ffe9a8'], [13.3, 9.2, '#cfe0ff', '#ffd166'], [10.2, 10.4, '#f0c8ff', '#ffe9a8']]) { const f = createMoonflower({ lit: true, color: c, color2: c2, h: 1.0 + (x % 0.3) }); f.position.set(x, 0, z); root.add(f); }
  }

  // ----- garden dressing
  const treeDefs = [['twisted', -14.2, -2.6, 1.25, 0.5], ['twisted', 13.9, -3.6, 1.15, 2.0], ['pine', -6.4, 13.2, 1.0, 0.4], ['pine', 12.8, 12.0, 1.0, 1.2], ['mushroom', 6.2, 12.4, 0.85, 0], ['twisted', -12.6, 9.8, 1.05, 2.6], ['pine', -10.6, -7.3, 0.95, 1.8], ['bramble', 8.4, -9.6, 0.85, 0.3], ['twisted', 15.0, 2.0, 0.9, 1.1]];
  for (const [k, x, z, sc, ry] of treeDefs) { const t = createTree(k, { scale: sc }); t.position.set(x, 0, z); t.rotation.y = ry; root.add(t); if (k !== 'mushroom') g.addBlockerCircle(x, z, 0.62 * sc); }
  for (const [x, z, c] of [[-5.8, 4.0, '#ffd166'], [3.7, 8.7, '#ff9b63'], [-0.8, 3.5, '#ffd166'], [6.4, -4.4, '#c59bff'], [-9.4, -0.9, '#ffd166'], [11.2, 3.5, '#ff9b63']]) {
    const l = createLantern(c, { lit: true }); l.position.set(x, 0, z); l.rotation.y = Math.atan2(-x, -z); root.add(l);
  }
  for (const [x, z, c] of [[-8.8, 8.3, '#f0c8ff'], [-10.6, 10.1, '#ffe9a8'], [-7.0, 6.5, '#ffb7d1'], [3.2, 4.8, '#ffe9a8'], [-2.4, 5.2, '#f0c8ff'], [1.6, 10.4, '#ffb7d1'], [-12.0, 1.2, '#ffe9a8']]) {
    const f = createMoonflower({ lit: true, color: c, h: 0.95 + ((x * 7 + z) % 0.35) }); f.position.set(x, 0, z); root.add(f);
  }
  for (const [x, z, r, s, col] of [[-12.2, 11.4, 1.1, 0.8, '#3b3476'], [13.6, 10.8, 1.3, 0.9, '#3b4a86'], [14.4, -1.0, 0.9, 0.7, '#40377a'], [-13.4, 2.6, 0.9, 0.6, '#3b3476'], [8.8, -8.4, 0.8, 0.6, '#3b3476'], [-7.0, -1.8, 1.0, 0.65, '#423a80']]) {
    const rk = createRock(s * 1.3, col, Math.floor(x * 3 + z)); rk.position.set(x, 0, z); rk.rotation.y = r * 2; root.add(rk);
  }
  for (const [x, z, c, s] of [[-9.7, -6.2, '#b8ff38', 0.8], [14.0, 6.0, '#c59bff', 0.7], [-13.2, 7.4, '#6fb8ff', 0.65], [4.4, -11.0, '#b8ff38', 0.75]]) { const cr = createCrystalCluster(c, s); cr.position.set(x, 0, z); root.add(cr); }

  // ----- collectibles: 10 stars + dandelion crown
  g.addCollectibles([
    { type: 'star', x: -11.6, y: 1.3, z: 0.5 }, { type: 'star', x: -11.2, y: 1.3, z: 8.8 }, { type: 'star', x: -3.4, y: 1.3, z: 11.0 }, { type: 'star', x: 1.2, y: 1.3, z: 12.8 },
    { type: 'star', x: 8.6, y: 2.7, z: 9.8 }, { type: 'star', x: 12.4, y: 1.3, z: 2.4 }, { type: 'star', x: 9.8, y: 1.3, z: -6.4 }, { type: 'star', x: 3.4, y: 1.3, z: -10.4 },
    { type: 'star', x: -8.6, y: 1.3, z: 5.4 }, { type: 'star', x: 5.2, y: 1.3, z: 12.6 },
    { type: 'hat', id: 'dandelion', x: -12.5, y: 1.2, z: 3.7, scale: 0.95 }
  ]);

  // ----- ticker: smoke, residents idling, ghost reflection, barks
  const hist = []; const barked = new Set(); const t0 = performance.now();
  const camSmoke = new THREE.Vector3();
  g.addTicker((dt, t) => {
    gate.userData.portalMat.uniforms.uTime.value = t; gate.userData.spr.material.opacity = 0.45 + 0.2 * Math.sin(t * 2.2);
    if (gardenDone()) {
      if (pathShow < 1) pathShow = Math.min(1, pathShow + dt * 0.6);
      if (pathShow >= 1 && gateVeil.visible) { gateVeil.visible = false; gateVeil.scale.y = 1; gateVeil.rotation.z = 0; }
    }
    updatePathVisual(pathShow);
    for (const p of puffs) { const k = (t * 0.15 + p.off) % 1; p.sp.position.set(smokeAt.x + Math.sin(k * 5 + p.off * 8) * 0.6 + k * 1.7, smokeAt.y + k * 5.6, smokeAt.z + Math.cos(k * 4 + p.off * 6) * 0.4); const sc = 0.6 + k * 2.4; p.sp.scale.set(sc * 1.45, sc, 1); p.sp.material.opacity = 0.42 * (1 - k) * Math.min(1, k * 6); }
    wren.position.y = 7.05 + Math.sin(t * 1.7) * 0.08; wren.rotation.y = 0.35 + Math.sin(t * 0.6) * 0.14;
    if (residents.__pot) residents.__pot.userData.update(t);
    const a = g.actor; if (!a) return;
    // ghost reflection
    hist.push({ x: a.x, z: a.z, yaw: a.yaw, t: performance.now() }); while (hist.length && performance.now() - hist[0].t > 1300) hist.shift();
    let src = a; if (g.curseLevel() >= 2) { const target = performance.now() - 720; let pick = hist[0] || a; for (const h of hist) { if (h.t >= target) { pick = h; break; } pick = h; } src = pick; }
    const dPool = Math.hypot(a.x - 5.6, a.z - 6.4);
    ghost.visible = dPool < 10.5;
    if (ghost.visible) {
      let ox = (src.x - 5.6) * 0.16, oz = (src.z - 6.4) * 0.16; const ol = Math.hypot(ox, oz), m = 1.05; if (ol > m) { ox = ox / ol * m; oz = oz / ol * m; }
      ghost.position.set(5.6 + ox, 0.3 + Math.sin(t * 2.2) * 0.04, 6.4 + oz); ghost.rotation.y = src.yaw + Math.PI + Math.sin(t * 0.9) * 0.05;
    }
    // residents face Pip when close + idle motion + first-approach barks
    for (const [id, r0] of Object.entries(residents)) {
      if (id === '__pot') continue; const mod = r0.model, r = r0.refs; const d = Math.hypot(a.x - r0.x, a.z - r0.z);
      const wantYaw = d < 5.6 ? Math.atan2(a.x - r0.x, a.z - r0.z) : r0.homeYaw;
      mod.rotation.y = g.lerpAngle(mod.rotation.y, wantYaw, 1 - Math.exp(-dt * 4));
      if (id === 'vael') { r.torso.position.y = 1.02 + Math.sin(t * 1.4) * 0.025; r.cape.rotation.x = 0.08 + Math.sin(t * 1.2) * 0.04; r.armR.rotation.z = 0.42 + Math.sin(t * 0.9) * 0.05; }
      else if (id === 'brindle') { r.body.rotation.z = Math.sin(t * 1.1) * 0.035; r.armR.rotation.z = 0.6 + Math.sin(t * 2.2) * 0.22; r.ladle.rotation.z = Math.sin(t * 2.2 + 0.6) * 0.35; r.head.rotation.z = Math.sin(t * 0.9) * 0.06; }
      else if (id === 'fiddler') { r.body.rotation.z = Math.sin(t * 2.4) * 0.05; r.bowArm.rotation.z = -0.4 + Math.sin(t * 5.2) * 0.3; r.armL.rotation.x = 0.72 + Math.sin(t * 5.2) * 0.08; if (r.notes) { r.notes.position.y = Math.sin(t * 2) * 0.06; r.notes.rotation.y = Math.sin(t * 0.8) * 0.3; } }
      else if (id === 'rootqueen') { r.body.rotation.z = Math.sin(t * 0.9) * 0.03; r.head.rotation.z = Math.sin(t * 0.7) * 0.05; r.armL.rotation.z = -0.82 + Math.sin(t * 1.2) * 0.09; r.armR.rotation.z = 0.82 - Math.sin(t * 1.2 + 0.5) * 0.09; if (r.vines) r.vines.rotation.y = Math.sin(t * 0.8) * 0.08; }
      const ch = C_CHAR(id);
      if (d < 4.4 && !barked.has(id)) { barked.add(id); if (ch) g.ui.toast(`${ch.name}: ${g.curseLevel() >= 3 ? ch.cursed : ch.ambient}`, '', 5000); }
    }
    nib.userData.body.position.y = Math.sin(t * 2.1) * 0.035 + Math.abs(Math.sin(t * 4.2)) * 0.02; nib.userData.head.rotation.z = Math.sin(t * 1.3) * 0.07; nib.userData.armL.rotation.z = -0.55 + Math.sin(t * 1.7) * 0.08; nib.userData.armR.rotation.z = 0.68 + Math.sin(t * 1.9 + 1) * 0.1;
    if (Math.hypot(a.x - 8.96, a.z - 1.15) < 4.2 && !barked.has('nib')) { barked.add('nib'); const ch = C_CHAR('nib'); g.ui.toast(`${ch.name}: ${g.curseLevel() >= 2 ? ch.cursed : '“Honest prices! Everything is exactly worth what I say it is.”'}`, '', 5000); }
    void camSmoke; void t0;
  });

  const playerStart = { x: 0, y: 0, z: 7.6, ry: Math.PI };
  return {
    playerStart, chapterKey: s.flags.hubPrologueSeen ? 'hub' : 'hubPrologue',
    onEnter: async (G2) => {
      const st = G2.state, n = st.completedRealms.length;
      if (!st.flags.hubPrologueSeen) {
        st.flags.hubPrologueSeen = true; st.flags.hubStageSeen = 0; G2.saveGame();
        await G2.cutscene([
          { who: 'Narrator', text: 'The door of the Crooked House clicks shut behind you. Above the clouds, on a bent green island, the night is very large.', cam: [0.5, 6.8, 17.8], look: [0, 2.4, -2.0] },
          { who: 'The Moon', text: 'Good evening, little champion. Five dreaming realms are waiting. Five things you have been trying not to remember.', cam: [0.5, 7.4, 15.2], look: [4.5, 10.0, -17.5] },
          { who: 'Pip', text: 'How kind. I set out two cups tonight, you know. I do not remember deciding to.' },
          { who: 'The Moon', text: 'No. You never do.', cam: [0.5, 6.8, 17.8], look: [0, 2.4, -2.0] },
          { who: 'Pip', text: 'What did I come to wish for?' },
          { who: 'The Moon', text: 'That, dear Pip, is the game. Win my tournament, and I shall give you one wish. Perhaps the wish will tell you who the second cup is for.' },
          { who: 'Narrator', text: 'Behind you, a goblin is setting up a stall and pretending not to have been waiting. At the far edge of the garden, three dark lanterns stand before the closed Moon Gate.' }
        ]);
        G2.toast('Garden task: wake the 3 lanterns with Starburst (J or click). Jump with Space. Press E to interact.', '', 6400);
      } else if (n > (st.flags.hubStageSeen || 0)) {
        st.flags.hubStageSeen = n; G2.saveGame();
        const grow = {
          1: [['Narrator', 'While you were away, the Crooked House grew a room: a crooked potion shelf, every bottle asleep.'], ['Sir Vael', 'I have moved my polishing stand onto your lawn, wizard. Do not make it strange.'], ['Pip', 'It is... very tidy.'], ['Sir Vael', 'It is the only thing that still fits.']],
          2: [['Narrator', 'Another room has pushed out of the house: a music room, with a great golden horn on its roof.'], ['Mother Brindle', 'I have brought a small cauldron, duck. Your stove is a disgrace. I shall cook where somebody will eat it.'], ['Pip', 'There are two of us now, I suppose.'], ['Mother Brindle', 'There are always more than two, Pip Ambercap. You only ever set two bowls.']],
          3: [['Narrator', 'A greenhouse of green glass now sits in the roots of the house, and the garden smells of something growing.'], ['The Root Queen', 'I have brought my seedlings to a place with fewer teeth. Your pool is kind. I shall stand beside it.']],
          4: [['Narrator', 'A map attic has appeared above the roof, with a brass telescope pointed at nothing in particular. The Fiddler has set up beside the music room.'], ['The Fiddler', 'Doo-dle-oo! A house with a music room! I shall play you the song about coming back. It is mostly in the key of “oh no”.']],
          5: [['Narrator', 'The house has grown one last room under the eaves: a small blue door, with a star-shaped lock and no key.'], ['Pip', 'A child\'s bedroom. I do not remember asking for one.'], ['Narrator', 'It is the only door in the house that is locked. Above it hangs a painted sign with one name on it: WREN.'], ['Pip', '...Wren. Why does that name feel like a warm cup?']]
        };
        const lines = grow[Math.min(5, n)];
        if (lines) await G2.cutscene(lines.map(([who, text]) => ({ who, text })));
      }
    }
  };
}

function C_CHAR(id) { return CHAR_TABLE[id]; }
import { CHARACTERS as CHAR_TABLE } from './content.js';

