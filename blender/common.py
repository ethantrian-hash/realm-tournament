"""Shared headless Blender kit for Realm Tournament models.

Authoring convention: every coordinate is in Three.js space (X right, Y up, +Z front).
The kit converts to Blender space internally and exports glTF with +Y up, so a node placed
at Three (0, 1, 2) arrives in Three.js at (0, 1, 2).

Run with:  blender.exe --background --factory-startup --python blender/<script>.py
"""
import bpy
import bmesh
import math
import os
from mathutils import Vector, Matrix, Euler

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(ROOT_DIR, 'public', 'models')

# Three -> Blender: (x, y, z) -> (x, -z, y)
_C = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))
_CI = _C.inverted()


def T(x, y, z):
    """Three-space point -> Blender-space Vector."""
    return Vector((x, -z, y))


def R(rx=0.0, ry=0.0, rz=0.0):
    """Three-space Euler XYZ rotation -> Blender quaternion."""
    Rt = Euler((rx, ry, rz), 'XYZ').to_matrix()
    return (_C @ Rt @ _CI).to_quaternion()


def _srgb(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_rgba(hexcol, alpha=1.0):
    h = hexcol.lstrip('#')
    if len(h) == 3:
        h = ''.join(ch * 2 for ch in h)
    return tuple(_srgb(int(h[i:i + 2], 16) / 255.0) for i in (0, 2, 4)) + (alpha,)


# ---------------------------------------------------------------- scene / materials
def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    try:
        scene.render.engine = 'BLENDER_EEVEE'
    except Exception:
        pass
    return scene


_materials = {}


def mat(name, color, metallic=0.0, roughness=0.5, emission=None, emission_strength=0.0, alpha=1.0):
    """Create (or reuse) a Principled material. Color is a hex string in sRGB."""
    if name in _materials:
        return _materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    rgba = hex_rgba(color, 1.0)
    bsdf.inputs['Base Color'].default_value = rgba
    bsdf.inputs['Metallic'].default_value = metallic
    bsdf.inputs['Roughness'].default_value = roughness
    if 'Alpha' in bsdf.inputs:
        bsdf.inputs['Alpha'].default_value = alpha
    if emission:
        er = hex_rgba(emission, 1.0)
        for key in ('Emission Color', 'Emission'):
            if key in bsdf.inputs:
                try:
                    bsdf.inputs[key].default_value = er
                except Exception:
                    pass
        if 'Emission Strength' in bsdf.inputs:
            bsdf.inputs['Emission Strength'].default_value = emission_strength
    m.diffuse_color = hex_rgba(color, alpha)
    if alpha < 1.0:
        try:
            m.blend_method = 'BLEND'
        except Exception:
            pass
        try:
            m.surface_render_method = 'BLENDED'
        except Exception:
            pass
    _materials[name] = m
    return m


def node(name, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    """Empty transform node (pivot/group)."""
    e = bpy.data.objects.new(name, None)
    e.empty_display_size = 0.12
    bpy.context.scene.collection.objects.link(e)
    if parent is not None:
        e.parent = parent
    e.location = T(*loc)
    e.rotation_mode = 'QUATERNION'
    e.rotation_quaternion = R(*rot)
    e.scale = scale
    return e


# ---------------------------------------------------------------- mesh finalising
def _link(obj, parent, loc, rot, scale):
    bpy.context.scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    obj.location = T(*loc)
    obj.rotation_mode = 'QUATERNION'
    obj.rotation_quaternion = R(*rot)
    obj.scale = scale
    return obj


def _finish_mesh(obj, material, smooth=True, sharp_deg=38.0, recalc=True, flat=False):
    me = obj.data
    if material is not None:
        me.materials.append(material)
    bm = bmesh.new()
    bm.from_mesh(me)
    if recalc:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    if flat or not smooth:
        for f in bm.faces:
            f.smooth = False
    else:
        for f in bm.faces:
            f.smooth = True
        for e in bm.edges:
            if len(e.link_faces) == 2:
                try:
                    ang = e.calc_face_angle(0.0)
                except Exception:
                    ang = 0.0
                e.smooth = ang < math.radians(sharp_deg)
            else:
                e.smooth = False
    bm.to_mesh(me)
    bm.free()
    me.update()
    return obj


def mesh_from_verts(name, verts_t, faces, material, parent=None, loc=(0, 0, 0), rot=(0, 0, 0),
                    scale=(1, 1, 1), smooth=True, sharp_deg=38.0, recalc=True, flat=False):
    """verts_t: iterable of Three-space local coords (x, y, z). faces: index tuples."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([T(*v) for v in verts_t], [], [tuple(f) for f in faces])
    me.update()
    obj = bpy.data.objects.new(name, me)
    _link(obj, parent, loc, rot, scale)
    return _finish_mesh(obj, material, smooth=smooth, sharp_deg=sharp_deg, recalc=recalc, flat=flat)


def _bm_to_obj(name, bm, material, parent, loc, rot, scale, smooth, sharp_deg, recalc=True):
    # bmesh is authored in Three local coords already (x right, y up, z front).
    me = bpy.data.meshes.new(name)
    for v in bm.verts:
        v.co = T(v.co.x, v.co.y, v.co.z)
    bm.to_mesh(me)
    bm.free()
    me.update()
    obj = bpy.data.objects.new(name, me)
    _link(obj, parent, loc, rot, scale)
    return _finish_mesh(obj, material, smooth=smooth, sharp_deg=sharp_deg, recalc=recalc)


def bevel(obj, width=0.03, segments=2, angle_deg=40.0):
    """Add and apply a bevel modifier (safe no-op for tiny geometry)."""
    if width <= 0:
        return obj
    mod = obj.modifiers.new('Bevel', 'BEVEL')
    mod.width = width
    mod.segments = segments
    mod.limit_method = 'ANGLE'
    mod.angle_limit = math.radians(angle_deg)
    mod.harden_normals = False
    bpy.context.view_layer.objects.active = obj
    try:
        bpy.ops.object.modifier_apply(modifier=mod.name)
    except Exception:
        obj.modifiers.remove(mod)
    # re-mark sharp edges after bevel
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:
        if len(e.link_faces) == 2:
            try:
                ang = e.calc_face_angle(0.0)
            except Exception:
                ang = 0.0
            e.smooth = ang < math.radians(45.0)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()
    return obj


def add_box(name, size=(1, 1, 1), loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None,
            bevel_w=0.0, bevel_seg=2, taper=None, flat=False):
    """Axis-aligned box authored in Three space. size=(w,h,d). taper=(sx_top,sz_top)."""
    sx, sy, sz = size
    hx, hy, hz = sx / 2.0, sy / 2.0, sz / 2.0
    tx, tz = taper if taper else (1.0, 1.0)
    v = [
        (-hx, -hy, -hz), (hx, -hy, -hz), (hx, -hy, hz), (-hx, -hy, hz),
        (-hx * tx, hy, -hz * tz), (hx * tx, hy, -hz * tz), (hx * tx, hy, hz * tz), (-hx * tx, hy, hz * tz),
    ]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    obj = mesh_from_verts(name, v, f, material, parent, loc, rot, smooth=not flat, flat=flat)
    if bevel_w > 0:
        bevel(obj, bevel_w, bevel_seg)
    return obj


def add_cyl(name, r_top, r_bot, h, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None,
            segs=20, smooth=True, sharp_deg=42.0, scale=(1, 1, 1), cap=True, bevel_w=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=cap, cap_tris=False, segments=segs, radius1=r_bot, radius2=r_top, depth=h)
    # bmesh axis is Blender Z; remap to Three Y: (x, z, -y)
    for v in bm.verts:
        v.co = Vector((v.co.x, v.co.z, -v.co.y))
    obj = _bm_to_obj(name, bm, material, parent, loc, rot, scale, smooth, sharp_deg)
    if bevel_w > 0:
        bevel(obj, bevel_w, 2)
    return obj


def add_cone(name, r, h, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, segs=16, **kw):
    return add_cyl(name, 0.0005, r, h, loc=loc, rot=rot, material=material, parent=parent, segs=segs, **kw)


def add_sphere(name, r=1.0, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None,
               segs=24, rings=16, scale=(1, 1, 1), smooth=True, sharp_deg=180.0):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=r)
    # bmesh poles along Blender Z -> Three Y: (x, z, -y)
    for v in bm.verts:
        v.co = Vector((v.co.x, v.co.z, -v.co.y))
    return _bm_to_obj(name, bm, material, parent, loc, rot, scale, smooth, sharp_deg)


def add_ico(name, r=1.0, subdiv=1, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None,
            scale=(1, 1, 1), smooth=False, sharp_deg=38.0):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=r)
    for v in bm.verts:
        v.co = Vector((v.co.x, v.co.z, -v.co.y))
    return _bm_to_obj(name, bm, material, parent, loc, rot, scale, smooth, sharp_deg)


def add_torus(name, major=1.0, minor=0.1, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None,
              major_segs=24, minor_segs=10, arc=math.tau, scale=(1, 1, 1), start=0.0):
    """Torus lying in the Three XY plane (normal +Z), like THREE.TorusGeometry."""
    verts, faces = [], []
    closed = abs(arc - math.tau) < 1e-4
    n_major = major_segs if closed else major_segs + 1
    for i in range(n_major):
        a = start + (i / major_segs) * arc
        ca, sa = math.cos(a), math.sin(a)
        for j in range(minor_segs):
            b = (j / minor_segs) * math.tau
            rr = major + minor * math.cos(b)
            verts.append((ca * rr, sa * rr, minor * math.sin(b)))
    for i in range(major_segs if closed else major_segs):
        ni = (i + 1) % n_major if closed else i + 1
        if not closed and ni >= n_major:
            break
        for j in range(minor_segs):
            nj = (j + 1) % minor_segs
            a = i * minor_segs + j
            b = ni * minor_segs + j
            c = ni * minor_segs + nj
            d = i * minor_segs + nj
            faces.append((a, d, c, b))
    return mesh_from_verts(name, verts, faces, material, parent, loc, rot, scale, smooth=True, sharp_deg=180.0)


def lathe(name, profile, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, segs=24,
          scale=(1, 1, 1), smooth=True, sharp_deg=48.0, ry_offset=0.0):
    """Revolve a profile [(radius, y), ...] around the Three Y axis."""
    verts, faces = [], []
    rings = len(profile)
    for (rad, y) in profile:
        for j in range(segs):
            a = ry_offset + (j / segs) * math.tau
            verts.append((math.cos(a) * rad, y, math.sin(a) * rad))
    for i in range(rings - 1):
        for j in range(segs):
            nj = (j + 1) % segs
            a = i * segs + j
            b = (i + 1) * segs + j
            c = (i + 1) * segs + nj
            d = i * segs + nj
            faces.append((a, b, c, d))
    # close bottom / top with centre fans when the profile does not reach the axis
    if profile[0][0] > 1e-4:
        ci = len(verts); verts.append((0, profile[0][1], 0))
        for j in range(segs):
            faces.append((ci, (j + 1) % segs, j))
    if profile[-1][0] > 1e-4:
        ci = len(verts); verts.append((0, profile[-1][1], 0))
        base = (rings - 1) * segs
        for j in range(segs):
            faces.append((ci, base + j, base + (j + 1) % segs))
    obj = mesh_from_verts(name, verts, faces, material, parent, loc, rot, scale, smooth=smooth, sharp_deg=sharp_deg)
    # make sure faces point outward (lathe profiles are usually bottom -> top)
    bm = bmesh.new(); bm.from_mesh(obj.data)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(obj.data); bm.free(); obj.data.update()
    return obj


def tube(name, points, radius=0.1, material=None, parent=None, sides=10, loc=(0, 0, 0), rot=(0, 0, 0),
         scale=(1, 1, 1), smooth=True, sharp_deg=180.0, caps=True, closed=False):
    """Sweep a round tube along a polyline in Three local coords. radius: float or list per point."""
    pts = [Vector(p) for p in points]
    n = len(pts)
    if n < 2:
        raise ValueError('tube needs at least 2 points')
    radii = [radius] * n if isinstance(radius, (int, float)) else list(radius)
    if len(radii) != n:
        raise ValueError('radius list length must match points')
    tangents = []
    for i in range(n):
        if closed:
            t = pts[(i + 1) % n] - pts[(i - 1) % n]
        elif i == 0:
            t = pts[1] - pts[0]
        elif i == n - 1:
            t = pts[-1] - pts[-2]
        else:
            t = pts[i + 1] - pts[i - 1]
        tangents.append(t.normalized() if t.length > 1e-8 else Vector((0, 1, 0)))
    # parallel transport frame
    t0 = tangents[0]
    ref = Vector((0, 0, 1)) if abs(t0.z) < 0.9 else Vector((1, 0, 0))
    nrm = (ref - t0 * ref.dot(t0)).normalized()
    verts, faces = [], []
    frames = []
    prev_t = t0
    for i in range(n):
        t = tangents[i]
        axis = prev_t.cross(t)
        if axis.length > 1e-7:
            ang = prev_t.angle(t)
            nrm = (Matrix.Rotation(ang, 3, axis.normalized()) @ nrm)
        nrm = (nrm - t * nrm.dot(t)).normalized()
        b = t.cross(nrm).normalized()
        frames.append((nrm, b))
        prev_t = t
    for i in range(n):
        nrm, b = frames[i]
        for j in range(sides):
            a = (j / sides) * math.tau
            p = pts[i] + nrm * (math.cos(a) * radii[i]) + b * (math.sin(a) * radii[i])
            verts.append((p.x, p.y, p.z))
    seg_count = n if closed else n - 1
    for i in range(seg_count):
        ni = (i + 1) % n
        for j in range(sides):
            nj = (j + 1) % sides
            a = i * sides + j
            b = ni * sides + j
            c = ni * sides + nj
            d = i * sides + nj
            faces.append((a, b, c, d))
    if caps and not closed:
        ci = len(verts); verts.append(tuple(pts[0]))
        for j in range(sides):
            faces.append((ci, (j + 1) % sides, j))
        ci = len(verts); verts.append(tuple(pts[-1]))
        base = (n - 1) * sides
        for j in range(sides):
            faces.append((ci, base + j, base + (j + 1) % sides))
    return mesh_from_verts(name, verts, faces, material, parent, loc, rot, scale, smooth=smooth, sharp_deg=sharp_deg)


def star(name, points=5, outer=0.5, inner=0.22, depth=0.08, loc=(0, 0, 0), rot=(0, 0, 0), material=None,
         parent=None, scale=(1, 1, 1)):
    """Extruded star in the Three XY plane, thickness along Z."""
    verts, faces = [], []
    n = points * 2
    for layer, z in ((0, -depth / 2), (1, depth / 2)):
        for i in range(n):
            a = math.pi / 2 + i * math.pi / points
            r = outer if i % 2 == 0 else inner
            verts.append((math.cos(a) * r, math.sin(a) * r, z))
    faces.append(tuple(range(n - 1, -1, -1)))
    faces.append(tuple(range(n, 2 * n)))
    for i in range(n):
        ni = (i + 1) % n
        faces.append((i, ni, n + ni, n + i))
    return mesh_from_verts(name, verts, faces, material, parent, loc, rot, scale, smooth=False, flat=True)


def join(objs, name):
    """Join mesh objects (sharing one material usually) into a single object."""
    objs = [o for o in objs if o is not None]
    if not objs:
        return None
    if len(objs) == 1:
        objs[0].name = name
        return objs[0]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    active = bpy.context.view_layer.objects.active
    active.name = name
    return active


def mirror_x(objs, parent=None, name_suffix='_R', pivot=None):
    """Duplicate mesh objects mirrored across X. Returns new objects (parents kept)."""
    out = []
    for o in objs:
        bpy.ops.object.select_all(action='DESELECT')
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.duplicate()
        d = bpy.context.view_layer.objects.active
        # mirror the mesh data in Blender X (same axis as Three X)
        d.scale.x *= -1
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        # flip normals back after negative scale
        bm = bmesh.new(); bm.from_mesh(d.data)
        for f in bm.faces:
            f.normal_flip()
        bm.to_mesh(d.data); bm.free(); d.data.update()
        d.name = o.name + name_suffix
        out.append(d)
    return out


# ---------------------------------------------------------------- export
def export_glb(filename, root=None, check=True):
    os.makedirs(MODEL_DIR, exist_ok=True)
    path = os.path.join(MODEL_DIR, filename)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        export_yup=True,
        export_apply=True,
        export_animations=False,
        export_cameras=False,
        export_lights=False,
        export_extras=True,
        export_texcoords=False,
        export_normals=True,
        export_materials='EXPORT',
    )
    if check:
        assert os.path.exists(path) and os.path.getsize(path) > 500, 'GLB export failed'
        print('EXPORTED', path, os.path.getsize(path), 'bytes')
    return path
