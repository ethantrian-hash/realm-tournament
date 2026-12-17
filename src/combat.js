// Realm Tournament — gameplay mixin: Pip, spells, staff, enemies, hazards, bosses, HUD view.
import * as THREE from 'three';
import * as C from './content.js';
import { P, paint, basic, glowSprite, starSprite, exclaimSprite, G, createOrbitStars } from './art.js';
import { createPip, applyHatToPip } from './models.js';
import { createEnemyModel } from './models.js';
import { SCENE_OBJECTIVES } from './scenes.js';

const CB = {};

// ============================================================ STATS, HATS, CURSE, POTIONS
CB.ownedSpells = function () { return this.state.spells.slice(); };
CB.availableWishes = function () {
  const s = this.state, u = s.upgrades;
  return Math.max(0, Math.floor(Math.min(100, s.stars) / 10) - (u.health + u.magic + u.spell));
};
CB.curseLevel = function () { return Math.max(0, this.state.curse || 0); };

CB.refreshHat = function () {
  if (!this.actor) return;
  const pip = this.actor.group, hat = C.HATS.find(h => h.id === this.state.equippedHat);
  if (hat) applyHatToPip(pip, hat);
  else {
    const r = pip.userData;
    if (r.hatCrown) {
      r.hatCrown.material = paint('#2a2fc2', { rough: 0.3 }); r.hatBent.material = paint('#2a2fc2', { rough: 0.3 });
      r.hatBand.material = paint(P.gold, { style: 'metal', metal: 0.45, rough: 0.26 }); r.hatBrim.material = paint('#1a176c', { rough: 0.32 });
    }
  }
  this.updateCurseVisuals();
};

CB.recomputeStats = function (keepGain = false) {
  const s = this.state, a = this.actor, hat = s.equippedHat;
  const maxHp = 60 + s.upgrades.health * 14 + (s.bonusHealth || 0) + (s.boons.red || 0) * 4 + (hat === 'bedcap' ? 10 : 0) + (hat === 'wrenscarf' ? 18 : 0);
  const maxMp = 60 + s.upgrades.magic * 10 + (s.bonusMagic || 0) + (s.boons.blue || 0) * 3 + (hat === 'mothkeeper' ? 12 : 0) + (hat === 'bonechina' ? 10 : 0);
  if (!a) return;
  const oh = a.maxHp || maxHp, om = a.maxMp || maxMp;
  a.maxHp = maxHp; a.maxMp = maxMp;
  if (keepGain) { a.hp = Math.min(maxHp, (a.hp || 0) + Math.max(0, maxHp - oh)); a.mp = Math.min(maxMp, (a.mp || 0) + Math.max(0, maxMp - om)); }
  a.hp = Math.min(a.hp, maxHp); a.mp = Math.min(a.mp, maxMp);
  a.spellMul = 1 + s.upgrades.spell * 0.08;
  a.speedMul = 1 + (hat === 'dandelion' ? 0.12 : 0);
  a.shotMul = 1 + Math.min(5, s.boons.red || 0) * 0.07;
  a.chargedMul = hat === 'potlid' ? 1.3 : 1;
  a.regenMul = 1 + (hat === 'merchantscap' ? 0.2 : 0);
  a.lullabyR = hat === 'gardenparty' ? 3 : 0;
  a.brambleExtra = hat === 'beesbonnet' ? 2 : 0;
  this.updateCurseVisuals();
};

CB.updateCurseVisuals = function () {
  const a = this.actor; if (!a) return;
  const lvl = this.curseLevel(), on = lvl >= 1, op = on ? Math.min(0.95, 0.45 + 0.14 * lvl) : 0;
  const r = a.group.userData;
  if (r.eyeGlowL) { r.eyeGlowL.visible = on; r.eyeGlowR.visible = on; r.eyeGlowL.material.opacity = op; r.eyeGlowR.material.opacity = op; }
};

CB.drinkPotion = function (color) {
  const s = this.state, a = this.actor; if (!a) return;
  if ((s.potions[color] || 0) <= 0) { this.audio.sfx('deny'); this.toast(`No ${color} potions left.`, '', 1700); return; }
  if (color === 'red' && a.hp >= a.maxHp - 0.5) { this.audio.sfx('deny'); this.toast('You are already whole.', '', 1700); return; }
  if (color === 'blue' && a.mp >= a.maxMp - 0.5) { this.audio.sfx('deny'); this.toast('Your magic is already brimming.', '', 1700); return; }
  const before = s.curse;
  s.potions[color]--; s.drinks++; s.curse++; s.boons[color]++;
  this.recomputeStats(false);
  if (color === 'red') {
    a.hp = Math.min(a.maxHp, a.hp + Math.max(4, a.maxHp * 0.45));
    if (s.equippedHat === 'souffle') a.mp = Math.min(a.maxMp, a.mp + 18);
    this.toast('Red potion: warmth spreads through your knees. Something, somewhere, takes note.', '', 3400);
  } else if (color === 'blue') {
    a.mp = Math.min(a.maxMp, a.mp + Math.max(8, a.maxMp * 0.5));
    this.toast('Blue potion: cold lightning and pennies.', '', 3000);
  } else {
    this.revealTimer = Math.max(this.revealTimer, 42);
    this.toast('Green potion: hidden things glow for a while.', '', 3000);
  }
  this.audio.sfx('potion');
  this.fxBurst(a.x, a.y + 1.3, a.z, color === 'red' ? '#ff5d6f' : color === 'blue' ? '#6fb8ff' : '#a9f23c', 8, 0.6);
  if (before === 0 && s.curse === 1) this.toast('Your eyes feel warm. The Still Pool will notice.', 'warn', 4400);
  if (before === 1 && s.curse === 2) this.toast('Your reflection feels a step behind you now.', 'warn', 4400);
  if (before === 2 && s.curse === 3) this.toast('Friends will see the shine in your eyes. Nib will offer a discount.', 'warn', 4800);
  this.audio.sfx('curse'); this.updateCurseVisuals(); this.saveGame();
};

CB.cleanseCurse = async function () {
  const s = this.state, a = this.actor;
  if (this.curseLevel() <= 0) { await this.dialogue([['Narrator', 'The Still Pool lies perfectly flat. Your reflection looks back, entirely on time.']]); return; }
  const answers = await this.ui.dialogue({
    lines: [{ who: 'Narrator', text: 'The Still Pool holds your reflection a heartbeat late. It is waiting to be asked.' }],
    choices: [
      { text: "Give up the potions' gifts. Wash the shine away.", hint: `Lose +${(s.boons.red || 0) * 4} health, +${(s.boons.blue || 0) * 3} magic and the green sight. Potions in your pouch stay.`, value: 'yes' },
      { text: 'Not yet. I might need them.', hint: 'Keep the boon and the curse.', value: 'no' }
    ]
  });
  if (answers !== 'yes') return;
  const lvl = this.curseLevel();
  s.boons = { red: 0, blue: 0, green: 0 }; s.curse = 0; s.cleanseCount++; this.revealTimer = 0;
  if (a) { this.recomputeStats(false); a.hp = a.maxHp; a.mp = a.maxMp; this.fxBurst(a.x, a.y + 1.2, a.z, '#8fd0ff', 14, 0.9); }
  this.audio.sfx('cleanse');
  await this.dialogue([
    ['Narrator', `The pool drinks the borrowed warmth. ${lvl} layer${lvl > 1 ? 's' : ''} of shine lift off you like steam and are gone. You feel lighter, and a little smaller.`],
    ['Pip', 'There. Just me. A bit late, as usual.']
  ]);
  this.updateCurseVisuals(); this.saveGame();
};

// ============================================================ FX HELPERS
// Rings and sparks are pooled: a busy fight reuses the same meshes and materials instead of making new ones.
CB.acquireRing = function (color, opacity) {
  const pool = this._ringPool || (this._ringPool = []);
  let m = pool.pop();
  if (!m) {
    const geo = this._fxRingGeo || (this._fxRingGeo = new THREE.RingGeometry(0.86, 1, 40));
    geo.userData.bmShared = true; // reused across scenes: never dispose on scene change
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.renderOrder = 5;
  } else { m.material.color.set(color); m.material.opacity = opacity; m.visible = true; }
  return m;
};
CB.releaseRing = function (m) {
  const pool = this._ringPool || (this._ringPool = []);
  if (m.parent) m.parent.remove(m);
  if (pool.length < 32) { m.visible = false; pool.push(m); }
};
CB.acquireSpark = function (color, size, opacity = 1) {
  const pool = this._sparkPool || (this._sparkPool = []);
  let sp = pool.pop();
  if (!sp) sp = starSprite(color, size, opacity);
  else { sp.material.color.set(color).multiplyScalar(1.3); sp.material.opacity = opacity; sp.scale.set(size, size, 1); sp.visible = true; }
  return sp;
};
CB.releaseSpark = function (sp) {
  const pool = this._sparkPool || (this._sparkPool = []);
  if (sp.parent) sp.parent.remove(sp);
  if (pool.length < 96) { sp.visible = false; pool.push(sp); }
};
CB.fxRing = function (x, y, z, color, r0, r1, life = 0.5, opacity = 0.85) {
  const m = this.acquireRing(color, opacity); m.position.set(x, y, z); m.scale.setScalar(r0); this.root.add(m);
  this.fx.push({ type: 'ring', mesh: m, age: 0, life, r0, r1, opacity });
};
CB.fxBurst = function (x, y, z, color = '#ffd166', count = 8, life = 0.6) {
  for (let i = 0; i < count; i++) {
    const sp = this.acquireSpark(color, 0.5 + Math.random() * 0.35, 1); sp.position.set(x, y, z); this.root.add(sp);
    const a = Math.random() * Math.PI * 2, el = Math.random() * 1.3 - 0.15, sp2 = 1.8 + Math.random() * 3.0;
    this.fx.push({ type: 'spark', mesh: sp, age: 0, life: life * (0.7 + Math.random() * 0.6), vx: Math.cos(a) * sp2, vy: Math.sin(el) * sp2 + 1.5, vz: Math.sin(a) * sp2 });
  }
};

