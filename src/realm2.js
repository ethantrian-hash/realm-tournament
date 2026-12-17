// Realm II — The Witch's Kitchen: three cold stoves, one enormous soup, and a mother who will not stop stirring.
import * as THREE from 'three';
import { paint, basic, M, G, GEO, glowSprite, starSprite, signBoard } from './art.js';
import { createBrindle } from './models.js';
import { addIsle, tree, rock, crystals, flower, lamp, starsAt, addQuestNpc, crate, barrel, banner, createBurner } from './scene_kit.js';
import { createCauldron, createTable, createSmallChair, createBottle } from './props.js';

const PAL2 = {
  sky1: '#1c0726', sky2: '#491148', sky3: '#a8322e', sky4: '#ffcf6a', seed: 21, fog: '#280c30', fogDensity: 0.011,
  rock: '#3a1a34', rock2: '#5c273f', crystal: '#ffcf6a',
  hemiSky: '#ffb48a', hemiGround: '#2c102e', hemiI: 1.25, sun: '#ffe0c0', sunI: 2.3, rimA: '#ff5c6e', rimB: '#ffd166'
};

export function buildRealm2(g) {
  const s = g.state;
  g.beginWorld('realm2', PAL2, { theme: 'realm2', camYaw: 0, camPitch: 0.84 });

  // ----- the long table, the simmering floor, the oven heart, and the spice shelf
  addIsle(g, 0, 14, 10.2, PAL2, 'kitchen', { crystals: ['#ffcf6a', '#ff7a3c'] });
  addIsle(g, 0, 0, 11.8, PAL2, 'kitchen', { visY: -0.05, crystals: ['#ffcf6a', '#b8ff38'] });
  addIsle(g, 0, -16, 9.6, PAL2, 'kitchen', { visY: -0.1, crystals: ['#ff7a3c', '#ffcf6a'] });
  addIsle(g, -12.0, 4.6, 4.6, PAL2, 'kitchen', { visY: -0.15, seg: 18, topSeg: 32, repeat: 2, crystals: ['#ffcf6a'] });
  banner(g, "THE WITCH'S KITCHEN", 0, 2.6, 21.6, { w: 3.4, h: 0.8, bg: '#3a1030' });

  // ----- K1: the long table
  addQuestNpc(g, 'barmy', { ry: 0.4 });
  const table = createTable(); table.position.set(-4.6, 0, 14.6); table.scale.setScalar(1.25); table.rotation.y = 0.18; g.root.add(table);
  g.addBlockerCircle(-4.6, 14.6, 1.4);
  for (const [x, z, ry] of [[-6.2, 13.4, 2.2], [-3.0, 15.8, -0.7], [-5.8, 16.0, 0.4]]) { const c = createSmallChair(); c.position.set(x, 0, z); c.rotation.y = ry; g.root.add(c); }
  const pot = createCauldron({ radius: 1.05, height: 1.0, color: '#2e2c70', trim: '#c98a3a', liquid: '#9cff4a', light: 5, lightDist: 7 });
  pot.position.set(4.8, 0, 17.4); pot.scale.setScalar(0.62); g.root.add(pot); g.addBlockerCircle(4.8, 17.4, 0.95);
  for (const [x, z, s2, ry] of [[-8.8, 20.4, 0.7, 0.3], [8.6, 20.8, 0.6, 1.1], [-9.2, 8.6, 0.55, 2.2]]) crate(g, x, z, s2, 0, ry);
  barrel(g, -9.8, 19.2, 0.75); barrel(g, 9.4, 12.2, 0.7);
  for (const [x, z, c] of [[-8.4, 18.6, '#ffcf6a'], [6.6, 20.2, '#ff9b63'], [8.8, 14.4, '#ffcf6a'], [-1.6, 21.8, '#ffb347']]) lamp(g, c, x, z, Math.atan2(-x, 14 - z));
  for (const [x, z, c] of [[-7.2, 11.2, '#f0c8ff'], [2.2, 12.4, '#ffe9a8'], [7.2, 11.4, '#ffb7d1'], [-2.4, 18.8, '#ffe9a8']]) flower(g, x, z, c, '#ffe9a8', true, 0.9);
  starsAt(g, [[-8.6, 16.4], [6.6, 20.2], [8.8, 14.4], [-1.6, 21.8]]);
  g.addCheckpointZone(0, 18.4, 2.2);
  g.addReturnGate(-7.8, 18.8, 2.12, { color: '#ffcf6a', label: 'The moon mirror', prompt: 'Step back through the moon mirror to the Crooked House' });

  // ----- high pantry shelf (bramble ladder)
  const shelfGrp = new THREE.Group(); shelfGrp.position.set(7.9, 0, 16.0); g.root.add(shelfGrp);
  const wood = paint('#5b3525', { style: 'wood', rough: 0.4 }); const woodD = paint('#33201c', { style: 'wood' });
  M(shelfGrp, GEO.box(4.0, 0.25, 3.8), wood, [0, 2.72, 0]);
  M(shelfGrp, GEO.box(4.1, 0.12, 3.9), woodD, [0, 2.56, 0]);
  for (const [x, z] of [[-1.9, -1.8], [1.9, -1.8], [-1.9, 1.8], [1.9, 1.8]]) M(shelfGrp, GEO.cyl(0.09, 0.11, 2.6, 6), woodD, [x, 1.3, z]);
  for (let i = 0; i < 5; i++) { const b = createBottle(['#ff5d6f', '#6fb8ff', '#a9f23c', '#ffd166', '#c38bff'][i], 0.9); b.position.set(-1.5 + i * 0.72, 2.86, -1.1 + (i % 2) * 0.5); shelfGrp.add(b); }
  for (let i = 0; i < 3; i++) M(shelfGrp, GEO.cyl(0.22, 0.26, 0.34, 7), paint('#c98a3a', { style: 'metal', metal: 0.4, rough: 0.3 }), [-1.2 + i * 1.2, 3.02, 0.9]);
  banner(g, 'HIGH PANTRY', 7.9, 3.9, 14.1, { w: 2.2, h: 0.55, bg: '#3a1030' });
  g.addRectZone(7.9, 16.0, 4.2, 4.0, { y: 2.85 });
  g.addBrambleLadder({ id: 'pantry', x: 5.35, z: 16.55, topX: 6.7, topZ: 16.2, topY: 2.85, label: 'Grow a bramble ladder to the high pantry', facing: 0.6 });
  g.addCollectibles([
    { type: 'hat', id: 'potlid', x: 7.9, y: 4.15, z: 15.8, scale: 0.95 },
    { type: 'star', x: 8.6, y: 3.9, z: 16.6 }, { type: 'star', x: 6.9, y: 3.9, z: 15.0 }
  ]);

  // ----- K2: the simmering floor
  const bigPot = createCauldron({ radius: 1.15, height: 1.1, color: '#2e2c70', trim: '#c98a3a', liquid: '#9cff4a', light: 7, lightDist: 9 });
  bigPot.position.set(-7.6, 0, 2.4); bigPot.scale.setScalar(0.72); g.root.add(bigPot); g.addBlockerCircle(-7.6, 2.4, 1.2);
  for (const [x, z, r] of [[-7.6, 2.4, 1.6], [-3.4, -0.8, 1.2], [2.6, 3.2, 1.4]]) { const spill = M(g.root, new THREE.CircleGeometry(r, 18), basic('#9cff4a', { mult: 0.35, opacity: 0.4, depthWrite: false }), [x, 0.06, z], { rx: -Math.PI / 2, cast: false, recv: false }); spill.renderOrder = 1; }
  for (const [x, z, s2, ry] of [[-9.6, -2.2, 0.7, 0.4], [9.2, 1.4, 0.6, 1.2], [8.8, -6.4, 0.55, 2.1]]) crate(g, x, z, s2, 0, ry);
  barrel(g, -9.4, 6.8, 0.75); barrel(g, 9.6, 6.2, 0.7);
  for (const [x, z, c] of [[-9.2, -3.4, '#ffcf6a'], [8.8, -4.2, '#ff9b63'], [3.8, 6.2, '#ffcf6a'], [-4.2, 8.6, '#ffb347'], [9.4, 3.4, '#ffcf6a'], [-1.8, -6.4, '#ffb347']]) lamp(g, c, x, z, Math.atan2(-x, -z));
  for (const [x, z, c] of [[-5.2, 6.8, '#f0c8ff'], [5.6, 8.4, '#ffe9a8'], [-8.4, -6.2, '#ffb7d1'], [6.4, -7.2, '#cfe0ff']]) flower(g, x, z, c, '#ffe9a8', true, 0.95);
  starsAt(g, [[-9.2, -3.4], [8.8, -4.2], [3.8, 6.2], [-4.2, 8.6], [9.4, 3.4], [-1.8, -6.4]]);
  g.addCollectibles([{ type: 'drawing', index: 1, x: -9.6, y: 1.35, z: 4.6 }]);
  g.addCheckpointZone(0, 6.4, 2.2);

  // spice shelf dressing
  const shelf = new THREE.Group(); shelf.position.set(-12.0, 0, 4.6); shelf.rotation.y = 1.2; g.root.add(shelf);
  M(shelf, GEO.box(2.6, 2.2, 0.5), wood, [0, 1.1, 0]);
  for (let i = 0; i < 3; i++) M(shelf, GEO.box(2.4, 0.08, 0.6), woodD, [0, 0.5 + i * 0.62, 0.06]);
  for (let i = 0; i < 9; i++) { const b = createBottle(['#ff5d6f', '#6fb8ff', '#a9f23c', '#ffd166', '#c38bff', '#ff8f52'][i % 6], 0.7); b.position.set(-1.0 + (i % 3) * 0.95, 0.56 + Math.floor(i / 3) * 0.62, 0.24); shelf.add(b); }
  g.addBlockerCircle(-12.0, 4.6, 1.2);
  banner(g, 'SPICE SHELF', -12.0, 2.9, 4.6, { w: 2.2, h: 0.55, bg: '#3a1030', ry: 1.2 });

  // ----- three cold stoves keep the pot-lid wall shut
  const barrier = g.addBlockerRect(0, -9.4, 20, 1.5);
  const barrierGrp = new THREE.Group(); g.root.add(barrierGrp);
  const copper = paint('#b96b3f', { style: 'metal', metal: 0.5, rough: 0.28 });
  for (let i = 0; i < 5; i++) {
    const lid = new THREE.Group(); lid.position.set(-6 + i * 3, 0, -9.4); lid.rotation.y = i * 0.2; barrierGrp.add(lid);
    M(lid, GEO.cyl(1.15, 1.15, 0.22, 12), copper, [0, 1.1, 0], { rx: Math.PI / 2 });
    M(lid, GEO.torus(1.15, 0.1, 5, 18), paint('#7a4a2c', { style: 'wood' }), [0, 1.1, 0.02]);
    M(lid, GEO.cyl(0.18, 0.24, 0.5, 7), copper, [0, 1.1, 0.3], { rx: Math.PI / 2 });
    M(lid, GEO.cyl(0.1, 0.12, 2.2, 6), paint('#3a211c', { style: 'wood' }), [0, 0.55, -0.2]);
    const gl = glowSprite('#ff9b63', 2.6, 0.25, 1.0); gl.position.set(0, 1.2, 0.3); lid.add(gl);
  }
  let opened = !!s.flags.r2BarrierOpen;
  if (opened) { barrier.active = false; barrierGrp.visible = false; }
  const burners = [];
  function openBarrier() {
    if (opened) return; opened = true; s.flags.r2BarrierOpen = true; barrier.active = false; barrierGrp.visible = false;
    g.audio.sfx('gate'); g.fxBurst(0, 1.4, -9.4, '#ffb347', 16, 1.0);
    g.toast('The pot lids lift and stack themselves. The oven heart is open.', 'good', 4400);
    g.setCheckpoint(0, -7.6, true); g.saveGame();
  }
  function checkBurners() { if (burners.length && burners.every(b => b.lit)) openBarrier(); }
  const burnerDefs = [[-5.6, -2.0], [5.6, -2.6], [0.2, 4.8]];
  for (let i = 0; i < burnerDefs.length; i++) {
    const [x, z] = burnerDefs[i]; const b = createBurner('#ff8a3a'); b.position.set(x, 0, z); g.root.add(b);
    g.addBlockerCircle(x, z, 0.88);
    burners.push(g.addLightable({ id: `burner${i + 1}`, group: b, x, z, y: 0, radius: 2.7, spellRadius: 9.5, color: '#ff8a3a', prompt: 'Light the stove with Starburst', onLit: checkBurners }));
  }
  checkBurners();
  banner(g, 'THE OVEN HEART', 0, 2.4, -7.2, { w: 2.9, h: 0.7, bg: '#3a1030' });

  // ----- brewing: three ingredients, a spoon-size draught, and a tiny recipe
  let brewT = 0;
  const ingDefs = [
    { id: 'puff', flag: 'r2IngPuff', name: 'Puffcap', x: -8.6, z: 12.4, color: '#c38bff' },
    { id: 'sneeze', flag: 'r2IngSneeze', name: 'Sneeze in a Bottle', x: -9.8, z: 5.8, color: '#8fd0ff' },
    { id: 'dew', flag: 'r2IngDew', name: 'Moon Dew', x: 7.8, z: 4.6, color: '#9cff4a' }
  ];
  for (const d of ingDefs) {
    const grp = new THREE.Group(); grp.position.set(d.x, 0, d.z); grp.visible = !s.flags[d.flag]; g.root.add(grp);
    M(grp, GEO.cyl(0.3, 0.38, 0.35, 7), paint('#5b3525', { style: 'wood' }), [0, 0.17, 0]);
    M(grp, GEO.ico(0.26, 1), paint(d.color, { style: 'crystal', rough: 0.3 }), [0, 0.58, 0], { sy: 1.2 });
    const gl = glowSprite(d.color, 1.5, 0.42, 0.9); gl.position.set(0, 0.62, 0); grp.add(gl);
    g.addInteractable({
      x: d.x, z: d.z, radius: 2.2,
      prompt: () => (s.flags[d.flag] ? `${d.name} — taken` : `Take the ${d.name}`),
      enabled: () => !s.flags[d.flag],
      action: () => {
        s.flags[d.flag] = true; g.saveGame(); grp.visible = false;
        const n = ingDefs.filter(q => s.flags[q.flag]).length;
        g.audio.sfx('note' + Math.min(3, n - 1)); g.fxBurst(d.x, 0.7, d.z, d.color, 10, 0.6);
        g.toast(n === 3 ? 'All three ingredients found. Brew them in the cauldron by the long table.' : `${d.name} picked up (${n}/3).`, 'good', 3600);
      }
    });
  }
  g.addInteractable({
    x: 3.6, z: 16.4, radius: 2.5,
    prompt: () => (s.flags.r2Brewed ? 'Sip the spoon-size draught again' : 'Brew a spoon-size draught in the cauldron'),
    action: () => {
      const n = ingDefs.filter(q => s.flags[q.flag]).length;
      if (n < 3) { g.toast(`The cauldron needs three ingredients. You have ${n} of 3.`, 'warn', 3400); return; }
      const first = !s.flags.r2Brewed;
      if (first) { s.flags.r2Brewed = true; g.saveGame(); }
      brewT = 30; g.audio.sfx('spell'); g.fxBurst(4.8, 1.2, 17.4, '#9cff4a', 18, 1.0);
      g.toast(first ? 'Spoon-size! Now you can read the tiny recipe under the long table.' : 'Another sip. You are spoon-size again. The tiny recipe book is under the long table.', 'good', first ? 5000 : 3800);
    }
  });
  const tinyBook = new THREE.Group(); tinyBook.position.set(-3.8, 0.5, 14.2); g.root.add(tinyBook);
  M(tinyBook, GEO.box(0.34, 0.09, 0.26), paint('#b23a48', { rough: 0.5 }), [0, 0, 0]);
  M(tinyBook, GEO.box(0.27, 0.07, 0.22), paint('#ffe9c4', { rough: 0.8 }), [0.02, 0.02, 0]);
  const bookGl = glowSprite('#ffd166', 1.3, 0.35, 0.9); bookGl.position.set(0, 0.25, 0); tinyBook.add(bookGl);
  g.addInteractable({
    x: -3.6, z: 14.2, radius: 2.6,
    prompt: () => (brewT > 0 ? 'Read the tiny recipe book' : 'Look at the tiny recipe book'),
    action: async () => {
      if (brewT <= 0) { g.toast('The letters are the size of crumbs. You need to be spoon-size to read them.', 'warn', 3600); return; }
      if (s.flags.r2RecipeRead) { g.toast('The recipe says: “Feed the ones who wait. Eat with the ones who cook.”', '', 3600); return; }
      s.flags.r2RecipeRead = true; g.addTokens(3); g.saveGame(); g.audio.sfx('note2'); g.fxBurst(-3.8, 0.7, 14.2, '#ffd166', 10, 0.6);
      await g.dialogue([['Narrator', 'The letters are the size of peas, and you are smaller than a spoon. You can read every word.'], ['Pip', '“Feed the ones who wait. Eat with the ones who cook. Leave a place set for the one who left.”'], ['Narrator', 'Three moon tokens roll out from between the pages.']]);
    }
  });

  // ----- the talking jar
  const jar = new THREE.Group(); jar.position.set(-2.9, 0, 17.0); g.root.add(jar);
  M(jar, GEO.cyl(0.34, 0.3, 0.72, 9), basic('#8ff0d8', { opacity: 0.42, depthWrite: false }), [0, 0.5, 0]);
  M(jar, GEO.cyl(0.37, 0.37, 0.1, 9), paint('#c98a3a', { style: 'metal', metal: 0.4, rough: 0.3 }), [0, 0.9, 0]);
  for (const sx of [-0.11, 0.11]) M(jar, GEO.cyl(0.04, 0.04, 0.03, 6), basic('#161024'), [sx, 0.63, 0.31], { rx: Math.PI / 2 });
  M(jar, GEO.box(0.17, 0.03, 0.03), basic('#161024'), [0, 0.49, 0.32]);
  const jarGl = glowSprite('#9cff4a', 1.4, 0.3, 0.9); jarGl.position.set(0, 0.55, 0); jar.add(jarGl);
  g.addBlockerCircle(-2.9, 17.0, 0.4);
  g.addInteractable({
    x: -2.9, z: 17.0, radius: 2.4,
    prompt: () => (s.flags.r2JarOpened ? 'Talk to the empty jar' : 'Talk to the talking jar'),
    action: async () => {
      if (s.flags.r2JarOpened) { g.toast('The jar: “I am out. I am everywhere. Try the bread.”', '', 3000); return; }
      s.flags.r2JarOpened = true; g.addTokens(1); g.saveGame(); g.audio.sfx('hat'); g.fxBurst(-2.9, 0.8, 17.0, '#9cff4a', 10, 0.6);
      await g.dialogue([['Narrator', 'A jar beside the table clears its throat. It has a face drawn in flour.'], ['The Jar', 'Let me out, wizard. I have been shut in since the soup was young. I promise to be small and useful.'], ['Pip', 'You are a jar of yeast.'], ['The Jar', 'I am a jar of potential. Same thing on a warm night. One token for the interview.']]);
    }
  });

  // ----- enemies
  g.spawnEnemy('potboggart', 4.2, 1.2, { key: 'r2potA' });
  g.spawnEnemy('potboggart', -3.8, -5.2, { key: 'r2potB' });
  g.spawnEnemy('spoonimp', -4.4, 2.2, { key: 'r2spoonA' });
  g.spawnEnemy('spoonimp', 3.0, -13.0, { key: 'r2spoonB' });

  // ----- K3: Mother Brindle and her cauldron
  const brindle = createBrindle(); brindle.position.set(0, 0, -20.6); brindle.rotation.y = 0.05; g.root.add(brindle);
  const refs = brindle.userData;
  const bossPot = createCauldron({ radius: 1.3, height: 1.2, color: '#2e2c70', trim: '#c98a3a', liquid: '#ffb347', light: 8, lightDist: 10 });
  bossPot.position.set(-4.6, 0, -19.4); bossPot.scale.setScalar(0.85); g.root.add(bossPot); g.addBlockerCircle(-4.6, -19.4, 1.35);
  const halo = glowSprite('#ffe08a', 3.8, 0, 1.15); halo.position.set(0, 3.0, 0); brindle.add(halo);
  for (const [x, z, c] of [[-6.2, -14.2, '#ffcf6a'], [6.0, -15.4, '#ff9b63'], [-2.6, -22.6, '#ffb347']]) lamp(g, c, x, z, Math.atan2(-x, -16 - z));
  for (const [x, z, c] of [[-7.4, -18.2, '#f0c8ff'], [7.2, -19.6, '#ffe9a8'], [-5.6, -23.4, '#ffb7d1'], [5.4, -23.0, '#cfe0ff']]) flower(g, x, z, c, '#ffe9a8', true, 1.0);
  starsAt(g, [[-6.2, -14.2], [6.0, -15.4], [-2.6, -22.6]]);
  g.addCollectibles([{ type: 'lot', x: 3.2, y: 0.6, z: -22.8 }]);
  g.addCheckpointZone(0, -12.4, 2.2);
  g.addReturnGate(5.4, -21.8, -0.75, {
    color: '#ffcf6a', label: 'The moon mirror',
    prompt: () => (g.bosses.brindle && g.bosses.brindle.done ? 'Step through the moon mirror to the Crooked House' : 'The moon mirror is dark until the cook-off is done'),
    enabled: () => !!(g.bosses.brindle && g.bosses.brindle.done)
  });

  function tasteSoup() {
    const b = g.bosses.brindle; if (!b || !b.active || b.data.taste <= 0) return;
    b.data.tastes++; b.data.taste = 0; b.mercyPips = [0, 1, 2].map(i => i < b.data.tastes);
    g.audio.sfx('note' + Math.min(3, b.data.tastes - 1)); g.fxBurst(0, 2.0, -20.6, '#ffe08a', 8, 0.6);
    if (b.data.tastes >= 3) { g.finishBoss('soothed'); return; }
    g.toast(b.data.tastes === 1 ? 'Mother Brindle: “Hm. Too sharp. It needs something sweeter.”' : 'Mother Brindle: “Nearly. It needs someone to eat it with.”', 'good', 4200);
    b.cooldown = 1.4;
  }
  g.addInteractable({
    x: 0, z: -20.6, radius: 4.2, tone: 'good',
    prompt: () => (g.bosses.brindle && g.bosses.brindle.active && g.bosses.brindle.data.taste > 0 ? 'Taste the soup with Mother Brindle' : null),
    enabled: () => !!(g.bosses.brindle && g.bosses.brindle.active && g.bosses.brindle.data.taste > 0),
    action: tasteSoup
  });

  const boss = g.registerBoss({
    id: 'brindle', name: 'Mother Brindle', epithet: 'The Yellow-Eyed Witch', hp: 200, x: 0, z: -20.6, y: 0,
    hitRadius: 1.7, hitY: 1.6, hitH: 2.9, lockY: 4.6, tokens: 6, firstDelay: 2.0,
    arena: { x: 0, z: -16.4, r: 8.2 }, mercyLabel: 'Tastes — blow on the spoon', mercyPips: [false, false, false],
    startText: 'Mother Brindle hefts the ladle. Mind the soup; it remembers you.',
    intro: [
      { who: 'Mother Brindle', text: 'Well, well. Pip Ambercap, late for supper again. Sit down, duck — I have been cooking the same soup for years and it has never once been finished.', cam: [2.8, 2.4, -15.6], look: [0, 1.8, -20.6] },
      { who: 'Pip', text: 'I am not sure I am hungry.' },
      { who: 'Mother Brindle', text: 'Nobody ever is. That is why it is a fight. Mind the ladle.', cam: [-2.6, 2.2, -15.2], look: [0, 1.6, -19.8] }
    ],
    onStart: (b) => {
      b.data = { taste: 0, tastes: 0, pattern: 0, phase2: false };
      b.mercyPips = [false, false, false]; b.phase = 1; halo.material.opacity = 0;
      refs.body.rotation.z = 0; refs.ladle.rotation.z = 0;
    },
    update: (b, dt, t, G) => {
      const a = G.actor; if (!a) return;
      refs.body.rotation.z = Math.sin(t * 1.1) * 0.03;
      refs.armR.rotation.z = 0.6 + Math.sin(t * 2.2) * 0.2;
      refs.ladle.rotation.z = Math.sin(t * 2.2 + 0.6) * 0.3;
      refs.head.rotation.z = Math.sin(t * 0.9) * 0.05;
      if (b.data.taste > 0) {
        b.data.taste -= dt;
        halo.material.opacity = 0.5 + 0.3 * Math.sin(t * 6);
        refs.ladle.rotation.z = -0.5 + Math.sin(t * 3) * 0.1;
        if (b.data.taste <= 0) { b.data.taste = 0; halo.material.opacity = 0; b.cooldown = 1.0; }
        return;
      }
      halo.material.opacity = 0;
      if (b.cooldown > 0) return;
      const p2 = b.data.phase2;
      b.data.pattern++;
      if (b.data.pattern % 2 === 1) {
        G.audio.sfx('telegraph');
        const offs = p2 ? [[0, 0], [1.9, 0.8], [-1.9, -0.8], [0.6, 2.0]] : [[0, 0], [1.7, 0.9], [-1.7, -0.9]];
        offs.forEach(([ox, oz], i) => G.spawnHazard({ x: a.x + ox, z: a.z + oz, r: 2.2, delay: 1.0 + i * 0.28, dmg: 13, owner: 'boss', color: i % 2 ? '#ffb347' : '#ff5a4d' }));
        b.cooldown = p2 ? 1.3 : 1.7;
      } else {
        G.audio.sfx('telegraph');
        G.spawnHazard({ x: a.x, z: a.z, r: 3.0, delay: 1.25, dmg: 15, owner: 'boss', color: '#ff5a4d' });
        G.spawnHazard({ x: -4.6, z: -19.4, r: 3.4, delay: 1.55, dmg: 12, owner: 'boss', color: '#ffb347' });
        b.cooldown = p2 ? 1.4 : 1.9;
      }
      if (b.data.pattern % 2 === 0) {
        b.data.taste = 6.0;
        G.toast('Mother Brindle lifts the ladle and blows on the soup. Press E beside her to taste it.', 'good', 4600);
        G.audio.sfx('ring');
      }
    },
    onDamage: (b, n, src, G) => {
      if (b.data.taste > 0) { b.data.taste = 0; halo.material.opacity = 0; G.toast('Mother Brindle: “Do not poke me while I am tasting!”', 'warn', 2600); }
      return true;
    },
    onHp: (b, G) => {
      if (!b.data.phase2 && b.hp <= b.maxHp * 0.5) { b.data.phase2 = true; b.phase = 2; G.toast('The soup begins to boil over. Mother Brindle stirs faster.', 'warn', 3200); }
    },
    onFinish: async (b, mode, G) => {
      s.flags.r2done = true;
      if (!s.completedRealms.includes('realm2')) s.completedRealms.push('realm2');
      G.markMet('brindle'); halo.material.opacity = 0;
      if (mode === 'soothed') {
        await G.cutscene([
          { who: 'Narrator', text: 'Mother Brindle sets the ladle down. The kitchen goes quiet — properly quiet, for the first time in years.', cam: [2.6, 2.2, -16.4], look: [0, 1.7, -20.6] },
          { who: 'Mother Brindle', text: 'You tasted it. Nobody tastes it. They fight, or they run, or they tell me to move on.' },
          { who: 'Pip', text: 'It needs someone to eat it with.' },
          { who: 'Mother Brindle', text: '...Yes. It does. My Ada loved it with too much pepper. I have been cooking her back to life for longer than I can count, and the broth remembers her, but the chair does not.' },
          { who: 'Pip', text: 'I am sorry. I do not remember who I have lost. Only that I keep setting an extra place.' },
          { who: 'Mother Brindle', text: 'Then sit down, duck. Eat something. And take this: a cook\'s trick. If the way is blocked, grow something that climbs.' },
          { who: 'Narrator', text: 'She presses a warm seed into your palm. It sprouts two tiny leaves before you have closed your fingers.' }
        ]);
      } else {
        await G.cutscene([
          { who: 'Narrator', text: 'The ladle clatters to the floor. Mother Brindle looks at the spilled soup for a long moment, then laughs — a wet, surprised laugh.', cam: [2.6, 2.2, -16.4], look: [0, 1.7, -20.6] },
          { who: 'Mother Brindle', text: 'Well. You have knocked the pot off the stove. Nobody has done that in a very long time.' },
          { who: 'Pip', text: 'I am sorry about the soup.' },
          { who: 'Mother Brindle', text: 'Do not be. It was never going to bring her back. Take this seed, wizard. If the way is blocked, grow something that climbs. And if you ever remember who you are cooking for — come back and tell me.' }
        ]);
      }
      G.learnSpell('bramble');
      G.setCheckpoint(0, -14.0, true);
      G.toast('The moon mirror by the oven is awake.', 'gold', 4200);
      G.saveGame();
    }
  });
  void boss;

  g.addInteractable({
    x: 0, z: -19.2, radius: 3.6,
    prompt: () => (g.bosses.brindle && g.bosses.brindle.done ? 'Talk to Mother Brindle' : 'Challenge Mother Brindle to a cook-off'),
    enabled: () => !(g.bosses.brindle && g.bosses.brindle.active),
    action: () => { if (g.bosses.brindle && g.bosses.brindle.done) g.npcTalk('brindle'); else g.startBoss('brindle'); }
  });

  g.addTicker((dt, t) => {
    if (brewT > 0) {
      brewT -= dt; const a = g.actor;
      if (a && a.group) a.group.scale.setScalar(a && Math.hypot(a.x + 3.6, a.z - 14.2) < 4.4 ? 0.34 : 0.64);
      if (brewT <= 0 && a && a.group) a.group.scale.setScalar(0.64);
    }
    jarGl.material.opacity = 0.24 + 0.1 * Math.sin(t * 3.1);
    jar.rotation.z = Math.sin(t * 1.7) * 0.03; bookGl.material.opacity = brewT > 0 ? 0.5 + 0.2 * Math.sin(t * 5) : 0.28;
    pot.userData.update(t); bigPot.userData.update(t); bossPot.userData.update(t);
    const b = g.bosses.brindle;
    if (!b || !b.active) {
      refs.body.rotation.z = Math.sin(t * 1.1) * 0.03;
      refs.armR.rotation.z = 0.6 + Math.sin(t * 2.2) * 0.2;
      refs.ladle.rotation.z = Math.sin(t * 2.2 + 0.6) * 0.3;
      refs.head.rotation.z = Math.sin(t * 0.9) * 0.05;
      halo.material.opacity = 0;
    }
    for (const l of burners) if (l.lit && l.group && l.group.userData.light) l.group.userData.light.intensity = 10 + Math.sin(t * 9 + l.x) * 1.6;
    barrierGrp.children.forEach((c, i) => { c.rotation.y = i * 0.2 + Math.sin(t * 0.5 + i) * 0.02; });
  });

  return {
    playerStart: { x: 0, y: 0, z: 19.0, ry: Math.PI }, chapterKey: 'realm2',
    onEnter: async (G2) => {
      if (G2.actor && G2.actor.group) G2.actor.group.scale.setScalar(0.64);
      if (!s.flags.r2Seen) {
        s.flags.r2Seen = true; G2.saveGame();
        await G2.cutscene([
          { who: 'Narrator', text: 'The Witch\'s Kitchen smells of burnt sugar, pepper and something older. Copper pots hang from the ceiling like sleeping bells.', cam: [0, 7.0, 28.0], look: [0, 2.0, 4.0] },
          { who: 'Pip', text: 'A kitchen. Good. Kitchens are sensible places. Nothing in a kitchen has ever tried to—' },
          { who: 'Narrator', text: 'A pot lid rattles somewhere south, as if clearing its throat.' }
        ]);
      }
    }
  };
}
