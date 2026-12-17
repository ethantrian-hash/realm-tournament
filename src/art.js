// Realm Tournament — hand-painted procedural art kit.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { hasBlender, bmClone, bmFind } from './blender.js';

export const P = {
  ultra: '#2328b8', ultraDeep: '#11134f', violet: '#7a45e6', violetDeep: '#32175f', acid: '#b8ff38', blood: '#cf2038',
  gold: '#ffd166', goldDeep: '#c18327', cream: '#f4e8cd', ink: '#07051c', bone: '#f0e4c8',
  sky: '#4c8dff', leaf: '#2b8a5a', leafDark: '#15503d', pink: '#ff93c2', teal: '#3ad6c2', copper: '#c06f3b',
  wood: '#7b4a2c', woodDark: '#3c241b', skin: '#e8b08d', skinPale: '#f2c9aa', steel: '#9ca8c4', steelDark: '#3c4560', flame: '#ff8a2a'
};

// ---------- seeded random ----------
export function rng(seed = 1) {
  let s = (seed * 9301 + 49297) % 233280;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

function hexToRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shade(hex, f) {
  const [r, g, b] = hexToRgb(hex);
  const q = v => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))));
  return `rgb(${q(r)},${q(g)},${q(b)})`;
}
function rgba(hex, a) { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${a})`; }

// ---------- painted textures ----------
function pixelTexture(tex) {
  tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false; tex.anisotropy = 1;
  return tex;
}
// Smooth, mip-mapped texture for the high-resolution storybook look.
function smoothTexture(tex, aniso = 4) {
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true; tex.anisotropy = aniso;
  return tex;
}
const brushCache = new Map();
function brushTexture(hex, style = 'mottled') {
  const key = hex + '|' + style;
  if (brushCache.has(key)) return brushCache.get(key);
  const size = 256; const k = size / 128;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const ctx = c.getContext('2d');
  const r = rng((parseInt(hex.replace('#', '').slice(0, 4), 16) || 7) + style.length * 13);
  ctx.fillStyle = hex; ctx.fillRect(0, 0, size, size);
  // broad painted clouds
  for (let i = 0; i < 30; i++) {
    const x = r() * size, y = r() * size, rad = (12 + r() * 30) * k;
    ctx.fillStyle = r() > 0.5 ? rgba(shade(hex, 0.35), 0.12 + r() * 0.12) : rgba(shade(hex, -0.4), 0.1 + r() * 0.12);
    ctx.beginPath(); ctx.ellipse(x, y, rad, rad * (0.5 + r() * 0.7), r() * 3.1, 0, 6.3); ctx.fill();
  }
  // wet highlights / dry-brush flecks
  for (let i = 0; i < 36; i++) {
    const x = r() * size, y = r() * size, rad = (1 + r() * 5) * k;
    ctx.strokeStyle = rgba(shade(hex, 0.55), 0.22 + r() * 0.25);
    ctx.lineWidth = (1 + r() * 2.2) * k; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (r() - 0.5) * 20 * k, y + (r() - 0.5) * 12 * k, x + (r() - 0.5) * 28 * k, y + (r() - 0.5) * 22 * k); ctx.stroke();
  }
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = rgba(shade(hex, -0.5), 0.15 + r() * 0.2);
    ctx.beginPath(); ctx.arc(r() * size, r() * size, (1 + r() * 4) * k, 0, 6.3); ctx.fill();
  }
  if (style === 'wood') {
    for (let i = 0; i < 12; i++) {
      const y = 8 * k + i * 20 * k + r() * 6 * k;
      ctx.strokeStyle = rgba(shade(hex, -0.5), 0.34); ctx.lineWidth = 2.2 * k;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(36 * k, y + (r() - 0.5) * 6 * k, 90 * k, y + (r() - 0.5) * 6 * k, size, y); ctx.stroke();
    }
  } else if (style === 'metal' || style === 'armor') {
    for (let i = 0; i < 14; i++) {
      ctx.strokeStyle = rgba('#ffffff', 0.18 + r() * 0.25); ctx.lineWidth = 1.6 * k;
      const x = r() * size; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (16 + r() * 24) * k, size); ctx.stroke();
    }
  } else if (style === 'stone') {
    for (let i = 0; i < 7; i++) {
      ctx.strokeStyle = rgba(shade(hex, -0.45), 0.4); ctx.lineWidth = 2.2 * k;
      let x = r() * size, y = r() * size; ctx.beginPath(); ctx.moveTo(x, y);
      for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 35 * k; y += (r() - 0.5) * 35 * k; ctx.lineTo(x, y); } ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  smoothTexture(tex, 4);
  brushCache.set(key, tex);
  return tex;
}

const matCache = new Map();
// Glossy, hand-painted low-poly material.
export function paint(color, o = {}) {
  const style = o.style || 'mottled';
  const key = [color, style, o.rough ?? 0.34, o.metal ?? 0.03, o.emissive || '', o.emissiveIntensity ?? 0, o.opacity ?? 1, o.side ?? 0, o.unique ? Math.random() : ''].join('|');
  if (!o.unique && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({
    map: brushTexture(color, style), color: 0xffffff,
    roughness: o.rough ?? 0.34, metalness: o.metal ?? 0.03, flatShading: o.flat ?? false,
    emissive: new THREE.Color(o.emissive || '#000000'), emissiveIntensity: o.emissiveIntensity ?? 0,
    transparent: (o.opacity ?? 1) < 1 || !!o.transparent, opacity: o.opacity ?? 1,
    side: o.side ?? THREE.FrontSide, depthWrite: o.depthWrite ?? true
  });
  m.envMapIntensity = o.env ?? 0.8;
  if (!o.unique) matCache.set(key, m);
  return m;
}

const basicCache = new Map();
// Unlit, tone-mapping-free glow material. Values above 1 feed the bloom pass.
export function basic(color, o = {}) {
  const mult = o.mult ?? 1.25, opacity = o.opacity ?? 1, side = o.side ?? THREE.FrontSide;
  const key = [color, mult, opacity, side, o.additive ? 1 : 0, o.depthWrite === false ? 0 : 1].join('|');
  if (!o.unique && basicCache.has(key)) return basicCache.get(key);
  const c = new THREE.Color(color).multiplyScalar(mult);
  const m = new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: opacity < 1 || !!o.additive, opacity, side, depthWrite: o.depthWrite ?? true, blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: o.fog ?? false });
  if (!o.unique) basicCache.set(key, m);
  return m;
}

export function ghostMaterial(color = '#5ac8ff') {
  return new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(0.9), transparent: true, opacity: 0.38, depthWrite: false, toneMapped: false, fog: false });
}

// ---------- shared glow textures ----------
let _radialTex = null, _starTex = null, _cloudTex = null, _exclaimTex = null;
export function radialTexture() {
  if (_radialTex) return _radialTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.75)'); g.addColorStop(0.55, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  _radialTex = smoothTexture(new THREE.CanvasTexture(c)); _radialTex.colorSpace = THREE.SRGBColorSpace; return _radialTex;
}
export function starTexture() {
  if (_starTex) return _starTex;
  const c = document.createElement('canvas'); c.width = c.height = 256; const ctx = c.getContext('2d');
  // soft warm halo
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.14, 'rgba(255,244,214,.82)'); g.addColorStop(0.36, 'rgba(255,214,140,.22)'); g.addColorStop(0.7, 'rgba(255,200,110,.06)'); g.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  ctx.translate(128, 128);
  // slender curved four-point sparkle, with a smaller halo cross
  const sparkle = (L, alpha, rot) => {
    ctx.save(); ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, -L); ctx.quadraticCurveTo(0, 0, L, 0); ctx.quadraticCurveTo(0, 0, 0, L); ctx.quadraticCurveTo(0, 0, -L, 0); ctx.quadraticCurveTo(0, 0, 0, -L);
    ctx.closePath(); ctx.fillStyle = `rgba(255,250,232,${alpha})`; ctx.fill();
    ctx.restore();
  };
  sparkle(116, 0.92, 0); sparkle(62, 0.55, Math.PI / 4);
  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, 26);
  core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(0.5, 'rgba(255,252,236,.85)'); core.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = core; ctx.beginPath(); ctx.arc(0, 0, 26, 0, 6.3); ctx.fill();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  _starTex = smoothTexture(new THREE.CanvasTexture(c), 2); _starTex.colorSpace = THREE.SRGBColorSpace; return _starTex;
}
function cloudTexture() {
  if (_cloudTex) return _cloudTex;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const ctx = c.getContext('2d');
  const r = rng(33);
  for (let i = 0; i < 22; i++) {
    const x = 30 + r() * 196, y = 48 + r() * 44, rad = 20 + r() * 34;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(0.55, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 128);
  }
  _cloudTex = smoothTexture(new THREE.CanvasTexture(c)); _cloudTex.colorSpace = THREE.SRGBColorSpace; return _cloudTex;
}
export function exclaimTexture() {
  if (_exclaimTex) return _exclaimTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffe6a0'; ctx.font = 'bold 56px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = '#ff3048'; ctx.shadowBlur = 14; ctx.fillText('!', 32, 34);
  _exclaimTex = smoothTexture(new THREE.CanvasTexture(c)); _exclaimTex.colorSpace = THREE.SRGBColorSpace; return _exclaimTex;
}

export function glowSprite(color, size = 1, opacity = 0.8, mult = 1.1) {
  const m = new THREE.SpriteMaterial({ map: radialTexture(), color: new THREE.Color(color).multiplyScalar(mult), transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
  const s = new THREE.Sprite(m); s.scale.set(size, size, 1); return s;
}
export function starSprite(color = '#ffd166', size = 1.2, opacity = 1) {
  const m = new THREE.SpriteMaterial({ map: starTexture(), color: new THREE.Color(color).multiplyScalar(1.3), transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
  const s = new THREE.Sprite(m); s.scale.set(size, size, 1); return s;
}
export function cloudSprite(color = '#6b39c9', opacity = 0.32) {
  const m = new THREE.SpriteMaterial({ map: cloudTexture(), color, transparent: true, opacity, depthWrite: false, fog: false });
  return new THREE.Sprite(m);
}
export function exclaimSprite() {
  const m = new THREE.SpriteMaterial({ map: exclaimTexture(), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false });
  const s = new THREE.Sprite(m); s.scale.set(0.9, 0.9, 1); s.renderOrder = 30; return s;
}

// ---------- geometry helpers ----------
export function jitter(geo, amount = 0.15, seed = 1) {
  const pos = geo.attributes.position; const r = rng(seed); const seen = new Map();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const k = `${Math.round(x * 100)},${Math.round(y * 100)},${Math.round(z * 100)}`;
    let o = seen.get(k);
    if (!o) { o = [(r() - 0.5) * amount, (r() - 0.5) * amount, (r() - 0.5) * amount]; seen.set(k, o); }
    pos.setXYZ(i, x + o[0], y + o[1], z + o[2]);
  }
  pos.needsUpdate = true; geo.computeVertexNormals(); return geo;
}

// Add a mesh. pos can be [x,y,z]; opts: rx, ry, rz, sx/sy/sz or s, cast, recv, name.
export function M(parent, geo, material, pos = [0, 0, 0], o = {}) {
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
  if (o.s !== undefined) { if (Array.isArray(o.s)) mesh.scale.set(o.s[0], o.s[1], o.s[2]); else mesh.scale.setScalar(o.s); }
  if (o.sx !== undefined) mesh.scale.x = o.sx; if (o.sy !== undefined) mesh.scale.y = o.sy; if (o.sz !== undefined) mesh.scale.z = o.sz;
  mesh.castShadow = o.cast !== false; mesh.receiveShadow = o.recv !== false;
  if (o.name) mesh.name = o.name;
  parent.add(mesh); return mesh;
}
export function G(parent = null, pos = [0, 0, 0], o = {}) {
  const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]);
  if (o.rx) g.rotation.x = o.rx; if (o.ry) g.rotation.y = o.ry; if (o.rz) g.rotation.z = o.rz; if (o.s !== undefined) g.scale.setScalar(o.s);
  if (parent) parent.add(g); return g;
}
let _vcBasicMat = null;
// Merge opaque, static meshes that share a material into one mesh. Animated parts stay separate
// (mark them userData.noMerge, pass them in skip, or leave them under a group marked noMerge).
// This cuts draw calls a lot on slow graphics chips. Safe only for props with no animated children.
export function mergeStatic(root, opts = {}) {
  if (!root || !root.isObject3D) return root;
  const skip = opts.skip || [];
  root.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map(); const entries = [];
  const blocked = (o) => {
    if (skip.includes(o) || (o.userData && o.userData.noMerge)) return true;
    let p = o.parent;
    while (p && p !== root) { if (skip.includes(p) || (p.userData && p.userData.noMerge)) return true; p = p.parent; }
    return false;
  };
  const collect = (o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.children.length) return;
    if (!o.visible && !opts.includeHidden) return;
    if (blocked(o)) return;
    const m = o.material;
    if (!m || Array.isArray(m) || m.transparent) return;
    if (!m.isMeshStandardMaterial && !m.isMeshBasicMaterial) return;
    const g = o.geometry;
    if (!g || !g.attributes || !g.attributes.position || !g.attributes.normal || !g.attributes.uv) return;
    // Plain untextured glow materials can share one vertex-coloured material, so glow parts of
    // different colours merge into a single draw call.
    const vc = m.isMeshBasicMaterial && m.opacity === 1 && !m.transparent && m.side === THREE.FrontSide && m.depthWrite !== false && m.blending === THREE.NormalBlending && m.toneMapped === false && m.fog === false && !m.map && !m.alphaMap && !m.envMap;
    const key = [vc ? 'vc-basic' : m.uuid, o.castShadow ? 1 : 0, o.receiveShadow ? 1 : 0, o.renderOrder || 0].join('|');
    let b = buckets.get(key);
    if (!b) { b = { material: m, vc, castShadow: !!o.castShadow, receiveShadow: !!o.receiveShadow, renderOrder: o.renderOrder || 0, geos: [], ok: false }; buckets.set(key, b); }
    const geo = g.index ? g.toNonIndexed() : g.clone();
    for (const name of Object.keys(geo.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'uv') geo.deleteAttribute(name);
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(rootInv, o.matrixWorld));
    if (vc) {
      const n = geo.attributes.position.count; const colors = new Float32Array(n * 3); const c = m.color;
      for (let i = 0; i < n; i++) { colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b; }
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    }
    b.geos.push(geo); entries.push({ o, b });
  };
  if (opts.directOnly) {
    for (const c of root.children.slice()) if (c.isMesh) collect(c);
  } else {
    const found = []; root.traverse(o => { if (o !== root) found.push(o); });
    for (const o of found) collect(o);
  }
  if (!entries.length) return root;
  const merged = [];
  for (const b of buckets.values()) {
    let geo = null;
    try { geo = mergeGeometries(b.geos, false); } catch (e) { geo = null; }
    for (const g of b.geos) g.dispose();
    if (!geo) continue;
    b.ok = true;
    if (b.vc && !_vcBasicMat) _vcBasicMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false });
    const mesh = new THREE.Mesh(geo, b.vc ? _vcBasicMat : b.material);
    mesh.castShadow = b.castShadow; mesh.receiveShadow = b.receiveShadow; mesh.renderOrder = b.renderOrder;
    mesh.userData.mergedStatic = true;
    merged.push(mesh);
  }
  for (const e of entries) if (e.b.ok && e.o.parent) e.o.parent.remove(e.o);
  for (const m of merged) root.add(m);
  return root;
}

export const GEO = {
  box: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  cyl: (rt, rb, h, seg = 7) => new THREE.CylinderGeometry(rt, rb, h, seg),
  cone: (r, h, seg = 6) => new THREE.ConeGeometry(r, h, seg),
  ico: (r, d = 0) => new THREE.IcosahedronGeometry(r, d),
  oct: (r) => new THREE.OctahedronGeometry(r, 0),
  sph: (r, w = 7, h = 5) => new THREE.SphereGeometry(r, w, h),
  torus: (r, t, rs = 6, ts = 12, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, rs, ts, arc),
  plane: (w, h) => new THREE.PlaneGeometry(w, h)
};

const signTexCache = new Map();
const signMatCache = new Map();
// o.w / o.h in signBoard() are world sizes for the board, so sign textures keep their own pixel size.
const signKey = (text, o = {}) => `${o.pw || 256}x${o.ph || 128}|${o.bg || ''}|${o.bg2 || ''}|${o.border || ''}|${o.fg || ''}|${text}`;
export function signTexture(text, o = {}) {
  const key = signKey(text, o);
  if (signTexCache.has(key)) return signTexCache.get(key);
  const w = o.pw || 256, h = o.ph || 128;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d');
  const S = h / 128; // all brushwork is authored at 128px and scales with the board texture
  ctx.fillStyle = o.bg || '#2a1a5e'; ctx.fillRect(0, 0, w, h);
  const r = rng(text.length * 17 + 3);
  for (let i = 0; i < 30; i++) { ctx.fillStyle = rgba(o.bg2 || '#5d35a8', 0.12 + r() * 0.1); ctx.beginPath(); ctx.ellipse(r() * w, r() * h, (10 + r() * 32) * S, (5 + r() * 16) * S, r() * 3, 0, 6.3); ctx.fill(); }
  const sheen = ctx.createLinearGradient(0, 0, 0, h);
  sheen.addColorStop(0, 'rgba(255,255,255,.10)'); sheen.addColorStop(0.5, 'rgba(255,255,255,0)'); sheen.addColorStop(1, 'rgba(0,0,0,.18)');
  ctx.fillStyle = sheen; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = o.border || '#ffd166'; ctx.lineWidth = 6 * S; ctx.strokeRect(7 * S, 7 * S, w - 14 * S, h - 14 * S);
  ctx.strokeStyle = rgba(o.border || '#ffd166', 0.4); ctx.lineWidth = 2 * S; ctx.strokeRect(15 * S, 15 * S, w - 30 * S, h - 30 * S);
  const lines = text.split('\n');
  // Fill the board with lettering, then shrink to fit inside the painted border.
  let fs = 128 * S;
  const setFont = () => { ctx.font = `${Math.round(fs * 1.18)}px "VT323", "Courier New", monospace`; };
  const gapAt = (f) => Math.max(4 * S, Math.round(f * 0.16));
  const blockHeight = (f) => lines.length * f * 1.12 + (lines.length - 1) * gapAt(f);
  for (let pass = 0; pass < 24; pass++) {
    setFont();
    const widest = Math.max(1, ...lines.map(l => ctx.measureText(l).width));
    const stroke = Math.max(1.2 * S, fs * 0.045);
    const k = Math.min(1, (w - 46 * S - stroke) / widest, (h - 42 * S - stroke) / blockHeight(fs));
    if (k >= 0.995) break;
    fs = Math.max(8 * S, fs * k);
  }
  setFont();
  ctx.fillStyle = o.fg || '#ffe7ae'; ctx.strokeStyle = o.fg || '#ffe7ae'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1.2 * S, fs * 0.045);
  const lh = fs * 1.12 + gapAt(fs);
  lines.forEach((l, i) => {
    const x = w / 2, y = h / 2 + (i - (lines.length - 1) / 2) * lh + 2 * S;
    ctx.strokeText(l, x, y); ctx.fillText(l, x, y);
  });
  const tex = smoothTexture(new THREE.CanvasTexture(c), 4); tex.colorSpace = THREE.SRGBColorSpace;
  signTexCache.set(key, tex);
  return tex;
}
export function signBoard(parent, text, pos, o = {}) {
  const g = G(parent, pos, { ry: o.ry || 0 });
  const w = o.w || 2.2, h = o.h || 1.1;
  // Match the texture's aspect ratio to the board so wide banners are not stretched.
  const aspect = Math.max(0.5, Math.min(9, w / h));
  const ph = 256, pw = Math.max(128, Math.min(1536, Math.round(ph * aspect)));
  const texOpts = Object.assign({}, o, { pw, ph });
  const key = signKey(text, texOpts);
  let mat = signMatCache.get(key);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({ map: signTexture(text, texOpts), roughness: 0.5, metalness: 0.02, emissive: new THREE.Color('#25143f'), emissiveIntensity: 0.16 });
    signMatCache.set(key, mat);
  }
  const m = M(g, GEO.box(w, h, 0.1), mat, [0, 0, 0], { cast: true });
  M(g, GEO.box(w + 0.14, 0.1, 0.16), paint(P.woodDark, { style: 'wood' }), [0, h / 2 + 0.03, 0]);
  M(g, GEO.box(w + 0.14, 0.1, 0.16), paint(P.woodDark, { style: 'wood' }), [0, -h / 2 - 0.03, 0]);
  return g;
}

// Ground textures (world-space repeating)
const patternCache = new Map();
export function patternTexture(kind) {
  if (patternCache.has(kind)) return patternCache.get(kind);
  const size = 256; const c = document.createElement('canvas'); c.width = c.height = size; const ctx = c.getContext('2d'); const r = rng(kind.length * 41 + 7);
  const blobs = (colors, n, rad = 30) => { for (let i = 0; i < n; i++) { ctx.fillStyle = colors[Math.floor(r() * colors.length)]; ctx.beginPath(); ctx.ellipse(r() * size, r() * size, rad * (0.4 + r()), rad * (0.4 + r()), r() * 3, 0, 6.3); ctx.fill(); } };
  const flecks = (color, n, s = 3) => { ctx.fillStyle = color; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(r() * size, r() * size, 0.8 + r() * s, 0, 6.3); ctx.fill(); } };
  switch (kind) {
    case 'meadow': {
      ctx.fillStyle = '#174b52'; ctx.fillRect(0, 0, size, size);
      blobs(['rgba(40,112,98,.45)', 'rgba(22,54,95,.45)', 'rgba(83,150,86,.35)', 'rgba(13,39,57,.5)'], 34, 34);
      // curving path of teal light
      ctx.strokeStyle = 'rgba(72,208,196,.22)'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(40, 256); ctx.bezierCurveTo(120, 160, 50, 100, 150, 0); ctx.stroke();
      flecks('rgba(190,255,66,.55)', 26, 2.4); flecks('rgba(255,240,170,.42)', 16, 1.6); flecks('rgba(140,110,255,.5)', 22, 2.2);
      break;
    }
    case 'wood': {
      ctx.fillStyle = '#5d3623'; ctx.fillRect(0, 0, size, size);
      const pw = 64;
      for (let x = 0; x < size; x += pw) {
        ctx.fillStyle = rgba(['#6e4128', '#52301f', '#75492d', '#5a3523'][x / pw % 4], 0.9); ctx.fillRect(x + 2, 0, pw - 4, size);
        ctx.strokeStyle = '#2a1711'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
        for (let i = 0; i < 5; i++) { ctx.strokeStyle = rgba('#2c1812', 0.3); ctx.lineWidth = 1.5; ctx.beginPath(); const gx = x + 12 + r() * 40; ctx.moveTo(gx, 0); ctx.bezierCurveTo(gx + (r() - 0.5) * 12, 80, gx + (r() - 0.5) * 12, 170, gx, size); ctx.stroke(); }
        for (let y = 0; y < size; y += 128) { ctx.fillStyle = '#2a1711'; ctx.beginPath(); ctx.arc(x + 6, y + 10 + (x % 128 ? 30 : 0), 3, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.arc(x + pw - 6, y + 10 + (x % 128 ? 30 : 0), 3, 0, 6.3); ctx.fill(); }
      }
      blobs(['rgba(255,180,110,.1)', 'rgba(20,8,20,.18)'], 20, 28);
      break;
    }
    case 'kitchen': {
      const tw = size / 4;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { ctx.fillStyle = (i + j) % 2 ? '#d9c9a5' : '#262a86'; ctx.fillRect(i * tw, j * tw, tw, tw); }
      ctx.strokeStyle = 'rgba(8,6,28,.55)'; ctx.lineWidth = 3; for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * tw, 0); ctx.lineTo(i * tw, size); ctx.moveTo(0, i * tw); ctx.lineTo(size, i * tw); ctx.stroke(); }
      blobs(['rgba(255,210,120,.08)', 'rgba(10,6,30,.16)', 'rgba(184,255,56,.06)'], 28, 26);
      flecks('rgba(20,14,50,.35)', 30, 2.4);
      break;
    }
    case 'bone': {
      ctx.fillStyle = '#171538'; ctx.fillRect(0, 0, size, size);
      const tw = size / 4;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const odd = (i + j) % 2;
        ctx.fillStyle = odd ? '#242253' : '#19163f'; ctx.fillRect(i * tw + 2, j * tw + 2, tw - 4, tw - 4);
        ctx.strokeStyle = rgba('#d8b56b', odd ? 0.4 : 0.18); ctx.lineWidth = 2; ctx.strokeRect(i * tw + 4, j * tw + 4, tw - 8, tw - 8);
      }
      for (let i = 0; i < 6; i++) { ctx.strokeStyle = 'rgba(236,224,190,.22)'; ctx.lineWidth = 2; let x = r() * size, y = r() * size; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; ctx.lineTo(x, y); } ctx.stroke(); }
      flecks('rgba(255,215,120,.4)', 22, 2);
      break;
    }
    case 'garden': {
      ctx.fillStyle = '#183c3c'; ctx.fillRect(0, 0, size, size);
      blobs(['rgba(60,120,70,.42)', 'rgba(32,24,76,.4)', 'rgba(122,69,230,.2)', 'rgba(90,150,60,.32)'], 38, 34);
      // winding roots
      for (let i = 0; i < 7; i++) { ctx.strokeStyle = 'rgba(38,20,38,.5)'; ctx.lineWidth = 3 + r() * 4; ctx.beginPath(); let x = r() * size, y = r() * size; ctx.moveTo(x, y); for (let k = 0; k < 4; k++) { ctx.quadraticCurveTo(x + (r() - 0.5) * 70, y + (r() - 0.5) * 70, x += (r() - 0.5) * 90, y += (r() - 0.5) * 90); } ctx.stroke(); }
      flecks('rgba(255,110,140,.5)', 18, 2.4); flecks('rgba(184,255,56,.45)', 24, 2);
      break;
    }
    case 'market': {
      ctx.fillStyle = '#1c1840'; ctx.fillRect(0, 0, size, size);
      const r2 = rng(88);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const off = (j % 2) * 32;
        ctx.fillStyle = rgba((i + j) % 2 ? '#2a2260' : '#211a4b', 0.95); ctx.fillRect(i * 64 - off, j * 64, 60, 60);
        ctx.strokeStyle = 'rgba(255,209,102,.14)'; ctx.lineWidth = 1.4; ctx.strokeRect(i * 64 - off + 2, j * 64 + 2, 56, 56);
      }
      blobs(['rgba(207,32,56,.14)', 'rgba(122,69,230,.2)', 'rgba(255,209,102,.1)'], 26, 28);
      flecks('rgba(255,220,150,.35)', 24, 1.8);
      break;
    }
    case 'moon': {
      ctx.fillStyle = '#3c3a7d'; ctx.fillRect(0, 0, size, size);
      blobs(['rgba(130,140,220,.38)', 'rgba(70,60,150,.45)', 'rgba(190,200,255,.22)', 'rgba(30,24,80,.5)'], 36, 34);
      for (let i = 0; i < 8; i++) { const x = r() * size, y = r() * size, rad = 6 + r() * 20; ctx.strokeStyle = 'rgba(200,210,255,.28)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.3); ctx.stroke(); ctx.fillStyle = 'rgba(20,15,60,.28)'; ctx.fill(); }
      flecks('rgba(255,240,190,.55)', 20, 1.8);
      break;
    }
    case 'cloud': {
      ctx.fillStyle = '#2d2b68'; ctx.fillRect(0, 0, size, size);
      blobs(['rgba(120,120,210,.26)', 'rgba(70,50,160,.32)', 'rgba(190,200,255,.18)'], 34, 38);
      flecks('rgba(255,238,190,.5)', 22, 2);
      break;
    }
    default: {
      ctx.fillStyle = '#28405a'; ctx.fillRect(0, 0, size, size);
      blobs(['rgba(90,130,180,.25)', 'rgba(20,25,60,.3)'], 28, 32); flecks('rgba(230,230,255,.25)', 20, 2);
    }
  }
  const tex = smoothTexture(new THREE.CanvasTexture(c), 4); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  patternCache.set(kind, tex); return tex;
}
const groundMatCache = new Map();
export function groundMat(kind, repeat = 4) {
  const key = kind + '|' + repeat;
  if (groundMatCache.has(key)) return groundMatCache.get(key);
  const tex = patternTexture(kind).clone(); tex.needsUpdate = true; tex.repeat.set(repeat, repeat); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.58, metalness: 0.02, envMapIntensity: 0.5 });
  groundMatCache.set(key, m); return m;
}

// ---------- environment reflection map ----------
export function buildEnvironment(renderer) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#2c1c8a'); grad.addColorStop(0.34, '#1d1470'); grad.addColorStop(0.52, '#3a1c7a'); grad.addColorStop(0.64, '#120b3e'); grad.addColorStop(1, '#040214');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 256);
  const blob = (x, y, rx, ry, col, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry)); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); ctx.save(); ctx.translate(x, y); ctx.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); ctx.translate(-x, -y); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, Math.max(rx, ry), 0, 6.3); ctx.fill(); ctx.restore(); };
  // aurora ribbon + storybook light sources
  blob(110, 70, 160, 50, '#ffe2a0', 0.95); blob(150, 84, 90, 36, '#ffb45c', 0.7);
  blob(380, 112, 110, 56, '#b8ff9a', 0.42); blob(250, 60, 130, 52, '#ff6fc0', 0.62);
  blob(470, 190, 110, 46, '#54e2d0', 0.5); blob(160, 200, 100, 44, '#7c8cff', 0.6);
  blob(330, 150, 70, 44, '#ffd166', 0.42);
  const tex = new THREE.CanvasTexture(c); tex.mapping = THREE.EquirectangularReflectionMapping; tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(tex).texture;
  tex.dispose(); pmrem.dispose();
  return env;
}

// ---------- skies, stars, clouds ----------
const SKY_VERT = `
varying vec3 vPos;
void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const SKY_FRAG = `
uniform vec3 c1; uniform vec3 c2; uniform vec3 c3; uniform vec3 c4; uniform float uTime;
varying vec3 vPos;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); float a=hash(i), b=hash(i+vec2(1.0,0.0)), c=hash(i+vec2(0.0,1.0)), d=hash(i+vec2(1.0,1.0)); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float v=0.0, a=0.58; for(int i=0;i<3;i++){ v+=a*noise(p); p=p*2.03+vec2(17.1,9.2); a*=0.5; } return v; }
void main(){
  vec3 d=normalize(vPos);
  float y=d.y;
  float h=clamp(y*0.5+0.5,0.0,1.0);
  // seamless coordinates on the sky dome (no atan seam)
  vec2 p=vec2(d.x,d.z);
  float t=uTime*0.01;
  // deep storybook gradient
  vec3 col=mix(c1,c2,smoothstep(0.04,0.72,h));
  // luminous horizon bloom
  col=mix(col,c3,exp(-abs(y+0.02)*8.5)*0.40);
  col+=c4*exp(-abs(y-0.02)*15.0)*0.24;
  // swirling aurora curtains
  float wob=fbm(p*1.7 + vec2(0.0, y*2.2+t*0.6) + fbm(p*0.7+t*0.2)*0.8);
  float curtain=sin(y*9.0 + p.x*5.0 - p.y*3.5 + wob*5.2 - t*1.4);
  curtain=smoothstep(0.34,0.96,curtain*0.5+0.5);
  float cmask=smoothstep(-0.02,0.26,y)*smoothstep(1.0,0.42,y);
  float cloud=fbm(p*3.2 + vec2(y*2.6+t*0.35, wob*1.8));
  col=mix(col,c3,curtain*cmask*smoothstep(0.26,0.78,cloud)*0.62);
  // second pale ribbon higher up
  float band2=sin(y*6.0 - p.x*2.8 + p.y*4.2 + wob*3.4 + 1.7);
  band2=smoothstep(0.55,0.97,band2*0.5+0.5);
  col=mix(col,mix(c3,c2,0.45),band2*smoothstep(0.22,0.6,y)*smoothstep(1.0,0.55,y)*0.32);
  // nebula heart and star dust
  float core=smoothstep(0.42,0.92,fbm(p*2.0 + vec2(wob*1.7+t*0.22, y*3.2 - wob*1.5+t*0.16)));
  col+=c4*core*core*0.38;
  float dust=smoothstep(0.66,0.93,fbm(p*5.5 + vec2(y*4.0, wob*1.3)));
  col+=vec3(0.80,0.86,1.0)*dust*0.16*smoothstep(0.08,0.45,y);
  gl_FragColor=vec4(col,1.0);
}`;