// ============================================================ SPELLS
CB.spellCost = function (id) {
  const hat = this.state.equippedHat; let c = C.SPELLS[id] ? C.SPELLS[id].cost : 10;
  if (id === 'starburst' && hat === 'lamplighter') c *= 0.75;
  if (id === 'echo' && hat === 'conductor') c *= 0.6;
  if (id === 'remember' && hat === 'remembering') c *= 0.7;
  return Math.max(4, Math.round(c));
};
CB.castSpellSlot = function (i) {
  const id = this.state.slots[i];
  if (!id) { this.audio.sfx('deny'); this.toast(`Spell slot ${i + 1} is empty. Press R to choose a spell.`, '', 2200); return; }
  this.castSpellId(id);
};
CB.castSpellId = function (id, opts = {}) {
  const a = this.actor, s = this.state; if (!a || !id) return false;
  if (!s.spells.includes(id)) { this.audio.sfx('deny'); if (!opts.noTarget) this.toast('You have not learned that spell yet.', '', 1800); return false; }
  const cost = this.spellCost(id);
  if (a.mp < cost) { this.audio.sfx('fizzle'); this.toast('Not enough magic.', '', 1500); return false; }
  a.mp -= cost; this.spellPose(a, id); this.orbitT = 1.15; a.combatT = 0; this.audio.sfx('spell-' + id);
  if (id !== 'echo') s.lastSpell = id;
  for (const t of this.spellTargets) {
    if (t.spell !== id) continue; if (t.enabled && !t.enabled()) continue;
    if (Math.hypot(t.x - a.x, t.z - a.z) > (t.radius || 2.9) + 0.2) continue;
    if (Math.abs((t.y || 0) - a.y) > 2.3) continue;
    const acted = t.action(t, this); if (acted === false) continue;
    if (t.exclusive !== false) { this.afterSpell(id); return true; }
  }
  this.triggerSpell(id, opts); this.afterSpell(id); return true;
};
CB.afterSpell = function (id) {
  const a = this.actor; if (!a) return; const col = (C.SPELLS[id] && C.SPELLS[id].color) || '#ffd166';
  this.fxBurst(a.x + Math.sin(a.yaw) * 0.5, a.y + 1.6, a.z + Math.cos(a.yaw) * 0.5, col, 5, 0.45);
  const dir = this.aimDir(); if (dir) a.yaw = Math.atan2(dir.x, dir.z);
};
CB.triggerSpell = function (id, opts = {}) {
  const a = this.actor; if (!a) return; const mult = opts.mult || 1;
  if (id === 'starburst') {
    const tgt = this.aimTarget(13); let tx, tz;
    if (tgt) { tx = tgt.x; tz = tgt.z; } else { const d = this.aimDir(); tx = a.x + d.x * 6.2; tz = a.z + d.z * 6.2; }
    const ty = (this.groundY(tx, tz, a.y + 0.8) ?? a.y) + 0.14;
    this.fxRing(tx, ty, tz, '#ffd166', 0.5, 3.9, 0.5, 0.95); this.fxBurst(tx, ty + 1.0, tz, '#ffe08a', 10, 0.9); this.audio.sfx('explode');
    if (this.state.settings.screenShake) this.shake = Math.max(this.shake, 0.22);
    const R = 3.9; let hitAny = false;
    for (const e of this.enemies) if (this.enemyActive(e) && Math.hypot(e.x - tx, e.z - tz) <= R) { this.damageEnemy(e, 26 * a.spellMul * mult, { poise: 1, color: '#ffd166' }); hitAny = true; }
    if (this.boss && this.boss.active && Math.hypot(this.boss.x - tx, this.boss.z - tz) <= (this.boss.cfg.hitRadius || 3.0) + 1.0) { this.damageBoss(22 * a.spellMul * mult, 'starburst'); hitAny = true; }
    if (hitAny) this.hitStop(0.07);
    const n = this.lightNearby(a.x, a.z, 9.8, {}); if (n > 0) this.toast(n > 1 ? `Starburst wakes ${n} lights.` : 'Starburst wakes a light.', '', 1700);
    if (this.worldHooks.onStarburst) this.worldHooks.onStarburst(tx, tz);
  } else if (id === 'moonstep') {
    let dest = null;
    for (const r of this.runes) {
      if (r.enabled && !r.enabled()) continue;
      if (Math.hypot(a.x - r.a.x, a.z - r.a.z) < 2.9) { dest = r.b; break; }
      if (Math.hypot(a.x - r.b.x, a.z - r.b.z) < 2.9) { dest = r.a; break; }
    }
    if (dest) {
      this.fxRing(a.x, a.y + 0.15, a.z, '#8fb7ff', 0.4, 2.3, 0.45, 0.9); this.spawnGhost(a.x, a.y, a.z, a.yaw); this.spawnGhost(dest.x, dest.y, dest.z, a.yaw); this.teleportActor(dest.x, dest.y, dest.z);
      this.fxRing(dest.x, dest.y + 0.15, dest.z, '#8fb7ff', 2.2, 0.3, 0.45, 0.9); this.toast('Moonstep!', '', 1000); return;
    }
    const d = this.aimDir(); let done = false;
    for (const dist of [4.6, 3.8, 3.0, 2.2, 1.4]) {
      const nx = a.x + d.x * dist, nz = a.z + d.z * dist, ny = this.groundY(nx, nz, a.y + 0.6);
      if (ny === null) continue;
      if (this.boss && this.boss.active && this.boss.arena && Math.hypot(nx - this.boss.arena.x, nz - this.boss.arena.z) > this.boss.arena.r) continue;
      this.fxRing(a.x, a.y + 0.15, a.z, '#8fb7ff', 0.4, 1.6, 0.4, 0.8); this.fxBurst(a.x, a.y + 1.1, a.z, '#b8c8ff', 5, 0.4); this.spawnGhost(a.x, a.y, a.z, a.yaw);
      a.x = nx; a.z = nz; a.y = ny; a.vy = 0; a.grounded = true; a.invulnT = Math.max(a.invulnT, 0.45); this.spawnGhost(a.x, a.y, a.z, a.yaw);
      this.audio.sfx('dodge'); this.fxRing(nx, ny + 0.15, nz, '#8fb7ff', 1.5, 0.3, 0.4, 0.8); this.fxBurst(nx, ny + 1.1, nz, '#b8c8ff', 5, 0.4); done = true; break;
    }
    if (!done) this.toast('Nothing but sky that way.', '', 1300);
  } else if (id === 'bramble') {
    let best = null, bd = 10.5;
    for (const e of this.enemies) if (this.enemyActive(e)) { const d = Math.hypot(e.x - a.x, e.z - a.z); if (d < bd) { bd = d; best = e; } }
    if (best) { this.trapEnemy(best, 4.5 + a.brambleExtra, 4 * a.spellMul * mult); this.fxRing(best.x, best.y + 0.14, best.z, '#b8ff38', 0.4, 2.1, 0.5, 0.9); this.fxBurst(best.x, best.y + 0.8, best.z, '#b8ff38', 8, 0.6); }
    else { const d = this.aimDir(); const tx = a.x + d.x * 3.5, tz = a.z + d.z * 3.5; this.fxRing(tx, a.y + 0.14, tz, '#b8ff38', 0.3, 1.6, 0.45, 0.8); }
    if (this.boss && this.boss.active && this.boss.cfg.onBramble) this.boss.cfg.onBramble(this.boss, this, mult);
  } else if (id === 'echo') {
    this.fxRing(a.x, a.y + 1.1, a.z, '#dfb8ff', 0.5, 5.6, 0.55, 0.8);
    const last = this.state.lastSpell;
    if (last && last !== 'echo') this.triggerSpell(last, { echo: true, mult: 0.85 * mult });
  } else if (id === 'lullaby') {
    const R = 7.5 + a.lullabyR;
    this.fxRing(a.x, a.y + 0.15, a.z, '#9ff2d2', 0.4, R, 0.85, 0.75); this.fxRing(a.x, a.y + 0.22, a.z, '#ffe9a8', 0.3, R * 0.68, 0.95, 0.55);
    for (const e of this.enemies) if (this.enemyActive(e) && Math.hypot(e.x - a.x, e.z - a.z) <= R) this.sootheEnemy(e, { bySpell: true });
    if (this.boss && this.boss.active && this.boss.cfg.onLullaby) this.boss.cfg.onLullaby(this.boss, this);
  } else if (id === 'remember') {
    const R = 9.2;
    this.fxRing(a.x, a.y + 0.15, a.z, '#ffc0cf', 0.4, R, 0.7, 0.85); this.fxRing(a.x, a.y + 0.32, a.z, '#ffd166', 0.3, R * 0.62, 0.9, 0.6); this.audio.sfx('ring');
    for (const e of this.enemies) if (this.enemyActive(e) && Math.hypot(e.x - a.x, e.z - a.z) <= R) { if (e.illusion) { e.illusion = false; this.toast(`The ${e.cfg.name}'s illusion breaks.`, '', 1800); } this.breakPoise(e, 1); }
    if (this.boss && this.boss.active && this.boss.cfg.onRemember) this.boss.cfg.onRemember(this.boss, this);
    if (this.revealTimer < 8) this.revealTimer = 8;
  }
};

