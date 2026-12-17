// Realm Tournament — Blender hero assets.
// Loads the GLB kit in public/models once and gives every factory a fast synchronous clone.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const MANIFEST = [
  'pip', 'vael', 'house', 'gate', 'isle', 'lantern', 'moonflower',
  'tree_twisted', 'tree_pine', 'tree_mushroom', 'moon', 'nib', 'stall',
  // bosses, regular foes and stage props
  'brindle', 'fiddler', 'rootqueen', 'auctioneer', 'organ', 'cauldron',
  'mothkin', 'thornling', 'potboggart', 'spoonimp', 'rattlebones',
  'marrowmutt', 'skullflower', 'maskrow', 'lanternwisp',
];

// Named nodes the game animates or recolours. They must never be merged away.
const KEEP = new Set([
  // Pip
  'PipRoot', 'Body', 'LegL', 'LegR', 'Torso', 'ArmL', 'ArmR', 'Head', 'Beard', 'HatGroup',
  'HatBrim', 'HatCrown', 'HatBent', 'HatBand', 'Staff', 'StaffTip', 'EyeWhiteL', 'EyeWhiteR', 'PupilL', 'PupilR',
  // Vael
  'VaelRoot', 'Sword', 'Cape', 'Visor', 'RedEyes', 'Face',
  // Nib
  'NibRoot', 'Nose',
  // Moon
  'MoonRoot',
  // Moonflower
  'MoonflowerRoot', 'Petals', 'Core',
  // House / gate / kit
  'HouseRoot', 'Room1', 'Room2', 'Room3', 'Room4', 'Room5', 'UpperFloor', 'Chimney', 'SmokeAnchor',
  'GateRoot', 'IsleRoot', 'IsleBody', 'TopLip', 'CrystalA', 'CrystalB', 'CrystalC', 'Frame', 'Glass',
  'StallRoot', 'LanternRoot', 'TreeTwistedRoot', 'TreePineRoot', 'TreeMushroomRoot',
  // Bosses and stage props
  'BrindleRoot', 'Ladle', 'FiddlerRoot', 'BowArm', 'Bow', 'Violin', 'Notes',
  'RootQueenRoot', 'Vines', 'SeedlingPot', 'AuctioneerRoot', 'GavelArm', 'Scales',
  'CauldronRoot', 'Pot', 'OrganRoot', 'CandelabraL', 'CandelabraR', 'Console',
  // Regular foes
  'MothkinRoot', 'WingL', 'WingR', 'WingLGeo', 'WingRGeo', 'ThornlingRoot', 'Mouth',
  'PotboggartRoot', 'Flame', 'SpoonimpRoot', 'SpoonArm', 'RattlebonesRoot',
  'MarrowmuttRoot', 'Tail', 'LegF', 'LegF2', 'LegB', 'LegB2', 'SkullflowerRoot',
  'MaskrowRoot', 'LanternwispRoot',
]);

export const BM = {
  templates: new Map(),
  stats: {},
  failed: [],
  loading: null,
  ready: false,
};

export function hasBlender(name) {
  return BM.templates.has(name);
}

export function bmClone(name) {
  const template = BM.templates.get(name);
  if (!template) return null;
  const copy = template.clone(true);
  copy.userData = { ...template.userData, bmName: name };
  return copy;
}

export function bmFind(root, name) {
  return root ? (root.getObjectByName(name) || null) : null;
}

