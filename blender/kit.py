"""Shared authoring kit for Realm Tournament cast and stage models.

Coordinates are Three.js space (X right, Y up, +Z front) and are converted by common.py.
Every helper here accepts Three-space loc/rot/scale, including scale=(sx, sy, sz).
"""
import sys, os, math, json, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from common import *
from mathutils import Vector
import bmesh
import bpy

TAU = math.tau
SIN = math.sin
COS = math.cos
PI = math.pi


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


def add_box(name, size=(1, 1, 1), loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, **kw):
    return common.add_box(name, size=size, loc=loc, rot=rot, material=material, parent=parent, **kw)


def mesh_from_verts(name, verts, faces, material, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), **kw):
    return common.mesh_from_verts(name, verts, faces, material, parent=parent, loc=loc, rot=rot, scale=_s3(scale), **kw)


def fresh():
    common.reset_scene()
    common._materials.clear()


# ---------------------------------------------------------------- organic helpers
def lumpy(name, scale, loc, material, parent=None, seed=1, subdiv=2, rough=0.15, rot=(0, 0, 0), smooth=True, sharp_deg=180.0):
    """Deformed icosphere (unit radius). scale is half-extent in Three XYZ."""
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


def blade(name, length, width, thick, material, parent=None, origin=(0, 0, 0),
          heading=0.0, tilt=0.0, bend=0.10, tip=0.0, twist=0.0, subdiv=2, roll=0.0):
    """Pointed leaf / petal / feather / flame blade. Extends along +Z before heading rotation.
    heading rotates around Y; tilt>0 droops the tip; bend lifts the middle (fraction of length)."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0)
    bm.verts.index_update()
    ct, st = math.cos(tilt), math.sin(tilt)
    ch, sh = math.cos(heading), math.sin(heading)
    cr, sr = math.cos(roll), math.sin(roll)
    ox, oy, oz = origin
    verts = []
    for v in bm.verts:
        sx, sy, sz = v.co.x, v.co.z, -v.co.y
        t = (sz + 1.0) * 0.5
        prof = max(0.0, math.sin(math.pi * (t ** 0.82))) ** 0.72
        prof *= (1.0 - 0.18 * t)
        x = sx * width * 0.5 * prof
        y = sy * thick * 0.5 * prof
        z = t * length
        y += bend * math.sin(math.pi * t) * length + tip * (t ** 2.2) * length
        if twist:
            a = twist * t
            x, y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
        if roll:
            y, x = y * cr - x * sr, y * sr + x * cr
        y1 = y * ct - z * st
        z1 = y * st + z * ct
        x2 = x * ch + z1 * sh
        z2 = -x * sh + z1 * ch
        verts.append((x2 + ox, y1 + oy, z2 + oz))
    faces = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    return mesh_from_verts(name, verts, faces, material, parent=parent, smooth=True, sharp_deg=180.0)


def plate_xy(name, outline, thickness, material, parent=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    """Lens-shaped plate in the Three XY plane from a 2D outline [(x, y), ...] (counter-clockwise)."""
    n = len(outline)
    cx = sum(p[0] for p in outline) / n
    cy = sum(p[1] for p in outline) / n
    verts = []
    for z in (-thickness * 0.5, thickness * 0.5):
        for (x, y) in outline:
            verts.append((x, y, z))
    cfront = len(verts); verts.append((cx, cy, thickness * 0.5 + 0.004))
    cback = len(verts); verts.append((cx, cy, -thickness * 0.5 - 0.004))
    faces = []
    for i in range(n):
        j = (i + 1) % n
        faces.append((cfront, i, j))
        faces.append((cback, n + j, n + i))
        faces.append((i, n + i, n + j, j))
    return mesh_from_verts(name, verts, faces, material, parent=parent, loc=loc, rot=rot, smooth=True, sharp_deg=42.0)


def cloth(name, rings, material, parent=None, segs=28, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True, sharp_deg=70.0, caps=True):
    """Revolved cloth with folds. Each ring: (y, r, sx, sz, amp, folds, phase, ywave)."""
    verts, faces = [], []
    n = len(rings)
    for (y, r, sx, sz, amp, folds, phase, ywave) in rings:
        for j in range(segs):
            a = (j / segs) * TAU
            rr = r + amp * math.cos(folds * a + phase)
            yy = y + ywave * math.sin(folds * a + phase + 0.8)
            verts.append((math.cos(a) * rr * sx, yy, math.sin(a) * rr * sz))
    for i in range(n - 1):
        for j in range(segs):
            nj = (j + 1) % segs
            a = i * segs + j; b = (i + 1) * segs + j
            c = (i + 1) * segs + nj; d = i * segs + nj
            faces.append((a, d, c, b))
    if caps:
        cb = len(verts); verts.append((0, rings[0][0], 0))
        for j in range(segs):
            faces.append((cb, j, (j + 1) % segs))
        ct = len(verts); verts.append((0, rings[-1][0], 0))
        base = (n - 1) * segs
        for j in range(segs):
            faces.append((ct, base + (j + 1) % segs, base + j))
    return mesh_from_verts(name, verts, faces, material, parent=parent, loc=loc, rot=rot, smooth=smooth, sharp_deg=sharp_deg)


def arc_shell(name, profile, material, parent=None, arc=math.radians(220), center=-math.pi / 2, segs=18, loc=(0, 0, 0), rot=(0, 0, 0), sharp_deg=70.0):
    """Open curved cloth/metal shell revolved around Y over an arc. profile: [(radius, y), ...]."""
    rings = len(profile)
    verts, faces = [], []
    for (rad, y) in profile:
        for j in range(segs + 1):
            a = center - arc / 2 + (j / segs) * arc
            verts.append((math.cos(a) * rad, y, math.sin(a) * rad))
    for i in range(rings - 1):
        for j in range(segs):
            a = i * (segs + 1) + j; b = (i + 1) * (segs + 1) + j
            c = (i + 1) * (segs + 1) + j + 1; d = i * (segs + 1) + j + 1
            faces.append((a, b, c, d))
    return mesh_from_verts(name, verts, faces, material, parent=parent, loc=loc, rot=rot, smooth=True, sharp_deg=sharp_deg, recalc=True)


def ribbon(name, points, width=0.1, thick=0.03, material=None, parent=None, sides=4, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    """Flat cloth ribbon swept along a polyline."""
    return tube(name, points, radius=width, material=material, parent=parent, sides=sides, loc=loc, rot=rot, scale=(scale[0], scale[1], scale[2]))


def eye_pair(prefix, parent, x, y, z, r=0.11, mat_white=None, mat_iris=None, mat_pupil=None, mat_glint=None,
             scale=(1.0, 1.1, 0.5), gap=0.0, iris_scale=(0.62, 0.62, 0.42), pupil_scale=(0.42, 1.35, 0.42),
             glint=True, iris_z=0.036, pupil_z=0.058, glint_r=0.024, look=(0.0, 0.0)):
    """Pair of layered eyes facing +Z. Returns list of (side, white, iris, pupil)."""
    out = []
    for s in (-1, 1):
        ex = s * x + look[0]
        ey = y + look[1]
        w = add_sphere(f'{prefix}_White{s}', r, loc=(ex, ey, z), scale=scale, material=mat_white, parent=parent, segs=20, rings=12)
        ir = None
        if mat_iris is not None:
            ir = add_sphere(f'{prefix}_Iris{s}', r, loc=(ex, ey, z + iris_z), scale=iris_scale, material=mat_iris, parent=parent, segs=18, rings=10)
        pu = add_sphere(f'{prefix}_Pupil{s}', r, loc=(ex, ey, z + pupil_z), scale=pupil_scale, material=mat_pupil, parent=parent, segs=16, rings=10)
        if glint:
            add_sphere(f'{prefix}_Glint{s}', glint_r, loc=(ex + 0.38 * r, ey + 0.32 * r, z + pupil_z + 0.02), scale=(0.85, 0.9, 0.45), material=mat_glint, parent=parent, segs=10, rings=6)
        out.append((s, w, ir, pu))
    return out


# ---------------------------------------------------------------- reporting / export
def bounds_and_tris():
    bpy.context.view_layer.update()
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
            t = (p.x, p.z, -p.y)
            for i in range(3):
                mn[i] = min(mn[i], t[i]); mx[i] = max(mx[i], t[i])
    return tri, [round(v, 2) for v in mn], [round(v, 2) for v in mx]


def glb_names(filename):
    path = os.path.join(common.MODEL_DIR, filename)
    data = open(path, 'rb').read()
    jlen = struct.unpack_from('<I', data, 12)[0]
    js = json.loads(data[20:20 + jlen].decode('utf-8'))
    return [n.get('name', '') for n in js.get('nodes', [])], js


def finish(filename, label, required=(), keep_parents=(), double_mats=(), save_blend=True):
    """Validate contract nodes, set backface culling, save .blend source and export + check GLB."""
    for n in required:
        o = bpy.data.objects.get(n)
        assert o is not None, f'{label}: missing required node {n}'
    tri, mn, mx = bounds_and_tris()
    meshes = [o for o in bpy.data.objects if o.type == 'MESH']
    print(f'ASSET {label} tris={tri} meshes={len(meshes)} bounds={mn}..{mx}')
    # closed meshes cull backfaces; open cloth / ribbon materials stay double sided
    for m in bpy.data.materials:
        m.use_backface_culling = True
    for name in double_mats:
        m = bpy.data.materials.get(name)
        if m is not None:
            m.use_backface_culling = False
    if save_blend:
        os.makedirs(os.path.join(ROOT_DIR, 'blender', 'source'), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT_DIR, 'blender', 'source', f'{label}.blend'))
    export_glb(filename)
    names, js = glb_names(filename)
    missing = [n for n in required if n not in names]
    if missing:
        raise RuntimeError(f'{filename}: GLB missing nodes {missing}')
    print(f'GLB_OK {filename} bytes={os.path.getsize(os.path.join(common.MODEL_DIR, filename))} nodes={len(names)} mats={len(js.get("materials", []))}')