// ============================================================ PLAYER ACTOR & CONTROL
CB.setupPlayerActor = function (x, y, z, ry) {
  let a = this.actor;
  if (!a) {
    const group = createPip(); const orbit = createOrbitStars(); group.add(orbit);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.56, 18), new THREE.MeshBasicMaterial({ color: '#05030f', transparent: true, opacity: 0.42, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    a = {
      group, orbit, shadow, refs: group.userData, x: 0, y: 0, z: 0, vy: 0, yaw: 0, grounded: true, radius: 0.4,
      maxHp: 60, maxMp: 60, hp: 60, mp: 60, walkPhase: 0, moveAmt: 0, dodgeT: 0, dodgeCd: 0, dodgeElapsed: 0, dodgeDirX: 0, dodgeDirZ: 0,
      invulnT: 0, castT: 0, hitFlashT: 0, down: false, jumpQueued: false, dodgeQueued: false, combatT: 99,
      speedMul: 1, spellMul: 1, shotMul: 1, chargedMul: 1, regenMul: 1, lullabyR: 0, brambleExtra: 0,
      meleeT: 0, meleeDur: 0.36, meleeCd: 0, meleeStep: 0, meleeQueued: false, meleeHit: false, comboT: 0,
      recoilT: 0, recoilDur: 0.24, shotStyle: null, castStyle: null, castDur: 0.5, tapN: 0, tapT: 0,
      stretchT: 0, landT: 0, landPow: 1, airAmt: 0, hatX: 0, hatXv: 0, hatZ: 0, hatZv: 0
    };
    this.actor = a;
  }
  this.root.add(a.group); this.root.add(a.shadow);
  this.ensureGhosts(a); this.root.add(a._ghostRoot);
  a.x = x; a.y = y; a.z = z; a.yaw = ry || 0; a.vy = 0; a.grounded = true; a.dodgeT = 0; a.dodgeCd = 0; a.invulnT = 1.3; a.castT = 0;
  a.down = false; a.combatT = 99; a.jumpQueued = false; a.dodgeQueued = false; a.hitFlashT = 0;
  a.meleeT = 0; a.meleeQueued = false; a.meleeStep = 0; a.meleeCd = 0; a.comboT = 0; a.recoilT = 0; a.stretchT = 0; a.landT = 0; a.airAmt = 0; a.tapT = 0; a._prevYaw = a.yaw;
  this._camLead.x = 0; this._camLead.z = 0; this._shakeT = 0; this._hitStopUntil = 0; this._hitStopScale = 1; this.shake = 0;
  if (a._ghosts) for (const gh of a._ghosts) { gh.life = 0; gh.g.visible = false; }
  this.lockTarget = null; this.orbitT = 0; this.fireHeld = false; this.chargeT = 0; this.shotCd = 0; this.cutsceneCam = null;
  a.group.position.set(x, y, z); a.group.rotation.set(0, a.yaw, 0);
  this.refreshHat(); this.recomputeStats(false); a.hp = a.maxHp; a.mp = a.maxMp;
  this._camLook = null; this._lookSm = null;
  const horiz = Math.cos(this.camPitch) * this.camDist, vert = Math.sin(this.camPitch) * this.camDist;
  this.camera.position.set(x + Math.sin(this.camYaw) * horiz, y + 1.1 + vert, z + Math.cos(this.camYaw) * horiz);
  if (this.lockSprite && this.lockSprite.parent) this.root.add(this.lockSprite);
};
CB.lerpAngle = function (a, b, t) { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * t; };
CB.angleDiff = function (a, b) { return ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; };

CB.currentTarget = function () {
  const b = this.boss;
  if (this.lockTarget && b && this.lockTarget === b) return b.active ? b : null;
  if (this.lockTarget && this.enemyActive(this.lockTarget)) return this.lockTarget;
  return null;
};
CB.aimTarget = function (range) {
  const a = this.actor; if (!a) return null;
  const lock = this.currentTarget(); if (lock && Math.hypot(lock.x - a.x, lock.z - a.z) <= range + 4) return lock;
  const fx = -Math.sin(this.camYaw), fz = -Math.cos(this.camYaw); let best = null, bs = -1e9;
  const consider = (o) => {
    const dx = o.x - a.x, dz = o.z - a.z, d = Math.hypot(dx, dz); if (d > range || d < 0.05) return;
    const dot = (dx * fx + dz * fz) / d; if (dot < 0.1 && d > 4.2) return;
    const score = dot * 2 - d / range; if (score > bs) { bs = score; best = o; }
  };
  for (const e of this.enemies) if (this.enemyActive(e)) consider(e);
  if (this.boss && this.boss.active) consider(this.boss);
  return best;
};
CB.aimDir = function () {
  const a = this.actor, lock = this.currentTarget();
  if (lock) { const dx = lock.x - a.x, dz = lock.z - a.z, l = Math.hypot(dx, dz) || 1; return { x: dx / l, z: dz / l }; }
  // aim at nearest foe in front, otherwise along the camera
  const near = this.aimTarget(11);
  if (near) { const dx = near.x - a.x, dz = near.z - a.z, l = Math.hypot(dx, dz) || 1; return { x: dx / l, z: dz / l }; }
  return { x: -Math.sin(this.camYaw), z: -Math.cos(this.camYaw) };
};
CB.toggleLock = function () {
  const a = this.actor; if (!a) return; const list = [];
  for (const e of this.enemies) if (this.enemyActive(e) && Math.hypot(e.x - a.x, e.z - a.z) < 17) list.push(e);
  if (this.boss && this.boss.active && this.boss.cfg.lockable !== false) list.push(this.boss);
  if (!list.length) { this.lockTarget = null; this.toast('Nothing to lock on to.', '', 1100); return; }
  list.sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z));
  const i = list.indexOf(this.lockTarget); this.lockTarget = list[(i + 1) % list.length];
  this.audio.sfx('blip'); this.toast(`Locked: ${this.lockTarget.name || (this.lockTarget.cfg && this.lockTarget.cfg.name) || 'foe'}`, '', 1100);
};
CB.fireDown = function () {
  if (this.mode !== 'play' || this._entering || !this.actor || this.actor.down) return;
  if (this.ui.isModalOpen() || this.ui.dialogueOpen || this.ui.radialOpen) return;
  if (this.fireHeld) return; this.fireHeld = true; this.chargeT = 0;
};
CB.fireUp = function () {
  if (!this.fireHeld) return; this.fireHeld = false; const t = this.chargeT; this.chargeT = 0;
  const a = this.actor; if (this.mode !== 'play' || this._entering || !a || a.down || this.shotCd > 0) return;
  const dir = this.aimDir(); a.yaw = Math.atan2(dir.x, dir.z);
  const charged = t >= 0.42, power = charged ? 0.72 + 0.28 * Math.min(1, (t - 0.42) / 0.72) : 0;
  const mx = a.x + dir.x * 0.55, my = a.y + 1.25, mz = a.z + dir.z * 0.55;
  if (charged) {
    // Style 3 - Star Lance: a heavy piercing shot that bursts through up to three foes.
    const dmg = 36 * a.shotMul * a.chargedMul * power;
    this.spawnShot({ x: mx, y: my, z: mz, dx: dir.x, dz: dir.z, dmg, charged: true, speed: 25, radius: 0.62, color: '#ffe9a8', pierce: 2 });
    this.shotCd = 0.42; a.combatT = 0; this.firePose(a, 'lance');
    this.audio.sfx('release'); this.audio.sfx('charged');
    this.fxBurst(mx, my, mz, '#ffe9a8', 7, 0.4); this.fxRing(mx, my, mz, '#ffe9a8', 0.2, 1.5, 0.28, 0.7);
    if (this.state.settings.screenShake) this.shake = Math.max(this.shake, 0.18);
    return;
  }
  // Style 1 - Star Flick: quick alternating shots. Every third tap fans out into three bolts.
  a.tapN = (a.tapT > 0 ? (a.tapN || 0) : 0) + 1; a.tapT = 0.62;
  if (a.tapN % 3 === 0) {
    const base = Math.atan2(dir.x, dir.z);
    for (const off of [-0.2, 0, 0.2]) this.spawnShot({ x: mx, y: my, z: mz, dx: Math.sin(base + off), dz: Math.cos(base + off), dmg: 10 * a.shotMul, charged: false, fan: true, speed: 28, radius: 0.34, color: off === 0 ? '#ffd166' : '#ffb347' });
    this.shotCd = 0.3; a.combatT = 0; this.firePose(a, 'fan');
    this.audio.sfx('shoot'); this.audio.sfx('blip'); this.fxBurst(mx, my, mz, '#ffb347', 5, 0.25);
  } else {
    this.spawnShot({ x: mx, y: my, z: mz, dx: dir.x, dz: dir.z, dmg: 15 * a.shotMul, charged: false, speed: 29, radius: 0.36, color: '#ffd166' });
    this.shotCd = 0.2; a.combatT = 0; this.firePose(a, a.tapN % 2 ? 'flickR' : 'flickL');
    this.audio.sfx('shoot'); this.fxBurst(mx, my, mz, '#ffd166', 3, 0.25);
  }
};

