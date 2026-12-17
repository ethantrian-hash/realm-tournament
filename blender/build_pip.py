"""Pip Ambercap — remastered hero model for Realm Tournament (Blender 5.3 headless).

Run:  blender.exe --background --factory-startup --python blender/build_pip.py
Output: public/models/pip.glb  (+ blender/source/pip.blend)
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from common import (add_sphere as _add_sphere, add_ico as _add_ico, add_torus as _add_torus, lathe as _lathe,
                    tube as _tube, star as _star, add_cyl as _add_cyl, add_box as _add_box,
                    mesh_from_verts as _mesh_from_verts, add_cone as _add_cone)

TAU = math.tau

# common._link() applies scale directly in Blender axes.  Our scripts author scale in Three axes
# (x right, y up, z front), so convert (sx, sy, sz) -> Blender (sx, sz, sy) in thin wrappers.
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

reset_scene()

# ---------------------------------------------------------------- materials
M_SKIN = mat('Pip_Skin', '#f2c9aa', roughness=0.52)
M_ROSY = mat('Pip_SkinRosy', '#eeae99', roughness=0.55)
M_ROSE = mat('Pip_Cheek', '#ee9a8d', roughness=0.62)
M_BLUE = mat('Pip_RobeBlue', '#2a30c4', roughness=0.55)
M_BLUE_D = mat('Pip_RobeBlueDark', '#1c2090', roughness=0.58)
M_DEEP = mat('Pip_RobeDeep', '#161452', roughness=0.6)
M_VIOLET = mat('Pip_RobeViolet', '#5528a8', roughness=0.55)
M_VIOLET_L = mat('Pip_RobeVioletLight', '#7b46d6', roughness=0.52)
M_GOLD = mat('Pip_Gold', '#ffd166', metallic=0.8, roughness=0.25)
M_GOLD_D = mat('Pip_GoldDeep', '#c6872a', metallic=0.75, roughness=0.3)
M_GLOW = mat('Pip_GoldGlow', '#ffe08a', metallic=0.2, roughness=0.3, emission='#ffcf66', emission_strength=2.4)
M_BEARD = mat('Pip_Beard', '#fbf5e8', roughness=0.62)
M_BEARD_S = mat('Pip_BeardShade', '#e6dcc9', roughness=0.65)
M_EYE_W = mat('Pip_EyeWhite', '#fff6e6', roughness=0.25)
M_PUPIL = mat('Pip_Pupil', '#161133', roughness=0.15)
M_BOOT = mat('Pip_Boot', '#241b52', roughness=0.45)
M_SOLE = mat('Pip_BootSole', '#120e2c', roughness=0.55)
M_HAT = mat('Pip_HatBlue', '#2a2fc2', roughness=0.5)
M_HAT_B = mat('Pip_HatBrim', '#1a176e', roughness=0.52)
M_WOOD = mat('Pip_StaffWood', '#5c3b25', roughness=0.6)
M_WOOD_D = mat('Pip_StaffWoodDark', '#3b2416', roughness=0.66)
M_WOOD_L = mat('Pip_StaffWoodLight', '#7c5636', roughness=0.58)
M_CRYSTAL = mat('Pip_StaffCrystal', '#ffe6a0', metallic=0.15, roughness=0.2, emission='#ffd166', emission_strength=2.8)
M_CRYSTAL_CORE = mat('Pip_StaffCrystalCore', '#fff7d8', roughness=0.2, emission='#fff0b8', emission_strength=3.6)
M_CATCH = mat('Pip_EyeCatch', '#fffaf0', roughness=0.2, emission='#fff3d0', emission_strength=1.2)


# ---------------------------------------------------------------- local helpers
def cloth_rev(name, rings, material, parent, segs=28, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True, sharp_deg=70.0):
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
            faces.append((a, b, c, d))
    # close bottom / top
    cb = len(verts); verts.append((0, rings[0][0], 0))
    for j in range(segs):
        faces.append((cb, j, (j + 1) % segs))
    ct = len(verts); verts.append((0, rings[-1][0], 0))
    base = (n - 1) * segs
    for j in range(segs):
        faces.append((ct, base + (j + 1) % segs, base + j))
    return mesh_from_verts(name, verts, faces, material, parent, loc, rot, smooth=smooth, sharp_deg=sharp_deg)


def ring_mesh(name, y, r_in, r_out, height, material, parent, loc=(0, 0, 0)):
    """A closed band (like a sculpted belt) around the Y axis."""
    prof = [(r_out, y - height / 2), (r_out + 0.012, y), (r_out, y + height / 2),
            (r_in, y + height / 2), (r_in - 0.008, y), (r_in, y - height / 2), (r_out, y - height / 2)]
    return lathe(name, prof, loc=loc, material=material, parent=parent, segs=28, sharp_deg=60)


def disc_star(name, loc, outer, material, parent, rot=(0, 0, 0), points=4, depth=0.03, inner=None):
    inner = inner if inner is not None else outer * 0.38
    return star(name, points=points, outer=outer, inner=inner, depth=depth, loc=loc, rot=rot,
                material=material, parent=parent)


# ================================================================ ROOT
root = node('PipRoot')
body = node('Body', root)

# ================================================================ LEGS & BOOTS
for side, label in ((-1, 'L'), (1, 'R')):
    leg = node(f'Leg{label}', body, loc=(side * 0.2, 0.62, 0))
    # trouser leg (mostly hidden by robe, visible while walking)
    lathe(f'Leg_{label}_trouser', [(0.125, -0.48), (0.16, -0.42), (0.155, -0.28), (0.145, -0.1), (0.14, 0.02)],
          material=M_DEEP, parent=leg, segs=14, sharp_deg=70)
    # boot shaft with rolled cuff
    lathe(f'Leg_{label}_bootshaft', [(0.18, -0.6), (0.21, -0.52), (0.2, -0.42), (0.17, -0.36)],
          material=M_BOOT, parent=leg, segs=16, sharp_deg=60)
    add_torus(f'Leg_{label}_cuff', major=0.175, minor=0.042, loc=(0, -0.37, 0.01), rot=(math.pi / 2, 0, 0),
              material=M_GOLD_D, parent=leg, major_segs=18, minor_segs=8)
    # rounded boot with a long curled toe
    add_sphere(f'Leg_{label}_boot', 0.175, loc=(0, -0.54, 0.12), scale=(1.0, 0.62, 1.6),
               material=M_BOOT, parent=leg, segs=18, rings=10)
    add_sphere(f'Leg_{label}_toe', 0.1, loc=(side * -0.02, -0.53, 0.365), scale=(1.0, 0.72, 1.3),
               material=M_BOOT, parent=leg, segs=14, rings=8)
    tube(f'Leg_{label}_curl', [(0.0, -0.53, 0.43), (0.01, -0.49, 0.5), (0.04, -0.42, 0.52), (0.07, -0.39, 0.48)],
         radius=[0.062, 0.05, 0.038, 0.02], material=M_BOOT, parent=leg, sides=8)
    add_sphere(f'Leg_{label}_curltip', 0.04, loc=(0.08, -0.385, 0.47), material=M_GOLD, parent=leg, segs=10, rings=6)
    # gold sole strip & buckle
    add_box(f'Leg_{label}_sole', (0.27, 0.045, 0.48), loc=(0, -0.615, 0.14), material=M_SOLE, parent=leg, bevel_w=0.016)
    add_box(f'Leg_{label}_buckle', (0.12, 0.085, 0.04), loc=(0, -0.41, 0.215), rot=(-0.12, 0, 0),
            material=M_GOLD, parent=leg, bevel_w=0.014)
    add_sphere(f'Leg_{label}_buckle_star', 0.042, loc=(0, -0.41, 0.238), scale=(1, 1, 0.35),
               material=M_GOLD_D, parent=leg, segs=8, rings=5)

# ================================================================ TORSO (pivot 0, 0.62, 0)
torso = node('Torso', body, loc=(0, 0.62, 0))

# inner robe (deep violet) peeking through front and hem
cloth_rev('Robe_Inner', [
    (-0.075, 0.60, 1.05, 0.88, 0.02, 7, 0.4, 0.0),
    (0.06, 0.56, 1.04, 0.88, 0.016, 7, 0.4, 0.0),
    (0.34, 0.45, 1.04, 0.86, 0.01, 7, 0.4, 0.0),
    (0.72, 0.385, 1.02, 0.84, 0.0, 7, 0.4, 0.0),
    (0.95, 0.34, 1.0, 0.84, 0.0, 7, 0.4, 0.0),
], M_DEEP, torso, segs=22)

# main royal blue robe: flared, heavy sculpted folds, gold hem
robe_rings = [
    (-0.035, 0.735, 1.04, 0.86, 0.06, 12, 0.3, 0.02),
    (0.03, 0.70, 1.04, 0.86, 0.06, 12, 0.5, 0.02),
    (0.14, 0.635, 1.035, 0.86, 0.055, 12, 0.8, 0.015),
    (0.28, 0.555, 1.03, 0.86, 0.048, 11, 1.0, 0.012),
    (0.42, 0.475, 1.025, 0.85, 0.036, 10, 1.2, 0.008),
    (0.56, 0.425, 1.02, 0.85, 0.026, 9, 1.4, 0.006),
    (0.72, 0.40, 1.02, 0.85, 0.016, 9, 1.5, 0.004),
    (0.88, 0.385, 1.02, 0.85, 0.008, 8, 1.6, 0.0),
    (0.99, 0.33, 1.0, 0.84, 0.0, 8, 1.6, 0.0),
]
cloth_rev('Robe_Main', robe_rings, M_BLUE, torso, segs=36)
# gold hem band following the fold silhouette
cloth_rev('Robe_HemGold', [
    (-0.045, 0.742, 1.04, 0.86, 0.06, 12, 0.3, 0.02),
    (-0.018, 0.752, 1.04, 0.86, 0.06, 12, 0.3, 0.02),
    (0.035, 0.712, 1.04, 0.86, 0.06, 12, 0.5, 0.02),
    (0.06, 0.702, 1.04, 0.86, 0.06, 12, 0.5, 0.02),
], M_GOLD_D, torso, segs=36)
# thin glowing rune dashes around the hem
for i in range(12):
    a = i / 12 * TAU + 0.26
    r = 0.7 - 0.048 * math.cos(12 * a + 0.75)
    x = math.cos(a) * r * 1.038
    z = math.sin(a) * r * 0.862
    if abs(x) < 0.13 and z > 0:
        continue  # front tabard covers this area
    disc_star(f'HemRune_{i}', (x, 0.085, z), 0.036, M_GLOW, torso,
              rot=(0.0, -a + math.pi / 2, 0.0), points=4, depth=0.026, inner=0.012)

# front tabard panel (deep violet with gold border and stars)
tab_rings = [(0.34, 0.535, 0.33, 0.02), (0.24, 0.575, 0.28, 0.04), (0.12, 0.60, 0.24, 0.05), (-0.02, 0.625, 0.20, 0.06)]
tab_v, tab_f = [], []
for k, (y, rad, half_w, bulge) in enumerate(tab_rings):
    for j in range(7):
        u = j / 6.0 - 0.5
        ang = (math.pi / 2) + u * 2.0 * half_w
        rr = rad + bulge * (1 - (2 * u) ** 2) + 0.018
        tab_v.append((math.cos(ang) * rr * 1.04, y, math.sin(ang) * rr * 0.86))
for k in range(len(tab_rings) - 1):
    for j in range(6):
        a = k * 7 + j
        tab_f.append((a, a + 7, a + 8, a + 1))
mesh_from_verts('Robe_Tabard', tab_v, tab_f, M_VIOLET, torso, smooth=True, sharp_deg=70)
# gold border tubes down both tabard edges
for s in (-1, 1):
    pts = []
    for (y, rad, half_w, bulge) in tab_rings:
        ang = (math.pi / 2) + s * half_w
        pts.append((math.cos(ang) * (rad + 0.03) * 1.04, y, math.sin(ang) * (rad + 0.03) * 0.86))
    tube(f'Robe_TabardTrim_{"L" if s < 0 else "R"}', pts, radius=0.02, material=M_GOLD, parent=torso, sides=7)
# stars up the tabard
for i, (yy, zz, o) in enumerate([[0.275, 0.505, 0.06], [0.175, 0.52, 0.075], [0.06, 0.53, 0.055]]):
    disc_star(f'Robe_TabStar_{i}', (0.0, yy, zz), o, M_GLOW, torso, rot=(-0.20, 0, 0), points=4, depth=0.03, inner=o * 0.36)
# tiny constellation dots flanking the tabard
for i, (xx, yy, zz) in enumerate([(-0.26, 0.5, 0.36), (0.25, 0.44, 0.38), (-0.3, 0.34, 0.355), (0.3, 0.6, 0.34), (-0.17, 0.62, 0.385), (0.12, 0.65, 0.375)]):
    add_sphere(f'Robe_Dot_{i}', 0.024, loc=(xx, yy, zz), scale=(1, 1, 0.5), material=M_GOLD, parent=torso, segs=8, rings=5)

# sash / belt with star buckle
ring_mesh('Belt', 0.395, 0.435, 0.49, 0.135, M_DEEP, torso)
ring_mesh('Belt_TrimTop', 0.458, 0.455, 0.512, 0.032, M_GOLD, torso)
ring_mesh('Belt_TrimBot', 0.332, 0.455, 0.515, 0.032, M_GOLD, torso)
# hanging sash tails on the left hip
tube('Sash_TailA', [(-0.36, 0.36, 0.26), (-0.44, 0.22, 0.22), (-0.47, 0.05, 0.17), (-0.42, -0.08, 0.15)],
     radius=[0.075, 0.085, 0.075, 0.045], material=M_VIOLET_L, parent=torso, sides=8)
tube('Sash_TailB', [(-0.3, 0.36, 0.31), (-0.37, 0.2, 0.29), (-0.36, 0.02, 0.25)], radius=[0.055, 0.06, 0.035],
     material=M_VIOLET, parent=torso, sides=8)
# star buckle at front of belt
add_torus('Buckle_Ring', major=0.135, minor=0.035, loc=(0, 0.395, 0.475), material=M_GOLD, parent=torso,
          major_segs=20, minor_segs=8, scale=(1, 1, 1))
disc_star('Buckle_Star', (0, 0.395, 0.492), 0.125, M_GLOW, torso, points=5, depth=0.055, inner=0.056)
add_sphere('Buckle_Core', 0.05, loc=(0, 0.395, 0.525), scale=(1, 1, 0.5), material=M_CRYSTAL_CORE, parent=torso, segs=12, rings=7)

# shoulder mantle / capelet (violet with royal blue under-fold and gold rim)
cloth_rev('Mantle_Under', [
    (0.66, 0.56, 1.08, 0.86, 0.055, 12, 0.2, 0.035),
    (0.76, 0.47, 1.05, 0.86, 0.04, 12, 0.35, 0.02),
    (0.9, 0.38, 1.02, 0.86, 0.02, 10, 0.5, 0.0),
    (1.02, 0.28, 1.0, 0.86, 0.0, 9, 0.5, 0.0),
], M_BLUE_D, torso, segs=32)
cloth_rev('Mantle', [
    (0.72, 0.585, 1.09, 0.86, 0.06, 13, 0.15, 0.04),
    (0.79, 0.51, 1.06, 0.86, 0.045, 13, 0.3, 0.025),
    (0.90, 0.40, 1.03, 0.86, 0.028, 11, 0.45, 0.01),
    (1.0, 0.30, 1.0, 0.86, 0.012, 10, 0.5, 0.0),
    (1.06, 0.255, 1.0, 0.86, 0.0, 9, 0.5, 0.0),
], M_VIOLET, torso, segs=34)
cloth_rev('Mantle_GoldRim', [
    (0.705, 0.598, 1.09, 0.86, 0.062, 13, 0.15, 0.04),
    (0.752, 0.558, 1.085, 0.86, 0.055, 13, 0.2, 0.035),
    (0.782, 0.53, 1.075, 0.86, 0.05, 13, 0.26, 0.03),
], M_GOLD, torso, segs=34)
# high collar + gold rim
lathe('Collar', [(0.27, 0.98), (0.32, 1.01), (0.30, 1.1), (0.255, 1.17), (0.22, 1.16), (0.225, 1.05)],
      material=M_VIOLET_L, parent=torso, segs=22, sharp_deg=65)
add_torus('Collar_Rim', major=0.265, minor=0.032, loc=(0, 1.165, 0), rot=(math.pi / 2, 0, 0),
          material=M_GOLD, parent=torso, major_segs=24, minor_segs=8)
# brooch chain across the chest
tube('Chest_Chain', [(-0.31, 1.0, 0.3), (-0.2, 0.9, 0.37), (0.0, 0.84, 0.405), (0.2, 0.9, 0.37), (0.31, 1.0, 0.3)],
     radius=0.022, material=M_GOLD, parent=torso, sides=8)
for s in (-1, 1):
    disc_star(f'Mantle_Clasp_{"L" if s < 0 else "R"}', (s * 0.315, 1.0, 0.315), 0.105, M_GLOW, torso,
              rot=(0.1, s * 0.35, 0), points=5, depth=0.055, inner=0.048)
    add_torus(f'Mantle_ClaspRing_{"L" if s < 0 else "R"}', major=0.115, minor=0.028, loc=(s * 0.315, 1.0, 0.3),
              rot=(0.1, s * 0.35, 0), material=M_GOLD, parent=torso, major_segs=18, minor_segs=7)
# back brooch
add_torus('Back_Brooch', major=0.16, minor=0.04, loc=(0, 0.92, -0.37), rot=(0.1, 0, 0), material=M_GOLD,
          parent=torso, major_segs=20, minor_segs=8)
disc_star('Back_Star', (0, 0.92, -0.395), 0.14, M_GLOW, torso, rot=(0, math.pi, 0), points=5, depth=0.055, inner=0.06)
# three spiral gold runes on the front mantle centre
for i, (xx, yy) in enumerate([(-0.18, 0.9), (0.0, 0.86), (0.18, 0.9)]):
    pass

# ================================================================ ARMS
for side, label in ((-1, 'L'), (1, 'R')):
    arm = node(f'Arm{label}', torso, loc=(side * 0.45, 0.94, 0.02))
    # puffed sleeve with folds hanging straight down
    cloth_rev(f'Arm_{label}_sleeve', [
        (-0.5, 0.108, 1.0, 1.0, 0.0, 6, 0.3, 0.0),
        (-0.42, 0.14, 1.0, 1.0, 0.012, 6, 0.3, 0.0),
        (-0.28, 0.185, 1.0, 1.0, 0.024, 6, 0.2, 0.0),
        (-0.12, 0.175, 1.0, 1.0, 0.026, 6, 0.5, 0.0),
        (0.0, 0.155, 1.0, 1.0, 0.016, 6, 0.6, 0.0),
        (0.07, 0.115, 1.0, 1.0, 0.0, 6, 0.6, 0.0),
    ], M_BLUE, arm, segs=18, loc=(side * 0.015, 0, 0))
    # violet cuff & gold rings
    add_torus(f'Arm_{label}_cuff', major=0.125, minor=0.042, loc=(side * 0.015, -0.515, 0.0), rot=(math.pi / 2, 0, 0),
              material=M_VIOLET_L, parent=arm, major_segs=18, minor_segs=8)
    add_torus(f'Arm_{label}_cuffgoldA', major=0.135, minor=0.024, loc=(side * 0.015, -0.55, 0.0), rot=(math.pi / 2, 0, 0),
              material=M_GOLD, parent=arm, major_segs=18, minor_segs=7)
    add_torus(f'Arm_{label}_cuffgoldB', major=0.14, minor=0.022, loc=(side * 0.015, -0.49, 0.0), rot=(math.pi / 2, 0, 0),
              material=M_GOLD, parent=arm, major_segs=18, minor_segs=7)
    # star cuff stud
    disc_star(f'Arm_{label}_star', (side * 0.015, -0.52, 0.165), 0.052, M_GLOW, arm, points=4, depth=0.03, inner=0.02)
    # hand + thumb
    add_sphere(f'Arm_{label}_hand', 0.155, loc=(0, -0.675, 0.045), scale=(0.95, 0.86, 1.08), material=M_SKIN, parent=arm, segs=18, rings=11)
    add_sphere(f'Arm_{label}_thumb', 0.062, loc=(-side * 0.105, -0.64, 0.12), scale=(0.85, 0.72, 1.2), material=M_SKIN, parent=arm, segs=12, rings=7)
    for k in range(3):
        add_sphere(f'Arm_{label}_knuckle{k}', 0.048, loc=(-0.06 + k * 0.055, -0.745, 0.105 + abs(k - 1) * -0.012),
                   scale=(0.85, 0.8, 1.1), material=M_SKIN, parent=arm, segs=10, rings=6)
    # shoulder rosette where arm meets mantle
    add_sphere(f'Arm_{label}_shoulder', 0.2, loc=(side * 0.02, 0.03, 0), scale=(1.0, 0.85, 1.0), material=M_BLUE, parent=arm, segs=16, rings=9)

# ================================================================ HEAD (pivot torso-local 0,1.34,0.04)
head = node('Head', torso, loc=(0, 1.34, 0.04))

# back hair puffs under the hat (adds volume and frames the face)
for s in (-1, 1):
    add_sphere(f'Hair_Puff_{"L" if s < 0 else "R"}', 0.2, loc=(s * 0.31, 0.06, -0.1), scale=(0.95, 1.05, 1.0),
               material=M_BEARD_S, parent=head, segs=16, rings=10)
add_sphere('Hair_Back', 0.36, loc=(0, 0.08, -0.2), scale=(1.0, 0.9, 0.8), material=M_BEARD_S, parent=head, segs=18, rings=10)

# head
add_sphere('Head_Main', 0.405, loc=(0, 0.02, 0.0), scale=(1.0, 0.96, 0.94), material=M_SKIN, parent=head, segs=32, rings=22)
add_sphere('Head_Jaw', 0.27, loc=(0, -0.16, 0.14), scale=(1.12, 0.82, 0.95), material=M_SKIN, parent=head, segs=20, rings=12)
# cheeks
for s in (-1, 1):
    add_sphere(f'Cheek_{"L" if s < 0 else "R"}', 0.115, loc=(s * 0.225, -0.06, 0.3), scale=(1.0, 0.7, 0.34),
               material=M_ROSE, parent=head, segs=16, rings=9)

# ears (big, round, friendly)
for s, label in ((-1, 'L'), (1, 'R')):
    add_sphere(f'Ear_{label}', 0.15, loc=(s * 0.425, 0.0, -0.01), rot=(0, 0, s * -0.22), scale=(0.5, 1.05, 0.8),
               material=M_SKIN, parent=head, segs=16, rings=10)
    add_sphere(f'EarInner_{label}', 0.085, loc=(s * 0.465, 0.0, 0.025), rot=(0, 0, s * -0.22), scale=(0.3, 0.9, 0.58),
               material=M_ROSY, parent=head, segs=14, rings=8)
    add_torus(f'EarCuff_{label}', major=0.055, minor=0.018, loc=(s * 0.52, -0.075, 0.0), rot=(math.pi / 2, 0, 0),
              material=M_GOLD, parent=head, major_segs=12, minor_segs=6)

# nose (friendly round wizard nose)
add_sphere('Nose', 0.135, loc=(0, -0.04, 0.405), scale=(1.0, 0.92, 1.08), material=M_ROSY, parent=head, segs=20, rings=12)
add_sphere('NoseTip', 0.095, loc=(0, -0.065, 0.475), scale=(1.0, 0.85, 0.85), material=M_ROSE, parent=head, segs=16, rings=10)
for s in (-1, 1):
    add_sphere(f'Nostril_{"L" if s < 0 else "R"}', 0.026, loc=(s * 0.055, -0.115, 0.512), material=M_ROSE, parent=head, segs=10, rings=6)

# eyes — exact nodes (leaf meshes, origins at their centers)
for s, label in ((-1, 'L'), (1, 'R')):
    eye = add_sphere(f'EyeWhite{label}', 0.108, loc=(s * 0.155, 0.065, 0.332), scale=(1.02, 1.16, 0.56),
                     material=M_EYE_W, parent=head, segs=20, rings=12)
    pupil = add_sphere(f'Pupil{label}', 0.06, loc=(s * 0.155 + s * 0.008, 0.06, 0.39), scale=(0.9, 1.08, 0.46),
                       material=M_PUPIL, parent=head, segs=16, rings=10)
    # iris ring for warmth around the pupil
    add_torus(f'Iris{label}', major=0.07, minor=0.014, loc=(s * 0.155 + s * 0.008, 0.06, 0.402), scale=(0.9, 1.08, 0.7),
              material=mat('Pip_Iris', '#4a3aa8', roughness=0.25), parent=head, major_segs=18, minor_segs=6)
    # catchlights (static, sit on top of the pupil position)
    add_sphere(f'Eye_SparkA{label}', 0.021, loc=(s * 0.155 - 0.028, 0.092, 0.434), material=M_CATCH, parent=head, segs=8, rings=5)
    add_sphere(f'Eye_SparkB{label}', 0.011, loc=(s * 0.155 + 0.026, 0.036, 0.43), material=M_CATCH, parent=head, segs=8, rings=5)
    # upper lid line (soft skin fold)
    tube(f'Eyelid{label}', [(s * 0.065, 0.145, 0.33), (s * 0.155, 0.188, 0.352), (s * 0.25, 0.135, 0.32)],
         radius=[0.014, 0.022, 0.014], material=M_SKIN, parent=head, sides=6)
    # bushy white eyebrow (3 overlapping sweeps)
    for k, (lift, rad) in enumerate([(0.0, 0.05), (0.035, 0.042), (-0.022, 0.036)]):
        tube(f'Brow{label}_{k}', [(s * 0.05, 0.255 + lift, 0.345), (s * 0.14, 0.30 + lift, 0.362), (s * 0.235, 0.268 + lift, 0.332),
                                  (s * 0.3, 0.215 + lift, 0.282)], radius=[rad * 0.8, rad, rad, rad * 0.35],
             material=M_BEARD, parent=head, sides=7)

# moustache (curling handlebar)
for s, label in ((-1, 'L'), (1, 'R')):
    tube(f'Moustache{label}', [(s * 0.025, -0.125, 0.44), (s * 0.12, -0.165, 0.455), (s * 0.235, -0.17, 0.43),
                               (s * 0.335, -0.115, 0.375), (s * 0.385, -0.02, 0.325), (s * 0.39, 0.05, 0.3)],
         radius=[0.05, 0.075, 0.068, 0.052, 0.034, 0.016], material=M_BEARD, parent=head, sides=9)
    tube(f'MoustacheShade{label}', [(s * 0.04, -0.155, 0.42), (s * 0.14, -0.2, 0.43), (s * 0.25, -0.2, 0.405),
                                    (s * 0.33, -0.155, 0.358)], radius=[0.03, 0.045, 0.038, 0.016],
         material=M_BEARD_S, parent=head, sides=8)
# lower lip glimpsed below moustache
add_sphere('LowerLip', 0.075, loc=(0, -0.22, 0.385), scale=(1.1, 0.45, 0.5), material=M_ROSY, parent=head, segs=12, rings=7)

# ================================================================ BEARD (empty Head-local 0,-0.22,0.2)
beard = node('Beard', head, loc=(0, -0.22, 0.2))
# locks: use local coords relative to Beard pivot. Dense at the chin, curling elegant tips.
locks = [
    ('Beard_C', [(0.0, 0.03, 0.16), (0.02, -0.16, 0.26), (-0.02, -0.36, 0.29), (0.035, -0.56, 0.25), (0.0, -0.78, 0.17), (0.045, -0.94, 0.2)],
     [0.14, 0.185, 0.17, 0.135, 0.085, 0.02], M_BEARD),
    ('Beard_L1', [(-0.07, 0.03, 0.15), (-0.15, -0.14, 0.25), (-0.2, -0.36, 0.26), (-0.125, -0.58, 0.22), (-0.19, -0.8, 0.15), (-0.16, -0.95, 0.18)],
     [0.115, 0.155, 0.145, 0.105, 0.065, 0.018], M_BEARD_S),
    ('Beard_R1', [(0.07, 0.03, 0.15), (0.15, -0.12, 0.25), (0.215, -0.34, 0.26), (0.15, -0.57, 0.22), (0.235, -0.78, 0.15), (0.21, -0.93, 0.17)],
     [0.115, 0.155, 0.145, 0.105, 0.065, 0.018], M_BEARD),
    ('Beard_L2', [(-0.19, 0.05, 0.1), (-0.29, -0.1, 0.19), (-0.33, -0.31, 0.21), (-0.28, -0.52, 0.17), (-0.34, -0.68, 0.11)],
     [0.095, 0.125, 0.115, 0.085, 0.02], M_BEARD),
    ('Beard_R2', [(0.19, 0.05, 0.1), (0.3, -0.08, 0.19), (0.345, -0.28, 0.2), (0.29, -0.5, 0.16), (0.36, -0.65, 0.1)],
     [0.095, 0.125, 0.115, 0.085, 0.02], M_BEARD_S),
    ('Beard_L3', [(-0.3, 0.08, 0.02), (-0.38, -0.04, 0.08), (-0.4, -0.22, 0.1), (-0.37, -0.4, 0.08)],
     [0.075, 0.09, 0.075, 0.02], M_BEARD_S),
    ('Beard_R3', [(0.3, 0.08, 0.02), (0.38, -0.03, 0.08), (0.41, -0.2, 0.1), (0.385, -0.38, 0.08)],
     [0.075, 0.09, 0.075, 0.02], M_BEARD),
    ('Beard_C2', [(0.0, -0.01, 0.23), (0.0, -0.22, 0.32), (0.02, -0.44, 0.33), (-0.025, -0.64, 0.27), (0.01, -0.8, 0.22)],
     [0.09, 0.12, 0.11, 0.075, 0.018], M_BEARD_S),
    # sideburn wisps
    ('Beard_SideL', [(-0.31, 0.12, 0.14), (-0.345, 0.0, 0.2), (-0.36, -0.17, 0.22), (-0.33, -0.33, 0.18)],
     [0.06, 0.075, 0.06, 0.018], M_BEARD),
    ('Beard_SideR', [(0.31, 0.12, 0.14), (0.345, 0.0, 0.2), (0.365, -0.16, 0.22), (0.335, -0.31, 0.18)],
     [0.06, 0.075, 0.06, 0.018], M_BEARD_S),
]
for nm, pts, radii, m in locks:
    tube(nm, pts, radius=radii, material=m, parent=beard, sides=10)
# gold beard bead
add_torus('Beard_Bead', major=0.04, minor=0.016, loc=(0.033, -0.66, 0.225), rot=(0.35, 0, 0), material=M_GOLD,
          parent=beard, major_segs=12, minor_segs=6)

# ================================================================ HAT (HatGroup empty Head-local 0,0.3,0)
hat = node('HatGroup', head, loc=(0, 0.3, 0))

# --- HatBrim: single mesh, wide wavy brim with upturned edge
def build_brim():
    segs = 40
    # profile rings: (radius, base_y, wave_amp, wave_n, phase, y_scale)
    prof = [
        (0.24, 0.038, 0.0, 3, 0.0),
        (0.42, 0.018, 0.022, 3, 0.4),
        (0.58, -0.012, 0.046, 3, 0.6),
        (0.665, -0.03, 0.062, 3, 0.7),
        (0.70, -0.005, 0.072, 3, 0.75),
        (0.71, 0.022, 0.075, 3, 0.78),
        (0.69, 0.052, 0.07, 3, 0.8),
        (0.56, 0.032, 0.048, 3, 0.7),
        (0.4, 0.056, 0.022, 3, 0.5),
        (0.24, 0.07, 0.0, 3, 0.0),
    ]
    verts, faces = [], []
    for (rad, by, amp, wn, ph) in prof:
        for j in range(segs):
            a = j / segs * TAU
            wob = amp * math.sin(wn * a + ph) + 0.018 * math.cos(5 * a + 0.5 + ph) * (rad / 0.7)
            rr = rad * (1.0 + 0.022 * math.sin(3 * a + 0.35 + ph))
            # tilt the whole brim gracefully: a little lower at the back
            verts.append((math.cos(a) * rr, by + wob - 0.025 * math.cos(a - 1.5708), math.sin(a) * rr))
    # inner and outer sets are closed through profile ordering: connect consecutive rings + last to first
    n = len(prof)
    for i in range(n):
        ni = (i + 1) % n
        for j in range(segs):
            nj = (j + 1) % segs
            faces.append((i * segs + j, ni * segs + j, ni * segs + nj, i * segs + nj))
    return mesh_from_verts('HatBrim', verts, faces, M_HAT_B, hat, smooth=True, sharp_deg=55)

build_brim()

# --- HatCrown: single mesh, tall crooked cone with cloth folds
def build_crown():
    rings = [
        (0.045, 0.455, 0.0, 0.0, 0.012, 7, 0.2),
        (0.15, 0.438, -0.008, 0.0, 0.02, 7, 0.35),
        (0.30, 0.385, -0.025, 0.012, 0.026, 6, 0.5),
        (0.46, 0.315, -0.04, 0.02, 0.03, 6, 0.65),
        (0.62, 0.255, -0.025, 0.022, 0.028, 5, 0.85),
        (0.78, 0.19, 0.02, 0.01, 0.022, 5, 1.05),
        (0.92, 0.135, 0.045, -0.005, 0.014, 4, 1.25),
        (1.015, 0.092, 0.068, -0.01, 0.008, 4, 1.4),
        (1.045, 0.06, 0.078, -0.01, 0.0, 4, 1.4),
    ]
    segs = 26
    verts, faces = [], []
    for (y, r, cx, cz, amp, folds, ph) in rings:
        for j in range(segs):
            a = j / segs * TAU
            rr = r * (1.0 + (amp / max(r, 0.05)) * math.cos(folds * a + ph) + 0.035 * math.sin(2 * a + y * 6.0))
            yy = y + 0.014 * math.sin(folds * a + ph + 1.1) * (1.0 if r > 0.12 else 0.4)
            verts.append((cx + math.cos(a) * rr, yy, cz + math.sin(a) * rr))
    for i in range(len(rings) - 1):
        for j in range(segs):
            nj = (j + 1) % segs
            faces.append((i * segs + j, (i + 1) * segs + j, (i + 1) * segs + nj, i * segs + nj))
    # cap top
    ct = len(verts); verts.append((0.078, 1.05, -0.01))
    base = (len(rings) - 1) * segs
    for j in range(segs):
        faces.append((ct, base + j, base + (j + 1) % segs))
    return mesh_from_verts('HatCrown', verts, faces, M_HAT, hat, smooth=True, sharp_deg=62)

build_crown()

# --- HatBent: single mesh, floppy bent tip curling down
bent = tube('HatBent',
            [(0.06, 0.945, -0.012), (0.085, 1.04, -0.012), (0.135, 1.14, -0.006), (0.215, 1.225, 0.008),
             (0.315, 1.255, 0.03), (0.40, 1.21, 0.055), (0.45, 1.115, 0.075), (0.45, 1.0, 0.09), (0.42, 0.92, 0.1)],
            radius=[0.118, 0.115, 0.108, 0.098, 0.086, 0.074, 0.058, 0.042, 0.022],
            material=M_HAT, parent=hat, sides=16, loc=(0, 0, 0), caps=True)
# one material only
bent.data.materials.clear(); bent.data.materials.append(M_HAT)

# --- HatBand: single mesh, thick gold ring around crown base
band = add_torus('HatBand', major=0.44, minor=0.052, loc=(-0.004, 0.135, 0.0), rot=(math.pi / 2, 0, 0),
                 material=M_GOLD, parent=hat, major_segs=28, minor_segs=10, scale=(1.0, 1.0, 1.35))
band.data.materials.clear(); band.data.materials.append(M_GOLD)
# buckle on the band
add_box('HatBand_Buckle', (0.14, 0.17, 0.06), loc=(0.0, 0.14, 0.465), material=M_GOLD_D, parent=hat,
        bevel_w=0.025, bevel_seg=2)
disc_star('HatBand_Star', (0.0, 0.14, 0.5), 0.085, M_GLOW, hat, points=5, depth=0.04, inner=0.038)

# --- hat decorations (extra meshes under HatGroup)
# gold star charms pinned on the crown
for i, (x, y, z, o, ry, rz) in enumerate([
    (-0.2, 0.5, 0.21, 0.07, -0.65, 0.1), (0.12, 0.66, 0.185, 0.06, 0.5, -0.2),
    (-0.03, 0.84, 0.115, 0.05, -0.1, 0.15), (0.27, 0.34, 0.13, 0.055, 1.0, 0.2),
    (-0.32, 0.3, 0.08, 0.05, -1.25, 0.0), (0.1, 0.22, 0.405, 0.052, 0.2, 0.0),
]):
    disc_star(f'Hat_PinStar_{i}', (x, y, z), o, M_GLOW, hat, rot=(0, ry, rz), points=4, depth=0.028, inner=o * 0.34)
# violet cloth patches with gold stitches
for i, (x, y, z, ry, rz, w, h) in enumerate([(0.04, 0.58, 0.235, 0.08, 0.14, 0.13, 0.11), (-0.26, 0.4, 0.16, -0.65, -0.08, 0.1, 0.09)]):
    add_box(f'Hat_Patch_{i}', (w, h, 0.025), loc=(x, y, z), rot=(0, ry, rz), material=M_VIOLET_L, parent=hat, bevel_w=0.012)
# dangling star charm from the bent tip
tube('Hat_CharmString', [(0.42, 0.94, 0.1), (0.425, 0.86, 0.11), (0.415, 0.79, 0.115)], radius=0.012,
     material=M_GOLD, parent=hat, sides=6)
disc_star('Hat_Charm', (0.415, 0.72, 0.115), 0.105, M_GLOW, hat, rot=(0, 0.15, 0.1), points=5, depth=0.045, inner=0.046)
add_torus('Hat_CharmRing', major=0.036, minor=0.014, loc=(0.415, 0.79, 0.115), material=M_GOLD, parent=hat, major_segs=12, minor_segs=6)
# little gold ribbon loop at the back of the hat
tube('Hat_Ribbon', [(-0.33, 0.2, -0.22), (-0.48, 0.1, -0.32), (-0.5, -0.04, -0.4), (-0.38, -0.02, -0.4)],
     radius=[0.045, 0.055, 0.045, 0.018], material=M_VIOLET, parent=hat, sides=8)
add_sphere('Hat_RibbonKnot', 0.065, loc=(-0.33, 0.2, -0.22), scale=(1, 1, 0.8), material=M_GOLD, parent=hat, segs=12, rings=7)

# ================================================================ STAFF (child of PipRoot, 0.7,0,0.12)
staff = node('Staff', root, loc=(0.7, 0, 0.12))
# main gnarled shaft
shaft_pts = [(0.0, 0.02, 0.0), (-0.028, 0.28, 0.018), (0.022, 0.6, -0.018), (-0.024, 0.94, 0.016),
             (0.018, 1.24, 0.0), (-0.02, 1.54, -0.014), (0.006, 1.82, 0.008), (0.04, 2.04, 0.0), (0.06, 2.16, 0.0)]
shaft_rad = [0.085, 0.092, 0.088, 0.086, 0.082, 0.078, 0.073, 0.068, 0.062]
tube('Staff_Shaft', shaft_pts, radius=shaft_rad, material=M_WOOD, parent=staff, sides=12)

# spiral bark vines wrapping the shaft (carved twisted-wood look)
def shaft_at(y):
    for i in range(len(shaft_pts) - 1):
        y0, y1 = shaft_pts[i][1], shaft_pts[i + 1][1]
        if y0 <= y <= y1:
            t = (y - y0) / (y1 - y0)
            return (shaft_pts[i][0] + (shaft_pts[i + 1][0] - shaft_pts[i][0]) * t,
                    shaft_pts[i][2] + (shaft_pts[i + 1][2] - shaft_pts[i][2]) * t)
    return shaft_pts[-1][0], shaft_pts[-1][2]

for strand in range(2):
    pts = []
    for k in range(24):
        y = 0.16 + k * 0.082
        cx, cz = shaft_at(y)
        a = k * 0.62 + strand * math.pi
        rr = 0.088 - 0.012 * (y / 2.0) + 0.022
        pts.append((cx + math.cos(a) * rr, y, cz + math.sin(a) * rr))
    tube(f'Staff_Vine{strand}', pts, radius=0.022, material=M_WOOD_D, parent=staff, sides=6)
# a lighter highlight strand
pts = []
for k in range(16):
    y = 0.25 + k * 0.11
    cx, cz = shaft_at(y)
    a = k * 0.9 + 1.2
    pts.append((cx + math.cos(a) * 0.108, y, cz + math.sin(a) * 0.108))
tube('Staff_VineLight', pts, radius=0.012, material=M_WOOD_L, parent=staff, sides=6)
# knots
for i, (y, ang) in enumerate([(0.52, 0.8), (1.02, 2.6), (1.46, 4.0), (1.78, 1.2)]):
    cx, cz = shaft_at(y)
    add_ico(f'Staff_Knot{i}', 0.07, 1, loc=(cx + math.cos(ang) * 0.07, y, cz + math.sin(ang) * 0.07),
            scale=(1.0, 1.25, 0.9), material=M_WOOD_D, parent=staff, smooth=True)

# brass ferrule & gold collar
add_cyl('Staff_Ferrule', 0.078, 0.095, 0.18, loc=(0, 0.075, 0), material=M_GOLD_D, parent=staff, segs=14, bevel_w=0.012)
add_torus('Staff_FerruleRing', major=0.09, minor=0.024, loc=(0, 0.145, 0), rot=(math.pi / 2, 0, 0), material=M_GOLD, parent=staff, major_segs=18, minor_segs=7)
add_torus('Staff_Collar1', major=0.08, minor=0.03, loc=(0.035, 2.02, 0), rot=(math.pi / 2, 0, 0), material=M_GOLD, parent=staff, major_segs=18, minor_segs=8)
add_torus('Staff_Collar2', major=0.075, minor=0.024, loc=(0.046, 1.92, 0), rot=(math.pi / 2, 0, 0), material=M_GOLD_D, parent=staff, major_segs=18, minor_segs=7)

# crook / cradle around the crystal
tube('Staff_CrookMain', [(0.05, 2.08, 0.0), (0.16, 2.28, 0.015), (0.285, 2.52, 0.0), (0.24, 2.78, -0.01),
                         (0.1, 2.96, 0.0), (-0.05, 2.99, 0.015), (-0.14, 2.86, 0.02), (-0.14, 2.7, 0.02)],
     radius=[0.06, 0.06, 0.056, 0.05, 0.044, 0.038, 0.03, 0.022], material=M_WOOD, parent=staff, sides=10)
tube('Staff_CrookSide', [(-0.015, 2.12, 0.0), (-0.15, 2.32, -0.012), (-0.235, 2.56, 0.0), (-0.2, 2.78, 0.01),
                         (-0.12, 2.88, 0.014)], radius=[0.05, 0.048, 0.04, 0.03, 0.018], material=M_WOOD_D, parent=staff, sides=9)
tube('Staff_Twig', [(0.17, 2.3, 0.0), (0.3, 2.33, -0.04), (0.36, 2.44, -0.06)], radius=[0.032, 0.024, 0.012],
     material=M_WOOD, parent=staff, sides=8)
# small gold leaves at the crook
for i, (x, y, z, ry, rz) in enumerate([(0.28, 2.55, 0.03, 0.4, -0.7), (-0.23, 2.62, 0.03, -0.4, 0.75), (0.18, 2.33, -0.07, 0.3, 0.9)]):
    lathe(f'Staff_Leaf{i}', [(0.001, 0), (0.055, 0.07), (0.075, 0.15), (0.001, 0.26)], loc=(x, y, z), rot=(0.1, ry, rz),
          material=M_GOLD_D, parent=staff, segs=8, scale=(1, 1, 0.35))

# hanging charm from the crook
tube('Staff_Chain', [(0.275, 2.52, 0.02), (0.28, 2.44, 0.04), (0.275, 2.37, 0.05)], radius=0.012,
     material=M_GOLD, parent=staff, sides=6)
disc_star('Staff_Charm', (0.275, 2.3, 0.055), 0.075, M_GLOW, staff, points=4, depth=0.035, inner=0.026)

# StaffTip node and the star crystal it carries
tip = node('StaffTip', staff, loc=(-0.02, 2.9, 0.0))
# 4-point celestial star + rotated 4-point star for a radiant 8-point sparkle
star('StaffTip_StarA', points=4, outer=0.225, inner=0.068, depth=0.09, loc=(0, 0, 0.0), material=M_CRYSTAL, parent=tip)
star('StaffTip_StarB', points=4, outer=0.15, inner=0.054, depth=0.07, loc=(0, 0, 0.0), rot=(0, 0, math.pi / 4), material=M_GLOW, parent=tip)
add_ico('StaffTip_Core', 0.075, 1, loc=(0, 0, 0.0), material=M_CRYSTAL_CORE, parent=tip, smooth=False)
add_torus('Staff_OrbitHalo', major=0.235, minor=0.014, loc=(-0.02, 2.9, 0), rot=(math.pi / 2, 0.25, 0.2), material=M_CRYSTAL,
          parent=staff, major_segs=28, minor_segs=6)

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
merge_direct('Head', keep=('EyeWhiteL', 'EyeWhiteR', 'PupilL', 'PupilR'))
merge_direct('Beard')
merge_direct('HatGroup', keep=('HatBrim', 'HatCrown', 'HatBent', 'HatBand'))
merge_direct('Staff')
merge_direct('StaffTip')

# ================================================================ sanity + export
def stats():
    total_tris = 0
    mins = [1e9, 1e9, 1e9]; maxs = [-1e9, -1e9, -1e9]
    for o in bpy.data.objects:
        if o.type != 'MESH':
            continue
        me = o.data
        me.calc_loop_triangles()
        total_tris += len(me.loop_triangles)
        for v in me.vertices:
            w = o.matrix_world @ v.co
            # Blender world -> Three: (x, z, -y)
            x, y, z = w.x, w.z, -w.y
            for k, val in enumerate((x, y, z)):
                mins[k] = min(mins[k], val); maxs[k] = max(maxs[k], val)
    return total_tris, mins, maxs

bpy.context.view_layer.update()
tris, mins, maxs = stats()
print('PIP_TRIS', tris)
print('PIP_BOUNDS', [round(v, 3) for v in mins], [round(v, 3) for v in maxs])
print('PIP_MESH_COUNT', len([o for o in bpy.data.objects if o.type == 'MESH']))
for node_name in ['Body', 'LegL', 'LegR', 'Torso', 'ArmL', 'ArmR', 'Head', 'Beard', 'HatGroup', 'HatBrim', 'HatCrown', 'HatBent', 'HatBand', 'Staff', 'StaffTip', 'EyeWhiteL', 'EyeWhiteR', 'PupilL', 'PupilR']:
    o = bpy.data.objects.get(node_name)
    print('NODE', node_name, o.type if o else 'MISSING', (o.parent.name if o and o.parent else None))
    assert o is not None, f'missing required node {node_name}'
for n in ('HatBrim', 'HatCrown', 'HatBent', 'HatBand'):
    o = bpy.data.objects[n]
    assert o.type == 'MESH' and len(o.data.materials) == 1, f'{n} must be single-material mesh'

# closed meshes: cull backfaces for cheaper, cleaner rendering
for m in bpy.data.materials:
    m.use_backface_culling = True

os.makedirs(os.path.join(ROOT_DIR, 'blender', 'source'), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT_DIR, 'blender', 'source', 'pip.blend'))
export_glb('pip.glb')
print('PIP_DONE')
