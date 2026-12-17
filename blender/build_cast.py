"""Realm Tournament — Blender cast kit: The Moon, Nib, and Nib's Honest Stall.
Run: blender.exe --background --factory-startup --python blender/build_cast.py
"""
import sys, os, math, json, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from common import *
from mathutils import Vector

TAU = math.tau
SIN = math.sin
COS = math.cos

# The shared kit's `scale=` lands on Blender object axes (x, depth, up). Our scripts author
# sizes in Three axes (x, y up, z front), so these thin wrappers swap y/z for every scale.
def _s3(scale):
    return (scale[0], scale[2], scale[1])


def node(name, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    return common.node(name, parent=parent, loc=loc, rot=rot, scale=_s3(scale))


def add_sphere(name, r=1.0, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, segs=24, rings=16, scale=(1, 1, 1), **kw):
    return common.add_sphere(name, r, loc=loc, rot=rot, material=material, parent=parent, segs=segs, rings=rings, scale=_s3(scale), **kw)


def add_ico(name, r=1.0, subdiv=1, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, scale=(1, 1, 1), **kw):
    return common.add_ico(name, r, subdiv=subdiv, loc=loc, rot=rot, material=material, parent=parent, scale=_s3(scale), **kw)


def add_cyl(name, r_top, r_bot, h, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, segs=20, scale=(1, 1, 1), **kw):
    return common.add_cyl(name, r_top, r_bot, h, loc=loc, rot=rot, material=material, parent=parent, segs=segs, scale=_s3(scale), **kw)


def add_cone(name, r, h, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, segs=16, **kw):
    return add_cyl(name, 0.0005, r, h, loc=loc, rot=rot, material=material, parent=parent, segs=segs, **kw)


def add_torus(name, major=1.0, minor=0.1, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, scale=(1, 1, 1), **kw):
    return common.add_torus(name, major=major, minor=minor, loc=loc, rot=rot, material=material, parent=parent, scale=_s3(scale), **kw)


def lathe(name, profile, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, segs=24, scale=(1, 1, 1), **kw):
    return common.lathe(name, profile, loc=loc, rot=rot, material=material, parent=parent, segs=segs, scale=_s3(scale), **kw)


def tube(name, points, radius=0.1, material=None, parent=None, sides=10, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), **kw):
    return common.tube(name, points, radius=radius, material=material, parent=parent, sides=sides, loc=loc, rot=rot, scale=_s3(scale), **kw)


def star(name, points=5, outer=0.5, inner=0.22, depth=0.08, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, scale=(1, 1, 1)):
    return common.star(name, points=points, outer=outer, inner=inner, depth=depth, loc=loc, rot=rot, material=material, parent=parent, scale=_s3(scale))


def mesh_from_verts(name, verts, faces, material, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), **kw):
    return common.mesh_from_verts(name, verts, faces, material, parent=parent, loc=loc, rot=rot, scale=_s3(scale), **kw)


def fresh():
    common.reset_scene()
    common._materials.clear()


def clamp(v, a, b):
    return max(a, min(b, v))


def report(label, root, required=()):
    bpy.context.view_layer.update()
    names = [o.name for o in bpy.data.objects]
    missing = [n for n in required if n not in names]
    tri = 0
    mn = [1e9, 1e9, 1e9]; mx = [-1e9, -1e9, -1e9]
    for o in bpy.data.objects:
        if o.type != 'MESH':
            continue
        me = o.data
        me.calc_loop_triangles()
        tri += len(me.loop_triangles)
        for v in me.vertices:
            p = o.matrix_world @ v.co
            t = (p.x, p.z, -p.y)  # Blender world -> Three coords
            for i in range(3):
                mn[i] = min(mn[i], t[i]); mx[i] = max(mx[i], t[i])
    print('ASSET', label, 'tris', tri, 'bounds', [round(x, 2) for x in mn], [round(x, 2) for x in mx])
    print('NODES', label, names)
    if missing:
        raise RuntimeError(f'{label}: missing required nodes {missing}')


def glb_names(filename):
    path = os.path.join(common.MODEL_DIR, filename)
    data = open(path, 'rb').read()
    jlen = struct.unpack_from('<I', data, 12)[0]
    js = json.loads(data[20:20 + jlen].decode('utf-8'))
    return [n.get('name', '') for n in js.get('nodes', [])], js


def check_glb(filename, required):
    names, js = glb_names(filename)
    missing = [n for n in required if n not in names]
    if missing:
        raise RuntimeError(f'{filename}: GLB missing nodes {missing}')
    print('GLB OK', filename, 'size', os.path.getsize(os.path.join(common.MODEL_DIR, filename)), 'nodes', len(names))