function mergePlainChildren(parent) {
  const buckets = new Map();
  for (const child of [...parent.children]) {
    if (!child.isMesh || child.isSkinnedMesh || child.children.length) continue;
    if (KEEP.has(child.name) || Array.isArray(child.material) || !child.material) continue;
    if (child.material.transparent || child.userData.noMerge) continue;
    const key = `${child.material.uuid}|${child.castShadow ? 1 : 0}|${child.receiveShadow ? 1 : 0}`;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(child);
  }
  let added = 0;
  for (const list of buckets.values()) {
    if (list.length < 2) continue;
    const geos = [];
    const used = [];
    try {
      for (const mesh of list) {
        mesh.updateMatrix();
        let g = mesh.geometry.clone();
        g.applyMatrix4(mesh.matrix);
        for (const attr of Object.keys(g.attributes)) {
          if (attr !== 'position' && attr !== 'normal') g.deleteAttribute(attr);
        }
        g.morphAttributes = {};
        if (!g.attributes.normal) g.computeVertexNormals();
        if (g.index) g = g.toNonIndexed();
        geos.push(g);
        used.push(mesh);
      }
      const merged = mergeGeometries(geos, false);
      if (!merged) throw new Error('attribute mismatch');
      merged.computeBoundingSphere();
      const out = new THREE.Mesh(merged, used[0].material);
      out.name = `${parent.name || 'part'}_merged_${added++}`;
      out.castShadow = used[0].castShadow;
      out.receiveShadow = used[0].receiveShadow;
      out.renderOrder = used[0].renderOrder;
      parent.add(out);
      for (const mesh of used) {
        parent.remove(mesh);
        mesh.geometry.dispose();
      }
    } catch (err) {
      // Merge is only an optimisation; keep the original meshes if anything is unusual.
      for (const g of geos) { try { g.dispose(); } catch (e) {} }
    }
  }
}

function mergeRecursive(node) {
  for (const child of [...node.children]) {
    if (child.children.length) mergeRecursive(child);
  }
  if (node.isMesh) return;
  mergePlainChildren(node);
}

function countTemplate(root) {
  let meshes = 0;
  let tris = 0;
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    meshes++;
    const g = o.geometry;
    const count = g.index ? g.index.count : (g.attributes.position ? g.attributes.position.count : 0);
    tris += Math.floor(count / 3);
  });
  return { meshes, tris };
}

// Small decorative kits skip the shadow pass; the house, trees and characters still cast.
const NO_SHADOW = new Set(['stall', 'moonflower', 'lantern', 'isle', 'gate']);
function prepareTemplate(root, name) {
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh) return;
    const mat = o.material;
    if (mat) {
      mat.envMapIntensity = 0.85;
      if (mat.transparent) {
        mat.depthWrite = false;
        if (mat.opacity !== undefined) mat.opacity = Math.min(1, mat.opacity);
        mat.side = THREE.DoubleSide;
        o.castShadow = false;
        o.receiveShadow = false;
      } else {
        o.castShadow = !NO_SHADOW.has(name);
        o.receiveShadow = true;
      }
    }
  });
  // Collapse static sibling meshes by material, keeping every animated named node intact.
  mergeRecursive(root);
  // Clones share this geometry; scene teardown must not dispose it.
  root.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.userData.bmShared = true; });
  root.userData.bmName = name;
  BM.stats[name] = countTemplate(root);
}

export function initBlenderAssets() {
  if (BM.loading) return BM.loading;
  BM.loading = (async () => {
    const loader = new GLTFLoader();
    const base = new URL('./models/', document.baseURI).href;
    const results = await Promise.all(MANIFEST.map(async (name) => {
      try {
        const gltf = await loader.loadAsync(`${base}${name}.glb`);
        const scene = gltf.scene;
        prepareTemplate(scene, name);
        return [name, scene];
      } catch (err) {
        BM.failed.push(name);
        console.warn('[Blender] model not available, using fallback:', name, err && err.message ? err.message : err);
        return null;
      }
    }));
    for (const entry of results) if (entry) BM.templates.set(entry[0], entry[1]);
    BM.ready = BM.templates.size > 0;
    try { window.__realmBlender = BM; } catch (e) {}
    return BM.templates.size;
  })();
  return BM.loading;
}

// Stretch a unit-scale sprite/light with a Three "Scale" semantics helper for wrappers.
export function fitScale(obj, sx, sy, sz) {
  if (!obj) return obj;
  obj.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz);
  return obj;
}