CB.updatePlayer = function (dt, t) {
  const a = this.actor, s = this.state, diff = C.DIFFICULTIES[s.difficulty] || C.DIFFICULTIES.adventure;
  if (this.shotCd > 0) this.shotCd -= dt; if (this.orbitT > 0) this.orbitT -= dt;
  if (a.tapT > 0) a.tapT -= dt;
  a.invulnT = Math.max(0, (a.invulnT || 0) - dt); a.castT = Math.max(0, a.castT - dt); a.hitFlashT = Math.max(0, a.hitFlashT - dt); a.combatT += dt;
  if (a.dodgeCd > 0) a.dodgeCd -= dt;
  if (this.fireHeld) { this.chargeT += dt; if (this.chargeT >= 1.35) this.fireUp(); }
  const regen = diff.regenMul * a.regenMul;
  a.mp = Math.min(a.maxMp, a.mp + 3.6 * regen * dt);
  if (a.combatT > 4.5) a.hp = Math.min(a.maxHp, a.hp + 2.0 * regen * dt);
  const active = this.mode === 'play' && !this._entering;
  const ix = this.moveVec.x, iy = this.moveVec.y; let mx = 0, mz = 0;
  if (active) { const cy = this.camYaw; mx = Math.cos(cy) * ix - Math.sin(cy) * iy; mz = -Math.sin(cy) * ix - Math.cos(cy) * iy; }
  let ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; ml = 1; }
  const focus = this.currentTarget();
  const aim = (this.fireHeld || a.castT > 0.15 || a.recoilT > 0.08 || focus) ? this.aimDir() : null;
  if (active && a.dodgeQueued && a.dodgeCd <= 0) {
    a.dodgeQueued = false; let dx = mx, dz = mz;
    if (Math.hypot(dx, dz) < 0.15) { dx = Math.sin(a.yaw); dz = Math.cos(a.yaw); }
    const dl = Math.hypot(dx, dz) || 1; a.dodgeDirX = dx / dl; a.dodgeDirZ = dz / dl; a.dodgeT = 0.36; a.dodgeCd = 0.8; a.invulnT = Math.max(a.invulnT, 0.36); a.dodgeElapsed = 0;
    this.audio.sfx('dodge'); this.fxBurst(a.x, a.y + 0.5, a.z, '#b8c4ff', 3, 0.3); this.fxRing(a.x, a.y + 0.12, a.z, '#b8c4ff', 0.3, 1.4, 0.28, 0.55); a._ghostStep = -1;
  }
  a.dodgeQueued = false;
  let vx = 0, vz = 0; const speed = 5.6 * a.speedMul * (this.fireHeld && this.chargeT > 0.35 ? 0.6 : 1);
  if (a.dodgeT > 0) { a.dodgeT -= dt; a.dodgeElapsed = (a.dodgeElapsed || 0) + dt; const sp = 13.5 * Math.min(1, Math.max(0.2, a.dodgeT / 0.22)); vx = a.dodgeDirX * sp; vz = a.dodgeDirZ * sp; }
  else if (ml > 0.04) { vx = mx * speed; vz = mz * speed; }
  if (a.meleeT > 0 && a.dodgeT <= 0) { const p = 1 - a.meleeT / (a.meleeDur || 0.36); const lunge = ((a.meleeStep || 0) === 2 ? 5.4 : 4.2) * Math.max(0, 1 - p * 1.9); vx += Math.sin(a.yaw) * lunge; vz += Math.cos(a.yaw) * lunge; }
  const nx = a.x + vx * dt, nz = a.z + vz * dt;
  if (this.canStand(nx, a.z, a.y + 0.35)) a.x = nx;
  if (this.canStand(a.x, nz, a.y + 0.35)) a.z = nz;
  if (this.boss && this.boss.active && this.boss.arena) { const ar = this.boss.arena, dx = a.x - ar.x, dz = a.z - ar.z, d = Math.hypot(dx, dz) || 0.001; if (d > ar.r) { a.x = ar.x + dx / d * ar.r; a.z = ar.z + dz / d * ar.r; } }
  if (active && a.jumpQueued) { const gy0 = this.groundY(a.x, a.z, a.y + 0.4); if (gy0 !== null && a.y <= gy0 + 0.08) { a.vy = 7.3; a.grounded = false; a.stretchT = 0.24; a.landT = 0; this.audio.sfx('jump'); this.fxBurst(a.x, gy0 + 0.12, a.z, '#cfe0ff', 4, 0.28); } }
  a.jumpQueued = false;
  const gy = this.groundY(a.x, a.z, a.y + 0.35); const ground = gy === null ? a.y : gy;
  if (a.y > ground + 0.02 || a.vy > 0) {
    a.vy -= 21 * dt; a.y += a.vy * dt; a.grounded = false;
    if (a.y <= ground) {
      if (a.vy < -3.5) {
        const impact = Math.min(1, Math.abs(a.vy) / 9);
        this.audio.sfx('land'); a.landT = 0.24; a.landPow = 0.7 + 0.3 * impact; a.hatXv = (a.hatXv || 0) + 1.5;
        this.fxBurst(a.x, ground + 0.1, a.z, '#cfd8ff', 6, 0.32); this.fxRing(a.x, ground + 0.06, a.z, '#cfd8ff', 0.35, 1.5, 0.3, 0.55);
      }
      a.y = ground; a.vy = 0; a.grounded = true;
    }
  } else { a.y = ground; a.vy = 0; a.grounded = true; }
  if (aim) a.yaw = this.lerpAngle(a.yaw, Math.atan2(aim.x, aim.z), 1 - Math.exp(-dt * 14));
  else if (a.dodgeT > 0) a.yaw = this.lerpAngle(a.yaw, Math.atan2(a.dodgeDirX, a.dodgeDirZ), 1 - Math.exp(-dt * 20));
  else if (ml > 0.1) a.yaw = this.lerpAngle(a.yaw, Math.atan2(mx, mz), 1 - Math.exp(-dt * 12));
  for (const z of this.checkpointZones) if (Math.hypot(a.x - z.x, a.z - z.z) < z.r && Math.abs(a.y - (z.y || 0)) < 2.2) this.setCheckpoint(z.x, z.z, true);
  // ----- animation (see moves.js: updateMelee + updatePlayerPose)
  this.updateMelee(a, dt);
  a.group.position.set(a.x, a.y, a.z); a.group.rotation.y = a.yaw;
  const moving = ml > 0.1 && a.dodgeT <= 0;
  a.moveAmt += ((moving ? 1 : 0) - a.moveAmt) * Math.min(1, dt * 10);
  a.walkPhase += dt * (moving ? 11 * a.speedMul : 2.2);
  this.updatePlayerPose(a, dt, t, focus);
  a.shadow.position.set(a.x, ground + 0.045, a.z); a.shadow.visible = gy !== null;
  a.group.visible = !(a.hitFlashT > 0 && Math.floor(t * 22) % 2 === 0);
};

CB.damagePlayer = function (raw, opts = {}) {
  const a = this.actor; if (!a || a.down || this.mode !== 'play') return false;
  if (a.invulnT > 0 || a.dodgeT > 0) return false;
  const diff = C.DIFFICULTIES[this.state.difficulty] || C.DIFFICULTIES.adventure; const dmg = Math.max(1, raw * diff.dmgMul);
  a.hp -= dmg; a.invulnT = 0.85; a.hitFlashT = 0.32; a.combatT = 0;
  if (this.lockTarget && this.lockTarget !== this.boss) this.lockTarget = null;
  this.ui.flashDamage(); this.audio.sfx('hurt'); if (this.state.settings.screenShake) this.shake = Math.min(1, 0.35 + dmg / 40);
  this.ui.popText(a.x, a.y + 2.1, a.z, String(Math.max(1, Math.round(dmg))), 'hurt');
  if (opts.kbX !== undefined) { const nx = a.x + opts.kbX, nz = a.z + opts.kbZ; if (this.canStand(nx, nz, a.y + 0.4)) { a.x = nx; a.z = nz; } }
  this.fxBurst(a.x, a.y + 1.2, a.z, '#ff6a8a', 5, 0.4);
  if (a.hp <= 0) { a.hp = 0; this.playerDown(); }
  return true;
};

CB.playerDown = function () {
  const a = this.actor; if (!a || a.down) return; a.down = true; this.mode = 'down'; this.fireHeld = false; this.chargeT = 0; this.cutsceneCam = null;
  this.ui.closeRadial(); this.ui.cinematic(false); this.audio.setIntensity(0);
  this.audio.sfx('defeat'); this.ui.flashDamage(); this.toast('The dream folds you up and sets you down again.', 'warn', 3200);
  this.fxBurst(a.x, a.y + 1.0, a.z, '#ff6a8a', 12, 0.9);
  setTimeout(async () => {
    this.ui.fade(true); await new Promise(r => setTimeout(r, 520));
    this.mode = 'transition'; this.ui.clearToasts(); this.audio.sfx('gate'); this._entering = false;
    const cp = this.state.checkpoint; const scene = this.sceneId === cp.scene ? this.sceneId : (this.bosses && this.sceneId ? this.sceneId : 'hub');
    this.enterScene(scene, { respawn: true, noCard: true });
  }, 820);
};

