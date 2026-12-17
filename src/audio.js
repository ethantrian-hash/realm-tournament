// Realm Tournament — a tiny synthesised orchestra. All music and sounds are generated here.

const NOTE = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
// Sounds that repeat often get a small random pitch and volume offset on every play.
const SFX_VARY = new Set(['hit', 'shoot', 'sweephit', 'explode', 'sweep', 'land', 'jump', 'dodge', 'blip', 'dialogue', 'hurt', 'telegraph', 'fizzle']);

// Chords are [bassMidi, padNotes[]]. Motifs are eighth-note steps, one entry per step; 0 = rest.
export const THEMES = {
  title: {
    bpm: 80, barBeats: 3, steps: 6, melody: 'bell', arp: 'harp', bassStyle: 'bowed', pad: 0.055, perc: 'waltz',
    chords: [
      { bass: 38, notes: [50, 53, 57] }, { bass: 34, notes: [46, 50, 53] },
      { bass: 43, notes: [55, 58, 62] }, { bass: 45, notes: [57, 61, 64] }
    ],
    motif: [62, 0, 65, 69, 67, 65, 64, 0, 62, 65, 61, 0, 62, 0, 65, 69, 72, 69, 67, 65, 64, 62, 61, 0],
    arp: [0, 1, 2, 1, 2, 1], thump: [1, 0, 0, 0, 0.6, 0], brush: [0, 0, 0.28, 0, 0.22, 0.15]
  },
  prologue: {
    bpm: 74, barBeats: 3, steps: 6, melody: 'musicbox', arp: 'harp', bassStyle: 'bowed', pad: 0.06, perc: 'waltz',
    chords: [
      { bass: 36, notes: [48, 52, 55] }, { bass: 33, notes: [45, 48, 52] },
      { bass: 41, notes: [53, 57, 60] }, { bass: 43, notes: [55, 59, 62] }
    ],
    motif: [64, 0, 67, 71, 69, 67, 65, 0, 64, 67, 64, 0, 64, 0, 67, 72, 76, 72, 71, 69, 67, 65, 64, 0],
    arp: [0, 1, 2, 1, 2, 1], thump: [1, 0, 0, 0, 0.45, 0], brush: [0, 0, 0.25, 0, 0.18, 0.12]
  },
  hub: {
    bpm: 88, barBeats: 3, steps: 6, melody: 'musicbox', arp: 'harp', bassStyle: 'bowed', pad: 0.06, perc: 'waltz',
    chords: [
      { bass: 43, notes: [55, 58, 62] }, { bass: 40, notes: [52, 55, 59] },
      { bass: 36, notes: [48, 52, 55] }, { bass: 38, notes: [50, 54, 57] }
    ],
    motif: [67, 0, 71, 74, 72, 71, 71, 0, 69, 67, 64, 0, 67, 0, 71, 74, 79, 76, 74, 72, 71, 69, 67, 0],
    arp: [0, 1, 2, 1, 2, 1], thump: [1, 0, 0, 0, 0.45, 0], brush: [0, 0, 0.25, 0, 0.22, 0.1]
  },
  realm1: {
    bpm: 94, barBeats: 3, steps: 6, melody: 'musicbox', arp: 'harp', bassStyle: 'bowed', pad: 0.065, perc: 'waltz',
    chords: [
      { bass: 45, notes: [57, 60, 64] }, { bass: 41, notes: [53, 57, 60] },
      { bass: 48, notes: [60, 64, 67] }, { bass: 43, notes: [55, 59, 62] }
    ],
    motif: [69, 0, 72, 76, 74, 72, 72, 0, 69, 72, 69, 0, 67, 0, 69, 72, 76, 72, 74, 71, 69, 67, 64, 0],
    arp: [0, 1, 2, 1, 2, 1], thump: [1, 0, 0, 0, 0.45, 0], brush: [0, 0, 0.22, 0, 0.2, 0.12]
  },
  realm2: {
    bpm: 112, barBeats: 4, steps: 8, melody: 'reed', arp: 'pizz', bassStyle: 'plucked', pad: 0.035, perc: 'kitchen',
    chords: [
      { bass: 40, notes: [52, 55, 59] }, { bass: 45, notes: [57, 60, 64] },
      { bass: 47, notes: [59, 63, 66] }, { bass: 40, notes: [52, 55, 59] }
    ],
    motif: [64, 0, 67, 71, 0, 69, 67, 0, 69, 0, 72, 76, 0, 74, 72, 0, 71, 74, 78, 0, 76, 74, 71, 0, 64, 67, 71, 76, 74, 71, 67, 0],
    arp: [0, 0, 1, 0, 2, 0, 1, 0], thump: [1, 0, 0, 0.4, 0.8, 0, 0, 0.45], brush: [0, 0.45, 0, 0.35, 0, 0.5, 0, 0.4]
  },
  realm3: {
    bpm: 100, barBeats: 3, steps: 6, melody: 'reed', arp: 'pizz', bassStyle: 'bowed', pad: 0.05, perc: 'bones',
    chords: [
      { bass: 38, notes: [50, 53, 57] }, { bass: 39, notes: [51, 55, 58] },
      { bass: 38, notes: [50, 53, 57] }, { bass: 45, notes: [57, 61, 64] }
    ],
    motif: [62, 65, 68, 69, 65, 62, 63, 66, 69, 70, 66, 63, 62, 65, 69, 74, 72, 69, 68, 64, 61, 64, 61, 0],
    arp: [0, 2, 1, 2, 0, 2], thump: [1, 0, 0, 0, 0.5, 0], brush: [0, 0.3, 0, 0.35, 0, 0.3]
  },
  realm4: {
    bpm: 76, barBeats: 4, steps: 8, melody: 'flute', arp: 'harp', bassStyle: 'bowed', pad: 0.08, perc: 'soft',
    chords: [
      { bass: 43, notes: [55, 59, 62] }, { bass: 48, notes: [60, 64, 67] },
      { bass: 51, notes: [63, 67, 70] }, { bass: 50, notes: [62, 66, 69] }
    ],
    motif: [74, 0, 0, 71, 74, 0, 78, 0, 76, 0, 74, 0, 71, 0, 67, 0, 69, 0, 72, 74, 0, 71, 69, 0, 67, 0, 69, 0, 66, 0, 69, 0],
    arp: [0, 1, 2, 1, 0, 2, 1, 2], thump: [1, 0, 0, 0, 0.4, 0, 0, 0], brush: [0, 0, 0.15, 0, 0, 0, 0.18, 0]
  },
  realm5: {
    bpm: 114, barBeats: 4, steps: 8, melody: 'reed', arp: 'pizz', bassStyle: 'plucked', pad: 0.035, perc: 'market',
    chords: [
      { bass: 40, notes: [52, 55, 59] }, { bass: 45, notes: [57, 60, 64] },
      { bass: 43, notes: [55, 59, 62] }, { bass: 47, notes: [59, 62, 66] }
    ],
    motif: [64, 67, 0, 71, 69, 0, 67, 64, 69, 72, 0, 76, 74, 0, 72, 69, 67, 71, 0, 74, 72, 0, 71, 67, 66, 69, 71, 74, 76, 74, 71, 0],
    arp: [0, 0, 1, 2, 0, 1, 0, 2], thump: [1, 0, 0, 0.4, 0.8, 0, 0.3, 0], brush: [0, 0.4, 0, 0.32, 0, 0.45, 0, 0.36]
  },
  finale: {
    bpm: 68, barBeats: 4, steps: 8, melody: 'choir', arp: 'harp', bassStyle: 'bowed', pad: 0.09, perc: 'soft',
    chords: [
      { bass: 36, notes: [48, 51, 55] }, { bass: 44, notes: [56, 60, 63] },
      { bass: 41, notes: [53, 56, 60] }, { bass: 43, notes: [55, 59, 62] }
    ],
    motif: [72, 0, 71, 0, 67, 0, 0, 0, 68, 0, 67, 0, 63, 0, 0, 0, 65, 0, 68, 0, 72, 0, 71, 0, 70, 0, 68, 0, 67, 0, 63, 0],
    arp: [0, 0, 1, 0, 2, 0, 1, 0], thump: [1, 0, 0, 0, 0.35, 0, 0, 0], brush: [0, 0, 0, 0, 0, 0, 0.12, 0]
  }
};