export function makeSky(palette, opts = {}) {
  const g = new THREE.Group(); const bigStarCount = opts.bigStars ?? 9;
  const mat = new THREE.ShaderMaterial({
    vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { c1: { value: new THREE.Color(palette.sky1) }, c2: { value: new THREE.Color(palette.sky2) }, c3: { value: new THREE.Color(palette.sky3) }, c4: { value: new THREE.Color(palette.sky4) }, uTime: { value: 0 } }
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(190, 32, 20), mat); dome.frustumCulled = false; dome.renderOrder = -20; g.add(dome);
  // flat star sprites, lots of small points + a few hero stars
  const starGeo = new THREE.BufferGeometry(); const pts = [];
  const r = rng(palette.seed || 3);
  for (let i = 0; i < 560; i++) {
    const th = r() * Math.PI * 2, ph = Math.acos(1 - r() * 1.3); const rad = 155;
    pts.push(Math.sin(ph) * Math.cos(th) * rad, Math.cos(ph) * rad * 0.9 + 10, Math.sin(ph) * Math.sin(th) * rad);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const starMat = new THREE.PointsMaterial({ map: starTexture(), size: 4.6, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color('#ffeac2'), opacity: 0.86, fog: false, toneMapped: false });
  const stars = new THREE.Points(starGeo, starMat); stars.frustumCulled = false; stars.renderOrder = -15; g.add(stars);
  const bigStars = G(g); bigStars.userData.twinkles = [];
  for (let i = 0; i < bigStarCount; i++) {
    const th = r() * Math.PI * 2, ph = 0.45 + r() * 1.0, rad = 120 + r() * 20;
    const sp = starSprite(i % 4 === 0 ? '#b8ff38' : i % 4 === 1 ? '#ffd166' : i % 4 === 2 ? '#ffe6c4' : '#ffd0ec', 2.6 + r() * 3.8, 0.5 + r() * 0.35);
    sp.position.set(Math.sin(ph) * Math.cos(th) * rad, Math.cos(ph) * rad * 0.72 + 6, Math.sin(ph) * Math.sin(th) * rad);
    sp.userData.baseOp = sp.material.opacity; sp.userData.phase = r() * 6.3; bigStars.add(sp); bigStars.userData.twinkles.push(sp);
  }
  g.userData = { mat, starMat, dome, bigStars };
  return g;
}

export function makeClouds(palette, opts = {}) {
  const g = new THREE.Group(); const r = rng(palette.seed ? palette.seed + 50 : 51); const sprites = [];
  const highCount = opts.high ?? 16, fogCount = opts.fog ?? 12;
  // high drifting clouds
  for (let i = 0; i < highCount; i++) {
    const sp = cloudSprite(i % 3 === 0 ? '#9a55e8' : i % 3 === 1 ? '#6a38c6' : '#4b2b9e', 0.16 + r() * 0.16);
    const a = r() * 6.3, rad = 24 + r() * 28;
    sp.position.set(Math.cos(a) * rad, -4 + r() * 15, Math.sin(a) * rad);
    const w = 16 + r() * 20; sp.scale.set(w, w * (0.35 + r() * 0.2), 1);
    sp.userData = { a, rad, y: sp.position.y, speed: (r() - 0.5) * 0.035, bob: r() * 6.3, baseOp: sp.material.opacity, w };
    g.add(sp); sprites.push(sp);
  }
  // rolling purple fog near the rim, below and beside the island
  for (let i = 0; i < fogCount; i++) {
    const sp = cloudSprite(i % 2 ? '#8a48e0' : '#6232c4', 0.2 + r() * 0.14);
    const a = (i / fogCount) * 6.3 + r() * 0.4, rad = 17 + r() * 10;
    sp.position.set(Math.cos(a) * rad, -2.8 + r() * 2.2, Math.sin(a) * rad);
    const w = 18 + r() * 15; sp.scale.set(w, w * 0.28, 1);
    sp.userData = { a, rad, y: sp.position.y, speed: 0.05 + r() * 0.045, bob: r() * 6.3, baseOp: sp.material.opacity, w, fog: true };
    g.add(sp); sprites.push(sp);
  }
  g.userData = { sprites };
  return g;
}

export function updateClouds(clouds, dt, t) {
  if (!clouds) return;
  for (const sp of clouds.userData.sprites) {
    const u = sp.userData;
    if (u.fog) { u.a += u.speed * dt * 0.25; sp.position.x = Math.cos(u.a) * u.rad; sp.position.z = Math.sin(u.a) * u.rad; sp.position.y = u.y + Math.sin(t * 0.3 + u.bob) * 0.5; sp.material.rotation += dt * 0.03; }
    else { u.a += u.speed * dt; sp.position.x = Math.cos(u.a) * u.rad; sp.position.z = Math.sin(u.a) * u.rad; sp.position.y = u.y + Math.sin(t * 0.18 + u.bob) * 0.8; }
    sp.material.opacity = u.baseOp * (0.82 + 0.18 * Math.sin(t * 0.4 + u.bob));
  }
}

export function updateSky(sky, dt, t) {
  if (!sky) return;
  const u = sky.userData;
  u.mat.uniforms.uTime.value = t;
  u.starMat.size = 4.5 + Math.sin(t * 0.7) * 0.28;
  for (const sp of u.bigStars.userData.twinkles) sp.material.opacity = sp.userData.baseOp * (0.7 + 0.3 * Math.sin(t * 1.6 + sp.userData.phase));
}

// ---------- floating island ----------
function createIslandFromBlender(radius, palette, groundKind, o = {}) {
  const g = new THREE.Group();
  const topR = radius * (o.visual || 1.03);
  const isle = bmClone('isle'); isle.scale.set(topR, radius, topR); g.add(isle);
  g.updateMatrixWorld(true);
  const crystalColors = o.crystals || [palette.crystal || '#b8ff38'];
  ['CrystalA', 'CrystalB', 'CrystalC'].forEach((n, i) => {
    const mesh = bmFind(isle, n); if (!mesh || !mesh.isMesh || !mesh.geometry) return;
    const col = crystalColors[i % crystalColors.length];
    mesh.material = basic(col, { mult: 1.15 });
    mesh.geometry.computeBoundingBox();
    const c = new THREE.Vector3(); mesh.geometry.boundingBox.getCenter(c); mesh.localToWorld(c); g.worldToLocal(c);
    const gl = glowSprite(col, Math.max(2.2, radius * 0.24), 0.26, 1.0); gl.position.copy(c); g.add(gl);
  });
  // flat playfield disc sits over the sculpted turf lip
  const top = M(g, new THREE.CircleGeometry(topR * 0.955, o.topSeg || 36), groundMat(groundKind, o.repeat || 4), [0, 0.015, 0], { rx: -Math.PI / 2, cast: false, recv: true });
  g.userData = { radius, top, isle };
  return g;
}

export function createIsland(radius, palette, groundKind, o = {}) {
  if (hasBlender('isle')) return createIslandFromBlender(radius, palette, groundKind, o);
  const g = new THREE.Group();
  const rock = paint(o.rock || palette.rock || '#2a2360', { style: 'stone', rough: 0.5 });
  const rock2 = paint(o.rock2 || palette.rock2 || '#3d2f7c', { style: 'stone', rough: 0.48 });
  const seg = o.seg || 18;
  const topR = radius * (o.visual || 1.03);
  // rim and underside
  const rim = M(g, jitter(GEO.cyl(topR * 0.985, topR * 0.88, 0.7, seg), 0.22, (palette.seed || 1) + 4), rock, [0, -0.35, 0], { recv: false });
  const under = M(g, jitter(GEO.cone(topR * 0.88, radius * 1.05, Math.max(8, Math.floor(seg * 0.75)), 3), 0.5, (palette.seed || 1) + 9), rock2, [0, -0.7 - radius * 0.525, 0], { rx: Math.PI });
  // underside glow crystals / hanging rocks
  const r = rng((palette.seed || 2) + 21);
  for (let i = 0; i < 7; i++) {
    const a = r() * 6.3, d = topR * (0.15 + r() * 0.55);
    const geo = jitter(GEO.cone(0.35 + r() * 0.7, 1.2 + r() * 2.4, 5), 0.25, i + 4);
    M(g, geo, rock, [Math.cos(a) * d, -1.3 - r() * radius * 0.42, Math.sin(a) * d], { rx: Math.PI });
  }
  const crystalColors = o.crystals || [palette.crystal || '#b8ff38'];
  for (let i = 0; i < 5; i++) {
    const a = r() * 6.3, d = topR * (0.25 + r() * 0.5), col = crystalColors[i % crystalColors.length];
    M(g, new THREE.OctahedronGeometry(0.22 + r() * 0.3, 0), basic(col, { mult: 1.15 }), [Math.cos(a) * d, -0.8 - r() * 1.4, Math.sin(a) * d], { sy: 2.2, cast: false, recv: false });
  }
  // top disc
  const top = M(g, new THREE.CircleGeometry(topR * 0.955, o.topSeg || 36), groundMat(groundKind, o.repeat || 4), [0, 0.015, 0], { rx: -Math.PI / 2, cast: false, recv: true });
  // little floating rock satellites
  for (let i = 0; i < 5; i++) {
    const a = r() * 6.3, d = radius * (0.95 + r() * 0.35), y = -2 - r() * 5;
    M(g, jitter(GEO.ico(0.35 + r() * 0.5, 0), 0.2, i + 30), i % 2 ? rock : rock2, [Math.cos(a) * d, y, Math.sin(a) * d], { cast: false });
  }
  g.userData = { radius, top };
  mergeStatic(g, { skip: [top] });
  return g;
}

// ---------- pickups & world markers ----------
export function createStarPickup() {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), basic('#ffe08a', { mult: 1.35 }));
  core.scale.set(1, 1.8, 0.45); core.castShadow = false; g.add(core);
  const sp = starSprite('#ffd166', 1.35, 1); g.add(sp);
  g.userData = { core, sp };
  return g;
}
export function createHatPickup(col = '#7a45e6', accent = '#ffd166') {
  const g = new THREE.Group();
  const holder = G(g, [0, 0, 0]);
  M(holder, GEO.cyl(0.34, 0.45, 0.07, 8), paint(col, { style: 'mottled' }), [0, 0, 0]);
  M(holder, GEO.cone(0.3, 0.68, 7), paint(col, { style: 'mottled' }), [0, 0.37, 0], { rz: 0.12 });
  M(holder, GEO.cyl(0.31, 0.335, 0.1, 8), paint(accent, { rough: 0.28 }), [0, 0.11, 0], { rz: 0.12 });
  const sp = starSprite('#c59bff', 0.8, 0.95); sp.position.y = 0.5; g.add(sp);
  g.add(glowSprite('#b47bff', 1.9, 0.38, 1.0));
  g.userData = { holder, sp };
  return g;
}
export function createDrawingPickup() {
  const g = new THREE.Group();
  const paper = paint('#efe0bd', { rough: 0.75 });
  const sheet = M(g, GEO.box(0.62, 0.8, 0.04), paper, [0, 0, 0], { rx: -0.2, rz: 0.16 });
  M(g, GEO.box(0.62, 0.14, 0.045), paper, [0.02, 0.36, 0.02], { rx: -0.2, rz: 0.55, sx: 0.8 });
  M(g, GEO.box(0.3, 0.035, 0.05), basic('#3a5bd0', { mult: 0.85 }), [0.06, 0.06, 0.04], { rx: -0.2, rz: 0.16 });
  M(g, GEO.box(0.22, 0.035, 0.05), basic('#cf3b4a', { mult: 0.85 }), [-0.04, -0.12, 0.05], { rx: -0.2, rz: 0.16 });
  g.add(glowSprite('#ffd9b0', 1.8, 0.36, 1.0));
  g.userData = { sheet };
  return g;
}
export function createQuestPickup(color = '#ffd166') {
  const g = new THREE.Group();
  const body = M(g, new THREE.IcosahedronGeometry(0.26, 0), paint(color, { rough: 0.25, emissive: color, emissiveIntensity: 0.25 }), [0, 0, 0], { sy: 0.85 });
  M(g, GEO.torus(0.22, 0.045, 5, 12), paint('#ffe6a0', { style: 'metal', metal: 0.55, rough: 0.22 }), [0, 0.18, 0], { rx: Math.PI / 2 });
  g.add(glowSprite(color, 1.7, 0.42, 1.1));
  g.userData = { body };
  return g;
}
export function createOrbitStars() {
  const g = new THREE.Group(); const stars = [];
  for (let i = 0; i < 7; i++) { const s = starSprite(i % 2 ? '#ffd166' : '#fff1c0', 0.6 + (i % 3) * 0.12, 1); g.add(s); stars.push(s); }
  g.visible = false; g.userData = { stars }; return g;
}
export function updateOrbitStars(orbit, t, active) {
  orbit.visible = active;
  if (!active) return;
  const stars = orbit.userData.stars;
  stars.forEach((s, i) => {
    const a = t * 2.6 + (i / stars.length) * Math.PI * 2;
    const rad = 1.15 + (i % 2) * 0.28;
    s.position.set(Math.cos(a) * rad, 1.25 + Math.sin(a * 2 + i) * 0.35 + i * 0.08, Math.sin(a) * rad);
    s.scale.setScalar(0.55 + 0.2 * Math.sin(t * 6 + i));
  });
}