# ====================================================================== THE MOON
def build_moon():
    fresh()
    root = node('MoonRoot')
    face = node('Face', root)

    m_pearl = mat('Moon_Pearl', '#f6e6bd', roughness=0.42, emission='#ffe4a8', emission_strength=0.08)
    m_pearl_l = mat('Moon_PearlLight', '#fff3d4', roughness=0.34, emission='#ffecc4', emission_strength=0.10)
    m_gold = mat('Moon_Gold', '#efc068', metallic=0.7, roughness=0.28)
    m_ochre = mat('Moon_Ochre', '#c9a36a', roughness=0.6)
    m_ochre_d = mat('Moon_OchreDeep', '#a9865a', roughness=0.64)
    m_blush = mat('Moon_Blush', '#eab39a', roughness=0.55)
    m_brow = mat('Moon_Brow', '#a98a5e', roughness=0.55)
    m_socket = mat('Moon_Socket', '#122416', roughness=0.45, emission='#061207', emission_strength=0.15)
    m_iris = mat('Moon_Iris', '#84ff5a', roughness=0.28, emission='#7dff52', emission_strength=1.45)
    m_iris_l = mat('Moon_IrisLight', '#d4ff9c', roughness=0.24, emission='#c8ff8c', emission_strength=1.2)
    m_pupil = mat('Moon_Pupil', '#05110a', roughness=0.22, emission='#04120a', emission_strength=0.3)
    m_mouth = mat('Moon_Mouth', '#2b1029', roughness=0.5, emission='#190b1c', emission_strength=0.2)
    m_lash = mat('Moon_Lash', '#2a1838', roughness=0.45)
    m_tooth = mat('Moon_Tooth', '#fff3d5', roughness=0.24, emission='#fff0cc', emission_strength=0.12)
    m_lip = mat('Moon_Lip', '#c79d70', roughness=0.5)

    def mz(x, y, lift=0.0):
        return math.sqrt(max(0.02, 1.0 - x * x - y * y)) * 0.96 + lift

    def tangent(x, y):
        z = math.sqrt(max(0.02, 1.0 - x * x - y * y))
        n = Vector((x, y, z / 0.9216))
        n.normalize()
        ry = math.asin(clamp(n.x, -1, 1))
        c2 = max(0.02, math.cos(ry))
        rx = math.asin(clamp(-n.y / c2, -1, 1))
        return rx, ry

    # --- pearl moon body (slightly oblate, with sculpted jaw & brow mass)
    add_sphere('MoonSphere', 1.0, material=m_pearl, parent=face, segs=44, rings=30, scale=(1.0, 1.0, 0.96))
    add_sphere('ChinDimple', r=0.1, loc=(0.0, -0.74, 0.62), material=m_pearl_l, parent=face, segs=18, rings=10, scale=(1.2, 0.55, 0.34), rot=(-0.55, 0, 0))
    for s in (-1, 1):
        add_sphere('BrowRidge', r=0.3, loc=(s * 0.37, 0.36, 0.83), material=m_pearl, parent=face, segs=24, rings=14, scale=(1.12, 0.42, 0.34))
        add_sphere('CheekApple', r=0.25, loc=(s * 0.57, -0.26, 0.665), material=m_pearl, parent=face, segs=24, rings=14, scale=(1.04, 0.82, 0.3), rot=(0.34, s * 0.64, 0))
        add_sphere('CheekBlush', r=0.18, loc=(s * 0.585, -0.27, 0.752), material=m_blush, parent=face, segs=24, rings=14, scale=(1.0, 0.68, 0.12), rot=(0.34, s * 0.64, 0))

    # --- craters hugging the sphere
    craters = [(-0.64, 0.6, 0.16), (-0.2, 0.8, 0.12), (0.56, 0.68, 0.14), (0.84, 0.34, 0.1),
               (-0.88, 0.16, 0.11), (-0.8, -0.38, 0.09), (0.82, -0.34, 0.1), (0.36, -0.78, 0.12),
               (-0.4, -0.74, 0.1), (0.12, 0.56, 0.055), (-0.02, 0.86, 0.06)]
    for i, (cx, cy, cr) in enumerate(craters):
        rx, ry = tangent(cx, cy)
        add_sphere(f'CraterBasin{i}', r=cr, loc=(cx, cy, mz(cx, cy, 0.0)), rot=(rx, ry, 0), material=m_ochre, parent=face, segs=18, rings=10, scale=(1.0, 0.92, 0.085))
        add_torus(f'CraterRim{i}', major=cr * 0.84, minor=cr * 0.15, loc=(cx, cy, mz(cx, cy, 0.022)), rot=(rx, ry, 0), material=m_pearl_l if i % 3 == 0 else m_ochre_d, parent=face, major_segs=18, minor_segs=6)
        if i % 2 == 0:
            add_sphere(f'CraterCore{i}', r=cr * 0.45, loc=(cx - cr * 0.15, cy + cr * 0.12, mz(cx, cy, 0.03)), rot=(rx, ry, 0), material=m_ochre_d, parent=face, segs=14, rings=8, scale=(1.0, 0.9, 0.06))

    # --- eyes: luminous cat eyes with separate PupilL / PupilR nodes
    for s, side in ((-1, 'L'), (1, 'R')):
        cx, cy = s * 0.37, 0.16
        add_sphere(f'DontUse_Socket{side}', r=0.275, loc=(cx, cy, 0.866), material=m_socket, parent=face, segs=28, rings=16, scale=(1.06, 0.72, 0.12))
        add_sphere(f'DontUse_Iris{side}', r=0.23, loc=(cx, cy - 0.005, 0.897), material=m_iris, parent=face, segs=28, rings=16, scale=(1.0, 0.66, 0.145))
        add_sphere(f'DontUse_IrisInner{side}', r=0.172, loc=(cx, cy - 0.022, 0.925), material=m_iris_l, parent=face, segs=24, rings=14, scale=(0.94, 0.48, 0.115))
        # slit pupil (direct child of Face, exact required names)
        add_sphere('Pupil' + side, r=1.0, loc=(cx, cy - 0.004, 0.972), material=m_pupil, parent=face, segs=20, rings=12, scale=(0.058, 0.196, 0.052))
        # catchlights
        add_sphere(f'Glint{side}', r=0.036, loc=(cx + 0.045, cy + 0.075, 1.018), material=m_tooth, parent=face, segs=10, rings=6, scale=(0.8, 0.9, 0.55))
        add_sphere(f'GlintSmall{side}', r=0.018, loc=(cx - 0.05, cy - 0.055, 1.012), material=m_tooth, parent=face, segs=8, rings=6, scale=(0.8, 0.8, 0.5))
        # graceful upper lash line
        pts = []
        for k in range(13):
            a = math.pi * (1.0 - k / 12.0)
            x = cx + math.cos(a) * 0.286
            y = cy + math.sin(a) * 0.206 + 0.018
            z = mz(x, y, 0.045)
            pts.append((x, y, max(z, 0.9)))
        tube(f'LashLine{side}', pts, radius=[0.01, 0.021, 0.027, 0.03, 0.031, 0.031, 0.03, 0.03, 0.028, 0.026, 0.023, 0.018, 0.008], material=m_lash, parent=face, sides=8)
        # long sweeping lashes at the outer corner
        for k in range(3):
            ox = cx + s * 0.26
            p0 = (ox, cy + 0.07 + k * 0.035, mz(ox, cy + 0.07 + k * 0.035, 0.055))
            p1 = (ox + s * (0.085 + k * 0.015), cy + 0.125 + k * 0.045, p0[2] + 0.005)
            p2 = (ox + s * (0.155 + k * 0.035), cy + 0.195 + k * 0.06, p0[2] - 0.03)
            tube(f'Lash{side}{k}', [p0, p1, p2], radius=[0.02, 0.014, 0.005], material=m_brow, parent=face, sides=7)
        # curl at inner corner
        ix = cx - s * 0.27
        tube(f'LashIn{side}', [(ix, cy + 0.03, mz(ix, cy + 0.03, 0.06)), (ix - s * 0.035, cy + 0.115, 0.9), (ix - s * 0.02, cy + 0.19, 0.88)], radius=[0.022, 0.014, 0.005], material=m_brow, parent=face, sides=7)
        # regal eyebrow
        bpts = [(s * 0.1, 0.42, mz(s * 0.1, 0.42, 0.035)), (s * 0.25, 0.475, mz(s * 0.25, 0.475, 0.04)),
                (s * 0.43, 0.49, mz(s * 0.43, 0.49, 0.04)), (s * 0.61, 0.445, mz(s * 0.61, 0.445, 0.035))]
        tube(f'Eyebrow{side}', bpts, radius=[0.014, 0.034, 0.038, 0.018], material=m_brow, parent=face, sides=9)
        # cheek freckles (fine gold)
        for k, (fx, fy) in enumerate([(0.5, -0.2), (0.56, -0.16), (0.64, -0.2), (0.52, -0.29)]):
            add_sphere(f'Freckle{side}{k}', r=0.022, loc=(s * fx, fy, mz(fx, fy, 0.085)), material=m_gold, parent=face, segs=10, rings=6, scale=(1, 1, 0.4))

    # --- nose
    add_sphere('NoseBridge', r=0.16, loc=(0.0, 0.07, 0.93), material=m_pearl, parent=face, segs=24, rings=14, scale=(0.66, 0.95, 0.46))
    add_sphere('NoseTip', r=0.16, loc=(0.0, -0.04, 0.985), material=m_pearl_l, parent=face, segs=28, rings=16, scale=(0.92, 0.84, 0.72))
    add_sphere('NoseWingL', r=0.07, loc=(-0.115, -0.075, 0.98), material=m_pearl, parent=face, segs=16, rings=10, scale=(0.9, 0.8, 0.7))
    add_sphere('NoseWingR', r=0.07, loc=(0.115, -0.075, 0.98), material=m_pearl, parent=face, segs=16, rings=10, scale=(0.9, 0.8, 0.7))
    for s in (-1, 1):
        add_sphere(f'Nostril{s}', r=0.036, loc=(s * 0.06, -0.115, 1.075), material=m_ochre_d, parent=face, segs=12, rings=8, scale=(1.25, 0.65, 0.45), rot=(0.3, 0, 0))

    # --- enormous charming crescent grin
    MW = 0.455
    MCY = -0.25

    def ytop(x):
        return MCY - 0.025 - 0.135 * math.cos((x / MW) * (math.pi / 2))

    def ybot(x):
        return MCY - 0.025 - 0.415 * math.cos((x / MW) * (math.pi / 2))

    nu, nv = 34, 7
    verts, faces = [], []
    for i in range(nu + 1):
        x = -MW + (2 * MW) * (i / nu)
        yt, yb = ytop(x), ybot(x)
        for j in range(nv + 1):
            y = yt + (yb - yt) * (j / nv)
            verts.append((x, y, mz(x, y, 0.03)))
    for i in range(nu):
        for j in range(nv):
            a = i * (nv + 1) + j; b = (i + 1) * (nv + 1) + j
            faces.append((a, b, b + 1, a + 1))
    mesh_from_verts('GrinCavity', verts, faces, m_mouth, parent=face, smooth=True, sharp_deg=180.0, recalc=False)

    # upper & lower lip ridges
    for nm, fn, rad in (('UpperLip', ytop, 0.026), ('LowerLip', ybot, 0.035)):
        pts = []
        for k in range(21):
            x = -MW + 2 * MW * (k / 20)
            y = fn(x) + (0.0 if nm == 'UpperLip' else 0.0)
            pts.append((x, y, mz(x, y, 0.05)))
        tube(nm, pts, radius=[rad * 0.35] + [rad] * 19 + [rad * 0.35], material=m_lip, parent=face, sides=9)

    # neat row of rounded cream teeth along the upper curve
    teeth_x = [-0.325, -0.25, -0.168, -0.084, 0.0, 0.084, 0.168, 0.25, 0.325]
    for k, tx in enumerate(teeth_x):
        nx = tx / MW
        fall = math.cos(nx * math.pi / 2)
        tw = 0.068 * (0.78 + 0.3 * fall)
        th = 0.105 * (0.7 + 0.38 * fall)
        ty = ytop(tx) - th * 0.46
        slope = 0.135 * (math.pi / (2 * MW)) * math.sin(nx * math.pi / 2)
        ang = math.atan(slope) * 0.9
        add_box(f'Tooth{k}', (tw, th, 0.07), loc=(tx, ty, mz(tx, ty, 0.055)), rot=(0.0, 0.0, ang), material=m_tooth, parent=face, bevel_w=0.022, bevel_seg=2)
    # two tiny lower teeth for mischief
    for k, tx in enumerate((-0.075, 0.075)):
        add_box(f'LowerTooth{k}', (0.052, 0.06, 0.06), loc=(tx, ybot(tx) + 0.045, mz(tx, ybot(tx) + 0.04, 0.056)), rot=(0, 0, 0), material=m_tooth, parent=face, bevel_w=0.018, bevel_seg=2)
    # corner dimples & laugh creases
    for s in (-1, 1):
        add_sphere(f'Dimple{s}', r=0.04, loc=(s * (MW + 0.012), MCY - 0.005, mz(MW + 0.012, MCY, 0.042)), material=m_lip, parent=face, segs=14, rings=8, scale=(0.6, 1.0, 0.45))
        crease = [(s * (MW + 0.01), MCY + 0.005, mz(MW + 0.01, MCY, 0.042)),
                  (s * (MW + 0.065), MCY + 0.06, mz(MW + 0.06, MCY + 0.06, 0.038)),
                  (s * (MW + 0.085), MCY + 0.14, mz(MW + 0.075, MCY + 0.14, 0.033))]
        tube(f'SmileCrease{s}', crease, radius=[0.02, 0.017, 0.006], material=m_brow, parent=face, sides=8)

    # --- gold celestial diadem arc and stars on the forehead
    arc = []
    for k in range(17):
        x = -0.5 + 1.0 * (k / 16)
        y = 0.575 + 0.085 * math.sqrt(max(0.0, 1 - (x / 0.55) ** 2))
        arc.append((x, y, mz(x, y, 0.045)))
    tube('DiademArc', arc, radius=[0.014] + [0.028] * 15 + [0.014], material=m_gold, parent=face, sides=9)
    add_sphere('DiademGem', r=0.055, loc=(0.0, 0.745, mz(0, 0.745, 0.055)), material=m_iris_l, parent=face, segs=14, rings=10, scale=(1.0, 1.0, 0.55))
    add_torus('DiademGemRim', major=0.072, minor=0.02, loc=(0.0, 0.745, mz(0, 0.745, 0.05)), material=m_gold, parent=face, major_segs=18, minor_segs=7)
    for s in (-1, 1):
        add_sphere(f'DiademBead{s}', r=0.036, loc=(s * 0.5, 0.56, mz(0.5, 0.56, 0.055)), material=m_gold, parent=face, segs=12, rings=8)
        add_sphere(f'DiademGemS{s}', r=0.032, loc=(s * 0.26, 0.685, mz(0.26, 0.685, 0.058)), material=m_iris, parent=face, segs=12, rings=8, scale=(1.0, 1.0, 0.6))
    star('BrowStar', 5, 0.095, 0.04, 0.035, loc=(0.0, 0.83, mz(0, 0.83, 0.055)), material=m_gold, parent=face)

    # --- soft crater ring halo band around the outer rim (subtle sculpted relief)
    add_torus('RimBand', major=0.975, minor=0.03, loc=(0, 0, -0.06), material=m_ochre, parent=face, major_segs=48, minor_segs=8, scale=(1.0, 1.0, 0.9))

    report('Moon', root, required=('MoonRoot', 'Face', 'PupilL', 'PupilR'))
    export_glb('moon.glb', root)
    check_glb('moon.glb', ['MoonRoot', 'Face', 'PupilL', 'PupilR'])


