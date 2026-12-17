"""Sir Vael, the Silver Knight — remastered boss/companion model (Blender 5.3 headless).

Run:  blender.exe --background --factory-startup --python blender/build_vael.py
Output: public/models/vael.glb  (+ blender/source/vael.blend)
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from common import (add_sphere as _add_sphere, add_ico as _add_ico, add_torus as _add_torus, lathe as _lathe,
                    tube as _tube, star as _star, add_cyl as _add_cyl, add_box as _add_box,
                    mesh_from_verts as _mesh_from_verts, add_cone as _add_cone)

TAU = math.tau
reset_scene()


# common._link() applies scale directly in Blender axes; author scale in Three axes and convert here.
def BS(scale):
    return (scale[0], scale[2], scale[1])


def add_sphere(name, r=1.0, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, segs=24, rings=16, scale=(1, 1, 1), **kw):
    return _add_sphere(name, r=r, loc=loc, rot=rot, material=material, parent=parent, segs=segs, rings=rings, scale=BS(scale), **kw)


def add_ico(name, r=1.0, subdiv=1, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, scale=(1, 1, 1), **kw):
    return _add_ico(name, r=r, subdiv=subdiv, loc=loc, rot=rot, material=material, parent=parent, scale=BS(scale), **kw)


def add_torus(name, major=1.0, minor=0.1, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, scale=(1, 1, 1), **kw):
    return _add_torus(name, major=major, minor=minor, loc=loc, rot=rot, material=material, parent=parent, scale=BS(scale), **kw)


def lathe(name, profile, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, scale=(1, 1, 1), **kw):
    return _lathe(name, profile, loc=loc, rot=rot, material=material, parent=parent, scale=BS(scale), **kw)


def tube(name, points, radius=0.1, material=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), **kw):
    return _tube(name, points, radius=radius, material=material, parent=parent, loc=loc, rot=rot, scale=BS(scale), **kw)


def star(name, points=5, outer=0.5, inner=0.22, depth=0.08, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, scale=(1, 1, 1), **kw):
    return _star(name, points=points, outer=outer, inner=inner, depth=depth, loc=loc, rot=rot, material=material, parent=parent, scale=BS(scale), **kw)


def add_cyl(name, r_top, r_bot, h, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, scale=(1, 1, 1), **kw):
    return _add_cyl(name, r_top, r_bot, h, loc=loc, rot=rot, material=material, parent=parent, scale=BS(scale), **kw)


def add_cone(name, r, h, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, scale=(1, 1, 1), **kw):
    return _add_cone(name, r, h, loc=loc, rot=rot, material=material, parent=parent, scale=BS(scale), **kw)


def add_box(name, size=(1, 1, 1), loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None, **kw):
    return _add_box(name, size=size, loc=loc, rot=rot, material=material, parent=parent, **kw)


def mesh_from_verts(name, verts, faces, material, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), **kw):
    return _mesh_from_verts(name, verts, faces, material, parent=parent, loc=loc, rot=rot, scale=BS(scale), **kw)


# ---------------------------------------------------------------- materials
M_STEEL = mat('Vael_Steel', '#b9c5df', metallic=0.85, roughness=0.24)
M_BRIGHT = mat('Vael_SteelBright', '#e4ecfb', metallic=0.9, roughness=0.15)
M_DARK = mat('Vael_SteelDark', '#3f4a66', metallic=0.8, roughness=0.32)
M_BLUE = mat('Vael_SteelBlue', '#7484ab', metallic=0.82, roughness=0.27)
M_GOLD = mat('Vael_Gold', '#ffd166', metallic=0.85, roughness=0.22)
M_GOLD_D = mat('Vael_GoldDeep', '#bd862d', metallic=0.8, roughness=0.3)
M_CRIM = mat('Vael_Crimson', '#9c1c36', roughness=0.58)
M_CRIM_D = mat('Vael_CrimsonDark', '#6e1128', roughness=0.62)
M_CRIM_L = mat('Vael_CrimsonLight', '#c02e4c', roughness=0.55)
M_SKIN = mat('Vael_Skin', '#d9a98e', roughness=0.5)
M_SKIN_D = mat('Vael_SkinShade', '#bd8d76', roughness=0.56)
M_HAIR = mat('Vael_Hair', '#bdb6ae', roughness=0.72)
M_MOUST = mat('Vael_Moustache', '#71665f', roughness=0.72)
M_LEATHER = mat('Vael_Leather', '#3a2433', roughness=0.5)
M_VOID = mat('Vael_Dark', '#0e1122', roughness=0.5)
M_REDGLOW = mat('Vael_RedGlow', '#e00f30', roughness=0.2, emission='#e00f30', emission_strength=2.2)
M_GEM = mat('Vael_Gem', '#9fd0ff', roughness=0.15, emission='#79b6ff', emission_strength=2.4)
M_EYE_W = mat('Vael_EyeWhite', '#fff1dc', roughness=0.25)
M_IRIS = mat('Vael_Iris', '#4a6ea8', roughness=0.2)
for m in (M_CRIM, M_CRIM_D, M_CRIM_L):
    m.use_backface_culling = False


# ---------------------------------------------------------------- local helpers
def grid_cloth(name, cols, rows, pos_fn, material, parent, thickness=0.0, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True, sharp_deg=70):
    """Quad grid in Three coords. pos_fn(u, v) -> (x,y,z), u,v in [0,1]. Optional thickness (offset along -normal)."""
    verts, faces = [], []
    P = [[pos_fn(i / (cols - 1), j / (rows - 1)) for i in range(cols)] for j in range(rows)]
    for j in range(rows):
        for i in range(cols):
            verts.append(P[j][i])
    def idx(i, j): return j * cols + i
    for j in range(rows - 1):
        for i in range(cols - 1):
            faces.append((idx(i, j), idx(i + 1, j), idx(i + 1, j + 1), idx(i, j + 1)))
    if thickness > 0:
        base = len(verts)
        # approximate inner layer shifted -Z
        for j in range(rows):
            for i in range(cols):
                x, y, z = P[j][i]
                verts.append((x, y, z - thickness))
        for j in range(rows - 1):
            for i in range(cols - 1):
                faces.append((base + idx(i, j), base + idx(i, j + 1), base + idx(i + 1, j + 1), base + idx(i + 1, j)))
        # border strips
        for j in range(rows - 1):
            faces.append((idx(0, j), idx(0, j + 1), base + idx(0, j + 1), base + idx(0, j)))
            faces.append((idx(cols - 1, j), base + idx(cols - 1, j), base + idx(cols - 1, j + 1), idx(cols - 1, j + 1)))
        for i in range(cols - 1):
            faces.append((idx(i, 0), base + idx(i, 0), base + idx(i + 1, 0), idx(i + 1, 0)))
            faces.append((idx(i, rows - 1), idx(i + 1, rows - 1), base + idx(i + 1, rows - 1), base + idx(i, rows - 1)))
    return mesh_from_verts(name, verts, faces, material, parent, loc, rot, smooth=smooth, sharp_deg=sharp_deg)


def leaf(name, length, width, loc, rot, material, parent, thickness=0.32):
    """Flat feather/leaf shape extruded along local +Y."""
    prof = [(0.001, 0.0), (width * 0.62, length * 0.14), (width, length * 0.36), (width * 0.78, length * 0.66),
            (width * 0.36, length * 0.88), (0.001, length)]
    return lathe(name, prof, loc=loc, rot=rot, material=material, parent=parent, segs=10, scale=(1, 1, thickness), sharp_deg=60)


# ================================================================ ROOT
root = node('VaelRoot')

# ================================================================ LEGS
for side, label in ((-1, 'L'), (1, 'R')):
    leg = node(f'Leg{label}', root, loc=(side * 0.25, 1.0, 0))
    # cuisse (thigh plate)
    lathe(f'Leg_{label}_cuisse', [(0.125, -0.46), (0.155, -0.42), (0.175, -0.26), (0.19, -0.08), (0.18, 0.02), (0.14, 0.06)],
          material=M_STEEL, parent=leg, segs=16, sharp_deg=58)
    # raised thigh ridge & gold band
    tube(f'Leg_{label}_thighRidge', [(0.0, -0.02, 0.165), (0.0, -0.2, 0.195), (0.0, -0.4, 0.17)],
         radius=[0.022, 0.026, 0.018], material=M_GOLD, parent=leg, sides=6)
    add_torus(f'Leg_{label}_thighBand', major=0.185, minor=0.026, loc=(0, -0.065, 0), rot=(math.pi / 2, 0, 0),
              material=M_GOLD_D, parent=leg, major_segs=18, minor_segs=7)
    # poleyn (knee cop) with a little fin
    add_sphere(f'Leg_{label}_knee', 0.165, loc=(0, -0.47, 0.065), scale=(1.04, 0.95, 1.08), material=M_STEEL, parent=leg, segs=18, rings=11)
    add_sphere(f'Leg_{label}_kneeCap', 0.09, loc=(0, -0.44, 0.185), scale=(1.0, 0.85, 0.55), material=M_BRIGHT, parent=leg, segs=14, rings=8)
    tube(f'Leg_{label}_kneeFin', [(0, -0.43, -0.05), (0, -0.36, -0.15), (0, -0.24, -0.2)], radius=[0.055, 0.045, 0.012],
         material=M_GOLD, parent=leg, sides=7)
    add_torus(f'Leg_{label}_kneeBand', major=0.165, minor=0.026, loc=(0, -0.47, 0), rot=(math.pi / 2, 0, 0),
              material=M_GOLD, parent=leg, major_segs=18, minor_segs=7)
    # greave (shin plate)
    lathe(f'Leg_{label}_greave', [(0.115, -0.86), (0.15, -0.82), (0.175, -0.7), (0.175, -0.56), (0.15, -0.48)],
          material=M_STEEL, parent=leg, segs=16, sharp_deg=58)
    tube(f'Leg_{label}_shinRidge', [(0.0, -0.52, 0.155), (0.0, -0.68, 0.175), (0.0, -0.82, 0.145)],
         radius=[0.022, 0.026, 0.018], material=M_BRIGHT, parent=leg, sides=6)
    add_torus(f'Leg_{label}_ankleBand', major=0.125, minor=0.024, loc=(0, -0.845, 0), rot=(math.pi / 2, 0, 0),
              material=M_GOLD_D, parent=leg, major_segs=18, minor_segs=7)
    # sabaton: shaped boot with overlapping toe plates
    add_sphere(f'Leg_{label}_sabaton', 0.175, loc=(0, -0.895, 0.08), scale=(0.95, 0.62, 1.55), material=M_STEEL, parent=leg, segs=18, rings=11)
    add_sphere(f'Leg_{label}_toePlate', 0.13, loc=(0, -0.915, 0.28), scale=(1.0, 0.55, 1.05), material=M_BRIGHT, parent=leg, segs=16, rings=9)
    add_box(f'Leg_{label}_sole', (0.26, 0.04, 0.5), loc=(0, -0.965, 0.105), material=M_VOID, parent=leg, bevel_w=0.016)
    tube(f'Leg_{label}_toeRidge', [(0.0, -0.93, 0.13), (0.0, -0.9, 0.26), (0.0, -0.88, 0.37)], radius=[0.024, 0.026, 0.014],
         material=M_GOLD, parent=leg, sides=6)

# ================================================================ TORSO (pivot 0, 1.02, 0)
torso = node('Torso', root, loc=(0, 1.02, 0))

# padded dark under-armor core
lathe('UnderArmor', [(0.37, -0.1), (0.41, 0.02), (0.44, 0.3), (0.47, 0.6), (0.39, 0.82), (0.26, 0.92)],
      material=M_VOID, parent=torso, segs=20, scale=(1.0, 1.0, 0.72))

# breastplate (cuirass) with sculpted oval cross-section
lathe('Cuirass', [(0.36, -0.14), (0.42, -0.05), (0.445, 0.12), (0.475, 0.32), (0.52, 0.52), (0.535, 0.67),
                  (0.47, 0.81), (0.35, 0.9), (0.27, 0.94)],
      material=M_STEEL, parent=torso, segs=26, scale=(1.0, 1.0, 0.72), sharp_deg=55)
# polished pectoral bulge plates
for s in (-1, 1):
    add_sphere(f'Pec_{"L" if s < 0 else "R"}', 0.27, loc=(s * 0.19, 0.64, 0.315), scale=(1.02, 0.9, 0.36),
               material=M_BRIGHT, parent=torso, segs=20, rings=12)
    add_sphere(f'PecRim_{"L" if s < 0 else "R"}', 0.29, loc=(s * 0.19, 0.63, 0.295), scale=(1.04, 0.93, 0.25),
               material=M_STEEL, parent=torso, segs=20, rings=12)
# central sternum ridge & gold filigree
tube('Sternum_Ridge', [(0, 0.24, 0.38), (0, 0.42, 0.405), (0, 0.62, 0.405), (0, 0.82, 0.33), (0, 0.93, 0.23)],
     radius=[0.038, 0.05, 0.054, 0.044, 0.03], material=M_STEEL, parent=torso, sides=8)
for s in (-1, 1):
    tube(f'Filigree_A_{"L" if s < 0 else "R"}',
         [(s * 0.05, 0.86, 0.3), (s * 0.18, 0.78, 0.335), (s * 0.3, 0.66, 0.32), (s * 0.37, 0.52, 0.27)],
         radius=[0.022, 0.026, 0.024, 0.014], material=M_GOLD, parent=torso, sides=6)
    tube(f'Filigree_B_{"L" if s < 0 else "R"}',
         [(s * 0.07, 0.42, 0.39), (s * 0.2, 0.36, 0.36), (s * 0.33, 0.27, 0.3)],
         radius=[0.022, 0.024, 0.012], material=M_GOLD, parent=torso, sides=6)
# chest star medal
add_torus('Chest_MedalRing', major=0.155, minor=0.032, loc=(0, 0.62, 0.405), material=M_GOLD, parent=torso,
          major_segs=22, minor_segs=8)
star('Chest_MedalStar', points=5, outer=0.145, inner=0.064, depth=0.06, loc=(0, 0.62, 0.42), material=M_GOLD_D, parent=torso)
add_sphere('Chest_MedalGem', 0.045, loc=(0, 0.62, 0.455), scale=(1, 1, 0.5), material=M_GEM, parent=torso, segs=12, rings=7)
# small gold rivets on the chest collar seam
for s in (-1, 1):
    for k in range(3):
        add_sphere(f'Rivet_{"L" if s < 0 else "R"}_{k}', 0.024, loc=(s * (0.1 + k * 0.075), 0.86 - k * 0.035, 0.315 - k * 0.022),
                   material=M_GOLD, parent=torso, segs=8, rings=5)

# plackart (belly plates) with gold edges
lathe('Plackart', [(0.36, -0.16), (0.42, -0.08), (0.445, 0.04), (0.45, 0.16), (0.415, 0.28)],
      material=M_BLUE, parent=torso, segs=24, scale=(1.0, 1.0, 0.72), sharp_deg=55)
for i, y in enumerate([-0.08, 0.03, 0.14]):
    add_torus(f'Plackart_Ridge{i}', major=0.42 + i * 0.016, minor=0.026, loc=(0, y, 0), rot=(math.pi / 2, 0, 0),
              material=M_STEEL if i != 1 else M_GOLD_D, parent=torso, major_segs=26, minor_segs=7, scale=(1.0, 0.72, 1.0))

# fauld (overlapping hip lames)
for i, (y, rad) in enumerate([(-0.04, 0.44), (-0.14, 0.47), (-0.24, 0.50)]):
    lathe(f'Fauld_{i}', [(rad - 0.035, y - 0.06), (rad, y - 0.02), (rad + 0.012, y + 0.03), (rad - 0.02, y + 0.075)],
          material=M_STEEL if i % 2 == 0 else M_BLUE, parent=torso, segs=24, scale=(1.0, 1.0, 0.74), sharp_deg=55)
add_torus('Fauld_GoldRim', major=0.515, minor=0.028, loc=(0, -0.27, 0), rot=(math.pi / 2, 0, 0), material=M_GOLD,
          parent=torso, major_segs=28, minor_segs=7, scale=(1.0, 0.74, 1.0))
# side tassets hanging over thighs
for s in (-1, 1):
    for k in range(2):
        add_box(f'Tasset_{"L" if s < 0 else "R"}_{k}', (0.28 - k * 0.02, 0.34, 0.09),
                loc=(s * (0.43 + k * 0.02), -0.33 - k * 0.11, 0.04), rot=(0.06, s * 1.15, s * -0.14),
                material=M_STEEL if k == 0 else M_BLUE, parent=torso, bevel_w=0.045, bevel_seg=2, taper=(0.8, 1.0))
        add_sphere(f'TassetStud_{"L" if s < 0 else "R"}_{k}', 0.032, loc=(s * (0.475 + k * 0.025), -0.29 - k * 0.11, 0.13 + k * 0.02),
                   material=M_GOLD, parent=torso, segs=8, rings=5)

# belt
lathe('Belt', [(0.43, -0.025), (0.475, -0.01), (0.485, 0.045), (0.475, 0.095), (0.43, 0.105)],
      material=M_LEATHER, parent=torso, segs=26, scale=(1.0, 1.0, 0.74), sharp_deg=55)
add_torus('BuckleRing', major=0.135, minor=0.036, loc=(0, 0.04, 0.41), material=M_GOLD, parent=torso, major_segs=20, minor_segs=8)
star('BuckleStar', points=5, outer=0.115, inner=0.05, depth=0.06, loc=(0, 0.04, 0.43), material=M_GOLD_D, parent=torso)

# tabard (front crimson panel with gold border and heraldic star)
def tab_pos(u, v):
    # u across, v down
    rows = [(0.085, 0.34, 0.415, 0.035), (-0.05, 0.355, 0.44, 0.04), (-0.25, 0.34, 0.455, 0.045),
            (-0.45, 0.30, 0.43, 0.04), (-0.6, 0.21, 0.405, 0.03), (-0.72, 0.035, 0.385, 0.01)]
    # piecewise interpolation by v
    n = len(rows) - 1
    f = v * n
    k = min(n - 1, int(f)); t = f - k
    y0, w0, z0, b0 = rows[k]; y1, w1, z1, b1 = rows[k + 1]
    y = y0 + (y1 - y0) * t; w = w0 + (w1 - w0) * t; zc = z0 + (z1 - z0) * t; b = b0 + (b1 - b0) * t
    x = (u * 2 - 1) * w
    z = zc + b * (1 - (u * 2 - 1) ** 2)
    return (x, y, z)

grid_cloth('Tabard_Front', 9, 14, tab_pos, M_CRIM, torso, thickness=0.02)
# gold borders down both sides and around the point
for s in (-1, 1):
    pts = []
    for j in range(12):
        v = j / 11.0
        x, y, z = tab_pos(0.0 if s < 0 else 1.0, v)
        pts.append((x + s * 0.01, y, z + 0.018))
    tube(f'Tabard_Trim_{"L" if s < 0 else "R"}', pts, radius=0.026, material=M_GOLD, parent=torso, sides=7)
# bottom edge trim
pts = [tab_pos(i / 8.0, 1.0) for i in range(9)]
pts = [(x, y, z + 0.016) for (x, y, z) in pts]
tube('Tabard_Hem', pts, radius=0.026, material=M_GOLD, parent=torso, sides=7)
# heraldic star + smaller stars
star('Tabard_Star', points=5, outer=0.155, inner=0.068, depth=0.045, loc=(0, -0.2, 0.485), material=M_GOLD, parent=torso)
add_torus('Tabard_StarRing', major=0.17, minor=0.024, loc=(0, -0.2, 0.475), material=M_GOLD_D, parent=torso, major_segs=22, minor_segs=7)
for i, (xx, yy, zz, o) in enumerate([(-0.19, -0.01, 0.478, 0.05), (0.19, -0.01, 0.478, 0.05), (-0.14, -0.43, 0.465, 0.038), (0.14, -0.43, 0.465, 0.038)]):
    star(f'Tabard_StarSmall{i}', points=4, outer=o, inner=o * 0.36, depth=0.03, loc=(xx, yy, zz), material=M_GOLD_D, parent=torso)

# gorget
lathe('Gorget', [(0.3, 0.84), (0.36, 0.9), (0.35, 0.99), (0.3, 1.07), (0.255, 1.04), (0.26, 0.92)],
      material=M_STEEL, parent=torso, segs=22, sharp_deg=55)
add_torus('Gorget_Rim', major=0.31, minor=0.034, loc=(0, 1.055, 0.0), rot=(math.pi / 2, 0, 0), material=M_GOLD, parent=torso, major_segs=24, minor_segs=8)

# pauldrons (layered domes + swept gold fins) on the torso
for s, label in ((-1, 'L'), (1, 'R')):
    add_sphere(f'Pauldron_Main_{label}', 0.31, loc=(s * 0.6, 0.72, 0.0), scale=(1.14, 0.78, 1.08), material=M_STEEL, parent=torso, segs=22, rings=13)
    add_sphere(f'Pauldron_Lame1_{label}', 0.27, loc=(s * 0.69, 0.56, 0.02), scale=(1.02, 0.62, 1.05), material=M_BLUE, parent=torso, segs=20, rings=11)
    add_sphere(f'Pauldron_Lame2_{label}', 0.22, loc=(s * 0.76, 0.43, 0.03), scale=(0.92, 0.58, 1.0), material=M_STEEL, parent=torso, segs=18, rings=10)
    add_torus(f'Pauldron_Rim_{label}', major=0.265, minor=0.035, loc=(s * 0.6, 0.62, 0.0), rot=(math.pi / 2, 0, s * 0.22),
              material=M_GOLD, parent=torso, major_segs=22, minor_segs=8, scale=(1.05, 1.0, 1.0))
    add_sphere(f'Pauldron_Rosette_{label}', 0.085, loc=(s * 0.62, 0.84, 0.14), scale=(1, 0.55, 1), material=M_GOLD, parent=torso, segs=14, rings=8)
    star(f'Pauldron_Star_{label}', points=5, outer=0.075, inner=0.034, depth=0.03, loc=(s * 0.62, 0.86, 0.21), rot=(0.35, 0, 0), material=M_GOLD_D, parent=torso)
    # sweeping feather fins (three each side) — regal winged shoulders
    for k, (rz, rx, length, width, mat_f) in enumerate([(-0.62, -0.22, 0.6, 0.095, M_STEEL), (-0.9, -0.3, 0.72, 0.105, M_BRIGHT), (-1.18, -0.4, 0.58, 0.085, M_GOLD)]):
        leaf(f'Pauldron_Fin_{label}_{k}', length, width, loc=(s * 0.61, 0.8, 0.02 - k * 0.045),
             rot=(rx, 0, s * rz), material=mat_f, parent=torso, thickness=0.32)

# cape clasps at the shoulders
for s in (-1, 1):
    add_sphere(f'CapeClasp_{"L" if s < 0 else "R"}', 0.085, loc=(s * 0.36, 0.86, 0.26), scale=(1, 1, 0.5), material=M_GOLD, parent=torso, segs=14, rings=8)
    add_torus(f'CapeClaspRing_{"L" if s < 0 else "R"}', major=0.09, minor=0.022, loc=(s * 0.36, 0.86, 0.275), material=M_GOLD_D, parent=torso, major_segs=16, minor_segs=6)
    add_sphere(f'CapeClaspGem_{"L" if s < 0 else "R"}', 0.035, loc=(s * 0.36, 0.86, 0.305), scale=(1, 1, 0.4), material=M_GEM, parent=torso, segs=10, rings=6)

# ================================================================ ARMS
for side, label in ((-1, 'L'), (1, 'R')):
    arm = node(f'Arm{label}', torso, loc=(side * 0.6, 0.68, 0.02))
    # rerebrace (upper arm)
    lathe(f'Arm_{label}_rerebrace', [(0.125, -0.38), (0.155, -0.32), (0.17, -0.16), (0.16, 0.0), (0.12, 0.07)],
          material=M_DARK, parent=arm, segs=14, sharp_deg=56)
    add_sphere(f'Arm_{label}_bicepPlate', 0.165, loc=(0, -0.18, 0.025), scale=(0.95, 1.1, 0.88), material=M_STEEL, parent=arm, segs=16, rings=10)
    add_torus(f'Arm_{label}_rereBand', major=0.155, minor=0.024, loc=(0, -0.06, 0), rot=(math.pi / 2, 0, 0), material=M_GOLD, parent=arm, major_segs=16, minor_segs=6)
    # couter (elbow)
    add_sphere(f'Arm_{label}_couter', 0.155, loc=(0, -0.39, 0.025), scale=(1.0, 0.95, 1.08), material=M_STEEL, parent=arm, segs=16, rings=10)
    tube(f'Arm_{label}_couterFin', [(0, -0.38, -0.05), (0, -0.34, -0.18), (0, -0.24, -0.25)], radius=[0.06, 0.048, 0.012],
         material=M_GOLD, parent=arm, sides=7)
    add_torus(f'Arm_{label}_couterBand', major=0.15, minor=0.026, loc=(0, -0.39, 0), rot=(math.pi / 2, 0, 0), material=M_GOLD_D, parent=arm, major_segs=16, minor_segs=7)
    # vambrace (forearm)
    lathe(f'Arm_{label}_vambrace', [(0.105, -0.76), (0.135, -0.72), (0.165, -0.6), (0.16, -0.46), (0.13, -0.4)],
          material=M_STEEL, parent=arm, segs=14, sharp_deg=56)
    tube(f'Arm_{label}_vambraceRidge', [(side * 0.02, -0.43, 0.14), (side * 0.02, -0.58, 0.16), (side * 0.02, -0.72, 0.125)],
         radius=[0.02, 0.024, 0.016], material=M_BRIGHT, parent=arm, sides=6)
    add_torus(f'Arm_{label}_wristBand', major=0.112, minor=0.026, loc=(0, -0.745, 0), rot=(math.pi / 2, 0, 0), material=M_GOLD, parent=arm, major_segs=16, minor_segs=7)
    # gauntlet (armored hand)
    add_sphere(f'Arm_{label}_gauntlet', 0.155, loc=(0, -0.86, 0.035), scale=(0.95, 0.86, 1.15), material=M_DARK, parent=arm, segs=18, rings=11)
    add_sphere(f'Arm_{label}_gauntletPlate', 0.13, loc=(0, -0.85, 0.09), scale=(1.05, 0.75, 0.65), material=M_STEEL, parent=arm, segs=16, rings=9)
    for k in range(3):
        add_box(f'Arm_{label}_knuckle{k}', (0.058, 0.105, 0.07), loc=(-side * 0.065 + k * 0.065, -0.905, 0.13),
                material=M_BRIGHT, parent=arm, bevel_w=0.02, bevel_seg=2)
    add_sphere(f'Arm_{label}_thumbPlate', 0.06, loc=(side * 0.125, -0.84, 0.08), scale=(0.85, 0.9, 1.2), material=M_STEEL, parent=arm, segs=12, rings=7)

# ================================================================ SWORD (child of ArmR)
armR = bpy.data.objects['ArmR']
sword = node('Sword', armR, loc=(0.02, -0.86, 0.08))
# grip
lathe('Sword_Grip', [(0.05, -0.07), (0.052, 0.04), (0.048, 0.16), (0.046, 0.29)],
      material=M_LEATHER, parent=sword, segs=12, sharp_deg=60)
for k in range(5):
    add_torus(f'Sword_GripWire{k}', major=0.05, minor=0.012, loc=(0, -0.02 + k * 0.06, 0), rot=(math.pi / 2, 0, 0),
              material=M_GOLD, parent=sword, major_segs=12, minor_segs=5)
# pommel: gold star token & orb
add_sphere('Sword_PommelOrb', 0.078, loc=(0, -0.095, 0), scale=(1.0, 0.9, 1.0), material=M_GOLD, parent=sword, segs=14, rings=8)
star('Sword_PommelStar', points=5, outer=0.12, inner=0.055, depth=0.07, loc=(0, -0.16, 0), material=M_GOLD_D, parent=sword)
# crossguard with swept wings
add_box('Sword_GuardBlock', (0.22, 0.105, 0.15), loc=(0, 0.32, 0), material=M_GOLD_D, parent=sword, bevel_w=0.03, bevel_seg=2)
for s in (-1, 1):
    tube(f'Sword_GuardWing_{"L" if s < 0 else "R"}',
         [(s * 0.03, 0.33, 0.0), (s * 0.2, 0.345, 0.0), (s * 0.35, 0.415, 0.0), (s * 0.44, 0.54, 0.0), (s * 0.455, 0.64, 0.0)],
         radius=[0.068, 0.06, 0.048, 0.034, 0.016], material=M_GOLD, parent=sword, sides=8)
    add_sphere(f'Sword_GuardGem_{"L" if s < 0 else "R"}', 0.038, loc=(s * 0.27, 0.36, 0.055), scale=(1, 1, 0.5), material=M_GEM, parent=sword, segs=10, rings=6)
add_sphere('Sword_CenterGem', 0.062, loc=(0, 0.325, 0.085), scale=(1.0, 1.15, 0.55), material=M_GEM, parent=sword, segs=12, rings=7)
add_torus('Sword_CenterGemRing', major=0.07, minor=0.022, loc=(0, 0.325, 0.085), material=M_GOLD, parent=sword, major_segs=14, minor_segs=6)
# blade: diamond cross-section tapering to a long point
blade_levels = [(0.39, 0.095, 0.048), (0.5, 0.1, 0.05), (0.9, 0.088, 0.045), (1.35, 0.077, 0.04),
                (1.78, 0.064, 0.034), (1.98, 0.048, 0.026), (2.1, 0.024, 0.014), (2.17, 0.001, 0.001)]
verts, faces = [], []
for (y, w, d) in blade_levels:
    verts += [(-w, y, 0), (0, y, d), (w, y, 0), (0, y, -d)]
for i in range(len(blade_levels) - 1):
    for k in range(4):
        nk = (k + 1) % 4
        faces.append((i * 4 + k, i * 4 + nk, (i + 1) * 4 + nk, (i + 1) * 4 + k))
faces.append((0, 1, 2, 3))
mesh_from_verts('Sword_Blade', verts, faces, M_BRIGHT, sword, smooth=True, sharp_deg=26)
# gold fuller inlay line + rune chevrons on both faces
for zside in (1, -1):
    zs = zside
    tube(f'Sword_Fuller_{"F" if zside > 0 else "B"}',
         [(0, 0.44, 0.05 * zs), (0, 0.8, 0.047 * zs), (0, 1.2, 0.042 * zs), (0, 1.62, 0.037 * zs), (0, 1.9, 0.03 * zs)],
         radius=[0.013, 0.016, 0.015, 0.013, 0.008], material=M_GOLD, parent=sword, sides=6)
    for k, yy in enumerate([0.72, 0.96, 1.2, 1.44]):
        star(f'Sword_Rune_{k}_{"F" if zside > 0 else "B"}', points=4, outer=0.036 - k * 0.003, inner=0.013, depth=0.012,
             loc=(0, yy, (0.052 - k * 0.004) * zs), rot=(0, 0, math.pi / 4), material=M_GOLD, parent=sword)
# ornate gold blade collar just above the guard
add_box('Sword_BladeCollar', (0.22, 0.1, 0.115), loc=(0, 0.415, 0), material=M_GOLD, parent=sword, bevel_w=0.028, bevel_seg=2)

# ================================================================ CAPE (child of Torso)
cape = node('Cape', torso, loc=(0, 0.78, -0.3))

def cape_pos(u, v):
    # u in 0..1 across, v in 0..1 down
    s = u * 2 - 1  # -1..1
    # swallowtail hem: four pointed tails at s = -0.75, -0.25, 0.25, 0.75
    hem = -1.47 - 0.24 * abs(math.sin((s + 1) * math.pi * 2.0))
    top_y = 0.06
    y = top_y + (hem - top_y) * v
    width = 0.5 + 0.27 * v ** 0.8
    x = s * width + 0.02 * math.sin(s * 6.0 + v * 2.0) * v
    zc = -0.02 + 0.10 * s * s - 0.15 * v
    fold = 0.06 * math.sin(s * 8.5 + 0.35) * (v ** 1.1) + 0.035 * math.cos(s * 4.2 - 0.7) * v
    z = zc + fold
    return (x, y, z)

grid_cloth('Cape_Cloth', 21, 13, cape_pos, M_CRIM, cape, thickness=0.0, smooth=True, sharp_deg=70)
# layer a shorter inner drape in darker crimson for depth
def cape_under_pos(u, v):
    s = u * 2 - 1
    hem = -1.3 - 0.2 * abs(math.sin((s + 1) * math.pi * 2.0 + 0.8))
    y = 0.02 + (hem - 0.02) * v
    width = 0.44 + 0.2 * v
    x = s * width
    z = 0.03 + 0.08 * s * s - 0.11 * v + 0.045 * math.sin(s * 7.0 + 1.3) * v
    return (x, y, z - 0.025)
grid_cloth('Cape_Under', 17, 10, cape_under_pos, M_CRIM_D, cape, smooth=True, sharp_deg=70)
# gold hem trim following the swallowtail
hem_pts = []
for i in range(25):
    x, y, z = cape_pos(i / 24.0, 1.0)
    hem_pts.append((x, y, z - 0.005))
tube('Cape_HemTrim', hem_pts, radius=0.027, material=M_GOLD, parent=cape, sides=7)
# gold side border trims
for s in (0.0, 1.0):
    pts = []
    for j in range(13):
        x, y, z = cape_pos(s, j / 12.0)
        pts.append((x + (0.025 if s == 1.0 else -0.025), y, z - 0.004))
    tube(f'Cape_SideTrim_{"L" if s == 0.0 else "R"}', pts, radius=0.028, material=M_GOLD, parent=cape, sides=7)
# big heraldic star on the back of the cape
def cape_at_back(v):
    x, y, z = cape_pos(0.5, v)
    return (x, y, z)

sx, sy, sz = cape_at_back(0.44)
star('Cape_StarBig', points=5, outer=0.21, inner=0.09, depth=0.055, loc=(sx, sy, sz - 0.035), rot=(0, math.pi, 0), material=M_GOLD, parent=cape)
add_torus('Cape_StarRing', major=0.235, minor=0.032, loc=(sx, sy, sz - 0.02), rot=(0, math.pi, 0), material=M_GOLD_D, parent=cape, major_segs=24, minor_segs=8)
# shoulder roll (gold-trimmed mantle collar across the top of the cape)
for s in (-1, 1):
    tube(f'Cape_ShoulderRoll_{"L" if s < 0 else "R"}',
         [(s * 0.08, 0.1, 0.02), (s * 0.28, 0.11, 0.05), (s * 0.46, 0.07, 0.07), (s * 0.52, -0.02, 0.06)],
         radius=[0.075, 0.085, 0.075, 0.045], material=M_CRIM_L, parent=cape, sides=9)
    tube(f'Cape_ShoulderTrim_{"L" if s < 0 else "R"}',
         [(s * 0.1, 0.13, -0.02), (s * 0.29, 0.135, 0.0), (s * 0.47, 0.095, 0.02)],
         radius=[0.03, 0.032, 0.026], material=M_GOLD, parent=cape, sides=7)

# ================================================================ HEAD (Torso-local 0, 1.18, 0.02)
head = node('Head', torso, loc=(0, 1.18, 0.02))

# dark inner head so no gaps show behind the helm
add_sphere('Head_Inner', 0.33, loc=(0, 0.16, 0.02), scale=(0.95, 1.0, 0.92), material=M_VOID, parent=head, segs=20, rings=12)

# helm back / sides (horseshoe shell leaving the front face opening clear)
def helm_shell():
    gap = 0.84
    a0 = math.pi / 2 + gap
    a1 = math.pi / 2 + TAU - gap
    rings = [(-0.16, 0.3, 0.92), (-0.08, 0.335, 0.93), (0.05, 0.365, 0.95), (0.18, 0.385, 0.96),
             (0.27, 0.39, 0.96), (0.33, 0.375, 0.95)]
    cols = 20
    verts, faces = [], []
    for (y, r, sz) in rings:
        for j in range(cols):
            a = a0 + (a1 - a0) * (j / (cols - 1))
            # slight cheek flare
            flare = 1.0 + 0.06 * max(0.0, (0.08 - y) / 0.24)
            verts.append((math.cos(a) * r * flare, y, math.sin(a) * r * sz * flare))
    for i in range(len(rings) - 1):
        for j in range(cols - 1):
            a = i * cols + j; b = (i + 1) * cols + j
            c = (i + 1) * cols + j + 1; d = i * cols + j + 1
            faces.append((a, b, c, d))
    return mesh_from_verts('Helm_Shell', verts, faces, M_STEEL, head, smooth=True, sharp_deg=55)

helm_shell()
# gold rim along the face opening edges
for s in (-1, 1):
    gap = 0.84
    a = math.pi / 2 + s * gap
    pts = []
    for (y, r, sz) in [(-0.17, 0.305, 0.92), (-0.08, 0.345, 0.93), (0.05, 0.375, 0.95), (0.18, 0.395, 0.96), (0.27, 0.4, 0.96), (0.33, 0.385, 0.95)]:
        pts.append((math.cos(a) * r, y, math.sin(a) * r * sz))
    tube(f'Helm_FaceRim_{"L" if s < 0 else "R"}', pts, radius=0.03, material=M_GOLD, parent=head, sides=8)
# bottom rim of helm (neck guard)
add_torus('Helm_NeckGuard', major=0.34, minor=0.05, loc=(0, -0.15, 0.0), rot=(math.pi / 2, 0, 0), material=M_STEEL, parent=head, major_segs=26, minor_segs=9, scale=(1.0, 0.93, 1.0))
add_torus('Helm_NeckGold', major=0.385, minor=0.034, loc=(0, -0.1, 0.0), rot=(math.pi / 2, 0, 0), material=M_GOLD_D, parent=head, major_segs=26, minor_segs=8, scale=(1.0, 0.94, 1.0))

# helm dome
lathe('Helm_Dome', [(0.39, 0.2), (0.425, 0.27), (0.42, 0.36), (0.37, 0.46), (0.26, 0.545), (0.12, 0.59)],
      material=M_STEEL, parent=head, segs=26, scale=(1.0, 1.0, 0.96), sharp_deg=55)
# polished crest ridge running over the dome (front to back)
tube('Helm_CrestRidge', [(0, 0.3, 0.4), (0, 0.46, 0.34), (0, 0.58, 0.16), (0, 0.615, 0.0), (0, 0.57, -0.18), (0, 0.45, -0.34), (0, 0.3, -0.4)],
     radius=[0.035, 0.045, 0.05, 0.052, 0.05, 0.042, 0.03], material=M_GOLD, parent=head, sides=8)
# crown band around the brow with points
add_torus('Helm_BrowBand', major=0.412, minor=0.052, loc=(0, 0.305, 0.0), rot=(math.pi / 2, 0, 0), material=M_GOLD, parent=head, major_segs=28, minor_segs=10, scale=(1.0, 0.96, 1.0))
add_torus('Helm_BrowBandTop', major=0.405, minor=0.024, loc=(0, 0.355, 0.0), rot=(math.pi / 2, 0, 0), material=M_GOLD_D, parent=head, major_segs=28, minor_segs=8, scale=(1.0, 0.96, 1.0))
# crown finials around the brow
for i, ang in enumerate([-1.0, -0.55, -0.2, 0.2, 0.55, 1.0]):
    a = math.pi / 2 + ang
    rr = 0.425
    px, pz = math.cos(a) * rr, math.sin(a) * rr * 0.96
    h = 0.17 if abs(ang) < 0.3 else 0.12
    lathe(f'Helm_CrownPoint_{i}', [(0.062, 0.0), (0.05, h * 0.5), (0.016, h), (0.001, h * 1.12)], loc=(px, 0.35, pz),
          material=M_GOLD, parent=head, segs=8, rot=(0.0, 0.0, 0.0), sharp_deg=50)
    add_sphere(f'Helm_CrownGem_{i}', 0.032, loc=(px, 0.36, pz + 0.025), material=M_GEM if i == 2 else M_GOLD_D, parent=head, segs=8, rings=5)
# central brow star
star('Helm_BrowStar', points=5, outer=0.1, inner=0.044, depth=0.045, loc=(0, 0.36, 0.405), rot=(0.25, 0, 0), material=M_GOLD_D, parent=head)

# swept metallic wing crests (3 feathers per side)
for s, label in ((-1, 'L'), (1, 'R')):
    for k, (rz, rx, length, width, m) in enumerate([(-0.52, -0.26, 0.62, 0.085, M_STEEL), (-0.82, -0.34, 0.78, 0.1, M_BRIGHT), (-1.1, -0.44, 0.68, 0.085, M_GOLD)]):
        leaf(f'Helm_Wing_{label}_{k}', length, width, loc=(s * 0.3, 0.36, -0.05 - k * 0.035),
             rot=(rx, 0, s * rz), material=m, parent=head, thickness=0.3)
        # gold spine along the feather
        pts = [(s * 0.3, 0.36, -0.055 - k * 0.035),
               (s * 0.3 + s * math.sin(-rz) * length * 0.5, 0.36 + math.cos(rz) * length * 0.48, -0.07 - k * 0.035 - 0.12 * length),
               (s * 0.3 + s * math.sin(-rz) * length * 0.92, 0.36 + math.cos(rz) * length * 0.86, -0.085 - k * 0.035 - 0.2 * length)]
        tube(f'Helm_WingSpine_{label}_{k}', pts, radius=[0.022, 0.02, 0.008], material=M_GOLD_D, parent=head, sides=6)

# crimson horsehair plume sweeping back from the crest — seven thin, wind-swept strands
plume_specs = [(-0.2, 0.52, M_CRIM_D), (-0.135, 0.57, M_CRIM), (-0.07, 0.6, M_CRIM_L), (0.0, 0.62, M_CRIM),
               (0.07, 0.6, M_CRIM_L), (0.135, 0.57, M_CRIM), (0.2, 0.52, M_CRIM_D)]
for i, (x, topy, m) in enumerate(plume_specs):
    x0 = x * 0.5
    pts = [(x0, 0.55, 0.2), (x0 * 1.15, topy + 0.035, 0.05), (x * 1.2, topy + 0.005, -0.15),
           (x * 1.55, topy - 0.11, -0.34), (x * 1.8, topy - 0.27, -0.46), (x * 1.9, topy - 0.4, -0.44),
           (x * 1.82, topy - 0.5 - abs(x) * 0.35, -0.36)]
    tube(f'Helm_Plume{i}', pts, radius=[0.032, 0.052, 0.058, 0.052, 0.042, 0.028, 0.01], material=m, parent=head, sides=9)
    add_sphere(f'Helm_PlumeTip{i}', 0.022, loc=(x * 1.82, topy - 0.5 - abs(x) * 0.35, -0.36), material=M_GOLD_D, parent=head, segs=8, rings=5)
# gold plume holder on top
add_torus('Helm_PlumeHolder', major=0.09, minor=0.03, loc=(0, 0.555, 0.235), rot=(0.35, 0, 0), material=M_GOLD, parent=head, major_segs=16, minor_segs=7)

# ---------------------------------------------------------------- VISOR (Head-local 0, 0.08, 0.31)
visor = node('Visor', head, loc=(0, 0.08, 0.31))

def visor_z(x, y):
    return 0.07 - 0.56 * x * x - 0.26 * y * y + 0.052 * (1.0 - min(1.0, abs(x) / 0.305)) + 0.012 * math.cos(y * 9.0) * (1.0 - abs(x) / 0.305)

def visor_pos(u, v):
    x = (u * 2 - 1) * 0.305
    y = -0.175 + v * 0.43
    # pointed peak near the brow centre
    peak = 0.028 * max(0.0, 1.0 - abs(u * 2 - 1) * 3.0) * max(0.0, v - 0.72) / 0.28
    return (x, y + peak, visor_z(x, y))

grid_cloth('Visor_Plate', 15, 10, visor_pos, M_STEEL, visor, thickness=0.038)
# polished raised brow band on the visor
pts = [visor_pos(i / 10.0, 0.78) for i in range(11)]
tube('Visor_BrowBand', [(x, y, z + 0.025) for (x, y, z) in pts], radius=0.03, material=M_GOLD, parent=visor, sides=8)
# central nasal ridge
pts = [(0.0, -0.17, visor_z(0.0, -0.17) + 0.035), (0.0, 0.0, visor_z(0.0, 0.0) + 0.035), (0.0, 0.2, visor_z(0.0, 0.2) + 0.035)]
tube('Visor_NasalRidge', pts, radius=[0.032, 0.038, 0.03], material=M_GOLD, parent=visor, sides=8)
# dark eye slit + gold frame
add_box('Visor_EyeSlit', (0.385, 0.062, 0.06), loc=(0, 0.075, 0.112), material=M_VOID, parent=visor, bevel_w=0.012, bevel_seg=2)
add_box('Visor_SlitGoldTop', (0.41, 0.022, 0.045), loc=(0, 0.118, 0.132), material=M_GOLD, parent=visor, bevel_w=0.008, bevel_seg=2)
add_box('Visor_SlitGoldBot', (0.4, 0.02, 0.04), loc=(0, 0.032, 0.135), material=M_GOLD_D, parent=visor, bevel_w=0.008, bevel_seg=2)
# cheek breathing slits
for s in (-1, 1):
    for k in range(3):
        x = s * (0.1 + k * 0.06)
        y = -0.09 - k * 0.022
        add_box(f'Visor_Breath_{"L" if s < 0 else "R"}_{k}', (0.022, 0.075, 0.035), loc=(x, y, visor_z(x, y) + 0.03), rot=(0, 0, s * 0.3),
                material=M_VOID, parent=visor, bevel_w=0.008, bevel_seg=2)
    # gold rivets
    for k, (rx, ry) in enumerate([(0.245, 0.17), (0.25, -0.08), (0.16, -0.16)]):
        x = s * rx
        add_sphere(f'Visor_Rivet_{"L" if s < 0 else "R"}_{k}', 0.024, loc=(x, ry, visor_z(x, ry) + 0.022), material=M_GOLD, parent=visor, segs=10, rings=6)
# lower visor point & gold edge trim
tube('Visor_BottomTrim', [(visor_pos(i / 10.0, 0.0)[0], visor_pos(i / 10.0, 0.0)[1], visor_pos(i / 10.0, 0.0)[2] + 0.02) for i in range(11)],
     radius=0.024, material=M_GOLD_D, parent=visor, sides=7)

# RedEyes node (hidden when the visor opens)
red_eyes = node('RedEyes', visor)
for s, label in ((-1, 'L'), (1, 'R')):
    add_sphere(f'RedEye_{label}', 0.052, loc=(s * 0.13, 0.073, 0.15), scale=(1.15, 0.62, 0.35),
               material=M_REDGLOW, parent=red_eyes, segs=14, rings=8)

# ---------------------------------------------------------------- FACE (Head-local 0, 0.04, 0.05)
face = node('Face', head, loc=(0, 0.04, 0.05))
# human face under the helm
add_sphere('Face_Head', 0.27, loc=(0, 0, 0.09), scale=(1.0, 1.08, 0.86), material=M_SKIN, parent=face, segs=24, rings=15)
add_sphere('Face_Jaw', 0.19, loc=(0, -0.15, 0.14), scale=(1.05, 0.8, 0.95), material=M_SKIN, parent=face, segs=18, rings=10)
# nose (slightly red dent across the bridge from years of steel)
add_sphere('Face_Nose', 0.08, loc=(0, -0.03, 0.35), scale=(0.95, 1.05, 1.05), material=M_SKIN, parent=face, segs=16, rings=10)
add_sphere('Face_NoseTip', 0.062, loc=(0, -0.07, 0.39), scale=(1.0, 0.8, 0.9), material=M_SKIN_D, parent=face, segs=14, rings=8)
add_box('Face_NoseDent', (0.145, 0.028, 0.045), loc=(0, 0.015, 0.385), rot=(0.18, 0, 0), material=mat('Vael_NoseDent', '#c56f6b', roughness=0.55), parent=face, bevel_w=0.012, bevel_seg=2)
# tired eyes with heavy brows and eye-bags
for s, label in ((-1, 'L'), (1, 'R')):
    add_sphere(f'Face_EyeWhite_{label}', 0.06, loc=(s * 0.105, 0.035, 0.32), scale=(1.05, 0.6, 0.42), material=M_EYE_W, parent=face, segs=16, rings=9)
    add_sphere(f'Face_Iris_{label}', 0.032, loc=(s * 0.105, 0.03, 0.348), scale=(1.0, 0.95, 0.4), material=M_IRIS, parent=face, segs=12, rings=7)
    add_sphere(f'Face_Pupil_{label}', 0.016, loc=(s * 0.105, 0.03, 0.36), scale=(1.0, 1.1, 0.35), material=M_VOID, parent=face, segs=10, rings=6)
    add_sphere(f'Face_Catch_{label}', 0.009, loc=(s * 0.105 - 0.012, 0.046, 0.365), material=mat('Vael_EyeCatch', '#fff7e8', roughness=0.2, emission='#fff3dc', emission_strength=1.2), parent=face, segs=8, rings=5)
    # grey bushy brows, tilted with an old worry
    tube(f'Face_Brow_{label}', [(s * 0.03, 0.115, 0.33), (s * 0.1, 0.13, 0.345), (s * 0.185, 0.115, 0.31), (s * 0.235, 0.085, 0.265)],
         radius=[0.028, 0.036, 0.032, 0.014], material=M_HAIR, parent=face, sides=7)
    # eye bag
    tube(f'Face_Bag_{label}', [(s * 0.06, -0.01, 0.34), (s * 0.105, -0.028, 0.345), (s * 0.155, -0.006, 0.325)],
         radius=[0.012, 0.018, 0.01], material=M_SKIN_D, parent=face, sides=6)
    # grey hair at the temples
    add_ico(f'Face_Temple_{label}', 0.13, 1, loc=(s * 0.255, 0.03, 0.07), scale=(0.45, 1.2, 0.8), material=M_HAIR, parent=face, smooth=False)
    # small ear tucked under helm
    add_sphere(f'Face_Ear_{label}', 0.062, loc=(s * 0.268, 0.0, 0.06), scale=(0.45, 1.1, 0.75), material=M_SKIN, parent=face, segs=12, rings=7)
# grey moustache, mouth & chin stubble
for s, label in ((-1, 'L'), (1, 'R')):
    tube(f'Face_Moustache_{label}', [(s * 0.02, -0.115, 0.385), (s * 0.085, -0.14, 0.385), (s * 0.16, -0.16, 0.345), (s * 0.215, -0.2, 0.285)],
         radius=[0.03, 0.045, 0.038, 0.016], material=M_MOUST, parent=face, sides=8)
tube('Face_Mouth', [(-0.085, -0.165, 0.345), (0, -0.18, 0.36), (0.085, -0.165, 0.345)],
     radius=[0.014, 0.018, 0.014], material=M_MOUST, parent=face, sides=6)
add_sphere('Face_Chin', 0.085, loc=(0, -0.235, 0.255), scale=(1.0, 0.72, 0.8), material=M_SKIN, parent=face, segs=14, rings=8)

# ================================================================ merge static meshes by material (draw-call reduction)
def merge_direct(group_name, keep=()):
    group = bpy.data.objects.get(group_name)
    if group is None:
        return
    keep_objs = set()
    for k in keep:
        o = bpy.data.objects.get(k)
        if o is not None:
            keep_objs.add(o)
            keep_objs.update(o.children_recursive)
    buckets = {}
    for o in list(group.children):
        if o.type != 'MESH' or o in keep_objs:
            continue
        m = o.data.materials[0] if len(o.data.materials) else None
        key = m.name if m else 'none'
        buckets.setdefault(key, []).append(o)
    for key, objs in buckets.items():
        if len(objs) > 1:
            join(objs, f'{group_name}_{key}')

merge_direct('LegL')
merge_direct('LegR')
merge_direct('Torso')
merge_direct('ArmL')
merge_direct('ArmR')
merge_direct('Sword')
merge_direct('Cape')
merge_direct('Head')
merge_direct('Visor', keep=('RedEyes',))
merge_direct('RedEyes')
merge_direct('Face')

# ================================================================ sanity + export
def stats():
    total_tris = 0
    mins = [1e9, 1e9, 1e9]; maxs = [-1e9, -1e9, -1e9]
    for o in bpy.data.objects:
        if o.type != 'MESH':
            continue
        o.data.calc_loop_triangles()
        total_tris += len(o.data.loop_triangles)
        for v in o.data.vertices:
            w = o.matrix_world @ v.co
            x, y, z = w.x, w.z, -w.y
            for k, val in enumerate((x, y, z)):
                mins[k] = min(mins[k], val); maxs[k] = max(maxs[k], val)
    return total_tris, mins, maxs

bpy.context.view_layer.update()
tris, mins, maxs = stats()
print('VAEL_TRIS', tris)
print('VAEL_BOUNDS', [round(v, 3) for v in mins], [round(v, 3) for v in maxs])
for nm in ['LegL', 'LegR', 'Torso', 'ArmL', 'ArmR', 'Sword', 'Cape', 'Head', 'Visor', 'RedEyes', 'Face']:
    o = bpy.data.objects.get(nm)
    print('NODE', nm, o.type if o else 'MISSING', (o.parent.name if o and o.parent else None),
          [round(v, 3) for v in ((o.location.x, o.location.z, -o.location.y) if o else (0, 0, 0))])
    assert o is not None, f'missing required node {nm}'

# print a rough per-mesh count summary
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
print('VAEL_MESH_COUNT', len(meshes))

# cull backfaces everywhere except the open cloth surfaces (cape, tabard, plume)
for m in bpy.data.materials:
    m.use_backface_culling = True
for m in (M_CRIM, M_CRIM_D, M_CRIM_L):
    m.use_backface_culling = False

os.makedirs(os.path.join(ROOT_DIR, 'blender', 'source'), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT_DIR, 'blender', 'source', 'vael.blend'))
export_glb('vael.glb')
print('VAEL_DONE')