export function createMoonRune(color = '#8fb7ff') {
  const g = new THREE.Group();
  const ringMat = basic(color, { mult: 1.25, opacity: 0.9, additive: true, depthWrite: false, unique: true });
  const ring = M(g, GEO.torus(1.15, 0.07, 6, 28), ringMat, [0, 0.08, 0], { rx: Math.PI / 2, cast: false, recv: false });
  const ring2 = M(g, GEO.torus(0.72, 0.035, 6, 22), ringMat, [0, 0.1, 0], { rx: Math.PI / 2, cast: false, recv: false });
  const disc = M(g, new THREE.CircleGeometry(1.05, 24), basic('#2639b8', { mult: 0.75, opacity: 0.3, additive: true, depthWrite: false, unique: true }), [0, 0.05, 0], { rx: -Math.PI / 2, cast: false, recv: false });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; M(g, new THREE.OctahedronGeometry(0.12, 0), basic(color, { mult: 1.4 }), [Math.cos(a) * 1.15, 0.16, Math.sin(a) * 1.15], { cast: false, recv: false }); }
  g.add(glowSprite(color, 2.6, 0.3, 1.0));
  g.userData = { ring, ring2, disc };
  return g;
}

function createReturnGateFromBlender(color = '#ffd166', label = 'Return to the Crooked House') {
  const g = new THREE.Group();
  const arch = bmClone('gate'); g.add(arch);
  const portalMat = new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false,
    uniforms: { uTime: { value: 0 }, cA: { value: new THREE.Color('#1b1a7a') }, cB: { value: new THREE.Color(color) }, cC: { value: new THREE.Color('#ff6bb5') } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; uniform vec3 cA,cB,cC; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 p=vUv-0.5; float r=length(p*vec2(1.2,1.0)); float sw=sin(atan(p.y,p.x)*3.0 + r*10.0 - uTime*1.2); float f=n(p*5.0+vec2(uTime*0.15,0.0)); vec3 col=mix(cA,cB,smoothstep(0.2,0.8,sw*0.5+0.5)*f+0.2); col+=cC*pow(f,3.0)*0.8; float edge=smoothstep(0.5,0.38,r); float pulse=0.72+0.2*sin(uTime*2.0+r*6.0); gl_FragColor=vec4(col*1.25, edge*pulse); }`
  });
  const portal = M(g, new THREE.PlaneGeometry(2.26, 3.25), portalMat, [0, 2.02, 0.06], { cast: false, recv: false });
  const spr = starSprite(color, 2.9, 0.5); spr.position.set(0, 1.92, 0.16); g.add(spr);
  const halo = glowSprite(color, 3.6, 0.2, 1.0); halo.position.set(0, 1.86, 0.22); g.add(halo);
  g.userData = { portalMat, portal, spr, halo, arch };
  return g;
}

export function createReturnGate(color = '#ffd166', label = 'Return to the Crooked House') {
  if (hasBlender('gate')) return createReturnGateFromBlender(color, label);
  const g = new THREE.Group();
  // a crescent-topped mirror gate
  const stone = paint('#2d2a6a', { style: 'stone', rough: 0.45 });
  M(g, GEO.box(0.5, 3.4, 0.5), stone, [-1.25, 1.7, 0]); M(g, GEO.box(0.5, 3.4, 0.5), stone, [1.25, 1.7, 0]);
  M(g, GEO.box(3.2, 0.45, 0.6), stone, [0, 3.45, 0]);
  M(g, GEO.cyl(0.34, 0.42, 0.4, 6), stone, [-1.25, 0.2, 0]); M(g, GEO.cyl(0.34, 0.42, 0.4, 6), stone, [1.25, 0.2, 0]);
  const portalMat = new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false,
    uniforms: { uTime: { value: 0 }, cA: { value: new THREE.Color('#1b1a7a') }, cB: { value: new THREE.Color(color) }, cC: { value: new THREE.Color('#ff6bb5') } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; uniform vec3 cA,cB,cC; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 p=vUv-0.5; float r=length(p*vec2(1.2,1.0)); float sw=sin(atan(p.y,p.x)*3.0 + r*10.0 - uTime*1.2); float f=n(p*5.0+vec2(uTime*0.15,0.0)); vec3 col=mix(cA,cB,smoothstep(0.2,0.8,sw*0.5+0.5)*f+0.2); col+=cC*pow(f,3.0)*0.8; float edge=smoothstep(0.5,0.38,r); float pulse=0.72+0.2*sin(uTime*2.0+r*6.0); gl_FragColor=vec4(col*1.25, edge*pulse); }`
  });
  const portal = M(g, new THREE.PlaneGeometry(2.1, 3.0), portalMat, [0, 1.95, 0], { cast: false, recv: false });
  const spr = starSprite(color, 3.3, 0.55); spr.position.set(0, 1.9, 0); g.add(spr);
  g.userData = { portalMat, portal, spr };
  mergeStatic(g, { skip: [portal] });
  return g;
}

