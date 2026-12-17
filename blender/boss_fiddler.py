"""Realm Tournament boss: The Fiddler, a Cheerful Skeleton (Blender 5.3 headless)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

TAU = math.tau


def build_fiddler():
    fresh()
    root = node('FiddlerRoot')
    body = node('Body', root)
    notes = node('Notes', root)

    m_bone = mat('Fiddle_Bone', '#efe4c8', roughness=0.46)
    m_bone_d = mat('Fiddle_BoneShade', '#c9bca0', roughness=0.52)
    m_bone_l = mat('Fiddle_BoneLight', '#fff5dd', roughness=0.4)
    m_dark = mat('Fiddle_Dark', '#171026', roughness=0.5)
    m_coat = mat('Fiddle_Coat', '#272a78', roughness=0.44)
    m_coat_d = mat('Fiddle_CoatDeep', '#1b1d58', roughness=0.5)
    m_coat_l = mat('Fiddle_CoatLight', '#3c40a8', roughness=0.42)
    m_red = mat('Fiddle_Crimson', '#9b1d3d', roughness=0.46)
    m_red_l = mat('Fiddle_CrimsonLight', '#c22c50', roughness=0.42)
    m_gold = mat('Fiddle_Gold', '#ffd166', metallic=0.78, roughness=0.24)
    m_gold_l = mat('Fiddle_GoldLight', '#ffe59a', metallic=0.7, roughness=0.22)
    m_wood = mat('Fiddle_Maple', '#b8652f', roughness=0.32)
    m_wood_d = mat('Fiddle_MapleDark', '#5c2f1e', roughness=0.42)
    m_glow = mat('Fiddle_Lime', '#b8ff38', roughness=0.22, emission='#b8ff38', emission_strength=1.8)
    m_glint = mat('Fiddle_Glint', '#fffbe8', roughness=0.15, emission='#fffbe8', emission_strength=0.7)
    m_string = mat('Fiddle_String', '#fff2cc', roughness=0.3, emission='#ffe9b0', emission_strength=0.5)
    m_hat = mat('Fiddle_Hat', '#191a4a', roughness=0.46)
    m_shoe = mat('Fiddle_Shoe', '#2a1a36', roughness=0.4)

    # ---------- hovering legs with pointed boots and bone shins
    for s, nm in ((-1, 'LegL'), (1, 'LegR')):
        leg = node(nm, body, loc=(s * 0.18, 0.95, 0.0))
        tube(f'{nm}_Thigh', [(0, 0, 0), (0, -0.2, 0.0), (0, -0.38, 0.01)], radius=[0.062, 0.054, 0.06], material=m_bone, parent=leg, sides=9)
        add_sphere(f'{nm}_Knee', r=0.085, loc=(0, -0.4, 0.02), material=m_bone_l, parent=leg, segs=14, rings=10)
        tube(f'{nm}_Shin', [(0, -0.4, 0.01), (s * 0.01, -0.58, 0.02), (0, -0.72, 0.04)], radius=[0.052, 0.046, 0.05], material=m_bone, parent=leg, sides=9)
        add_sphere(f'{nm}_Boot', r=0.16, loc=(0, -0.82, 0.1), scale=(0.95, 0.74, 1.45), material=m_shoe, parent=leg, segs=18, rings=12)
        tube(f'{nm}_BootCurl', [(0, -0.82, 0.3), (0, -0.78, 0.44), (0, -0.62, 0.52), (0, -0.5, 0.46), (0, -0.48, 0.38)], radius=[0.078, 0.064, 0.046, 0.03, 0.012], material=m_shoe, parent=leg, sides=9)
        add_torus(f'{nm}_BootCuff', major=0.135, minor=0.038, loc=(0, -0.7, 0.04), rot=(PI / 2, 0, 0), material=m_red, parent=leg, major_segs=16, minor_segs=6)
        add_sphere(f'{nm}_BootBuckle', r=0.05, loc=(0, -0.74, 0.21), scale=(1, 1, 0.4), material=m_gold, parent=leg, segs=12, rings=8)
        add_torus(f'{nm}_Sock', major=0.088, minor=0.028, loc=(0, -0.52, 0.02), rot=(PI / 2, 0, 0), material=m_bone_l, parent=leg, major_segs=14, minor_segs=6)

    # ---------- ragged tailcoat tails with bone tips
    for k in range(1, 7):
        a = k + 6
    tail_specs = [(-0.42, 0.78, -0.2, m_coat_d), (-0.24, 0.86, -0.27, m_coat), (0.0, 0.92, -0.3, m_coat_d), (0.24, 0.86, -0.27, m_coat), (0.42, 0.78, -0.2, m_coat_d)]
    for k, (tx, ty, tz, mt) in enumerate(tail_specs):
        blade(f'CoatTail{k}', 0.62 + (k % 2) * 0.08, 0.34, 0.085, mt if k % 2 else m_red, parent=body, origin=(tx * 0.3, 1.06, -0.1), heading=tx * 0.9, tilt=2.62 - abs(tx) * 0.2, bend=-0.16, tip=0.06, subdiv=2)
        add_sphere(f'TailBone{k}', r=0.07, loc=(tx, ty - 0.42, tz - 0.12), scale=(0.8, 1.45, 0.8), material=m_bone, parent=body, segs=12, rings=8)
        add_sphere(f'TailBoneTip{k}', r=0.045, loc=(tx, ty - 0.53, tz - 0.14), material=m_bone_l, parent=body, segs=10, rings=6)

    # ---------- spine, pelvis, ribcage with a star
    add_sphere('Pelvis', r=0.2, loc=(0, 1.0, -0.02), scale=(1.25, 0.62, 0.85), material=m_bone_d, parent=body, segs=18, rings=12)
    add_cyl('SpineRod', 0.075, 0.085, 0.72, loc=(0, 1.38, -0.08), material=m_bone_d, parent=body, segs=12)
    for k in range(8):
        add_sphere(f'Vertebra{k}', r=0.075, loc=(0, 1.06 + k * 0.09, -0.13), scale=(1.0, 0.62, 0.9), material=m_bone, parent=body, segs=12, rings=8)
    for k in range(5):
        ry = 1.64 - k * 0.105
        w = 0.34 - k * 0.02
        for s in (-1, 1):
            pts = [(s * 0.03, ry, -0.09), (s * w * 0.6, ry - 0.01, -0.16), (s * w, ry - 0.06, -0.02), (s * w * 0.86, ry - 0.11, 0.16), (s * w * 0.36, ry - 0.13, 0.24), (s * 0.06, ry - 0.13, 0.25)]
            tube(f'Rib{k}{s}', pts, radius=[0.04, 0.042, 0.042, 0.04, 0.034, 0.03], material=m_bone if k % 2 else m_bone_l, parent=body, sides=7)
    tube('Sternum', [(0, 1.72, 0.245), (0, 1.5, 0.275), (0, 1.22, 0.255)], radius=[0.055, 0.06, 0.045], material=m_bone_l, parent=body, sides=9)
    star('SternumStar', 5, 0.08, 0.034, 0.035, loc=(0, 1.52, 0.34), material=m_gold, parent=body)

    # ---------- tailcoat back shell, lapels, shoulder epaulettes
    arc_shell('CoatBack', [(0.5, 0.98), (0.52, 1.14), (0.48, 1.38), (0.44, 1.58), (0.37, 1.72), (0.25, 1.8)], m_coat, parent=body, arc=math.radians(238), center=-PI / 2, segs=24)
    add_torus('CoatHem', major=0.51, minor=0.032, loc=(0, 1.0, 0), rot=(PI / 2, 0, 0), arc=math.radians(238), start=-PI / 2 - math.radians(119), material=m_gold, parent=body, major_segs=24, minor_segs=6)
    for s in (-1, 1):
        blade(f'Lapel{s}', 0.74, 0.21, 0.07, m_red, parent=body, origin=(s * 0.3, 1.72, 0.12), heading=0.0, tilt=0.08, bend=-0.05, subdiv=2, roll=s * 0.5)
        add_sphere(f'LapelButton{s}0', r=0.05, loc=(s * 0.28, 1.36, 0.32), material=m_gold, parent=body, segs=12, rings=8)
        add_sphere(f'LapelButton{s}1', r=0.05, loc=(s * 0.25, 1.16, 0.35), material=m_gold, parent=body, segs=12, rings=8)
        # epaulettes with gold tassels
        add_sphere(f'Epaulette{s}', r=0.22, loc=(s * 0.46, 1.76, 0.0), scale=(1.12, 0.46, 0.88), material=m_coat_d, parent=body, segs=18, rings=12)
        add_torus(f'EpauletteRim{s}', major=0.21, minor=0.03, loc=(s * 0.46, 1.79, 0.0), rot=(PI / 2, 0, 0), scale=(1.06, 0.84, 1.0), material=m_gold, parent=body, major_segs=20, minor_segs=6)
        add_sphere(f'EpauletteStar{s}', r=0.07, loc=(s * 0.46, 1.86, 0.02), material=m_gold_l, parent=body, segs=12, rings=8)
        for k in range(3):
            tx = s * (0.56 + k * 0.04)
            tube(f'Tassel{s}{k}', [(s * 0.54, 1.72, (k - 1) * 0.075), (tx, 1.58, (k - 1) * 0.095), (tx + s * 0.02, 1.46 + k * 0.02, (k - 1) * 0.095)], radius=[0.022, 0.026, 0.036], material=m_gold, parent=body, sides=7)
    # high crimson collar and bow tie
    for s in (-1, 1):
        blade(f'Collar{s}', 0.4, 0.26, 0.075, m_red, parent=body, origin=(s * 0.16, 1.78, -0.08), heading=s * 0.5, tilt=-0.9, bend=0.1, subdiv=2)
        add_sphere(f'BowTie{s}', r=0.105, loc=(s * 0.1, 1.79, 0.25), scale=(1.25, 0.74, 0.42), material=m_red_l, parent=body, segs=14, rings=10)
    add_sphere('BowTieKnot', r=0.055, loc=(0, 1.79, 0.27), material=m_gold, parent=body, segs=14, rings=8)
    # waistcoat buttons down the coat front
    add_torus('CoatWaist', major=0.485, minor=0.035, loc=(0, 1.12, 0), rot=(PI / 2, 0, 0), material=m_coat_l, parent=body, major_segs=22, minor_segs=6)

    # ---------- left arm (fingering the violin; rest pose set by the wrapper)
    armL = node('ArmL', body, loc=(-0.42, 1.64, 0.04))
    add_sphere('ShoulderL', r=0.095, loc=(0, 0, 0), material=m_bone_l, parent=armL, segs=14, rings=10)
    tube('UpperArmL', [(0, -0.04, 0), (0, -0.22, 0.01), (0, -0.42, 0.02)], radius=[0.062, 0.055, 0.062], material=m_bone, parent=armL, sides=9)
    add_sphere('ElbowL', r=0.085, loc=(0, -0.44, 0.02), material=m_bone_l, parent=armL, segs=14, rings=10)
    tube('ForeArmL', [(0, -0.44, 0.02), (0, -0.62, 0.06), (0, -0.82, 0.12)], radius=[0.055, 0.05, 0.052], material=m_bone, parent=armL, sides=9)
    add_torus('CuffL', major=0.07, minor=0.028, loc=(0, -0.68, 0.08), rot=(PI / 2 - 0.25, 0, 0), material=m_red_l, parent=armL, major_segs=14, minor_segs=6)
    add_sphere('WristL', r=0.068, loc=(0, -0.86, 0.14), material=m_bone_l, parent=armL, segs=12, rings=8)
    add_sphere('HandL', r=0.098, loc=(0, -0.94, 0.2), scale=(1.0, 0.82, 1.05), material=m_bone, parent=armL, segs=14, rings=10)
    for k in range(3):
        fx = (k - 1) * 0.058
        tube(f'FingerL{k}', [(fx, -0.99, 0.24), (fx * 1.1, -0.94, 0.34), (fx * 1.0, -0.84, 0.38)], radius=[0.03, 0.026, 0.02], material=m_bone, parent=armL, sides=7)

    # ---------- right arm, bow arm and bow (rest pose set by the wrapper)
    armR = node('ArmR', body, loc=(0.42, 1.64, 0.04))
    add_sphere('ShoulderR', r=0.095, loc=(0, 0, 0), material=m_bone_l, parent=armR, segs=14, rings=10)
    tube('UpperArmR', [(0, -0.04, 0), (0, -0.22, 0.01), (0, -0.42, 0.02)], radius=[0.062, 0.055, 0.062], material=m_bone, parent=armR, sides=9)
    add_sphere('ElbowR', r=0.085, loc=(0, -0.44, 0.02), material=m_bone_l, parent=armR, segs=14, rings=10)
    bowArm = node('BowArm', armR, loc=(0, -0.64, 0.08))
    tube('ForeArmR', [(0, 0.18, -0.05), (0, 0.0, 0.0), (0, -0.2, 0.05), (0, -0.36, 0.1)], radius=[0.058, 0.055, 0.05, 0.052], material=m_bone, parent=bowArm, sides=9)
    add_torus('CuffR', major=0.068, minor=0.028, loc=(0, -0.2, 0.055), rot=(PI / 2 - 0.3, 0, 0), material=m_red_l, parent=bowArm, major_segs=14, minor_segs=6)
    add_sphere('WristR', r=0.07, loc=(0, -0.4, 0.12), material=m_bone_l, parent=bowArm, segs=12, rings=8)
    add_sphere('HandR', r=0.098, loc=(0, -0.46, 0.16), scale=(1.0, 0.85, 1.05), material=m_bone, parent=bowArm, segs=14, rings=10)
    for k in range(3):
        fx = (k - 1) * 0.06
        tube(f'FingerR{k}', [(fx, -0.52, 0.18), (fx * 0.9, -0.54, 0.26), (fx * 0.8, -0.48, 0.3)], radius=[0.03, 0.025, 0.018], material=m_bone, parent=bowArm, sides=7)
    bow = node('Bow', bowArm, loc=(0, -0.5, 0.12), rot=(0, 0, 1.18))
    tube('BowStick', [(0, -0.7, 0), (-0.035, -0.44, 0), (-0.05, 0.0, 0), (-0.035, 0.44, 0), (0.01, 0.8, 0), (0.08, 0.96, 0)], radius=[0.024, 0.028, 0.03, 0.028, 0.024, 0.016], material=m_wood_d, parent=bow, sides=8)
    tube('BowHair', [(0.06, -0.66, 0.0), (0.06, 0.0, 0.0), (0.09, 0.9, 0.0)], radius=[0.016, 0.016, 0.016], material=m_string, parent=bow, sides=6, scale=(1.0, 1.0, 0.45))
    add_sphere('BowFrog', r=0.05, loc=[0.01, -0.67, 0.0][0:3], scale=(0.9, 1.35, 0.72), material=m_gold, parent=bow, segs=12, rings=8)
    add_sphere('BowTip', r=0.036, loc=(0.09, 0.93, 0.0), material=m_gold, parent=bow, segs=10, rings=6)
    add_sphere('BowGrip', r=0.045, loc=(-0.05, 0.06, 0.0), scale=(1.3, 0.6, 0.8), material=m_red, parent=bow, segs=12, rings=8)

    # ---------- violin tucked under the chin on the left
    violin = node('Violin', body, loc=(-0.34, 1.78, 0.4), rot=(0.15, 0.3, -0.48))
    add_sphere('ViolinLowerBout', r=0.27, loc=(0, -0.32, 0), scale=(0.94, 1.14, 0.2), material=m_wood, parent=violin, segs=24, rings=14)
    add_sphere('ViolinUpperBout', r=0.2, loc=(0, 0.08, 0), scale=(0.96, 1.06, 0.2), material=m_wood, parent=violin, segs=22, rings=12)
    add_box('ViolinWaist', (0.3, 0.28, 0.1), loc=(0, -0.12, 0), material=m_wood, parent=violin, bevel_w=0.035)
    add_torus('ViolinPurflingLow', major=0.225, minor=0.014, loc=(0, -0.32, 0.04), scale=(0.86, 1.05, 1.0), material=m_wood_d, parent=violin, major_segs=24, minor_segs=5)
    add_torus('ViolinPurflingUp', major=0.165, minor=0.013, loc=(0, 0.08, 0.04), scale=(0.88, 0.98, 1.0), material=m_wood_d, parent=violin, major_segs=22, minor_segs=5)
    for s in (-1, 1):
        tube(f'ViolinF{s}', [(s * 0.11, -0.43, 0.055), (s * 0.14, -0.31, 0.058), (s * 0.1, -0.2, 0.058), (s * 0.14, -0.11, 0.055), (s * 0.09, -0.02, 0.055)], radius=[0.012, 0.022, 0.018, 0.02, 0.01], material=m_dark, parent=violin, sides=6, scale=(1, 1, 0.4))
    add_box('ViolinTailpiece', (0.085, 0.24, 0.04), loc=(0, -0.4, 0.07), material=m_dark, parent=violin, bevel_w=0.014)
    add_box('ViolinBridge', (0.17, 0.05, 0.04), loc=(0, -0.075, 0.082), material=m_bone, parent=violin, bevel_w=0.012)
    add_box('ViolinFingerboard', (0.078, 0.84, 0.05), loc=(0, 0.56, 0.066), material=m_wood_d, parent=violin, bevel_w=0.012)
    add_box('ViolinPegbox', (0.074, 0.2, 0.065), loc=(0, 1.02, 0.035), material=m_wood, parent=violin, bevel_w=0.02)
    tube('ViolinScroll', [(0, 1.1, 0.035), (0, 1.18, 0.035), (0.045, 1.23, 0.035), (0.09, 1.2, 0.035), (0.08, 1.14, 0.035)], radius=[0.048, 0.045, 0.036, 0.026, 0.014], material=m_wood, parent=violin, sides=8)
    for k in range(2):
        for s in (-1, 1):
            add_cyl(f'ViolinPeg{k}{s}', 0.024, 0.028, 0.15, loc=(s * 0.095, 0.97 + k * 0.08, 0.035), rot=(0, 0, PI / 2), material=m_hat, parent=violin, segs=8)
            add_sphere(f'ViolinPegHead{k}{s}', r=0.038, loc=(s * 0.17, 0.97 + k * 0.08, 0.035), material=m_gold, parent=violin, segs=10, rings=6)
    for k, sx in enumerate((-0.038, -0.013, 0.013, 0.038)):
        tube(f'ViolinString{k}', [(sx, -0.42, 0.095), (sx, 0.4, 0.098), (sx * 0.6, 0.95, 0.086)], radius=0.008, material=m_string, parent=violin, sides=5)
    add_sphere('ViolinChinrest', r=0.095, loc=(-0.17, -0.44, 0.055), scale=(1.1, 0.7, 0.45), material=m_hat, parent=violin, segs=14, rings=8)
    star('ViolinStar', 5, 0.06, 0.026, 0.03, loc=(0, 0.02, 0.085), material=m_gold_l, parent=violin)

    # ---------- skull head
    head = node('Head', body, loc=(0, 2.12, 0.04))
    add_sphere('Cranium', r=0.32, loc=(0, 0.05, 0.0), scale=(1.0, 1.06, 0.96), material=m_bone, parent=head, segs=28, rings=18)
    add_sphere('JawUpper', r=0.2, loc=(0, -0.18, 0.14), scale=(0.96, 0.6, 0.95), material=m_bone, parent=head, segs=22, rings=12)
    add_sphere('JawLower', r=0.19, loc=(0, -0.35, 0.15), scale=(0.92, 0.42, 0.95), material=m_bone, parent=head, segs=22, rings=12)
    for s in (-1, 1):
        add_sphere(f'CheekBone{s}', r=0.105, loc=(s * 0.21, -0.07, 0.18), scale=(0.9, 0.82, 0.9), material=m_bone_l, parent=head, segs=16, rings=10)
        add_sphere(f'Socket{s}', r=0.125, loc=(s * 0.14, 0.09, 0.245), scale=(1.0, 1.08, 0.46), material=m_dark, parent=head, segs=20, rings=12)
        add_sphere(f'EyeGlow{s}', r=0.055, loc=(s * 0.14, 0.085, 0.298), scale=(1.0, 1.12, 0.5), material=m_glow, parent=head, segs=16, rings=10)
        add_sphere(f'EyeGlint{s}', r=0.022, loc=(s * 0.14 + 0.025, 0.108, 0.328), scale=(0.9, 0.9, 0.5), material=m_glint, parent=head, segs=8, rings=6)
        tube(f'BrowBone{s}', [(s * 0.04, 0.215, 0.27), (s * 0.16, 0.255, 0.29), (s * 0.31, 0.2, 0.18)], radius=[0.032, 0.046, 0.03], material=m_bone_l, parent=head, sides=8)
        # cheekbone crack lines
        tube(f'Crack{s}', [(s * 0.28, -0.02, 0.2), (s * 0.31, -0.09, 0.18), (s * 0.27, -0.14, 0.17)], radius=[0.014, 0.018, 0.008], material=m_bone_d, parent=head, sides=6)
    add_sphere('NoseHole', r=0.068, loc=(0, -0.07, 0.305), scale=(0.72, 1.18, 0.45), material=m_dark, parent=head, segs=16, rings=10)
    tube('GrinGap', [(-0.21, -0.255, 0.245), (-0.1, -0.235, 0.315), (0, -0.23, 0.335), (0.1, -0.235, 0.315), (0.21, -0.255, 0.245)], radius=[0.032, 0.058, 0.062, 0.058, 0.032], material=m_dark, parent=head, sides=10)
    for k in range(7):
        tx = -0.185 + k * 0.062
        tz = 0.325 - abs(tx) * 0.28
        add_box(f'ToothU{k}', (0.05, 0.1, 0.042), loc=(tx, -0.208 + abs(tx) * 0.08, tz), rot=(0.06, 0, tx * 0.7), material=m_gold if k == 5 else m_bone_l, parent=head, bevel_w=0.015, bevel_seg=2)
        if k % 2 == 0:
            add_box(f'ToothL{k}', (0.046, 0.075, 0.04), loc=(tx, -0.3 + abs(tx) * 0.08, tz - 0.01), rot=(0.06, 0, tx * 0.7), material=m_bone_l, parent=head, bevel_w=0.013, bevel_seg=2)
    # rosy painted spot on one cheekbone
    add_sphere('CheekPaint', r=0.055, loc=(-0.24, -0.08, 0.225), scale=(1.1, 0.8, 0.25), material=m_red_l, parent=head, segs=12, rings=8)

    # tiny tilted concert hat with crimson band, gold buckle and red plume
    cap = node('HatPivot', head, loc=(0.06, 0.37, -0.02), rot=(0.04, 0.02, -0.16))
    add_cyl('HatBrim', 0.3, 0.325, 0.055, loc=(0, 0.02, 0), material=m_coat_d, parent=cap, segs=24)
    lathe('HatCrown', [(0.2, 0.04), (0.205, 0.1), (0.19, 0.26), (0.2, 0.34), (0.16, 0.36), (0.001, 0.37)], material=m_hat, parent=cap, segs=24, sharp_deg=50)
    add_torus('HatBand', major=0.205, minor=0.034, loc=(0, 0.11, 0), rot=(PI / 2, 0, 0), material=m_red_l, parent=cap, major_segs=24, minor_segs=7)
    add_box('HatBuckle', (0.115, 0.125, 0.04), loc=(0, 0.11, 0.205), material=m_gold, parent=cap, bevel_w=0.016)
    add_box('HatBuckleHole', (0.055, 0.065, 0.045), loc=(0, 0.11, 0.207), material=m_hat, parent=cap, bevel_w=0.01)
    tube('HatPlume', [(0.17, 0.13, -0.02), (0.34, 0.3, -0.08), (0.44, 0.52, -0.16), (0.42, 0.7, -0.24)], radius=[0.05, 0.072, 0.056, 0.012], material=m_red_l, parent=cap, sides=9, scale=(1, 1, 0.55))
    tube('HatPlumeRib', [(0.17, 0.13, -0.02), (0.34, 0.3, -0.08), (0.44, 0.52, -0.16), (0.42, 0.7, -0.24)], radius=[0.022, 0.028, 0.022, 0.008], material=m_gold_l, parent=cap, sides=6)

    finish('fiddler.glb', 'fiddler',
           required=('FiddlerRoot', 'Body', 'Head', 'ArmL', 'ArmR', 'BowArm', 'Bow', 'Violin', 'Notes', 'LegL', 'LegR'),
           keep_parents=('ArmR', 'BowArm', 'Bow', 'Violin', 'Head', 'ArmL'),
           double_mats=('Fiddle_Crimson', 'Fiddle_CrimsonLight', 'Fiddle_Coat', 'Fiddle_CoatDeep'))
