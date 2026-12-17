// Realm Tournament — DOM interface: HUD, dialogue, journal, shop, title, touch controls.
import { SPELLS, SPELL_ORDER, HATS, DRAWINGS, CHARACTERS, SHOP_ITEMS, DIFFICULTIES, QUESTS, CHAPTERS } from './content.js';
import { paintWrenDrawing } from './art.js';
import { KEY_ACTIONS, keyLabel } from './controls.js';

const icon = (name, cls = '') => `<svg class="ico ${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SPEAKER_COLORS = {
  'Pip': '#ffd166', 'Nib': '#ff9b63', 'Sir Vael': '#d5def2', 'Mother Brindle': '#ffe066', 'The Fiddler': '#b8ff38',
  'The Root Queen': '#ff8fa3', 'The Moon': '#a6ff7a', 'Wren': '#ffd166', 'Mottle': '#d9b8ff', 'Barmy': '#ffe1b0',
  'Tibby': '#efe3ca', 'Radish': '#ffb7d1', 'Madame Moss': '#c7a1ff', 'Narrator': '#efe3c8'
};
const SPEAKER_SIGILS = {
  'Pip': '✦', 'Nib': '☽', 'Sir Vael': '⚔', 'Mother Brindle': '✹', 'The Fiddler': '♪', 'The Root Queen': '✿',
  'The Moon': '☾', 'Wren': '✧', 'Mottle': '❋', 'Barmy': '◕', 'Tibby': '♩', 'Radish': '❀', 'Madame Moss': '◈', 'Narrator': '❧'
};

function normalizeScript(script) {
  let lines = script.lines || script || [];
  if (lines.length && Array.isArray(lines[0])) lines = lines.map(([who, text]) => ({ who, text }));
  return { lines, choices: script.choices || null };
}

export class UI {
  constructor(game) {
    this.game = game;
    this.stage = document.getElementById('stage');
    this.hud = document.getElementById('hud');
    this.ui = document.getElementById('ui');
    this.dmgFlash = document.getElementById('damage-flash');
    this.revealTint = document.getElementById('reveal-tint');
    this.fadeEl = document.getElementById('fade'); this.fadeEl.classList.remove('hidden');
    this.cardEl = document.getElementById('chapter-card');
    this.hudCache = {};
    this.modal = null; // { type, tab, data }
    this.dialogueState = null;
    this.radialOpen = false;
    this.radialSel = 0;
    this.capturingKey = null;
    this.navEl = null;
    this.titleEl = null;
    this.cinemaOn = false;
    this.showHint = false;
    this.touchMove = { x: 0, y: 0 };
    this.buildHud();
    this.buildCinema();
    this.bindEvents();
    this.popLayer = document.createElement('div'); this.popLayer.id = 'pop-layer'; this.stage.appendChild(this.popLayer);
  }

  // ======================================================= HUD skeleton
  buildHud() {
    this.hud.innerHTML = `
      <div class="hud-top">
        <div class="vitals">
          <div class="vital-row">
            <span class="candle-vital" data-hpcandle aria-hidden="true"><span class="candle-flame"></span><span class="candle-wick"></span><span class="candle-body"><span class="candle-wax" data-hp></span></span></span>
            <div class="vital-meter"><div class="vital-label"><span>Health</span><span class="vital-num" data-hpnum></span></div><div class="vital-bar"><div class="vital-fill hp-fill" data-hpshadow></div></div></div>
          </div>
          <div class="vital-row">
            <span class="bottle-vital" data-mpbottle aria-hidden="true"><span class="bottle-cork"></span><span class="bottle-neck"></span><span class="bottle-body"><span class="bottle-liquid" data-mp></span></span></span>
            <div class="vital-meter"><div class="vital-label"><span>Magic</span><span class="vital-num" data-mpnum></span></div><div class="vital-bar"><div class="vital-fill mp-fill" data-mpshadow></div></div></div>
          </div>
        </div>
        <div class="counters">
          <div class="counter star" title="Fallen stars">${icon('star')}<span data-stars>0</span><span class="wish-dot hidden" data-wishdot></span></div>
          <div class="counter token" title="Moon tokens">${icon('token')}<span data-tokens>0</span></div>
          <div class="counter drawing" title="Wren's torn drawings">${icon('drawing')}<span data-drawings>0/5</span></div>
          <span class="journal-hint"><kbd>P</kbd>Journal</span>
          <button class="map-hint-btn" data-action="open-map" title="Storybook map and hint">Map · Hint</button>
        </div>
      </div>
      <div class="objective"><div class="obj-chapter" data-objchap></div><p class="obj-text" data-objtext></p><div class="obj-sub" data-objsub></div></div>
      <div class="boss-wrap off" data-bosswrap>
        <div class="boss-name" data-bossname></div>
        <div class="boss-bar"><div class="boss-fill" data-bossfill></div></div>
        <div class="boss-mercy" data-bossmercy></div>
      </div>
      <div class="reveal-compass" data-reveal></div>
      <div class="toasts" data-toasts></div>
      <div class="hud-bottom">
        <div class="spell-slots"><div class="slot" data-slot="0"></div><div class="slot" data-slot="1"></div></div>
        <div class="potions">
          <div class="potion red" data-potion="red" title="Red potion">${icon('potion')}<span class="pkey">Z</span><span class="pcount">0</span></div>
          <div class="potion blue" data-potion="blue" title="Blue potion">${icon('potion')}<span class="pkey">X</span><span class="pcount">0</span></div>
          <div class="potion green" data-potion="green" title="Green potion">${icon('potion')}<span class="pkey">C</span><span class="pcount">0</span></div>
        </div>
      </div>
      <div class="prompt" data-prompt><kbd>E</kbd><span data-prompttext></span></div>
      <div class="touch-ui">
        <div class="stick-base" data-stick><div class="stick-knob" data-stick-knob></div></div>
        <div class="touch-potions">
          <button class="tbtn" data-touch="potionR" aria-label="Red potion">${icon('potion')}<span class="pcount" data-touchcount="red">0</span></button>
          <button class="tbtn" data-touch="potionB" aria-label="Blue potion">${icon('potion')}<span class="pcount" data-touchcount="blue">0</span></button>
          <button class="tbtn" data-touch="potionG" aria-label="Green potion">${icon('potion')}<span class="pcount" data-touchcount="green">0</span></button>
        </div>
        <div class="touch-cluster">
          <button class="tbtn" data-touch="spell1" aria-label="Cast spell one"><span data-touchspell="0">${icon('sunburst')}</span><span>S1</span></button>
          <button class="tbtn" data-touch="interact" aria-label="Interact"><span>${icon('star')}</span><span>Use</span></button>
          <button class="tbtn" data-touch="spell2" aria-label="Cast spell two"><span data-touchspell="1">${icon('moonstep')}</span><span>S2</span></button>
          <button class="tbtn" data-touch="radial" aria-label="Spell wheel"><span>${icon('gear')}</span><span>Wheel</span></button>
          <button class="tbtn fire" data-touch="fire" aria-label="Fire staff, hold to charge"><span>${icon('sunburst')}</span><span>Fire</span></button>
          <button class="tbtn" data-touch="melee" aria-label="Staff sweep"><span>${icon('sunburst')}</span><span>Sweep</span></button>
          <button class="tbtn" data-touch="dodge" aria-label="Dodge roll"><span>${icon('moonstep')}</span><span>Roll</span></button>
          <button class="tbtn" data-touch="menu" aria-label="Journal"><span>${icon('scroll')}</span><span>Journal</span></button>
          <button class="tbtn" data-touch="jump" aria-label="Jump"><span>▲</span><span>Jump</span></button>
          <button class="tbtn" data-touch="lock" aria-label="Lock on"><span>◎</span><span>Lock</span></button>
        </div>
      </div>`;
    this.el = {
      hp: this.hud.querySelector('[data-hp]'), hpnum: this.hud.querySelector('[data-hpnum]'), mp: this.hud.querySelector('[data-mp]'), mpnum: this.hud.querySelector('[data-mpnum]'),
      hpCandle: this.hud.querySelector('[data-hpcandle]'), mpBottle: this.hud.querySelector('[data-mpbottle]'), hpShadow: this.hud.querySelector('[data-hpshadow]'), mpShadow: this.hud.querySelector('[data-mpshadow]'),
      stars: this.hud.querySelector('[data-stars]'), wishDot: this.hud.querySelector('[data-wishdot]'), tokens: this.hud.querySelector('[data-tokens]'), drawings: this.hud.querySelector('[data-drawings]'),
      objChap: this.hud.querySelector('[data-objchap]'), objText: this.hud.querySelector('[data-objtext]'), objSub: this.hud.querySelector('[data-objsub]'),
      bossWrap: this.hud.querySelector('[data-bosswrap]'), bossName: this.hud.querySelector('[data-bossname]'), bossFill: this.hud.querySelector('[data-bossfill]'), bossMercy: this.hud.querySelector('[data-bossmercy]'),
      reveal: this.hud.querySelector('[data-reveal]'), toasts: this.hud.querySelector('[data-toasts]'), prompt: this.hud.querySelector('[data-prompt]'), promptText: this.hud.querySelector('[data-prompttext]'),
      slots: [this.hud.querySelector('[data-slot="0"]'), this.hud.querySelector('[data-slot="1"]')],
      potions: {
        red: this.hud.querySelector('[data-potion="red"]'), blue: this.hud.querySelector('[data-potion="blue"]'), green: this.hud.querySelector('[data-potion="green"]')
      },
      touchSpells: [this.hud.querySelector('[data-touchspell="0"]'), this.hud.querySelector('[data-touchspell="1"]')],
      touchCounts: { red: this.hud.querySelector('[data-touchcount="red"]'), blue: this.hud.querySelector('[data-touchcount="blue"]'), green: this.hud.querySelector('[data-touchcount="green"]') },
      stick: this.hud.querySelector('[data-stick]'), stickKnob: this.hud.querySelector('[data-stick-knob]'), touchUi: this.hud.querySelector('.touch-ui')
    };
  }

  buildCinema() {
    this.cinemaEl = document.createElement('div');
    this.cinemaEl.id = 'cinema';
    this.cinemaEl.innerHTML = `<div class="bar top"></div><div class="bar bottom"></div><button class="btn small ghost skip-btn" data-action="skip-cutscene">Skip scene ${icon('play')}</button>`;
    this.ui.appendChild(this.cinemaEl);
  }

  bindEvents() {
    // Central delegated click for all data-action buttons (except dialogue & touch).
    this.ui.addEventListener('click', (e) => {
      const el = e.target.closest('[data-action]');
      if (!el || el.disabled) return;
      // a click on the spell wheel's ring background (not on one of its buttons) must not close the wheel
      if (el.dataset.action === 'close-radial' && e.target.closest('.radial-ring')) return;
      e.preventDefault(); e.stopPropagation();
      // A mouse click inside a sheet also moves the keyboard/gamepad selection to that control.
      if (el.closest('.modal')) this.focusEl(el);
      this.game.onUiAction(el.dataset.action, el.dataset, el);
    });
    this.hud.addEventListener('click', (e) => {
      const el = e.target.closest('[data-action]');
      if (!el || el.disabled) return;
      e.preventDefault(); e.stopPropagation();
      this.game.onUiAction(el.dataset.action, el.dataset, el);
    });
    this.ui.addEventListener('contextmenu', e => { if (e.target.closest('.radial')) e.preventDefault(); });
    this.ui.addEventListener('input', (e) => {
      const el = e.target.closest('[data-input]');
      if (!el) return;
      this.game.onUiInput(el.dataset.input, parseFloat(el.value));
    });
    this.bindTouch();
  }

  // ======================================================= touch controls
  bindTouch() {
    const uiEl = this.el.touchUi; const stick = this.el.stick; const knob = this.el.stickKnob;
    const held = new Map();
    uiEl.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('[data-touch]');
      if (btn) {
        e.preventDefault(); e.stopPropagation();
        const action = btn.dataset.touch;
        btn.classList.add('down'); try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        held.set(e.pointerId, { btn, action });
        this.game.onTouchButton(action, true);
        return;
      }
      if (e.target.closest('[data-stick]')) {
        e.preventDefault(); e.stopPropagation();
        const rect = stick.getBoundingClientRect();
        const st = { id: e.pointerId, cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2, max: rect.width * 0.34 };
        this.stickState = st; try { stick.setPointerCapture(e.pointerId); } catch (_) {}
        this.updateStick(e.clientX, e.clientY);
      }
    }, { passive: false });
    uiEl.addEventListener('pointermove', (e) => {
      if (this.stickState && e.pointerId === this.stickState.id) { e.preventDefault(); this.updateStick(e.clientX, e.clientY); }
    }, { passive: false });
    const end = (e) => {
      if (held.has(e.pointerId)) {
        const { btn, action } = held.get(e.pointerId); held.delete(e.pointerId); btn.classList.remove('down');
        this.game.onTouchButton(action, false);
      }
      if (this.stickState && e.pointerId === this.stickState.id) {
        this.stickState = null; knob.style.transform = 'translate(-50%, -50%)'; this.touchMove = { x: 0, y: 0 }; this.game.setTouchMove(0, 0);
      }
    };
    uiEl.addEventListener('pointerup', end); uiEl.addEventListener('pointercancel', end);
  }
  updateStick(cx, cy) {
    const s = this.stickState; if (!s) return;
    let dx = cx - s.cx, dy = cy - s.cy; const len = Math.hypot(dx, dy); const max = s.max;
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    this.el.stickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    const nx = dx / max, ny = dy / max; const dead = 0.16;
    this.touchMove = { x: Math.abs(nx) < dead ? 0 : nx, y: Math.abs(ny) < dead ? 0 : ny };
    this.game.setTouchMove(this.touchMove.x, this.touchMove.y);
  }

  // ======================================================= HUD updates
  showHud(on) { this.hud.classList.toggle('hidden', !on); }
  setTouchMode(on) { this.stage.classList.toggle('touch-active', !!on); }

  updateHud(v) {
    const c = this.hudCache, e = this.el;
    if (c.hp !== v.hp || c.maxHp !== v.maxHp) {
      const pct = Math.max(0, Math.min(100, v.hp / v.maxHp * 100));
      e.hp.style.height = `${pct}%`; if (e.hpShadow) e.hpShadow.style.width = `${pct}%`;
      e.hpnum.textContent = `${Math.ceil(v.hp)}/${Math.round(v.maxHp)}`; if (e.hpCandle) e.hpCandle.classList.toggle('low', pct <= 28); c.hp = v.hp; c.maxHp = v.maxHp;
    }
    if (c.mp !== v.mp || c.mpmax !== v.maxMp) {
      const pct = Math.max(0, Math.min(100, v.mp / v.maxMp * 100));
      e.mp.style.height = `${pct}%`; if (e.mpShadow) e.mpShadow.style.width = `${pct}%`;
      e.mpnum.textContent = `${Math.ceil(v.mp)}/${Math.round(v.maxMp)}`; if (e.mpBottle) e.mpBottle.classList.toggle('empty', pct <= 10); c.mp = v.mp; c.mpmax = v.maxMp;
    }
    if (c.stars !== v.stars) { e.stars.textContent = v.stars; c.stars = v.stars; this.bump(e.stars.parentElement); }
    if (c.wish !== v.availableWishes) { e.wishDot.classList.toggle('hidden', !(v.availableWishes > 0)); c.wish = v.availableWishes; }
    if (c.tokens !== v.tokens) { e.tokens.textContent = v.tokens; c.tokens = v.tokens; this.bump(e.tokens.parentElement); }
    const dkey = `${v.drawings}/5`; if (c.drawings !== dkey) { e.drawings.textContent = dkey; c.drawings = dkey; }
    const okey = `${v.objective.chapter}|${v.objective.text}|${v.objective.sub || ''}`;
    if (c.obj !== okey) { e.objChap.textContent = v.objective.chapter; e.objText.textContent = v.objective.text; e.objSub.textContent = v.objective.sub || ''; c.obj = okey; }
    // prompt
    const pkey = v.prompt ? `${v.prompt.tone || ''}|${v.prompt.key || 'E'}|${v.prompt.text}` : '';
    if (c.prompt !== pkey) {
      c.prompt = pkey;
      if (v.prompt) { e.prompt.classList.add('on'); e.prompt.classList.toggle('tone-warn', v.prompt.tone === 'warn'); e.prompt.querySelector('kbd').textContent = v.prompt.key || 'E'; e.promptText.textContent = v.prompt.text; }
      else e.prompt.classList.remove('on');
    }
    // slots
    const sk = v.slots.map(s => s ? s.id : '-').join(',') + '|' + v.activeSlot;
    if (c.slots !== sk) {
      c.slots = sk;
      v.slots.forEach((s, i) => {
        const el = e.slots[i]; el.classList.toggle('active', v.activeSlot === i);
        if (!s) { el.classList.add('empty'); el.style.setProperty('--slot', '#9a91bf'); el.innerHTML = `<span class="slot-ico" style="opacity:.35">·</span><span class="slot-key">${i + 1}</span><span class="slot-name">Empty</span>`; return; }
        const sp = SPELLS[s.id]; el.classList.remove('empty'); el.style.setProperty('--slot', sp.color);
        el.innerHTML = `<span class="slot-ico">${icon(sp.icon)}</span><span class="slot-key">${i + 1}</span><span class="slot-name">${esc(sp.name)}</span>`;
      });
      if (e.touchSpells) {
        v.slots.forEach((s, i) => {
          const sp = s ? SPELLS[s.id] : null;
          e.touchSpells[i].innerHTML = sp ? icon(sp.icon) : '·';
          const btn = e.touchSpells[i].closest('.tbtn'); if (btn) btn.style.setProperty(`--slot${i + 1}`, sp ? sp.color : '#8f86b8');
        });
      }
    }
    // potions
    for (const col of ['red', 'blue', 'green']) {
      const n = v.potions[col];
      if (c['pot_' + col] !== n) {
        c['pot_' + col] = n;
        e.potions[col].querySelector('.pcount').textContent = n; e.potions[col].classList.toggle('zero', n <= 0);
        if (e.touchCounts[col]) { e.touchCounts[col].textContent = n; e.touchCounts[col].closest('.tbtn').style.opacity = n > 0 ? 1 : 0.45; }
      }
    }
    // boss
    const b = v.boss; const bkey = b ? `${b.name}|${Math.round(b.hp)}|${b.maxHp}|${b.mercyText}|${b.mercyPips ? b.mercyPips.join('') : ''}|${b.phase || 1}|${b.tune ? b.tune.join('') : ''}|${b.tuneStep ?? ''}` : '';
    if (c.boss !== bkey) {
      c.boss = bkey;
      if (!b) { e.bossWrap.classList.add('off'); }
      else {
        e.bossWrap.classList.remove('off');
        e.bossName.innerHTML = `<span>${esc(b.name)}</span>${b.epithet ? `<small>${esc(b.epithet)}</small>` : ''}`;
        e.bossFill.style.width = `${Math.max(0, Math.min(100, b.hp / b.maxHp * 100))}%`;
        let mercy = '';
        if (b.mercyLabel) {
          mercy += `<span>${esc(b.mercyLabel)}</span>`;
          if (b.mercyPips) mercy += `<span class="mercy-pips">${b.mercyPips.map(p => `<span class="mercy-pip ${p ? 'on' : ''}"></span>`).join('')}</span>`;
          if (b.tune) mercy += `<span class="tune-chips">${b.tune.map((c, i) => `<span class="tune-chip ${i === b.tuneStep ? 'next' : ''}" style="background:${c};color:${c}"></span>`).join('')}</span>`;
        }
        e.bossMercy.innerHTML = mercy; e.bossMercy.style.display = b.mercyLabel ? '' : 'none';
      }
    }
    const rk = v.revealText || ''; if (c.reveal !== rk) { c.reveal = rk; e.reveal.textContent = rk; e.reveal.classList.toggle('on', !!rk); }
    this.revealTint.classList.toggle('on', !!v.revealTint);
  }

  toast(text, kind = '', ms = 3200) {
    const el = document.createElement('div'); el.className = `toast ${kind}`; el.textContent = text;
    this.el.toasts.appendChild(el);
    while (this.el.toasts.children.length > 4) this.el.toasts.firstChild.remove();
    setTimeout(() => { if (el.parentNode) el.remove(); }, ms);
  }
  clearToasts() { this.el.toasts.innerHTML = ''; }
  bump(el) { if (!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  // Floating number or word at a world position (damage, Winded!, and so on).
  popText(x, y, z, text, cls = '') {
    const g = this.game; if (!g || !g.camera || !g._tmpPop || !this.popLayer) return;
    const v = g._tmpPop.set(x, y, z).project(g.camera);
    if (v.z > 1 || v.z < -1) return;
    const w = this.stage.clientWidth, h = this.stage.clientHeight;
    const el = document.createElement('div'); el.className = 'pop ' + cls; el.textContent = text;
    el.style.left = `${Math.round((v.x * 0.5 + 0.5) * w)}px`; el.style.top = `${Math.round((-v.y * 0.5 + 0.5) * h)}px`;
    this.popLayer.appendChild(el);
    while (this.popLayer.children.length > 8) this.popLayer.firstChild.remove();
    setTimeout(() => { if (el.parentNode) el.remove(); }, 780);
  }

  // ======================================================= keyboard / gamepad UI focus
  uiFocusables(root) {
    if (!root) return [];
    const all = Array.from(root.querySelectorAll('button:not(:disabled), [data-action]:not([disabled]), input[type="range"]:not(:disabled)'));
    const seen = new Set(), out = [];
    for (const el of all) {
      if (seen.has(el)) continue; seen.add(el);
      if (el.tagName === 'INPUT' && el.type !== 'range') continue;
      if (el.closest('.hidden') || el.getClientRects().length === 0) continue;
      out.push(el);
    }
    const isTitle = root.id === 'title-screen';
    out.sort((a, b) => {
      if (isTitle) return (a.closest('.title-menu') ? 0 : 1) - (b.closest('.title-menu') ? 0 : 1);
      return (a.classList.contains('sheet-close') ? 1 : 0) - (b.classList.contains('sheet-close') ? 1 : 0);
    });
    return out;
  }
  clearUiFocus() {
    const el = this.navEl; this.navEl = null;
    if (el) { el.classList.remove('nav-sel'); try { if (document.activeElement === el) el.blur(); } catch (e) {} }
  }
  navSig(el) {
    if (!el) return '';
    const d = el.dataset || {};
    return [d.action, d.key, d.tab, d.value, d.slot, d.id, d.upgrade, d.hat, d.spell, d.realm, d.index, d.input, el.tagName].join('|');
  }
  focusEl(el) {
    if (!el) return null;
    this.clearUiFocus(); this.navEl = el; el.classList.add('nav-sel');
    try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) {} }
    if (el.scrollIntoView) { try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {} }
    return el;
  }
  moveUiFocus(root, dir = 1) {
    const list = this.uiFocusables(root); if (!list.length) return null;
    let idx = this.navEl ? list.indexOf(this.navEl) : -1;
    if (idx < 0) idx = dir >= 0 ? 0 : list.length - 1;
    else idx = (idx + (dir >= 0 ? 1 : -1) + list.length) % list.length;
    return this.focusEl(list[idx]);
  }
  activateUiFocus(root) {
    const el = this.navEl; if (!el || !root || !root.contains(el) || !el.isConnected || el.disabled) return false;
    if (el.tagName === 'INPUT') return false;
    el.click(); return true;
  }
  adjustFocusedRange(dir, root) {
    const el = this.navEl; if (!el || !root || !root.contains(el) || el.tagName !== 'INPUT' || el.type !== 'range') return false;
    const min = parseFloat(el.min || '0'), max = parseFloat(el.max || '1'), step = parseFloat(el.step || '0.05');
    const v = Math.max(min, Math.min(max, Number((parseFloat(el.value) + dir * step).toFixed(4))));
    el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); return true;
  }

  flashDamage() { if (this.game.state.settings.reduceFlash) return; this.dmgFlash.classList.add('on'); setTimeout(() => this.dmgFlash.classList.remove('on'), 130); }

  // ======================================================= title
  showTitle(hasSave, saveSummary = '') {
    this.hideTitle();
    const muted = this.game.audio.muted;
    this.titleEl = document.createElement('div'); this.titleEl.id = 'title-screen';
    this.titleEl.innerHTML = `
      <div class="title-corner">
        <button class="btn icon-btn ghost" data-action="title-sound" title="Sound on/off" aria-label="Sound on/off">${icon('volume')}</button>
        <button class="btn icon-btn ghost" data-action="title-options" title="Settings" aria-label="Settings">${icon('gear')}</button>
      </div>
      <div class="title-head">
        <p class="title-kicker">An unlabelled cartridge · 1998</p>
        <h1 class="title-logo"><span class="l1">Realm</span><span class="l2">Tournament</span></h1>
        <p class="title-sub">Every night the Moon holds a tournament. One old wizard keeps winning. One name keeps slipping away.</p>
        <div class="title-orn">✦ &nbsp; ✧ &nbsp; ✦</div>
        <p class="title-press" aria-hidden="true">PRESS START</p>
      </div>
      <div class="title-menu">
        <button class="btn primary" data-action="new-game">${icon('play')} Begin Dream</button>
        ${hasSave ? `<button class="btn" data-action="continue-game">Continue ${icon('arrow')}</button><div class="title-footer" style="margin-top:-2px">${esc(saveSummary)}</div>` : ''}
        <div class="title-menu-row">
          <button class="btn ghost small" data-action="title-help">How to Play</button>
          <button class="btn ghost small" data-action="title-options">Settings</button>
        </div>
        <div class="title-footer">Keyboard · Gamepad · Touch &nbsp;✦&nbsp; A 16-bit dark fairytale</div>
      </div>`;
    this.ui.appendChild(this.titleEl);
    // Keyboard and gamepad players start with a control already selected: Continue when a save exists.
    const contBtn = hasSave ? this.titleEl.querySelector('[data-action="continue-game"]') : null;
    if (contBtn) this.focusEl(contBtn); else this.moveUiFocus(this.titleEl, 1);
    void muted;
  }
  hideTitle() { this.clearUiFocus(); if (this.titleEl) { this.titleEl.remove(); this.titleEl = null; } }

  // ======================================================= dialogue
  get dialogueOpen() { return !!this.dialogueState; }

  dialogue(script) {
    const { lines, choices } = normalizeScript(script || {});
    return new Promise((resolve) => {
      if (this.dialogueState) this.finishDialogue(undefined);
      const wrap = document.createElement('div'); wrap.id = 'dialogue';
      wrap.innerHTML = `<div class="dlg-box" role="dialog" aria-live="polite"><div class="dlg-head"><span class="dlg-speaker"></span><span class="dlg-orn"></span></div><div class="dlg-text"></div><div class="dlg-choices"></div><div class="dlg-cont">Continue ${icon('play')}</div></div>`;
      this.ui.appendChild(wrap);
      const state = { lines, choices, idx: -1, resolve, typing: false, timer: null, full: '', shown: 0, typingDone: false, choicesShown: false, wrap, box: wrap.querySelector('.dlg-box'), textEl: wrap.querySelector('.dlg-text'), spkEl: wrap.querySelector('.dlg-speaker'), choicesEl: wrap.querySelector('.dlg-choices'), contEl: wrap.querySelector('.dlg-cont') };
      this.dialogueState = state;
      this.game.audio.duck(true);
      this.el.toasts.classList.add('hidden');
      state.box.addEventListener('click', (e) => {
        if (e.target.closest('.choice-btn')) return;
        e.stopPropagation();
        if (this.dialogueState && this.dialogueState.choicesShown) return;
        this.advanceDialogue();
      });
      state.choicesEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.choice-btn'); if (!btn || btn.disabled || !this.dialogueState) return;
        e.stopPropagation(); this.chooseDialogue(parseInt(btn.dataset.idx, 10));
      });
      if (lines.length === 0) { if (choices && choices.length) this.showChoices(); else this.finishDialogue(undefined); return; }
      this.nextLine();
    });
  }

  nextLine() {
    const s = this.dialogueState; if (!s) return;
    s.idx++;
    if (s.idx >= s.lines.length) { if (s.choices && s.choices.length) this.showChoices(); else this.finishDialogue(undefined); return; }
    const line = s.lines[s.idx]; const who = line.who || 'Narrator'; const text = line.text || '';
    const color = SPEAKER_COLORS[who] || '#ffd166';
    s.who = who; s.text = text; s.box.style.setProperty('--spk', color);
    const isNarr = who === 'Narrator' || who === '';
    s.spkEl.className = 'dlg-speaker' + (isNarr ? ' narrator' : '');
    s.spkEl.textContent = isNarr ? '' : `${SPEAKER_SIGILS[who] || '✦'}  ${who}`;
    s.textEl.className = 'dlg-text' + (isNarr ? ' narrator' : '');
    s.choicesEl.innerHTML = ''; s.contEl.style.visibility = 'hidden'; s.box.classList.remove('choice-mode');
    // typewriter
    s.full = text; s.shown = 0; s.typing = true; s.typingDone = false;
    s.textEl.textContent = '';
    clearInterval(s.timer);
    const speed = 17;
    s.timer = setInterval(() => {
      if (!this.dialogueState || this.dialogueState !== s) { clearInterval(s.timer); return; }
      s.shown += 1;
      s.textEl.textContent = s.full.slice(0, s.shown);
      if (s.shown % 4 === 0) this.game.audio.sfx('dialogue');
      if (s.shown >= s.full.length) this.completeTyping();
    }, speed);
  }
  completeTyping() {
    const s = this.dialogueState; if (!s) return;
    clearInterval(s.timer); s.typing = false; s.typingDone = true; s.shown = s.full.length; s.textEl.textContent = s.full;
    if (s.idx >= s.lines.length - 1 && s.choices && s.choices.length) { this.showChoices(); }
    else s.contEl.style.visibility = 'visible';
  }
  advanceDialogue() {
    const s = this.dialogueState; if (!s) return;
    if (s.typing) { this.completeTyping(); return; }
    if (s.choicesShown) { this.chooseDialogueIndex(s.choiceIdx ?? 0); return; }
    this.nextLine();
  }
  showChoices() {
    const s = this.dialogueState; if (!s || s.choicesShown) return;
    s.choicesShown = true; s.contEl.style.visibility = 'hidden'; s.box.classList.add('choice-mode');
    const firstEnabled = s.choices.findIndex(c => !c.disabled); s.choiceIdx = firstEnabled >= 0 ? firstEnabled : 0;
    this.game.audio.sfx('blip');
    s.choicesEl.innerHTML = s.choices.map((c, i) => `<button class="choice-btn" data-idx="${i}" ${c.disabled ? 'disabled' : ''}><span class="choice-text">${c.icon ? icon(c.icon) : ''}${esc(c.text)}</span>${c.hint ? `<span class="choice-hint">${esc(c.hint)}</span>` : ''}</button>`).join('')
      + `<div class="choice-nav">↑ ↓ choose · Enter confirm${s.choices.length > 1 ? ` · 1–${s.choices.length}` : ''}</div>`;
    s.textEl.textContent = s.text;
    this.highlightChoice();
  }
  highlightChoice() {
    const s = this.dialogueState; if (!s || !s.choicesShown || !s.choicesEl) return;
    s.choicesEl.querySelectorAll('.choice-btn').forEach((b, i) => {
      const on = i === s.choiceIdx; b.classList.toggle('sel', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }
  moveChoice(dir) {
    const s = this.dialogueState; if (!s || !s.choicesShown || !s.choices || !s.choices.length) return;
    const enabled = s.choices.map((c, i) => c.disabled ? -1 : i).filter(i => i >= 0); if (!enabled.length) return;
    const pos = Math.max(0, enabled.indexOf(s.choiceIdx));
    s.choiceIdx = enabled[(pos + (dir >= 0 ? 1 : -1) + enabled.length) % enabled.length];
    this.highlightChoice(); this.game.audio.sfx('ui');
    const b = s.choicesEl.querySelectorAll('.choice-btn')[s.choiceIdx]; if (b && b.scrollIntoView) { try { b.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
  }
  chooseDialogueIndex(index) {
    const s = this.dialogueState; if (!s || !s.choices || !s.choicesShown) return;
    const c = s.choices[index]; if (!c || c.disabled) { this.game.audio.sfx('deny'); return; }
    s.choiceIdx = index; this.highlightChoice(); this.chooseDialogue(index);
  }
  chooseDialogue(index) {
    const s = this.dialogueState; if (!s || !s.choices) return;
    const c = s.choices[index]; if (!c || c.disabled) return;
    this.finishDialogue(c.value !== undefined ? c.value : index);
  }
  finishDialogue(value) {
    const s = this.dialogueState; if (!s) return;
    clearInterval(s.timer); this.dialogueState = null;
    s.wrap.remove(); this.el.toasts.classList.remove('hidden');
    this.game.audio.duck(false);
    s.resolve(value);
  }

  // ======================================================= cinematic bars
  cinematic(on) {
    this.cinemaOn = !!on; this.cinemaEl.classList.toggle('on', !!on); this.stage.classList.toggle('cinematic', !!on);
  }

  // ======================================================= spell banner
  spellBanner(spellId) {
    const sp = SPELLS[spellId]; if (!sp) return;
    const old = this.ui.querySelector('.spell-banner'); if (old) old.remove();
    const el = document.createElement('div'); el.className = 'spell-banner'; el.style.setProperty('--sc', sp.color);
    el.innerHTML = `<div class="spell-banner-inner"><div class="sb-kicker">A SPELL IS LEARNED</div><div class="sb-ico">${icon(sp.icon)}</div><h2 class="sb-name">${esc(sp.name)}</h2><p class="sb-desc">${esc(sp.desc)}</p><div class="sb-hint">${sp.combat} in a duel · ${sp.explore} in the world</div></div>`;
    this.ui.appendChild(el); setTimeout(() => { if (el.parentNode) el.remove(); }, 4200);
  }

  // ======================================================= chapter card & fade
  showChapterCard(kicker, title, sub) {
    return new Promise((resolve) => {
      const el = this.cardEl; el.classList.remove('hidden', 'out');
      el.innerHTML = `<div class="cc-kicker">${esc(kicker)}</div><h1 class="cc-title">${esc(title)}</h1><div class="cc-rule"></div><p class="cc-sub">${esc(sub)}</p>`;
      this.hud.classList.add('hidden');
      setTimeout(() => { el.classList.add('out'); setTimeout(() => { el.classList.add('hidden'); el.classList.remove('out'); resolve(); }, 540); }, 1550);
    });
  }
  fade(on) { this.fadeEl.classList.toggle('on', !!on); }
  async fadeOutIn(ms = 240) { this.fade(true); await new Promise(r => setTimeout(r, ms)); this.fade(false); }

  // ======================================================= radial spell wheel
  openRadial() { this.radialOpen = true; const g = this.game; const owned = g.ownedSpells(); const i = owned.indexOf(g.state.slots[g.state.activeSlot]); this.radialSel = i >= 0 ? i : 0; this.renderRadial(); }
  closeRadial() { this.radialOpen = false; const el = this.ui.querySelector('.radial'); if (el) el.remove(); }
  radialMove(dir) {
    const owned = this.game.ownedSpells(); if (!owned.length) return;
    this.radialSel = (this.radialSel + dir + owned.length) % owned.length;
    this.game.audio.sfx('ui'); this.renderRadial();
  }
  radialConfirm() {
    const owned = this.game.ownedSpells(); const id = owned[this.radialSel];
    if (id) this.game.assignSpell(id);
  }
  renderRadial() {
    const g = this.game; const old = this.ui.querySelector('.radial'); if (old) old.remove();
    const el = document.createElement('div'); el.className = 'radial'; el.dataset.action = 'close-radial';
    const owned = g.ownedSpells(); const slots = g.state.slots; const activeSlot = g.state.activeSlot;
    const selId = owned[this.radialSel] || null;
    const wedges = SPELL_ORDER.map((id, i) => {
      const sp = SPELLS[id]; const has = owned.includes(id); const ang = -Math.PI / 2 + (i / SPELL_ORDER.length) * Math.PI * 2;
      const left = 50 + Math.cos(ang) * 34, top = 50 + Math.sin(ang) * 34;
      const inSlot = slots.indexOf(id);
      return `<button class="radial-spell ${has ? (id === selId ? 'sel' : '') : 'locked'}" style="left:${left}%;top:${top}%;--sc:${sp.color}" ${has ? `data-action="radial-assign" data-spell="${id}"` : 'disabled'} title="${esc(has ? sp.hint : 'Not yet learned')}">
        <span class="ico">${has ? icon(sp.icon) : icon('lock')}</span>
        <span class="rs-name">${esc(has ? sp.name : '???')}</span>
        <span class="rs-cost">${has ? `${sp.cost} MP` : 'lost'}</span>
        ${inSlot >= 0 ? `<span class="rs-slot">${inSlot + 1}</span>` : ''}
      </button>`;
    }).join('');
    el.innerHTML = `<div class="radial-ring" data-radial-ring>${wedges}
      <button class="radial-center" data-action="radial-slot" title="Switch which slot you are filling"><small>EDITING</small><strong>SLOT ${activeSlot + 1}</strong><span>${esc(slots[activeSlot] ? SPELLS[slots[activeSlot]].name : 'empty')}</span></button>
      <div class="radial-hint">Choose a spell for Slot ${activeSlot + 1} · Centre or 1/2 switches slots · Arrows + Enter · [R] close</div></div>`;
    this.ui.appendChild(el);
  }

  // ======================================================= modals
  isModalOpen() { return !!this.modal; }
  openModal(type, data = {}) { if (this.game) { this.game._slotDeleteArm = null; clearTimeout(this.game._slotDeleteTimer); } this.clearUiFocus(); this.modal = { type, tab: data.tab || null, data }; this.capturingKey = null; this.renderModal(); }
  closeModal() {
    const m = this.modal; this.modal = null; this.capturingKey = null; this.clearUiFocus();
    if (this.game) { this.game._slotDeleteArm = null; clearTimeout(this.game._slotDeleteTimer); }
    const el = this.ui.querySelector('.modal'); if (el) el.remove();
    // Returning to the title screen gives focus back to its menu (Continue when a save exists).
    if (this.titleEl && this.game && this.game.mode === 'title') {
      const cont = this.titleEl.querySelector('[data-action="continue-game"]');
      if (cont) this.focusEl(cont); else this.moveUiFocus(this.titleEl, 1);
    }
    return m;
  }
  switchTab(tab) { if (!this.modal) return; this.modal.tab = tab; this.renderModal(); }

  renderModal() {
    const m = this.modal; if (!m) return;
    const prevSig = this.navEl ? this.navSig(this.navEl) : null;
    this.clearUiFocus();
    const prevBody = this.ui.querySelector('.sheet-body'); const prevScroll = prevBody ? prevBody.scrollTop : 0;
    const old = this.ui.querySelector('.modal'); if (old) old.remove();
    const el = document.createElement('div'); el.className = 'modal';
    let sheetHtml = '';
    if (m.type === 'pause') sheetHtml = this.pauseSheet(m.tab || 'wishes');
    else if (m.type === 'options') sheetHtml = this.optionsSheet(false);
    else if (m.type === 'help') sheetHtml = this.helpSheet();
    else if (m.type === 'shop') sheetHtml = this.shopSheet();
    else if (m.type === 'gate') sheetHtml = this.gateSheet(m.data);
    else if (m.type === 'drawing') sheetHtml = this.drawingSheet(m.data);
    else if (m.type === 'ending') sheetHtml = this.endingSheet(m.data);
    el.innerHTML = sheetHtml;
    this.ui.appendChild(el);
    // paint drawing thumbnails
    el.querySelectorAll('canvas[data-thumb]').forEach(cv => { const idx = parseInt(cv.dataset.thumb, 10); if (!isNaN(idx)) paintWrenDrawing(cv, idx); });
    el.querySelectorAll('canvas[data-drawing-full]').forEach(cv => { const idx = parseInt(cv.dataset.drawingFull, 10); if (!isNaN(idx)) paintWrenDrawing(cv, idx); });
    // sliders live values
    const body = el.querySelector('.sheet-body'); if (body && prevScroll) body.scrollTop = prevScroll;
    // Keep keyboard and gamepad focus on the same control after a re-render; on open, select the first control.
    const list = this.uiFocusables(el);
    if (list.length) { const same = prevSig ? list.find(x => this.navSig(x) === prevSig) : null; this.focusEl(same || list[0]); }
  }

  pauseSheet(tab) {
    const g = this.game; const s = g.state; const avail = g.availableWishes();
    const tabs = [
      ['wishes', 'Wishes', 'star'], ['hats', 'Hats', 'hat'], ['drawings', 'Drawings', 'drawing'], ['map', 'Map', 'scroll'], ['folks', 'Folks', 'remember'], ['options', 'Options', 'gear']
    ];
    const body = tab === 'wishes' ? this.wishesTab(avail) : tab === 'hats' ? this.hatsTab() : tab === 'drawings' ? this.drawingsTab() : tab === 'map' ? this.mapTab() : tab === 'folks' ? this.folksTab() : this.optionsTab(true);
    return `<div class="sheet journal-sheet">
      <div class="sheet-head"><h2 class="sheet-title">Pip's Journal<small>${s.stars} stars · ${s.tokens} moon tokens · ${s.drawings.length}/5 torn drawings</small></h2><button class="btn ghost sheet-close" data-action="close-modal" aria-label="Close">${icon('close')}</button></div>
      <div class="tabs">${tabs.map(([id, label, ic]) => `<button class="tab-btn ${tab === id ? 'active' : ''}" data-action="modal-tab" data-tab="${id}">${icon(ic)} ${label}${id === 'wishes' && avail > 0 ? `<span class="badge">${avail}</span>` : ''}</button>`).join('')}</div>
      <div class="sheet-body">${body}</div>
    </div>`;
  }

  wishesTab(avail) {
    const s = this.game.state; const g = this.game;
    const cards = [
      { id: 'health', name: 'A Bigger Heart', ico: 'heart', color: '#ff6378', desc: `+14 maximum health. Level ${s.upgrades.health}.`, lvl: s.upgrades.health },
      { id: 'magic', name: 'A Deeper Well', ico: 'mana', color: '#6fb8ff', desc: `+10 maximum magic. Level ${s.upgrades.magic}.`, lvl: s.upgrades.magic },
      { id: 'spell', name: 'A Louder Star', ico: 'sunburst', color: '#ffd166', desc: `+8% spell damage. Level ${s.upgrades.spell}.`, lvl: s.upgrades.spell }
    ];
    return `<div class="star-summary"><div class="big">${icon('star')} ${s.stars} <small>/ 100 fallen stars</small></div><small>${avail > 0 ? `<span class="acid">${avail} Star Wish${avail > 1 ? 'es' : ''} to spend</span>` : `Next Star Wish at ${Math.ceil((s.stars + 1) / 10) * 10 || 10} stars`}</small></div>
      <p class="section-label">Star Wishes</p>
      <p class="tiny muted">Every ten fallen stars earns one Star Wish. Spend it on whichever keeps you alive longest.</p>
      <div class="upgrade-grid">${cards.map(c => `<div class="upgrade-card"><div class="upgrade-ico" style="color:${c.color}">${icon(c.ico)}</div><div class="upgrade-info"><strong>${c.name}</strong><span>${c.desc}</span></div><button class="btn small ${avail > 0 ? 'primary' : ''}" data-action="spend-wish" data-upgrade="${c.id}" ${avail > 0 ? '' : 'disabled'}>Spend Wish</button></div>`).join('')}</div>
      <hr class="rule" />
      <p class="section-label">Potion pouch</p>
      <div class="potion-pouch"><span class="potion red" style="width:40px;height:46px">${icon('potion')}<span class="pcount">${s.potions.red}</span></span><span class="potion blue" style="width:40px;height:46px">${icon('potion')}<span class="pcount">${s.potions.blue}</span></span><span class="potion green" style="width:40px;height:46px">${icon('potion')}<span class="pcount">${s.potions.green}</span></span></div>
      <p class="tiny muted" style="margin-top:10px">Red mends the body, blue mends the magic, green shows you where secrets hide. Potions have a hidden cost. You can finish the whole tournament without one — and the Still Pool in the Crooked House can wash the cost away, if you give up what the potions gave you.</p>
      <p class="tiny muted">Charms bought from Nib: ${g.state.bonusHealth ? `+${g.state.bonusHealth} health ` : ''}${g.state.bonusMagic ? `+${g.state.bonusMagic} magic ` : ''}${!g.state.bonusHealth && !g.state.bonusMagic ? 'none yet.' : ''}</p>
      <div class="credit-note">Difficulty: ${DIFFICULTIES[s.difficulty].name} — change it any time under Options.</div>`;
  }

  hatsTab() {
    const s = this.game.state;
    const worn = HATS.find(h => h.id === s.equippedHat);
    const rows = HATS.map(h => {
      const has = s.hats.includes(h.id); if (!has) return '';
      const eq = s.equippedHat === h.id;
      return `<div class="hat-row ${eq ? 'equipped' : ''}"><div class="hat-swatch" style="color:${h.color}; background:${h.color}22; border-color:${h.accent}">${icon('hat')}</div><div class="hat-meta"><strong>${esc(h.name)}</strong><span>${esc(h.effect)}</span><em>Found: ${esc(h.source)}</em></div><button class="btn small ${eq ? 'ghost' : 'primary'}" data-action="equip-hat" data-hat="${h.id}">${eq ? 'Take Off' : 'Wear'}</button></div>`;
    }).filter(Boolean).join('');
    return `<p class="section-label">Hats · ${s.hats.length} of 15 found</p>
      <p class="tiny muted">${worn ? `Wearing the <span class="gold">${esc(worn.name)}</span>. ${esc(worn.short)} Pip's hat changes colour with every hat he wears.` : 'Pip is wearing his old blue travelling hat. Find hats in strange places; each one has a small effect.'}</p>
      <div class="hat-list">${rows || `<div class="empty-note">No hats yet.<br />The first one is probably under something.</div>`}</div>`;
  }

  drawingsTab() {
    const s = this.game.state;
    return `<p class="section-label">Torn drawings · ${s.drawings.length} of 5 found</p>
      <p class="tiny muted">Five torn pages, one hidden in each of the five realms, all signed by Wren. Find every one to earn the secret ending. Tap a drawing to look closer.</p>
      <div class="drawing-grid">${DRAWINGS.map((d, i) => {
        const has = s.drawings.includes(d.id);
        if (!has) return `<div class="drawing-card missing">Torn page ${i + 1}<br /><span style="font-size:.85em">still lost in ${esc(CHAPTERS[d.realm].title)}</span></div>`;
        return `<div class="drawing-card"><canvas width="240" height="180" data-thumb="${i}"></canvas><div class="dc-title">${esc(d.title)}</div><button class="btn small ghost" data-action="view-drawing" data-index="${i}">Look Closer</button></div>`;
      }).join('')}</div>`;
  }

  folksTab() {
    const s = this.game.state; const met = s.metChars || [];
    const order = ['nib', 'vael', 'brindle', 'fiddler', 'rootqueen', 'moon', 'wren'];
    const cards = order.filter(id => met.includes(id)).map(id => {
      const c = CHARACTERS[id]; const talks = Math.min(3, (s.talks && s.talks[id]) || 0);
      return `<div class="folk-card"><div class="folk-head"><strong>${SPEAKER_SIGILS[c.name] || '✦'} ${esc(c.name)} <span style="font-family:var(--font-fell);font-style:italic;text-transform:none;color:rgba(244,232,205,.55);font-size:.8em">${esc(c.title)}</span></strong><span>Talks ${talks}/3</span></div><p><b>Wants:</b> ${esc(c.want)}</p><p class="secret ${talks >= 3 ? '' : 'locked'}">${talks >= 3 ? `<b>Secret:</b> ${esc(c.secret)}` : `<b>Secret:</b> ??? — talk with them three times.`}</p></div>`;
    }).join('');
    return `<p class="section-label">Folks &amp; Frights</p><p class="tiny muted">Everyone here wants something. Most of them have three small conversations for you, and one secret they only share after the third. People also notice when your eyes start to glow.</p>
      <div class="folks-list">${cards || `<div class="empty-note">You have not met anyone yet.<br />The Moon is waiting, and so is somebody at the stall.</div>`}</div>`;
  }

  mapTab() {
    const g = this.game, s = g.state; let o = {}; try { o = g.hudView().objective || {}; } catch (e) { o = {}; }
    const pts = { interior: [82, 52], hub: [72, 46], realm1: [57, 36], realm2: [38, 42], realm3: [28, 62], realm4: [45, 75], realm5: [64, 70], finale: [80, 21] };
    const rows = [
      ['interior', 'The Crooked House'], ['hub', 'The Crooked House Garden'], ['realm1', 'I · Moonflower Meadows'], ['realm2', 'II · The Witch\'s Kitchen'],
      ['realm3', 'III · The Bone Orchestra'], ['realm4', 'IV · The Biting Garden'], ['realm5', 'V · Pinewood Night Market'], ['finale', 'The Face of the Moon']
    ];
    const done = new Set(s.completedRealms || []);
    const isDone = id => done.has(id) || (id === 'finale' && s.flags.finaleDone) || (id === 'interior' && !!s.flags.hubPrologueSeen);
    const nodes = rows.map(([id, label]) => { const [x, y] = pts[id], here = g.sceneId === id; return `<g class="ink-node ${here ? 'here' : ''} ${isDone(id) ? 'done' : ''}"><circle cx="${x}" cy="${y}" r="${here ? 4.2 : 3.1}" /><circle class="ink-pin" cx="${x}" cy="${y}" r="1.1" /></g>`; }).join('');
    const legend = rows.map(([id, label]) => `<li class="${g.sceneId === id ? 'here' : ''} ${isDone(id) ? 'done' : ''}"><i></i><span>${esc(label)}</span>${g.sceneId === id ? '<em>you are here</em>' : isDone(id) ? '<em>remembered</em>' : ''}</li>`).join('');
    const hint = this.showHint ? `${o.text || 'Look around you.'}${o.sub ? ' ' + o.sub : ''}` : 'The ink is shy. Press the button for a hint about where to go next.';
    return `<div class="map-tab">
      <div class="ink-map" aria-label="Ink storybook map of the realms"><svg viewBox="0 0 100 88" role="img">
        <path class="ink-coast" d="M12 54 C8 36 20 20 40 15 C58 10 80 12 90 24 C97 36 92 58 82 72 C68 86 42 86 26 78 C15 72 13 62 12 54 Z" />
        <path class="ink-path" d="M82 52 C77 48 74 44 72 46 C68 42 62 36 57 36 C50 38 44 42 38 42 C30 48 26 55 28 62 C33 68 38 74 45 75 C52 77 58 73 64 70 C70 60 74 38 80 21" />
        <path class="ink-swirl" d="M14 22 q6 -6 12 0 M70 79 q5 -5 10 0 M86 40 q4 -4 8 0" />
        ${nodes}
      </svg></div>
      <ul class="map-legend">${legend}</ul>
      <div class="map-hint-box"><p>${esc(hint)}</p><button class="btn small primary" data-action="hint">${icon('star')} Hint</button></div>
    </div>`;
  }

  saveSlotsHtml(inGame) {
    const rows = [1, 2, 3].map(n => {
      const info = this.game.slotSummary(n);
      return `<div class="save-slot"><span class="slot-no">Slot ${n}</span><span class="slot-info">${info ? esc(info) : 'Empty'}</span><span class="slot-btns">${inGame ? `<button class="btn small" data-action="slot-save" data-slot="${n}">Save</button>` : ''}${info ? `<button class="btn small ghost" data-action="slot-load" data-slot="${n}">Load</button><button class="btn small ghost" data-action="slot-delete" data-slot="${n}">Delete</button>` : ''}</span></div>`;
    }).join('');
    return `<p class="section-label">Save slots</p><div class="save-slot-list">${rows}</div><div class="credit-note">Three manual slots. The game also keeps its own autosave at every checkpoint.</div>`;
  }

  optionsTab(inPause = true) {
    const s = this.game.state; const st = s.settings; const inGame = this.game.mode !== 'title' && this.game.mode !== 'boot' && !!this.game.actor;
    const gfx = st.graphics || 'auto';
    const gfxDesc = gfx === 'auto' ? `Auto picks the best mode for this PC. Now using ${esc(this.game.qualityName())}.` : gfx === 'high' ? 'Full glow, shadows and extra lights. Needs a strong graphics chip.' : gfx === 'balanced' ? 'Soft 540p storybook look with bloom, rim light and one lantern light. No shadows.' : 'Fastest mode. Low resolution, no shadows, glow or extra lights.';
    return `<div class="option-row"><div class="opt-label">Difficulty<span class="opt-desc">Changed at any time. Affects foe health, damage and patience — never the story.</span></div><div class="seg">${Object.values(DIFFICULTIES).map(d => `<button class="${s.difficulty === d.id ? 'active' : ''}" data-action="set-difficulty" data-value="${d.id}" title="${esc(d.desc)}">${d.name}</button>`).join('')}</div></div>
      <div class="option-row"><div class="opt-label">Display<span class="opt-desc">Full-screen 16:9 widescreen. Press F11 to toggle full screen in the desktop app.</span></div></div>
      <div class="option-row"><div class="opt-label">Graphics quality<span class="opt-desc">${gfxDesc}</span></div><div class="seg">${[['auto', 'Auto'], ['high', 'High'], ['balanced', 'Balanced'], ['low', 'Fast']].map(([v, l]) => `<button class="${(st.graphics || 'auto') === v ? 'active' : ''}" data-action="set-graphics" data-value="${v}">${l}</button>`).join('')}</div></div>
      <div class="option-row"><div class="opt-label">Touch controls<span class="opt-desc">Auto shows them on touch screens.</span></div><div class="seg">${[['auto', 'Auto'], ['on', 'On'], ['off', 'Off']].map(([v, l]) => `<button class="${st.touch === v ? 'active' : ''}" data-action="set-touch" data-value="${v}">${l}</button>`).join('')}</div></div>
      <div class="option-row"><div class="opt-label">Music volume<span class="opt-desc">A small synthesised orchestra.</span></div><input type="range" min="0" max="1" step="0.05" value="${st.music}" data-input="music" aria-label="Music volume" /></div>
      <div class="option-row"><div class="opt-label">Sound volume<span class="opt-desc">Staff shots, lanterns, grumbling cauldrons.</span></div><input type="range" min="0" max="1" step="0.05" value="${st.sfx}" data-input="sfx" aria-label="Sound volume" /></div>
      <div class="option-row"><div class="opt-label">Screen shake<span class="opt-desc">A little wobble when spells land.</span></div><div class="seg"><button class="${st.screenShake ? 'active' : ''}" data-action="set-shake" data-value="on">On</button><button class="${!st.screenShake ? 'active' : ''}" data-action="set-shake" data-value="off">Off</button></div></div>
      <div class="option-row"><div class="opt-label">Hit pause<span class="opt-desc">A tiny freeze when a heavy hit lands. Off keeps combat flowing without stops.</span></div><div class="seg"><button class="${st.hitPause !== false ? 'active' : ''}" data-action="set-hitpause" data-value="on">On</button><button class="${st.hitPause === false ? 'active' : ''}" data-action="set-hitpause" data-value="off">Off</button></div></div>
      <div class="option-row"><div class="opt-label">Reduced flashing<span class="opt-desc">Turns off the red damage flash and calms pulsing effects.</span></div><div class="seg"><button class="${!st.reduceFlash ? 'active' : ''}" data-action="set-flash" data-value="off">Off</button><button class="${st.reduceFlash ? 'active' : ''}" data-action="set-flash" data-value="on">On</button></div></div>
      ${this.saveSlotsHtml(inGame)}
      <hr class="rule" />
      <p class="section-label">Key bindings</p>
      <div class="keymap-grid">${KEY_ACTIONS.map(([k, label]) => `<button class="keybind ${this.capturingKey === k ? 'capturing' : ''}" data-action="rebind-key" data-key="${k}"><span>${label}</span><kbd>${this.capturingKey === k ? 'Press a key…' : esc(keyLabel(st.keys && st.keys[k]))}</kbd></button>`).join('')}</div>
      <div class="keymap-note"><span>Click a binding, then press the new key. Escape cancels. Arrow keys and gamepad always work.</span><button class="btn tiny ghost" data-action="reset-keys">Reset keys</button></div>
      <p class="section-label">Controls</p>
      ${this.controlsTable()}
      ${inPause ? `<div class="shop-actions"><button class="btn" data-action="close-modal">${icon('play')} Resume</button><button class="btn ghost" data-action="save-quit">Save &amp; Return to Title</button></div><div class="credit-note">The game saves by itself at every checkpoint and every important thing you do.</div>` : `<div class="shop-actions"><button class="btn primary" data-action="close-modal">Back</button></div>`}`;
  }
  controlsTable() {
    const k = this.game.state.settings.keys || {};
    const L = (v) => esc(keyLabel(v));
    return `<div class="controls-grid">
      <div><kbd>${L(k.left)} ${L(k.up)} ${L(k.down)} ${L(k.right)} / Arrows</kbd><span>Move</span></div><div><kbd>${L(k.jump)}</kbd><span>Jump</span></div><div><kbd>${L(k.dodge)}</kbd><span>Dodge roll (brief invulnerability)</span></div>
      <div><kbd>Left Click / ${L(k.fire)}</kbd><span>Star Flick — tap for quick shots (every third tap fans out into three bolts); hold to charge a piercing Star Lance</span></div><div><kbd>${L(k.melee)} / Right Click</kbd><span>Staff sweep — a three-hit melee combo; the last swing spins and hits all around you</span></div><div><kbd>${L(k.lock)}</kbd><span>Lock on to a foe</span></div><div><kbd>${L(k.interact)}</kbd><span>Talk, soothe, use, advance text</span></div>
      <div><kbd>${L(k.spell1)} · ${L(k.spell2)}</kbd><span>Cast equipped spells</span></div><div><kbd>R</kbd><span>Spell wheel — swap spells between two slots</span></div><div><kbd>${L(k.potionRed)} · ${L(k.potionBlue)} · ${L(k.potionGreen)}</kbd><span>Drink red, blue, green potion</span></div><div><kbd>P / Esc</kbd><span>Journal, hats, drawings &amp; options</span></div>
      <div><kbd>Gamepad</kbd><span>Left stick move · Right stick camera · A jump · B dodge · X interact</span></div>      <div><kbd>Gamepad</kbd><span>RT fire (hold to charge) · Y spell 1 · RB spell 2 · R3 staff sweep · LB lock-on · LT spell wheel · D-pad potions / slot</span></div>
      <div><kbd>Touch</kbd><span>Left stick moves · drag the world to turn the camera · buttons on the right act</span></div>
      <div><kbd>Mouse</kbd><span>Drag the world to look around. The mouse wheel zooms. Esc opens the journal.</span></div>
    </div>`;
  }

  helpSheet() {
    return `<div class="sheet">
      <div class="sheet-head"><h2 class="sheet-title">How to Play<small>A short field guide for a long night</small></h2><button class="btn ghost sheet-close" data-action="close-modal" aria-label="Close">${icon('close')}</button></div>
      <div class="sheet-body">
        <p class="section-label">The tournament</p>
        <p>Every night the Moon holds a tournament across five dreaming realms. The champion gets one wish. You are <b>Pip Ambercap</b>, a small old wizard who knows you entered to wish for something — and cannot remember what. Two cups wait on your table beside the cold kettle, and one of them is very small. Explore each realm, solve its puzzles, help or ignore its people, face its duel, earn a spell, and return to the Crooked House to learn who the second cup is for.</p>
        <hr class="rule" />
        <p class="section-label">Fighting, or not</p>
        <p>Your staff fires light shots: tap for quick <b>Star Flicks</b> — every third tap fans out into three bolts — or hold to charge a piercing <b>Star Lance</b> that bursts through up to three foes. When a foe gets close, press <kbd>F</kbd> or Right Click for a three-hit <b>staff sweep</b>; the last swing spins and hits all around you, and a sweep bats away hostile orbs. Roll through attacks at the last moment to break a foe's poise. When the gold halo appears, press <kbd>E</kbd> to soothe them. Every enemy — and every boss — can be resolved without a single killing blow. Watch the ground: red rings slam where the foe stands, orange rings land on you or march in lines, overlapping triple ripples mean a quick slash or a burst trap, and glowing orbs are fired straight at you — roll through them or bat them away with a sweep. Every foe has its own style of attack, and some mix in a second trick.</p>
        <hr class="rule" />
        <p class="section-label">Spells &amp; the world</p>
        <p>You can hold two spells at once. Press <kbd>R</kbd> for the wheel, pick a slot, then choose a spell. <b>Starburst</b> lights lanterns. <b>Moonstep</b> crosses gaps from a moon-rune. <b>Bramble</b> grows ladders. <b>Echo</b> repeats what a horn remembers. <b>Lullaby</b> quiets hungry plants. <b>Remember</b> restores lost things. Casting the right spell near a puzzle object works — and pressing <kbd>E</kbd> beside it will cast it for you if you own it.</p>
        <hr class="rule" />
        <p class="section-label">Small collectibles</p>
        <p><b>100 fallen stars</b> hide everywhere; every ten earns a Star Wish for health, magic or spell power. <b>15 hats</b> each have a small effect. <b>5 torn drawings</b>, one per realm, unlock the secret ending. <b>Moon tokens</b> from duels and kindness buy things at Nib's stall. Potions are strong and useful — and quietly expensive. You never need one.</p>
        <hr class="rule" />
        ${this.controlsTable()}
        <div class="shop-actions"><button class="btn primary" data-action="close-modal">Got It</button></div>
        <div class="credit-note">Realm Tournament is an original game: every model, texture, drawing, tune and word was made for it.</div>
      </div>
    </div>`;
  }

  optionsSheet() {
    return `<div class="sheet"><div class="sheet-head"><h2 class="sheet-title">Settings<small>Change your mind whenever you like</small></h2><button class="btn ghost sheet-close" data-action="close-modal" aria-label="Close">${icon('close')}</button></div><div class="sheet-body">${this.optionsTab(false)}</div></div>`;
  }

  shopSheet() {
    const v = this.game.getShopView(); const s = this.game.state;
    const rows = v.items.map(it => `<div class="shop-item"><div class="shop-ico" style="color:${it.color}">${icon(it.icon)}</div><div class="shop-info"><strong>${esc(it.name)}</strong><span>${esc(it.desc)}</span></div><div class="shop-buy"><div class="price">${it.price < it.base ? `<s>${it.base}</s>` : ''}${icon('token')} ${it.price}</div><button class="btn small ${it.canBuy ? 'primary' : ''}" data-action="shop-buy" data-id="${it.id}" ${it.canBuy ? '' : 'disabled'}>${it.ownedHat ? 'Owned' : it.full ? 'Full' : 'Buy'}</button></div></div>`).join('');
    return `<div class="sheet">
      <div class="sheet-head"><h2 class="sheet-title">Nib's Honest Stall<small>“I never lie. I simply leave things out.”</small></h2><button class="btn ghost sheet-close" data-action="close-modal" aria-label="Close">${icon('close')}</button></div>
      <div class="sheet-body">
        <div class="shop-greeting"><div style="font-size:22px;color:#ff9b63">☽</div><p style="margin:0;flex:1;font-family:var(--font-fell);font-style:italic;font-size:clamp(12px,2.9cqw,16px);line-height:1.32">${esc(v.greeting)}</p><div class="shop-purse">${v.discountPct > 0 ? `<span class="discount-tag">Nib's discount −${v.discountPct}%</span>` : ''}<span class="tokens">${icon('token')} ${s.tokens}</span></div></div>
        <div class="shop-list">${rows}</div>
        <div class="shop-actions">
          <button class="btn small" data-action="shop-chat">Chat with Nib (${v.talkCount}/3)</button>
          ${v.lotsReady ? `<button class="btn small primary" data-action="shop-lots">Return the Lost Lots (${s.lostLots || 0}/3)</button>` : s.lostLots ? `<span class="btn small ghost" style="pointer-events:none;opacity:.6">Lost Lots found: ${s.lostLots}/3</span>` : ''}
        </div>
        ${v.lotsDone ? `<div class="credit-note">Nib is still chuckling about the three returned lots.</div>` : ''}
      </div></div>`;
  }

  gateSheet(data) {
    const rows = (data.realms || []).map(r => `<button class="gate-realm ${r.next ? 'next' : ''}" data-action="choose-realm" data-realm="${r.id}" ${r.locked ? 'disabled' : ''}><span class="gate-num">${esc(r.num)}</span><span class="gate-meta"><strong>${esc(r.kicker)} · ${esc(r.title)}</strong><span>${esc(r.desc)}</span></span>${r.locked ? icon('lock') : icon('arrow')}</button>`).join('');
    return `<div class="sheet"><div class="sheet-head"><h2 class="sheet-title">${esc(data.title || 'The Moon Gate')}<small>${esc(data.sub || 'Choose which dream to step into.')}</small></h2><button class="btn ghost sheet-close" data-action="close-modal" aria-label="Close">${icon('close')}</button></div><div class="sheet-body"><div class="gate-list">${rows}</div>${data.note ? `<div class="credit-note">${esc(data.note)}</div>` : ''}</div></div>`;
  }

  drawingSheet(data) {
    const idx = data.index; const d = DRAWINGS[idx];
    return `<div class="sheet drawing-sheet"><div class="sheet-head"><h2 class="sheet-title">Torn Drawing ${idx + 1} of 5<small>Found in ${esc(CHAPTERS[d.realm].title)}</small></h2><button class="btn ghost sheet-close" data-action="close-modal" aria-label="Close">${icon('close')}</button></div><div class="sheet-body"><canvas width="640" height="460" data-drawing-full="${idx}"></canvas><div class="drawing-caption">“${esc(d.caption)}”</div><div class="drawing-sign">— ${esc(d.sign)}</div><p class="section-label" style="margin-top:14px">${esc(d.title)}</p><p class="tiny muted">${data.newFound ? 'The paper is warm, as if somebody has only just put it down.' : 'A torn page from a smaller pair of hands.'}</p><div class="shop-actions"><button class="btn primary" data-action="close-modal">Fold It Away</button></div></div></div>`;
  }

  endingSheet(data) {
    const e = data.ending; const st = data.stats;
    return `<div class="sheet ending-sheet">
      <div class="sheet-head"><h2 class="sheet-title">${esc(e.kicker)}</h2><button class="btn ghost sheet-close" data-action="close-modal" aria-label="Close">${icon('close')}</button></div>
      <div class="sheet-body">
        <div class="ending-glyph">${e.glyph}</div>
        <h3 class="ending-title">${esc(e.title)}</h3>
        <div class="ending-sub">${esc(e.sub)}</div>
        <div class="ending-text">${esc(e.text).replace(/\n/g, '<br /><br />')}</div>
        <div class="ending-stats">
          <div class="ending-stat"><b>${st.stars}/100</b><span>Fallen stars</span></div>
          <div class="ending-stat"><b>${st.hats}/15</b><span>Hats found</span></div>
          <div class="ending-stat"><b>${st.drawings}/5</b><span>Drawings</span></div>
          <div class="ending-stat"><b>${st.soothed}</b><span>Foes soothed</span></div>
          <div class="ending-stat"><b>${st.defeated}</b><span>Foes bested</span></div>
          <div class="ending-stat"><b>${st.time}</b><span>Time dreaming</span></div>
        </div>
        ${e.secret ? `<p class="tiny muted">You found all five of Wren's drawings and kept your curse low. The Unforgotten ending is yours.</p>` : st.drawings >= 5 ? `<p class="tiny muted">All five drawings found. Keep your curse at 1 or less and face the Moon again for the secret ending.</p>` : `<p class="tiny muted">Drawings found: ${st.drawings}/5. Find all five and face the Moon again for the secret ending.</p>`}
        <p class="tiny muted">The Moon Gate now offers every realm again, and every duel can be fought once more.</p>
        <div class="shop-actions"><button class="btn primary" data-action="ending-continue">${e.id === 'trade' ? 'Return to Title' : 'Wake in the Crooked House'}</button>${e.id === 'trade' ? '' : `<button class="btn ghost" data-action="ending-title">Return to Title</button>`}</div>
      </div></div>`;
  }
}