export class AudioEngine {
  constructor() {
    this.ctx = null; this.ready = false;
    this.musicVol = 0.7; this.sfxVol = 0.85; this.muted = false;
    this.themeId = 'title'; this.theme = THEMES.title; this.intensity = 0;
    this.step = 0; this.bar = 0; this.nextTime = 0; this.timer = null; this.lastNote = 587;
    this.noiseBuf = null;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.build();
      this.ready = true;
      this.applyVolumes();
      this.nextTime = this.ctx.currentTime + 0.12;
      this.timer = setInterval(() => this.tick(), 55);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  build() {
    const ctx = this.ctx;
    this.master = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 20; comp.ratio.value = 5; comp.attack.value = 0.01; comp.release.value = 0.18;
    this.master.connect(comp); comp.connect(ctx.destination);
    this.musicGain = ctx.createGain();
    // Duck bus sits between Music and Master so ducking never overwrites the player's Music slider.
    this.duckGain = ctx.createGain(); this.duckGain.gain.value = 1;
    this.musicGain.connect(this.duckGain); this.duckGain.connect(this.master);
    this.sfxGain = ctx.createGain(); this.sfxGain.connect(this.master);
    // shared lush reverb
    const len = Math.floor(ctx.sampleRate * 2.2);
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = impulse.getChannelData(c);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.035 * white) / 1.035;
        d[i] = last * Math.pow(1 - i / len, 2.6) * 2.4;
      }
    }
    this.reverb = ctx.createConvolver(); this.reverb.buffer = impulse;
    const revOut = ctx.createGain(); revOut.gain.value = 0.55; this.reverb.connect(revOut); revOut.connect(this.master);
    this.musicRev = ctx.createGain(); this.musicRev.gain.value = 0.36; this.musicGain.connect(this.musicRev); this.musicRev.connect(this.reverb);
    this.sfxRev = ctx.createGain(); this.sfxRev.gain.value = 0.14; this.sfxGain.connect(this.sfxRev); this.sfxRev.connect(this.reverb);
    // noise
    const nlen = Math.floor(ctx.sampleRate * 1.2);
    this.noiseBuf = ctx.createBuffer(1, nlen, ctx.sampleRate);
    const nd = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < nlen; i++) nd[i] = Math.random() * 2 - 1;
  }

  applyVolumes() {
    if (!this.ctx) return;
    const m = this.muted ? 0 : 1;
    // Square the 0..1 slider so the audible change spreads over the whole travel.
    const mv = this.musicVol * this.musicVol, sv = this.sfxVol * this.sfxVol;
    this.musicGain.gain.setTargetAtTime(mv * 0.8 * m, this.ctx.currentTime, 0.05);
    this.sfxGain.gain.setTargetAtTime(sv * 0.95 * m, this.ctx.currentTime, 0.03);
  }
  // Dip the music under dialogue and cutscenes without touching the player's Music slider.
  duck(on) {
    if (!this.ctx || !this.duckGain) return;
    this.duckGain.gain.setTargetAtTime(on ? 0.42 : 1, this.ctx.currentTime, on ? 0.08 : 0.16);
  }

  setMusic(v) { this.musicVol = Math.max(0, Math.min(1, v)); this.applyVolumes(); }
  setSfx(v) { this.sfxVol = Math.max(0, Math.min(1, v)); this.applyVolumes(); }
  setMuted(m) { this.muted = !!m; this.applyVolumes(); }

  setTheme(id, intensity = 0) {
    const t = THEMES[id] || THEMES.title;
    // Only a new theme restarts the beat; an intensity change keeps the bar going.
    if (this.themeId === id) { this.intensity = intensity; return; }
    this.themeId = id; this.theme = t; this.intensity = intensity; this.step = 0; this.bar = 0;
    if (this.ctx) this.nextTime = this.ctx.currentTime + 0.14;
  }
  setIntensity(i) { this.setTheme(this.themeId, i); }

  tick() {
    if (!this.ready || !this.ctx) return;
    const t = this.theme; if (!t) return;
    const spb = 60 / (t.bpm * (1 + 0.055 * this.intensity));
    const stepDur = spb / 2;
    if (this.nextTime < this.ctx.currentTime - 0.5) this.nextTime = this.ctx.currentTime + 0.05;
    while (this.nextTime < this.ctx.currentTime + 0.24) {
      this.scheduleStep(this.step, this.bar, this.nextTime, stepDur);
      this.nextTime += stepDur;
      this.step++;
      if (this.step >= t.steps) { this.step = 0; this.bar++; }
    }
  }

  scheduleStep(step, bar, time, stepDur) {
    const t = this.theme;
    const chordIdx = Math.floor(bar / 1) % t.chords.length;
    // two-bar harmonic rhythm: hold each chord for two bars if 4 chords
    const ci = Math.floor(bar / 2) % t.chords.length;
    const ci2 = Math.floor(bar) % t.chords.length;
    // Motifs were written as one chord per bar for 4-bar phrases; use per-bar chord for melody/arp, and for pad use 2-bar chords? Keep one chord per bar for clarity.
    const chord = t.chords[ci2];
    const motifIdx = (bar % 4) * t.steps + step;
    const mNote = t.motif[motifIdx % t.motif.length];
    const beatPos = step / 2; // in beats (eighth steps)
    // Melody
    if (mNote) {
      this.lastNote = NOTE(mNote);
      this.playMelody(t.melody, NOTE(mNote), time, stepDur * (step % 2 === 0 ? 2.6 : 1.7), 0.22);
    }
    // Arpeggio / comp
    if (t.arp && step % 1 === 0) {
      const pat = t.arp[step % t.arp.length];
      if (pat !== null && pat !== undefined && pat >= 0) {
        const note = chord.notes[pat % chord.notes.length] + (step % (t.steps) === 0 ? 0 : 0);
        // sparse: only play pattern when there are rests in melody or moderately
        if (step % 2 === 0 || t.melody === 'flute' || t.melody === 'choir' || (mNote === 0)) {
          this.playArp(t.arp, NOTE(note + 12), time, stepDur * 1.8, 0.11);
        }
      }
    }
    // Bass
    if (t.bassStyle) {
      const bassNotes = [chord.bass];
      if (t.barBeats === 4) {
        if (step === 0) this.playBass(t.bassStyle, NOTE(chord.bass), time, stepDur * 3.4, 0.3);
        else if (step === 4) this.playBass(t.bassStyle, NOTE(chord.bass + 7), time, stepDur * 2.0, 0.22);
        else if (this.intensity > 0 && (step === 2 || step === 6)) this.playBass(t.bassStyle, NOTE(chord.bass), time, stepDur * 0.9, 0.16);
      } else {
        if (step === 0) this.playBass(t.bassStyle, NOTE(chord.bass), time, stepDur * 3.2, 0.28);
        else if (step === 3 && (bar % 2 === 1 || this.intensity > 0)) this.playBass(t.bassStyle, NOTE(chord.bass + 7), time, stepDur * 1.8, 0.2);
      }
    }
    // Pad swell at chord changes (every 2 bars maybe; chord switches each bar but soft)
    if (step === 0 && t.pad > 0) {
      this.playPad(chord.notes.map(n => n + 12), time, stepDur * t.steps * 1.1, t.pad);
    }
    // Percussion
    const th = t.thump ? t.thump[step % t.thump.length] : 0;
    const br = t.brush ? t.brush[step % t.brush.length] : 0;
    if (th) this.playThump(time, th * 0.34);
    if (br) this.playBrush(time, br * 0.2, t.perc);
    if (t.perc === 'kitchen' && step === 2 && bar % 2 === 0) this.playClink(time, 0.07 + 0.03 * Math.random());
    if (t.perc === 'bones' && step === 4 && bar % 2 === 1) this.playClink(time + 0.02, 0.06, 1900);
    if (this.intensity > 0) {
      if (step % (t.steps / 2) === 1) this.playBrush(time, 0.12, 'hat');
      if (t.barBeats === 4 && step === 6) this.playThump(time, 0.22);
      if (t.barBeats === 3 && step === 4) this.playThump(time, 0.18);
    }
    // sparse high twinkle
    if (bar % 4 === 3 && step === 5) {
      this.playMelody('musicbox', NOTE(chord.notes[2] + 24), time, 0.8, 0.06);
    }
  }

  // ---------- instrument voices ----------
  playMelody(kind, freq, time, dur, vol) {
    if (kind === 'bell' || kind === 'musicbox') {
      const ctx = this.ctx;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.exponentialRampToValueAtTime(vol, time + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(1.8, dur + 0.5));
      g.connect(this.musicGain);
      const car = ctx.createOscillator(); car.type = 'sine'; car.frequency.value = freq;
      const mod = ctx.createOscillator(); mod.type = 'sine'; mod.frequency.value = freq * (kind === 'musicbox' ? 3.01 : 2.0);
      const mg = ctx.createGain(); mg.gain.setValueAtTime(freq * 0.9, time); mg.gain.exponentialRampToValueAtTime(freq * 0.04, time + 0.35);
      mod.connect(mg); mg.connect(car.frequency);
      const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = freq * 2.001;
      const g2 = ctx.createGain(); g2.gain.setValueAtTime(vol * 0.24, time); g2.gain.exponentialRampToValueAtTime(0.0001, time + 0.45);
      car.connect(g); o2.connect(g2); g2.connect(g);
      car.start(time); mod.start(time); o2.start(time);
      const end = time + 2.0; car.stop(end); mod.stop(end); o2.stop(end);
    } else if (kind === 'reed') {
      const ctx = this.ctx;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time); g.gain.linearRampToValueAtTime(vol, time + 0.03);
      g.gain.setValueAtTime(vol * 0.8, time + Math.min(dur, 0.25)); g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.setValueAtTime(1100, time); filt.frequency.exponentialRampToValueAtTime(700, time + dur); filt.Q.value = 1.2;
      const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = freq;
      const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = freq * 1.003;
      const g2 = ctx.createGain(); g2.gain.value = 0.5;
      o.connect(filt); o2.connect(g2); g2.connect(filt); filt.connect(g); g.connect(this.musicGain);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 5.2; const lg = ctx.createGain(); lg.gain.value = 2.2; lfo.connect(lg); lg.connect(o.frequency);
      o.start(time); o2.start(time); lfo.start(time);
      const end = time + dur + 0.1; o.stop(end); o2.stop(end); lfo.stop(end);
    } else if (kind === 'flute') {
      const ctx = this.ctx;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time); g.gain.linearRampToValueAtTime(vol * 0.9, time + 0.09);
      g.gain.setValueAtTime(vol * 0.72, time + Math.min(dur, 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.1);
      g.connect(this.musicGain);
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq;
      const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = freq * 2.002; const g2 = ctx.createGain(); g2.gain.value = 0.16; o2.connect(g2); g2.connect(g);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 5.0; const lg = ctx.createGain(); lg.gain.value = freq * 0.006; lfo.connect(lg); lg.connect(o.frequency);
      o.connect(g); o.start(time); o2.start(time); lfo.start(time);
      const end = time + dur + 0.2; o.stop(end); o2.stop(end); lfo.stop(end);
    } else if (kind === 'choir') {
      const ctx = this.ctx;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time); g.gain.linearRampToValueAtTime(vol * 0.95, time + 0.35);
      g.gain.setValueAtTime(vol * 0.8, time + Math.max(0.4, dur - 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.7);
      const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 1300; filt.Q.value = 0.5;
      filt.connect(g); g.connect(this.musicGain);
      [0, 0.004, -0.003, 12.01].forEach((d, i) => {
        const o = ctx.createOscillator(); o.type = i === 3 ? 'sine' : 'triangle'; o.frequency.value = freq * Math.pow(2, d / 12);
        const og = ctx.createGain(); og.gain.value = i === 3 ? 0.4 : 0.5; o.connect(og); og.connect(filt);
        o.start(time); o.stop(time + dur + 0.8);
      });
    } else {
      // generic pluck
      const ctx = this.ctx;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(vol, time + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.3, dur));
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq; o.connect(g); g.connect(this.musicGain);
      o.start(time); o.stop(time + dur + 0.2);
    }
  }

  playArp(kind, freq, time, dur, vol) {
    const ctx = this.ctx;
    if (kind === 'pizz') {
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(vol, time + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(0.55, dur + 0.15));
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(2200, time); f.frequency.exponentialRampToValueAtTime(500, time + 0.25);
      o.connect(f); f.connect(g); g.connect(this.musicGain); o.start(time); o.stop(time + 0.7);
      return;
    }
    // harp
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(vol, time + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.6, dur + 0.3));
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq;
    const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = freq * 2; const g2 = ctx.createGain(); g2.gain.value = 0.14; o2.connect(g2); g2.connect(g);
    o.connect(g); g.connect(this.musicGain); o.start(time); o2.start(time); o.stop(time + dur + 0.5); o2.stop(time + dur + 0.5);
  }

  playBass(style, freq, time, dur, vol) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = style === 'plucked' ? 480 : 330; f.Q.value = 0.7;
    if (style === 'plucked') {
      g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(vol, time + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(dur, 0.7));
    } else {
      g.gain.setValueAtTime(0.0001, time); g.gain.linearRampToValueAtTime(vol, time + 0.07); g.gain.setValueAtTime(vol * 0.78, time + Math.max(0.1, dur * 0.6)); g.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.25);
    }
    f.connect(g); g.connect(this.musicGain);
    const o = ctx.createOscillator(); o.type = style === 'plucked' ? 'triangle' : 'sawtooth'; o.frequency.value = freq; o.connect(f);
    const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = freq; const g2 = ctx.createGain(); g2.gain.value = 0.6; o2.connect(g2); g2.connect(f);
    o.start(time); o2.start(time); const end = time + dur + 0.4; o.stop(end); o2.stop(end);
  }

  playPad(notes, time, dur, vol) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time); g.gain.linearRampToValueAtTime(vol, time + Math.min(1.1, dur * 0.3)); g.gain.setValueAtTime(vol, time + Math.max(0.8, dur * 0.62)); g.gain.linearRampToValueAtTime(0.0001, time + dur + 0.9);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 760; f.Q.value = 0.4;
    f.connect(g); g.connect(this.musicGain);
    notes.forEach((n, i) => {
      [0, i === 0 ? 0.006 : -0.005].forEach((det, j) => {
        const o = ctx.createOscillator(); o.type = j === 0 ? 'triangle' : 'sawtooth'; o.frequency.value = NOTE(n) * (1 + det); o.detune.value = (i - 1) * 3;
        const og = ctx.createGain(); og.gain.value = j === 0 ? 0.42 : 0.14; o.connect(og); og.connect(f);
        o.start(time); o.stop(time + dur + 1.0);
      });
    });
  }

  playThump(time, vol) {
    const ctx = this.ctx;
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(105, time); o.frequency.exponentialRampToValueAtTime(42, time + 0.16);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, time); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);
    o.connect(g); g.connect(this.musicGain); o.start(time); o.stop(time + 0.32);
  }
  playBrush(time, vol, style) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const f = ctx.createBiquadFilter();
    if (style === 'hat' || style === 'bones') f.type = 'highpass'; else f.type = 'bandpass';
    f.frequency.value = style === 'kitchen' ? 3800 : style === 'bones' ? 5200 : 2400; f.Q.value = 0.8;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, time); g.gain.linearRampToValueAtTime(vol, time + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, time + (style === 'hat' ? 0.06 : 0.13));
    src.connect(f); f.connect(g); g.connect(this.musicGain); src.start(time, Math.random()); src.stop(time + 0.2);
  }
  playClink(time, vol, freq = 1350) {
    const ctx = this.ctx;
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq + Math.random() * 200;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(vol, time + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);
    o.connect(g); g.connect(this.musicGain); o.start(time); o.stop(time + 0.2);
  }

  // ---------- sound effects ----------
  sfx(name, opts = {}) {
    if (!this.ctx || !this.ready || this.muted) return;
    const ctx = this.ctx, t = ctx.currentTime + 0.005;
    const out = this.sfxGain;
    const vary = SFX_VARY.has(name);
    const pm = vary ? 0.94 + Math.random() * 0.12 : 1, vm = vary ? 0.88 + Math.random() * 0.24 : 1;
    const tone = (freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0, dest = out) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(Math.max(20, freq * pm), t + delay);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo * pm), t + delay + dur);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t + delay); g.gain.exponentialRampToValueAtTime(vol * vm, t + delay + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + delay + dur);
      o.connect(g); g.connect(dest); o.start(t + delay); o.stop(t + delay + dur + 0.03);
    };
    const noise = (dur, vol = 0.18, freq = 1800, q = 0.8, type = 'bandpass', slideTo = null, delay = 0) => {
      const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq * pm, t + delay); if (slideTo) f.frequency.exponentialRampToValueAtTime(slideTo * pm, t + delay + dur); f.Q.value = q;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t + delay); g.gain.exponentialRampToValueAtTime(vol * vm, t + delay + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + delay + dur);
      src.connect(f); f.connect(g); g.connect(out); src.start(t + delay); src.stop(t + delay + dur + 0.05);
    };
    const bell = (freq, vol = 0.16, dur = 0.7, delay = 0) => {
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t + delay); g.gain.exponentialRampToValueAtTime(vol * vm, t + delay + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + delay + dur);
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq * pm;
      const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = freq * pm * 2.76; const g2 = ctx.createGain(); g2.gain.setValueAtTime(vol * vm * 0.35, t + delay); g2.gain.exponentialRampToValueAtTime(0.0001, t + delay + dur * 0.5); o2.connect(g2); g2.connect(g);
      o.connect(g); g.connect(out); o.start(t + delay); o2.start(t + delay); o.stop(t + delay + dur + 0.05); o2.stop(t + delay + dur + 0.05);
    };
    switch (name) {
      case 'ui': tone(560, 0.07, 'triangle', 0.11, 760); break;
      case 'back': tone(520, 0.08, 'triangle', 0.09, 360); break;
      case 'dialogue': tone(200 + Math.random() * 60, 0.035, 'triangle', 0.035, 230); break;
      case 'shoot': tone(860, 0.16, 'sine', 0.14, 320); tone(1320, 0.09, 'triangle', 0.05, 640); break;
      case 'charged': tone(220, 0.42, 'sawtooth', 0.09, 880); noise(0.35, 0.06, 900, 1, 'bandpass', 3600); bell(1480, 0.1, 0.45, 0.32); break;
      case 'release': tone(520, 0.2, 'sine', 0.16, 180); noise(0.16, 0.1, 1400, 1, 'bandpass', 400); break;
      case 'hit': noise(0.13, 0.16, 1500, 0.8); tone(140, 0.14, 'sine', 0.14, 70); break;
      case 'hurt': tone(240, 0.28, 'sawtooth', 0.16, 85); noise(0.16, 0.12, 700, 0.8); break;
      case 'jump': tone(260, 0.16, 'sine', 0.1, 520); break;
      case 'sweep': noise(0.2, 0.13, 1000, 0.7, 'bandpass', 3200); tone(520, 0.14, 'triangle', 0.07, 190); break;
      case 'sweephit': noise(0.12, 0.18, 1800, 0.8, 'bandpass', 500); tone(150, 0.13, 'sine', 0.16, 65); bell(880, 0.06, 0.25, 0.02); break;
      case 'land': tone(110, 0.1, 'sine', 0.1, 60); noise(0.08, 0.06, 400, 1, 'lowpass'); break;
      case 'dodge': noise(0.26, 0.12, 2400, 0.7, 'bandpass', 500); break;
      case 'star': bell(1046, 0.12, 0.35); bell(1568, 0.09, 0.42, 0.07); break;
      case 'hat': [523, 659, 784, 1046].forEach((f, i) => bell(f, 0.11, 0.5, i * 0.07)); break;
      case 'drawing': noise(0.22, 0.07, 3200, 0.6, 'highpass'); bell(659, 0.08, 0.5, 0.1); bell(880, 0.08, 0.55, 0.21); break;
      case 'potion': [0, 1, 2].forEach(i => tone(360 - i * 55, 0.12, 'sine', 0.12, 180 - i * 20, i * 0.1)); noise(0.08, 0.05, 500, 2); break;
      case 'buy': bell(1568, 0.1, 0.3); bell(2093, 0.09, 0.4, 0.08); break;
      case 'deny': tone(170, 0.14, 'square', 0.06, 130); break;
      case 'telegraph': tone(430, 0.09, 'square', 0.055, 520); tone(640, 0.11, 'square', 0.045, 520, 0.11); break;
      case 'explode': noise(0.36, 0.2, 900, 0.7, 'lowpass', 160); tone(95, 0.34, 'sine', 0.22, 38); break;
      case 'fizzle': tone(280, 0.16, 'sine', 0.07, 140); break;
      case 'spell-starburst': [880, 1108, 1318, 1760].forEach((f, i) => bell(f, 0.11, 0.6, i * 0.045)); noise(0.35, 0.1, 2400, 0.8, 'bandpass', 5200); break;
      case 'spell-moonstep': tone(300, 0.34, 'sine', 0.13, 1180); noise(0.28, 0.11, 1400, 0.9, 'bandpass', 4200); bell(1760, 0.07, 0.35, 0.2); break;
      case 'spell-bramble': tone(88, 0.42, 'sawtooth', 0.1, 140); noise(0.4, 0.13, 700, 0.9, 'bandpass', 260); tone(320, 0.2, 'triangle', 0.05, 210, 0.12); break;
      case 'spell-echo': { const f = opts.freq || this.lastNote || 587; bell(f, 0.14, 0.5); bell(f, 0.08, 0.5, 0.22); bell(f, 0.045, 0.55, 0.44); break; }
      case 'spell-lullaby': [523, 659, 784, 659, 523].forEach((f, i) => { tone(f, 0.55, 'sine', 0.09, null, i * 0.16); tone(f * 2, 0.35, 'triangle', 0.025, null, i * 0.16); }); break;
      case 'spell-remember': [392, 523, 659, 784].forEach((f, i) => { tone(f, 0.9, 'sine', 0.09, null, i * 0.03); tone(f * 1.004, 0.9, 'triangle', 0.055, null, i * 0.03 + 0.02); }); bell(1568, 0.07, 0.9, 0.25); break;
      case 'soothe': [392, 523, 659].forEach((f, i) => bell(f, 0.1, 0.5, i * 0.09)); break;
      case 'defeat': noise(0.25, 0.15, 1300, 0.8, 'bandpass', 300); tone(330, 0.25, 'triangle', 0.09, 150); break;
      case 'bossdown': tone(80, 1.4, 'sine', 0.24, 42); [262, 330, 392, 523].forEach((f, i) => bell(f, 0.13, 1.3, i * 0.11)); noise(0.9, 0.12, 1800, 0.6, 'bandpass', 400); break;
      case 'door': tone(105, 0.5, 'sawtooth', 0.07, 80); tone(82, 0.45, 'sawtooth', 0.05, 112, 0.2); noise(0.3, 0.05, 600, 1.2, 'bandpass', 350); break;
      case 'ring': bell(740, 0.14, 0.8); bell(1110, 0.08, 0.7, 0.03); break;
      case 'note0': bell(587.33, 0.17, 0.8); break;
      case 'note1': bell(698.46, 0.17, 0.8); break;
      case 'note2': bell(783.99, 0.17, 0.8); break;
      case 'note3': bell(880.0, 0.17, 0.8); break;
      case 'blip': tone(660, 0.06, 'triangle', 0.06, 880); break;
      case 'splash': noise(0.45, 0.14, 1200, 0.7, 'bandpass', 350); bell(880, 0.07, 0.6, 0.1); break;
      case 'gate': tone(140, 0.8, 'sawtooth', 0.07, 420); bell(523, 0.1, 1.2, 0.3); bell(784, 0.08, 1.2, 0.45); break;
      case 'curse': tone(160, 0.6, 'sawtooth', 0.08, 90); bell(311, 0.07, 0.8, 0.08); break;
      case 'cleanse': noise(0.5, 0.12, 1400, 0.7, 'bandpass', 380); [392, 523, 659, 784].forEach((f, i) => bell(f, 0.1, 0.9, i * 0.1)); break;
      default: tone(500, 0.06, 'triangle', 0.07); break;
    }
  }
}