// ---------- drawings by Wren (crayon & pencil on paper) ----------
export function paintWrenDrawing(canvas, index) {
  const w = canvas.width, h = canvas.height; const ctx = canvas.getContext('2d'); const r = rng(index * 71 + 5);
  // paper
  ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#ead9b6'; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { ctx.fillStyle = rgba(i % 2 ? '#c9b389' : '#fff3d6', 0.05 + r() * 0.08); ctx.beginPath(); ctx.ellipse(r() * w, r() * h, 8 + r() * 42, 4 + r() * 18, r() * 3, 0, 6.3); ctx.fill(); }
  // creases + torn edges
  ctx.strokeStyle = 'rgba(100,78,52,.22)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, h * (0.32 + r() * 0.1)); ctx.lineTo(w, h * (0.3 + r() * 0.1)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w * 0.52, 0); ctx.lineTo(w * (0.49 + r() * 0.03), h); ctx.stroke();
  ctx.fillStyle = 'rgba(70,48,30,.18)'; [[0, 0], [w, 0], [0, h], [w, h]].forEach(([x, y], k) => { ctx.beginPath(); ctx.arc(x + (k % 2 ? -12 : 12), y + (k < 2 ? 12 : -12), 30 + r() * 24, 0, 6.3); ctx.fill(); });
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const S = w / 640;
  const wobble = (pts, col, lw = 6, close = false) => {
    ctx.strokeStyle = col; ctx.lineWidth = lw * S; ctx.beginPath();
    const jig = () => (r() - 0.5) * 5 * S;
    pts.forEach((p, i) => { const x = p[0] * w + jig(), y = p[1] * h + jig(); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    if (close) ctx.closePath(); ctx.stroke();
  };
  const scribble = (x, y, ww, hh, col, n = 22, lw = 7) => {
    ctx.strokeStyle = col; ctx.lineWidth = lw * S; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const px = x * w + r() * ww * w, py = y * h + r() * hh * h; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (r() - 0.3) * ww * w * 0.55, py + (r() - 0.5) * hh * h * 0.4); ctx.stroke(); }
  };
  const circle = (cx, cy, rad, col, lw = 6, fill = null) => {
    if (fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(cx * w, cy * h, rad * w, 0, 6.3); ctx.fill(); }
    ctx.strokeStyle = col; ctx.lineWidth = lw * S; ctx.beginPath();
    for (let i = 0; i <= 30; i++) { const a = i / 30 * 6.3; const rr = rad * w * (1 + (r() - 0.5) * 0.06); const px = cx * w + Math.cos(a) * rr, py = cy * h + Math.sin(a) * rr; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
    ctx.stroke();
  };
  const star = (cx, cy, rad, col) => {
    ctx.strokeStyle = col; ctx.lineWidth = 5 * S; ctx.beginPath();
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; const x = cx * w + Math.cos(a) * rad * w, y = cy * h + Math.sin(a) * rad * w; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.closePath(); ctx.stroke();
  };
  const stick = (x, y, s, col, hat = true, scarf = false) => {
    // x,y = feet. s = height fraction
    const top = y - s, mid = y - s * 0.45; const cx = x;
    wobble([[cx, top + s * 0.12], [cx, mid + s * 0.05]], col, 6);
    wobble([[cx, mid], [cx - s * 0.18, y]], col, 6); wobble([[cx, mid], [cx + s * 0.18, y]], col, 6);
    wobble([[cx, top + s * 0.25], [cx - s * 0.28, mid + s * 0.08]], col, 5); wobble([[cx, top + s * 0.25], [cx + s * 0.28, mid + s * 0.02]], col, 5);
    circle(cx, top, s * 0.14, col, 5, 'rgba(255,225,180,.5)');
    if (hat) { wobble([[cx - s * 0.2, top - s * 0.08], [cx, top - s * 0.52], [cx + s * 0.2, top - s * 0.08]], '#3a2b9c', 7, true); wobble([[cx - s * 0.24, top - s * 0.08], [cx + s * 0.24, top - s * 0.08]], '#3a2b9c', 6); }
    else { wobble([[cx - s * 0.16, top - s * 0.05], [cx - s * 0.12, top - s * 0.18], [cx + s * 0.02, top - s * 0.12]], '#7c4a2c', 6); }
    if (scarf) wobble([[cx - s * 0.13, top + s * 0.17], [cx + s * 0.13, top + s * 0.17]], '#c23b3b', 8);
  };
  const text = (str, x, y, size, col = '#3b2a52', rot = 0) => { ctx.save(); ctx.translate(x * w, y * h); ctx.rotate(rot); ctx.fillStyle = col; ctx.font = `${size * S}px "Caveat", "Comic Sans MS", "Segoe Print", cursive`; ctx.textAlign = 'center'; ctx.fillText(str, 0, 0); ctx.restore(); };

  if (index === 0) {
    // The House That Held Us
    scribble(0.08, 0.12, 0.84, 0.5, 'rgba(49,48,160,.16)', 28, 14);
    wobble([[0.28, 0.72], [0.3, 0.44], [0.54, 0.28], [0.78, 0.45], [0.76, 0.72]], '#6a3d2c', 8); wobble([[0.23, 0.5], [0.54, 0.24], [0.83, 0.48]], '#c23b3b', 8);
    wobble([[0.35, 0.36], [0.38, 0.25], [0.4, 0.36], [0.43, 0.27]], '#5b4a55', 6); // smoke squiggle
    wobble([[0.48, 0.72], [0.48, 0.57], [0.59, 0.57], [0.59, 0.72]], '#3a2b9c', 6); // door
    wobble([[0.63, 0.43], [0.73, 0.43], [0.73, 0.55], [0.63, 0.55]], '#ffd166', 6, true); wobble([[0.68, 0.43], [0.68, 0.55]], '#ffd166', 4);
    wobble([[0.68, 0.56], [0.68, 0.7]], '#3a2b9c', 6); wobble([[0.64, 0.7], [0.72, 0.7]], '#3a2b9c', 6); // tiny bed in window
    stick(0.42, 0.86, 0.34, '#2c2a6a', true); circle(0.42, 0.57, 0.075, '#2c2a6a', 4, '#e6b08e'); // tall figure
    stick(0.56, 0.88, 0.25, '#c23b3b', false, true); circle(0.56, 0.67, 0.065, '#c23b3b', 4, '#f0c9a0');
    for (let i = 0; i < 5; i++) { star(0.3 + i * 0.09, 0.86 - (i % 2) * 0.04, 0.022, '#c99a2e'); }
    scribble(0.68, 0.74, 0.16, 0.08, '#5e9a3a', 14, 5);
    text('our house (crooked on purpose)', 0.5, 0.07, 23, '#3b2a52', -0.02);
    text('Wren + Pip + the small bed', 0.5, 0.955, 20, '#4b3a65', 0.01);
  } else if (index === 1) {
    // Soup for Two
    scribble(0.1, 0.1, 0.8, 0.7, 'rgba(255,190,80,.15)', 26, 16);
    wobble([[0.12, 0.76], [0.88, 0.76]], '#7b4a2c', 9); wobble([[0.18, 0.76], [0.2, 0.92]], '#7b4a2c', 7); wobble([[0.82, 0.76], [0.8, 0.92]], '#7b4a2c', 7);
    circle(0.2, 0.68, 0.075, '#3a2b9c', 6, '#d9c9a5'); circle(0.5, 0.68, 0.075, '#3a2b9c', 6, '#d9c9a5'); circle(0.8, 0.68, 0.075, '#9a8a6c', 5); // bowls, third empty
    circle(0.5, 0.46, 0.13, '#7b4a2c', 8, '#3d2a48'); scribble(0.4, 0.34, 0.2, 0.05, 'rgba(255,255,255,.35)', 10, 5);
    wobble([[0.43, 0.3], [0.4, 0.22], [0.46, 0.18]], 'rgba(255,255,255,.5)', 5); wobble([[0.55, 0.28], [0.58, 0.2], [0.53, 0.15]], 'rgba(255,255,255,.45)', 5);
    stick(0.25, 0.82, 0.34, '#2c2a6a', true); wobble([[0.31, 0.68], [0.4, 0.52]], '#7b4a2c', 5); circle(0.4, 0.52, 0.035, '#c9a36a', 4, '#c9a36a'); // ladle into air
    stick(0.72, 0.85, 0.23, '#c23b3b', false, true);
    // empty chair
    wobble([[0.79, 0.82], [0.8, 0.5]], '#9a8a6c', 6); wobble([[0.79, 0.5], [0.9, 0.52]], '#9a8a6c', 6); wobble([[0.8, 0.66], [0.91, 0.68]], '#9a8a6c', 6); wobble([[0.8, 0.82], [0.92, 0.84]], '#9a8a6c', 6); wobble([[0.91, 0.52], [0.92, 0.84]], '#9a8a6c', 6);
    text('soup for two (and one for later)', 0.5, 0.075, 23, '#4a2a5a', 0.015);
    text('Ada likes lots of pepper', 0.25, 0.97, 18, '#6a4a2c', -0.03); text('who sits here?', 0.85, 0.95, 17, '#8e7a5a', 0.03);
  } else if (index === 2) {
    // The Wizard's Recital
    scribble(0.06, 0.12, 0.88, 0.62, 'rgba(122,69,230,.2)', 32, 14);
    wobble([[0.08, 0.82], [0.92, 0.8], [0.86, 0.7], [0.14, 0.72]], '#d9c08e', 8, true); // stage
    for (let i = 0; i < 7; i++) wobble([[0.14 + i * 0.1, 0.72], [0.17 + i * 0.1, 0.62], [0.2 + i * 0.1, 0.72]], '#c9ae7c', 5); // rib footlights
    stick(0.3, 0.7, 0.34, '#2c2a6a', true); wobble([[0.34, 0.55], [0.45, 0.3]], '#8a5a2c', 6); star(0.47, 0.27, 0.035, '#d4a12a');
    const notes = ['#7a45e6', '#d4a12a', '#6fbf2a', '#cf3b4a', '#3399cc'];
    for (let i = 0; i < 7; i++) { const nx = 0.48 + (i % 4) * 0.1, ny = 0.24 + Math.floor(i / 4) * 0.14 + (i % 2) * 0.04; star(nx, ny, 0.026, notes[i % 5]); }
    // little skeleton with violin
    for (let i = 0; i < 3; i++) { circle(0.58 + i * 0.06, 0.57 + (i % 2) * 0.03, 0.03, '#f1e5cb', 4, '#f1e5cb'); wobble([[0.58 + i * 0.06, 0.62], [0.58 + i * 0.06, 0.7]], '#3a2b5a', 4); }
    circle(0.68, 0.72, 0.05, '#3a2b5a', 4, '#f1e5cb'); wobble([[0.74, 0.57], [0.86, 0.62]], '#8a5a2c', 4); // violin
    // Wren at front, watching
    stick(0.82, 0.94, 0.22, '#c23b3b', false, true); circle(0.82, 0.72, 0.06, '#c23b3b', 4, '#f0c9a0'); star(0.84, 0.9, 0.02, '#d4a12a');
    text('THE WIZARD\'S BIG NIGHT', 0.5, 0.075, 24, '#38226a', -0.015);
    text('(I am the one in the front row)', 0.68, 0.965, 18, '#5a3a7a', 0.01);
  } else if (index === 3) {
    // Where the Stars Grow
    scribble(0.05, 0.25, 0.9, 0.55, 'rgba(70,150,70,.25)', 30, 16); scribble(0.1, 0.5, 0.8, 0.3, 'rgba(122,69,230,.15)', 22, 14);
    const flower = (x, y, s, col, teeth = true) => {
      wobble([[x, 0.88], [x - s * 0.1, y + s * 0.5], [x, y + s * 0.4]], '#3d7a3a', 7);
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.3; wobble([[x, y], [x + Math.cos(a) * s * 0.72, y + Math.sin(a) * s * 0.55 - 0.01]], col, 10); }
      circle(x, y, s * 0.28, '#5a2a3a', 6, teeth ? '#f0e4c8' : '#3a2a2a');
      if (teeth) for (let i = 0; i < 5; i++) wobble([[x - s * 0.15 + i * s * 0.075, y - s * 0.12], [x - s * 0.12 + i * s * 0.075, y + s * 0.02]], '#5a2a3a', 3);
    };
    flower(0.2, 0.48, 0.14, '#cf3b4a'); flower(0.77, 0.42, 0.17, '#7a45e6'); flower(0.56, 0.58, 0.11, '#d4a12a');
    // sprout with a star
    wobble([[0.36, 0.88], [0.35, 0.7], [0.37, 0.62]], '#3d7a3a', 7); star(0.36, 0.56, 0.055, '#d4a12a'); wobble([[0.35, 0.78], [0.42, 0.73]], '#55a04a', 6); wobble([[0.36, 0.8], [0.3, 0.75]], '#55a04a', 6);
    stick(0.22, 0.94, 0.2, '#c23b3b', false, true); wobble([[0.26, 0.82], [0.34, 0.76]], '#f0c9a0', 5); circle(0.35, 0.74, 0.028, '#7fa8d8', 3, '#9fd0ff'); // watering thimble
    for (let i = 0; i < 4; i++) star(0.6 + i * 0.08, 0.86 - (i % 2) * 0.05, 0.02, '#9a7a2a');
    text('where the stars grow', 0.5, 0.08, 25, '#2e5a3a', -0.01);
    text('water me on Tuesdays — W.', 0.62, 0.965, 18, '#4a3a6a', 0.01);
  } else {
    // Remember Me on Tuesday
    scribble(0.05, 0.05, 0.9, 0.62, 'rgba(47,43,120,.28)', 34, 16);
    circle(0.7, 0.27, 0.14, '#7fa63a', 8, '#e9e0b5'); circle(0.66, 0.25, 0.028, '#2e5a1a', 5, '#2e5a1a'); circle(0.74, 0.25, 0.028, '#2e5a1a', 5, '#2e5a1a'); wobble([[0.6, 0.34], [0.7, 0.4], [0.8, 0.34]], '#4a6a2a', 5); wobble([[0.7, 0.39], [0.68, 0.45]], '#4a6a2a', 5); // moon face with cat eyes
    for (let i = 0; i < 12; i++) star(0.12 + r() * 0.5, 0.1 + r() * 0.28, 0.018 + r() * 0.014, i % 2 ? '#d4a12a' : '#ff9ac0');
    // lantern string
    wobble([[0.08, 0.42], [0.3, 0.48], [0.52, 0.43], [0.75, 0.49], [0.92, 0.44]], '#4a3a2a', 4);
    ['#cf3b4a', '#d4a12a', '#6fbf2a', '#7a45e6', '#cf3b4a'].forEach((c, i) => { const x = 0.14 + i * 0.17, y = 0.46 + (i % 2) * 0.025; wobble([[x, y], [x, y + 0.06]], '#4a3a2a', 3); circle(x, y + 0.085, 0.035, c, 4, c); });
    wobble([[0.04, 0.83], [0.96, 0.83]], '#3a2b5a', 7); // ground
    stick(0.36, 0.84, 0.36, '#2c2a6a', true); stick(0.54, 0.86, 0.24, '#c23b3b', false, true); wobble([[0.42, 0.68], [0.5, 0.74]], '#2c2a6a', 6); // holding hands
    for (let i = 0; i < 4; i++) star(0.52 + (i % 2) * 0.04, 0.8 - Math.floor(i / 2) * 0.04, 0.022, '#d4a12a');
    text('REMEMBER ME ON TUESDAY', 0.46, 0.075, 27, '#42225a', -0.025);
    text('(or Wednesday. or any day. just remember.)', 0.5, 0.95, 17, '#5a3a6a', 0.012);
  }
  // crayon grain pass
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 140; i++) { ctx.fillStyle = rgba('#000000', 0.05 + r() * 0.08); ctx.beginPath(); ctx.arc(r() * w, r() * h, 0.6 + r() * 1.5, 0, 6.3); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over';
  // a little waxy sheen
  const sheen = ctx.createLinearGradient(0, 0, w, h); sheen.addColorStop(0, 'rgba(255,250,230,.10)'); sheen.addColorStop(0.45, 'rgba(255,250,230,0)'); sheen.addColorStop(1, 'rgba(40,20,60,.10)');
  ctx.fillStyle = sheen; ctx.fillRect(0, 0, w, h);
}