// ============================================================ INTERACTION
CB.getInteractionInfo = function () {
  const a = this.actor; if (!a || this.mode !== 'play' || this._entering) return null;
  const s = this.state; let best = null, bestD = 1e9;
  const near = (x, z, r, y) => { const d = Math.hypot(x - a.x, z - a.z); if (d > r) return 1e9; if (y !== undefined && Math.abs(y - a.y) > 2.2) return 1e9; return d; };
  for (const e of this.enemies) if (e.state === 'calmmable') { const d = near(e.x, e.z, 3.3, e.y); if (d < bestD) { bestD = d; best = { key: 'E', tone: 'good', text: `Soothe the ${e.cfg.name}`, action: () => this.sootheEnemy(e) }; } }
  for (const it of this.interactables) {
    if (it.enabled && !it.enabled()) continue;
    const d = near(it.x, it.z, it.radius || 2.3, it.y); if (d >= bestD) continue;
    let p = typeof it.prompt === 'function' ? it.prompt() : it.prompt; if (!p) continue;
    const obj = typeof p === 'string' ? { text: p, key: 'E', tone: it.tone || '' } : Object.assign({ key: 'E', tone: it.tone || '' }, p);
    if (obj.enabled === false) continue;
    bestD = d; best = { key: obj.key || 'E', tone: obj.tone || '', text: obj.text, action: () => { this.audio.sfx('ui'); it.action(it, this); } };
  }
  for (const sp of this.spellTargets) {
    if (sp.enabled && !sp.enabled()) continue;
    if (!sp.label || !s.spells.includes(sp.spell)) continue;
    const d = near(sp.x, sp.z, (sp.radius || 2.9) * 0.8, sp.y); if (d >= bestD) continue;
    bestD = d; best = { key: 'E', tone: '', text: `${sp.label} · ${C.SPELLS[sp.spell].name} (${this.spellCost(sp.spell)} MP)`, action: () => this.castSpellId(sp.spell) };
  }
  if (s.spells.includes('moonstep')) for (const r of this.runes) {
    if (r.enabled && !r.enabled()) continue;
    for (const p of [r.a, r.b]) { const d = near(p.x, p.z, 2.7, p.y); if (d < bestD) { bestD = d; best = { key: 'E', tone: '', text: `Moonstep across the gap (${this.spellCost('moonstep')} MP)`, action: () => this.castSpellId('moonstep', { noTarget: true }) }; } }
  }
  if (s.spells.includes('starburst')) for (const l of this.lightables) {
    if (l.lit) continue; if (l.enabled && !l.enabled()) continue;
    const d = near(l.x, l.z, l.radius || 2.5, l.y); if (d >= bestD) continue;
    bestD = d; best = { key: 'E', tone: '', text: l.prompt || 'Wake it with Starburst', action: () => { if (this.lightIt(l)) { if (this.actor) { this.orbitT = 0.7; this.actor.castT = 0.32; } this.audio.sfx('spell-starburst'); } } };
  }
  return best;
};
CB.interact = function () {
  if (this.mode !== 'play' || this._entering) return;
  if (performance.now() - (this._dlgEnd || 0) < 160) return;
  const info = this.currentInteract || this.getInteractionInfo();
  if (info && info.action) info.action();
};