# ====================================================================== NIB THE GOBLIN


def build_nib():
    fresh()
    root = node('NibRoot')
    body = node('Body', root)

    m_coat = mat('Nib_Coat', '#6c2b56', roughness=0.52)
    m_coat_d = mat('Nib_CoatDeep', '#48203f', roughness=0.58)
    m_lapel = mat('Nib_Lapel', '#93405c', roughness=0.48)
    m_vest = mat('Nib_Waistcoat', '#c08a3c', roughness=0.5)
    m_vest_d = mat('Nib_VestDark', '#8f6226', roughness=0.55)
    m_skin = mat('Nib_Skin', '#9dbb58', roughness=0.44)
    m_skin_l = mat('Nib_SkinLight', '#b9d578', roughness=0.42)
    m_skin_d = mat('Nib_SkinDark', '#6d8a3c', roughness=0.5)
    m_nose = mat('Nib_Nose', '#d94a45', roughness=0.3)
    m_nose_l = mat('Nib_NoseLight', '#ff8f7e', roughness=0.24, emission='#ff6a5a', emission_strength=0.08)
    m_boot = mat('Nib_Boot', '#2c1a30', roughness=0.4)
    m_leather = mat('Nib_Leather', '#3a2028', roughness=0.5)
    m_gold = mat('Nib_Gold', '#ffd166', metallic=0.72, roughness=0.24)
    m_gold_d = mat('Nib_GoldDeep', '#c68a2c', metallic=0.66, roughness=0.3)
    m_cap = mat('Nib_Cap', '#c4223b', roughness=0.42)
    m_cap_d = mat('Nib_CapDeep', '#8e1830', roughness=0.48)
    m_wood = mat('Nib_Wood', '#4b2b22', roughness=0.52)
    m_wood_l = mat('Nib_WoodLight', '#7a4a2c', roughness=0.46)
    m_copper = mat('Nib_Copper', '#c9733f', metallic=0.55, roughness=0.3)
    m_scroll = mat('Nib_Scroll', '#efe3c2', roughness=0.6)
    m_ribbon = mat('Nib_Ribbon', '#b5213c', roughness=0.48)
    m_mouth = mat('Nib_Mouth', '#2a1020', roughness=0.5, emission='#180812', emission_strength=0.1)
    m_tooth = mat('Nib_Tooth', '#fff4d6', roughness=0.26)
    m_eye_w = mat('Nib_EyeWhite', '#ffe9a8', roughness=0.28, emission='#ffd166', emission_strength=0.15)
    m_iris = mat('Nib_Iris', '#ffd23a', roughness=0.24, emission='#ffc21a', emission_strength=0.75)
    m_pupil = mat('Nib_Pupil', '#140c1e', roughness=0.18)
    m_glint = mat('Nib_Glint', '#fffbe8', roughness=0.15, emission='#fffbe8', emission_strength=0.6)
    m_glow_a = mat('Nib_GlowAmber', '#ffcf6a', roughness=0.25, emission='#ffb347', emission_strength=2.2)
    m_glow_b = mat('Nib_GlowViolet', '#c38bff', roughness=0.25, emission='#9b5cff', emission_strength=1.8)
    m_glow_c = mat('Nib_GlowAcid', '#b8ff4a', roughness=0.25, emission='#8fe82a', emission_strength=1.8)

    # ---------- boots & curled shoes
    for s in (-1, 1):
        add_cyl(f'Stocking{s}', 0.125, 0.135, 0.46, loc=(s * 0.21, 0.42, 0.02), material=m_coat_d, parent=body, segs=14)
        for by in (0.3, 0.48):
            add_torus(f'StockBand{s}{by}', major=0.128, minor=0.026, loc=(s * 0.21, by, 0.02), rot=(math.pi / 2, 0, 0), material=m_ribbon if by == 0.3 else m_gold_d, parent=body, major_segs=14, minor_segs=6)
        add_sphere(f'Shoe{s}', r=0.2, loc=(s * 0.21, 0.135, 0.16), material=m_boot, parent=body, segs=20, rings=12, scale=(0.94, 0.64, 1.7))
        tube(f'ShoeCurl{s}', [(s * 0.21, 0.14, 0.42), (s * 0.22, 0.16, 0.58), (s * 0.24, 0.28, 0.69), (s * 0.235, 0.43, 0.63), (s * 0.21, 0.5, 0.51)], radius=[0.095, 0.082, 0.064, 0.044, 0.018], material=m_boot, parent=body, sides=12)
        add_sphere(f'ShoeToeCap{s}', r=0.092, loc=(s * 0.21, 0.135, 0.44), material=m_lapel, parent=body, segs=16, rings=10, scale=(0.95, 0.8, 0.65))
        add_torus(f'Buckle{s}', major=0.068, minor=0.02, loc=(s * 0.21, 0.255, 0.24), rot=(1.05, 0, 0), material=m_gold, parent=body, major_segs=16, minor_segs=6)
        star(f'BuckleStar{s}', 5, 0.045, 0.02, 0.025, loc=(s * 0.21, 0.272, 0.265), rot=(1.05, 0, 0), material=m_gold, parent=body)

    # ---------- coat, belly, waistcoat, belt
    coat_profile = [(0.60, 0.24), (0.655, 0.275), (0.635, 0.36), (0.57, 0.5), (0.505, 0.66), (0.475, 0.82), (0.49, 0.96), (0.425, 1.06), (0.28, 1.115), (0.18, 1.13)]
    lathe('Coat', coat_profile, material=m_coat, parent=body, segs=28, scale=(1, 1, 0.86))
    add_torus('CoatHemPipe', major=0.61, minor=0.024, loc=(0, 0.315, 0), rot=(math.pi / 2, 0, 0), material=m_gold, parent=body, major_segs=30, minor_segs=7, scale=(1, 0.86, 1))
    for s in (-1, 1):
        add_box(f'CoatTail{s}', (0.32, 0.66, 0.11), loc=(s * 0.36, 0.45, -0.2), rot=(0.22, 0, -s * 0.18), material=m_coat_d, parent=body, bevel_w=0.035, taper=(0.85, 0.9))
        add_tube_tail = [(s * 0.49, 0.14, -0.3), (s * 0.42, 0.42, -0.26), (s * 0.34, 0.7, -0.2)]
        tube(f'TailPipe{s}', add_tube_tail, radius=[0.02, 0.024, 0.018], material=m_gold, parent=body, sides=7)
        add_box(f'Lapel{s}', (0.18, 0.64, 0.075), loc=(s * 0.265, 0.84, 0.405), rot=(0.08, 0, s * 0.19), material=m_lapel, parent=body, bevel_w=0.03, taper=(1.25, 1.0))
        tube(f'LapelTrim{s}', [(s * 0.16, 1.09, 0.41), (s * 0.115, 0.84, 0.49), (s * 0.12, 0.64, 0.5), (s * 0.2, 0.46, 0.45)], radius=[0.026, 0.028, 0.026, 0.016], material=m_gold, parent=body, sides=7)
        add_box(f'Pocket{s}', (0.16, 0.05, 0.05), loc=(s * 0.39, 0.56, 0.34), rot=(0, -s * 0.55, 0), material=m_vest_d, parent=body, bevel_w=0.012)
        add_sphere(f'PocketButton{s}', r=0.028, loc=(s * 0.4, 0.55, 0.365), material=m_gold, parent=body, segs=10, rings=6)
    add_sphere('Belly', r=0.38, loc=(0, 0.64, 0.255), material=m_vest, parent=body, segs=28, rings=18, scale=(1.0, 1.15, 0.62))
    # vest opening and buttons
    add_box('VestSeam', (0.035, 0.72, 0.05), loc=(0, 0.66, 0.48), rot=(0.1, 0, 0), material=m_vest_d, parent=body, bevel_w=0.01)
    for k, by in enumerate((0.94, 0.81, 0.68, 0.55, 0.42)):
        bz = 0.49 - abs(by - 0.66) * 0.28
        add_sphere(f'VestButton{k}', r=0.045, loc=(0.0, by, bz), material=m_gold, parent=body, segs=14, rings=9, scale=(1, 1, 0.55))
    add_sphere('BellyGlow', r=0.05, loc=(0, 0.94, 0.46), material=m_copper, parent=body, segs=12, rings=8, scale=(1, 1, 0.5))
    # belt + star buckle
    add_cyl('Belt', 0.545, 0.565, 0.13, loc=(0, 0.4, 0.0), material=m_leather, parent=body, segs=28, scale=(1, 1, 0.87))
    add_torus('BeltTop', major=0.555, minor=0.024, loc=(0, 0.462, 0), rot=(math.pi / 2, 0, 0), material=m_gold_d, parent=body, major_segs=28, minor_segs=6, scale=(1, 0.87, 1))
    add_sphere('BuckleBack', r=0.15, loc=(0, 0.41, 0.485), material=m_gold_d, parent=body, segs=18, rings=10, scale=(1.0, 0.92, 0.38))
    star('BuckleStar', 6, 0.115, 0.055, 0.045, loc=(0, 0.41, 0.53), material=m_gold, parent=body)
    add_sphere('BuckleGem', r=0.04, loc=(0, 0.41, 0.555), material=m_glow_c, parent=body, segs=12, rings=8, scale=(1, 1, 0.55))
    # collar
    add_torus('Collar', major=0.33, minor=0.085, loc=(0, 1.095, -0.01), rot=(math.pi / 2, 0, 0), material=m_lapel, parent=body, major_segs=24, minor_segs=9, scale=(1, 0.9, 1))
    for s in (-1, 1):
        add_box(f'CollarWing{s}', (0.17, 0.28, 0.07), loc=(s * 0.27, 1.19, -0.14), rot=(0.18, 0, s * 0.38), material=m_lapel, parent=body, bevel_w=0.028, taper=(1.25, 1.0))

    # ---------- merchant backpack + wares
    add_box('Pack', (0.76, 0.8, 0.46), loc=(0, 0.83, -0.51), material=m_wood, parent=body, bevel_w=0.09, bevel_seg=3)
    add_box('PackFlap', (0.82, 0.17, 0.5), loc=(0, 1.2, -0.51), material=m_wood_l, parent=body, bevel_w=0.055, bevel_seg=2)
    add_box('PackBuckle', (0.17, 0.16, 0.06), loc=(0, 1.13, -0.775), material=m_gold, parent=body, bevel_w=0.025)
    for s in (-1, 1):
        add_box(f'PackStrap{s}', (0.1, 0.82, 0.045), loc=(s * 0.27, 0.84, -0.75), material=m_leather, parent=body, bevel_w=0.02)
        tube(f'ShoulderStrap{s}', [(s * 0.33, 1.11, 0.1), (s * 0.385, 0.97, 0.34), (s * 0.43, 0.75, 0.385), (s * 0.49, 0.52, 0.33), (s * 0.53, 0.3, 0.12), (s * 0.48, 0.25, -0.2)], radius=0.042, material=m_leather, parent=body, sides=8)
        add_torus(f'StrapBuckle{s}', major=0.058, minor=0.018, loc=(s * 0.395, 0.92, 0.385), rot=(0.2, 0, 0), material=m_gold, parent=body, major_segs=14, minor_segs=6)
    # copper pot
    lathe('PackPot', [(0.001, 0.0), (0.15, 0.01), (0.185, 0.08), (0.175, 0.2), (0.14, 0.25), (0.155, 0.3)], loc=(-0.24, 1.28, -0.52), material=m_copper, parent=body, segs=18)
    add_torus('PackPotRim', major=0.15, minor=0.026, loc=(-0.24, 1.59, -0.52), rot=(math.pi / 2, 0, 0), material=m_gold_d, parent=body, major_segs=18, minor_segs=6)
    # golden orb + ring
    add_sphere('PackOrb', r=0.14, loc=(0.25, 1.43, -0.5), material=m_gold, parent=body, segs=20, rings=12)
    add_torus('PackOrbRing', major=0.185, minor=0.02, loc=(0.25, 1.43, -0.5), rot=(0.5, 0.4, 0.2), material=m_gold_d, parent=body, major_segs=22, minor_segs=6)
    # scrolls
    for k, (ox, oy, oz) in enumerate(((-0.02, 1.36, -0.63), (0.07, 1.4, -0.58), (-0.08, 1.33, -0.55))):
        tube(f'Scroll{k}', [(ox - 0.06, oy - 0.12, oz), (ox + 0.06, oy + 0.06, oz + 0.06), (ox + 0.16, oy + 0.24, oz + 0.12)], radius=0.052, material=m_scroll, parent=body, sides=10)
        add_torus(f'ScrollRibbon{k}', major=0.058, minor=0.018, loc=(ox + 0.055, oy + 0.055, oz + 0.055), rot=(0.6, 0.3, 0.2), material=m_ribbon, parent=body, major_segs=12, minor_segs=5)
    # tiny glowing bottles poking out of the pack
    lathe('PackBottleA', [(0.001, 0), (0.065, 0.005), (0.078, 0.04), (0.07, 0.17), (0.035, 0.22), (0.035, 0.27)], loc=(0.42, 1.12, -0.44), material=m_glow_b, parent=body, segs=14)
    add_cyl('PackBottleACork', 0.035, 0.04, 0.06, loc=(0.42, 1.41, -0.44), material=m_scroll, parent=body, segs=10)
    lathe('PackBottleB', [(0.001, 0), (0.06, 0.005), (0.072, 0.04), (0.064, 0.16), (0.032, 0.2), (0.032, 0.25)], loc=(-0.44, 1.16, -0.38), material=m_glow_c, parent=body, segs=14)
    add_cyl('PackBottleBCork', 0.032, 0.036, 0.055, loc=(-0.44, 1.435, -0.38), material=m_scroll, parent=body, segs=10)
    # little pack lantern on a hooked pole
    tube('PackLanternPole', [(0.43, 1.02, -0.55), (0.46, 1.5, -0.58), (0.48, 1.86, -0.55), (0.42, 1.95, -0.42), (0.32, 1.92, -0.34)], radius=[0.03, 0.026, 0.024, 0.022, 0.018], material=m_wood_l, parent=body, sides=8)
    add_cyl('PackLanternChain', 0.015, 0.015, 0.14, loc=(0.32, 1.84, -0.34), material=m_gold_d, parent=body, segs=8)
    add_box('PackLanternGlass', (0.14, 0.17, 0.14), loc=(0.32, 1.68, -0.34), material=m_glow_a, parent=body, bevel_w=0.025)
    for sx in (-1, 1):
        for sz in (-1, 1):
            add_box(f'PackLanternFrame{sx}{sz}', (0.024, 0.2, 0.024), loc=(0.32 + sx * 0.075, 1.68, -0.34 + sz * 0.075), material=m_copper, parent=body, bevel_w=0.006)
    add_cone('PackLanternRoof', 0.135, 0.1, loc=(0.32, 1.815, -0.34), material=m_copper, parent=body, segs=6)
    add_sphere('PackLanternKnob', r=0.03, loc=(0.32, 1.87, -0.34), material=m_gold, parent=body, segs=10, rings=6)
    add_cyl('PackLanternBase', 0.09, 0.095, 0.035, loc=(0.32, 1.577, -0.34), material=m_copper, parent=body, segs=10)

    # ---------- arms (rest geometry hangs straight down, pivots exact)
    def build_arm(side, s):
        arm = node('ArmL' if side == 'L' else 'ArmR', body, loc=(-0.45 if s < 0 else 0.45, 1.0, 0.02))
        add_cyl(f'Sleeve{side}', 0.16, 0.13, 0.5, loc=(0, -0.25, 0), material=m_coat, parent=arm, segs=18)
        add_sphere(f'ShoulderCap{side}', r=0.185, loc=(0, -0.03, 0.0), material=m_coat, parent=arm, segs=18, rings=12, scale=(1.0, 0.85, 1.0))
        add_cyl(f'SleeveCuff{side}', 0.135, 0.185, 0.16, loc=(0, -0.52, 0.0), material=m_lapel, parent=arm, segs=18)
        add_torus(f'CuffPipe{side}', major=0.175, minor=0.026, loc=(0, -0.6, 0.0), rot=(math.pi / 2, 0, 0), material=m_gold, parent=arm, major_segs=18, minor_segs=6)
        add_sphere(f'Hand{side}', r=0.145, loc=(0, -0.675, 0.035), material=m_skin, parent=arm, segs=20, rings=14, scale=(0.95, 0.82, 1.05))
        # three long goblin fingers curling forward, plus thumb
        for k, fx in enumerate((-0.075, 0.0, 0.075)):
            tube(f'Finger{side}{k}', [(fx, -0.735, 0.09), (fx * 1.15, -0.8, 0.2), (fx * 1.1, -0.765, 0.3)], radius=[0.046, 0.04, 0.03], material=m_skin, parent=arm, sides=8)
        tube(f'Thumb{side}', [(-s * 0.11, -0.675, 0.05), (-s * 0.19, -0.695, 0.15), (-s * 0.17, -0.675, 0.23)], radius=[0.05, 0.042, 0.03], material=m_skin, parent=arm, sides=8)
        add_sphere(f'Knuckle{side}', r=0.055, loc=(-s * 0.1, -0.67, 0.07), material=m_skin_l, parent=arm, segs=12, rings=8)
        return arm

    build_arm('L', -1)
    build_arm('R', 1)

    # ---------- head
    head = node('Head', body, loc=(0, 1.48, 0.04))
    add_sphere('Skull', r=0.4, loc=(0, 0.05, 0.0), material=m_skin, parent=head, segs=32, rings=22, scale=(1.02, 0.95, 0.92))
    add_sphere('Jaw', r=0.26, loc=(0, -0.17, 0.15), material=m_skin, parent=head, segs=24, rings=14, scale=(1.08, 0.72, 0.9))
    add_sphere('Chin', r=0.14, loc=(0, -0.34, 0.25), material=m_skin, parent=head, segs=18, rings=10, scale=(1.0, 0.7, 0.8))
    # huge pointed ears (flattened tapered tubes) + inner ear and gold earring
    for s, side in ((-1, 'L'), (1, 'R')):
        ear_pts = [(s * 0.32, 0.02, -0.02), (s * 0.48, 0.07, -0.03), (s * 0.66, 0.16, -0.05), (s * 0.84, 0.26, -0.08), (s * 0.98, 0.32, -0.1)]
        tube(f'Ear{side}', ear_pts, radius=[0.15, 0.185, 0.15, 0.085, 0.016], material=m_skin, parent=head, sides=12, scale=(1, 1, 0.45))
        inner_pts = [(s * 0.4, 0.04, 0.015), (s * 0.54, 0.085, 0.005), (s * 0.68, 0.155, -0.01), (s * 0.8, 0.22, -0.035)]
        tube(f'EarInner{side}', inner_pts, radius=[0.085, 0.115, 0.082, 0.03], material=m_skin_d, parent=head, sides=10, scale=(1, 1, 0.38))
        add_sphere(f'EarBase{side}', r=0.15, loc=(s * 0.37, 0.0, 0.0), material=m_skin, parent=head, segs=16, rings=10, scale=(0.7, 1.1, 0.72))
    add_torus('Earring', major=0.075, minor=0.024, loc=(0.6, -0.085, 0.03), rot=(0, 0, 0.15), material=m_gold, parent=head, major_segs=18, minor_segs=7)
    add_sphere('EarringBead', r=0.035, loc=(0.6, -0.185, 0.035), material=m_glow_c, parent=head, segs=12, rings=8)
    # sly eyes
    for s, side in ((-1, 'L'), (1, 'R')):
        ex, ey, ez = s * 0.17, 0.1, 0.312
        add_sphere(f'EyeWhite{side}', r=0.108, loc=(ex, ey, ez), material=m_eye_w, parent=head, segs=22, rings=14, scale=(1.0, 0.88, 0.48))
        add_sphere(f'Iris{side}', r=0.075, loc=(ex - s * 0.012, ey - 0.004, ez + 0.035), material=m_iris, parent=head, segs=20, rings=12, scale=(0.92, 0.92, 0.42))
        add_sphere(f'Pupil{side}', r=0.038, loc=(ex - s * 0.015, ey - 0.004, ez + 0.06), material=m_pupil, parent=head, segs=16, rings=10, scale=(0.42, 1.42, 0.4))
        add_sphere(f'Glint{side}', r=0.024, loc=(ex - s * 0.015 + 0.03, ey + 0.032, ez + 0.078), material=m_glint, parent=head, segs=10, rings=6, scale=(0.9, 0.9, 0.5))
        # heavy, sly, angled brows
        brow_pts = [(s * 0.36, 0.31, 0.235), (s * 0.24, 0.275, 0.335), (s * 0.11, 0.235, 0.39), (s * 0.035, 0.205, 0.4)]
        tube(f'Brow{side}', brow_pts, radius=[0.03, 0.052, 0.05, 0.026], material=m_skin_d, parent=head, sides=10)
        # lower eyelid bag / smile line
        tube(f'EyeBag{side}', [(s * 0.075, 0.0, 0.39), (s * 0.17, -0.03, 0.385), (s * 0.27, 0.0, 0.335)], radius=[0.014, 0.022, 0.012], material=m_skin_d, parent=head, sides=7)
        # cheek apple + smile crease
        add_sphere(f'Cheek{side}', r=0.115, loc=(s * 0.25, -0.1, 0.3), material=m_skin_l, parent=head, segs=16, rings=10, scale=(1.0, 0.8, 0.5))

    # ---------- Nose node (exact contract pivot) with hooked crimson nose
    nose = node('Nose', head, loc=(0, -0.03, 0.36))
    tube('NoseBridge', [(0, 0.21, -0.04), (0, 0.12, 0.05), (0, 0.015, 0.128)], radius=[0.085, 0.1, 0.135], material=m_nose, parent=nose, sides=16)
    add_sphere('NoseBulb', r=0.175, loc=(0, -0.015, 0.16), material=m_nose, parent=nose, segs=26, rings=16, scale=(0.98, 0.9, 1.12))
    add_sphere('NoseTip', r=0.115, loc=(0, -0.06, 0.245), material=m_nose, parent=nose, segs=22, rings=14, scale=(0.95, 0.86, 1.02))
    add_sphere('NoseShine', r=0.06, loc=(-0.075, 0.065, 0.265), material=m_nose_l, parent=nose, segs=16, rings=10, scale=(0.9, 0.8, 0.55))
    for s in (-1, 1):
        add_sphere(f'Nostril{s}', r=0.042, loc=(s * 0.058, -0.105, 0.275), material=m_mouth, parent=nose, segs=14, rings=8, scale=(1.2, 0.72, 0.5))
        add_sphere(f'NoseWing{s}', r=0.075, loc=(s * 0.125, -0.055, 0.12), material=m_nose, parent=nose, segs=16, rings=10, scale=(0.85, 0.85, 0.85))

    # ---------- wide toothy grin below the nose
    add_sphere('GrinCavity', r=0.21, loc=(0, -0.225, 0.325), material=m_mouth, parent=head, segs=28, rings=14, scale=(1.4, 0.32, 0.24))
    tooth_x = (-0.21, -0.14, -0.07, 0.0, 0.07, 0.14, 0.21)
    for k, tx in enumerate(tooth_x):
        tall = 0.092 if k in (0, 6) else 0.078
        tz = 0.388 - abs(tx) * 0.22
        add_box(f'GrinTooth{k}', (0.058, tall, 0.05), loc=(tx, -0.195 + abs(tx) * 0.075 - (0.018 if k in (0, 6) else 0), tz), rot=(0.08, 0, tx * 0.7), material=m_tooth if k != 4 else m_gold, parent=head, bevel_w=0.016, bevel_seg=2)
    lower = [(-0.26, -0.235, 0.31), (-0.13, -0.3, 0.37), (0, -0.325, 0.395), (0.13, -0.3, 0.37), (0.26, -0.235, 0.31)]
    tube('LowerLip', lower, radius=[0.022, 0.034, 0.038, 0.034, 0.022], material=m_skin_l, parent=head, sides=9)
    upper = [(-0.285, -0.175, 0.29), (-0.17, -0.155, 0.365), (0, -0.15, 0.39), (0.17, -0.155, 0.365), (0.285, -0.175, 0.29)]
    tube('UpperLip', upper, radius=[0.018, 0.026, 0.03, 0.026, 0.018], material=m_skin_d, parent=head, sides=8)
    for s in (-1, 1):
        add_sphere(f'SmileCorner{s}', r=0.045, loc=(s * 0.3, -0.18, 0.285), material=m_skin_d, parent=head, segs=14, rings=8, scale=(0.7, 0.9, 0.5))
        tube(f'SmileLine{s}', [(s * 0.31, -0.16, 0.285), (s * 0.345, -0.085, 0.29), (s * 0.335, -0.01, 0.29)], radius=[0.02, 0.022, 0.008], material=m_skin_d, parent=head, sides=7)
    # chin tuft / little pointed goatee
    for k, (ox, ln) in enumerate(((-0.045, 0.2), (0.045, 0.2), (0.0, 0.26))):
        tube(f'Goatee{k}', [(ox * 0.6, -0.39, 0.27), (ox, -0.46, 0.32), (ox * 1.4, -0.39 - ln, 0.28), (ox * 1.2, -0.44 - ln, 0.2)], radius=[0.055, 0.05, 0.032, 0.008], material=mat('Nib_Goatee', '#5a3a2a', roughness=0.55), parent=head, sides=8)

    # ---------- tilted crimson fez with gold band, star and tassel
    cap = node('Cap', head, loc=(0.045, 0.35, -0.02), rot=(0.06, 0.02, -0.18))
    lathe('Fez', [(0.001, 0.0), (0.345, 0.0), (0.375, 0.03), (0.365, 0.4), (0.345, 0.5), (0.24, 0.54), (0.12, 0.58), (0.001, 0.6)], material=m_cap, parent=cap, segs=28)
    add_cyl('FezBand', 0.378, 0.385, 0.085, loc=(0, 0.055, 0), material=m_gold, parent=cap, segs=28, bevel_w=0.012)
    add_torus('FezBandTrim', major=0.38, minor=0.022, loc=(0, 0.105, 0), rot=(math.pi / 2, 0, 0), material=m_gold_d, parent=cap, major_segs=28, minor_segs=6)
    star('FezStar', 5, 0.115, 0.05, 0.04, loc=(0, 0.17, 0.365), material=m_gold, parent=cap)
    add_sphere('FezStarGem', r=0.038, loc=(0, 0.17, 0.395), material=m_glow_c, parent=cap, segs=12, rings=8, scale=(1, 1, 0.5))
    # tassel cord and fringed end
    tube('TasselCord', [(0, 0.6, 0), (0.06, 0.68, 0.0), (0.22, 0.66, 0.01), (0.34, 0.55, 0.02), (0.4, 0.4, 0.02)], radius=[0.026, 0.03, 0.028, 0.026, 0.022], material=m_gold, parent=cap, sides=9)
    add_sphere('TasselKnot', r=0.062, loc=(0.41, 0.37, 0.02), material=m_gold_d, parent=cap, segs=14, rings=10)
    for k in range(5):
        a = k / 5 * TAU
        add_cone(f'TasselFrill{k}', 0.028, 0.15, loc=(0.41 + COS(a) * 0.03, 0.29, 0.02 + SIN(a) * 0.03), rot=(math.pi, 0, 0), material=m_gold, parent=cap, segs=6)
    # jaunty feather tucked into the band
    feather = mat('Nib_Feather', '#f1e3c4', roughness=0.5)
    tube('Feather', [(0.22, 0.12, 0.26), (0.4, 0.32, 0.25), (0.56, 0.58, 0.18), (0.62, 0.8, 0.1)], radius=[0.022, 0.05, 0.062, 0.012], material=feather, parent=cap, sides=8, scale=(1, 1, 0.45))
    tube('FeatherRib', [(0.22, 0.12, 0.29), (0.4, 0.32, 0.28), (0.56, 0.58, 0.21), (0.62, 0.8, 0.13)], radius=[0.01, 0.012, 0.011, 0.005], material=m_gold_d, parent=cap, sides=6)

    report('Nib', root, required=('NibRoot', 'Body', 'Head', 'ArmL', 'ArmR', 'Nose'))
    export_glb('nib.glb', root)
    check_glb('nib.glb', ['NibRoot', 'Body', 'Head', 'ArmL', 'ArmR', 'Nose'])


