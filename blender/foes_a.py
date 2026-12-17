"""Realm Tournament foes, set A: Mothkin, Thornling, Pot-Boggart (Blender 5.3 headless)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

TAU = math.tau


# ============================================================ MOTHKIN
def build_mothkin():
    fresh()
    root = node('MothkinRoot')
    body = node('Body', root)

    m_fur = mat('Moth_Fur', '#b697ee', roughness=0.56)
    m_fur_d = mat('Moth_FurDeep', '#7c5cc8', roughness=0.58)
    m_fur_l = mat('Moth_FurLight', '#e2d2ff', roughness=0.52)
    m_cream = mat('Moth_Cream', '#f6ead4', roughness=0.62)
    m_wing = mat('Moth_Wing', '#d9c1ff', roughness=0.46, emission='#b58cff', emission_strength=0.08)
    m_wing_d = mat('Moth_WingDeep', '#8a62d8', roughness=0.5)
    m_wing_spot = mat('Moth_WingSpot', '#ffd166', roughness=0.3, emission='#ffbe4a', emission_strength=1.1)
    m_gold = mat('Moth_Gold', '#ffd166', metallic=0.72, roughness=0.26)
    m_eye = mat('Moth_EyeWhite', '#fff3da', roughness=0.24, emission='#ffe9c0', emission_strength=0.12)
    m_iris = mat('Moth_Iris', '#6a3fc0', roughness=0.22, emission='#8a5cff', emission_strength=0.45)
    m_pupil = mat('Moth_Pupil', '#221044', roughness=0.16)
    m_glint = mat('Moth_Glint', '#fffbe8', roughness=0.15, emission='#fffbe8', emission_strength=0.7)
    m_leg = mat('Moth_Leg', '#5a408a', roughness=0.5)
    m_antenna = mat('Moth_Antenna', '#ffe08a', roughness=0.34, emission='#ffca5a', emission_strength=0.4)

    # ---------- plump fuzzy body (hovers around y = 1.45)
    abdomen = [(0.02, 0.82), (0.13, 0.86), (0.24, 0.98), (0.3, 1.14), (0.3, 1.3), (0.24, 1.42), (0.15, 1.5), (0.02, 1.54)]
    lathe('Abdomen', abdomen, material=m_fur, parent=body, segs=20, sharp_deg=60)
    for k, ay in enumerate((0.96, 1.1, 1.24, 1.38)):
        rr = 0.24 if k in (0, 3) else 0.295
        add_torus(f'AbdomenStripe{k}', major=rr, minor=0.045, loc=(0, ay, 0), rot=(PI / 2, 0, 0), material=m_fur_d, parent=body, major_segs=20, minor_segs=6)
    # soft cream belly fluff and tail tuft
    add_sphere('BellyFluff', r=0.2, loc=(0, 1.14, 0.2), scale=(0.95, 1.25, 0.55), material=m_cream, parent=body, segs=18, rings=12)
    add_sphere('TailTuft', r=0.13, loc=(0, 0.83, -0.02), scale=(0.8, 1.25, 0.8), material=m_cream, parent=body, segs=16, rings=10)

    # thorax and fluffy neck ruff
    add_sphere('Thorax', r=0.35, loc=(0, 1.56, 0.0), scale=(1.0, 0.95, 0.95), material=m_fur, parent=body, segs=24, rings=16)
    for k in range(11):
        a = k / 11 * TAU
        add_sphere(f'Ruff{k}', r=0.115, loc=(math.cos(a) * 0.29, 1.74 + 0.025 * math.sin(k * 2.1), math.sin(a) * 0.25 + 0.02),
                   scale=(1.0, 0.9, 1.0), material=m_cream if k % 2 else m_fur_l, parent=body, segs=12, rings=8)
    # little vest-like markings on the thorax
    for s in (-1, 1):
        add_sphere(f'ThoraxMark{s}', r=0.1, loc=(s * 0.16, 1.6, 0.3), scale=(0.7, 1.2, 0.3), material=m_fur_l, parent=body, segs=12, rings=8)

    # ---------- head
    head = node('Head', body, loc=(0, 1.86, 0.08))
    add_sphere('Skull', r=0.3, loc=(0, 0, 0), scale=(1.06, 0.95, 0.95), material=m_fur, parent=head, segs=26, rings=18)
    add_sphere('FaceFluff', r=0.16, loc=(0, -0.11, 0.22), scale=(1.15, 0.8, 0.7), material=m_cream, parent=head, segs=18, rings=12)
    eye_pair('Eye', head, 0.155, 0.03, 0.245, r=0.122, mat_white=m_eye, mat_iris=m_iris, mat_pupil=m_pupil, mat_glint=m_glint,
             scale=(0.95, 1.18, 0.52), iris_scale=(0.62, 0.68, 0.4), pupil_scale=(0.34, 1.0, 0.38), iris_z=0.03, pupil_z=0.052, glint_r=0.028)
    for s in (-1, 1):
        # big feathery brows
        tube(f'Brow{s}', [(s * 0.04, 0.2, 0.25), (s * 0.15, 0.235, 0.27), (s * 0.28, 0.2, 0.2)], radius=[0.022, 0.036, 0.018], material=m_fur_d, parent=head, sides=8)
        # freckles under the eyes
        for k in range(3):
            add_sphere(f'Freckle{s}{k}', r=0.02, loc=(s * (0.15 + k * 0.05), -0.06 - (k % 2) * 0.03, 0.285 - k * 0.022), material=m_fur_d, parent=head, segs=8, rings=6)
    # tiny smiling mouth
    tube('Smile', [(-0.085, -0.115, 0.305), (0, -0.14, 0.33), (0.085, -0.115, 0.305)], radius=[0.012, 0.022, 0.012], material=m_fur_d, parent=head, sides=7)
    # fluffy antennae with golden plumes and star tips
    for s in (-1, 1):
        pts = [(s * 0.11, 0.25, 0.06), (s * 0.2, 0.42, 0.05), (s * 0.34, 0.56, 0.0), (s * 0.46, 0.64, -0.05)]
        tube(f'AntennaStem{s}', pts, radius=[0.035, 0.03, 0.024, 0.016], material=m_antenna, parent=head, sides=8)
        for k in range(4):
            t = 0.3 + k * 0.19
            bx = s * (0.11 + 0.37 * t)
            by = 0.25 + 0.42 * t
            add_sphere(f'AntennaPlume{s}{k}', r=0.06 - k * 0.006, loc=(bx, by + 0.04, 0.0), scale=(0.7, 1.25, 0.45), material=m_antenna if k % 2 else m_fur_l, parent=head, segs=10, rings=6)
        star(f'AntennaStar{s}', 5, 0.09, 0.04, 0.035, loc=(s * 0.48, 0.67, -0.05), rot=(0, s * 0.3, 0), material=m_gold, parent=head)

    # ---------- little arms and dangling legs
    for s in (-1, 1):
        arm = node(f'Arm{s}', body, loc=(s * 0.29, 1.6, 0.16))
        tube(f'ArmTube{s}', [(0, 0, 0), (s * 0.1, -0.08, 0.1), (s * 0.08, -0.14, 0.22)], radius=[0.085, 0.07, 0.055], material=m_fur, parent=arm, sides=10)
        add_sphere(f'Paw{s}', r=0.085, loc=(s * 0.07, -0.15, 0.25), scale=(1.0, 0.85, 0.95), material=m_cream, parent=arm, segs=14, rings=10)
        # legs
        leg = node(f'Leg{s}', body, loc=(s * 0.15, 1.0, 0.04))
        tube(f'LegTube{s}', [(0, 0, 0), (s * 0.02, -0.16, 0.04), (s * 0.04, -0.3, 0.06)], radius=[0.05, 0.042, 0.036], material=m_leg, parent=leg, sides=8)
        add_torus(f'Anklet{s}', major=0.052, minor=0.02, loc=(s * 0.035, -0.24, 0.055), rot=(PI / 2, 0, 0), material=m_gold, parent=leg, major_segs=12, minor_segs=5)
        add_sphere(f'Shoe{s}', r=0.085, loc=(s * 0.05, -0.34, 0.12), scale=(0.95, 0.7, 1.45), material=m_leg, parent=leg, segs=14, rings=10)
        add_sphere(f'ShoeTip{s}', r=0.05, loc=(s * 0.05, -0.345, 0.24), material=m_fur_l, parent=leg, segs=12, rings=8)

    # ---------- wings (neutral spread authored, rest rotation set in the wrapper)
    def wing(name, side):
        wn = node(name, body, loc=(side * 0.27, 1.62, -0.1))
        geo = node(name + 'Geo', wn, rot=(0, 0, side * 1.2))
        sx = -side  # left wing extends -X, right wing extends +X
        upper = [(-0.04, 0.05), (-0.14, 0.48), (-0.5, 0.92), (-0.98, 1.14), (-1.34, 1.04), (-1.2, 0.82), (-1.46, 0.62),
                 (-1.17, 0.46), (-1.32, 0.2), (-0.92, 0.17), (-0.62, -0.08), (-0.28, -0.06)]
        lower = [(-0.04, -0.06), (-0.36, -0.38), (-0.78, -0.44), (-1.08, -0.26), (-1.0, -0.04), (-1.18, 0.14), (-0.82, 0.3),
                 (-0.46, 0.2), (-0.14, 0.1)]
        plate_xy(name + '_LowerWing', [(x * sx, y) for x, y in lower], 0.055, m_wing_d, parent=geo, loc=(0, 0, -0.07))
        plate_xy(name + '_UpperWing', [(x * sx, y) for x, y in upper], 0.07, m_wing, parent=geo, loc=(0, 0, 0))
        # warm scalloped inner blaze
        inner = [(-0.2, 0.22), (-0.38, 0.54), (-0.66, 0.8), (-0.9, 0.84), (-0.96, 0.7), (-0.74, 0.48), (-0.58, 0.24), (-0.34, 0.1)]
        plate_xy(name + '_Blaze', [(x * sx, y) for x, y in inner], 0.03, m_wing_spot, parent=geo, loc=(0.0, 0.0, 0.042))
        # eyespot and smaller spots
        for k, (cx, cy, rr) in enumerate(((-0.86, 0.52, 0.17), (-0.44, 0.36, 0.085), (-1.14, 0.34, 0.075))):
            add_sphere(f'{name}_Spot{k}', r=rr, loc=(cx * sx, cy, 0.04), scale=(1.0, 1.0, 0.16), material=m_wing_spot, parent=geo, segs=16, rings=10)
            add_sphere(f'{name}_SpotCore{k}', r=rr * 0.56, loc=(cx * sx, cy, 0.055), scale=(1.0, 1.0, 0.16), material=m_wing_d if k == 0 else m_fur_d, parent=geo, segs=14, rings=8)
        add_sphere(f'{name}_SpotGem', r=0.055, loc=(-0.86 * sx, 0.52, 0.07), scale=(1, 1, 0.3), material=m_glint, parent=geo, segs=12, rings=8)
        # wing veins
        for k, (ex, ey) in enumerate(((-0.95, 1.06), (-1.24, 0.94), (-1.3, 0.62), (-1.18, 0.24), (-0.6, -0.02))):
            tube(f'{name}_Vein{k}', [(-0.08 * sx, 0.08, 0.045), (-0.34 * sx, 0.3 + ey * 0.13, 0.07), (ex * 0.84 * sx, ey * 0.84, 0.058)],
                 radius=[0.03, 0.022, 0.008], material=m_wing_d, parent=geo, sides=6)
        # little trailing tail streamers on the lower wing
        for k, (tx, ty) in enumerate(((-1.06, -0.34), (-0.82, -0.5))):
            tube(f'{name}_Streamer{k}', [(-0.72 * sx, -0.32, -0.06), (-0.92 * sx, ty, -0.08), (tx * sx, ty - 0.16, -0.12)],
                 radius=[0.035, 0.026, 0.008], material=m_wing_d, parent=geo, sides=7)
        return wn

    wing('WingL', -1)
    wing('WingR', 1)

    finish('mothkin.glb', 'mothkin', required=('MothkinRoot', 'Body', 'Head', 'WingL', 'WingR', 'WingLGeo', 'WingRGeo'))


# ============================================================ THORNLING
def build_thornling():
    fresh()
    root = node('ThornlingRoot')
    body = node('Body', root)

    m_body = mat('Thorn_Body', '#6fa02e', roughness=0.52)
    m_body_d = mat('Thorn_BodyDeep', '#476f25', roughness=0.58)
    m_body_l = mat('Thorn_BodyLight', '#9ac84a', roughness=0.48)
    m_thorn = mat('Thorn_Crimson', '#c72746', roughness=0.36, emission='#a81c3a', emission_strength=0.12)
    m_thorn_d = mat('Thorn_Wood', '#395a24', roughness=0.52)
    m_leaf = mat('Thorn_Leaf', '#7fbb3c', roughness=0.46)
    m_eye = mat('Thorn_Eye', '#ffe15a', roughness=0.22, emission='#ffd23a', emission_strength=1.15)
    m_pupil = mat('Thorn_Pupil', '#1a1020', roughness=0.16)
    m_glint = mat('Thorn_Glint', '#fffbe8', roughness=0.15, emission='#fffbe8', emission_strength=0.7)
    m_mouth = mat('Thorn_Mouth', '#3a0c1c', roughness=0.5, emission='#20060f', emission_strength=0.15)
    m_petal = mat('Thorn_Petal', '#d22e4d', roughness=0.38)
    m_tooth = mat('Thorn_Tooth', '#fff1cf', roughness=0.28)
    m_gold = mat('Thorn_Gold', '#ffd166', metallic=0.65, roughness=0.28)

    # round bramble body
    lumpy('BodyBall', (0.62, 0.58, 0.6), (0, 0.8, 0.02), m_body, parent=body, seed=7, subdiv=3, rough=0.1)
    add_sphere('BellyPatch', r=0.46, loc=(0, 0.72, 0.22), scale=(1.0, 0.88, 0.78), material=m_body_l, parent=body, segs=22, rings=14)
    # wrapping vines
    for k in range(3):
        pts = []
        for i in range(21):
            t = i / 20.0
            # stay on the back and sides so the face is never crossed
            a = -PI / 2 + (k - 1) * 0.66 + (t - 0.5) * 2.5
            lat = -1.05 + t * 2.1
            rr = math.cos(lat) * 0.64
            pts.append((math.cos(a) * rr, 0.8 + math.sin(lat) * 0.6, math.sin(a) * rr + 0.02))
        tube(f'Vine{k}', pts, radius=[0.05] + [0.042] * 19 + [0.02], material=m_body_d if k % 2 else m_body_l, parent=body, sides=7)
    # curved thorns on the surface (golden angle placement)
    for i in range(15):
        a = i * 2.39996
        el = -0.95 + 1.9 * ((i * 0.61803) % 1.0)
        nx, ny, nz = math.cos(a) * math.cos(el), math.sin(el), math.sin(a) * math.cos(el)
        if nz > 0.38 and -0.45 < ny < 0.86:
            a += PI
            nx, ny, nz = -nx, ny, -nz
        L = 0.36 + (i % 3) * 0.06
        p0 = (nx * 0.56, 0.8 + ny * 0.53, 0.02 + nz * 0.55)
        p1 = (nx * (0.56 + L * 0.62), 0.8 + ny * (0.53 + L * 0.62), 0.02 + nz * (0.55 + L * 0.62))
        p2 = (p1[0] + 0.07 * (i % 2 - 0.5), p1[1] + 0.08, p1[2] + 0.06)
        tube(f'Thorn{i}', [p0, p1, p2], radius=[0.095, 0.055, 0.008], material=m_thorn if i % 3 == 0 else m_thorn_d, parent=body, sides=7)
    # crown leaves and berry buds
    for k in range(4):
        a = k * TAU / 4 + 0.5
        blade(f'CrownLeaf{k}', 0.5, 0.26, 0.05, m_leaf, parent=body, origin=(math.cos(a) * 0.14, 1.3, math.sin(a) * 0.12 + 0.02),
              heading=a, tilt=0.7, bend=0.2, tip=-0.04, subdiv=2)
    for k, (bx, bz) in enumerate(((-0.12, 0.06), (0.13, 0.0), (0.0, -0.14))):
        add_sphere(f'Bud{k}', r=0.075, loc=(bx, 1.42 + (k % 2) * 0.05, bz), material=m_thorn if k != 1 else m_gold, parent=body, segs=12, rings=8)

    # eyes
    eye_pair('Eye', body, 0.2, 0.955, 0.578, r=0.125, mat_white=m_eye, mat_pupil=m_pupil, mat_glint=m_glint,
             scale=(1.0, 1.05, 0.46), pupil_scale=(0.36, 1.4, 0.42), pupil_z=0.05, glint_r=0.026)
    for s in (-1, 1):
        # heavy thorn brows angled inward
        tube(f'Brow{s}', [(s * 0.05, 1.17, 0.61), (s * 0.16, 1.22, 0.595), (s * 0.32, 1.14, 0.47)], radius=[0.04, 0.052, 0.03], material=m_thorn, parent=body, sides=8)
        add_sphere(f'Cheek{s}', r=0.085, loc=(s * 0.3, 0.86, 0.46), scale=(1.05, 0.8, 0.55), material=m_body_l, parent=body, segs=14, rings=10)
        # little leaf hands
        hand = node(f'Hand{s}', body, loc=(s * 0.52, 0.72, 0.24))
        tube(f'HandStem{s}', [(0, 0, 0), (s * 0.08, -0.05, 0.1), (s * 0.1, -0.02, 0.2)], radius=[0.07, 0.055, 0.045], material=m_body_d, parent=hand, sides=8)
        for k in range(3):
            blade(f'HandLeaf{s}{k}', 0.26, 0.12, 0.035, m_leaf, parent=hand, origin=(s * 0.1, -0.02, 0.16),
                  heading=(k - 1) * 0.55 + (0 if s > 0 else PI * 0.0), tilt=0.55 - k * 0.3, bend=0.12, tip=-0.02, subdiv=1)

    # petal mouth
    mouth = node('Mouth', body, loc=(0, 0.6, 0.615))
    add_sphere('MouthCavity', r=0.19, loc=(0, 0, 0.02), scale=(1.35, 0.72, 0.42), material=m_mouth, parent=mouth, segs=20, rings=12)
    for k in range(6):
        a = k / 6 * TAU + PI / 2
        blade(f'MouthPetal{k}', 0.3, 0.17, 0.045, m_petal if k % 2 else m_thorn, parent=mouth, origin=(math.cos(a) * 0.11, math.sin(a) * 0.075, 0.02),
              heading=PI / 2, tilt=-a, bend=0.12, tip=0.04, subdiv=2)
        add_sphere(f'MouthPetalBase{k}', r=0.062, loc=(math.cos(a) * 0.15, math.sin(a) * 0.1, 0.03), scale=(1.0, 0.8, 0.5), material=m_thorn_d, parent=mouth, segs=12, rings=8)
    for k in range(3):
        add_cone(f'MouthTooth{k}', 0.045, 0.15, loc=(-0.1 + k * 0.1, -0.05, 0.115), rot=(PI, 0, 0), material=m_tooth, parent=mouth, segs=6)

    # stubby root feet
    for s, nm in ((-1, 'LegL'), (1, 'LegR')):
        leg = node(nm, body, loc=(s * 0.27, 0.14, 0.05))
        add_sphere(f'Foot{s}', r=0.19, loc=(0, -0.02, 0.08), scale=(1.0, 0.72, 1.55), material=m_body_d, parent=leg, segs=16, rings=10)
        add_torus(f'Ankle{s}', major=0.15, minor=0.045, loc=(0, 0.1, 0.02), rot=(PI / 2, 0, 0), material=m_thorn_d, parent=leg, major_segs=14, minor_segs=6)
        for k in range(2):
            add_sphere(f'Toe{s}{k}', r=0.065, loc=((k - 0.5) * 0.16, -0.03, 0.34), material=m_body_l, parent=leg, segs=10, rings=8)

    finish('thornling.glb', 'thornling', required=('ThornlingRoot', 'Body', 'Mouth', 'LegL', 'LegR'))


# ============================================================ POT-BOGGART
def build_potboggart():
    fresh()
    root = node('PotboggartRoot')
    body = node('Body', root)

    m_copper = mat('Boggart_Copper', '#b8653a', metallic=0.55, roughness=0.32)
    m_copper_l = mat('Boggart_CopperLight', '#d99052', metallic=0.62, roughness=0.26)
    m_copper_d = mat('Boggart_CopperDeep', '#8a4526', metallic=0.5, roughness=0.4)
    m_dark = mat('Boggart_Iron', '#4d2b27', metallic=0.4, roughness=0.44)
    m_iron = mat('Boggart_IronDark', '#2c2438', metallic=0.5, roughness=0.4)
    m_soup = mat('Boggart_Broth', '#ffb23a', roughness=0.25, emission='#ff9e2e', emission_strength=1.35)
    m_flame_o = mat('Boggart_FlameOrange', '#ff8c2e', roughness=0.3, emission='#ff7a1e', emission_strength=2.4)
    m_flame_y = mat('Boggart_FlameGold', '#ffe16a', roughness=0.3, emission='#ffd23a', emission_strength=2.8)
    m_eye = mat('Boggart_EyeWhite', '#fff2dc', roughness=0.24, emission='#ffe9c8', emission_strength=0.12)
    m_pupil = mat('Boggart_Pupil', '#201024', roughness=0.18)
    m_glint = mat('Boggart_Glint', '#fffbe8', roughness=0.15, emission='#fffbe8', emission_strength=0.7)
    m_tooth = mat('Boggart_Tooth', '#fff1cf', roughness=0.28)
    m_mouth = mat('Boggart_Mouth', '#200c18', roughness=0.5, emission='#160810', emission_strength=0.2)

    # round copper pot (rim at y = 1.42)
    prof = [(0.02, 0.34), (0.34, 0.36), (0.52, 0.46), (0.63, 0.64), (0.67, 0.84), (0.64, 1.04), (0.56, 1.2), (0.49, 1.31), (0.48, 1.37), (0.53, 1.43)]
    lathe('Pot', prof, material=m_copper, parent=body, segs=26, sharp_deg=55)
    add_torus('RimBand', major=0.52, minor=0.06, loc=(0, 1.41, 0), rot=(PI / 2, 0, 0), material=m_copper_l, parent=body, major_segs=26, minor_segs=8)
    add_torus('BellyBand', major=0.655, minor=0.05, loc=(0, 0.82, 0), rot=(PI / 2, 0, 0), material=m_copper_d, parent=body, major_segs=26, minor_segs=7)
    add_torus('FootBand', major=0.5, minor=0.045, loc=(0, 0.5, 0), rot=(PI / 2, 0, 0), material=m_copper_l, parent=body, major_segs=24, minor_segs=7)
    for k in range(10):
        a = k / 10 * TAU
        add_sphere(f'Rivet{k}', r=0.045, loc=(math.cos(a) * 0.665, 0.82, math.sin(a) * 0.665), scale=(1, 0.8, 1), material=m_copper_l, parent=body, segs=10, rings=6)
    # glowing broth surface
    add_cyl('Broth', 0.44, 0.44, 0.05, loc=(0, 1.4, 0), material=m_soup, parent=body, segs=22)
    for k in range(4):
        add_sphere(f'BrothBubble{k}', r=0.07 + (k % 2) * 0.025, loc=(math.cos(k * 1.7) * 0.2, 1.44, math.sin(k * 1.7) * 0.2), scale=(1, 0.7, 1), material=m_flame_y, parent=body, segs=12, rings=8)

    # side handles
    for s in (-1, 1):
        add_torus(f'Handle{s}', major=0.2, minor=0.055, loc=(s * 0.66, 0.98, 0.0), rot=(0, 0, s * 1.57), arc=PI, start=-PI / 2 if s < 0 else PI / 2, material=m_copper_l, parent=body, major_segs=16, minor_segs=8)
        add_sphere(f'HandleBoss{s}', r=0.09, loc=(s * 0.67, 1.16, 0), scale=(0.7, 1, 1), material=m_dark, parent=body, segs=12, rings=8)
        add_sphere(f'HandleBossLow{s}', r=0.09, loc=(s * 0.65, 0.8, 0), scale=(0.7, 1, 1), material=m_dark, parent=body, segs=12, rings=8)

    # angry face pressed into the pot belly
    eye_pair('Eye', body, 0.205, 0.97, 0.578, r=0.13, mat_white=m_eye, mat_pupil=m_pupil, mat_glint=m_glint,
             scale=(1.0, 0.88, 0.4), pupil_scale=(0.48, 0.62, 0.45), pupil_z=0.05, glint_r=0.024, look=(0.0, -0.01))
    for s in (-1, 1):
        add_torus(f'EyeSocket{s}', major=0.15, minor=0.036, loc=(s * 0.205, 0.97, 0.595), scale=(1.0, 0.92, 0.5), material=m_copper_d, parent=body, major_segs=20, minor_segs=6)
        # heavy furious brows
        tube(f'Brow{s}', [(s * 0.04, 1.12, 0.56), (s * 0.18, 1.19, 0.53), (s * 0.36, 1.15, 0.42)], radius=[0.045, 0.07, 0.045], material=m_dark, parent=body, sides=9)
        # cheek plates
        add_sphere(f'Cheek{s}', r=0.1, loc=(s * 0.32, 0.82, 0.5), scale=(1.0, 0.8, 0.3), material=m_copper_l, parent=body, segs=14, rings=8)
    # jagged mouth with teeth
    tube('MouthLip', [(-0.28, 0.66, 0.5), (-0.14, 0.6, 0.585), (0, 0.615, 0.61), (0.14, 0.6, 0.585), (0.28, 0.66, 0.5)], radius=[0.03, 0.045, 0.05, 0.045, 0.03], material=m_dark, parent=body, sides=9)
    tube('MouthGap', [(-0.22, 0.66, 0.52), (0, 0.645, 0.615), (0.22, 0.66, 0.52)], radius=[0.03, 0.07, 0.03], material=m_mouth, parent=body, sides=9)
    for k in range(4):
        tx = -0.15 + k * 0.1
        add_cone(f'ToothTop{k}', 0.042, 0.12, loc=(tx, 0.675 - abs(tx) * 0.1, 0.605), rot=(PI, 0, 0), material=m_tooth, parent=body, segs=6)
        if k % 2 == 0:
            add_cone(f'ToothLow{k}', 0.036, 0.1, loc=(tx + 0.05, 0.6 - abs(tx) * 0.08, 0.6), material=m_tooth, parent=body, segs=6)
    # small star stamp on the forehead
    star('PotStar', 5, 0.075, 0.034, 0.03, loc=(0, 0.72, 0.62), rot=(-0.2, 0, 0), material=m_copper_l, parent=body)

    # lively fire crown
    flame = node('Flame', body, loc=(0, 1.42, 0.0))
    lathe('FlameCore', [(0.001, 0.0), (0.3, 0.05), (0.34, 0.22), (0.26, 0.42), (0.14, 0.62), (0.04, 0.82), (0.001, 0.96)], material=m_flame_o, parent=flame, segs=18, sharp_deg=55)
    lathe('FlameHeart', [(0.001, 0.02), (0.19, 0.07), (0.21, 0.2), (0.13, 0.36), (0.03, 0.52), (0.001, 0.6)], loc=(0.03, 0.02, 0.1), material=m_flame_y, parent=flame, segs=16, sharp_deg=55)
    lathe('FlameSideL', [(0.001, 0.0), (0.18, 0.04), (0.2, 0.18), (0.12, 0.34), (0.03, 0.52), (0.001, 0.6)], loc=(-0.3, -0.04, 0.04), rot=(0, 0, 0.38), material=m_flame_o, parent=flame, segs=14, sharp_deg=55)
    lathe('FlameSideR', [(0.001, 0.0), (0.16, 0.04), (0.18, 0.16), (0.1, 0.3), (0.03, 0.46), (0.001, 0.54)], loc=(0.29, -0.04, -0.02), rot=(0, 0, -0.42), material=m_flame_o, parent=flame, segs=14, sharp_deg=55)
    for k in range(4):
        add_sphere(f'Ember{k}', r=0.045 + (k % 2) * 0.02, loc=(-0.24 + k * 0.17, 0.86 + (k % 2) * 0.2, 0.06 - (k % 3) * 0.08), material=m_flame_y, parent=flame, segs=10, rings=6)

    # stubby legs and iron boots
    for s in (-1, 1):
        leg = node(f'Leg{s}', body, loc=(s * 0.3, 0.36, 0.04))
        add_cyl(f'LegTube{s}', 0.1, 0.12, 0.24, loc=(0, -0.06, 0), material=m_iron, parent=leg, segs=12)
        add_sphere(f'Boot{s}', r=0.2, loc=(0, -0.2, 0.12), scale=(0.95, 0.72, 1.5), material=m_dark, parent=leg, segs=16, rings=10)
        add_sphere(f'BootCap{s}', r=0.11, loc=(0, -0.19, 0.36), scale=(1.0, 0.75, 1.1), material=m_copper_l, parent=leg, segs=14, rings=8)
        add_torus(f'BootCuff{s}', major=0.14, minor=0.035, loc=(0, -0.08, 0.03), rot=(PI / 2, 0, 0), material=m_copper_l, parent=leg, major_segs=14, minor_segs=6)

    finish('potboggart.glb', 'potboggart', required=('PotboggartRoot', 'Body', 'Flame'))