// ============================================================ ENEMIES
CB.rescaleFoes = function (oldId, newId) {
  const om = (C.DIFFICULTIES[oldId] || {}).hpMul || 1, nm = (C.DIFFICULTIES[newId] || {}).hpMul || 1; if (Math.abs(om - nm) < 1e-6) return; const k = nm / om;
  for (const e of this.enemies) { if (!e || e.state === 'soothed' || e.state === 'defeated') continue; e.maxHp *= k; e.hp = Math.min(e.maxHp, Math.max(1, e.hp * k)); }
  const b = this.boss; if (b && b.active) { b.maxHp *= k; b.hp = Math.min(b.maxHp, Math.max(1, b.hp * k)); }
};
CB.enemyActive = function (e) {
  return !!e && (e.state === 'idle' || e.state === 'chase' || e.state === 'windup' || e.state === 'recover' || e.state === 'calmmable' || e.state === 'return' || e.state === 'trapped');
};
CB.spawnEnemy = function (type, x, z, opts = {}) {
  const cfg = C.ENEMY_CONFIGS[type]; if (!cfg) return null;
  const key = opts.key || `e:${this.sceneId}:${this._enemyIdx++}`;
  if (this.state.resolved[key] && !this.state.flags.replayUnlocked) return null;
  const diff = C.DIFFICULTIES[this.state.difficulty] || C.DIFFICULTIES.adventure;
  const group = createEnemyModel(cfg.model); const scale = (opts.scale || 1) * (cfg.scale || 1); group.scale.setScalar(scale);
  const y = opts.y ?? (this.groundY(x, z, 5) ?? 0);
  group.position.set(x, y, z); if (opts.ry !== undefined) group.rotation.y = opts.ry;
  this.root.add(group);
  const halo = glowSprite('#ffe08a', 2.7, 0.0, 1.15); halo.position.y = 2.4 / (cfg.scale || 1); group.add(halo);
  const ex = exclaimSprite(); ex.position.y = 3.2 / (cfg.scale || 1); ex.visible = false; group.add(ex);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.62 * scale, 14), new THREE.MeshBasicMaterial({ color: '#05030f', transparent: true, opacity: 0.38, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(x, y + 0.04, z); this.root.add(shadow);
  const e = {
    key, type, cfg, group, refs: group.userData.refs || {}, x, z, y, homeX: x, homeZ: z, yaw: opts.ry || 0,
    hp: cfg.hp * diff.hpMul, maxHp: cfg.hp * diff.hpMul, poise: cfg.poise, maxPoise: cfg.poise, state: 'idle', stateT: 0, attackT: 0, cd: 0.7 + Math.random() * 0.6,
    halo, ex, shadow, scale, phase: Math.random() * 6.28, trapped: 0, trapDps: 0, hitFlashT: 0, calmT: 0, exT: 0, illusion: !!opts.illusion, name: cfg.name, windupDur: 1,
    attackKind: cfg.kind || 'lob', attackCount: cfg.count, attackColor: cfg.color, motion: null, moveAmt: 0, hopY: 0
  };
  this.enemyRig(e); // snapshot the rest pose before any animation touches it
  this.enemies.push(e); return e;
};

CB.updateEnemies = function (dt, t) {
  const a = this.actor; if (!a) return; const diff = C.DIFFICULTIES[this.state.difficulty] || C.DIFFICULTIES.adventure;
  let pruned = false;
  for (const e of this.enemies) {
    if (e.state === 'soothed' || e.state === 'defeated') {
      if (e.stateT === 0) { e.stateT = 0.001; e.ex.visible = false; e.halo.material.opacity = 0; }
      e.stateT += dt; const k = Math.min(1, e.stateT / 0.7);
      e.group.scale.setScalar(e.scale * Math.max(0.05, 1 - k * 0.9)); e.group.position.y = e.y + e.stateT * 1.3;
      if (e.stateT > 0.75 && e.group.parent) { this.root.remove(e.group); if (e.shadow.parent) this.root.remove(e.shadow); pruned = true; }
      continue;
    }
    const dx = a.x - e.x, dz = a.z - e.z, dist = Math.hypot(dx, dz) || 0.001, yawToPlayer = Math.atan2(dx, dz);
    const frozen = a.down || this.mode !== 'play';
    if (e.hitFlashT > 0) e.hitFlashT -= dt;
    if (e.landT > 0) e.landT -= dt;
    const startX = e.x, startZ = e.z;
    // Pounce leap: a quick hop along the warned line.
    if (e.leap) {
      const l = e.leap; l.t += dt; const k = Math.min(1, l.t / l.dur);
      e.x = l.fx + (l.tx - l.fx) * k; e.z = l.fz + (l.tz - l.fz) * k; l.hop = Math.sin(k * Math.PI) * l.arc;
      e.yaw = Math.atan2(l.tx - l.fx, l.tz - l.fz);
      if (k >= 1) { e.leap = null; e.landT = 0.24; this.fxBurst(e.x, e.y + 0.15, e.z, '#ffb347', 6, 0.35); this.fxRing(e.x, e.y + 0.1, e.z, '#ffb347', 0.4, 1.7, 0.28, 0.6); }
    }
    e.shadow.position.set(e.x, e.y + 0.045, e.z);
    if (e.state === 'calmmable') {
      e.calmT -= dt; e.halo.material.opacity = 0.55 + 0.3 * Math.sin(t * 6); e.halo.scale.setScalar(1 + 0.14 * Math.sin(t * 5)); e.ex.visible = true;
      e.yaw = this.lerpAngle(e.yaw, yawToPlayer, 1 - Math.exp(-dt * 6));
      this.enemyAnimate(e, dt, t, startX, startZ);
      if (e.calmT <= 0) { e.state = 'chase'; e.poise = e.maxPoise; e.ex.visible = false; e.halo.material.opacity = 0; e.cd = 0.7; }
      continue;
    }
    e.halo.material.opacity = 0;
    if (e.trapped > 0) {
      e.trapped -= dt; e.hp -= (e.trapDps || 0) * dt; e.ex.visible = false;
      this.enemyAnimate(e, dt, t, startX, startZ);
      if (e.trapped <= 0) { e.state = 'chase'; e.cd = 0.5; }
      if (e.hp <= 0) this.defeatEnemy(e);
      continue;
    }
    switch (e.state) {
      case 'idle': {
        if (!frozen && dist < e.cfg.aggro * diff.aggroMul && Math.abs(a.y - e.y) < 2.6) { e.state = 'chase'; e.stateT = 0; e.ex.visible = true; e.exT = 0.85; this.audio.sfx('blip'); }
        break;
      }
      case 'chase': {
        if (e.exT > 0) { e.exT -= dt; if (e.exT <= 0) e.ex.visible = false; }
        if (frozen || dist > e.cfg.aggro * 2.2) { e.state = 'return'; e.ex.visible = false; break; }
        e.yaw = this.lerpAngle(e.yaw, yawToPlayer, 1 - Math.exp(-dt * 8));
        if (e.cd > 0) e.cd -= dt;
        if (dist > e.cfg.range * 0.7) {
          const sp = e.cfg.speed * (0.72 + 0.28 * diff.aggroMul) * (e.speedMul || 1), step = sp * dt;
          const nx = e.x + dx / dist * step, nz = e.z + dz / dist * step;
          if (this.canStand(nx, e.z, e.y + 0.4)) e.x = nx; if (this.canStand(e.x, nz, e.y + 0.4)) e.z = nz;
        } else if (e.cd <= 0) {
          this.startEnemyWindup(e, a, diff);
        }
        break;
      }
      case 'windup': {
        e.attackT -= dt;
        if (!e.motion) e.yaw = this.lerpAngle(e.yaw, yawToPlayer, 1 - Math.exp(-dt * 3));
        if (e.motion) {
          const m = e.motion; m.t += dt;
          if (m.t >= m.delay) { e.motion = null; e.leap = { t: 0, dur: 0.38, fx: m.fx, fz: m.fz, tx: m.tx, tz: m.tz, arc: 1.35, hop: 0 }; }
        }
        if (e.attackT <= 0) {
          if (e.attackKind === 'volley') this.enemyVolley(e, a);
          e.state = 'recover'; e.stateT = 0.62 * diff.cooldownMul; e.ex.visible = false;
        }
        break;
      }
      case 'recover': {
        e.stateT -= dt; if (e.stateT <= 0) { e.state = 'chase'; e.cd = 0.9 * diff.cooldownMul; }
        break;
      }
      case 'return': {
        if (!frozen && dist < e.cfg.aggro * diff.aggroMul) { e.state = 'chase'; break; }
        const hx = e.homeX - e.x, hz = e.homeZ - e.z, hd = Math.hypot(hx, hz);
        if (hd < 0.45) { e.state = 'idle'; e.hp = e.maxHp; e.poise = e.maxPoise; }
        else { const step = e.cfg.speed * 0.8 * dt, nx = e.x + hx / hd * step, nz = e.z + hz / hd * step; if (this.canStand(nx, e.z, e.y + 0.4)) e.x = nx; if (this.canStand(e.x, nz, e.y + 0.4)) e.z = nz; e.yaw = this.lerpAngle(e.yaw, Math.atan2(hx, hz), 1 - Math.exp(-dt * 8)); }
        break;
      }
      default: break;
    }
    e.group.position.x = e.x; e.group.position.z = e.z;
    this.enemyAnimate(e, dt, t, startX, startZ);
  }
  // Drop finished foes from the list only after their fade has left the scene, so long fights do not keep looping over them.
  if (pruned) this.enemies = this.enemies.filter(e => (e.state !== 'soothed' && e.state !== 'defeated') || e.group.parent);
};

CB.damageEnemy = function (e, dmg, opts = {}) {
  if (!this.enemyActive(e) || dmg <= 0) return;
  if (e.illusion) { this.audio.sfx('deny'); this.fxBurst(e.x, e.y + 1.3, e.z, '#cfe0ff', 3, 0.3); if (!e.illToastT || performance.now() - e.illToastT > 2600) { e.illToastT = performance.now(); this.toast(`The ${e.cfg.name} is only an illusion. Cast Remember to break it.`, '', 2400); } return; }
  e.hp -= dmg; e.hitFlashT = 0.18;
  this.audio.sfx('hit'); this.fxBurst(e.x, e.y + 1.3, e.z, opts.color || '#ffe08a', 4, 0.35);  if (e.state === 'idle' || e.state === 'return') { e.state = 'chase'; e.ex.visible = true; e.exT = 0.8; }
  if (opts.poise) this.breakPoise(e, opts.poise);
  if (e.hp <= 0) this.defeatEnemy(e);
};
CB.breakPoise = function (e, n) {
  if (!this.enemyActive(e) || e.state === 'calmmable' || e.illusion) return;
  e.poise -= n; this.fxBurst(e.x, e.y + 2.0, e.z, '#9ff2d2', 3, 0.4);
  if (e.poise <= 0) {
    e.state = 'calmmable'; e.calmT = 9.5; e.trapped = 0; e.halo.material.opacity = 0.6; e.ex.visible = true; e.exT = 0; e.motion = null; e.leap = null;
    this.hitStop(0.08); this.ui.popText(e.x, e.y + 2.7, e.z, 'Winded!', 'calm');
    this.audio.sfx('ring'); this.fxBurst(e.x, e.y + 2.2, e.z, '#ffe08a', 8, 0.6);
    this.toast(`The ${e.cfg.name} is winded — press E to soothe it!`, 'good', 3200);
  }
};
CB.trapEnemy = function (e, dur, dps) {
  if (!this.enemyActive(e) || e.state === 'calmmable') return;
  e.trapped = Math.max(e.trapped || 0, dur); e.trapDps = dps; e.state = 'trapped'; e.ex.visible = false; e.motion = null; e.leap = null;
  this.toast(`Bramble holds the ${e.cfg.name} still.`, '', 1500);
};
CB.sootheEnemy = function (e) {
  if (!e || e.state === 'soothed' || e.state === 'defeated') return;
  e.state = 'soothed'; e.stateT = 0.001; e.trapped = 0; e.halo.material.opacity = 0; e.ex.visible = false;
  this.state.soothed = (this.state.soothed || 0) + 1; this.state.resolved[e.key] = 'soothed';
  this.addTokens(1); this.audio.sfx('soothe'); this.fxBurst(e.x, e.y + 1.4, e.z, '#9ff2d2', 10, 0.8);
  this.toast(e.cfg.calm, 'good', 4400); if (this.lockTarget === e) this.lockTarget = null; this.saveGame();
};
CB.defeatEnemy = function (e) {
  if (!e || e.state === 'defeated' || e.state === 'soothed') return;
  e.state = 'defeated'; e.stateT = 0.001; e.trapped = 0; e.halo.material.opacity = 0; e.ex.visible = false;
  this.state.defeated = (this.state.defeated || 0) + 1; this.state.resolved[e.key] = 'defeated'; this.addTokens(1);
  this.audio.sfx('defeat'); this.fxBurst(e.x, e.y + 1.2, e.z, '#ffd166', 12, 0.8);
  this.toast(`The ${e.cfg.name} gives up and hurries off.`, '', 2200); if (this.lockTarget === e) this.lockTarget = null; this.saveGame();
};

// ============================================================ HAZARDS, SHOTS, ORBS
CB.spawnHazard = function (opts) {
  const x = opts.x, z = opts.z, r = opts.r || 2.2, delay = Math.max(0.28, opts.delay ?? 1.0), dmg = opts.dmg ?? 10, color = opts.color || '#ff5a4d';
  const refY = this.boss && this.boss.active && this.boss.arena ? this.boss.y : (this.actor ? this.actor.y : 0);
  const gy = this.groundY(x, z, refY + 1.4) ?? refY;
  const grp = new THREE.Group(); grp.position.set(x, gy + 0.07, z);
  // Shared unit geometries, scaled by the hazard radius: no geometry allocation per ring.
  const hg = this._hazGeo || (this._hazGeo = (() => {
    const g = { ring: new THREE.RingGeometry(0.85, 1, 48), inner: new THREE.CircleGeometry(1, 36), core: new THREE.RingGeometry(0.8, 0.9, 48) };
    g.ring.userData.bmShared = true; g.inner.userData.bmShared = true; g.core.userData.bmShared = true; return g;
  })());
  const ringMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  const ring = new THREE.Mesh(hg.ring, ringMat); ring.rotation.x = -Math.PI / 2; ring.scale.setScalar(r); grp.add(ring);
  const innerMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
  const inner = new THREE.Mesh(hg.inner, innerMat); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.012; inner.scale.setScalar(r); grp.add(inner);
  const coreMat = new THREE.MeshBasicMaterial({ color: '#fff1c0', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false });
  const core = new THREE.Mesh(hg.core, coreMat); core.rotation.x = -Math.PI / 2; core.position.y = 0.024; core.scale.setScalar(r); grp.add(core);
  grp.renderOrder = 3; this.root.add(grp);
  const h = { x, z, y: gy, r, delay, dmg, color, owner: opts.owner || null, age: 0, grp, ring, inner, innerMat, ringMat, core, coreMat, done: false, life: 0.28, perfect: opts.perfect !== false, onHit: opts.onHit || null };
  this.hazards.push(h); return h;
};
CB.updateHazards = function (dt) {
  const a = this.actor; if (!a) return;
  for (let i = this.hazards.length - 1; i >= 0; i--) {
    const h = this.hazards[i]; h.age += dt;
    if (!h.done) {
      const k = Math.min(1, h.age / h.delay);
      h.inner.scale.setScalar(Math.max(0.04, k * h.r)); h.innerMat.opacity = 0.16 + 0.22 * k;
      h.core.scale.setScalar(h.r * (0.92 + 0.1 * Math.sin(h.age * 18))); h.ringMat.opacity = 0.6 + 0.35 * Math.abs(Math.sin(h.age * 9));
      if (h.age >= h.delay) {
        h.done = true; h.life = 0.28; h.ringMat.opacity = 0.95; h.innerMat.opacity = 0.5; h.inner.scale.setScalar(h.r * 1.03);
        const pd = Math.hypot(a.x - h.x, a.z - h.z);
        if (Math.abs(a.y - h.y) < 2.1 && pd <= h.r + 0.28) {
          if (a.dodgeT > 0 && (a.dodgeElapsed || 0) < 0.4 && h.perfect) {
            this.toast('Perfect dodge!', 'good', 1400); this.audio.sfx('ring'); this.fxBurst(a.x, a.y + 1.2, a.z, '#9ff2d2', 6, 0.5);
            if (h.owner === 'boss') { if (this.boss && this.boss.active && this.boss.cfg.onPerfectDodge) this.boss.cfg.onPerfectDodge(this.boss, this); }
            else if (h.owner) { const e = this.enemies.find(e => e.key === h.owner); if (e) this.breakPoise(e, 1); }
          } else this.damagePlayer(h.dmg, {});
        }
        if (Math.hypot(a.x - h.x, a.z - h.z) < 24) { this.audio.sfx('explode'); this.fxBurst(h.x, h.y + 0.4, h.z, h.color, 8, 0.55); this.fxRing(h.x, h.y + 0.12, h.z, h.color, h.r * 0.9, h.r * 1.18, 0.32, 0.75); }
        if (h.onHit) h.onHit(h);
      }
    } else {
      h.life -= dt; const f = Math.max(0, h.life / 0.28);
      h.ringMat.opacity = 0.9 * f; h.innerMat.opacity = 0.45 * f; h.coreMat.opacity = 0.8 * f;
      if (h.life <= 0) { this.root.remove(h.grp); h.ringMat.dispose(); h.innerMat.dispose(); h.coreMat.dispose(); this.hazards.splice(i, 1); }
    }
  }
};
CB.clearCombatFx = function () {
  for (const h of this.hazards) { this.root.remove(h.grp); h.ringMat.dispose(); h.innerMat.dispose(); h.coreMat.dispose(); }
  this.hazards.length = 0;
  for (const o of this.orbs) { this.root.remove(o.mesh); if (o.mesh.material) o.mesh.material.dispose(); o.mesh.traverse(c => { if (c.isSprite && c.material) c.material.dispose(); }); }
  this.orbs.length = 0;
  for (const s of this.shots) { this.root.remove(s.mesh); if (s.mesh.material) s.mesh.material.dispose(); s.mesh.traverse(c => { if (c.isSprite && c.material) c.material.dispose(); }); }
  this.shots.length = 0;
};
CB.spawnShot = function (o) {
  const col = o.color || '#ffd166';
  const sp = starSprite(col, o.charged ? 1.75 : (o.fan ? 0.64 : 0.85), 1); sp.position.set(o.x, o.y, o.z); this.root.add(sp);
  const gl = glowSprite(col, o.charged ? 3.2 : (o.fan ? 1.1 : 1.5), 0.5, 1.1); sp.add(gl);
  this.shots.push({ x: o.x, y: o.y, z: o.z, dx: o.dx, dz: o.dz, dmg: o.dmg, charged: !!o.charged, fan: !!o.fan, pierce: o.pierce || 0, hitSet: null, speed: o.speed || 26, radius: o.radius || 0.35, life: 1.5, age: 0, mesh: sp, color: col, trailT: 0, trailN: 0 });
};
CB.updateShots = function (dt) {
  for (let i = this.shots.length - 1; i >= 0; i--) {
    const s = this.shots[i]; s.age += dt; s.life -= dt;
    s.x += s.dx * s.speed * dt; s.z += s.dz * s.speed * dt; s.mesh.position.set(s.x, s.y, s.z); s.mesh.material.rotation += dt * 7;
    // Star trail behind each shot.
    s.trailT -= dt;
    if (s.trailT <= 0) {
      s.trailT = s.charged ? 0.022 : (s.fan ? 0.05 : 0.04);
      const side = (s.trailN++ % 2 ? 1 : -1) * 0.16;
      this.fxSpark(s.x - s.dz * side, s.y + 0.06 * Math.sin(s.trailN * 1.7), s.z + s.dx * side, s.color, s.charged ? 0.52 : (s.fan ? 0.26 : 0.32), s.charged ? 0.34 : 0.24);
      if (s.charged && s.trailN % 2 === 0) this.fxSpark(s.x + (Math.random() - 0.5) * 0.3, s.y + (Math.random() - 0.5) * 0.3, s.z + (Math.random() - 0.5) * 0.3, '#fff3c4', 0.4 + Math.random() * 0.3, 0.3 + Math.random() * 0.16, -s.dx * 2.4, 0.3, -s.dz * 2.4);
    }
    let consumed = false;
    for (const e of this.enemies) {
      if (!this.enemyActive(e)) continue; if (Math.hypot(e.x - s.x, e.z - s.z) > s.radius + 0.85) continue;
      if (Math.abs((e.y + 1.2) - s.y) > 2.6) continue;
      if (s.hitSet && s.hitSet.has(e)) continue;
      this.damageEnemy(e, s.dmg, { poise: s.charged ? 2 : 1, color: s.color });
      if (s.charged) {
        this.hitStop(0.06);
        for (const e2 of this.enemies) if (e2 !== e && this.enemyActive(e2) && Math.hypot(e2.x - s.x, e2.z - s.z) < 2.4) this.damageEnemy(e2, s.dmg * 0.4, { poise: 0 });
        this.fxRing(s.x, s.y - 0.9, s.z, s.color, 0.4, 2.5, 0.36, 0.8); this.audio.sfx('explode');
      } else { this.audio.sfx('hit'); this.fxBurst(s.x, s.y, s.z, s.color, 3, 0.3); }
      if (s.pierce > 0) {
        // Star Lance punches through: remember this foe and keep flying.
        s.pierce--; if (!s.hitSet) s.hitSet = new Set(); s.hitSet.add(e);
        this.fxBurst(s.x, s.y, s.z, s.color, 5, 0.35);
      } else { consumed = true; break; }
    }
    if (!consumed && this.boss && this.boss.active) {
      const b = this.boss;
      if (!(s.hitSet && s.hitSet.has('boss')) && Math.hypot(b.x - s.x, b.z - s.z) < s.radius + (b.cfg.hitRadius || 2.6) && Math.abs(s.y - (b.y + (b.cfg.hitY ?? 1.4))) < (b.cfg.hitH || 2.4)) {
        this.damageBoss(s.dmg, s.charged ? 'charged' : 'shot'); this.fxBurst(s.x, s.y, s.z, s.color, s.charged ? 8 : 4, 0.4);
        if (s.charged) { this.fxRing(s.x, b.y + 0.1, s.z, s.color, 0.4, 2.4, 0.36, 0.8); this.audio.sfx('explode'); }
        if (s.pierce > 0) { s.pierce--; if (!s.hitSet) s.hitSet = new Set(); s.hitSet.add('boss'); } else consumed = true;
      }
    }
    if (!consumed && this.lightables.length) { for (const l of this.lightables) { if (l.lit) continue; if (l.enabled && !l.enabled()) continue; if (Math.abs((l.y || 0) - (s.y - 1.0)) > 2.2) continue; if (Math.hypot(l.x - s.x, l.z - s.z) < s.radius + 1.35) { if (this.lightIt(l)) { consumed = true; break; } } } }
    if (consumed) { this.root.remove(s.mesh); this.shots.splice(i, 1); continue; }
    if (s.life <= 0) { if (s.charged) { this.fxRing(s.x, s.y - 0.9, s.z, s.color, 0.3, 1.8, 0.3, 0.6); this.lightNearby(s.x, s.z, 2.8, {}); } this.root.remove(s.mesh); this.shots.splice(i, 1); }
  }
};
CB.spawnOrb = function (o) {
  const color = o.color || '#ff6a8a';
  const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(o.r || 0.3, 0), basic(color, { mult: 1.3 })); mesh.position.set(o.x, o.y, o.z); mesh.add(glowSprite(color, 2.0, 0.6, 1.1)); this.root.add(mesh);
  const dx = o.tx - o.x, dy = o.ty - o.y, dz = o.tz - o.z, l = Math.hypot(dx, dy, dz) || 1, sp = o.speed || 7;
  this.orbs.push({ x: o.x, y: o.y, z: o.z, vx: dx / l * sp, vy: dy / l * sp, vz: dz / l * sp, r: o.r || 0.3, dmg: o.dmg || 10, life: o.life || 6, age: 0, mesh, color });
};
CB.updateOrbs = function (dt) {
  const a = this.actor; if (!a) return;
  for (let i = this.orbs.length - 1; i >= 0; i--) {
    const o = this.orbs[i]; o.age += dt; o.life -= dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.mesh.position.set(o.x, o.y, o.z); o.mesh.rotation.y += dt * 5; o.mesh.rotation.x += dt * 3;
    if (Math.hypot(a.x - o.x, a.z - o.z) < o.r + 0.5 && Math.abs((a.y + 1.0) - o.y) < 1.35) {
      if (a.dodgeT > 0 && (a.dodgeElapsed || 0) < 0.4) { this.toast('Perfect dodge!', 'good', 1200); if (this.boss && this.boss.active && this.boss.cfg.onPerfectDodge) this.boss.cfg.onPerfectDodge(this.boss, this); this.fxBurst(o.x, o.y, o.z, '#9ff2d2', 5, 0.4); }
      else this.damagePlayer(o.dmg, {});
      this.fxBurst(o.x, o.y, o.z, o.color, 6, 0.4); this.root.remove(o.mesh); this.orbs.splice(i, 1); continue;
    }
    if (o.life <= 0 || o.y < -3) { this.root.remove(o.mesh); this.orbs.splice(i, 1); }
  }
};
CB.updateFX = function (dt) {
  for (let i = this.fx.length - 1; i >= 0; i--) {
    const f = this.fx[i]; f.age += dt; const k = Math.min(1, f.age / f.life);
    if (f.type === 'ring') { f.mesh.scale.setScalar(f.r0 + (f.r1 - f.r0) * Math.sqrt(k)); f.mesh.material.opacity = f.opacity * (1 - k); }
    else { f.mesh.position.x += f.vx * dt; f.mesh.position.y += f.vy * dt; f.mesh.position.z += f.vz * dt; f.vy -= 4.5 * dt; f.mesh.material.opacity = 1 - k; f.mesh.scale.setScalar(1 - k * 0.6); }
    if (k >= 1) { if (f.type === 'ring') this.releaseRing(f.mesh); else this.releaseSpark(f.mesh); this.fx.splice(i, 1); }
  }
};