# ==== APPEND_NIB ====
# ====================================================================== NIB'S HONEST STALL
BOTTLE_SHAPES = [
    [(0.001, 0.0), (0.075, 0.004), (0.115, 0.03), (0.13, 0.1), (0.118, 0.19), (0.07, 0.255), (0.042, 0.29), (0.042, 0.36)],
    [(0.001, 0.0), (0.082, 0.004), (0.09, 0.03), (0.085, 0.25), (0.05, 0.3), (0.046, 0.39)],
    [(0.001, 0.0), (0.07, 0.004), (0.105, 0.035), (0.14, 0.12), (0.11, 0.21), (0.055, 0.265), (0.04, 0.31), (0.04, 0.37)],
    [(0.001, 0.0), (0.11, 0.004), (0.125, 0.04), (0.125, 0.2), (0.082, 0.245), (0.085, 0.27)],
    [(0.001, 0.0), (0.06, 0.004), (0.06, 0.12), (0.028, 0.2), (0.03, 0.32)],
]


def build_stall():
    fresh()
    root = node('StallRoot')

    m_wood = mat('Stall_Walnut', '#5b3525', roughness=0.5)
    m_wood_l = mat('Stall_WalnutLight', '#7d4b2d', roughness=0.46)
    m_wood_d = mat('Stall_WoodDark', '#2f1c1c', roughness=0.56)
    m_carved = mat('Stall_Carved', '#9a6238', roughness=0.42)
    m_crimson = mat('Stall_Crimson', '#b5213c', roughness=0.55)
    m_crimson_d = mat('Stall_CrimsonDeep', '#7c132c', roughness=0.58)
    m_gold_cloth = mat('Stall_GoldCloth', '#f2be58', roughness=0.52)
    m_gold = mat('Stall_Gold', '#ffd166', metallic=0.72, roughness=0.25)
    m_gold_d = mat('Stall_GoldDeep', '#c68a2c', metallic=0.66, roughness=0.3)
    m_brass = mat('Stall_Brass', '#d6a24a', metallic=0.64, roughness=0.28)
    m_cream = mat('Stall_Cream', '#f2e4c4', roughness=0.54)
    m_cork = mat('Stall_Cork', '#b98a55', roughness=0.72)
    m_iron = mat('Stall_Iron', '#2d2b4a', metallic=0.5, roughness=0.4)
    m_glint = mat('Stall_Glint', '#fff8e6', roughness=0.2, emission='#fff2cc', emission_strength=0.5)
    m_copper = mat('Stall_Copper', '#c9733f', metallic=0.58, roughness=0.3)
    m_ember = mat('Stall_Ember', '#ffcf6a', roughness=0.25, emission='#ffb347', emission_strength=2.4)
    jewels = {
        'rose': mat('Stall_JewelRose', '#ff6b81', roughness=0.22, emission='#ff4f6e', emission_strength=1.5),
        'sapphire': mat('Stall_JewelSapphire', '#6fb8ff', roughness=0.22, emission='#3d8dff', emission_strength=1.5),
        'acid': mat('Stall_JewelAcid', '#c6ff55', roughness=0.22, emission='#9bf02e', emission_strength=1.45),
        'amber': mat('Stall_JewelAmber', '#ffd166', roughness=0.22, emission='#ffb02e', emission_strength=1.5),
        'violet': mat('Stall_JewelViolet', '#c99bff', roughness=0.22, emission='#9b5cff', emission_strength=1.5),
        'teal': mat('Stall_JewelTeal', '#5ef0dc', roughness=0.22, emission='#1fd0ba', emission_strength=1.4),
        'pearl': mat('Stall_JewelPearl', '#fff2dc', roughness=0.24, emission='#ffe7ba', emission_strength=1.2),
    }

    def potion(name, x, y, z, jkey, shape=0, s=1.0, parent=root, cork=True):
        prof = [(r * s, h * s) for r, h in BOTTLE_SHAPES[shape]]
        lathe(name, prof, loc=(x, y, z), material=jewels[jkey], parent=parent, segs=14)
        top = prof[-1][1]
        nr = prof[-1][0]
        if cork:
            add_cyl(name + '_Cork', nr * 0.82, nr * 0.98, 0.065 * s, loc=(x, y + top + 0.022 * s, z), material=m_cork, parent=parent, segs=10)
            add_sphere(name + '_CorkTop', r=nr * 0.86, loc=(x, y + top + 0.058 * s, z), material=m_cork, parent=parent, segs=10, rings=6, scale=(1, 0.6, 1))
        hr = prof[2][0] * 0.8
        hy = y + prof[min(3, len(prof) - 1)][1] * 0.9
        add_sphere(name + '_Shine', r=0.026 * s, loc=(x - hr * 0.88, hy, z + hr * 0.86), material=m_glint, parent=parent, segs=8, rings=6, scale=(0.6, 1.9, 0.5))

    def turned_post(name, x, z, y0, y1, r=0.1):
        L = y1 - y0
        prof = [(1.38 * r, 0), (1.38 * r, 0.08), (1.02 * r, 0.12), (0.8 * r, 0.18), (0.76 * r, 0.34), (1.12 * r, 0.43),
                (0.98 * r, 0.52), (0.76 * r, 0.6), (0.68 * r, L * 0.64), (0.64 * r, L * 0.72), (0.72 * r, L * 0.82),
                (0.94 * r, L * 0.88), (1.02 * r, L * 0.94), (0.86 * r, L * 0.975), (0.7 * r, L + 0.03), (0.001, L + 0.03)]
        lathe(name, prof, loc=(x, y0, z), material=m_wood_d, parent=root, segs=14, sharp_deg=52)
        for by, br in ((0.085, 1.4 * r), (L * 0.52, 0.99 * r), (L * 0.885, 0.97 * r)):
            add_cyl(name + f'_Ring{by:.2f}', br * 1.06, br * 1.06, 0.045, loc=(x, y0 + by, z), material=m_gold, parent=root, segs=14, bevel_w=0.012)
        add_sphere(name + '_Cap', r=0.07, loc=(x, y1 + 0.09, z), material=m_gold, parent=root, segs=14, rings=8, scale=(1, 1.15, 1))

    # ---------- back board, shelves, counter
    add_box('BackBoard', (3.28, 1.78, 0.09), loc=(0, 1.93, -0.71), material=m_wood_d, parent=root, bevel_w=0.035)
    for i, sx in enumerate((-1.0, 0.0, 1.0)):
        add_box(f'BackPanelInset{i}', (0.82, 1.5, 0.05), loc=(sx, 1.93, -0.655), material=m_wood, parent=root, bevel_w=0.03)
        for k in range(3):
            add_torus(f'BackPanelRing{i}{k}', major=0.2, minor=0.018, loc=(sx, 1.48 + k * 0.46, -0.625), material=m_gold_d, parent=root, major_segs=20, minor_segs=5)
    for k, sy in enumerate((1.56, 2.02, 2.46)):
        add_box(f'Shelf{k}', (3.2, 0.065, 0.34), loc=(0, sy, -0.55), material=m_wood_l, parent=root, bevel_w=0.018)
        add_box(f'ShelfTrim{k}', (3.22, 0.05, 0.05), loc=(0, sy - 0.045, -0.385), material=m_gold_d, parent=root, bevel_w=0.012)
    for sx in (-1.6, 1.6):
        add_box(f'ShelfUpright{sx}', (0.1, 1.85, 0.14), loc=(sx, 1.9, -0.63), material=m_wood_l, parent=root, bevel_w=0.022)

    # counter body
    add_box('CounterBody', (3.2, 0.9, 1.04), loc=(0, 0.56, 0.085), material=m_wood, parent=root, bevel_w=0.055, bevel_seg=3)
    add_box('CounterSkirt', (3.28, 0.2, 1.12), loc=(0, 0.16, 0.085), material=m_wood_d, parent=root, bevel_w=0.035)
    add_box('CounterTop', (3.5, 0.13, 1.26), loc=(0, 1.035, 0.11), material=m_wood_l, parent=root, bevel_w=0.045, bevel_seg=3)
    add_box('CounterTopLip', (3.52, 0.055, 0.07), loc=(0, 1.035, 0.735), material=m_gold_d, parent=root, bevel_w=0.018)
    for i, px in enumerate((-1.06, 0.0, 1.06)):
        add_box(f'FrontPanel{i}', (0.9, 0.56, 0.06), loc=(px, 0.56, 0.6), material=m_wood_l, parent=root, bevel_w=0.04, bevel_seg=2)
        add_box(f'FrontInset{i}', (0.72, 0.4, 0.05), loc=(px, 0.56, 0.625), material=m_carved, parent=root, bevel_w=0.03)
        add_torus(f'FrontRosette{i}', major=0.135, minor=0.024, loc=(px, 0.56, 0.66), material=m_gold, parent=root, major_segs=22, minor_segs=6)
        star(f'FrontStar{i}', 5, 0.095, 0.042, 0.035, loc=(px, 0.56, 0.675), material=m_gold if i != 1 else m_glint, parent=root)
        for sx in (-1, 1):
            tube(f'FrontSwirl{i}{sx}', [(px + sx * 0.18, 0.56, 0.66), (px + sx * 0.25, 0.645, 0.66), (px + sx * 0.32, 0.6, 0.66), (px + sx * 0.31, 0.52, 0.66)], radius=[0.022, 0.026, 0.022, 0.01], material=m_gold_d, parent=root, sides=7)
    for sx in (-1, 1):
        add_box(f'Pilaster{sx}', (0.15, 0.86, 0.1), loc=(sx * 1.55, 0.56, 0.63), material=m_wood_d, parent=root, bevel_w=0.025)
        add_cyl(f'PilasterBase{sx}', 0.095, 0.105, 0.09, loc=(sx * 1.55, 0.16, 0.63), material=m_gold, parent=root, segs=12, bevel_w=0.015)
        add_cyl(f'PilasterCap{sx}', 0.105, 0.095, 0.08, loc=(sx * 1.55, 0.96, 0.63), material=m_gold, parent=root, segs=12, bevel_w=0.015)
    # crimson cloth runner with gold band, scallops and tassels
    add_box('RunnerCloth', (1.32, 0.34, 0.055), loc=(0, 0.855, 0.665), material=m_crimson, parent=root, bevel_w=0.025)
    add_box('RunnerBand', (1.34, 0.06, 0.065), loc=(0, 0.975, 0.672), material=m_gold, parent=root, bevel_w=0.015)
    for k, cx in enumerate((-0.44, 0.0, 0.44)):
        add_sphere(f'RunnerScallop{k}', r=0.15, loc=(cx, 0.7, 0.675), material=m_crimson, parent=root, segs=18, rings=10, scale=(1.35, 0.66, 0.3))
        add_sphere(f'RunnerScallopTrim{k}', r=0.155, loc=(cx, 0.665, 0.672), material=m_gold, parent=root, segs=18, rings=10, scale=(1.22, 0.28, 0.24))
        add_sphere(f'RunnerDrop{k}', r=0.045, loc=(cx, 0.585, 0.685), material=m_gold, parent=root, segs=12, rings=8)
    for sx in (-1, 1):
        tube(f'TasselCordR{sx}', [(sx * 0.65, 0.91, 0.67), (sx * 0.69, 0.8, 0.685), (sx * 0.7, 0.7, 0.69)], radius=[0.022, 0.024, 0.022], material=m_gold, parent=root, sides=7)
        add_sphere(f'TasselKnotR{sx}', r=0.05, loc=(sx * 0.7, 0.67, 0.69), material=m_gold_d, parent=root, segs=12, rings=8)
        add_cone(f'TasselR{sx}', 0.055, 0.19, loc=(sx * 0.7, 0.555, 0.69), rot=(math.pi, 0, 0), material=m_gold, parent=root, segs=8)

    # ---------- posts, beams and the grand awning
    for sx in (-1, 1):
        turned_post(f'PostFront{sx}', sx * 1.72, 1.32, 0.0, 2.72, 0.105)
        turned_post(f'PostBack{sx}', sx * 1.72, -0.62, 0.0, 3.04, 0.11)
        # top spikes & braces
        add_cone(f'FinialFront{sx}', 0.07, 0.26, loc=(sx * 1.72, 2.98, 1.32), material=m_gold, parent=root, segs=8)
        add_cone(f'FinialBack{sx}', 0.08, 0.3, loc=(sx * 1.72, 3.28, -0.62), material=m_gold, parent=root, segs=8)
        add_sphere(f'FinialBackBead{sx}', r=0.055, loc=(sx * 1.72, 3.42, -0.62), material=m_glint, parent=root, segs=12, rings=8)
        tube(f'FrontBrace{sx}', [(sx * 1.72, 2.52, 1.25), (sx * 1.56, 2.64, 1.3), (sx * 1.38, 2.72, 1.33)], radius=[0.05, 0.055, 0.035], material=m_wood_d, parent=root, sides=8)
        add_sphere(f'FrontBraceTip{sx}', r=0.06, loc=(sx * 1.38, 2.73, 1.33), material=m_gold, parent=root, segs=12, rings=8)
        tube(f'BackBrace{sx}', [(sx * 1.72, 2.78, -0.62), (sx * 1.49, 2.95, -0.6), (sx * 1.28, 3.05, -0.56)], radius=[0.05, 0.055, 0.035], material=m_wood_d, parent=root, sides=8)
    # front-beam, ridge beam, rafters
    add_box('FrontBeam', (3.6, 0.12, 0.14), loc=(0, 2.75, 1.3), material=m_wood_d, parent=root, bevel_w=0.03)
    add_box('FrontBeamGold', (3.62, 0.04, 0.155), loc=(0, 2.71, 1.3), material=m_gold, parent=root, bevel_w=0.012)
    add_box('BackBeam', (3.6, 0.12, 0.14), loc=(0, 3.06, -0.62), material=m_wood_d, parent=root, bevel_w=0.03)
    for sx in (-1.72, -0.58, 0.58, 1.72):
        add_box(f'Rafter{sx}', (0.065, 0.075, 2.32), loc=(sx, 2.93, 0.32), rot=(0.152, 0, 0), material=m_wood_d, parent=root, bevel_w=0.018)
    # striped awning: 11 alternating panels, gently bowed at the edges (built on the slope)
    NS = 11
    SW = 3.96 / NS
    rx = 0.152
    for i in range(NS):
        x = -1.98 + (i + 0.5) * SW
        c = m_crimson if i % 2 == 0 else m_gold_cloth
        add_box(f'AwningStripe{i}', (SW - 0.006, 0.055, 2.34), loc=(x, 2.975, 0.315), rot=(rx, 0, 0), material=c, parent=root, bevel_w=0.016, bevel_seg=1)
        # front valance tab, safely above the JS sign (sign top y=2.56)
        add_box(f'Valance{i}', (SW - 0.02, 0.17, 0.05), loc=(x, 2.745, 1.475), rot=(0.07, 0, 0), material=c, parent=root, bevel_w=0.012)
        add_sphere(f'ValanceRound{i}', r=SW * 0.46, loc=(x, 2.662, 1.478), material=c, parent=root, segs=14, rings=8, scale=(1.0, 0.5, 0.22))
        add_sphere(f'ValanceBead{i}', r=0.032, loc=(x + SW * 0.5 if i < NS - 1 else x + SW * 0.47, 2.645, 1.5), material=m_gold, parent=root, segs=10, rings=6)
        # thin side piping between panels
    add_box('AwningFrontTrim', (3.99, 0.05, 0.075), loc=(0, 2.81, 1.475), material=m_gold, parent=root, bevel_w=0.016)
    add_box('AwningBackCrest', (3.99, 0.07, 0.1), loc=(0, 3.155, -0.82), material=m_wood_d, parent=root, bevel_w=0.02)
    for i in range(NS + 1):
        x = -1.98 + i * SW
        add_sphere(f'ValanceBeadTop{i}', r=0.038, loc=(x, 2.812, 1.48), material=m_gold, parent=root, segs=10, rings=6)

    # crescent-and-star crestfinial above the back ridge
    add_cyl('CrestPost', 0.05, 0.065, 0.46, loc=(0, 3.3, -0.82), material=m_wood_d, parent=root, segs=10, bevel_w=0.012)
    add_cyl('CrestPostGold', 0.07, 0.075, 0.08, loc=(0, 3.22, -0.82), material=m_gold, parent=root, segs=12, bevel_w=0.015)
    add_torus('CrestCrescent', major=0.22, minor=0.052, loc=(0, 3.6, -0.8), rot=(0, 0, 0.55), start=0.4, arc=4.4, material=m_gold, parent=root, major_segs=26, minor_segs=8)
    star('CrestStar', 6, 0.115, 0.05, 0.045, loc=(0.0, 3.61, -0.79), material=m_glint, parent=root)
    add_sphere('CrestGem', r=0.06, loc=(0.0, 3.61, -0.76), material=jewels['violet'], parent=root, segs=14, rings=8, scale=(1, 1, 0.55))

    # ---------- back-shelf apothecary rows
    top_row = [(-1.3, 'violet', 0, 0.92), (-0.68, 'sapphire', 2, 0.9), (0.0, 'amber', 1, 1.0), (0.68, 'rose', 0, 0.92), (1.3, 'acid', 2, 0.9)]
    for i, (x, j, sh, s) in enumerate(top_row):
        potion(f'TopBottle{i}', x, 2.49, -0.51, j, sh, s)
    mid_row = [(-1.38, 'teal', 1, 0.82), (-0.86, 'rose', 4, 0.9), (-0.3, 'pearl', 2, 0.82), (0.3, 'sapphire', 0, 0.82), (0.86, 'amber', 3, 0.85), (1.38, 'violet', 1, 0.82)]
    for i, (x, j, sh, s) in enumerate(mid_row):
        potion(f'MidBottle{i}', x, 2.055, -0.51, j, sh, s)
    low_row = [(-1.25, 'acid', 3, 0.9), (-0.65, 'rose', 2, 0.85), (0.65, 'sapphire', 2, 0.85), (1.25, 'amber', 3, 0.9)]
    for i, (x, j, sh, s) in enumerate(low_row):
        potion(f'LowBottle{i}', x, 1.595, -0.51, j, sh, s)
    # glowing scrying orb on a gold claw stand (focal point above the sign line)
    add_cyl('OrbStand', 0.13, 0.18, 0.07, loc=(0, 2.5, -0.52), material=m_gold_d, parent=root, segs=14, bevel_w=0.015)
    for k in range(4):
        a = k / 4 * TAU + 0.4
        tube(f'OrbClaw{k}', [(COS(a) * 0.1, 2.54, -0.52 + SIN(a) * 0.1), (COS(a) * 0.15, 2.61, -0.52 + SIN(a) * 0.15), (COS(a) * 0.09, 2.68, -0.52 + SIN(a) * 0.09)], radius=[0.022, 0.018, 0.01], material=m_gold, parent=root, sides=7)
    add_sphere('ScryingOrb', r=0.17, loc=(0, 2.72, -0.52), material=jewels['violet'], parent=root, segs=26, rings=16)
    add_sphere('ScryingOrbCore', r=0.1, loc=(0, 2.72, -0.52), material=m_glint, parent=root, segs=18, rings=10, scale=(0.8, 0.8, 0.8))
    add_torus('ScryingOrbRing', major=0.23, minor=0.018, loc=(0, 2.72, -0.52), rot=(0.4, 0.2, 0.1), material=m_gold, parent=root, major_segs=24, minor_segs=5)

    # ---------- counter: potion tray, coin chest, scales, scrolls, lantern
    add_box('PotionTray', (0.78, 0.055, 0.42), loc=(-1.02, 1.13, 0.28), material=m_wood_d, parent=root, bevel_w=0.025)
    add_box('PotionTrayRim', (0.82, 0.035, 0.46), loc=(-1.02, 1.16, 0.28), material=m_gold_d, parent=root, bevel_w=0.012)
    for i, (x, j) in enumerate(((-1.24, 'rose'), (-1.02, 'sapphire'), (-0.8, 'acid'))):
        potion(f'TrayVial{i}', x, 1.16, 0.28, j, 4, 0.72)
    # coin chest
    add_box('CoinChest', (0.54, 0.27, 0.36), loc=(0.52, 1.23, 0.24), material=m_wood_d, parent=root, bevel_w=0.035)
    add_box('CoinChestLid', (0.56, 0.09, 0.38), loc=(0.52, 1.39, 0.16), rot=(-0.5, 0, 0), material=m_wood_l, parent=root, bevel_w=0.03)
    for sx in (-1, 1):
        add_box(f'CoinChestBand{sx}', (0.045, 0.3, 0.39), loc=(0.52 + sx * 0.19, 1.23, 0.24), material=m_gold_d, parent=root, bevel_w=0.012)
    add_box('CoinChestLock', (0.09, 0.11, 0.04), loc=(0.52, 1.25, 0.435), material=m_gold, parent=root, bevel_w=0.018)
    for i in range(7):
        cx = 0.4 + (i % 4) * 0.075
        cy = 1.4 + (i // 4) * 0.035
        add_cyl(f'ChestCoin{i}', 0.055, 0.055, 0.022, loc=(cx, cy, 0.26 + (i % 2) * 0.04), rot=(0.1, 0, i * 0.3), material=m_gold, parent=root, segs=14, bevel_w=0.006)
    for i in range(4):
        add_cyl(f'CounterCoin{i}', 0.05, 0.05, 0.02, loc=(0.12 + i * 0.07, 1.115, 0.5 + (i % 2) * 0.06), rot=(0, 0, i * 0.4), material=m_gold, parent=root, segs=14, bevel_w=0.005)
    # brass balance scale
    add_cyl('ScaleBase', 0.16, 0.2, 0.06, loc=(1.08, 1.13, 0.02), material=m_brass, parent=root, segs=16, bevel_w=0.015)
    add_cyl('ScalePost', 0.025, 0.035, 0.62, loc=(1.08, 1.45, 0.02), material=m_brass, parent=root, segs=10)
    add_sphere('ScaleFinial', r=0.055, loc=(1.08, 1.79, 0.02), material=m_gold, parent=root, segs=12, rings=8)
    add_box('ScaleBeam', (0.66, 0.035, 0.04), loc=(1.08, 1.73, 0.02), rot=(0, 0, 0.055), material=m_gold, parent=root, bevel_w=0.012)
    for s in (-1, 1):
        ex = 1.08 + s * 0.3
        ey = 1.73 + s * 0.016
        tube(f'ScaleChain{s}', [(ex, ey, 0.02), (ex, ey - 0.15, 0.02), (ex, ey - 0.28, 0.02)], radius=[0.008, 0.008, 0.008], material=m_gold_d, parent=root, sides=5)
        lathe(f'ScalePan{s}', [(0.001, 0), (0.09, 0.006), (0.13, 0.03), (0.135, 0.055)], loc=(ex, ey - 0.34, 0.02), material=m_brass, parent=root, segs=16)
        add_torus(f'ScalePanRim{s}', major=0.13, minor=0.012, loc=(ex, ey - 0.285, 0.02), rot=(math.pi / 2, 0, 0), material=m_gold, parent=root, major_segs=18, minor_segs=5)
        add_sphere(f'ScaleWeight{s}', r=0.045, loc=(ex, ey - 0.29, 0.02), material=m_gold_d, parent=root, segs=12, rings=8, scale=(1, 0.7, 1))
    # scroll bundle & maps
    for i, (x, z, ry) in enumerate(((-1.32, -0.05, 0.15), (-1.24, 0.02, -0.1), (-1.36, 0.08, 0.35))):
        tube(f'CounterScroll{i}', [(x - 0.12, 1.13, z), (x + 0.05, 1.16, z + 0.02), (x + 0.2, 1.14, z + 0.04)], radius=0.055, material=m_cream, parent=root, sides=10)
        add_torus(f'CounterScrollBand{i}', major=0.06, minor=0.018, loc=(x + 0.02, 1.15, z + 0.01), rot=(0.2, 0.4, 0.2), material=m_crimson, parent=root, major_segs=12, minor_segs=5)
    # little counter lantern
    add_cyl('CounterLanternBase', 0.1, 0.12, 0.04, loc=(1.4, 1.12, 0.48), material=m_brass, parent=root, segs=12, bevel_w=0.01)
    add_box('CounterLanternGlass', (0.16, 0.2, 0.16), loc=(1.4, 1.25, 0.48), material=m_ember, parent=root, bevel_w=0.025)
    for sx in (-1, 1):
        for sz in (-1, 1):
            add_box(f'CounterLanternFrame{sx}{sz}', (0.022, 0.24, 0.022), loc=(1.4 + sx * 0.085, 1.25, 0.48 + sz * 0.085), material=m_brass, parent=root, bevel_w=0.005)
    add_cone('CounterLanternRoof', 0.15, 0.11, loc=(1.4, 1.39, 0.48), material=m_brass, parent=root, segs=6)
    add_torus('CounterLanternHandle', major=0.075, minor=0.014, loc=(1.4, 1.47, 0.48), rot=(math.pi / 2, 0, 0), material=m_gold, parent=root, major_segs=16, minor_segs=5)

    # ---------- hanging charms & bell (kept clear of the JS sign area)
    for s in (-1, 1):
        for k, (ox, drop) in enumerate(((0.0, 0.28), (0.18, 0.42))):
            hx = s * (1.42 + ox)
            top = 2.72
            tube(f'CharmString{s}{k}', [(hx, top, 1.38), (hx + s * 0.01, top - drop * 0.5, 1.39), (hx + s * 0.02, top - drop, 1.4)], radius=[0.009, 0.008, 0.007], material=m_gold_d, parent=root, sides=5)
            if k == 0:
                star(f'CharmStar{s}{k}', 5, 0.085, 0.036, 0.03, loc=(hx + s * 0.02, top - drop - 0.06, 1.4), material=m_gold, parent=root)
                add_sphere(f'CharmStarGem{s}{k}', r=0.025, loc=(hx + s * 0.02, top - drop - 0.06, 1.425), material=jewels['teal'], parent=root, segs=10, rings=6)
            else:
                add_torus(f'CharmMoon{s}{k}', major=0.075, minor=0.02, loc=(hx + s * 0.02, top - drop - 0.05, 1.4), rot=(0, 0, 0.5), start=0.4, arc=4.2, material=m_gold, parent=root, major_segs=16, minor_segs=5)
                add_sphere(f'CharmMoonBead{s}{k}', r=0.028, loc=(hx + s * 0.02, top - drop - 0.14, 1.4), material=m_glint, parent=root, segs=10, rings=6)
    # shop bell under the front-left awning
    tube('ShopBellString', [(-1.48, 2.72, 1.45), (-1.48, 2.62, 1.45), (-1.48, 2.54, 1.45)], radius=0.01, material=m_gold_d, parent=root, sides=5)
    lathe('ShopBell', [(0.001, 0.0), (0.06, 0.02), (0.1, 0.08), (0.12, 0.16), (0.13, 0.18)], loc=(-1.48, 2.35, 1.45), material=m_brass, parent=root, segs=16)
    add_sphere('ShopBellClapper', r=0.03, loc=(-1.48, 2.33, 1.45), material=m_gold_d, parent=root, segs=10, rings=6)

    # ---------- side clutter: crate and barrel on the right
    add_box('SideCrate', (0.66, 0.64, 0.62), loc=(1.98, 0.33, 0.02), rot=(0, 0.18, 0), material=m_wood, parent=root, bevel_w=0.045)
    for sx in (-1, 1):
        add_box(f'CrateBrace{sx}', (0.075, 0.68, 0.66), loc=(1.98 + sx * 0.29, 0.33, 0.02), rot=(0, 0.18, 0), material=m_wood_d, parent=root, bevel_w=0.018)
    add_box('CrateBandTop', (0.7, 0.07, 0.66), loc=(1.98, 0.62, 0.02), rot=(0, 0.18, 0), material=m_wood_d, parent=root, bevel_w=0.015)
    add_box('CrateBandBottom', (0.7, 0.07, 0.66), loc=(1.98, 0.08, 0.02), rot=(0, 0.18, 0), material=m_wood_d, parent=root, bevel_w=0.015)
    for i in range(4):
        add_sphere(f'CrateNail{i}', r=0.022, loc=(1.98 + (-1 if i % 2 else 1) * 0.3, 0.12 + (i // 2) * 0.44, 0.34), material=m_gold, parent=root, segs=8, rings=6)
    lathe('SideBarrel', [(0.001, 0), (0.24, 0.01), (0.3, 0.12), (0.32, 0.3), (0.3, 0.48), (0.24, 0.58), (0.001, 0.59)], loc=(1.92, 0.0, 0.72), material=m_wood, parent=root, segs=18)
    for by in (0.12, 0.3, 0.48):
        add_torus(f'BarrelHoop{by}', major=0.305, minor=0.02, loc=(1.92, by, 0.72), rot=(math.pi / 2, 0, 0), material=m_iron, parent=root, major_segs=20, minor_segs=5)
    add_cyl('BarrelLid', 0.23, 0.24, 0.035, loc=(1.92, 0.6, 0.72), material=m_wood_l, parent=root, segs=16, bevel_w=0.01)
    # a couple of glowing jars on the barrel lid
    potion('BarrelJarA', 1.82, 0.62, 0.7, 'teal', 3, 0.7)
    potion('BarrelJarB', 2.0, 0.62, 0.76, 'rose', 3, 0.62)

    report('Stall', root, required=('StallRoot',))
    export_glb('stall.glb', root)
    check_glb('stall.glb', ['StallRoot'])


# ==== APPEND_STALL ====


# ==== APPEND_STALL ====
if __name__ == '__main__':
    build_moon()
    build_nib()
    build_stall()
    print('CAST BUILD COMPLETE')

