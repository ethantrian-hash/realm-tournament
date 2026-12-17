// Realm V — Pinewood Night Market: three stubborn seals, one auction, and a girl who used to sell drawings.
import * as THREE from 'three';
import { paint, basic, M, G, GEO, glowSprite, starSprite, signBoard, mergeStatic } from './art.js';
import { createAuctioneer, createWrenShadow, createVael, setVaelVisor } from './models.js';
import { addIsle, tree, rock, crystals, flower, lamp, starsAt, addQuestNpc, crate, barrel, banner } from './scene_kit.js';
import { createStall, createShoutingStall, createTrellisSeal, createSilentBell, createChimeCrystal, createLantern, createTree } from './props.js';

const PAL5 = {
  sky1: '#0a0620', sky2: '#2a0f4a', sky3: '#7a1f5c', sky4: '#ffcf6a', seed: 51, fog: '#1a0a2e', fogDensity: 0.011,
  rock: '#2a1a44', rock2: '#43265c', crystal: '#ffcf6a',
  hemiSky: '#c8a8ff', hemiGround: '#1e0f2e', hemiI: 1.25, sun: '#ffe0c0', sunI: 2.3, rimA: '#ff5c6e', rimB: '#ffd166'
};

export function buildRealm5(g) {
  const s = g.state;
  g.beginWorld('realm5', PAL5, { theme: 'realm5', camYaw: 0, camPitch: 0.84 });

  // ----- the market terraces and the broken pier
  addIsle(g, 0, 17, 9.8, PAL5, 'market', { crystals: ['#ffcf6a', '#ff5c6e'] });
  addIsle(g, 0, 2, 11.5, PAL5, 'market', { visY: -0.05, crystals: ['#ffcf6a', '#c8a8ff'] });
  addIsle(g, 0, -15, 9.6, PAL5, 'market', { visY: -0.1, crystals: ['#ff5c6e', '#ffcf6a'] });
  addIsle(g, -12.2, 1.2, 2.9, PAL5, 'market', { y: 0.5, seg: 16, topSeg: 30, repeat: 2, crystals: ['#ffcf6a'] });
  banner(g, 'PINEWOOD NIGHT MARKET', 0, 2.6, 24.2, { w: 3.6, h: 0.8, bg: '#2a0f3a' });

  // ----- A: the lantern gate
  const stallA = createStall(); stallA.position.set(-7.6, 0, 19.6); stallA.rotation.y = 0.9; g.root.add(stallA); g.addBlockerCircle(-7.6, 19.6, 1.4);
  const stallB = createStall(); stallB.position.set(6.8, 0, 21.2); stallB.rotation.y = -0.9; g.root.add(stallB); g.addBlockerCircle(6.8, 21.2, 1.4);
  tree(g, 'pine', -8.8, 14.2, 0.9, 0.4); tree(g, 'pine', 8.8, 14.8, 0.85, 2.2);
  tree(g, 'pine', -3.2, 24.2, 0.8, 1.1); tree(g, 'pine', 3.4, 24.4, 0.8, 2.8);
  rock(g, -2.2, 25.2, 0.7, '#2a1a44', 3); rock(g, 8.4, 18.2, 0.6, '#43265c', 5);
  crystals(g, '#ffcf6a', -8.6, 18.2, 0.6); crystals(g, '#ff5c6e', 8.8, 22.4, 0.55);
  for (const [x, z, c] of [[-4.2, 19.2, '#ffb7d1'], [4.4, 22.6, '#ffe9a8'], [-7.2, 15.4, '#f0c8ff'], [6.2, 16.4, '#ffb7d1']]) flower(g, x, z, c, '#ffe9a8', true, 1.0);
  for (const [x, z, c] of [[-5.4, 21.2, '#ffcf6a'], [7.4, 18.6, '#ff5c6e'], [-2.2, 23.0, '#ffcf6a'], [7.0, 13.6, '#ffb36b']]) lamp(g, c, x, z, Math.atan2(-x, 17 - z));
  starsAt(g, [[-5.6, 20.8], [6.6, 19.4], [-2.2, 23.0], [7.0, 13.6]]);
  g.addCheckpointZone(0, 20.0, 2.2);
  g.addReturnGate(-7.2, 22.6, 2.1, { color: '#ffcf6a', label: 'The moon mirror', prompt: 'Step back through the moon mirror to the Crooked House' });
  g.spawnEnemy('maskrow', -3.4, 14.8, { key: 'r5maskA' });

  // ----- the barter chain: shiny button, blue ribbon, old receipt, brass key
  function barterFolk(x, z, color, hatColor, ry) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.root.add(grp);
    M(grp, GEO.cone(0.56, 1.45, 8), paint(color, { rough: 0.5 }), [0, 0.73, 0]);
    M(grp, GEO.ico(0.25, 1), paint('#f0c8a0', { rough: 0.5 }), [0, 1.6, 0]);
    M(grp, GEO.cone(0.34, 0.52, 7), paint(hatColor, { rough: 0.4 }), [0, 1.95, 0], { rz: 0.12 });
    const gl = glowSprite(hatColor, 1.8, 0.3, 0.9); gl.position.set(0, 1.5, 0); grp.add(gl); mergeStatic(grp);
    return grp;
  }
  barterFolk(-3.6, 21.6, '#5a3a8a', '#ffd166', 0.4);
  barterFolk(3.2, 17.2, '#8a2f4a', '#6fb8ff', -0.5);
  barterFolk(2.4, 22.6, '#2f5a6a', '#c38bff', 0.2);
  const buttonGl = M(g.root, GEO.cyl(0.24, 0.24, 0.08, 12), paint('#ffd166', { style: 'metal', metal: 0.6, rough: 0.2 }), [-5.8, 0.32, 17.4], { rx: Math.PI / 2 });
  buttonGl.renderOrder = 1; buttonGl.visible = !s.flags.r5Button;
  g.addInteractable({
    x: -5.8, z: 17.4, radius: 2.1, prompt: () => (s.flags.r5Button ? 'The button is gone' : 'Pick up the shiny button'), enabled: () => !s.flags.r5Button,
    action: () => { if (s.flags.r5Button) return; s.flags.r5Button = true; buttonGl.visible = false; g.saveGame(); g.audio.sfx('note2'); g.fxBurst(-5.8, 0.5, 17.4, '#ffd166', 8, 0.5); g.toast('A shiny brass button. Someone at the lantern gate might want it.', 'good', 3400); }
  });
  g.addInteractable({
    x: -3.6, z: 21.6, radius: 2.3, prompt: () => (s.flags.r5Ribbon ? 'Button Lady: “A pleasure, dear.”' : s.flags.r5Button ? 'Button Lady: trade the shiny button for a blue ribbon' : 'Button Lady: “Bring me something shiny.”'),
    enabled: () => !s.flags.r5Ribbon,
    action: async () => {
      if (s.flags.r5Ribbon) return;
      if (!s.flags.r5Button) { g.toast('Button Lady: “My stall is empty. Bring me something shiny and we shall see.”', '', 3200); return; }
      s.flags.r5Ribbon = true; g.addTokens(1); g.saveGame(); g.audio.sfx('buy');
      await g.dialogue([['Button Lady', 'A brass button with a tooth-mark! Perfect. Here is a blue ribbon, washed twice, and one moon token for the trouble.'], ['Pip', 'What do I do with a blue ribbon?'], ['Button Lady', 'Try the tailor by the pines. He owes everyone a favour.']]);
    }
  });
  g.addInteractable({
    x: 3.2, z: 17.2, radius: 2.3, prompt: () => (s.flags.r5Receipt ? 'Ribbon Tailor: “Wear the ribbon in good health.”' : s.flags.r5Ribbon ? 'Ribbon Tailor: trade the blue ribbon for an old receipt' : 'Ribbon Tailor: “No ribbon, no receipt.”'),
    enabled: () => !s.flags.r5Receipt,
    action: async () => {
      if (s.flags.r5Receipt) return;
      if (!s.flags.r5Ribbon) { g.toast('Ribbon Tailor: “I only trade for blue ribbon. Try Button Lady at the gate.”', '', 3200); return; }
      s.flags.r5Receipt = true; g.addTokens(1); g.saveGame(); g.audio.sfx('buy');
      await g.dialogue([['Ribbon Tailor', 'Blue ribbon! She kept her word. Take this old receipt — paid in full, for one small coat, never collected.'], ['Pip', 'It has your name on it.'], ['Ribbon Tailor', 'It has a name on it. Take it to the Keeper on the lantern gate.']]);
    }
  });
  g.addInteractable({
    x: 2.4, z: 22.6, radius: 2.3, prompt: () => (s.flags.r5Key ? 'Receipt Keeper: “The vault is all yours.”' : s.flags.r5Receipt ? 'Receipt Keeper: trade the old receipt for a brass key' : 'Receipt Keeper: “I collect old receipts.”'),
    enabled: () => !s.flags.r5Key,
    action: async () => {
      if (s.flags.r5Key) return;
      if (!s.flags.r5Receipt) { g.toast('Receipt Keeper: “No receipt, no key. That is the whole of my job.”', '', 3200); return; }
      s.flags.r5Key = true; s.flags.r5BarterDone = true; g.addTokens(2); g.saveGame(); g.audio.sfx('buy');
      await g.dialogue([['Receipt Keeper', 'Paid in full! A fine receipt. Here is the brass key to the Goblin Vault, and two moon tokens for completing the chain.'], ['Pip', 'Where is the Goblin Vault?'], ['Receipt Keeper', 'South of the lantern gate, where the roots wear a door. Knock politely.']]);
    }
  });

  // ----- the Goblin Vault
  const vault = new THREE.Group(); vault.position.set(-6.4, 0, 12.2); g.root.add(vault);
  M(vault, GEO.box(2.3, 2.5, 0.55), paint('#3a2a5c', { style: 'stone' }), [0, 1.25, 0]);
  M(vault, GEO.cyl(0.86, 0.86, 0.2, 16), paint('#c98a3a', { style: 'metal', metal: 0.55, rough: 0.25 }), [0, 1.25, 0.34], { rx: Math.PI / 2 });
  M(vault, GEO.torus(0.34, 0.07, 5, 14), paint('#ffd166', { style: 'metal', metal: 0.6, rough: 0.2 }), [0, 1.25, 0.48]);
  for (let i = 0; i < 4; i++) M(vault, GEO.cyl(0.07, 0.07, 0.14, 6), paint('#ffd166', { style: 'metal', metal: 0.6 }), [Math.cos(i * 1.57 + 0.8) * 0.62, 1.25 + Math.sin(i * 1.57 + 0.8) * 0.62, 0.47], { rx: Math.PI / 2 });
  const vaultGl = glowSprite('#ffd166', 2.2, 0.24, 0.9); vaultGl.position.set(0, 1.3, 0.5); vault.add(vaultGl);
  g.addBlockerRect(-6.4, 12.2, 2.2, 0.6);
  banner(g, 'GOBLIN VAULT', -6.4, 3.0, 11.6, { w: 2.1, h: 0.5, bg: '#2a0f3a' });
  g.addInteractable({
    x: -6.4, z: 13.1, radius: 2.5, prompt: () => (s.flags.r5VaultOpen ? 'The Goblin Vault is empty' : s.flags.r5Key ? 'Unlock the Goblin Vault with the brass key' : 'Read the Goblin Vault lock: “KEY.”'),
    action: async () => {
      if (s.flags.r5VaultOpen) { g.toast('Only dust and one very small sock remain.', '', 2800); return; }
      if (!s.flags.r5Key) { g.toast('The vault lock has one slot, shaped like a key. The barter chain at the gate might help.', 'warn', 3200); return; }
      s.flags.r5VaultOpen = true; g.addTokens(4); g.saveGame(); g.audio.sfx('gate'); g.fxBurst(-6.4, 1.4, 12.2, '#ffd166', 16, 0.9);
      await g.dialogue([['Narrator', 'The brass key turns. Inside the Goblin Vault: a jar of buttons, a map to nowhere, and four moon tokens on a velvet cushion.'], ['Pip', 'Goblins have strange ideas about treasure.'], ['Narrator', 'A note reads: “For the one who trades fair. Do not tell the other wizards.”']]);
    }
  });

  // ----- the Forest of Receipts
  const receiptForest = new THREE.Group(); receiptForest.position.set(-6.4, 0, 1.6); g.root.add(receiptForest);
  M(receiptForest, GEO.cyl(0.1, 0.14, 2.2, 6), paint('#3a2030', { style: 'wood' }), [0, 1.1, 0]);
  M(receiptForest, GEO.box(1.5, 0.08, 0.08), paint('#3a2030', { style: 'wood' }), [0, 2.05, 0]);
  for (const [ox, oy, c, ry] of [[-0.55, 1.7, '#fff0c8', 0.2], [-0.15, 1.55, '#ffe0e8', -0.3], [0.28, 1.72, '#fff0c8', 0.15], [0.6, 1.58, '#e0f0ff', -0.2], [0.05, 1.35, '#fff6dd', 0.4]]) {
    M(receiptForest, GEO.box(0.34, 0.46, 0.03), paint(c, { rough: 0.8 }), [ox, oy, 0.05], { ry });
  }
  const forestGl = glowSprite('#ffe9a8', 2.2, 0.28, 0.9); forestGl.position.set(0, 1.7, 0); receiptForest.add(forestGl);
  banner(g, 'FOREST OF RECEIPTS', -6.4, 2.9, 1.2, { w: 2.4, h: 0.48, bg: '#2a0f3a' });
  g.addInteractable({
    x: -6.2, z: 2.2, radius: 2.5, prompt: () => (s.flags.r5Receipts ? 'Read the receipts again' : 'Read the Forest of Receipts'),
    action: async () => {
      if (s.flags.r5Receipts) { g.toast('“One apology, postage unpaid.” It is still the best one.', '', 2800); return; }
      s.flags.r5Receipts = true; g.addTokens(2); g.saveGame(); g.audio.sfx('note1'); g.fxBurst(-6.4, 1.5, 1.8, '#ffe9a8', 10, 0.6);
      await g.dialogue([['Narrator', 'Between two stalls grows the Forest of Receipts: paper slips pinned to bare branches, every one a thing someone meant to return.'], ['Pip', '“One jar of moonlight, unopened.” “One small coat, grown out of.” “One apology, postage unpaid.”'], ['Narrator', 'You fold the last receipt into a boat. Two moon tokens were tucked behind it.']]);
    }
  });

  // ----- B: the market square
  addQuestNpc(g, 'moss', { ry: 0.3 });
  const stalls = [[-7.6, 6.0, 0.9], [7.2, 3.2, -0.9], [-4.8, -1.2, 0.4]];
  for (const [x, z, ry] of stalls) { const st = createStall(); st.position.set(x, 0, z); st.rotation.y = ry; g.root.add(st); g.addBlockerCircle(x, z, 1.35); }
  for (const [x, z, c] of [[-8.2, 9.2, '#ffcf6a'], [8.8, 7.2, '#ff5c6e'], [-7.8, -2.2, '#ffcf6a'], [7.6, -3.4, '#ffb36b'], [0.4, 10.6, '#ff5c6e'], [-2.8, 7.8, '#ffcf6a']]) lamp(g, c, x, z, Math.atan2(-x, 2 - z));
  for (const [x, z, c] of [[-5.2, 8.6, '#ffb7d1'], [5.4, 6.2, '#ffe9a8'], [-6.8, -4.6, '#f0c8ff'], [6.6, -5.2, '#ffb7d1'], [0.8, 2.2, '#ffe9a8']]) flower(g, x, z, c, '#ffe9a8', true, 1.0);
  starsAt(g, [[-8.2, 9.2], [8.8, 7.2], [-7.8, -2.2], [7.6, -3.4], [0.4, 10.6], [-2.8, 7.8]]);
  g.addCollectibles([{ type: 'drawing', index: 4, x: -7.5, y: 1.35, z: 8.5 }]);
  for (const [x, z, s2, ry] of [[-9.4, 4.2, 0.6, 0.4], [9.2, 1.2, 0.55, 1.2], [8.8, -6.4, 0.5, 2.1]]) crate(g, x, z, s2, 0, ry);
  barrel(g, -9.6, 7.2, 0.7); barrel(g, 9.4, 6.2, 0.65);
  g.addCheckpointZone(0, 6.0, 2.2);
  g.addCheckpointZone(0, -4.0, 2.2);
  g.spawnEnemy('maskrow', -4.2, 4.6, { key: 'r5maskB' });
  g.spawnEnemy('lanternwisp', 4.8, -1.8, { key: 'r5wispA' });
  g.spawnEnemy('maskrow', 2.2, 9.4, { key: 'r5maskC' });

  // ----- the broken pier
  lamp(g, '#ffcf6a', -12.6, 0.2, 0.4);
  tree(g, 'pine', -13.4, 2.6, 0.55, 0.4, { blocker: false });
  banner(g, 'BROKEN PIER', -12.2, 2.2, 3.6, { w: 1.9, h: 0.5, bg: '#2a0f3a' });
  g.addCollectibles([
    { type: 'hat', id: 'nightcap', x: -12.4, y: 1.85, z: 1.0, scale: 0.95 },
    { type: 'star', x: -11.6, y: 1.85, z: 2.0 }
  ]);

  // ----- the three seals: a shouting stall, a trellis, and a silent bell
  const barrier = g.addBlockerRect(0, -6.3, 16, 1.4);
  const barrierGrp = new THREE.Group(); g.root.add(barrierGrp);
  for (let i = 0; i < 4; i++) { const t = createTree('bramble', { scale: 0.9 }); t.position.set(-7.0 + i * 4.6, 0, -6.3); t.rotation.y = i * 0.9; barrierGrp.add(t); }
  let opened = !!s.flags.r5BarrierOpen;
  if (opened) { barrier.active = false; barrierGrp.visible = false; }
  g._lastChime = -1;
  const sealOpen = [false, false, false];
  const sealBlockers = [];
  function openSeal(i, label) {
    if (sealOpen[i]) return;
    sealOpen[i] = true; if (sealBlockers[i]) sealBlockers[i].active = false;
    g.audio.sfx('gate'); g.fxBurst(-4.4 + i * 4.4, 1.5, -6.3, '#ffd166', 10, 0.7);
    g.toast(label || 'One of the market seals lets go.', 'good', 2600);
    if (sealOpen.every(Boolean)) {
      opened = true; s.flags.r5BarrierOpen = true; barrier.active = false; barrierGrp.visible = false;
      g.audio.sfx('gate'); g.fxBurst(0, 1.5, -6.3, '#ffd166', 18, 1.0);
      g.toast('The market seals fall quiet. The Night Auction is open.', 'good', 4400);
      g.setCheckpoint(0, -4.6, true); g.saveGame();
    }
  }
  // 1. shouting stall — Lullaby
  const shout = createShoutingStall(); shout.position.set(-4.4, 0, -6.3); shout.rotation.y = 0.1; barrierGrp.add(shout);
  sealBlockers[0] = g.addBlockerCircle(-4.4, -6.3, 0.9);
  g.addSpellTarget({ spell: 'lullaby', x: -4.4, z: -6.3, radius: 3.4, label: 'Sing the shouting stall quiet', enabled: () => !sealOpen[0], action: () => { shout.userData.waves.visible = false; shout.userData.glow.material.color.set('#9ff2d2'); openSeal(0, 'The shouting stall runs out of words.'); } });
  // 2. trellis seal — ring the chime, Echo it
  const trellis = createTrellisSeal(); trellis.position.set(0, 0, -6.3); trellis.rotation.y = 0.1; barrierGrp.add(trellis);
  sealBlockers[1] = g.addBlockerCircle(0, -6.3, 0.9);
  const chime = createChimeCrystal(); chime.position.set(0.9, 0, -5.0); g.root.add(chime);
  g.addInteractable({ x: 0.9, z: -5.0, radius: 2.2, prompt: 'Ring the chime crystal', enabled: () => !sealOpen[1], action: () => { g._lastChime = 1; g.audio.sfx('note1'); g.fxBurst(0.9, 1.4, -5.0, '#ffd166', 6, 0.5); g.toast('The crystal rings. Echo it into the trellis seal beside it.', '', 3200); } });
  g.addSpellTarget({ spell: 'echo', x: 0, z: -6.3, radius: 3.2, label: 'Echo the chime into the trellis seal', enabled: () => !sealOpen[1] && g._lastChime === 1, action: () => openSeal(1, 'The trellis seal opens like a held breath.') });
  // 3. silent bell — light both braziers
  const bell = createSilentBell(); bell.position.set(4.4, 0, -6.3); bell.rotation.y = -0.1; barrierGrp.add(bell);
  sealBlockers[2] = g.addBlockerCircle(4.4, -6.3, 0.9);
  const braziers = [];
  function checkBraziers() {
    if (braziers.length && braziers.every(b => b.lit) && !sealOpen[2]) {
      bell.userData.glow.material.opacity = 0.85; bell.userData.bell.rotation.z = 0.3;
      g.audio.sfx('ring'); openSeal(2, 'The silent bell rings once, and remembers how.');
    }
  }
  for (const [x, z] of [[3.5, -5.0], [5.3, -5.0]]) {
    const br = createLantern('#ff8a3a', { lit: false }); br.position.set(x, 0, z); br.rotation.y = Math.atan2(4.4 - x, -6.3 - z); g.root.add(br);
    braziers.push(g.addLightable({ id: `brazier${x}`, group: br, x, z, y: 0, radius: 2.5, spellRadius: 9.5, color: '#ff8a3a', prompt: 'Wake the brazier with Starburst', enabled: () => !sealOpen[2], onLit: checkBraziers }));
  }
  if (opened) { sealOpen.fill(true); for (const b of sealBlockers) if (b) b.active = false; }
  checkBraziers();
  banner(g, 'THE THREE SEALS', 0, 2.2, -4.6, { w: 2.9, h: 0.7, bg: '#2a0f3a' });

  // ----- C: the Night Auction
  const auctioneer = createAuctioneer(); auctioneer.position.set(0, 0, -19.0); auctioneer.rotation.y = 0.02; g.root.add(auctioneer);
  g.addBlockerCircle(0, -19.0, 0.9);
  const refs = auctioneer.userData;
  const halo = glowSprite('#ffe08a', 4.0, 0, 1.15); halo.position.set(0, 3.4, 0); auctioneer.add(halo);
  const wren = createWrenShadow({ scale: 0.62 }); wren.position.set(0, 0, -23.6); wren.rotation.y = 0.2; wren.visible = false; g.root.add(wren);
  for (const [x, z, c] of [[-6.4, -13.2, '#ffcf6a'], [6.2, -14.0, '#ff5c6e'], [-2.4, -21.2, '#ffb36b']]) lamp(g, c, x, z, Math.atan2(-x, -15 - z));
  for (const [x, z, c] of [[-7.4, -17.2, '#ffb7d1'], [7.2, -17.6, '#ffe9a8'], [-5.6, -23.0, '#f0c8ff'], [5.4, -23.2, '#cfe0ff']]) flower(g, x, z, c, '#ffe9a8', true, 1.0);
  starsAt(g, [[-6.4, -13.2], [6.2, -14.0], [-2.4, -21.2]]);
  g.addCollectibles([{ type: 'lot', x: 3.2, y: 0.6, z: -20.8 }]);
  g.addCheckpointZone(0, -11.0, 2.2);
  g.addReturnGate(6.6, -21.4, -0.78, {
    color: '#ffcf6a', label: 'The moon mirror',
    prompt: () => (g.bosses.auctioneer && g.bosses.auctioneer.done ? 'Step through the moon mirror to the Crooked House' : 'The moon mirror is dark until the auction closes'),
    enabled: () => !!(g.bosses.auctioneer && g.bosses.auctioneer.done)
  });

  function bid() {
    const b = g.bosses.auctioneer; if (!b || !b.active || b.data.bid <= 0) return;
    b.data.bids++; b.data.bid = 0; b.mercyPips = [0, 1, 2].map(i => i < b.data.bids);
    g.audio.sfx('note' + Math.min(3, b.data.bids - 1)); g.fxBurst(0, 2.6, -19.0, '#ffe08a', 8, 0.6);
    if (b.data.bids >= 3) { g.finishBoss('soothed'); return; }
    g.toast(b.data.bids === 1 ? 'The Auctioneer: “A happy memory! Do I hear another?”' : 'The Auctioneer: “Going once... going twice... oh, that one is warm.”', 'good', 4200);
    b.cooldown = 1.3;
  }
  g.addInteractable({
    x: 0, z: -19.0, radius: 4.4, tone: 'good',
    prompt: () => (g.bosses.auctioneer && g.bosses.auctioneer.active && g.bosses.auctioneer.data.bid > 0 ? 'Bid a happy memory' : null),
    enabled: () => !!(g.bosses.auctioneer && g.bosses.auctioneer.active && g.bosses.auctioneer.data.bid > 0),
    action: bid
  });

  const boss = g.registerBoss({
    id: 'auctioneer', name: 'The Auctioneer', epithet: 'Master of the Night Auction', hp: 230, x: 0, z: -19.0, y: 0,
    hitRadius: 1.8, hitY: 1.7, hitH: 3.2, lockY: 4.8, tokens: 8, firstDelay: 2.0,
    arena: { x: 0, z: -15.0, r: 9.4 }, mercyLabel: 'Bids — offer a happy memory', mercyPips: [false, false, false],
    startText: 'The Auctioneer raises his gavel. Mind the lots; some of them bite.',
    intro: [
      { who: 'The Auctioneer', text: 'Lot one: a small old wizard with a crooked staff and no memory of the reserve price. Do I hear a bid?', cam: [2.8, 2.6, -13.0], look: [0, 2.0, -19.0] },
      { who: 'Pip', text: 'I am not for sale.' },
      { who: 'The Auctioneer', text: 'Everything is for sale, sir. Some things are only for remembering. Shall we begin?', cam: [-2.6, 2.4, -12.8], look: [0, 1.8, -19.0] }
    ],
    onStart: (b) => {
      b.data = { bid: 0, bids: 0, pattern: 0, phase2: false };
      b.mercyPips = [false, false, false]; b.phase = 1; halo.material.opacity = 0;
      if (s.flags.r5VaelCured) { b.hp = Math.round(b.maxHp * 0.72); g.toast('Vael\'s marching song steadies your hand. The Auctioneer starts with less breath.', 'good', 4200); }
      refs.body.rotation.z = 0;
    },
    update: (b, dt, t, G) => {
      const a = G.actor; if (!a) return;
      refs.body.rotation.z = Math.sin(t * 1.2) * 0.03;
      refs.head.rotation.z = Math.sin(t * 0.8) * 0.05;
      refs.gavelArm.rotation.x = -0.4 + Math.sin(t * 1.6) * 0.08;
      if (b.data.bid > 0) {
        b.data.bid -= dt;
        halo.material.opacity = 0.5 + 0.3 * Math.sin(t * 6);
        refs.gavelArm.rotation.x = -1.2 + Math.sin(t * 2) * 0.1;
        if (b.data.bid <= 0) { b.data.bid = 0; halo.material.opacity = 0; b.cooldown = 1.0; }
        return;
      }
      halo.material.opacity = 0;
      if (b.cooldown > 0) return;
      const p2 = b.data.phase2;
      b.data.pattern++;
      if (b.data.pattern % 2 === 1) {
        G.audio.sfx('telegraph');
        G.spawnHazard({ x: a.x, z: a.z, r: 2.8, delay: 1.1, dmg: 14, owner: 'boss', color: '#ff5c6e' });
        G.spawnHazard({ x: a.x + 1.8, z: a.z - 1.4, r: 2.2, delay: 1.5, dmg: 12, owner: 'boss', color: '#ffcf6a' });
        if (p2) G.spawnHazard({ x: a.x - 1.8, z: a.z + 1.4, r: 2.2, delay: 1.9, dmg: 12, owner: 'boss', color: '#ff5c6e' });
        b.cooldown = p2 ? 1.25 : 1.7;
      } else {
        G.audio.sfx('telegraph');
        const n = p2 ? 4 : 3;
        for (let i = 0; i < n; i++) {
          const ang = Math.atan2(a.x - b.x, a.z - b.z) + (i - (n - 1) / 2) * 0.3;
          G.spawnOrb({ x: b.x, y: 2.2, z: b.z, tx: b.x + Math.sin(ang) * 12, ty: 1.0, tz: b.z + Math.cos(ang) * 12, speed: p2 ? 7.4 : 6.2, r: 0.32, dmg: 13, color: '#ffcf6a' });
        }
        b.cooldown = p2 ? 1.3 : 1.8;
      }
      if (b.data.pattern % 2 === 0) {
        b.data.bid = 6.0;
        G.toast('The Auctioneer pauses, gavel raised. Press E beside him to bid a happy memory.', 'good', 4600);
        G.audio.sfx('ring');
      }
    },
    onHp: (b, G) => {
      if (!b.data.phase2 && b.hp <= b.maxHp * 0.5) { b.data.phase2 = true; b.phase = 2; G.toast('The Auctioneer\'s mask smiles wider. The lots begin to bid against each other.', 'warn', 3200); }
    },
    onFinish: async (b, mode, G) => {
      s.flags.r5done = true;
      if (!s.completedRealms.includes('realm5')) s.completedRealms.push('realm5');
      halo.material.opacity = 0;
      wren.visible = true;
      if (mode === 'soothed') {
        await G.cutscene([
          { who: 'Narrator', text: 'The Auctioneer lowers his gavel. For the first time all night, he does not ask for a number.', cam: [2.6, 2.4, -14.0], look: [0, 2.0, -19.0] },
          { who: 'The Auctioneer', text: 'Three happy memories, freely given. I have not been bid that way in a hundred years. The auction is closed, sir.' },
          { who: 'Pip', text: 'Who was the girl with the drawings?' },
          { who: 'The Auctioneer', text: 'She set up a stall beside the pickled onions. Sold drawings. Terrible business sense. Gave most of them away. She said she was keeping a star warm for someone.' },
          { who: 'Narrator', text: 'At the edge of the stage, a small shadow holding a star turns its head. When you look directly at it, it is only the lanterns.' },
          { who: 'The Auctioneer', text: 'The way to the Moon is open, champion. It has been waiting for you longer than you know.' }
        ]);
      } else {
        await G.cutscene([
          { who: 'Narrator', text: 'The gavel falls out of the Auctioneer\'s hand and rolls under a stall. He looks almost relieved.', cam: [2.6, 2.4, -14.0], look: [0, 2.0, -19.0] },
          { who: 'The Auctioneer', text: 'Sold, then. To the small wizard with the crooked staff. The auction is closed.' },
          { who: 'Pip', text: 'Who was the girl with the drawings?' },
          { who: 'The Auctioneer', text: 'She set up a stall beside the pickled onions. Sold drawings. Gave most of them away. She said she was keeping a star warm for someone.' },
          { who: 'Narrator', text: 'At the edge of the stage, a small shadow holding a star turns its head. When you look directly at it, it is only the lanterns.' }
        ]);
      }
      G.setCheckpoint(0, -11.6, true);
      G.toast('The way to the Moon is open. The Moon Gate in the Crooked House is waiting.', 'gold', 5200);
      G.saveGame();
    }
  });
  void boss;

  g.addInteractable({
    x: 0, z: -17.6, radius: 3.4,
    prompt: () => (g.bosses.auctioneer && g.bosses.auctioneer.done ? 'Talk to the Auctioneer' : 'Face the Night Auction'),
    enabled: () => !(g.bosses.auctioneer && g.bosses.auctioneer.active),
    action: async () => {
      if (g.bosses.auctioneer && g.bosses.auctioneer.done) {
        await g.dialogue([
          ['The Auctioneer', 'The auction is closed, sir. The lots have gone home. Even the ones that bite.'],
          ['Pip', 'And the girl with the drawings?'],
          ['The Auctioneer', 'She never sold a single one. She gave them all away. I have kept the stall empty for her, in case she comes back on a Tuesday.']
        ]);
      } else g.startBoss('auctioneer');
    }
  });

  // ----- Sir Vael at the market: one red potion can break the Auctioneer's hold
  const vael5 = createVael(); vael5.scale.setScalar(0.9); vael5.position.set(4.8, 0, -11.2); vael5.rotation.y = -0.5; g.root.add(vael5); if (s.flags.r5VaelCured) setVaelVisor(vael5, true);
  g.addInteractable({
    x: 4.8, z: -11.2, radius: 2.5, tone: 'good',
    prompt: () => (s.flags.r5VaelCured ? 'Talk to Sir Vael' : 'Buy Sir Vael a red potion (1 moon token)'),
    action: async () => {
      if (s.flags.r5VaelCured) { await g.dialogue([['Sir Vael', 'I am keeping time, Pip. One foot, then the other. The old song still knows the way.']]); return; }
      if (s.tokens < 1) { g.toast('Vael\'s visor is dark. A red potion costs one moon token, and your pouch is empty.', 'warn', 3400); return; }
      s.tokens -= 1; s.flags.r5VaelCured = true; setVaelVisor(vael5, true); g.saveGame(); g.audio.sfx('soothe'); g.fxBurst(4.8, 1.4, -11.2, '#ff7a7a', 14, 0.8);
      await g.dialogue([['Narrator', 'You press the red bottle into Vael\'s gauntlet. He drinks it like a man remembering water. The red light drains from his visor.'], ['Sir Vael', '...Pip? I was having the dream again. The tourney ground, and no sun.'], ['Pip', 'Stay near the lanterns. Do not bid on anything.'], ['Sir Vael', 'I shall keep time for you. I remember how.'], ['Narrator', 'Vael hums the old marching song. The Auctioneer will have less breath for this fight.']]);
    }
  });

  g.addTicker((dt, t) => {
    if (s.flags.r5VaelCured) vael5.position.y = Math.abs(Math.sin(t * 2.2)) * 0.05;
    forestGl.material.opacity = 0.24 + 0.08 * Math.sin(t * 1.7); vaultGl.material.opacity = s.flags.r5VaultOpen ? 0.4 : 0.22 + 0.08 * Math.sin(t * 2.3);
    const b = g.bosses.auctioneer;
    if (!b || !b.active) {
      refs.body.rotation.z = Math.sin(t * 1.2) * 0.03;
      refs.head.rotation.z = Math.sin(t * 0.8) * 0.05;
      refs.gavelArm.rotation.x = -0.4 + Math.sin(t * 1.6) * 0.08;
      halo.material.opacity = 0;
    }
    if (wren.visible) { wren.position.y = Math.sin(t * 1.8) * 0.06; wren.rotation.y = 0.2 + Math.sin(t * 0.7) * 0.16; }
    for (const l of g.lightables) if (l.lit && l.group && l.group.userData.light) l.group.userData.light.intensity = 8 + Math.sin(t * 7 + l.x) * 1.2;
  });

  return {
    playerStart: { x: 0, y: 0, z: 22.6, ry: Math.PI }, chapterKey: 'realm5',
    onEnter: async (G2) => {
      if (!s.flags.r5Seen) {
        s.flags.r5Seen = true; G2.saveGame();
        await G2.cutscene([
          { who: 'Narrator', text: 'Pinewood Night Market hangs in the dark like a handful of dropped coins: red lanterns, gold lanterns, and stalls selling things that should not be for sale.', cam: [0, 7.2, 29.0], look: [0, 2.2, 5.0] },
          { who: 'Pip', text: 'A market. I have been to this market. I am almost sure I have been to this market.' },
          { who: 'Narrator', text: 'Somewhere south, past three stubborn seals, a gavel knocks on a wooden block. The sound is very patient.' }
        ]);
      }
      if (G2.bosses.auctioneer && G2.bosses.auctioneer.done) wren.visible = true;
    }
  };
}