// ============================================================ BOSS FRAMEWORK
CB.registerBoss = function (cfg) {
  const diff = C.DIFFICULTIES[this.state.difficulty] || C.DIFFICULTIES.adventure;
  const b = { id: cfg.id, cfg, name: cfg.name, epithet: cfg.epithet || '', active: false, done: false, hp: 0, maxHp: cfg.hp * diff.hpMul, x: cfg.x, z: cfg.z, y: cfg.y ?? 0, arena: cfg.arena || null, mercyPips: null, tune: null, tuneStep: 0, mercyLabel: cfg.mercyLabel || '', state: 'idle', cooldown: 0, timer: 0, eventIndex: 0, attackIndex: 0, phase: 1, hitFlashT: 0, invulnT: 0, dmgTakenMul: 1, data: {} };
  const resolved = this.state.resolved[`boss:${this.sceneId}:${cfg.id}`];
  if (resolved && !this.state.flags.replayUnlocked) { b.done = true; b.resolvedMode = resolved; }
  this.bosses[cfg.id] = b; this.boss = b; return b;
};
CB.startBoss = async function (id) {
  const b = this.bosses[id] || this.boss; if (!b || b.active || b.done) return false;
  if (this._bossBusy || this._entering) return false; this._bossBusy = true;
  const cfg = b.cfg, diff = C.DIFFICULTIES[this.state.difficulty] || C.DIFFICULTIES.adventure;
  b.hp = cfg.hp * diff.hpMul; b.maxHp = b.hp; b.phase = 1; b.data = {}; b.state = 'idle'; b.timer = 0; b.eventIndex = 0; b.attackIndex = 0; b.cooldown = cfg.firstDelay ?? 1.8;
  b.mercyPips = cfg.mercyPips ? cfg.mercyPips.map(() => false) : null; b.tune = null; b.tuneStep = 0; b.invulnT = 0; b.dmgTakenMul = 1;
  b.x = cfg.x; b.z = cfg.z; b.y = cfg.y ?? 0; b.arena = cfg.arena || null;
  this.fireHeld = false; this.chargeT = 0; this.lockTarget = null; this.currentInteract = null;
  if (cfg.intro && cfg.intro.length) await this.cutscene(cfg.intro);
  const diffNow = C.DIFFICULTIES[this.state.difficulty] || C.DIFFICULTIES.adventure; b.maxHp = cfg.hp * diffNow.hpMul; b.hp = b.maxHp;
  b.active = true; this.audio.setIntensity(1); this.toast(cfg.startText || `${b.name} — ${b.epithet}`, 'warn', 3000);
  if (cfg.onStart) cfg.onStart(b, this);
  this._bossBusy = false; this._bossStartT = performance.now(); this.saveGame(); return true;
};
CB.damageBoss = function (n, source) {
  const b = this.boss; if (!b || !b.active || b.done) return;
  if (b.cfg.onDamage) { const res = b.cfg.onDamage(b, n, source, this); if (res === false) return; }
  if (b.invulnT > 0 || n <= 0) { this.audio.sfx('deny'); return; }
  const dealt = n * (b.dmgTakenMul ?? 1);
  b.hp -= dealt; b.hitFlashT = 0.16;
  if (this.state.settings.screenShake) this.shake = Math.max(this.shake, Math.min(0.55, 0.14 + n / 95));
  this.ui.popText(b.x, b.y + (b.cfg.hitY ?? 1.4) + 1.5, b.z, String(Math.max(1, Math.round(dealt))), 'big');
  if (source === 'charged' || source === 'starburst') this.hitStop(0.06);
  if (b.hp <= 0) { b.hp = 0; this.finishBoss('defeated'); return; }
  if (b.cfg.onHp) b.cfg.onHp(b, this);
};
CB.finishBoss = async function (mode) {
  const b = this.boss; if (!b || !b.active) return;
  b.active = false; b.done = true; b.resolvedMode = mode; b.mercyPips = null; b.invulnT = 0;
  this.hitStop(0.12);
  const cfg = b.cfg, s = this.state;
  const bossKey = `boss:${this.sceneId}:${b.id}`, firstClear = !s.resolved[bossKey]; s.resolved[bossKey] = mode; if (mode === 'soothed' && firstClear) s.soothed = (s.soothed || 0) + 1;
  this.clearCombatFx(); this.audio.setIntensity(0); this.audio.sfx('bossdown'); this.lockTarget = null; this.fireHeld = false; this.chargeT = 0; this.currentInteract = null;
  if (this.actor) { this.actor.invulnT = Math.max(this.actor.invulnT, 2.2); this.actor.hp = Math.min(this.actor.maxHp, this.actor.hp + this.actor.maxHp * 0.35); }
  this.fxBurst(b.x, b.y + 2.2, b.z, mode === 'soothed' ? '#9ff2d2' : '#ffd166', 18, 1.1); this.fxRing(b.x, b.y + 0.2, b.z, mode === 'soothed' ? '#9ff2d2' : '#ffd166', 1.0, 9, 0.9, 0.8);
  if (firstClear) this.addTokens(cfg.tokens || 4);
  if (cfg.onFinish) await cfg.onFinish(b, mode, this);
  this.saveGame();
};
CB.updateBoss = function (dt, t) {
  const b = this.boss; if (!b || !b.active) return;
  if (b.hitFlashT > 0) b.hitFlashT -= dt; if (b.invulnT > 0) b.invulnT -= dt; if (b.cooldown > 0) b.cooldown -= dt; b.timer += dt;
  if (b.cfg.update) b.cfg.update(b, dt, t, this);
};

