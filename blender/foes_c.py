"""Realm Tournament foes, set C: Skullflower, Maskrow, Lantern Wisp (Blender 5.3 headless)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

TAU = math.tau
XY = PI / 2  # heading that makes blade() point along (cos a, sin a, 0) when tilt = -a


# ============================================================ SKULLFLOWER
def build_skullflower():
    fresh()
    root = node('SkullflowerRoot')
    body = node('Body', root)

    m_leaf = mat('Flower_Leaf', '#4c8e44', roughness=0.44)
    m_leaf_d = mat('Flower_LeafDeep', '#2f6a3a', roughness=0.5)
    m_leaf_l = mat('Flower_LeafLight', '#7ab85a', roughness=0.42)
    m_stem = mat('Flower_Stem', '#5c9c4a', roughness=0.5)
    m_petal = mat('Flower_Petal', '#cf2640', roughness=0.36, emission='#8a1430', emission_strength=0.08)
    m_petal_d = mat('Flower_PetalDeep', '#9f1b48', roughness=0.4)
    m_petal_l = mat('Flower_PetalLight', '#ff5d6a', roughness=0.34)
    m_bone = mat('Flower_Skull', '#f2e7cc', roughness=0.44)
    m_bone_d = mat('Flower_SkullShade', '#cdbd9c', roughness=0.5)
    m_bone_l = mat('Flower_Tooth', '#fff6e2', roughness=0.3)
    m_dark = mat('Flower_Dark', '#1e1024', roughness=0.5)
    m_mouth = mat('Flower_Mouth', '#3f0d24', roughness=0.5)
    m_eye = mat('Flower_Eye', '#ffe15a', roughness=0.22, emission='#ffd23a', emission_strength=1.5)
    m_glint = mat('Flower_Glint', '#fffbe8', roughness=0.15, emission='#fffbe8', emission_strength=0.8)
    m_gold = mat('Flower_Gold', '#ffd166', metallic=0.7, roughness=0.28)

    # ---------- curved stem with thorns and rings
    stem_pts = [(0.0, 0.04, 0.0), (0.06, 0.34, 0.03), (0.08, 0.66, 0.06), (0.02, 0.98, 0.02), (-0.07, 1.3, 0.03), (-0.08, 1.58, 0.07), (-0.02, 1.76, 0.09)]
    tube('Stem', stem_pts, radius=[0.24, 0.18, 0.145, 0.13, 0.12, 0.125, 0.17], material=m_stem, parent=body, sides=14)
    for k, (yy, rr) in enumerate(((0.3, 0.2), (0.55, 0.17), (0.82, 0.155), (1.1, 0.145), (1.36, 0.135), (1.6, 0.14))):
        cx = 0.06 if yy < 0.6 else (0.02 if yy < 1.0 else -0.07)
        add_torus(f'StemRing{k}', major=rr, minor=0.028, loc=(cx, yy, 0.04), rot=(PI / 2, 0, 0), material=m_leaf_d, parent=body, major_segs=18, minor_segs=6)
    for k in range(5):
        t = 0.16 + k * 0.15
        s = 1 if k % 2 else -1
        tube(f'StemThorn{k}', [(s * 0.1, t, 0.06), (s * 0.22, t + 0.05, 0.12), (s * 0.3, t + 0.14, 0.16)], radius=[0.05, 0.034, 0.008], material=m_leaf_l, parent=body, sides=7)

    # ---------- big leaves and curling root feet
    blade('LeafL', 1.05, 0.52, 0.085, m_leaf, parent=body, origin=(-0.06, 0.6, 0.02), heading=XY, tilt=-2.3, bend=0.12, tip=0.05, subdiv=2)
    blade('LeafLVein', 0.86, 0.075, 0.1, m_leaf_l, parent=body, origin=(-0.07, 0.61, 0.035), heading=XY, tilt=-2.3, bend=0.12, tip=0.05, subdiv=1)
    blade('LeafR', 0.95, 0.46, 0.08, m_leaf, parent=body, origin=(0.07, 0.42, 0.03), heading=XY, tilt=-0.75, bend=0.1, tip=0.04, subdiv=2)
    blade('LeafRVein', 0.76, 0.07, 0.095, m_leaf_l, parent=body, origin=(0.07, 0.43, 0.04), heading=XY, tilt=-0.75, bend=0.1, tip=0.04, subdiv=1)
    blade('LeafBack', 0.8, 0.4, 0.08, m_leaf_d, parent=body, origin=(0.0, 0.5, -0.06), heading=XY, tilt=-1.9, bend=0.12, tip=0.04, subdiv=2)
    # low leaves around the base
    for k, a in enumerate((0.35, 2.75, 3.55, 5.9)):
        blade(f'BaseLeaf{k}', 0.62, 0.3, 0.07, m_leaf if k % 2 else m_leaf_d, parent=body, origin=(math.cos(a) * 0.14, 0.16, math.sin(a) * 0.14), heading=XY, tilt=-(a if a < PI else a), bend=0.06, tip=0.08, subdiv=2) if a < PI else blade(f'BaseLeaf{k}', 0.62, 0.3, 0.07, m_leaf_d, parent=body, origin=(-0.05, 0.16, -0.1), heading=0.2, tilt=1.15, bend=0.05, subdiv=1)
    for k in range(4):
        a = k * TAU / 4 + 0.4
        tube(f'Root{k}', [(math.cos(a) * 0.1, 0.16, math.sin(a) * 0.1), (math.cos(a) * 0.32, 0.08, math.sin(a) * 0.32), (math.cos(a) * 0.46, 0.02, math.sin(a) * 0.46), (math.cos(a + 0.5) * 0.56, 0.04, math.sin(a + 0.5) * 0.56)],
             radius=[0.085, 0.07, 0.05, 0.016], material=m_leaf_d, parent=body, sides=8)

    # ---------- head
    head = node('Head', body, loc=(0, 1.8, 0.1), rot=(0.1, 0, 0))
    # sepals / leaf collar behind the petals
    for k in range(7):
        a = k / 7 * TAU + 0.28
        blade(f'Sepal{k}', 0.62, 0.3, 0.06, m_leaf_d if k % 2 else m_leaf, parent=head, origin=(math.cos(a) * 0.18, math.sin(a) * 0.18, -0.26), heading=XY, tilt=-a, bend=0.1, subdiv=2)
    # big petal ruff (two layers)
    for k in range(9):
        a = k / 9 * TAU + PI / 2
        blade(f'PetalBack{k}', 0.98, 0.44, 0.07, m_petal_d if k % 2 else m_petal, parent=head, origin=(math.cos(a) * 0.34, math.sin(a) * 0.34, -0.16), heading=XY, tilt=-a, bend=0.16, tip=0.05, subdiv=2)
    for k in range(7):
        a = k / 7 * TAU + PI / 2 + 0.2
        blade(f'PetalFront{k}', 0.72, 0.36, 0.06, m_petal if k % 2 else m_petal_l, parent=head, origin=(math.cos(a) * 0.3, math.sin(a) * 0.3, -0.06), heading=XY, tilt=-a, bend=0.14, tip=0.06, subdiv=2)
    # dark calyx disc
    add_sphere('Calyx', r=0.46, loc=(0, 0, -0.04), scale=(1.0, 0.98, 0.42), material=m_dark, parent=head, segs=24, rings=14)
    # bone skull face
    add_sphere('Cranium', r=0.37, loc=(0, 0.08, 0.08), scale=(1.0, 0.95, 0.62), material=m_bone, parent=head, segs=26, rings=16)
    add_sphere('CheekL', r=0.15, loc=(-0.22, -0.1, 0.17), scale=(0.95, 0.95, 0.62), material=m_bone, parent=head, segs=16, rings=10)
    add_sphere('CheekR', r=0.15, loc=(0.22, -0.1, 0.17), scale=(0.95, 0.95, 0.62), material=m_bone, parent=head, segs=16, rings=10)
    # glowing eye sockets
    for s in (-1, 1):
        add_sphere(f'Socket{s}', r=0.135, loc=(s * 0.17, 0.075, 0.28), scale=(1.0, 1.08, 0.36), material=m_dark, parent=head, segs=20, rings=12)
        add_sphere(f'EyeGlow{s}', r=0.07, loc=(s * 0.17, 0.07, 0.325), scale=(1.0, 1.05, 0.4), material=m_eye, parent=head, segs=16, rings=10)
        add_sphere(f'EyePupil{s}', r=0.026, loc=(s * 0.17, 0.065, 0.362), scale=(0.8, 1.25, 0.4), material=m_dark, parent=head, segs=10, rings=6)
        add_sphere(f'EyeGlint{s}', r=0.022, loc=(s * 0.17 + 0.03, 0.095, 0.372), scale=(0.9, 0.9, 0.4), material=m_glint, parent=head, segs=8, rings=6)
        tube(f'BrowBone{s}', [(s * 0.04, 0.235, 0.27), (s * 0.17, 0.26, 0.3), (s * 0.34, 0.17, 0.2)], radius=[0.036, 0.052, 0.034], material=m_bone_d, parent=head, sides=8)
        # tiny flowers pinned to the temples
        star(f'TempleStar{s}', 5, 0.09, 0.04, 0.035, loc=(s * 0.4, 0.22, 0.02), rot=(0, s * 0.5, 0), material=m_gold, parent=head)
    # nose cavity
    add_sphere('NoseCavity', r=0.07, loc=(0, -0.09, 0.3), scale=(0.7, 1.1, 0.42), material=m_dark, parent=head, segs=14, rings=8)
    # hinged lower jaw with glowing throat
    mouth = node('Mouth', head, loc=(0, -0.2, 0.16))
    add_sphere('JawGap', r=0.19, loc=(0, -0.09, 0.06), scale=(1.5, 0.62, 0.5), material=m_mouth, parent=mouth, segs=20, rings=12)
    add_sphere('JawGlow', r=0.1, loc=(0, -0.08, 0.03), scale=(1.4, 0.5, 0.4), material=m_petal_l, parent=mouth, segs=16, rings=8)
    add_sphere('JawBone', r=0.18, loc=(0, -0.23, 0.08), scale=(1.65, 0.5, 0.62), material=m_bone, parent=mouth, segs=22, rings=12)
    for k in range(6):
        tx = -0.25 + k * 0.1
        tz = 0.33 - abs(tx) * 0.42
        add_cone(f'ToothTop{k}', 0.048, 0.17, loc=(tx, -0.105 + abs(tx) * 0.1, tz), rot=(PI + 0.08, 0, 0), material=m_bone_l, parent=mouth, segs=7)
        add_cone(f'ToothLow{k}', 0.044, 0.14, loc=(tx, -0.2 + abs(tx) * 0.05, tz - 0.02), rot=(0.06, 0, tx * 0.5), material=m_bone_l, parent=mouth, segs=7)

    finish('skullflower.glb', 'skullflower', required=('SkullflowerRoot', 'Body', 'Head', 'Mouth'))


# ============================================================ MASKROW
def build_maskrow():
    fresh()
    root = node('MaskrowRoot')
    body = node('Body', root)

    m_f1 = mat('Maskrow_Feather', '#3c2c82', roughness=0.44)
    m_f2 = mat('Maskrow_FeatherLight', '#6b3fb3', roughness=0.42)
    m_f3 = mat('Maskrow_FeatherDeep', '#241a58', roughness=0.5)
    m_f4 = mat('Maskrow_FeatherTrim', '#8f5ce0', roughness=0.4, emission='#6b3fb3', emission_strength=0.1)
    m_mask = mat('Maskrow_Mask', '#f4ecd9', roughness=0.34)
    m_mask_d = mat('Maskrow_MaskShade', '#d6c8ae', roughness=0.42)
    m_dark = mat('Maskrow_Dark', '#120c22', roughness=0.5)
    m_gold = mat('Maskrow_Gold', '#ffd166', metallic=0.78, roughness=0.24)
    m_gold_l = mat('Maskrow_GoldLight', '#ffe59a', metallic=0.72, roughness=0.2)
    m_pupil = mat('Maskrow_Pupil', '#fff2a8', roughness=0.2, emission='#ffd166', emission_strength=1.5)
    m_red = mat('Maskrow_Red', '#9b1d3d', roughness=0.46)
    m_red_l = mat('Maskrow_RedLight', '#cf3355', roughness=0.42)
    m_cap = mat('Maskrow_Cap', '#1e1444', roughness=0.5)

    # ---------- feathered body
    add_sphere('Torso', r=0.42, loc=(0, 1.38, 0.0), scale=(0.94, 1.15, 0.9), material=m_f1, parent=body, segs=24, rings=16)
    # breast feather scallops draped over the body surface (four rows)
    def body_z(x, y):
        k = 1.0 - (x / 0.41) ** 2 - ((y - 1.38) / 0.49) ** 2
        return 0.385 * math.sqrt(max(0.035, k))
    for r in range(4):
        n = 5 - r
        for i in range(n):
            fx = (i - (n - 1) / 2) * 0.16
            fy = 1.64 - r * 0.17
            fz = body_z(fx, fy) + 0.035
            blade(f'Breast{r}{i}', 0.34, 0.2, 0.08, m_f2 if (i + r) % 2 else m_f4, parent=body, origin=(fx, fy, fz), heading=fx * 1.1, tilt=2.5, bend=0.16, tip=0.05, subdiv=2)
    # belly fluff
    add_sphere('Belly', r=0.3, loc=(0, 1.12, 0.16), scale=(0.95, 0.95, 0.72), material=m_f3, parent=body, segs=20, rings=12)
    # long tail feathers fanning down behind
    for i in range(6):
        a = (i - 2.5) * 0.26
        blade(f'TailFeather{i}', 1.0 - abs(i - 2.5) * 0.05, 0.26, 0.07, m_f2 if i % 2 else m_f1, parent=body, origin=(a * 0.17, 1.04, -0.24), heading=a, tilt=2.5, bend=-0.12, tip=0.05, subdiv=2)
        star(f'TailEye{i}', 5, 0.06, 0.026, 0.03, loc=(a * 0.17 - 0.72 * math.sin(a), 0.5, -0.26 - 0.72 * math.cos(a)), rot=(0.2, a, 0), material=m_gold, parent=body)
    # little vest collar row
    for i in range(7):
        a = (i - 3) * 0.42
        rx = math.sin(a) * 0.3
        blade(f'Ruff{i}', 0.3, 0.18, 0.07, m_f4 if i % 2 else m_f2, parent=body, origin=(rx, 1.74, body_z(rx, 1.74) + 0.04), heading=a, tilt=2.35, bend=0.14, subdiv=2)
    # legs and golden spurs
    for s in (-1, 1):
        leg = node(f'Leg{s}', body, loc=(s * 0.2, 0.94, 0.04))
        add_cyl(f'LegTube{s}', 0.07, 0.085, 0.26, loc=(0, -0.12, 0), material=m_f3, parent=leg, segs=12)
        add_sphere(f'LegFeather{s}', r=0.13, loc=(0, -0.04, 0.02), scale=(1.0, 0.95, 1.0), material=m_f1, parent=leg, segs=14, rings=10)
        add_torus(f'LegBand{s}', major=0.085, minor=0.026, loc=(0, -0.22, 0), rot=(PI / 2, 0, 0), material=m_gold, parent=leg, major_segs=14, minor_segs=6)
        tube(f'LegShin{s}', [(0, -0.22, 0), (0, -0.34, 0.02), (0, -0.44, 0.03)], radius=[0.045, 0.04, 0.045], material=m_dark, parent=leg, sides=8)
        add_sphere(f'Foot{s}', r=0.1, loc=(0, -0.48, 0.08), scale=(1.0, 0.55, 1.35), material=m_dark, parent=leg, segs=14, rings=8)
        for k in (-1, 0, 1):
            add_cone(f'Claw{s}{k}', 0.038, 0.15, loc=(k * 0.07, -0.5, 0.2 - abs(k) * 0.03), rot=(PI / 2, 0, k * 0.3), material=m_gold, parent=leg, segs=7)
        add_cone(f'Spur{s}', 0.035, 0.14, loc=(s * 0.03, -0.36, -0.05), rot=(-PI / 2 - 0.3, 0, 0), material=m_gold_l, parent=leg, segs=7)

    # ---------- head with white theatre mask
    head = node('Head', body, loc=(0, 1.86, 0.06))
    add_sphere('HeadFeathers', r=0.32, loc=(0, 0, -0.04), scale=(1.0, 0.98, 0.95), material=m_f1, parent=head, segs=24, rings=16)
    for k in range(7):
        a = k / 7 * TAU + 0.2
        blade(f'Crest{k}', 0.34, 0.17, 0.06, m_f2 if k % 2 else m_f4, parent=head, origin=(math.cos(a) * 0.26, 0.04 + math.sin(a) * 0.24, -0.14), heading=XY, tilt=-a + 0.1, bend=0.1, subdiv=1)
        star(f'CrestTip{k}', 4, 0.04, 0.018, 0.025, loc=(math.cos(a) * 0.56, 0.04 + math.sin(a) * 0.52, -0.16), material=m_gold, parent=head)
    # mask plate (shallow convex oval)
    add_sphere('Mask', r=0.33, loc=(0, 0.03, 0.16), scale=(1.08, 1.24, 0.42), material=m_mask, parent=head, segs=26, rings=16)
    add_torus('MaskRim', major=0.33, minor=0.028, loc=(0, 0.03, 0.235), scale=(1.05, 1.2, 1.0), material=m_gold, parent=head, major_segs=26, minor_segs=6)
    # forehead jewel
    star('MaskJewel', 6, 0.075, 0.036, 0.04, loc=(0, 0.27, 0.3), material=m_gold, parent=head)
    add_sphere('MaskGem', r=0.036, loc=(0, 0.27, 0.335), material=m_red_l, parent=head, segs=12, rings=8)
    # eye holes and glowing pupils
    for s in (-1, 1):
        add_sphere(f'EyeHole{s}', r=0.09, loc=(s * 0.125, 0.075, 0.285), scale=(1.25, 0.85, 0.34), material=m_dark, parent=head, segs=18, rings=10)
        add_sphere(f'EyeGlow{s}', r=0.036, loc=(s * 0.115, 0.075, 0.32), scale=(1.0, 1.0, 0.4), material=m_pupil, parent=head, segs=12, rings=8)
        add_sphere(f'EyeGlint{s}', r=0.016, loc=(s * 0.115 + 0.02, 0.092, 0.335), scale=(0.9, 0.9, 0.4), material=m_mask, parent=head, segs=8, rings=6)
        # dramatic painted brow arcs and rosy cheek star
        tube(f'PaintedBrow{s}', [(s * 0.03, 0.21, 0.3), (s * 0.13, 0.235, 0.285), (s * 0.25, 0.18, 0.235)], radius=[0.022, 0.03, 0.018], material=m_dark, parent=head, sides=7)
        tube(f'CheekSwoosh{s}', [(s * 0.2, 0.0, 0.27), (s * 0.26, -0.04, 0.245), (s * 0.3, -0.1, 0.2)], radius=[0.018, 0.022, 0.012], material=m_red_l, parent=head, sides=6)
        star(f'CheekStar{s}', 4, 0.05, 0.022, 0.03, loc=(s * 0.2, -0.11, 0.255), rot=(0, s * 0.3, 0), material=m_gold, parent=head)
    # painted crimson smile
    tube('MaskSmile', [(-0.15, -0.14, 0.255), (-0.08, -0.205, 0.285), (0, -0.225, 0.295), (0.08, -0.205, 0.285), (0.15, -0.14, 0.255)], radius=[0.018, 0.03, 0.034, 0.03, 0.018], material=m_red, parent=head, sides=8)
    # golden beak
    add_cone('BeakUpper', 0.14, 0.46, loc=(0, -0.03, 0.52), rot=(PI / 2 + 0.12, 0, 0), scale=(1.0, 1.0, 0.78), material=m_gold, parent=head, segs=10)
    add_cone('BeakLower', 0.095, 0.32, loc=(0, -0.13, 0.43), rot=(PI / 2 + 0.42, 0, 0), scale=(1.0, 1.0, 0.7), material=m_gold_l, parent=head, segs=8)
    add_torus('BeakRing', major=0.115, minor=0.024, loc=(0, -0.04, 0.34), rot=(PI / 2 + 0.05, 0, 0), material=m_red_l, parent=head, major_segs=16, minor_segs=6)
    # tiny tilted cap with feather
    cap = node('Cap', head, loc=(0.05, 0.33, -0.03), rot=(0.05, 0.1, -0.2))
    add_cyl('CapBrim', 0.27, 0.29, 0.05, loc=(0, 0, 0), material=m_cap, parent=cap, segs=20)
    lathe('CapTop', [(0.19, 0.02), (0.2, 0.1), (0.17, 0.28), (0.2, 0.34), (0.012, 0.37)], material=m_cap, parent=cap, segs=20, sharp_deg=50)
    add_torus('CapBand', major=0.198, minor=0.03, loc=(0, 0.08, 0), rot=(PI / 2, 0, 0), material=m_gold, parent=cap, major_segs=20, minor_segs=6)
    blade('CapFeather', 0.44, 0.16, 0.05, m_f4, parent=cap, origin=(0.15, 0.1, 0.0), heading=1.1, tilt=-0.7, bend=0.15, subdiv=2)

    # ---------- wings (neutral spread, Geo child compensates the rest rotation)
    def wing(name, side):
        wn = node(name, body, loc=(side * 0.3, 1.52, -0.08))
        geo = node(name + 'Geo', wn, rot=(0, 0, side * 0.9))
        sx = -side
        # three long flight feathers plus a covert layer
        for k, (ln, wd, ang, mat_t) in enumerate(((1.28, 0.34, 0.34, m_f2), (1.36, 0.36, 0.06, m_f1), (1.22, 0.33, -0.22, m_f2), (1.02, 0.3, -0.5, m_f3))):
            a = ang
            blade(f'{name}_Flight{k}', ln, wd, 0.065, mat_t, parent=geo, origin=(-0.1 * sx * 0, 0.02, -0.02 - k * 0.015), heading=PI / 2, tilt=-a, bend=0.1, tip=-0.04, subdiv=2, roll=0.0)
        # position feathers toward the wing side: rotate the local frame by mirroring X in a shift
        geo.location = (0, 0, 0)
        return wn, geo, sx

    def build_wing(name, side):
        wn = node(name, body, loc=(side * 0.3, 1.52, -0.08))
        geo = node(name + 'Geo', wn, rot=(0, 0, side * 0.9))
        sx = -side
        # flight feathers fan out from a shoulder pivot toward side*X
        specs = ((1.34, 0.36, 0.42, m_f1), (1.46, 0.38, 0.14, m_f2), (1.36, 0.36, -0.14, m_f1), (1.14, 0.32, -0.42, m_f2), (0.86, 0.28, -0.68, m_f3))
        for k, (ln, wd, ang, mat_t) in enumerate(specs):
            a = ang if sx > 0 else PI - ang  # mirror the fan for the left wing
            blade(f'{name}_Flight{k}', ln, wd, 0.065, mat_t, parent=geo, origin=(sx * 0.02, 0.03, -0.03 - k * 0.016), heading=XY, tilt=-a if sx > 0 else a, bend=0.1, tip=-0.04, subdiv=2)
            # gold tip barbs
            ex = sx * 0.02 + math.cos(a) * ln * 0.84
            ey = 0.03 + math.sin(a) * ln * 0.84
            star(f'{name}_Tip{k}', 4, 0.085, 0.036, 0.03, loc=(ex, ey, -0.03 - k * 0.016), rot=(0, 0, a), material=m_gold, parent=geo)
        # covert feathers over the shoulder
        for k, (ang, ln) in enumerate(((0.8, 0.5), (0.3, 0.56), (-0.2, 0.5))):
            a = ang if sx > 0 else PI - ang
            blade(f'{name}_Covert{k}', ln, 0.26, 0.06, m_f4 if k == 1 else m_f3, parent=geo, origin=(sx * 0.04, 0.05, 0.03), heading=XY, tilt=-a if sx > 0 else a, bend=0.08, subdiv=2)
        add_sphere(f'{name}_Shoulder', r=0.14, loc=(sx * 0.06, 0.02, 0.0), scale=(1.1, 0.9, 0.95), material=m_f2, parent=geo, segs=16, rings=10)
        star(f'{name}_ShoulderStar', 5, 0.075, 0.032, 0.035, loc=(sx * 0.08, 0.03, 0.12), rot=(0, sx * 0.3, side * -0.2), material=m_gold, parent=geo)
        return wn

    build_wing('WingL', -1)
    build_wing('WingR', 1)

    root.location = (0, 0, -0.40)  # claws and feet touch the ground
    finish('maskrow.glb', 'maskrow', required=('MaskrowRoot', 'Body', 'Head', 'WingL', 'WingR'))


# ============================================================ LANTERN WISP
def build_lanternwisp():
    fresh()
    root = node('LanternwispRoot')
    body = node('Body', root)

    m_paper = mat('Wisp_Paper', '#f0b458', roughness=0.44, emission='#ff9d2e', emission_strength=0.55)
    m_paper_l = mat('Wisp_PaperGlow', '#ffd783', roughness=0.4, emission='#ffb43a', emission_strength=1.0)
    m_paper_d = mat('Wisp_PaperShade', '#c9853c', roughness=0.5, emission='#c46a1e', emission_strength=0.25)
    m_wood = mat('Wisp_Wood', '#5b2430', roughness=0.44)
    m_wood_l = mat('Wisp_WoodLight', '#8a3a3c', roughness=0.4)
    m_gold = mat('Wisp_Gold', '#ffd166', metallic=0.78, roughness=0.24)
    m_gold_l = mat('Wisp_GoldLight', '#ffe59a', metallic=0.72, roughness=0.2)
    m_rib = mat('Wisp_Rib', '#40202e', roughness=0.46)
    m_face = mat('Wisp_Face', '#2b0d1a', roughness=0.5)
    m_pupil = mat('Wisp_Pupil', '#fff0b0', roughness=0.2, emission='#ffe08a', emission_strength=1.6)
    m_flame_o = mat('Wisp_FlameOrange', '#ff9e32', roughness=0.3, emission='#ff8a1e', emission_strength=2.3)
    m_flame_y = mat('Wisp_FlameGold', '#ffe37a', roughness=0.3, emission='#ffd23a', emission_strength=2.7)
    m_tassel = mat('Wisp_Tassel', '#b3213a', roughness=0.5)
    m_glint = mat('Wisp_Glint', '#fffbe8', roughness=0.15, emission='#fffbe8', emission_strength=0.7)

    # ---------- paper lantern body (lantern centre at y = 1.42)
    prof = [(0.2, 0.98), (0.3, 1.02), (0.4, 1.14), (0.45, 1.3), (0.46, 1.42), (0.45, 1.54), (0.4, 1.7), (0.3, 1.82), (0.2, 1.86)]
    lathe('Paper', prof, material=m_paper, parent=body, segs=22, sharp_deg=60)
    # glowing belly band behind the face
    add_sphere('PaperGlowBand', r=0.465, loc=(0, 1.42, 0), scale=(1.0, 0.42, 1.0), material=m_paper_l, parent=body, segs=22, rings=10)
    # dark wooden caps
    lathe('CapTop', [(0.17, 1.86), (0.25, 1.88), (0.29, 1.93), (0.25, 1.97), (0.1, 1.98), (0.001, 1.99)], material=m_wood, parent=body, segs=20, sharp_deg=48)
    lathe('CapBottom', [(0.001, 0.85), (0.1, 0.86), (0.25, 0.87), (0.29, 0.91), (0.25, 0.96), (0.17, 0.98)], material=m_wood, parent=body, segs=20, sharp_deg=48)
    add_torus('CapGoldTop', major=0.255, minor=0.028, loc=(0, 1.965, 0), rot=(PI / 2, 0, 0), material=m_gold, parent=body, major_segs=22, minor_segs=6)
    add_torus('CapGoldBottom', major=0.255, minor=0.028, loc=(0, 0.875, 0), rot=(PI / 2, 0, 0), material=m_gold, parent=body, major_segs=22, minor_segs=6)
    # bamboo ribs
    for k, (yy, rr) in enumerate(((1.1, 0.375), (1.22, 0.442), (1.62, 0.442), (1.74, 0.375))):
        add_torus(f'Rib{k}', major=rr, minor=0.026, loc=(0, yy, 0), rot=(PI / 2, 0, 0), material=m_gold if k in (0, 3) else m_rib, parent=body, major_segs=24, minor_segs=6)
    # vertical seams
    for k in range(8):
        a = k / 8 * TAU + 0.2
        if abs(math.cos(a)) < 0.75 and math.sin(a) > 0:
            continue
        pts = []
        for (rad, yy) in prof:
            pts.append((math.cos(a) * (rad + 0.012), yy, math.sin(a) * (rad + 0.012)))
        tube(f'Seam{k}', pts, radius=0.02, material=m_paper_d, parent=body, sides=6)

    # ---------- top carry handle and hanging ring
    add_torus('Handle', major=0.22, minor=0.03, loc=(0, 2.16, 0), rot=(0, 0, 0), arc=PI, material=m_gold, parent=body, major_segs=20, minor_segs=7)
    add_torus('TopRing', major=0.075, minor=0.026, loc=(0, 2.43, 0), material=m_gold_l, parent=body, major_segs=16, minor_segs=6)
    star('TopStar', 5, 0.09, 0.04, 0.04, loc=(0, 2.0, 0.27), material=m_gold, parent=body)
    star('BottomStar', 5, 0.08, 0.035, 0.04, loc=(0, 0.88, 0.27), material=m_gold, parent=body)

    # ---------- side arms with little golden hands
    for s in (-1, 1):
        tube(f'SideArm{s}', [(s * 0.42, 1.62, 0.0), (s * 0.56, 1.56, 0.05), (s * 0.64, 1.44, 0.08)], radius=[0.045, 0.036, 0.03], material=m_gold, parent=body, sides=8)
        add_sphere(f'SideHand{s}', r=0.07, loc=(s * 0.66, 1.42, 0.09), scale=(0.9, 1.0, 0.9), material=m_gold_l, parent=body, segs=14, rings=10)
        add_torus(f'SideCuff{s}', major=0.06, minor=0.02, loc=(s * 0.61, 1.49, 0.07), rot=(0, 0, s * -0.8), material=m_tassel, parent=body, major_segs=12, minor_segs=5)

    # ---------- painted face on the front
    for s in (-1, 1):
        add_sphere(f'Eye{s}', r=0.085, loc=(s * 0.15, 1.47, 0.425), scale=(0.9, 1.25, 0.32), material=m_face, parent=body, segs=18, rings=12)
        add_sphere(f'EyeHappy{s}', r=0.03, loc=(s * 0.15 + 0.012, 1.49, 0.452), scale=(1.0, 1.0, 0.4), material=m_pupil, parent=body, segs=12, rings=8)
        add_sphere(f'EyeGlint{s}', r=0.014, loc=(s * 0.15 + 0.03, 1.51, 0.463), scale=(0.9, 0.9, 0.4), material=m_glint, parent=body, segs=8, rings=6)
        add_sphere(f'Cheek{s}', r=0.07, loc=(s * 0.27, 1.34, 0.375), scale=(1.15, 0.72, 0.3), material=m_paper_d, parent=body, segs=14, rings=8)
        tube(f'Brow{s}', [(s * 0.07, 1.575, 0.415), (s * 0.15, 1.6, 0.42), (s * 0.24, 1.56, 0.39)], radius=[0.018, 0.024, 0.014], material=m_rib, parent=body, sides=7)
    tube('Smile', [(-0.1, 1.335, 0.435), (-0.05, 1.29, 0.45), (0, 1.28, 0.455), (0.05, 1.29, 0.45), (0.1, 1.335, 0.435)], radius=[0.016, 0.026, 0.03, 0.026, 0.016], material=m_face, parent=body, sides=8)

    # ---------- red tassels and charm knot below
    add_sphere('Knot', r=0.085, loc=(0, 0.8, 0.0), scale=(1.0, 0.8, 1.0), material=m_tassel, parent=body, segs=14, rings=10)
    add_torus('KnotGold', major=0.085, minor=0.022, loc=(0, 0.8, 0.0), rot=(PI / 2, 0, 0), material=m_gold, parent=body, major_segs=16, minor_segs=6)
    for s in (-1, 1):
        tube(f'TasselCord{s}', [(s * 0.06, 0.76, 0.0), (s * 0.13, 0.62, 0.02), (s * 0.16, 0.48, 0.03)], radius=[0.022, 0.02, 0.022], material=m_gold, parent=body, sides=7)
        add_sphere(f'TasselBead{s}', r=0.055, loc=(s * 0.16, 0.46, 0.03), material=m_gold_l, parent=body, segs=12, rings=8)
        lathe(f'TasselFringe{s}', [(0.02, 0.45), (0.055, 0.43), (0.085, 0.3), (0.1, 0.14), (0.06, 0.12), (0.001, 0.12)], loc=(s * 0.16, 0, 0.03), material=m_tassel, parent=body, segs=14, sharp_deg=55)
        for k in range(4):
            add_sphere(f'TasselStripe{s}{k}', r=0.07, loc=(s * 0.16, 0.36 - k * 0.05, 0.03), scale=(1.0, 0.35, 1.0), material=m_tassel, parent=body, segs=10, rings=6)
    tube('CenterCord', [(0, 0.73, 0), (0, 0.64, 0.02), (0, 0.56, 0.03)], radius=0.02, material=m_gold, parent=body, sides=7)
    add_sphere('CenterCharm', r=0.07, loc=(0, 0.52, 0.03), scale=(1.0, 1.1, 0.7), material=m_gold_l, parent=body, segs=14, rings=10)
    star('CharmStar', 5, 0.06, 0.026, 0.03, loc=(0, 0.52, 0.085), material=m_gold, parent=body)

    # ---------- flame tuft on top (wobbled by combat)
    flame = node('Flame', body, loc=(0, 1.92, 0.0))
    lathe('FlameMain', [(0.001, 0.0), (0.2, 0.05), (0.22, 0.18), (0.16, 0.36), (0.08, 0.55), (0.03, 0.72), (0.001, 0.84)], material=m_flame_o, parent=flame, segs=16, sharp_deg=55)
    lathe('FlameHeart', [(0.001, 0.04), (0.12, 0.09), (0.13, 0.2), (0.08, 0.34), (0.02, 0.48), (0.001, 0.54)], loc=(0.03, 0.02, 0.06), material=m_flame_y, parent=flame, segs=14, sharp_deg=55)
    lathe('FlameSideL', [(0.001, 0.0), (0.13, 0.04), (0.14, 0.15), (0.07, 0.28), (0.02, 0.4), (0.001, 0.46)], loc=(-0.19, -0.02, 0.02), rot=(0, 0, 0.42), material=m_flame_o, parent=flame, segs=12, sharp_deg=55)
    lathe('FlameSideR', [(0.001, 0.0), (0.12, 0.04), (0.13, 0.13), (0.06, 0.25), (0.02, 0.36), (0.001, 0.42)], loc=(0.2, -0.02, -0.02), rot=(0, 0, -0.45), material=m_flame_o, parent=flame, segs=12, sharp_deg=55)
    for k in range(3):
        add_sphere(f'Spark{k}', r=0.032 + (k % 2) * 0.015, loc=(-0.16 + k * 0.16, 0.66 + (k % 2) * 0.16, 0.05), material=m_flame_y, parent=flame, segs=8, rings=6)

    finish('lanternwisp.glb', 'lanternwisp', required=('LanternwispRoot', 'Body', 'Flame'))
