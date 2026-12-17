"""Build the luminous garden kit for Realm Tournament (island, lantern, moonflower, three trees)."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import bmesh
from mathutils import Vector

TAU = math.tau
rnd = random.Random(7719)


def lumpy_ico(name, scale, loc, material, parent, seed=1, subdiv=2, rough=0.15, rot=(0, 0, 0), smooth=True, sharp_deg=180.0):
    """Deformed icosphere. scale is in Three local XYZ, unit radius."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0)
    bm.verts.index_update()
    verts = []
    for v in bm.verts:
        x, y, z = v.co.x, v.co.z, -v.co.y
        f = 1.0 + rough * (
            math.sin(x * 3.1 + seed * 1.3) * 0.45 +
            math.sin(y * 4.3 + seed * 2.1) * 0.30 +
            math.sin(z * 3.7 + seed * 0.7) * 0.40 +
            math.sin((x + z) * 5.1 + seed * 0.9) * 0.22)
        verts.append((x * f * scale[0], y * f * scale[1], z * f * scale[2]))
    faces = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    return mesh_from_verts(name, verts, faces, material, parent=parent, loc=loc, rot=rot, smooth=smooth, sharp_deg=sharp_deg)


def blade_at(name, length, width, thick, material, parent=None, origin=(0, 0, 0), heading=0.0, tilt=0.0,
             bend=0.10, tip=0.0, twist=0.0, subdiv=2, base_at_origin=True):
    """A pointed leaf/petal/frond blade extending along a horizontal direction (heading), tilted around X.
    Positive tilt droops the tip; negative tilt lifts it. bend/tip are fractions of length."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0)
    bm.verts.index_update()
    ct, st = math.cos(tilt), math.sin(tilt)
    ch, sh = math.cos(heading), math.sin(heading)
    ox, oy, oz = origin
    verts = []
    for v in bm.verts:
        sx, sy, sz = v.co.x, v.co.z, -v.co.y
        t = (sz + 1.0) * 0.5
        prof = max(0.0, math.sin(math.pi * (t ** 0.82))) ** 0.72
        prof *= (1.0 - 0.18 * t)
        x = sx * width * 0.5 * prof
        y = sy * thick * 0.5 * prof
        z = (t if base_at_origin else (t - 0.5)) * length
        cy = bend * math.sin(math.pi * t) * length + tip * (t ** 2.2) * length
        y += cy
        if twist:
            a = twist * t
            x, y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
        y1 = y * ct - z * st
        z1 = y * st + z * ct
        x2 = x * ch + z1 * sh
        z2 = -x * sh + z1 * ch
        verts.append((x2 + ox, y1 + oy, z2 + oz))
    faces = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    return mesh_from_verts(name, verts, faces, material, parent=parent, smooth=True, sharp_deg=180.0)


def octa(name, rx, ry, rz, loc, rot, material, parent):
    """Faceted crystal octahedron, long axis along Three Y."""
    verts = [(0, ry, 0), (0, -ry, 0), (rx, 0, 0), (0, 0, rz), (-rx, 0, 0), (0, 0, -rz)]
    faces = [(0, 2, 3), (0, 3, 4), (0, 4, 5), (0, 5, 2), (1, 3, 2), (1, 4, 3), (1, 5, 4), (1, 2, 5)]
    return mesh_from_verts(name, verts, faces, material, parent=parent, loc=loc, rot=rot, smooth=False, flat=True)


def taper_pts(pts, r0, r1):
    n = len(pts)
    return [r0 + (r1 - r0) * (i / max(1, n - 1)) for i in range(n)]


def bounds_report(tag):
    bpy.context.view_layer.update()
    mn = [1e9, 1e9, 1e9]; mx = [-1e9, -1e9, -1e9]; tris = 0; names = []
    for o in bpy.data.objects:
        if o.type != 'MESH':
            continue
        names.append(o.name)
        me = o.data
        me.calc_loop_triangles()
        tris += len(me.loop_triangles)
        for c in o.bound_box:
            w = o.matrix_world @ Vector((c[0], c[1], c[2]))
            t = (w.x, w.z, -w.y)
            for k in range(3):
                mn[k] = min(mn[k], t[k]); mx[k] = max(mx[k], t[k])
    print(f'[{tag}] tris={tris} bounds=({mn[0]:.2f},{mn[1]:.2f},{mn[2]:.2f})..({mx[0]:.2f},{mx[1]:.2f},{mx[2]:.2f}) meshes={len(names)}')
    print(f'[{tag}] nodes={[o.name for o in bpy.data.objects]}')
    for o in bpy.data.objects:
        if o.type != 'MESH' or not os.environ.get('ENV_DEBUG'):
            continue
        pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
        lo = [min(p[i] for p in pts) for i in range(3)]; hi = [max(p[i] for p in pts) for i in range(3)]
        print(f'   {o.name}: x {lo[0]:.2f}..{hi[0]:.2f} y(three) {lo[2]:.2f}..{hi[2]:.2f} z(three) {-hi[1]:.2f}..{-lo[1]:.2f}')


# ============================================================ ISLE
def build_isle():
    reset_scene()
    root = node('IsleRoot')
    mA = mat('Isle_RockDeep', '#29225e', roughness=0.82)
    mB = mat('Isle_RockSlate', '#403485', roughness=0.78)
    mC = mat('Isle_RockLight', '#574a9c', roughness=0.72)
    mTurfD = mat('Isle_TurfDeep', '#245f55', roughness=0.86)
    mTurfL = mat('Isle_TurfLight', '#3a8a6a', roughness=0.8)
    mRoot = mat('Isle_Root', '#221a3a', roughness=0.9)
    mCryL = mat('Isle_CrystalLilac', '#cdb8ff', roughness=0.25, emission='#cdb8ff', emission_strength=2.2)
    mCryG = mat('Isle_CrystalGold', '#ffe7a0', roughness=0.25, emission='#ffe7a0', emission_strength=2.2)

    # (y, base radius, radial displacement, vertical jitter) bottom -> top
    rings = [(-1.78, 0.018, 0.0, 0.0), (-1.62, 0.12, 0.12, 0.03), (-1.42, 0.25, 0.16, 0.05),
             (-1.18, 0.40, 0.16, 0.06), (-0.94, 0.56, 0.15, 0.06), (-0.72, 0.72, 0.12, 0.05),
             (-0.54, 0.86, 0.10, 0.04), (-0.40, 0.94, 0.065, 0.025), (-0.32, 0.985, 0.025, 0.012),
             (-0.22, 1.0, 0.005, 0.003), (-0.12, 1.0, 0.0, 0.0), (-0.05, 1.0, 0.0, 0.0), (0.0, 1.0, 0.0, 0.0)]
    segs = 64
    verts, faces = [], []
    for i, (y, br, disp, jit) in enumerate(rings):
        for j in range(segs):
            a = j / segs * TAU
            wob = 0.55 * math.sin(3 * a + 0.7 + i * 0.55) + 0.30 * math.sin(5 * a + 2.1 - i * 0.35) + 0.15 * math.sin(8 * a + 0.9 + i * 0.8)
            wob2 = 0.5 * math.sin(2 * a + 1.9 - i * 0.4) + 0.5 * math.sin(6 * a + 3.3 + i * 0.6)
            rr = br * (1.0 + disp * (wob * 0.72 + wob2 * 0.28))
            if br > 0.9:
                rr = min(rr, 1.0)
            yy = y + jit * (0.6 * math.sin(4 * a + 1.1 + i * 0.9) + 0.4 * math.sin(7 * a + 2.4 - i * 0.7))
            if y >= -0.1:
                yy = y
            verts.append((rr * math.cos(a), yy, rr * math.sin(a)))
    for i in range(len(rings) - 1):
        for j in range(segs):
            nj = (j + 1) % segs
            faces.append((i * segs + j, (i + 1) * segs + j, (i + 1) * segs + nj, i * segs + nj))
    ci = len(verts)
    verts.append((0.0, rings[0][0] - 0.05, 0.0))
    for j in range(segs):
        faces.append((ci, j, (j + 1) % segs))
    body = mesh_from_verts('IsleBody', verts, faces, None, parent=root, smooth=True, sharp_deg=34.0, recalc=False)
    me = body.data
    me.materials.append(mA); me.materials.append(mB); me.materials.append(mC)
    me.update()
    for p in me.polygons:
        c = p.center
        h = c.z
        ang = math.atan2(-c.y, c.x)
        if h > -0.40:
            v = math.sin(ang * 3.0 + h * 4.0) + 0.5 * math.sin(ang * 6.0 + 1.1)
            idx = 0 if v < 0.55 else 1
        elif h > -1.02:
            band = math.sin(h * 7.0 + ang * 2.5) + 0.6 * math.sin(ang * 5.0 - h * 3.2 + 0.7)
            idx = 2 if band > 0.55 else (0 if band < -0.55 else 1)
        else:
            band = math.sin(h * 6.5 + ang * 3.0)
            idx = 1 if band > 0.45 else 0
        p.material_index = idx

    # turf lip
    lip_objs = []
    lip_objs.append(add_torus('TopLipA', 0.987, 0.030, loc=(0, -0.022, 0), rot=(math.pi / 2, 0, 0), material=mTurfD, parent=root, major_segs=56, minor_segs=8, scale=(1, 1, 0.72)))
    lip_objs.append(add_torus('TopLipB', 0.972, 0.010, loc=(0, -0.004, 0), rot=(math.pi / 2, 0, 0), material=mTurfL, parent=root, major_segs=56, minor_segs=6, scale=(1, 1, 0.65)))
    r = random.Random(41)
    for i in range(42):
        a = i / 42 * TAU + r.uniform(-0.04, 0.04)
        rad = r.uniform(0.972, 1.0)
        lip_objs.append(lumpy_ico(f'Moss{i}', (r.uniform(0.022, 0.042), r.uniform(0.010, 0.017), r.uniform(0.024, 0.044)),
                                  (math.cos(a) * rad, -0.016, math.sin(a) * rad), mTurfD if i % 3 else mTurfL, root,
                                  seed=i + 3, subdiv=1, rough=0.25))
    join(lip_objs, 'TopLip')

    def under_y(frac):
        for k in range(len(rings) - 1):
            if rings[k][1] <= frac <= rings[k + 1][1]:
                t = (frac - rings[k][1]) / (rings[k + 1][1] - rings[k][1] + 1e-9)
                return rings[k][0] * (1 - t) + rings[k + 1][0] * t
        return -1.78

    # hanging crags & spikes
    crag_objs = []
    r = random.Random(52)
    for i in range(12):
        a = r.uniform(0, TAU); frac = r.uniform(0.22, 0.78)
        top = under_y(frac) + 0.16
        s = r.uniform(0.14, 0.28)
        crag_objs.append(lumpy_ico(f'Crag{i}', (s * r.uniform(0.8, 1.25), s * r.uniform(1.0, 1.7), s * r.uniform(0.8, 1.2)),
                                   (math.cos(a) * frac, top - s * 0.9, math.sin(a) * frac), [mA, mB, mC][i % 3], root,
                                   seed=i + 6, subdiv=1, rough=0.24, rot=(r.uniform(-0.3, 0.3), r.uniform(0, 3), r.uniform(-0.3, 0.3)), smooth=True, sharp_deg=30))
    for i in range(9):
        a = i / 9 * TAU + r.uniform(-0.25, 0.25); frac = r.uniform(0.24, 0.82)
        top = under_y(frac) + 0.14
        h = r.uniform(0.38, 0.92); rad = r.uniform(0.08, 0.17)
        crag_objs.append(add_cyl(f'Spike{i}', rad, 0.012, h, loc=(math.cos(a) * frac, top - h / 2, math.sin(a) * frac),
                                 rot=(r.uniform(-0.22, 0.22), 0, r.uniform(-0.22, 0.22)), material=[mB, mC, mA][i % 3], parent=root, segs=6, sharp_deg=28))
    join(crag_objs, 'Crags')

    # hanging roots
    root_objs = []
    r = random.Random(63)
    for i in range(10):
        a = r.uniform(0, TAU); r0 = r.uniform(0.80, 0.985); ln = r.uniform(0.55, 1.35)
        pts = []
        for k in range(6):
            t = k / 5.0
            rr = r0 - 0.05 * t + math.sin(t * 4.2 + i) * 0.045
            aa = a + 0.16 * math.sin(t * 3.0 + i * 1.7)
            pts.append((math.cos(aa) * rr, -0.26 - t * ln, math.sin(aa) * rr))
        radii = [0.042 * (1 - k / 5.0) ** 0.85 + 0.006 for k in range(6)]
        root_objs.append(tube(f'Root{i}', pts, radii, mRoot, parent=root, sides=6))
    join(root_objs, 'Roots')

    # pale glowing crystal clusters around the underside
    r = random.Random(74)
    for ci_name, base_ang in (('CrystalA', -2.25), ('CrystalB', 0.55), ('CrystalC', 2.55)):
        objs = []
        for k in range(5):
            a = base_ang + r.uniform(-0.22, 0.22)
            frac = r.uniform(0.80, 0.97)
            y0 = under_y(frac) - 0.04 + r.uniform(-0.10, 0.03)
            ry = r.uniform(0.11, 0.27); rx = r.uniform(0.04, 0.085)
            mat_c = mCryL if k % 3 else mCryG
            objs.append(octa(f'Cry{ci_name}{k}', rx, ry, rx, (math.cos(a) * frac, y0, math.sin(a) * frac),
                             rot=(r.uniform(-0.45, 0.25), r.uniform(0, 3), r.uniform(-0.3, 0.3)), material=mat_c, parent=root))
        join(objs, ci_name)

    # floating satellite rocks
    fr = []
    r = random.Random(85)
    for i in range(8):
        a = i / 8 * TAU + r.uniform(-0.3, 0.3); rad = r.uniform(1.14, 1.38)
        s = r.uniform(0.07, 0.19)
        y = r.uniform(-2.9, -0.55)
        fr.append(lumpy_ico(f'Float{i}', (s * r.uniform(0.9, 1.3), s * r.uniform(0.8, 1.4), s * r.uniform(0.9, 1.3)),
                            (math.cos(a) * rad, y, math.sin(a) * rad), [mA, mB][i % 2], root,
                            seed=i + 20, subdiv=1, rough=0.25, rot=(r.uniform(-0.4, 0.4), r.uniform(0, 3), r.uniform(-0.4, 0.4))))
    join(fr, 'FloatRocks')

    bounds_report('isle')
    export_glb('isle.glb')


# ============================================================ LANTERN
def build_lantern():
    reset_scene()
    root = node('LanternRoot')
    iron = mat('Lantern_Iron', '#27264f', metallic=0.65, roughness=0.35)
    iron2 = mat('Lantern_IronLight', '#44427c', metallic=0.55, roughness=0.40)
    gold = mat('Lantern_Gold', '#d9a84e', metallic=0.82, roughness=0.28)
    goldB = mat('Lantern_GoldBright', '#ffe09a', metallic=0.65, roughness=0.22, emission='#ffd166', emission_strength=0.55)
    glass = mat('Lantern_Glass', '#ffd166', roughness=0.25, emission='#ffc45a', emission_strength=0.9)
    parts = []
    P = lambda o: (parts.append(o), o)[1]

    # ornate base
    P(lathe('Base', [(0.20, 0.0), (0.215, 0.035), (0.18, 0.075), (0.13, 0.10), (0.105, 0.15), (0.075, 0.22), (0.055, 0.32)],
            material=iron, parent=root, segs=16, sharp_deg=35))
    P(add_torus('BaseRing', 0.155, 0.028, loc=(0, 0.075, 0), rot=(math.pi / 2, 0, 0), material=gold, parent=root, major_segs=20, minor_segs=8))
    P(lathe('BaseCollar', [(0.085, 0.29), (0.10, 0.33), (0.075, 0.38), (0.048, 0.42)], material=gold, parent=root, segs=14, sharp_deg=35))
    for k in range(4):
        a = k * math.pi / 2 + 0.4
        pts = [(math.cos(a + t * 0.9) * (0.11 + t * 0.16), 0.07 + math.sin(t * math.pi) * 0.11 + t * 0.04, math.sin(a + t * 0.9) * (0.11 + t * 0.16)) for t in (0, 0.25, 0.5, 0.75, 1.0)]
        P(tube(f'Foot{k}', pts, [0.036, 0.032, 0.026, 0.018, 0.008], iron2, parent=root, sides=7))

    # tapered fluted post
    P(add_cyl('Post', 0.032, 0.052, 1.54, loc=(0, 1.07, 0), material=iron, parent=root, segs=14, sharp_deg=40))
    for k in range(4):
        a = k * math.pi / 2 + 0.78
        P(add_cyl(f'Flute{k}', 0.012, 0.016, 1.40, loc=(math.cos(a) * 0.045, 1.10, math.sin(a) * 0.045), material=iron2, parent=root, segs=6))
    # golden spiral ribbon winding up the post
    spiral = []
    for i in range(61):
        t = i / 60.0
        ang = t * TAU * 4.2
        rad = 0.056 - 0.013 * t
        spiral.append((math.cos(ang) * rad, 0.42 + t * 1.36, math.sin(ang) * rad))
    P(tube('Spiral', spiral, 0.013, gold, parent=root, sides=6))
    # mid collar with a little faceted jewel
    P(add_torus('MidCollar', 0.066, 0.027, loc=(0, 1.06, 0), rot=(math.pi / 2, 0, 0), material=gold, parent=root, major_segs=20, minor_segs=8))
    P(lumpy_ico('Jewel', (0.062, 0.062, 0.05), (0, 1.06, 0.078), goldB, root, seed=4, subdiv=1, rough=0.05, smooth=False))
    # crown finial of the post
    P(lathe('PostFinial', [(0.045, 1.81), (0.08, 1.85), (0.09, 1.89), (0.055, 1.93), (0.02, 1.97), (0.001, 2.01)], material=gold, parent=root, segs=14))

    # S-scroll bracket reaching forward to the lantern
    P(tube('Bracket', [(0, 1.70, 0.01), (0, 1.82, 0.10), (0, 1.955, 0.22), (0, 2.045, 0.36), (0, 2.068, 0.44), (0, 2.05, 0.46)],
           [0.055, 0.05, 0.042, 0.034, 0.028, 0.024], iron, parent=root, sides=9))
    P(tube('BracketCurl', [(0, 1.68, 0.03), (0, 1.64, 0.13), (0, 1.70, 0.215), (0, 1.79, 0.23), (0, 1.84, 0.18), (0, 1.80, 0.16)],
           [0.032, 0.03, 0.026, 0.022, 0.016, 0.01], iron2, parent=root, sides=7))
    P(blade_at('ArmLeaf', 0.34, 0.14, 0.045, iron2, parent=root, origin=(0, 1.86, 0.10), heading=0.0, tilt=-0.75, bend=0.10, tip=0.06, subdiv=1))
    P(blade_at('ArmLeaf2', 0.24, 0.11, 0.04, gold, parent=root, origin=(0, 1.70, 0.09), heading=0.0, tilt=0.9, bend=0.1, tip=-0.04, subdiv=1))
    P(lumpy_ico('ArmRosette', (0.062, 0.062, 0.062), (0, 1.83, 0.105), gold, root, seed=9, subdiv=1, rough=0.06))

    # lantern cage at (0, 1.82, 0.42)
    CX, CY, CZ = 0.0, 1.82, 0.42
    P(add_torus('HoodRing', 0.205, 0.022, loc=(CX, CY + 0.195, CZ), rot=(math.pi / 2, 0, 0), material=gold, parent=root, major_segs=24, minor_segs=8))
    P(lathe('Hood', [(0.20, 0.19), (0.235, 0.196), (0.24, 0.205), (0.19, 0.214), (0.10, 0.220), (0.028, 0.225), (0.046, 0.24), (0.018, 0.252), (0.001, 0.268)],
            loc=(CX, CY, CZ), material=iron, parent=root, segs=18, sharp_deg=35))
    P(add_torus('HoodTopRing', 0.04, 0.013, loc=(CX, CY + 0.248, CZ), rot=(math.pi / 2, 0, 0), material=gold, parent=root, major_segs=12, minor_segs=6))
    P(lathe('BottomCup', [(0.002, -0.36), (0.028, -0.30), (0.05, -0.275), (0.09, -0.245), (0.16, -0.23), (0.205, -0.205), (0.20, -0.195)],
            loc=(CX, CY, CZ), material=iron, parent=root, segs=16, sharp_deg=35))
    P(add_torus('CupRing', 0.168, 0.02, loc=(CX, CY - 0.20, CZ), rot=(math.pi / 2, 0, 0), material=gold, parent=root, major_segs=20, minor_segs=8))
    P(lumpy_ico('BottomGem', (0.042, 0.058, 0.042), (CX, CY - 0.335, CZ), goldB, root, seed=5, subdiv=1, rough=0.05, smooth=False))
    for i in range(6):
        a = (i + 0.5) / 6 * TAU
        pts = []
        for k in range(6):
            t = k / 5.0
            rad = 0.208 * (1 - t) + 0.162 * t + 0.035 * math.sin(math.pi * t)
            pts.append((CX + math.cos(a) * rad, CY + 0.19 - 0.38 * t, CZ + math.sin(a) * rad))
        P(tube(f'Rib{i}', pts, [0.019, 0.018, 0.017, 0.016, 0.017, 0.019], iron, parent=root, sides=6))
        P(lumpy_ico(f'RibStud{i}', (0.03, 0.026, 0.03), (CX + math.cos(a) * 0.212, CY + 0.19, CZ + math.sin(a) * 0.212), gold, root, seed=i + 2, subdiv=1, rough=0.06))

    # little hanging star charm from the bracket
    P(tube('CharmChain', [(0, 1.95, 0.44), (0, 1.86, 0.58), (0.0, 1.74, 0.63)], [0.016, 0.014, 0.011], iron2, parent=root, sides=6))
    P(star('CharmStar', 5, 0.085, 0.037, 0.035, loc=(0, 1.63, 0.63), rot=(0, 0.2, 0), material=goldB, parent=root))
    P(add_torus('CharmLoop', 0.028, 0.009, loc=(0, 1.72, 0.63), material=gold, parent=root, major_segs=10, minor_segs=5))

    glass_obj = add_cyl('Glass', 0.198, 0.158, 0.38, loc=(CX, CY, CZ), material=glass, parent=root, segs=12, cap=True, smooth=True, sharp_deg=40)
    frame = join(parts, 'Frame')
    bounds_report('lantern')
    assert bpy.data.objects.get('Glass') is not None and bpy.data.objects.get('Frame') is not None
    export_glb('lantern.glb')


# ============================================================ MOONFLOWER
def build_moonflower():
    reset_scene()
    root = node('MoonflowerRoot')
    stemM = mat('Moonflower_Stem', '#2f8f7a', roughness=0.48)
    stemD = mat('Moonflower_StemDark', '#1f5d63', roughness=0.52)
    leafM = mat('Moonflower_Leaf', '#3aa88a', roughness=0.42, emission='#2a8f7a', emission_strength=0.15)
    leafD = mat('Moonflower_LeafDark', '#237166', roughness=0.46)
    petalM = mat('Moonflower_Petals', '#f6ddff', roughness=0.30, emission='#d9b8ff', emission_strength=0.45)
    coreGold = mat('Moonflower_CoreGold', '#ffe9a8', roughness=0.3, metallic=0.3, emission='#ffd166', emission_strength=1.8)
    coreCream = mat('Moonflower_CoreCream', '#fff5cf', roughness=0.25, emission='#ffe3a0', emission_strength=2.0)
    calyxM = mat('Moonflower_Calyx', '#2a7a6a', roughness=0.5)

    # stem
    stem_pts = [(0, 0.0, 0), (0.05, 0.28, -0.03), (0.13, 0.56, 0.01), (0.09, 0.79, 0.04), (0.0, 0.95, 0.05)]
    tube('Stem', stem_pts, [0.085, 0.075, 0.064, 0.054, 0.048], stemM, parent=root, sides=10)
    # base leaves
    leaves = []
    for (hd, ln, wd, ox, oz, oy, tilt, mt, sd) in [
        (-2.35, 0.54, 0.22, -0.02, 0.0, 0.16, -0.12, leafM, 1),
        (-0.85, 0.48, 0.20, 0.03, 0.0, 0.20, -0.22, leafD, 2),
        (0.55, 0.52, 0.23, 0.05, 0.02, 0.13, -0.10, leafM, 3),
        (2.35, 0.42, 0.19, 0.0, 0.0, 0.22, -0.28, leafD, 4),
        (1.45, 0.34, 0.15, 0.10, 0.02, 0.45, -0.30, leafM, 5),
        (-1.55, 0.32, 0.15, 0.07, -0.02, 0.55, -0.35, leafD, 6),
    ]:
        leaves.append(blade_at(f'Leaf{sd}', ln, wd, 0.035, mt, parent=root, origin=(ox, oy, oz), heading=hd, tilt=tilt, bend=0.16, tip=0.06, subdiv=2))
    join(leaves, 'Leaves')
    # curling tendrils with tiny glow buds
    for i, (hd, h0, ln) in enumerate([(-2.9, 0.22, 0.42), (0.9, 0.30, 0.36)]):
        pts = []
        for k in range(18):
            t = k / 17.0
            rad = 0.13 + 0.09 * math.sin(t * 6.0 + i)
            ang = hd + t * 5.6
            pts.append((math.cos(ang) * rad * (0.6 + t * 0.4) + 0.03, h0 + t * ln * 0.85 + math.sin(t * 5.0) * 0.035, math.sin(ang) * rad * (0.6 + t * 0.4)))
        tube(f'Tendril{i}', pts, taper_pts(pts, 0.024, 0.006), stemD, parent=root, sides=6)
        lumpy_ico(f'Bud{i}', (0.04, 0.05, 0.04), pts[-1], coreGold, root, seed=i + 11, subdiv=1, rough=0.08)

    head = node('Head', root, loc=(0, 0.95, 0.05))
    # calyx
    lathe('Calyx', [(0.03, -0.17), (0.09, -0.11), (0.165, -0.045), (0.20, -0.012), (0.13, 0.012), (0.055, 0.02)],
          material=calyxM, parent=head, segs=16, sharp_deg=40)
    # petals: three layered rings, open outward, gently lifted
    petals = []
    specs = [(10, 0.0, 0.045, 0.58, 0.225, 0.038, -0.24, 0.17, 0.10, 0),
             (8, 0.36, 0.04, 0.45, 0.19, 0.034, -0.58, 0.14, 0.08, 1),
             (6, 0.15, 0.032, 0.32, 0.15, 0.028, -0.95, 0.10, 0.08, 2)]
    for ring_i, (n, off, r0, ln, wd, th, tilt, bend, tip, sd) in enumerate(specs):
        for i in range(n):
            a = off + i / n * TAU
            petals.append(blade_at(f'Petal{ring_i}_{i}', ln, wd, th, petalM, parent=head,
                                   origin=(math.sin(a) * r0, 0.012 + ring_i * 0.012, math.cos(a) * r0), heading=a, tilt=tilt,
                                   bend=bend, tip=tip, twist=0.25 * (1 if i % 2 else -1), subdiv=(3 if ring_i < 2 else 2)))
    join(petals, 'Petals')
    # luminous gold center
    core_parts = []
    core_parts.append(lumpy_ico('Pearl', (0.105, 0.085, 0.105), (0, 0.04, 0), coreGold, head, seed=21, subdiv=2, rough=0.08))
    for i in range(9):
        a = i / 9 * TAU + 0.25
        rad0, rad1 = 0.08, 0.17 + 0.04 * math.sin(i * 2.2)
        h1 = 0.21 + 0.05 * math.cos(i * 1.7)
        pts = [(math.sin(a) * rad0, 0.03, math.cos(a) * rad0), (math.sin(a) * (rad0 + rad1) * 0.5, 0.04 + h1 * 0.65, math.cos(a) * (rad0 + rad1) * 0.5),
               (math.sin(a) * rad1, 0.04 + h1, math.cos(a) * rad1)]
        core_parts.append(tube(f'Stamen{i}', pts, [0.017, 0.013, 0.011], coreGold, parent=head, sides=6))
        core_parts.append(lumpy_ico(f'Anther{i}', (0.046, 0.04, 0.046), pts[-1], coreCream if i % 2 else coreGold, head, seed=i + 30, subdiv=1, rough=0.05))
    join(core_parts, 'Core')
    bounds_report('moonflower')
    assert bpy.data.objects.get('Petals') is not None and bpy.data.objects.get('Head') is not None and bpy.data.objects.get('MoonflowerRoot') is not None
    export_glb('moonflower.glb')


# ============================================================ TWISTED BLOSSOM TREE
def build_twisted_tree():
    reset_scene()
    root = node('TreeTwistedRoot')
    bark = mat('TreeTw_Bark', '#3d2b4d', roughness=0.74)
    barkL = mat('TreeTw_BarkLight', '#5f4068', roughness=0.66)
    barkD = mat('TreeTw_BarkDark', '#2c1f3d', roughness=0.80)
    mTeal = mat('TreeTw_Teal', '#1c7c78', roughness=0.58)
    mEmer = mat('TreeTw_Emerald', '#2f9c82', roughness=0.56)
    mIndigo = mat('TreeTw_Indigo', '#3c3b9e', roughness=0.56)
    mViolet = mat('TreeTw_Violet', '#864ec4', roughness=0.52, emission='#5a2ba0', emission_strength=0.18)
    mGold = mat('TreeTw_BlossomGold', '#ffd166', roughness=0.3, metallic=0.25, emission='#ffc24d', emission_strength=2.4)
    mCream = mat('TreeTw_BlossomCream', '#fff1c4', roughness=0.3, emission='#ffe3a0', emission_strength=1.7)
    mGlowM = mat('TreeTw_MushGlow', '#ffe3a0', roughness=0.3, emission='#ffd166', emission_strength=2.0)
    mGlowT = mat('TreeTw_MushTeal', '#9ff2d2', roughness=0.3, emission='#7df2c8', emission_strength=1.8)
    mGrass = mat('TreeTw_Grass', '#27786a', roughness=0.65)

    bark_objs, barkL_objs, barkD_objs = [], [], []
    teal_objs, emer_objs, indigo_objs, violet_objs = [], [], [], []
    gold_objs, cream_objs, glow_objs, grass_objs = [], [], [], []

    # --- braided twisted trunk
    bark_objs.append(tube('TrunkA', [(0, 0, 0), (0.10, 0.45, 0.04), (-0.12, 1.0, -0.06), (0.14, 1.55, 0.05), (-0.06, 2.1, 0), (0.03, 2.62, -0.02)],
         [0.46, 0.40, 0.34, 0.29, 0.25, 0.21], bark, parent=root, sides=12))
    barkL_objs.append(tube('TrunkB', [(0.16, 0.05, 0.14), (0.27, 0.5, 0.18), (0.02, 1.02, 0.16), (-0.16, 1.55, 0.14), (0.12, 2.12, 0.16), (0.08, 2.58, 0.08)],
         [0.22, 0.24, 0.22, 0.19, 0.16, 0.13], barkL, parent=root, sides=10))
    bark_objs.append(tube('TrunkC', [(-0.18, 0.05, -0.12), (-0.28, 0.55, -0.14), (-0.04, 1.05, -0.2), (0.22, 1.5, -0.14), (-0.04, 2.05, -0.16), (-0.1, 2.46, -0.08)],
         [0.19, 0.20, 0.18, 0.15, 0.13, 0.10], bark, parent=root, sides=10))
    # spiral bark ridges
    for k in range(3):
        pts = []
        for i in range(22):
            t = i / 21.0; y = 0.25 + t * 2.15; ang = k * TAU / 3 + t * TAU * 1.25
            rad = 0.41 - 0.17 * t + 0.035 * math.sin(t * 9 + k)
            pts.append((math.cos(ang) * rad + 0.03 * math.sin(t * 5 + k), y, math.sin(ang) * rad))
        barkL_objs.append(tube(f'Ridge{k}', pts, 0.036, barkL, parent=root, sides=6))

    # --- buttress roots
    for i, a in enumerate([0.35, 1.35, 2.3, 3.25, 4.35, 5.3]):
        ca, sa = math.cos(a), math.sin(a)
        pts = [(ca * 0.18, 0.56, sa * 0.18), (ca * 0.52, 0.25, sa * 0.52), (ca * 0.9, 0.045, sa * 0.9), (ca * 1.22 + 0.06 * sa, 0.02, sa * 1.22 - 0.06 * ca)]
        bark_objs.append(tube(f'Root{i}', pts, [0.23, 0.17, 0.11, 0.045], bark if i % 2 else barkL, parent=root, sides=9))
    for i, a in enumerate([1.9, 2.85, 5.85, 0.9]):
        ca, sa = math.cos(a), math.sin(a)
        pts = [(ca * 0.22, 0.24, sa * 0.22), (ca * 0.55, 0.09, sa * 0.55), (ca * 0.88, 0.025, sa * 0.88)]
        barkL_objs.append(tube(f'RootS{i}', pts, [0.10, 0.065, 0.022], barkL, parent=root, sides=7))

    # --- sweeping limbs
    limbs = [
        ([(0, 2.25, 0), (-0.45, 2.8, 0.12), (-1.02, 3.28, 0.22), (-1.52, 3.72, 0.12), (-1.86, 4.08, 0.06), (-2.05, 4.35, 0.14)], [0.21, 0.17, 0.13, 0.09, 0.06, 0.03], bark),
        ([(0.02, 2.3, -0.02), (0.5, 2.8, -0.08), (1.06, 3.22, 0.12), (1.5, 3.68, 0.08), (1.8, 4.08, -0.05), (1.95, 4.4, -0.12)], [0.21, 0.17, 0.13, 0.09, 0.06, 0.03], bark),
        ([(0.05, 2.45, -0.12), (-0.05, 3.1, -0.45), (-0.3, 3.78, -0.6), (-0.5, 4.4, -0.55), (-0.55, 4.9, -0.4)], [0.2, 0.16, 0.12, 0.08, 0.04], barkL),
        ([(0.06, 2.42, 0.12), (0.4, 3.0, 0.42), (0.8, 3.56, 0.52), (1.06, 4.14, 0.45), (1.22, 4.6, 0.32)], [0.17, 0.14, 0.1, 0.07, 0.035], bark),
        ([(-1.05, 3.3, 0.22), (-1.36, 3.18, 0.44), (-1.72, 3.32, 0.58)], [0.085, 0.06, 0.03], barkL),
        ([(0.5, 2.8, -0.05), (0.75, 3.2, -0.38), (1.05, 3.55, -0.5), (1.35, 3.95, -0.45)], [0.11, 0.085, 0.06, 0.03], bark),
        ([(-0.46, 2.8, 0.1), (-0.72, 3.25, 0.42), (-0.98, 3.75, 0.52), (-1.12, 4.25, 0.48)], [0.12, 0.09, 0.06, 0.035], barkL),
        ([(-0.05, 3.1, -0.45), (0.35, 3.42, -0.68), (0.62, 3.86, -0.66)], [0.08, 0.055, 0.028], bark),
        ([(0.4, 3.0, 0.42), (0.18, 3.4, 0.66), (-0.05, 3.86, 0.7)], [0.075, 0.05, 0.025], barkL),
    ]
    for i, (pts, rads, mt) in enumerate(limbs):
        (barkL_objs if mt is barkL else bark_objs).append(tube(f'Limb{i}', pts, rads, mt, parent=root, sides=9))

    # --- cloud-like sculpted canopy clusters
    # (center, base scale, main material, accent material, seed)
    mat_map = {'teal': mTeal, 'emer': mEmer, 'indigo': mIndigo, 'violet': mViolet}
    list_map = {'teal': teal_objs, 'emer': emer_objs, 'indigo': indigo_objs, 'violet': violet_objs}
    clusters = [
        ((-1.42, 3.82, 0.10), (0.92, 0.60, 0.85), 'teal', 'emer', 11),
        ((-1.80, 4.34, 0.00), (0.80, 0.52, 0.74), 'indigo', 'teal', 12),
        ((-0.82, 4.22, 0.22), (0.82, 0.50, 0.74), 'emer', 'teal', 13),
        ((-2.00, 4.00, 0.34), (0.48, 0.34, 0.48), 'teal', 'violet', 14),
        ((1.40, 3.80, 0.08), (0.90, 0.58, 0.84), 'emer', 'teal', 21),
        ((1.76, 4.32, -0.05), (0.78, 0.52, 0.72), 'indigo', 'violet', 22),
        ((0.88, 4.24, 0.34), (0.82, 0.50, 0.74), 'teal', 'emer', 23),
        ((2.00, 4.00, 0.30), (0.48, 0.34, 0.50), 'emer', 'indigo', 24),
        ((-0.36, 4.92, -0.30), (0.95, 0.56, 0.82), 'indigo', 'teal', 31),
        ((0.34, 4.86, 0.20), (0.80, 0.48, 0.72), 'teal', 'emer', 32),
        ((0.78, 4.84, -0.26), (0.68, 0.44, 0.64), 'violet', 'indigo', 33),
        ((-0.02, 4.24, -0.72), (0.80, 0.46, 0.72), 'emer', 'indigo', 34),
        ((-0.76, 4.66, 0.36), (0.64, 0.42, 0.60), 'emer', 'teal', 35),
        ((0.12, 5.18, -0.10), (0.52, 0.34, 0.48), 'violet', 'indigo', 36),
    ]
    for ci, (c, s, m1, m2, seed) in enumerate(clusters):
        cx, cy, cz = c[0] * 0.86, c[1], c[2]; sx, sy, sz = s[0] * 0.86, s[1], s[2]
        list_map[m1].append(lumpy_ico(f'Canopy{ci}a', (sx, sy, sz), (cx, cy, cz), mat_map[m1], root, seed=seed, subdiv=3, rough=0.15))
        # four overlapping shoulder lobes build a carved cloud silhouette
        lobes = [
            ((cx - sx * 0.58, cy - sy * 0.08, cz + sz * 0.22), (sx * 0.56, sy * 0.68, sz * 0.60), m2, 3),
            ((cx + sx * 0.62, cy + sy * 0.04, cz - sz * 0.12), (sx * 0.54, sy * 0.66, sz * 0.58), m2, 3),
            ((cx - sx * 0.10, cy - sy * 0.22, cz + sz * 0.56), (sx * 0.56, sy * 0.58, sz * 0.52), m1, 2),
            ((cx + sx * 0.16, cy + sy * 0.10, cz - sz * 0.54), (sx * 0.58, sy * 0.62, sz * 0.54), m2 if ci % 2 else m1, 2),
        ]
        for li, (lc, ls, lm, sub) in enumerate(lobes):
            list_map[lm].append(lumpy_ico(f'Canopy{ci}l{li}', ls, lc, mat_map[lm], root, seed=seed + li * 3 + 1, subdiv=sub, rough=0.17))
    # --- drooping leaf fronds around the canopy edges
    frond_specs = [
        (-1.9, 3.55, 0.35, 0.62, 0.20, 0.9), (-1.45, 3.35, 0.55, 0.55, 0.18, 1.1),
        (-0.85, 3.25, 0.62, 0.58, 0.19, 0.8), (-2.05, 3.9, 0.15, 0.48, 0.16, 1.2),
        (1.85, 3.55, 0.3, 0.6, 0.2, 1.0), (1.35, 3.3, 0.55, 0.52, 0.17, 1.15),
        (0.65, 3.25, 0.6, 0.56, 0.18, 0.85), (2.05, 3.9, 0.2, 0.46, 0.15, 1.25),
        (-0.25, 3.2, -0.55, 0.54, 0.18, 1.0), (0.55, 3.25, -0.55, 0.5, 0.17, 1.1),
        (-1.35, 4.35, 0.55, 0.44, 0.15, 0.75), (1.3, 4.35, 0.5, 0.42, 0.15, 0.8),
        (0.15, 4.6, 0.55, 0.4, 0.14, 0.7), (-0.55, 4.55, -0.65, 0.4, 0.14, 0.75),
    ]
    for i, (x, y, z, ln, wd, tilt) in enumerate(frond_specs):
        hd = math.atan2(x, z)
        lst = teal_objs if i % 2 else emer_objs
        lst.append(blade_at(f'Frond{i}', ln, wd * 0.9, 0.032, mTeal if i % 2 else mEmer, parent=root,
                            origin=(x * 0.86, y, z), heading=hd, tilt=tilt, bend=0.12, tip=-0.10, subdiv=2))

    # --- hanging luminous blossom pods
    pods = [
        (-1.7, 3.1, 0.3), (-1.2, 2.95, 0.5), (-0.7, 3.25, 0.45), (-2.0, 3.5, 0.15),
        (-0.35, 3.1, -0.1), (0.35, 3.0, 0.5), (0.9, 3.15, 0.45), (1.5, 3.05, 0.25),
        (1.95, 3.45, 0.2), (1.1, 3.7, -0.5), (-1.3, 3.8, -0.45), (-0.1, 3.7, -0.7),
        (0.65, 4.1, 0.6), (-0.7, 4.15, 0.6), (1.9, 4.05, 0.5), (-1.85, 4.1, 0.48),
    ]
    for i, (x, y, z) in enumerate(pods):
        ln = 0.32 + (i % 4) * 0.08
        top = (x * 0.92, y + ln, z * 0.92)
        pts = [top, (x * 0.97 + 0.03 * math.sin(i), y + ln * 0.55, z * 0.97), (x, y + 0.12, z)]
        barkD_objs.append(tube(f'PodStem{i}', pts, [0.014, 0.012, 0.009], barkD, parent=root, sides=5))
        mt = mGold if i % 3 else mCream
        lst = gold_objs if i % 3 else cream_objs
        lst.append(lathe(f'Pod{i}', [(0.001, -0.085), (0.055, -0.04), (0.075, 0.02), (0.06, 0.075), (0.025, 0.11), (0.001, 0.14)],
                         loc=(x, y + 0.04, z), material=mt, parent=root, segs=9, sharp_deg=50))
        if i % 4 == 0:
            gold_objs.append(star(f'PodStar{i}', 5, 0.075, 0.032, 0.03, loc=(x, y + 0.04, z + 0.075), material=mGold, parent=root))

    # --- glowing mushrooms and grass at the roots
    mush_stems = []
    for i, (x, z, mt) in enumerate([(-0.85, 0.55, mGlowM), (0.7, 0.7, mGlowT), (1.0, -0.45, mGlowM), (-0.4, -0.85, mGlowT)]):
        mush_stems.append(add_cyl(f'MushStem{i}', 0.022, 0.03, 0.13, loc=(x, 0.065, z), material=mCream, parent=root, segs=6))
        glow_objs.append(lathe(f'MushCap{i}', [(0.06, 0.0), (0.095, 0.03), (0.075, 0.075), (0.035, 0.105), (0.001, 0.115)],
                               loc=(x, 0.12, z), material=mt, parent=root, segs=10, sharp_deg=45))
    for i in range(14):
        a = i / 14 * TAU + 0.3
        rad = 0.62 + (i % 4) * 0.16
        grass_objs.append(blade_at(f'Grass{i}', 0.28 + (i % 3) * 0.09, 0.045, 0.014, mGrass, parent=root,
                                   origin=(math.cos(a) * rad, 0.01, math.sin(a) * rad), heading=a + 0.4 * math.sin(i), tilt=0.35 + (i % 3) * 0.12, bend=0.2, tip=-0.05, subdiv=1))

    join(bark_objs, 'Trunk')
    join(barkL_objs, 'BarkHighlights')
    join(barkD_objs, 'PodStems')
    join(teal_objs, 'CanopyTeal')
    join(emer_objs, 'CanopyEmerald')
    join(indigo_objs, 'CanopyIndigo')
    join(violet_objs, 'CanopyViolet')
    join(gold_objs, 'BlossomsGold')
    join(cream_objs, 'BlossomsCream')
    join(glow_objs, 'GlowMushrooms')
    join(mush_stems, 'MushStems')
    join(grass_objs, 'Grass')
    bounds_report('tree_twisted')
    assert bpy.data.objects.get('TreeTwistedRoot') is not None
    export_glb('tree_twisted.glb')


# ============================================================ MOONLIT PINE
def build_pine_tree():
    reset_scene()
    root = node('TreePineRoot')
    bark = mat('TreePine_Bark', '#2b2948', roughness=0.78)
    barkL = mat('TreePine_BarkLight', '#403a68', roughness=0.68)
    mDeep = mat('TreePine_Deep', '#14494a', roughness=0.60)
    mTeal = mat('TreePine_Teal', '#1e6570', roughness=0.56)
    mFrost = mat('TreePine_Frost', '#7fd8c8', roughness=0.42, emission='#3aa89a', emission_strength=0.18)
    mGold = mat('TreePine_Gold', '#ffd166', roughness=0.28, metallic=0.3, emission='#ffc24d', emission_strength=2.2)
    mMoss = mat('TreePine_Moss', '#245f55', roughness=0.82)
    trunk_objs, deep_objs, teal_objs, frost_objs, gold_objs, moss_objs = [], [], [], [], [], []

    trunk_objs.append(tube('Trunk', [(0, 0, 0), (0.06, 0.7, 0.02), (-0.05, 1.4, 0.04), (0.06, 2.1, 0.0), (-0.04, 2.8, 0.03), (0.04, 3.5, -0.02), (-0.02, 4.2, 0.0), (0.02, 4.9, 0.01)],
                            [0.34, 0.28, 0.23, 0.19, 0.15, 0.11, 0.07, 0.035], bark, parent=root, sides=12))
    for i, a in enumerate([0.2, 1.45, 2.7, 3.9, 5.15]):
        ca, sa = math.cos(a), math.sin(a)
        trunk_objs.append(tube(f'Root{i}', [(ca * 0.12, 0.38, sa * 0.12), (ca * 0.42, 0.14, sa * 0.42), (ca * 0.78, 0.02, sa * 0.78)],
                               [0.17, 0.10, 0.035], bark if i % 2 else barkL, parent=root, sides=8))
    for k in range(2):
        pts = []
        for i in range(18):
            t = i / 17.0; y = 0.25 + t * 4.35; ang = k * math.pi + t * TAU * 1.15
            rad = 0.30 - 0.24 * t
            pts.append((math.cos(ang) * rad, y, math.sin(ang) * rad))
        trunk_objs.append(tube(f'BarkRidge{k}', pts, 0.026, barkL, parent=root, sides=5))

    tiers = [
        (1.45, 1.65, 7, 0.00, 'deep', 'teal'),
        (2.05, 1.52, 6, 0.50, 'teal', 'deep'),
        (2.62, 1.38, 6, 1.00, 'deep', 'teal'),
        (3.15, 1.18, 5, 1.50, 'teal', 'deep'),
        (3.64, 0.96, 5, 2.00, 'deep', 'teal'),
        (4.08, 0.76, 4, 2.50, 'teal', 'frost'),
        (4.46, 0.56, 4, 3.00, 'deep', 'frost'),
    ]
    mat_map = {'deep': mDeep, 'teal': mTeal, 'frost': mFrost}
    list_map = {'deep': deep_objs, 'teal': teal_objs, 'frost': frost_objs}
    for ti, (y, L, n, phase, main_m, side_m) in enumerate(tiers):
        for i in range(n):
            a = phase + i / n * TAU + 0.07 * math.sin(i * 3.1 + ti)
            ca, sa = math.cos(a), math.sin(a)
            base = (sa * 0.085, y, ca * 0.085)
            list_map[main_m].append(blade_at(f'Frond{ti}_{i}', L, 0.26 * L + 0.10, 0.07, mat_map[main_m], parent=root,
                                             origin=base, heading=a, tilt=0.20 + ti * 0.012, bend=0.10, tip=-0.18, subdiv=3))
            for si, da in enumerate((-0.48, 0.48)):
                ox = sa * 0.085 + math.sin(a + da) * 0.16
                oz = ca * 0.085 + math.cos(a + da) * 0.16
                sm = side_m if (i + si) % 3 else 'frost'
                list_map[sm].append(blade_at(f'FrondS{ti}_{i}_{si}', L * 0.62, 0.22 * L + 0.08, 0.05, mat_map[sm], parent=root,
                                             origin=(ox, y + 0.02, oz), heading=a + da, tilt=0.16, bend=0.08, tip=-0.14, subdiv=2))
            um = main_m if (i + ti) % 3 else side_m
            list_map[um].append(blade_at(f'FrondU{ti}_{i}', L * 0.52, 0.20 * L + 0.07, 0.045, mat_map[um], parent=root,
                                         origin=(sa * 0.05, y + 0.05, ca * 0.05), heading=a, tilt=-0.06, bend=0.06, tip=0.02, subdiv=2))
            # woody twig under the main frond
            trunk_objs.append(tube(f'Twig{ti}_{i}', [base, (sa * (0.085 + L * 0.28), y + 0.02, ca * (0.085 + L * 0.28)),
                                                     (sa * (0.085 + L * 0.55), y - 0.04, ca * (0.085 + L * 0.55))],
                                   [0.034, 0.022, 0.010], bark, parent=root, sides=5))
            # hanging golden ornaments
            if i % 2 == 0:
                rr = 0.085 + L * 0.62
                ox, oz = sa * rr, ca * rr
                oy = y - 0.16 - (i % 3) * 0.06
                gold_objs.append(tube(f'OrnChain{ti}_{i}', [(ox, y - 0.02, oz), (ox + 0.02, oy + 0.10, oz - 0.01), (ox, oy + 0.02, oz)],
                                      [0.010, 0.008, 0.006], barkL, parent=root, sides=4))
                gold_objs.append(star(f'Orn{ti}_{i}', 5, 0.075 + (i % 3) * 0.012, 0.032, 0.03, loc=(ox, oy, oz), rot=(0, a, 0), material=mGold, parent=root))
    # top star
    top = star('TopStar', 5, 0.30, 0.125, 0.09, loc=(0, 5.38, 0.02), rot=(0, 0.15, 0), material=mGold, parent=root)
    # mossy base
    moss_objs.append(lumpy_ico('MossBase', (1.02, 0.13, 0.92), (0, 0.015, 0.02), mMoss, root, seed=71, subdiv=2, rough=0.22))
    for i in range(9):
        a = i / 9 * TAU + 0.2
        moss_objs.append(blade_at(f'Grass{i}', 0.28 + (i % 3) * 0.08, 0.04, 0.012, mMoss, parent=root,
                                  origin=(math.cos(a) * (0.55 + (i % 3) * 0.12), 0.01, math.sin(a) * (0.55 + (i % 3) * 0.12)),
                                  heading=a + 0.3 * math.sin(i), tilt=0.4, bend=0.2, tip=-0.04, subdiv=1))
    join(trunk_objs, 'Trunk')
    join(deep_objs, 'FrondsDeep')
    join(teal_objs, 'FrondsTeal')
    join(frost_objs, 'FrondsFrost')
    join(gold_objs, 'Ornaments')
    join(moss_objs, 'BaseMoss')
    bounds_report('tree_pine')
    assert bpy.data.objects.get('TopStar') is not None and bpy.data.objects.get('TreePineRoot') is not None
    export_glb('tree_pine.glb')


# ============================================================ GLOWING MUSHROOM GROVE
def build_mushroom_tree():
    reset_scene()
    root = node('TreeMushroomRoot')
    mStem = mat('TreeMush_Stem', '#d9c8b4', roughness=0.56)
    mStemD = mat('TreeMush_StemShade', '#bfa98f', roughness=0.62)
    mCap = mat('TreeMush_CapPlum', '#a13a6e', roughness=0.42)
    mCap2 = mat('TreeMush_CapRose', '#d9538f', roughness=0.38)
    mGill = mat('TreeMush_Gills', '#f0d6b8', roughness=0.5, emission='#ffcf9a', emission_strength=0.35)
    mSpotC = mat('TreeMush_SpotCream', '#fff0a8', roughness=0.3, emission='#ffe08a', emission_strength=2.2)
    mSpotA = mat('TreeMush_SpotAcid', '#c8ff5a', roughness=0.3, emission='#b8ff38', emission_strength=1.8)
    mMoss = mat('TreeMush_Moss', '#245f55', roughness=0.84)
    mMossL = mat('TreeMush_MossLight', '#3a8a6a', roughness=0.78)
    mLeaf = mat('TreeMush_Fern', '#2f8f7a', roughness=0.5)
    mLeafD = mat('TreeMush_FernDark', '#1f6b63', roughness=0.55)
    mGlowG = mat('TreeMush_GlowGold', '#ffe3a0', roughness=0.3, emission='#ffd166', emission_strength=2.2)
    mGlowT = mat('TreeMush_GlowTeal', '#9ff2d2', roughness=0.3, emission='#7df2c8', emission_strength=1.9)
    stem_objs, cap_objs, gill_objs, spot_objs, moss_objs, fern_objs, glow_objs = [], [], [], [], [], [], []

    def make_cap(prefix, center, radius, height, tilt_x, tilt_z, seed, nspots, nribs):
        rings = [(1.0, 0.0), (0.99, 0.10), (0.94, 0.28), (0.84, 0.46), (0.70, 0.62), (0.52, 0.76), (0.32, 0.87), (0.14, 0.95), (0.02, 1.0)]
        segs = 40; phase = seed * 0.7
        verts, faces = [], []
        for rf, yf in rings:
            for j in range(segs):
                a = j / segs * TAU
                flute = 1 + 0.045 * math.cos(10 * a + phase) * (rf ** 1.6)
                rim_wave = 0.06 * math.sin(5 * a + phase * 2) * (rf ** 4)
                rr = radius * rf * flute
                yy = height * yf - height * 0.10 * (rf ** 5) + height * rim_wave
                verts.append((math.cos(a) * rr, yy, math.sin(a) * rr))
        for ri in range(len(rings) - 1):
            for j in range(segs):
                nj = (j + 1) % segs
                faces.append((ri * segs + j, (ri + 1) * segs + j, (ri + 1) * segs + nj, ri * segs + nj))
        cap = mesh_from_verts(prefix + 'Cap', verts, faces, None, parent=root, loc=center, rot=(tilt_x, 0, tilt_z), smooth=True, sharp_deg=50)
        me = cap.data; me.materials.append(mCap); me.materials.append(mCap2); me.update()
        for p in me.polygons:
            c = p.center; x_t, y_t, z_t = c.x, c.z, -c.y
            ang = math.atan2(z_t, x_t); rf = math.hypot(x_t, z_t) / radius
            v = math.sin(ang * 3.0 + y_t * 7.0 + seed) + 0.5 * math.sin(ang * 7.0 - y_t * 4.0)
            p.material_index = 1 if ((v > 0.45 and rf > 0.25) or y_t > height * 0.78) else 0
        cap_objs.append(cap)
        cap_objs.append(add_torus(prefix + 'Rim', radius * 0.985, 0.024, loc=center, rot=(math.pi / 2 + tilt_x, 0, tilt_z), material=mCap, parent=root, major_segs=40, minor_segs=6))
        # underside gills
        gverts, gfaces = [], []
        grings = [(0.16, 0.035), (0.35, 0.015), (0.62, 0.0), (0.86, -0.015), (0.985, -0.035)]
        for rf, yf in grings:
            for j in range(segs):
                a = j / segs * TAU
                rr = radius * rf * (1 + 0.03 * math.cos(10 * a + phase))
                gverts.append((math.cos(a) * rr, height * yf, math.sin(a) * rr))
        for ri in range(len(grings) - 1):
            for j in range(segs):
                nj = (j + 1) % segs
                gfaces.append((ri * segs + j, ri * segs + nj, (ri + 1) * segs + nj, (ri + 1) * segs + j))
        gill_objs.append(mesh_from_verts(prefix + 'Gills', gverts, gfaces, mGill, parent=root, loc=center, rot=(tilt_x, 0, tilt_z), smooth=True, sharp_deg=55))
        gill_objs.append(add_torus(prefix + 'Skirt', radius * 0.28, 0.045, loc=(center[0], center[1] - 0.05, center[2]), rot=(math.pi / 2, 0, 0), material=mStem, parent=root, major_segs=18, minor_segs=6))
        for i in range(nribs):
            a = i / nribs * TAU + 0.1
            def xf(p):
                x, y, z = p
                y1 = y * math.cos(tilt_x) - z * math.sin(tilt_x); z1 = y * math.sin(tilt_x) + z * math.cos(tilt_x)
                x2 = x * math.cos(tilt_z) + y1 * math.sin(tilt_z); y2 = -x * math.sin(tilt_z) + y1 * math.cos(tilt_z)
                return (x2 + center[0], y2 + center[1], z1 + center[2])
            gill_objs.append(tube(f'{prefix}Rib{i}', [xf((math.cos(a) * radius * 0.22, height * 0.02, math.sin(a) * radius * 0.22)),
                                                      xf((math.cos(a) * radius * 0.55, height * -0.005, math.sin(a) * radius * 0.55)),
                                                      xf((math.cos(a) * radius * 0.94, height * -0.03, math.sin(a) * radius * 0.94))],
                                   [0.018, 0.014, 0.008], mGill, parent=root, sides=4))
        # luminous spots on the dome
        r = random.Random(seed * 17 + 3)
        for i in range(nspots):
            a = r.uniform(0, TAU); rf = r.uniform(0.22, 0.84)
            yy = height * 0.6
            for k in range(len(rings) - 1):
                if rings[k][0] >= rf >= rings[k + 1][0]:
                    t = (rings[k][0] - rf) / (rings[k][0] - rings[k + 1][0] + 1e-9)
                    yy = height * (rings[k][1] * (1 - t) + rings[k + 1][1] * t)
                    break
            rr = radius * rf * (1 + 0.045 * math.cos(10 * a + phase) * (rf ** 1.6))
            x, z = math.cos(a) * rr, math.sin(a) * rr
            y1 = yy * math.cos(tilt_x) - z * math.sin(tilt_x); z1 = yy * math.sin(tilt_x) + z * math.cos(tilt_x)
            x2 = x * math.cos(tilt_z) + y1 * math.sin(tilt_z); y2 = -x * math.sin(tilt_z) + y1 * math.cos(tilt_z)
            s = r.uniform(0.06, 0.12) * radius
            spot_objs.append(lumpy_ico(f'{prefix}Spot{i}', (s, s * 0.22, s * r.uniform(0.8, 1.2)),
                                       (x2 + center[0], y2 + center[1] + 0.012, z1 + center[2]), mSpotC if i % 3 else mSpotA, root,
                                       seed=i + seed, subdiv=2, rough=0.06))

    # main mushroom
    stem_objs.append(tube('MainStem', [(0, 0, 0), (-0.02, 0.45, 0.02), (0.06, 0.9, 0.05), (0.14, 1.25, 0.07), (0.22, 1.62, 0.08)],
                          [0.34, 0.28, 0.23, 0.20, 0.19], mStem, parent=root, sides=14))
    for i, (y, rad) in enumerate([(0.35, 0.29), (0.78, 0.24), (1.15, 0.205)]):
        stem_objs.append(add_torus(f'StemRing{i}', rad, 0.025, loc=(0.02 + i * 0.05, y, 0.03 + i * 0.02), rot=(math.pi / 2, 0, 0), material=mStemD, parent=root, major_segs=18, minor_segs=6))
    make_cap('Main', (0.22, 1.62, 0.08), 1.05, 0.78, 0.10, -0.14, 7, 15, 22)
    # companions
    stem_objs.append(tube('CompAStem', [(-0.68, 0, 0.22), (-0.72, 0.5, 0.25), (-0.78, 0.9, 0.28), (-0.8, 1.16, 0.3)], [0.20, 0.16, 0.12, 0.10], mStem, parent=root, sides=10))
    make_cap('CompA', (-0.8, 1.16, 0.3), 0.58, 0.45, -0.10, 0.16, 13, 7, 14)
    stem_objs.append(tube('CompBStem', [(0.76, 0, -0.32), (0.8, 0.38, -0.33), (0.84, 0.7, -0.35), (0.85, 0.9, -0.36)], [0.16, 0.13, 0.10, 0.085], mStem, parent=root, sides=9))
    make_cap('CompB', (0.85, 0.9, -0.36), 0.46, 0.36, 0.16, 0.12, 19, 6, 12)
    stem_objs.append(tube('CompCStem', [(0.3, 0, 0.72), (0.32, 0.26, 0.74), (0.34, 0.48, 0.77)], [0.09, 0.07, 0.055], mStem, parent=root, sides=8))
    make_cap('CompC', (0.34, 0.48, 0.77), 0.27, 0.22, -0.12, -0.10, 27, 4, 9)

    # mossy base and ferns
    moss_objs.append(lumpy_ico('MossBase', (1.35, 0.16, 1.05), (0, 0.02, 0.05), mMoss, root, seed=81, subdiv=3, rough=0.22))
    for i in range(5):
        a = i / 5 * TAU + 0.4
        moss_objs.append(lumpy_ico(f'MossPatch{i}', (0.36, 0.07, 0.28), (math.cos(a) * 0.85, 0.08, math.sin(a) * 0.7), mMossL if i % 2 else mMoss, root, seed=i + 90, subdiv=2, rough=0.25))
    for i in range(16):
        a = i / 16 * TAU + 0.15
        rad = 0.55 + (i % 4) * 0.14
        fern_objs.append(blade_at(f'Fern{i}', 0.42 + (i % 3) * 0.13, 0.13 + (i % 2) * 0.04, 0.03, mLeaf if i % 3 else mLeafD, parent=root,
                                  origin=(math.cos(a) * rad, 0.06 + (i % 2) * 0.04, math.sin(a) * rad), heading=a + 0.25 * math.sin(i * 2.3),
                                  tilt=-0.22 + (i % 3) * 0.12, bend=0.16, tip=-0.06, subdiv=2))
    # tiny glowing mushrooms around the roots
    for i, (x, z, mt) in enumerate([(1.05, 0.55, mGlowG), (-1.0, -0.55, mGlowT), (0.35, -1.05, mGlowG), (-0.25, 1.0, mGlowT), (1.15, -0.2, mGlowG)]):
        stem_objs.append(add_cyl(f'GlowStem{i}', 0.022, 0.03, 0.12, loc=(x, 0.06, z), material=mStem, parent=root, segs=6))
        glow_objs.append(lathe(f'GlowCap{i}', [(0.06, 0.0), (0.10, 0.03), (0.075, 0.08), (0.03, 0.11), (0.001, 0.12)], loc=(x, 0.12, z), material=mt, parent=root, segs=10, sharp_deg=45))

    join(stem_objs, 'Stems')
    join(cap_objs, 'Caps')
    join(gill_objs, 'Gills')
    join(spot_objs, 'Spots')
    join(moss_objs, 'Moss')
    join(fern_objs, 'Ferns')
    join(glow_objs, 'GlowCaps')
    bounds_report('tree_mushroom')
    assert bpy.data.objects.get('TreeMushroomRoot') is not None
    export_glb('tree_mushroom.glb')


def main():
    build_isle()
    build_lantern()
    build_moonflower()
    build_twisted_tree()
    build_pine_tree()
    build_mushroom_tree()


if __name__ == '__main__':
    main()
