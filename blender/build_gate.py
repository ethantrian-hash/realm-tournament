"""Build the Moon Gate arch for Realm Tournament (public/models/gate.glb)."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset_scene()
root = node('GateRoot')
random.seed(23)

# ------------------------------------------------------------------ materials
M = {}
M['stone'] = mat('Gate_Stone', '#3b367a', roughness=0.82)
M['stoneD'] = mat('Gate_StoneDark', '#292456', roughness=0.86)
M['stoneL'] = mat('Gate_StoneLight', '#5b53a0', roughness=0.8)
M['moon'] = mat('Gate_Moonstone', '#d9d5f2', roughness=0.42)
M['moonD'] = mat('Gate_MoonstoneShade', '#aaa4d6', roughness=0.5)
M['gold'] = mat('Gate_Gold', '#ffd166', metallic=0.78, roughness=0.26)
M['goldD'] = mat('Gate_GoldDark', '#b27a2b', metallic=0.72, roughness=0.34)
M['violet'] = mat('Gate_Violet', '#6b52c8', roughness=0.6)
M['glow'] = mat('Gate_Glow', '#b8a2ff', roughness=0.3, emission='#8f6bff', emission_strength=2.2)
M['glowTeal'] = mat('Gate_GlowTeal', '#9ff2e2', roughness=0.3, emission='#4fd8c4', emission_strength=1.6)
M['glowGold'] = mat('Gate_GlowGold', '#ffe6a8', roughness=0.3, emission='#ffc24d', emission_strength=1.8)
M['crystal'] = mat('Gate_Crystal', '#c9c2ff', roughness=0.12, metallic=0.1, emission='#9f8cff', emission_strength=1.1, alpha=0.82)
M['iron'] = mat('Gate_Iron', '#26244d', metallic=0.55, roughness=0.46)

# ------------------------------------------------------------------ helpers
def fluted_column(parent, name, x, y0, y1, r0, r1, curve=0.0, segs=16):
    """A gently curved, fluted moonstone column with gold collars."""
    pts = []
    n = 9
    for i in range(n):
        t = i / (n - 1)
        yy = y0 + (y1 - y0) * t
        xx = x + math.sin(t * math.pi) * curve
        pts.append((xx, yy, 0.0))
    radii = [r0 + (r1 - r0) * (i / (n - 1)) for i in range(n)]
    tube(name + '_shaft', pts, radius=radii, material=M['stone'], parent=parent, sides=segs, smooth=True, sharp_deg=60.0)
    # flutes: thin raised ribs around the front half of the shaft
    for k in range(5):
        a = -0.9 + k * 0.45
        fpts = []
        for i in range(n):
            t = i / (n - 1)
            rr = radii[i] + 0.012
            fpts.append((pts[i][0] + math.cos(a) * rr, pts[i][1], math.sin(a) * rr))
        tube(name + '_flute', fpts, radius=0.018, material=M['stoneL'], parent=parent, sides=5)
    # base and capital collars
    add_cyl(name + '_base', r0 + 0.18, r0 + 0.24, 0.22, loc=(x, y0 + 0.11, 0), material=M['stoneD'], parent=parent, segs=14, bevel_w=0.03)
    add_cyl(name + '_baseGold', r0 + 0.13, r0 + 0.13, 0.07, loc=(x, y0 + 0.25, 0), material=M['goldD'], parent=parent, segs=14)
    add_cyl(name + '_cap', r1 + 0.2, r1 + 0.12, 0.2, loc=(pts[-1][0], y1 + 0.08, 0), material=M['stoneD'], parent=parent, segs=14, bevel_w=0.03)
    add_cyl(name + '_capGold', r1 + 0.22, r1 + 0.22, 0.07, loc=(pts[-1][0], y1 + 0.2, 0), material=M['gold'], parent=parent, segs=14)
    # little crescent finial on each pillar
    add_torus(name + '_finialCrescent', 0.22, 0.055, loc=(pts[-1][0], y1 + 0.5, 0.02), rot=(0, 0.2, 0.6), material=M['gold'], parent=parent, major_segs=18, minor_segs=6, arc=math.pi * 1.25, start=0.4)
    star(name + '_finialStar', 5, 0.14, 0.055, 0.035, loc=(pts[-1][0] + 0.05, y1 + 0.72, 0.02), material=M['glowGold'], parent=parent)
    return pts


def moon_disc(parent, name, x, y, z, r=0.34, ry=0.0):
    g = node(name, parent, loc=(x, y, z), rot=(0, ry, 0))
    add_cyl(name + '_disc', r, r, 0.08, loc=(0, 0, 0), rot=(math.pi / 2, 0, 0), material=M['moonD'], parent=g, segs=20)
    add_torus(name + '_ring', r + 0.035, 0.045, loc=(0, 0, 0.045), material=M['gold'], parent=g, major_segs=20, minor_segs=6)
    # crescent inlay
    add_torus(name + '_crescent', r * 0.62, 0.035, loc=(0, 0, 0.055), rot=(0, 0, 0.5), material=M['gold'], parent=g, major_segs=16, minor_segs=5, arc=math.pi * 1.3, start=0.35)
    star(name + '_star', 5, r * 0.22, r * 0.09, 0.025, loc=(r * 0.35, r * 0.35, 0.06), material=M['glowGold'], parent=g)
    for k in range(4):
        a = k * 1.7 + 0.4
        add_ico(name + '_stud', 0.035, 0, loc=(math.cos(a) * r * 0.8, math.sin(a) * r * 0.8, 0.06), material=M['gold'], parent=g)
    return g


def rune_row(parent, name, x, y, z, width=2.6, count=9):
    for i in range(count):
        rx = x - width / 2 + width * (i / (count - 1))
        h = 0.1 + (i % 3) * 0.04
        add_box(name + '_rune', (0.035, h, 0.03), loc=(rx, y, z), rot=(0, 0, (i % 2 - 0.5) * 0.5), material=M['goldD'], parent=parent)
        if i % 3 == 0:
            add_ico(name + '_runeDot', 0.035, 0, loc=(rx, y + h / 2 + 0.06, z), material=M['glow'], parent=parent)


def hanging_lantern(parent, name, x, y, z, scale=1.0):
    add_cyl(name + '_chain', 0.018, 0.018, 0.42 * scale, loc=(x, y + 0.21 * scale, z), material=M['goldD'], parent=parent, segs=5)
    add_cyl(name + '_cap', 0.12 * scale, 0.16 * scale, 0.1 * scale, loc=(x, y, z), material=M['gold'], parent=parent, segs=8)
    add_sphere(name + '_glass', 0.15 * scale, loc=(x, y - 0.2 * scale, z), material=M['glow'], parent=parent, segs=12, rings=8)
    add_torus(name + '_ring', 0.13 * scale, 0.025 * scale, loc=(x, y - 0.36 * scale, z), rot=(math.pi / 2, 0, 0), material=M['goldD'], parent=parent, major_segs=12, minor_segs=5)
    add_cone(name + '_drop', 0.06 * scale, 0.16 * scale, loc=(x, y - 0.48 * scale, z), rot=(math.pi, 0, 0), material=M['crystal'], parent=parent, segs=6)


# ================================================================== PLINTH & STEPS
add_box('Gate_Plinth1', (4.7, 0.24, 1.5), loc=(0, 0.12, 0.0), material=M['stoneD'], parent=root, bevel_w=0.07, bevel_seg=2)
add_box('Gate_Plinth2', (4.35, 0.2, 1.3), loc=(0, 0.34, 0.0), material=M['stone'], parent=root, bevel_w=0.06, bevel_seg=2)
add_box('Gate_Plinth3', (4.0, 0.18, 1.12), loc=(0, 0.53, 0.0), material=M['stoneL'], parent=root, bevel_w=0.05, bevel_seg=2)
add_box('Gate_PlinthGold', (4.05, 0.035, 1.16), loc=(0, 0.62, 0.0), material=M['goldD'], parent=root, bevel_w=0.012, bevel_seg=1)
# front steps
add_box('Gate_Step1', (3.6, 0.14, 0.52), loc=(0, 0.07, 0.92), material=M['stoneD'], parent=root, bevel_w=0.04, bevel_seg=1)
add_box('Gate_Step2', (3.25, 0.14, 0.44), loc=(0, 0.21, 0.72), material=M['stone'], parent=root, bevel_w=0.04, bevel_seg=1)
add_box('Gate_Step3', (2.95, 0.14, 0.36), loc=(0, 0.35, 0.52), material=M['stoneL'], parent=root, bevel_w=0.04, bevel_seg=1)
# carved runes on the plinth front
rune_row(root, 'Gate_PlinthRunes', 0, 0.47, 0.575, width=3.2, count=13)
# gold crescent medallion on the plinth center
add_torus('Gate_PlinthCrescent', 0.42, 0.06, loc=(0, 0.36, 0.68), rot=(0, 0, 0.4), material=M['gold'], parent=root, major_segs=22, minor_segs=6, arc=math.pi * 1.35, start=0.3)
star('Gate_PlinthStar', 8, 0.18, 0.07, 0.04, loc=(0.08, 0.38, 0.7), material=M['glowGold'], parent=root)

# ================================================================== PILLARS
fluted_column(root, 'Gate_PillarL', -1.55, 0.62, 3.55, 0.28, 0.19, curve=-0.12)
fluted_column(root, 'Gate_PillarR', 1.55, 0.62, 3.55, 0.28, 0.19, curve=0.12)
# inner arch jambs (thin gold-edged moonstone strips framing the portal, clear of the opening)
for sx in (-1, 1):
    add_box('Gate_Jamb', (0.16, 2.9, 0.3), loc=(sx * 1.28, 2.02, 0.0), material=M['stoneL'], parent=root, bevel_w=0.03, bevel_seg=2)
    add_box('Gate_JambGold', (0.06, 2.9, 0.06), loc=(sx * 1.19, 2.02, 0.17), material=M['goldD'], parent=root, bevel_w=0.012, bevel_seg=1)
    for k in range(5):
        add_ico('Gate_JambStud', 0.045, 0, loc=(sx * 1.19, 1.0 + k * 0.5, 0.2), material=M['glow'], parent=root)
# moon discs on the pillar fronts
moon_disc(root, 'Gate_DiscL', -1.55, 2.35, 0.3, 0.36)
moon_disc(root, 'Gate_DiscR', 1.55, 2.35, 0.3, 0.36)
# gold bands around pillars
for sx in (-1, 1):
    for yy in (1.15, 2.95):
        add_torus('Gate_PillarBand', 0.25, 0.045, loc=(sx * 1.55, yy, 0.0), rot=(math.pi / 2, 0, 0), material=M['gold'], parent=root, major_segs=18, minor_segs=5)
# side obelisks / finials
for sx in (-1, 1):
    OX = sx * 2.12
    add_box('Gate_ObeliskBase', (0.62, 0.28, 0.62), loc=(OX, 0.76, 0.0), material=M['stoneD'], parent=root, bevel_w=0.045, bevel_seg=2)
    add_cyl('Gate_Obelisk', 0.13, 0.22, 1.75, loc=(OX, 1.76, 0.0), material=M['stone'], parent=root, segs=8, bevel_w=0.02)
    add_cyl('Gate_ObeliskGold', 0.16, 0.16, 0.08, loc=(OX, 2.62, 0.0), material=M['goldD'], parent=root, segs=8)
    add_cone('Gate_ObeliskTip', 0.16, 0.5, loc=(OX, 2.9, 0.0), material=M['moon'], parent=root, segs=8)
    add_sphere('Gate_ObeliskOrb', 0.12, loc=(OX, 3.2, 0.0), material=M['glow'], parent=root, segs=12, rings=8)
    star('Gate_ObeliskStar', 5, 0.16, 0.065, 0.035, loc=(OX, 3.42, 0.0), material=M['gold'], parent=root)
    # little crescent side wings
    add_torus('Gate_ObeliskCrescent', 0.34, 0.045, loc=(OX + sx * 0.12, 2.2, 0.0), rot=(0, 0, sx * 0.7), material=M['gold'], parent=root, major_segs=18, minor_segs=5, arc=math.pi * 1.2, start=0.4)

# ================================================================== GRAND CRESCENT CROWN
# A wide moon arch over the opening, high enough to keep the portal clear.
add_torus('Gate_CrownOuter', 2.02, 0.18, loc=(0, 3.02, 0.0), rot=(0, 0, 0), material=M['stone'], parent=root, major_segs=32, minor_segs=10, arc=math.pi, start=0.0)
add_torus('Gate_CrownInner', 1.72, 0.09, loc=(0, 3.02, 0.02), rot=(0, 0, 0), material=M['moon'], parent=root, major_segs=30, minor_segs=8, arc=math.pi, start=0.0)
add_torus('Gate_CrownGold', 1.9, 0.035, loc=(0, 3.02, 0.17), rot=(0, 0, 0), material=M['gold'], parent=root, major_segs=32, minor_segs=6, arc=math.pi, start=0.0)
# crescent horns curling up from the arch ends
for sx in (-1, 1):
    add_torus('Gate_CrownHorn', 0.42, 0.09, loc=(sx * 2.02, 3.02, 0.02), rot=(0, 0, sx * 0.2), material=M['moon'], parent=root, major_segs=18, minor_segs=6, arc=math.pi * 1.1, start=0.2 if sx > 0 else 1.0)
    add_sphere('Gate_CrownHornTip', 0.13, loc=(sx * 2.35, 3.36, 0.02), material=M['glowGold'], parent=root, segs=10, rings=6)
# central radiant star in the crown
star('Gate_CrownStar', 8, 0.52, 0.2, 0.12, loc=(0, 5.06, 0.02), material=M['glowGold'], parent=root)
star('Gate_CrownStar2', 4, 0.78, 0.1, 0.06, loc=(0, 5.06, -0.02), rot=(0, 0, math.pi / 4), material=M['gold'], parent=root)
add_sphere('Gate_CrownStarCore', 0.18, loc=(0, 5.06, 0.1), material=M['glow'], parent=root, segs=14, rings=10)
# small stars along the crown
for k in range(7):
    a = 0.22 + (k / 6) * (math.pi - 0.44)
    sx = math.cos(a) * 2.02
    sy = 3.02 + math.sin(a) * 2.02
    star('Gate_CrownSmallStar', 5, 0.13, 0.055, 0.03, loc=(sx, sy, 0.2), rot=(0, 0, a), material=M['glowGold'], parent=root)
# hanging crystal lanterns from the crown
hanging_lantern(root, 'Gate_LanternL', -1.12, 3.55, 0.25, 0.9)
hanging_lantern(root, 'Gate_LanternR', 1.12, 3.55, 0.25, 0.9)
# side hanging chains with crystals
for sx in (-1, 1):
    add_cyl('Gate_Chain', 0.016, 0.016, 0.7, loc=(sx * 1.9, 3.05, 0.2), material=M['goldD'], parent=root, segs=5)
    add_ico('Gate_ChainCrystal', 0.13, 1, loc=(sx * 1.9, 2.66, 0.2), scale=(0.7, 1.6, 0.7), material=M['crystal'], parent=root)
    add_ico('Gate_ChainCrystal2', 0.08, 1, loc=(sx * 1.9, 2.44, 0.2), scale=(0.6, 1.2, 0.6), material=M['glowTeal'], parent=root)

# ================================================================== CARVINGS & GLOW ACCENTS
# constellation inlays on the plinth and pillars
for (cx, cy, cz, sc) in [(-2.0, 0.45, 0.6, 0.8), (2.0, 0.45, 0.6, 0.8)]:
    for k in range(4):
        a = k * 1.6 + 0.3
        px = cx + math.cos(a) * 0.22 * sc
        py = cy + math.sin(a) * 0.18 * sc
        add_ico('Gate_ConstDot', 0.035, 0, loc=(px, py, cz), material=M['glow'], parent=root)
    for k in range(3):
        a1 = k * 1.6 + 0.3
        a2 = (k + 1) * 1.6 + 0.3
        x1 = cx + math.cos(a1) * 0.22 * sc; y1 = cy + math.sin(a1) * 0.18 * sc
        x2 = cx + math.cos(a2) * 0.22 * sc; y2 = cy + math.sin(a2) * 0.18 * sc
        dx, dy = x2 - x1, y2 - y1
        L = math.hypot(dx, dy)
        add_box('Gate_ConstLine', (L, 0.018, 0.02), loc=((x1 + x2) / 2, (y1 + y2) / 2, cz), rot=(0, 0, math.atan2(dy, dx)), material=M['goldD'], parent=root)
# glowing moon runes on the arch face
for k in range(9):
    a = 0.25 + (k / 8) * (math.pi - 0.5)
    px = math.cos(a) * 1.72
    py = 3.02 + math.sin(a) * 1.72
    add_box('Gate_ArchRune', (0.035, 0.16, 0.03), loc=(px, py, 0.2), rot=(0, 0, a + math.pi / 2), material=M['glow'], parent=root)
# small floating crystals around the crown
for k in range(8):
    a = k / 8 * math.tau
    rr = 2.55 + (k % 2) * 0.25
    add_ico('Gate_FloatCrystal', 0.09 + (k % 3) * 0.03, 1, loc=(math.cos(a) * rr, 3.0 + math.sin(a) * 1.55, -0.2 + (k % 2) * 0.2),
            rot=(a, a * 0.5, a * 0.2), scale=(0.7, 1.5, 0.7), material=M['crystal'] if k % 2 else M['glowTeal'], parent=root)
# little gold stars on the plinth corners
for sx in (-1, 1):
    star('Gate_PlinthCornerStar', 5, 0.14, 0.055, 0.03, loc=(sx * 2.1, 0.66, 0.55), material=M['gold'], parent=root)

# ================================================================== PACK DOWN DRAW CALLS
def descendants(o):
    out = []
    for c in o.children:
        out.append(c)
        out.extend(descendants(c))
    return out


meshes = [o for o in descendants(root) if o.type == 'MESH']
groups = {}
for o in meshes:
    key = o.data.materials[0].name if o.data.materials else 'none'
    groups.setdefault(key, []).append(o)
for key, objs in groups.items():
    join(objs, f'Gate_{key}')
print('PACK', len(meshes), '->', len(groups), 'meshes')

tris = 0
for o in bpy.data.objects:
    if o.type == 'MESH':
        tris += sum(max(1, len(p.vertices) - 2) for p in o.data.polygons)
print('TRIS', tris, 'MESHES', sum(1 for o in bpy.data.objects if o.type == 'MESH'))
bpy.context.view_layer.update()
mins = [1e9, 1e9, 1e9]; maxs = [-1e9, -1e9, -1e9]
for o in bpy.data.objects:
    if o.type != 'MESH':
        continue
    for corner in o.bound_box:
        w = o.matrix_world @ Vector(corner)
        t = (w.x, w.z, -w.y)
        for i in range(3):
            mins[i] = min(mins[i], t[i]); maxs[i] = max(maxs[i], t[i])
print('BOUNDS x %.2f..%.2f  y %.2f..%.2f  z %.2f..%.2f' % (mins[0], maxs[0], mins[1], maxs[1], mins[2], maxs[2]))
os.makedirs(os.path.join(ROOT_DIR, 'blender', 'source'), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT_DIR, 'blender', 'source', 'gate.blend'))
export_glb('gate.glb')
