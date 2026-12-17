// Realm Tournament — Pip's animation rig, extra attack styles and enemy attack choreography.
// Mixed into Game.prototype. Everything here is procedural: it poses the existing model nodes
// (body, torso, head, arms, legs, hat, staff) with squash & stretch, anticipation and follow-through.
import * as THREE from 'three';
import { createPip } from './models.js';
import { starSprite, updateOrbitStars } from './art.js';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const clampN = (v, a, b) => (v < a ? a : v > b ? b : v);
const mixN = (a, b, k) => a + (b - a) * k;
const outCubic = (t) => 1 - Math.pow(1 - t, 3);
const inOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const outQuad = (t) => 1 - (1 - t) * (1 - t);
const inOutQuad = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const smooth = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };
const saveNode = (o) => (o ? { px: o.position.x, py: o.position.y, pz: o.position.z, rx: o.rotation.x, ry: o.rotation.y, rz: o.rotation.z, sx: o.scale.x, sy: o.scale.y, sz: o.scale.z } : null);

export const moveMethods = {
  // ============================================================ rigs (base pose snapshots)
  playerRig(a) {
    if (a._rig) return a._rig;
    const r = a.refs || {};
    const rig = {
      body: saveNode(r.body), torso: saveNode(r.torso), head: saveNode(r.head), armL: saveNode(r.armL), armR: saveNode(r.armR),
      legL: saveNode(r.legL), legR: saveNode(r.legR), hat: saveNode(r.hatGroup), staff: saveNode(r.staff), beard: saveNode(r.beard)
    };
    rig.body = rig.body || { px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, sz: 1 };
    a._rig = rig;
    return rig;
  },
  enemyRig(e) {
    if (e._rig) return e._rig;
    const r = e.refs || {};
    const rig = {
      body: saveNode(r.body), head: saveNode(r.head), wingL: saveNode(r.wingL), wingR: saveNode(r.wingR), flame: saveNode(r.flame),
      spoonArm: saveNode(r.spoonArm), bowArm: saveNode(r.bowArm), tail: saveNode(r.tail), mouth: saveNode(r.mouth),
      legF: saveNode(r.legF), legF2: saveNode(r.legF2), legB: saveNode(r.legB), legB2: saveNode(r.legB2),
      legL: saveNode(r.legL), legR: saveNode(r.legR)
    };
    rig.body = rig.body || { px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, sz: 1 };
    e._rig = rig;
    return rig;
  },

  // ============================================================ afterimage ghosts
  ensureGhosts(a) {
    if (a._ghostRoot) return;
    const root = new THREE.Group(); a._ghostRoot = root; a._ghosts = []; a._ghostIdx = 0;
    for (let i = 0; i < 4; i++) {
      let g;
      try { g = createPip({ ghost: true, ghostColor: '#8fd3ff' }); } catch (err) { g = new THREE.Group(); }
      g.visible = false;
      g.traverse((o) => {
        if (o.isMesh) {
          o.geometry.userData.bmShared = true; // shared with the template: never dispose on scene change
          o.material = o.material.clone();
          o.material.transparent = true; o.material.opacity = 0; o.material.depthWrite = false;
        }
      });
      root.add(g); a._ghosts.push({ g, life: 0, max: 0.32 });
    }
    if (this.root) this.root.add(root);
  },
  spawnGhost(x, y, z, yaw) {
    const a = this.actor; if (!a) return;
    this.ensureGhosts(a);
    const gh = a._ghosts[a._ghostIdx++ % a._ghosts.length];
    gh.g.position.set(x, y, z); gh.g.rotation.y = yaw; gh.g.visible = true; gh.life = gh.max = 0.32;
    gh.g.traverse((o) => { if (o.isMesh) o.material.opacity = 0.36; });
  },

  // ============================================================ attack pose triggers
  firePose(a, style) {
    a.shotStyle = style; a.recoilDur = style === 'lance' ? 0.34 : 0.24; a.recoilT = a.recoilDur;
  },
  spellPose(a, id) {
    const dur = { starburst: 0.55, moonstep: 0.42, bramble: 0.52, echo: 0.46, lullaby: 0.8, remember: 0.72 }[id] || 0.5;
    a.castStyle = id; a.castDur = dur; a.castT = dur;
  },

  // ============================================================ staff sweep (melee combo)
  meleeAttack() {
    const a = this.actor; if (!a || this.mode !== 'play' || this._entering || a.down) return false;
    if (this.ui.isModalOpen() || this.ui.dialogueOpen || this.ui.radialOpen) return false;
    if (a.dodgeT > 0) return false;
    if ((a.meleeT || 0) > 0.13) { a.meleeQueued = true; return true; }
    if ((a.meleeCd || 0) > 0) return false;
    a.meleeStep = (a.comboT || 0) > 0 ? ((a.meleeStep || 0) + 1) % 3 : 0;
    this.startMeleeSwing(a);
    return true;
  },
  startMeleeSwing(a) {
    const step = a.meleeStep || 0;
    a.meleeDur = step === 2 ? 0.54 : 0.36; a.meleeT = a.meleeDur; a.meleeHit = false; a.meleeQueued = false;
    a.comboT = 0.9; a.meleeCd = 0.06; a.combatT = 0; a.recoilT = 0; a.castT = 0;
    // Face the nearest fightable foe so the sweep lands where the player is looking. Winded foes are left alone.
    let best = null, bd = 3.6;
    for (const e of this.enemies) {
      if (!this.enemyActive(e) || e.state === 'calmmable' || e.illusion) continue;
      const d = Math.hypot(e.x - a.x, e.z - a.z); if (d < bd) { bd = d; best = e; }
    }
    if (best) a.yaw = Math.atan2(best.x - a.x, best.z - a.z);
    this.audio.sfx('sweep');
  },
  updateMelee(a, dt) {
    if (a.comboT > 0) { a.comboT -= dt; if (a.comboT <= 0) { a.comboT = 0; a.meleeStep = 0; } }
    if (a.meleeCd > 0) a.meleeCd -= dt;
    if (a.meleeT > 0) {
      a.meleeT -= dt;
      const p = 1 - a.meleeT / a.meleeDur;
      if (!a.meleeHit && p >= 0.38) { a.meleeHit = true; this.meleeSweepHit(a, a.meleeStep || 0); }
      if (a.meleeT <= 0) {
        a.meleeT = 0;
        if (a.meleeQueued) { a.meleeQueued = false; a.meleeCd = 0; a.meleeStep = ((a.meleeStep || 0) + 1) % 3; this.startMeleeSwing(a); }
      }
    }
  },
  meleeSweepHit(a, step) {
    const spin = step === 2;
    const range = spin ? 3.3 : 2.9, arc = spin ? Math.PI : 1.35;
    const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw);
    const dmg = (spin ? 26 : 17) * (a.shotMul || 1), poise = spin ? 2 : 1;
    const inArc = (dx, dz, d) => spin || d < 0.25 || (dx * fx + dz * fz) / d >= Math.cos(arc);
    let hits = 0;
    for (const e of this.enemies) {
      if (!this.enemyActive(e) || e.state === 'calmmable') continue; // never finish off a winded foe by accident
      const dx = e.x - a.x, dz = e.z - a.z, d = Math.hypot(dx, dz);
      if (d > range + (e.cfg.radius || 1) * 0.35 || Math.abs((e.y || 0) - a.y) > 2.4) continue;
      if (!inArc(dx, dz, d)) continue;
      this.damageEnemy(e, dmg, { poise, color: spin ? '#ffe08a' : '#cfe0ff' });
      const nx = e.x + (dx / (d || 1)) * 0.5, nz = e.z + (dz / (d || 1)) * 0.5;
      if (this.canStand(nx, nz, e.y + 0.4)) { e.x = nx; e.z = nz; }
      hits++;
    }
    if (this.boss && this.boss.active) {
      const b = this.boss, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1, rr = (b.cfg.hitRadius || 2.6) + 0.75;
      if (d <= rr + (spin ? 0.8 : 0.4) && Math.abs((b.y || 0) - a.y) < 2.6 && inArc(dx, dz, d)) {
        this.damageBoss(dmg * 0.9, 'sweep'); hits++;
        this.fxBurst(b.x, b.y + (b.cfg.hitY ?? 1.4), b.z, '#ffe08a', 6, 0.4);
      }
    }
    // The sweep also bats away hostile orbs in reach.
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i], dx = o.x - a.x, dz = o.z - a.z, d = Math.hypot(dx, dz);
      if (d > range + 0.7 || Math.abs(o.y - (a.y + 1.0)) > 1.9) continue;
      if (!inArc(dx, dz, d)) continue;
      this.fxBurst(o.x, o.y, o.z, o.color || '#ffe08a', 6, 0.4); this.fxRing(o.x, o.y, o.z, '#cfe0ff', 0.2, 1.0, 0.25, 0.7);
      this.root.remove(o.mesh); this.orbs.splice(i, 1); hits++;
    }
    this.fxRing(a.x, a.y + 0.85, a.z, spin ? '#ffe08a' : '#cfe0ff', 0.5, range * 0.95, spin ? 0.34 : 0.24, 0.72);
    if (hits > 0) {
      this.audio.sfx('sweephit');
      this.hitStop(spin ? 0.085 : 0.045);
      if (this.state.settings.screenShake) this.shake = Math.max(this.shake, spin ? 0.42 : 0.24);
      this.fxBurst(a.x + fx * 1.5, a.y + 1.1, a.z + fz * 1.5, '#ffe08a', spin ? 10 : 6, 0.45);
    }
  },

  // Small fading star used for shot trails.
  fxSpark(x, y, z, color = '#ffd166', size = 0.32, life = 0.28, vx = 0, vy = 0.2, vz = 0) {
    const sp = this.acquireSpark(color, size, 1); sp.position.set(x, y, z); this.root.add(sp);
    this.fx.push({ type: 'spark', mesh: sp, age: 0, life, vx, vy, vz });
  },

  // ============================================================ Pip's pose (called from updatePlayer)
  updatePlayerPose(a, dt, t, focus) {
    const r = a.refs; if (!r || !r.body) return;
    const rig = this.playerRig(a), B = rig.body;
    a.stretchT = Math.max(0, (a.stretchT || 0) - dt);
    a.landT = Math.max(0, (a.landT || 0) - dt);
    a.recoilT = Math.max(0, (a.recoilT || 0) - dt);
    // afterimage ghosts fade
    if (a._ghosts) {
      for (const gh of a._ghosts) {
        if (gh.life > 0) {
          gh.life -= dt; const k = Math.max(0, gh.life / gh.max);
          gh.g.visible = k > 0.01;
          gh.g.traverse((o) => { if (o.isMesh) o.material.opacity = k * 0.34; });
        }
      }
    }
    const k = a.moveAmt || 0, ph = a.walkPhase || 0;
    const sw = Math.sin(ph) * 0.62 * k;
    // ---------- baseline pose: walk cycle, bob and idle breathing
    let legL = sw, legR = -sw, legLz = 0, legRz = 0;
    let armLx = -sw * 0.7, armLz = 0, armRx = Math.sin(ph + Math.PI) * 0.16 * k, armRz = 0;
    let bodyY = Math.abs(Math.sin(ph)) * 0.055 * k + Math.sin(t * 2.1) * 0.014;
    let bodyRx = 0.06 * k, bodyRy = 0, bodyRz = Math.sin(ph) * 0.04 * k;
    let torsoRx = 0, torsoRy = Math.sin(ph) * 0.1 * k, torsoRz = 0;
    let headRx = -0.03 * k, headRy = 0, headRz = -Math.sin(ph) * 0.03 * k + Math.sin(t * 0.8) * 0.02 * (1 - k);
    let staffRx = 0, staffRy = 0, staffRz = Math.sin(t * 1.5) * 0.02 + Math.sin(ph + 0.6) * 0.05 * k;
    let staffPx = 0, staffPy = Math.abs(Math.sin(ph)) * 0.03 * k, staffPz = 0;
    let hatRx = 0, hatRz = 0, beardRx = 0, beardRz = 0, spin = 0;
    const breathe = Math.sin(t * 2.1) * 0.012;
    armLz += -0.03 - breathe * 0.4; armRz += breathe * 0.3;
    // ---------- squash & stretch on jump and landing
    let sy = 1, sxz = 1;
    if (a.stretchT > 0) { const q = clamp01(1 - a.stretchT / 0.24); const s = Math.sin(q * Math.PI); sy += 0.18 * s; sxz -= 0.09 * s; }
    if (a.landT > 0) {
      const q = clamp01(1 - a.landT / 0.24), s = Math.sin(q * Math.PI) * (a.landPow || 1);
      sy -= 0.22 * s; sxz += 0.12 * s; bodyY -= 0.1 * s; torsoRx += 0.16 * s; armLz += -0.25 * s; armRz += 0.2 * s;
    }
    // ---------- airborne pose
    a.airAmt = (a.airAmt || 0) + ((a.grounded ? 0 : 1) - (a.airAmt || 0)) * Math.min(1, dt * 12);
    const airK = a.airAmt, rise = clampN(a.vy / 7.3, -1, 1);
    if (airK > 0.01) {
      legL = mixN(legL, -0.5 - rise * 0.12, airK); legR = mixN(legR, 0.4 + rise * 0.15, airK);
      legLz = mixN(legLz, -0.1, airK); legRz = mixN(legRz, 0.1, airK);
      armLx = mixN(armLx, -0.4 - rise * 0.25, airK); armLz = mixN(armLz, -0.4, airK);
      armRx = mixN(armRx, -0.3 - rise * 0.15, airK);
      bodyRx = mixN(bodyRx, 0.05, airK);
    }
    // ---------- hat and beard secondary motion (springs lag behind the body)
    const yawRate = this.angleDiff(a._prevYaw == null ? a.yaw : a._prevYaw, a.yaw) / Math.max(dt, 0.0001); a._prevYaw = a.yaw;
    const hatTx = clampN(a.vy * 0.02, -0.22, 0.26) - bodyRx * 0.5;
    a.hatXv = (a.hatXv || 0) + ((hatTx - (a.hatX || 0)) * 70 - a.hatXv * 7.5) * dt; a.hatX = (a.hatX || 0) + a.hatXv * dt;
    const hatTz = -clampN(yawRate * 0.04, -0.3, 0.3);
    a.hatZv = (a.hatZv || 0) + ((hatTz - (a.hatZ || 0)) * 55 - a.hatZv * 6.5) * dt; a.hatZ = (a.hatZ || 0) + a.hatZv * dt;
    hatRx += clampN(a.hatX, -0.5, 0.5); hatRz += clampN(a.hatZ, -0.5, 0.5) + Math.sin(t * 1.3) * 0.015;
    beardRx += clampN(-a.vy * 0.022, -0.3, 0.25) * (0.3 + airK * 0.7) + Math.sin(t * 2.0) * 0.025;
    beardRz += clampN(-a.hatZ, -0.4, 0.4) * 0.5;
    // ---------- head looks toward the lock target
    if (focus) {
      const ang = clampN(this.angleDiff(a.yaw, Math.atan2(focus.x - a.x, focus.z - a.z)), -0.7, 0.7);
      headRy += ang * 0.85; headRx -= 0.05;
    }
    // ---------- charged staff shot pose (anticipation, shaking at full charge)
    const ch = this.fireHeld ? clamp01(this.chargeT / 1.1) : 0;
    if (this.fireHeld && a.dodgeT <= 0) {
      const enh = 0.55 + ch * 0.45;
      armRx = mixN(armRx, -0.6 - ch * 0.55, enh); armRz = mixN(armRz, 0.16, enh);
      armLx = mixN(armLx, -0.3, enh); armLz = mixN(armLz, -0.15, enh);
      torsoRy += -0.18 - ch * 0.22; bodyRx -= 0.05 + ch * 0.05;
      staffRz += 0.16 + ch * 0.42; staffRx += -0.12 * ch; staffPy += 0.04 * ch;
      sy -= 0.03 + ch * 0.03; sxz += 0.015 + ch * 0.015; bodyY -= 0.03 * ch;
      headRx -= 0.08; hatRx -= 0.06 + ch * 0.1;
      if (ch > 0.85) { hatRz += Math.sin(t * 46) * 0.02; armRx += Math.sin(t * 42) * 0.025; }
    }
    // ---------- spell cast gestures (one style per spell)
    if (a.castT > 0.001 && a.castStyle) {
      const dur = a.castDur || 0.5, q = clamp01(1 - a.castT / dur), env = Math.sin(q * Math.PI), id = a.castStyle;
      if (id === 'starburst') {
        armRx += -2.0 * env; armLx += -1.0 * env; armLz += -0.4 * env; staffRx += -1.15 * env; staffRz += 0.2 * env;
        bodyRx += 0.14 * env; torsoRy += -0.25 * env; sy += 0.07 * env; bodyY += 0.08 * env; hatRx += -0.12 * env;
      } else if (id === 'moonstep') {
        torsoRy += Math.PI * 2 * inOutCubic(q); armRx += -0.5 * env; armLx += -0.45 * env; staffRx += -0.6 * env;
        sy -= 0.12 * env; sxz += 0.06 * env; bodyY -= 0.06 * env; hatRz += 0.2 * env;
      } else if (id === 'bramble') {
        const w = Math.sin(q * Math.PI * 2);
        bodyRx += 0.28 * env; bodyY -= 0.08 * env; sy -= 0.08 * env; sxz += 0.05 * env;
        armRx += -0.5 * env + 0.35 * w; staffRz += 1.0 * w; staffRx += -0.5 * env; torsoRy += 0.45 * w * env;
      } else if (id === 'echo') {
        const w = Math.sin(q * Math.PI * 2);
        armLz += -0.9 * env; armRz += 0.5 * env; armRx += -0.7 * env; staffRz += -0.45 * env;
        headRx += -0.12 * env; torsoRy += 0.32 * w;
      } else if (id === 'lullaby') {
        const w = Math.sin(q * Math.PI * 2);
        bodyRz += w * 0.16; armLz += -0.8 * env; armRx += -0.55 * env; staffRz += w * 0.3;
        headRz += w * 0.12; hatRz += Math.sin(q * Math.PI * 2 - 0.6) * 0.12;
      } else if (id === 'remember') {
        armRx += -2.3 * env; armLx += -2.0 * env; armLz += -0.35 * env; staffRx += -0.45 * env; staffPy += 0.12 * env;
        bodyY += 0.08 * env; sy += 0.05 * env; headRx -= 0.2 * env; hatRx -= 0.1 * env;
      } else {
        armRx += -1.05 * env + Math.sin(a.castT * 14) * 0.12 * (1 - q);
      }
    }
    // ---------- staff shot follow-through (different gesture per shot style)
    if (a.recoilT > 0.001 && a.shotStyle) {
      const dur = a.recoilDur || 0.24, q = clamp01(1 - a.recoilT / dur), env = Math.sin(q * Math.PI), st = a.shotStyle;
      if (st === 'flickR') {
        armRx += -1.2 * env; armRz += 0.15 * env; staffRx += -0.5 * env; staffRz += 0.1 * env; torsoRy += -0.25 * env; bodyRx += 0.06 * env;
      } else if (st === 'flickL') {
        armRx += -0.85 * env; armLx += -1.0 * env; armLz += -0.35 * env; staffRx += -0.3 * env; torsoRy += 0.3 * env; bodyRz += -0.05 * env;
      } else if (st === 'fan') {
        armRx += -1.3 * env; armLx += -1.1 * env; armLz += -0.55 * env; staffRx += -0.7 * env; staffRz += 0.25 * env;
        torsoRy += -0.35 * env + 0.6 * env * env; sy += 0.05 * env; bodyY += 0.04 * env;
      } else if (st === 'lance') {
        armRx += -1.55 * env; armLx += -1.0 * env; armLz += -0.4 * env; staffRx += -0.8 * env; staffPy += 0.05 * env;
        torsoRy += -0.4 * env; bodyRx += -0.1 * env; hatRx -= 0.14 * env;
      }
    }
    // ---------- staff sweep combo (three styles: forehand, backhand, spinning finisher)
    if (a.meleeT > 0.001) {
      const dur = a.meleeDur || 0.36, p = clamp01(1 - a.meleeT / dur), step = a.meleeStep || 0;
      const antic = p < 0.2 ? outQuad(p / 0.2) : 1 - outQuad(clamp01((p - 0.2) / 0.3));
      const swing = p < 0.2 ? 0 : p < 0.42 ? outCubic((p - 0.2) / 0.22) : 1 - inOutQuad(clamp01((p - 0.42) / 0.58));
      if (step === 0) {
        torsoRy += -0.6 * antic + 1.3 * swing; armRx += -1.0 * antic + 0.6 * swing; armRz += 0.35 * antic; armLx += -0.4 * swing;
        staffRx += -1.15 * swing; staffRz += 0.55 * antic - 0.75 * swing; bodyRx += 0.08 * swing; bodyRz += -0.08 * antic + 0.08 * swing;
        legL = mixN(legL, 0.35, antic * 0.6); legR = mixN(legR, -0.3, swing * 0.6);
      } else if (step === 1) {
        torsoRy += 0.6 * antic - 1.3 * swing; armRx += -1.0 * antic + 0.6 * swing; armRz += 0.35 * antic; armLx += -0.5 * antic - 0.5 * swing; armLz += -0.3 * antic;
        staffRx += -1.15 * swing; staffRz += -0.55 * antic + 0.75 * swing; bodyRx += 0.08 * swing; bodyRz += 0.08 * antic - 0.08 * swing;
        legL = mixN(legL, -0.3, swing * 0.6); legR = mixN(legR, 0.35, antic * 0.6);
      } else {
        const sp = inOutCubic(clamp01((p - 0.08) / 0.62));
        const ext = Math.sin(clamp01((p - 0.06) / 0.8) * Math.PI);
        spin = sp * Math.PI * 2;
        armRx += -0.95 * ext; armLx += -0.7 * ext; armLz += -0.45 * ext; armRz += 0.2 * ext;
        staffRx += -1.3 * ext; staffRz += 0.15 * ext;
        sy += 0.08 * ext; sxz -= 0.03 * ext; bodyY += 0.12 * ext;
        legL = mixN(legL, -0.35, ext); legR = mixN(legR, 0.3, ext);
        if (p > 0.72) { const l = Math.sin(clamp01((p - 0.72) / 0.28) * Math.PI); sy -= 0.12 * l; sxz += 0.07 * l; bodyY -= 0.07 * l; }
        if ((p > 0.34 && !a._spG1) || (p > 0.56 && !a._spG2)) { if (p > 0.56) a._spG2 = true; else a._spG1 = true; this.spawnGhost(a.x, a.y, a.z, a.yaw + spin); }
        if (p < 0.05) { a._spG1 = false; a._spG2 = false; }
      }
    }
    // ---------- dodge roll: tuck, roll and leave afterimages
    if (a.dodgeT > 0) {
      const p = clamp01(1 - a.dodgeT / 0.36), s = Math.sin(p * Math.PI);
      const gs = Math.floor(p * 5);
      if (a._ghostStep !== gs) { a._ghostStep = gs; if (p > 0.02 && p < 0.96) this.spawnGhost(a.x, a.y, a.z, a.yaw); }
      bodyRx = -p * Math.PI * 2; bodyRz = 0; bodyRy = 0; torsoRy = 0; torsoRx = 0;
      bodyY = s * 0.22; sy = 1 - 0.08 * s; sxz = 1 + 0.04 * s;
      legL = -0.7; legR = 0.7; armLx = -0.9; armRx = -0.9; armLz = -0.3;
      staffRx = 0.55 * s; staffPy = 0.04 * s;
      hatRx = -0.18 * s; headRx = 0.25 * s; beardRx = 0.2 * s;
      spin = 0;
    }
    // ---------- apply to the model
    r.body.position.set(B.px, B.py + bodyY, B.pz);
    r.body.rotation.set(B.rx + bodyRx, B.ry + bodyRy, B.rz + bodyRz);
    r.body.scale.set(B.sx * sxz, B.sy * sy, B.sz * sxz);
    const T = rig.torso; if (r.torso && T) r.torso.rotation.set(T.rx + torsoRx, T.ry + torsoRy, T.rz + torsoRz);
    const H = rig.head; if (r.head && H) r.head.rotation.set(H.rx + headRx, H.ry + headRy, H.rz + headRz);
    if (r.legL && rig.legL) { r.legL.rotation.x = rig.legL.rx + legL; r.legL.rotation.z = rig.legL.rz + legLz; }
    if (r.legR && rig.legR) { r.legR.rotation.x = rig.legR.rx + legR; r.legR.rotation.z = rig.legR.rz + legRz; }
    if (r.armL && rig.armL) { r.armL.rotation.x = rig.armL.rx + armLx; r.armL.rotation.z = rig.armL.rz + armLz; }
    if (r.armR && rig.armR) { r.armR.rotation.x = rig.armR.rx + armRx; r.armR.rotation.z = rig.armR.rz + armRz; }
    if (r.staff && rig.staff) {
      r.staff.position.set(rig.staff.px + staffPx, rig.staff.py + staffPy, rig.staff.pz + staffPz);
      r.staff.rotation.set(rig.staff.rx + staffRx, rig.staff.ry + staffRy, rig.staff.rz + staffRz);
    }
    if (r.hatGroup && rig.hat) r.hatGroup.rotation.set(rig.hat.rx + hatRx, rig.hat.ry, rig.hat.rz + hatRz);
    if (r.beard && rig.beard) r.beard.rotation.set(rig.beard.rx + beardRx, rig.beard.ry, rig.beard.rz + beardRz);
    a.group.rotation.y = a.yaw + spin;
    // ---------- living lights on Pip
    if (r.staffGlow && r.staffGlow.material) {
      r.staffGlow.material.opacity = 0.4 + ch * 0.5 + (a.castT > 0 ? 0.3 : 0) + Math.sin(t * 3) * 0.05;
      r.staffGlow.scale.setScalar(1 + ch * 1.3 + (a.castT > 0 ? 0.5 : 0));
    }
    if (r.tipStar) r.tipStar.scale.setScalar(1 + ch * 0.9 + (a.castT > 0 ? 0.4 : 0));
    if (r.eyeGlowL) {
      const lvl = this.curseLevel(), base = lvl >= 1 ? Math.min(0.95, 0.45 + 0.14 * lvl) : 0, fl = base * (0.85 + 0.15 * Math.sin(t * 5.3));
      r.eyeGlowL.material.opacity = fl; r.eyeGlowR.material.opacity = fl; r.eyeGlowL.visible = lvl >= 1; r.eyeGlowR.visible = lvl >= 1;
    }
    if (a.orbit) updateOrbitStars(a.orbit, t, this.orbitT > 0 || this.fireHeld);
  },

  // ============================================================ enemies: attack styles
  startEnemyWindup(e, a, diff) {
    const c = e.cfg;
    let kind = c.kind || 'lob', count = c.count, color = c.color;
    if (c.alt && Math.random() < (c.alt.chance ?? 0.35)) { kind = c.alt.kind; count = c.alt.count || count; color = c.alt.color || color; }
    e.attackKind = kind; e.attackCount = count; e.attackColor = color;
    e.motion = null; e.leap = null;
    e.state = 'windup'; e.windupDur = c.windup * diff.windupMul * (e.windupMul || 1); e.attackT = e.windupDur; e.ex.visible = true;
    this.audio.sfx('telegraph');
    const wind = e.windupDur, dmg = c.dmg;
    const dx = a.x - e.x, dz = a.z - e.z, dl = Math.hypot(dx, dz) || 1, ux = dx / dl, uz = dz / dl, px = -uz, pz = ux;
    if (kind === 'slam') {
      this.spawnHazard({ x: e.x, z: e.z, r: c.radius, delay: wind, dmg, owner: e.key, color: '#ff5a4d' });
    } else if (kind === 'lob') {
      this.spawnHazard({ x: a.x, z: a.z, r: c.radius, delay: wind, dmg, owner: e.key, color: '#ffb347' });
    } else if (kind === 'burst') {
      const offs = [[0, 0], [1.9, 1.0], [-1.9, -1.0]];
      offs.forEach(([ox, oz], i) => this.spawnHazard({ x: a.x + ox, z: a.z + oz, r: (c.radius || 1.9) * 0.9, delay: wind + i * 0.2, dmg: dmg * (i ? 0.8 : 1), owner: e.key, color: i % 2 ? '#ffb347' : '#ff5a4d' }));
    } else if (kind === 'slash') {
      // three quick rings in a short arc in front of the foe
      const pts = [[0.95, 1.55], [0.55, 2.55], [0.95, 3.4]];
      pts.forEach(([lat, fwd], i) => this.spawnHazard({ x: e.x + ux * fwd + px * lat, z: e.z + uz * fwd + pz * lat, r: 1.45, delay: wind + i * 0.09, dmg: dmg * 0.85, owner: e.key, color: i === 1 ? '#ff5a4d' : '#ffb347' }));
    } else if (kind === 'line') {
      for (let i = 0; i < 5; i++) {
        const k = 1.6 + i * 1.55;
        this.spawnHazard({ x: e.x + ux * k, z: e.z + uz * k, r: 1.5, delay: wind + i * 0.1, dmg: dmg * 0.8, owner: e.key, color: i % 2 ? '#ffb347' : '#ff5a4d' });
      }
    } else if (kind === 'pounce') {
      // Leap through the player and land on the far side; if already on top of the player, leap forward along the current facing.
      const dist = dl < 2.2 ? 2.6 : Math.min(6.8, dl);
      let qx = ux, qz = uz;
      if (dl < 0.8) { qx = Math.sin(e.yaw); qz = Math.cos(e.yaw); }
      for (let i = 0; i < 4; i++) {
        const k = 1.3 + i * 1.6; if (k > dist + 0.9) break;
        this.spawnHazard({ x: e.x + qx * k, z: e.z + qz * k, r: 1.55, delay: wind + i * 0.13, dmg: dmg * 0.85, owner: e.key, color: i % 2 ? '#ffb347' : '#ff5a4d' });
      }
      e.motion = { t: 0, dur: 0.34, delay: wind * 0.92, fx: e.x, fz: e.z, tx: e.x + qx * dist, tz: e.z + qz * dist, arc: 1.35, hop: 0 };
    }
    // 'volley' fires visible orbs at the end of the windup (see updateEnemies).
  },
  enemyVolley(e, a) {
    const n = e.attackCount || 3, color = e.attackColor || '#ffd166';
    const ox = e.x, oy = e.y + 1.2, oz = e.z, base = Math.atan2(a.x - ox, a.z - oz);
    for (let i = 0; i < n; i++) {
      const ang = base + (i - (n - 1) / 2) * 0.26;
      const tx = ox + Math.sin(ang) * 14, tz = oz + Math.cos(ang) * 14;
      this.spawnOrb({ x: ox + Math.sin(ang) * 0.7, y: oy, z: oz + Math.cos(ang) * 0.7, tx, ty: a.y + 1.0, tz, speed: 6.6, r: 0.3, dmg: e.cfg.dmg * 0.72, life: 3.4, color });
    }
    this.audio.sfx('note1');
    this.fxBurst(ox, oy, oz, color, 5, 0.35);
  },

  // ============================================================ enemies: procedural pose
  enemyAnimate(e, dt, t, startX, startZ) {
    const r = e.refs; if (!r || !r.body) return;
    const rig = this.enemyRig(e);
    const moved = Math.hypot(e.x - startX, e.z - startZ) / Math.max(dt, 0.0005);
    const wantMove = (e.state === 'chase' || e.state === 'return') && moved > 0.3 ? 1 : 0;
    e.moveAmt = (e.moveAmt || 0) + (wantMove - (e.moveAmt || 0)) * Math.min(1, dt * 8);
    const mk = e.moveAmt || 0;
    let bodyY = Math.abs(Math.sin(t * 11 + e.phase)) * 0.08 * mk + Math.sin(t * 2.4 + e.phase) * 0.045;
    let bodyRx = 0.1 * mk, bodyRy = 0, bodyRz = Math.sin(t * 11 + e.phase) * 0.06 * mk;
    let headRx = Math.sin(t * 2.4 + e.phase + 0.6) * 0.03, headRz = 0;
    let sy = 1, sxz = 1, wingK = 0, spoonRx = 0, spoonRz = 0, bowRx = 0, hopY = 0, mouthK = 1;
    const state = e.state, kind = e.attackKind || e.cfg.kind || 'lob';
    if (state === 'windup') {
      const k = smooth(1 - Math.max(0, e.attackT) / Math.max(0.2, e.windupDur));
      if (kind === 'slam') {
        const c = smooth(Math.min(1, k * 1.25)); bodyY += 0.42 * c; sy += 0.15 * c; sxz -= 0.06 * c; bodyRx -= 0.24 * c;
      } else if (kind === 'slash') {
        const c = smooth(Math.min(1, k * 1.2)); bodyRy -= 0.6 * c; bodyRx -= 0.1 * c; bodyRz -= 0.1 * c; spoonRx = -1.05 * c; spoonRz = 0.5 * c;
      } else if (kind === 'pounce') {
        const c = smooth(k); sy -= 0.22 * c; sxz += 0.12 * c; bodyY -= 0.14 * c; bodyRx += 0.28 * c;
      } else if (kind === 'line') {
        const c = smooth(k); bodyRx -= 0.2 * c + Math.sin(t * 30) * 0.03 * c; bodyY += 0.14 * c; headRx -= 0.25 * c; mouthK = 1 + 0.35 * c;
      } else { // lob, burst, volley
        const c = smooth(k); bodyY += 0.26 * c; bodyRx -= 0.3 * c; sy += 0.07 * c; wingK = 0.35 * c; bowRx = -0.7 * c; mouthK = 1 + 0.3 * c;
        if (r.flame && rig.flame) r.flame.scale.set(rig.flame.sx * (1 + 0.4 * c), rig.flame.sy * (1 + 0.4 * c), rig.flame.sz * (1 + 0.4 * c));
      }
      bodyRz += Math.sin(t * 36 + e.phase) * 0.03 * k;
    } else if (state === 'recover') {
      const k = clamp01(1 - e.stateT / Math.max(0.25, 0.62));
      const f = Math.sin(Math.min(1, k * 1.7) * Math.PI) * (1 - k * 0.35);
      bodyRx += 0.3 * f; bodyY -= 0.05 * f;
      if (kind === 'slash') spoonRx = 0.75 * f;
      if (kind === 'volley' || kind === 'lob' || kind === 'burst') { bowRx = 0.4 * f; mouthK = 1 + 0.2 * f; }
      if (kind === 'slam') { const land = Math.sin(clamp01(k * 4) * Math.PI) * (1 - k); sy -= 0.12 * land; sxz += 0.07 * land; }
    } else if (state === 'calmmable') {
      bodyRz += Math.sin(t * 8 + e.phase) * 0.2; bodyRy += Math.sin(t * 3 + e.phase) * 0.35; headRx -= 0.15; hopY = Math.abs(Math.sin(t * 5)) * 0.35; wingK = 0.25 + Math.sin(t * 5) * 0.2;
    } else if (state === 'trapped') {
      bodyRz += Math.sin(t * 34 + e.phase) * 0.06; bodyRx -= 0.08;
    }
    if (e.hitFlashT > 0) { const h = clamp01(e.hitFlashT / 0.18); bodyRx -= 0.28 * h; bodyRz += Math.sin(t * 60 + e.phase) * 0.14 * h; sy -= 0.07 * h; sxz += 0.05 * h; }
    if (e.motion) { bodyRx = 0.3; bodyY += 0.16; sy = 1.05; sxz = 0.96; hopY = 0; }
    if (e.landT > 0) { const l = Math.sin(clamp01(1 - e.landT / 0.24) * Math.PI); sy -= 0.16 * l; sxz += 0.1 * l; bodyY -= 0.1 * l; }
    if (e.leap) { bodyRx = 0.3; bodyY += 0.18; sy = 1.08; sxz = 0.94; hopY = 0; }
    const B = rig.body;
    r.body.position.set(B.px, B.py + bodyY, B.pz);
    r.body.rotation.set(B.rx + bodyRx, B.ry + bodyRy, B.rz + bodyRz);
    r.body.scale.set(B.sx * sxz, B.sy * sy, B.sz * sxz);
    if (r.head && rig.head) { r.head.rotation.x = rig.head.rx + headRx; r.head.rotation.z = rig.head.rz + headRz; }
    const fl = Math.sin(t * (9 + 5 * mk) + e.phase) * (0.24 + 0.22 * mk) + 0.16 + wingK;
    if (r.wingL && r.wingR && rig.wingL && rig.wingR) { r.wingL.rotation.z = rig.wingL.rz + fl; r.wingR.rotation.z = rig.wingR.rz - fl; }
    if (r.wingL && rig.wingL) r.wingL.rotation.x = rig.wingL.rx + wingK * 0.5;
    if (r.wingR && rig.wingR) r.wingR.rotation.x = rig.wingR.rx - wingK * 0.5;
    if (r.flame && rig.flame && state !== 'windup') {
      const fs = 1 + Math.sin(t * 10 + e.phase) * 0.08;
      r.flame.scale.set(rig.flame.sx * fs, rig.flame.sy * (0.95 + 0.1 * Math.sin(t * 13 + e.phase)), rig.flame.sz * fs);
    }
    if (r.spoonArm && rig.spoonArm) { r.spoonArm.rotation.x = rig.spoonArm.rx + spoonRx; r.spoonArm.rotation.z = rig.spoonArm.rz + spoonRz; }
    if (r.bowArm && rig.bowArm) r.bowArm.rotation.x = rig.bowArm.rx + bowRx;
    if (r.tail && rig.tail) r.tail.rotation.z = rig.tail.rz + Math.sin(t * (3 + 6 * mk) + e.phase) * 0.3;
    if (r.legF && rig.legF) {
      const s = Math.sin(t * 14 + e.phase) * 0.5 * mk;
      r.legF.rotation.x = rig.legF.rx + s;
      if (r.legB && rig.legB) r.legB.rotation.x = rig.legB.rx - s;
      if (r.legF2 && rig.legF2) r.legF2.rotation.x = rig.legF2.rx - s;
      if (r.legB2 && rig.legB2) r.legB2.rotation.x = rig.legB2.rx + s;
    }
    if (r.legL && r.legR && rig.legL && rig.legR) {
      const s = Math.sin(t * 12 + e.phase) * 0.45 * mk;
      r.legL.rotation.x = rig.legL.rx + s; r.legR.rotation.x = rig.legR.rx - s;
    }
    if (r.mouth && rig.mouth) r.mouth.scale.set(rig.mouth.sx * mouthK, rig.mouth.sy * mouthK, rig.mouth.sz * mouthK);
    e.group.position.y = e.y + (e.leap && e.leap.hop ? e.leap.hop : 0) + hopY;
    e.group.rotation.y = e.yaw;
  }
};