// ============================================================ PLAY LOOP & HUD VIEW
CB.revealText = function () {
  if (this.revealTimer <= 0 || !this.actor) return '';
  const special = p => p.kind === 'hat' || p.kind === 'drawing' || p.kind === 'lot' || p.kind === 'quest';
  let best = null, bd = 1e9;
  for (const p of this.pickups) { if (p.collected) continue; if (Math.abs((this.actor.y + 1) - p.baseY) > 3.6) continue; const d = Math.hypot(p.x - this.actor.x, p.z - this.actor.z); if (d < bd && (special(p) || !best)) { if (special(p) || bd === 1e9) { bd = special(p) ? d : bd; best = p; } } }
  if (!best) return 'Green light hums: nothing hidden nearby.';
  const dx = best.x - this.actor.x, dz = best.z - this.actor.z, ang = Math.atan2(dx, -dz);
  const dirs = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  const i = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
  const names = { hat: 'A hat', drawing: 'A torn drawing', lot: 'A lost lot', quest: 'Something lost', star: 'A fallen star' };
  return `✦ ${names[best.kind] || 'A secret'} glows to the ${dirs[i]} · about ${Math.max(1, Math.round(bd / 1.6))} paces`;
};
CB.hudView = function () {
  const s = this.state, a = this.actor; let objective = { chapter: '', text: '', sub: '' };
  const objDef = SCENE_OBJECTIVES[this.sceneId];
  if (objDef) { try { const o = typeof objDef === 'function' ? objDef(this) : objDef; if (o) objective = { chapter: o.chapter || '', text: o.text || '', sub: o.sub || '' }; } catch (e) { console.error(e); } }
  const b = this.boss; let bossView = null;
  if (b && b.active) bossView = { name: b.name, epithet: b.epithet, hp: b.hp, maxHp: b.maxHp, phase: b.phase, mercyLabel: b.mercyLabel || '', mercyPips: b.mercyPips, tune: b.tune, tuneStep: b.tuneStep };
  const prompt = this.currentInteract ? { key: this.currentInteract.key, tone: this.currentInteract.tone, text: this.currentInteract.text } : null;
  return {
    hp: a ? a.hp : 0, maxHp: a ? a.maxHp : 1, mp: a ? a.mp : 0, maxMp: a ? a.maxMp : 1, stars: Math.min(100, s.stars), availableWishes: this.availableWishes(), tokens: s.tokens, drawings: s.drawings.length,
    slots: s.slots.map(id => id ? C.SPELLS[id] : null), activeSlot: s.activeSlot, potions: s.potions, objective, prompt, boss: bossView,
    revealText: this.revealText(), revealTint: this.revealTimer > 0
  };
};
CB.updatePlay = function (dt, t) {
  const a = this.actor; if (!a) return;
  this.state.timePlayed = (this.state.timePlayed || 0) + dt;
  this.updatePlayer(dt, t);
  this.updatePickups(dt, t);
  this.updateEnemies(dt, t);
  this.updateBoss(dt, t);
  this.updateHazards(dt);
  this.updateShots(dt);
  this.updateOrbs(dt);
  this.updateFX(dt);
  for (const fn of this.tickers) { try { fn(dt, t); } catch (e) { console.error(e); } }
  for (const r of this.runes) { const ua = r.a.mesh.userData, ub = r.b.mesh.userData; ua.ring.rotation.z = t * 0.4; ub.ring.rotation.z = -t * 0.4; ua.ring2.rotation.z = -t * 0.6; ub.ring2.rotation.z = t * 0.6; r.a.mesh.scale.setScalar(1 + 0.03 * Math.sin(t * 3 + 1)); r.b.mesh.scale.setScalar(1 + 0.03 * Math.sin(t * 3 + 2)); }
  if (this.revealTimer > 0) this.revealTimer -= dt; else this.revealTimer = 0;
  if (!this.lockSprite) { this.lockSprite = starSprite('#ff6a7f', 1.0, 0.95); this.lockSprite.visible = false; this.root.add(this.lockSprite); }
  const lt = this.currentTarget();
  if (lt && !this._bossBusy) { this.lockSprite.visible = true; this.lockSprite.position.set(lt.x, (lt === this.boss ? lt.y + (this.boss.cfg.lockY ?? 4.4) : lt.y + 2.7) + Math.abs(Math.sin(t * 4)) * 0.15, lt.z); this.lockSprite.material.rotation = t * 1.5; }
  else { this.lockSprite.visible = false; if (this.lockTarget && !this.currentTarget()) this.lockTarget = null; }
  this.currentInteract = this.getInteractionInfo();
  if (this.worldHooks.tick) { try { this.worldHooks.tick(dt, t); } catch (e) { console.error(e); } }
  // Adaptive music: the beat picks up in any fight, not only in boss arenas.
  let inFight = !!(this.boss && this.boss.active);
  if (!inFight) for (const e of this.enemies) { if (e.state === 'chase' || e.state === 'windup' || e.state === 'recover') { inFight = true; break; } }
  this.audio.setIntensity(inFight ? 1 : 0);
  this.ui.updateHud(this.hudView());
};

export const combatMethods = CB;
