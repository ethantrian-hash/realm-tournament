"""Realm Tournament foes, set B: Spoon Imp, Rattling Cellist, Marrow Mutt (Blender 5.3 headless)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

TAU = math.tau


# ============================================================ SPOON IMP
def build_spoonimp():
    fresh()
    root = node('SpoonimpRoot')
    body = node('Body', root)

    m_skin = mat('Imp_Skin', '#cf5540', roughness=0.44)
    m_skin_l = mat('Imp_SkinLight', '#e37a62', roughness=0.42)
    m_skin_d = mat('Imp_SkinDeep', '#9e3a30', roughness=0.5)
    m_cream = mat('Imp_Coat', '#f0e7d0', roughness=0.56)
    m_cream_d = mat('Imp_CoatShade', '#d2c5a8', roughness=0.6)
    m_sash = mat('Imp_Sash', '#9b2f48', roughness=0.5)
    m_pants = mat('Imp_Pants', '#40243a', roughness=0.55)
    m_boot = mat('Imp_Boot', '#2a1830', roughness=0.44)
    m_horn = mat('Imp_Horn', '#ecd9b6', roughness=0.4)
    m_wood = mat('Imp_SpoonWood', '#8a572e', roughness=0.5)
    m_wood_l = mat('Imp_SpoonBowl', '#b0793f', roughness=0.36)
    m_eye = mat('Imp_EyeWhite', '#fff0d0', roughness=0.24, emission='#ffe6b8', emission_strength=0.1)
    m_iris = mat('Imp_Iris', '#ffb21e', roughness=0.22, emission='#ff9e1e', emission_strength=0.5)
    m_pupil = mat('Imp_Pupil', '#1a1028', roughness=0.16)
    m_glint = mat('Imp_Glint', '#fffbe8', roughness=0.15, emission='#fffbe8', emission_strength=0.7)
    m_mouth = mat('Imp_Mouth', '#2c0d1b', roughness=0.5)
    m_tooth = mat('Imp_Tooth', '#fff3d8', roughness=0.26)
    m_gold = mat('Imp_Gold', '#ffd166', metallic=0.72, roughness=0.26)

    # ---------- legs & pointed boots
    for s in (-1, 1):
        leg = node(f'Leg{s}', body, loc=(s * 0.2, 0.62, 0.0))
        add_cyl(f'LegTube{s}', 0.12, 0.13, 0.34, loc=(0, -0.16, 0), material=m_pants, parent=leg, segs=12)
        add_sphere(f'Boot{s}', r=0.16, loc=(0, -0.42, 0.09), scale=(0.95, 0.72, 1.45), material=m_boot, parent=leg, segs=16, rings=10)
        tube(f'BootCurl{s}', [(0, -0.42, 0.28), (0, -0.38, 0.42), (0, -0.24, 0.5), (0, -0.13, 0.44), (0, -0.1, 0.36)], radius=[0.075, 0.062, 0.045, 0.03, 0.012], material=m_boot, parent=leg, sides=9)
        add_torus(f'BootCuff{s}', major=0.135, minor=0.035, loc=(0, -0.3, 0.01), rot=(PI / 2, 0, 0), material=m_sash, parent=leg, major_segs=14, minor_segs=6)
        add_sphere(f'BootBuckle{s}', r=0.045, loc=(0, -0.33, 0.16), scale=(1, 1, 0.4), material=m_gold, parent=leg, segs=10, rings=6)

    # ---------- chef coat
    prof = [(0.34, 0.52), (0.43, 0.6), (0.45, 0.74), (0.42, 0.9), (0.37, 1.06), (0.3, 1.18), (0.22, 1.26), (0.18, 1.3)]
    lathe('Coat', prof, material=m_cream, parent=body, segs=24, sharp_deg=55)
    cloth('CoatSkirt', [(0.44, 0.42, 1.0, 0.95, 0.03, 8, 0.4, 0.01), (0.52, 0.4, 1.0, 0.95, 0.045, 8, 0.4, 0.012), (0.62, 0.42, 1.0, 0.95, 0.028, 8, 0.4, 0.008)], m_cream_d, parent=body, segs=22)
    add_torus('CoatHem', major=0.455, minor=0.03, loc=(0, 0.535, 0), rot=(PI / 2, 0, 0), material=m_sash, parent=body, major_segs=24, minor_segs=6)
    # double-breasted buttons
    for r in range(3):
        for s in (-1, 1):
            by = 0.68 + r * 0.17
            bz = 0.405 - abs(by - 0.86) * 0.16 - r * 0.018
            add_sphere(f'CoatButton{s}{r}', r=0.042, loc=(s * 0.11, by, bz), scale=(1, 1, 0.55), material=m_gold if r == 0 else m_sash, parent=body, segs=12, rings=8)
    # crimson neckerchief and knotted sash
    add_torus('Necker', major=0.21, minor=0.06, loc=(0, 1.28, 0.0), rot=(PI / 2, 0, 0), material=m_sash, parent=body, major_segs=22, minor_segs=8)
    add_sphere('NeckerKnot', r=0.085, loc=(0.08, 1.24, 0.2), material=m_sash, parent=body, segs=14, rings=10)
    for k, (dx, dz) in enumerate(((0.16, 0.23), (0.04, 0.26))):
        blade(f'NeckerTail{k}', 0.28, 0.15, 0.055, m_sash, parent=body, origin=(0.08, 1.22, 0.2), heading=0, tilt=0.35 + k * 0.25, bend=0.05, subdiv=1, roll=0.9)
    add_torus('WaistSash', major=0.41, minor=0.05, loc=(0, 0.6, 0), rot=(PI / 2, 0, 0), material=m_sash, parent=body, major_segs=24, minor_segs=7)
    # pocket with a little whisk
    add_box('Pocket', (0.2, 0.16, 0.05), loc=(-0.2, 0.72, 0.375), rot=(0.05, -0.35, 0.1), material=m_cream_d, parent=body, bevel_w=0.02)
    tube('PocketWhisk', [(-0.24, 0.76, 0.4), (-0.28, 0.9, 0.42), (-0.28, 0.98, 0.42)], radius=[0.022, 0.018, 0.03], material=m_wood, parent=body, sides=7)
    # imp tail with a spade tip
    tube('ImpTailTube', [(0, 0.58, -0.34), (0.12, 0.52, -0.55), (0.3, 0.64, -0.68), (0.4, 0.86, -0.66), (0.36, 1.02, -0.58)], radius=[0.07, 0.06, 0.05, 0.04, 0.03], material=m_skin, parent=body, sides=9)
    star('TailTip', 4, 0.14, 0.06, 0.05, loc=(0.35, 1.1, -0.56), rot=(0.2, 0.4, 0.3), material=m_skin_d, parent=body)

    # ---------- left arm (hand on hip)
    armL = node('ArmL', body, loc=(-0.42, 1.12, 0.04))
    tube('ArmLUpper', [(0, 0, 0), (-0.12, -0.18, 0.02), (-0.14, -0.34, 0.08)], radius=[0.14, 0.125, 0.11], material=m_cream, parent=armL, sides=12)
    add_torus('ArmLCuff', major=0.115, minor=0.035, loc=(-0.14, -0.35, 0.085), rot=(PI / 2, 0, 0), material=m_sash, parent=armL, major_segs=14, minor_segs=6)
    tube('ArmLFore', [(-0.14, -0.35, 0.08), (-0.06, -0.36, 0.2), (0.06, -0.28, 0.27)], radius=[0.085, 0.075, 0.065], material=m_skin, parent=armL, sides=10)
    add_sphere('ArmLHand', r=0.1, loc=(0.09, -0.25, 0.28), scale=(1.0, 0.8, 1.05), material=m_skin, parent=armL, segs=14, rings=10)

    # ---------- right arm holding the giant spoon
    spoonArm = node('SpoonArm', body, loc=(0.42, 1.1, 0.05))
    tube('ArmRUpper', [(0, 0, 0), (0.1, -0.1, 0.12), (0.12, -0.14, 0.26)], radius=[0.14, 0.125, 0.11], material=m_cream, parent=spoonArm, sides=12)
    add_torus('ArmRCuff', major=0.115, minor=0.035, loc=(0.12, -0.14, 0.28), rot=(1.1, 0, 0), material=m_sash, parent=spoonArm, major_segs=14, minor_segs=6)
    add_sphere('ArmRHand', r=0.105, loc=(0.12, -0.12, 0.37), scale=(1.0, 0.9, 1.05), material=m_skin, parent=spoonArm, segs=14, rings=10)
    # giant wooden spoon rising from the fist
    tube('SpoonHandle', [(0.12, -0.42, 0.39), (0.12, 0.1, 0.39), (0.12, 0.62, 0.39), (0.12, 0.98, 0.39)], radius=[0.055, 0.05, 0.048, 0.07], material=m_wood, parent=spoonArm, sides=10)
    add_sphere('SpoonKnob', r=0.07, loc=(0.12, -0.44, 0.39), material=m_wood, parent=spoonArm, segs=14, rings=10)
    add_sphere('SpoonBowl', r=0.27, loc=(0.12, 1.2, 0.4), scale=(1.0, 1.25, 0.42), material=m_wood_l, parent=spoonArm, segs=22, rings=14)
    add_sphere('SpoonHollow', r=0.22, loc=(0.12, 1.21, 0.47), scale=(0.86, 1.1, 0.2), material=m_wood, parent=spoonArm, segs=18, rings=12)
    add_torus('SpoonRim', major=0.255, minor=0.026, loc=(0.12, 1.2, 0.485), rot=(0.18, 0, 0), scale=(1.0, 1.22, 1.0), material=m_wood_l, parent=spoonArm, major_segs=24, minor_segs=6)
    add_sphere('SpoonGlint', r=0.05, loc=(0.03, 1.36, 0.52), scale=(0.6, 1.7, 0.4), material=m_glint, parent=spoonArm, segs=10, rings=6)

    # ---------- head
    head = node('Head', body, loc=(0, 1.48, 0.04))
    add_sphere('Skull', r=0.34, loc=(0, 0, 0), scale=(1.04, 0.96, 0.96), material=m_skin, parent=head, segs=28, rings=18)
    add_sphere('Jaw', r=0.22, loc=(0, -0.2, 0.1), scale=(1.15, 0.68, 0.9), material=m_skin, parent=head, segs=20, rings=12)
    # pointed ears
    for s in (-1, 1):
        tube(f'Ear{s}', [(s * 0.26, 0.02, 0.0), (s * 0.46, 0.08, -0.03), (s * 0.64, 0.2, -0.06), (s * 0.76, 0.3, -0.08)], radius=[0.14, 0.12, 0.075, 0.014], material=m_skin, parent=head, sides=12, scale=(1, 1, 0.45))
        tube(f'EarInner{s}', [(s * 0.3, 0.03, 0.03), (s * 0.48, 0.09, 0.01), (s * 0.62, 0.19, -0.02)], radius=[0.08, 0.07, 0.025], material=m_skin_d, parent=head, sides=9, scale=(1, 1, 0.35))
        add_torus(f'Earring{s}', major=0.06, minor=0.02, loc=(s * 0.52, -0.02, 0.0), rot=(0, 0.2, s * 0.2), material=m_gold, parent=head, major_segs=14, minor_segs=6)
        # little curved horns
        tube(f'Horn{s}', [(s * 0.14, 0.28, 0.04), (s * 0.2, 0.42, 0.05), (s * 0.3, 0.5, 0.02), (s * 0.36, 0.62, -0.02)], radius=[0.075, 0.06, 0.042, 0.01], material=m_horn, parent=head, sides=10)
        add_torus(f'HornRing{s}', major=0.07, minor=0.02, loc=(s * 0.2, 0.41, 0.05), rot=(0.2, 0, s * 0.35), material=m_gold, parent=head, major_segs=12, minor_segs=5)
    # eyes, brows, nose, freckles, grin
    eye_pair('Eye', head, 0.145, 0.06, 0.275, r=0.115, mat_white=m_eye, mat_iris=m_iris, mat_pupil=m_pupil, mat_glint=m_glint,
             scale=(0.95, 1.1, 0.46), iris_scale=(0.58, 0.62, 0.4), pupil_scale=(0.36, 0.95, 0.4), iris_z=0.03, pupil_z=0.05, glint_r=0.024, look=(0.0, 0.0))
    for s in (-1, 1):
        tube(f'Brow{s}', [(s * 0.04, 0.24, 0.31), (s * 0.15, 0.22, 0.31), (s * 0.28, 0.3, 0.22)], radius=[0.026, 0.034, 0.022], material=m_skin_d, parent=head, sides=8)
        add_sphere(f'Cheek{s}', r=0.105, loc=(s * 0.25, -0.08, 0.23), scale=(1.0, 0.75, 0.5), material=m_skin_l, parent=head, segs=14, rings=10)
        for k in range(3):
            add_sphere(f'Freckle{s}{k}', r=0.02, loc=(s * (0.23 + k * 0.045), -0.05 + (k % 2) * 0.035, 0.295 - k * 0.018), material=m_skin_d, parent=head, segs=8, rings=6)
    add_sphere('ImpNose', r=0.105, loc=(0, -0.02, 0.32), scale=(1.0, 0.9, 1.1), material=m_skin_l, parent=head, segs=18, rings=12)
    add_sphere('ImpNoseShine', r=0.04, loc=(-0.04, 0.03, 0.39), scale=(0.9, 0.8, 0.5), material=m_glint, parent=head, segs=10, rings=6)
    # wide toothy grin
    tube('GrinCavity', [(-0.24, -0.12, 0.25), (-0.12, -0.19, 0.34), (0, -0.21, 0.36), (0.12, -0.19, 0.34), (0.24, -0.12, 0.25)], radius=[0.03, 0.06, 0.065, 0.06, 0.03], material=m_mouth, parent=head, sides=10)
    tube('UpperLip', [(-0.26, -0.09, 0.25), (-0.13, -0.155, 0.345), (0, -0.17, 0.37), (0.13, -0.155, 0.345), (0.26, -0.09, 0.25)], radius=[0.022, 0.032, 0.036, 0.032, 0.022], material=m_skin_d, parent=head, sides=8)
    for k, tx in enumerate((-0.17, -0.06, 0.06, 0.17)):
        add_box(f'ToothTop{k}', (0.06, 0.075, 0.04), loc=(tx, -0.17 + abs(tx) * 0.18, 0.355 - abs(tx) * 0.12), rot=(0.05, 0, tx * 0.6), material=m_tooth, parent=head, bevel_w=0.015, bevel_seg=2)
    for s in (-1, 1):
        add_cone(f'Fang{s}', 0.038, 0.12, loc=(s * 0.15, -0.15, 0.33), rot=(0.1, 0, 0), material=m_tooth, parent=head, segs=6)

    # tall chef's toque with crimson band
    add_cyl('HatBand', 0.27, 0.3, 0.22, loc=(0, 0.3, 0.0), material=m_cream, parent=head, segs=20)
    add_torus('HatCrimson', major=0.285, minor=0.032, loc=(0, 0.26, 0), rot=(PI / 2, 0, 0), material=m_sash, parent=head, major_segs=20, minor_segs=7)
    lumpy('HatPuff', (0.34, 0.26, 0.32), (0.02, 0.64, 0.0), m_cream, parent=head, seed=4, subdiv=2, rough=0.1)
    add_sphere('HatLobeL', r=0.2, loc=(-0.22, 0.58, 0.04), scale=(1.0, 0.9, 1.0), material=m_cream, parent=head, segs=18, rings=12)
    add_sphere('HatLobeR', r=0.19, loc=(0.24, 0.57, -0.03), scale=(1.0, 0.9, 1.0), material=m_cream, parent=head, segs=18, rings=12)
    add_sphere('HatLobeF', r=0.16, loc=(0.02, 0.55, 0.2), scale=(1.0, 0.9, 0.8), material=m_cream, parent=head, segs=16, rings=10)
    add_torus('HatTie', major=0.325, minor=0.026, loc=(0.02, 0.52, 0.0), rot=(PI / 2, 0, 0), material=m_cream_d, parent=head, major_segs=20, minor_segs=6)
    star('HatStar', 5, 0.07, 0.03, 0.03, loc=(0, 0.32, 0.3), material=m_gold, parent=head)

    finish('spoonimp.glb', 'spoonimp', required=('SpoonimpRoot', 'Body', 'Head', 'ArmL', 'SpoonArm'))


# ============================================================ RATTLING CELLIST
def build_rattlebones():
    fresh()
    root = node('RattlebonesRoot')
    body = node('Body', root)
    notes = node('Notes', root)

    m_bone = mat('Cellist_Bone', '#efe4c8', roughness=0.46)
    m_bone_d = mat('Cellist_BoneShade', '#c9bca0', roughness=0.52)
    m_bone_l = mat('Cellist_BoneLight', '#fff5dd', roughness=0.4)
    m_coat = mat('Cellist_Coat', '#2b2a70', roughness=0.52)
    m_coat_d = mat('Cellist_CoatDeep', '#1d1c52', roughness=0.58)
    m_red = mat('Cellist_Crimson', '#9b1d3d', roughness=0.5)
    m_red_l = mat('Cellist_CrimsonLight', '#c22c50', roughness=0.48)
    m_gold = mat('Cellist_Gold', '#ffd166', metallic=0.76, roughness=0.25)
    m_wood = mat('Cellist_Maple', '#a65b2e', roughness=0.34)
    m_wood_d = mat('Cellist_MapleDark', '#5c2f1e', roughness=0.44)
    m_glow = mat('Cellist_Lime', '#b8ff38', roughness=0.24, emission='#b8ff38', emission_strength=2.0)
    m_dark = mat('Cellist_Dark', '#171026', roughness=0.5)
    m_string = mat('Cellist_String', '#fff2cc', roughness=0.3, emission='#ffe9b0', emission_strength=0.4)
    m_glint = mat('Cellist_Glint', '#fffbe8', roughness=0.15, emission='#fffbe8', emission_strength=0.7)

    # ---------- hovering coat tails (ragged, bone tips peeking out)
    for k in range(8):
        a = k / 8 * TAU + 0.35
        ln = 0.6 + (k % 3) * 0.09
        mat_t = m_red if k in (1, 5) else (m_coat if k % 2 else m_coat_d)
        ox, oz = math.cos(a) * 0.24, math.sin(a) * 0.22
        blade(f'CoatTail{k}', ln, 0.34, 0.07, mat_t, parent=body, origin=(ox, 1.04, oz), heading=a, tilt=1.18, bend=-0.16, tip=0.06, subdiv=2)
        tipx, tipz = math.cos(a + 0.2) * 0.38, math.sin(a + 0.2) * 0.34
        add_sphere(f'TailBone{k}', r=0.06, loc=(tipx, 0.42 + (k % 2) * 0.05, tipz), scale=(0.8, 1.5, 0.8), material=m_bone, parent=body, segs=10, rings=8)

    # ---------- spine, pelvis, ribcage
    add_sphere('Pelvis', r=0.2, loc=(0, 1.0, -0.02), scale=(1.25, 0.62, 0.85), material=m_bone_d, parent=body, segs=18, rings=12)
    add_cyl('Spine', 0.075, 0.085, 0.72, loc=(0, 1.38, -0.08), material=m_bone_d, parent=body, segs=12)
    for k in range(8):
        add_sphere(f'Vertebra{k}', r=0.075, loc=(0, 1.06 + k * 0.09, -0.14), scale=(1.0, 0.62, 0.9), material=m_bone, parent=body, segs=12, rings=8)
    # ribs curving around the front
    for k in range(5):
        ry = 1.64 - k * 0.105
        w = 0.34 - k * 0.02
        for s in (-1, 1):
            pts = [(s * 0.03, ry, -0.09), (s * w * 0.6, ry - 0.01, -0.16), (s * w, ry - 0.06, -0.02),
                   (s * w * 0.86, ry - 0.11, 0.16), (s * w * 0.36, ry - 0.13, 0.255), (s * 0.06, ry - 0.13, 0.27)]
            tube(f'Rib{k}{s}', pts, radius=[0.04, 0.042, 0.042, 0.04, 0.034, 0.03], material=m_bone, parent=body, sides=7)
    tube('Sternum', [(0, 1.72, 0.255), (0, 1.5, 0.285), (0, 1.22, 0.265)], radius=[0.055, 0.06, 0.045], material=m_bone_l, parent=body, sides=9)
    star('SternumStar', 5, 0.075, 0.032, 0.03, loc=(0, 1.52, 0.345), material=m_gold, parent=body)

    # ---------- tailcoat back shell, lapels, high collar
    coat_prof = [(0.5, 1.0), (0.51, 1.14), (0.47, 1.36), (0.43, 1.58), (0.36, 1.72), (0.24, 1.8)]
    arc_shell('CoatBack', coat_prof, m_coat, parent=body, arc=math.radians(235), center=-PI / 2, segs=22)
    add_torus('CoatHem', major=0.505, minor=0.03, loc=(0, 1.03, 0), rot=(PI / 2, 0, 0), arc=math.radians(235), start=-PI / 2 - math.radians(117.5), material=m_gold, parent=body, major_segs=22, minor_segs=6)
    for s in (-1, 1):
        # crimson lapels on the front edge
        blade(f'Lapel{s}', 0.72, 0.2, 0.065, m_red, parent=body, origin=(s * 0.3, 1.72, 0.12), heading=0, tilt=0.1, bend=-0.05, subdiv=2, roll=s * 0.5)
        add_sphere(f'LapelButton{s}', r=0.045, loc=(s * 0.27, 1.34, 0.33), material=m_gold, parent=body, segs=10, rings=6)
        add_sphere(f'LapelButton2{s}', r=0.045, loc=(s * 0.24, 1.16, 0.35), material=m_gold, parent=body, segs=10, rings=6)
        # shoulder epaulettes with gold tassels
        add_sphere(f'Epaulette{s}', r=0.2, loc=(s * 0.45, 1.74, 0.0), scale=(1.1, 0.46, 0.85), material=m_coat_d, parent=body, segs=16, rings=10)
        add_torus(f'EpauletteRim{s}', major=0.19, minor=0.028, loc=(s * 0.45, 1.77, 0.0), rot=(PI / 2, 0, 0), scale=(1.05, 0.82, 1.0), material=m_gold, parent=body, major_segs=18, minor_segs=6)
        for k in range(3):
            tx = s * (0.55 + k * 0.035)
            tube(f'Tassel{s}{k}', [(s * 0.52, 1.7, (k - 1) * 0.07), (tx, 1.58, (k - 1) * 0.09), (tx + s * 0.02, 1.48 + k * 0.02, (k - 1) * 0.09)], radius=[0.02, 0.024, 0.032], material=m_gold, parent=body, sides=7)
    # tall crimson collar behind the skull
    for s in (-1, 1):
        blade(f'Collar{s}', 0.36, 0.24, 0.07, m_red, parent=body, origin=(s * 0.16, 1.78, -0.08), heading=s * 0.5, tilt=-0.9, bend=0.1, subdiv=2)
    # bow tie at the throat
    for s in (-1, 1):
        add_sphere(f'BowTie{s}', r=0.1, loc=(s * 0.1, 1.79, 0.25), scale=(1.25, 0.72, 0.42), material=m_red_l, parent=body, segs=12, rings=8)
    add_sphere('BowTieKnot', r=0.052, loc=(0, 1.79, 0.27), material=m_gold, parent=body, segs=12, rings=8)

    # ---------- arms (rest pose applied by wrapper)
    armL = node('ArmL', body, loc=(-0.42, 1.68, 0.04))
    add_sphere('ShoulderL', r=0.095, loc=(0, 0, 0), material=m_bone_l, parent=armL, segs=14, rings=10)
    tube('UpperArmL', [(0, -0.04, 0), (0, -0.22, 0), (0, -0.42, 0)], radius=[0.062, 0.055, 0.062], material=m_bone, parent=armL, sides=9)
    add_sphere('ElbowL', r=0.082, loc=(0, -0.44, 0), material=m_bone_l, parent=armL, segs=14, rings=10)
    tube('ForeArmL', [(0, -0.44, 0), (0, -0.52, 0.1), (0, -0.6, 0.22)], radius=[0.055, 0.05, 0.052], material=m_bone, parent=armL, sides=9)
    add_sphere('WristL', r=0.068, loc=(0, -0.61, 0.24), material=m_bone_l, parent=armL, segs=12, rings=8)
    add_sphere('HandL', r=0.095, loc=(0, -0.66, 0.31), scale=(1.0, 0.8, 1.05), material=m_bone, parent=armL, segs=14, rings=10)
    for k in range(3):
        fx = (k - 1) * 0.055
        tube(f'FingerL{k}', [(fx, -0.71, 0.34), (fx * 1.1, -0.66, 0.43), (fx * 1.0, -0.57, 0.46)], radius=[0.03, 0.026, 0.02], material=m_bone, parent=armL, sides=7)

    armR = node('ArmR', body, loc=(0.42, 1.68, 0.04))
    add_sphere('ShoulderR', r=0.095, loc=(0, 0, 0), material=m_bone_l, parent=armR, segs=14, rings=10)
    tube('UpperArmR', [(0, -0.04, 0), (0, -0.22, 0), (0, -0.42, 0)], radius=[0.062, 0.055, 0.062], material=m_bone, parent=armR, sides=9)
    add_sphere('ElbowR', r=0.082, loc=(0, -0.44, 0), material=m_bone_l, parent=armR, segs=14, rings=10)
    bowArm = node('BowArm', armR, loc=(0, -0.44, 0.06))
    tube('ForeArmR', [(0, 0, 0), (0, -0.2, 0.06), (0, -0.36, 0.12)], radius=[0.055, 0.05, 0.052], material=m_bone, parent=bowArm, sides=9)
    add_sphere('WristR', r=0.07, loc=(0, -0.4, 0.14), material=m_bone_l, parent=bowArm, segs=12, rings=8)
    add_sphere('HandR', r=0.095, loc=(0, -0.45, 0.17), scale=(1.0, 0.85, 1.05), material=m_bone, parent=bowArm, segs=14, rings=10)
    for k in range(3):
        fx = (k - 1) * 0.06
        tube(f'FingerR{k}', [(fx, -0.5, 0.19), (fx * 0.9, -0.52, 0.27), (fx * 0.8, -0.46, 0.31)], radius=[0.03, 0.025, 0.018], material=m_bone, parent=bowArm, sides=7)
    bow = node('Bow', bowArm, loc=(0, -0.5, 0.22), rot=(0, 0, 1.18))
    tube('BowStick', [(0, -0.66, 0), (-0.03, -0.42, 0), (-0.045, 0.0, 0), (-0.03, 0.44, 0), (0.01, 0.78, 0), (0.07, 0.92, 0)], radius=[0.022, 0.026, 0.028, 0.026, 0.022, 0.016], material=m_wood_d, parent=bow, sides=8)
    tube('BowHair', [(0.05, -0.62, 0.0), (0.05, 0.0, 0.0), (0.08, 0.86, 0.0)], radius=[0.014, 0.014, 0.014], material=m_string, parent=bow, sides=6, scale=(1.0, 1.0, 0.45))
    add_sphere('BowFrog', r=0.045, loc=(0.01, -0.63, 0.0), scale=(0.9, 1.3, 0.7), material=m_gold, parent=bow, segs=12, rings=8)
    add_sphere('BowTip', r=0.033, loc=(0.08, 0.88, 0.0), material=m_gold, parent=bow, segs=10, rings=6)

    # ---------- violin tucked under the chin (left side)
    violin = node('Violin', body, loc=(-0.34, 1.84, 0.42), rot=(0.15, 0.3, -0.48))
    add_sphere('ViolinLowerBout', r=0.27, loc=(0, -0.32, 0), scale=(0.92, 1.12, 0.17), material=m_wood, parent=violin, segs=22, rings=14)
    add_sphere('ViolinUpperBout', r=0.2, loc=(0, 0.08, 0), scale=(0.94, 1.05, 0.17), material=m_wood, parent=violin, segs=20, rings=12)
    add_box('ViolinWaist', (0.28, 0.26, 0.08), loc=(0, -0.12, 0), material=m_wood, parent=violin, bevel_w=0.03)
    add_torus('ViolinPurflingLow', major=0.225, minor=0.012, loc=(0, -0.32, 0.036), scale=(0.85, 1.04, 1.0), material=m_wood_d, parent=violin, major_segs=22, minor_segs=5)
    add_torus('ViolinPurflingUp', major=0.165, minor=0.011, loc=(0, 0.08, 0.036), scale=(0.86, 0.98, 1.0), material=m_wood_d, parent=violin, major_segs=20, minor_segs=5)
    for s in (-1, 1):
        tube(f'ViolinF{s}', [(s * 0.11, -0.42, 0.05), (s * 0.135, -0.3, 0.052), (s * 0.1, -0.2, 0.052), (s * 0.145, -0.12, 0.05)], radius=[0.012, 0.02, 0.018, 0.012], material=m_dark, parent=violin, sides=6, scale=(1, 1, 0.4))
    add_box('ViolinTailpiece', (0.085, 0.24, 0.035), loc=(0, -0.4, 0.065), material=m_dark, parent=violin, bevel_w=0.014)
    add_box('ViolinBridge', (0.16, 0.045, 0.035), loc=(0, -0.075, 0.075), material=m_bone, parent=violin, bevel_w=0.01)
    add_box('ViolinFingerboard', (0.075, 0.82, 0.045), loc=(0, 0.56, 0.06), material=m_wood_d, parent=violin, bevel_w=0.012)
    add_box('ViolinPegbox', (0.07, 0.2, 0.06), loc=(0, 1.02, 0.03), material=m_wood, parent=violin, bevel_w=0.02)
    tube('ViolinScroll', [(0, 1.1, 0.03), (0, 1.18, 0.03), (0.04, 1.22, 0.03), (0.08, 1.2, 0.03), (0.07, 1.15, 0.03)], radius=[0.045, 0.042, 0.035, 0.026, 0.014], material=m_wood, parent=violin, sides=8)
    for k in range(2):
        for s in (-1, 1):
            add_cyl(f'ViolinPeg{k}{s}', 0.022, 0.026, 0.14, loc=(s * 0.09, 0.97 + k * 0.08, 0.03), rot=(0, 0, PI / 2), material=m_dark, parent=violin, segs=8)
            add_sphere(f'ViolinPegHead{k}{s}', r=0.035, loc=(s * 0.16, 0.97 + k * 0.08, 0.03), material=m_gold, parent=violin, segs=10, rings=6)
    for k, sx in enumerate((-0.036, -0.012, 0.012, 0.036)):
        tube(f'ViolinString{k}', [(sx, -0.42, 0.088), (sx, 0.4, 0.09), (sx * 0.6, 0.94, 0.08)], radius=0.008, material=m_string, parent=violin, sides=5)
    add_sphere('ViolinChinrest', r=0.09, loc=(-0.17, -0.44, 0.05), scale=(1.1, 0.7, 0.45), material=m_dark, parent=violin, segs=14, rings=8)

    # ---------- skull head
    head = node('Head', body, loc=(0, 1.94, 0.04))
    add_sphere('Cranium', r=0.3, loc=(0, 0.05, 0.0), scale=(1.0, 1.05, 0.96), material=m_bone, parent=head, segs=26, rings=18)
    add_sphere('JawUpper', r=0.19, loc=(0, -0.17, 0.13), scale=(0.95, 0.6, 0.95), material=m_bone, parent=head, segs=20, rings=12)
    add_sphere('JawLower', r=0.18, loc=(0, -0.33, 0.14), scale=(0.92, 0.42, 0.95), material=m_bone, parent=head, segs=20, rings=12)
    for s in (-1, 1):
        add_sphere(f'CheekBone{s}', r=0.1, loc=(s * 0.2, -0.06, 0.17), scale=(0.9, 0.8, 0.9), material=m_bone_l, parent=head, segs=14, rings=10)
        # dark sockets with glowing lime pupils
        add_sphere(f'Socket{s}', r=0.118, loc=(s * 0.135, 0.085, 0.235), scale=(1.0, 1.08, 0.46), material=m_dark, parent=head, segs=18, rings=12)
        add_sphere(f'SocketGlow{s}', r=0.05, loc=(s * 0.135, 0.08, 0.285), scale=(1.0, 1.1, 0.5), material=m_glow, parent=head, segs=14, rings=8)
        add_sphere(f'SocketGlint{s}', r=0.02, loc=(s * 0.135 + 0.022, 0.1, 0.312), scale=(0.9, 0.9, 0.5), material=m_glint, parent=head, segs=8, rings=6)
        tube(f'BrowBone{s}', [(s * 0.04, 0.2, 0.25), (s * 0.15, 0.235, 0.27), (s * 0.29, 0.19, 0.17)], radius=[0.03, 0.042, 0.028], material=m_bone_l, parent=head, sides=8)
    # nasal cavity
    add_sphere('NoseHole', r=0.065, loc=(0, -0.065, 0.29), scale=(0.75, 1.15, 0.45), material=m_dark, parent=head, segs=14, rings=8)
    # open grin gap and rows of teeth
    tube('GrinGap', [(-0.2, -0.245, 0.235), (-0.1, -0.225, 0.305), (0, -0.22, 0.325), (0.1, -0.225, 0.305), (0.2, -0.245, 0.235)], radius=[0.03, 0.055, 0.06, 0.055, 0.03], material=m_dark, parent=head, sides=9)
    for k in range(7):
        tx = -0.18 + k * 0.06
        tz = 0.315 - abs(tx) * 0.28
        add_box(f'ToothU{k}', (0.048, 0.095, 0.04), loc=(tx, -0.2 + abs(tx) * 0.08, tz), rot=(0.06, 0, tx * 0.7), material=m_gold if k == 5 else m_bone_l, parent=head, bevel_w=0.014, bevel_seg=2)
        if k % 2 == 0:
            add_box(f'ToothL{k}', (0.044, 0.07, 0.038), loc=(tx, -0.29 + abs(tx) * 0.08, tz - 0.01), rot=(0.06, 0, tx * 0.7), material=m_bone_l, parent=head, bevel_w=0.012, bevel_seg=2)
    # tilted little black concert hat, crimson band, gold buckle, red plume
    node('HatPivot', head, loc=(0.06, 0.36, -0.02), rot=(0.04, 0.02, -0.16))
    hat = bpy.data.objects['HatPivot']
    add_cyl('HatBrim', 0.3, 0.32, 0.055, loc=(0, 0.02, 0), material=m_coat_d, parent=hat, segs=22)
    lathe('HatCrown', [(0.2, 0.04), (0.205, 0.1), (0.19, 0.26), (0.2, 0.34), (0.16, 0.36), (0.001, 0.37)], material=m_coat, parent=hat, segs=22, sharp_deg=50)
    add_torus('HatBand', major=0.205, minor=0.032, loc=(0, 0.11, 0), rot=(PI / 2, 0, 0), material=m_red_l, parent=hat, major_segs=22, minor_segs=7)
    add_box('HatBuckle', (0.11, 0.12, 0.035), loc=(0, 0.11, 0.205), material=m_gold, parent=hat, bevel_w=0.015)
    tube('HatPlume', [(0.17, 0.13, -0.02), (0.34, 0.3, -0.08), (0.44, 0.52, -0.16), (0.42, 0.7, -0.24)], radius=[0.05, 0.07, 0.055, 0.012], material=m_red_l, parent=hat, sides=9, scale=(1, 1, 0.55))

    root.location = (0, 0, -0.33)  # tail bones and coat tails touch the ground
    finish('rattlebones.glb', 'rattlebones', required=('RattlebonesRoot', 'Body', 'Head', 'Notes', 'ArmL', 'ArmR', 'BowArm', 'Bow', 'Violin'),
           double_mats=('Cellist_Coat', 'Cellist_CoatDeep', 'Cellist_Crimson', 'Cellist_CrimsonLight'))


# ============================================================ MARROW MUTT
def build_marrowmutt():
    fresh()
    root = node('MarrowmuttRoot')
    body = node('Body', root)

    m_bone = mat('Mutt_Bone', '#e9ddc0', roughness=0.46)
    m_bone_d = mat('Mutt_BoneShade', '#b7a785', roughness=0.52)
    m_bone_l = mat('Mutt_BoneLight', '#fff4dc', roughness=0.4)
    m_bone_g = mat('Mutt_BoneGlow', '#d9f7a8', roughness=0.35, emission='#b8ff38', emission_strength=0.28)
    m_dark = mat('Mutt_Dark', '#2a1225', roughness=0.5)
    m_glow = mat('Mutt_Lime', '#b8ff38', roughness=0.24, emission='#b8ff38', emission_strength=2.0)
    m_glint = mat('Mutt_Glint', '#fffbe8', roughness=0.15, emission='#fffbe8', emission_strength=0.7)
    m_ear = mat('Mutt_Ear', '#4b3d6b', roughness=0.5)
    m_collar = mat('Mutt_Collar', '#9b1d3d', roughness=0.48)
    m_gold = mat('Mutt_Gold', '#ffd166', metallic=0.76, roughness=0.25)
    m_tongue = mat('Mutt_Tongue', '#e06a7a', roughness=0.46)

    # ---------- spine, ribcage, pelvis
    spine_pts = [(0, 1.14, -0.56), (0, 1.12, -0.3), (0, 1.08, 0.0), (0, 1.1, 0.28), (0, 1.2, 0.48)]
    tube('Spine', spine_pts, radius=[0.075, 0.08, 0.08, 0.075, 0.07], material=m_bone, parent=body, sides=10)
    for k in range(7):
        t = k / 6.0
        add_sphere(f'Vertebra{k}', r=0.075, loc=(0, 1.13 + 0.05 * t * t + 0.02, -0.5 + t * 0.92), scale=(0.85, 1.2, 0.8), material=m_bone_d, parent=body, segs=12, rings=8)
    # barrel of ribs
    rib_specs = [(-0.3, 0.5, 0.42), (-0.14, 0.56, 0.46), (0.02, 0.55, 0.44), (0.18, 0.48, 0.38), (0.32, 0.38, 0.3)]
    for i, (z, w, drop) in enumerate(rib_specs):
        for s in (-1, 1):
            pts = [(s * 0.0, 1.12, z), (s * w * 0.6, 1.16, z - 0.01), (s * w, 1.06, z), (s * w * 0.92, 1.06 - drop * 0.72, z),
                   (s * w * 0.5, 1.08 - drop, z + 0.02), (s * 0.07, 1.06 - drop, z + 0.02)]
            tube(f'Rib{i}{s}', pts, radius=[0.038, 0.042, 0.04, 0.036, 0.03, 0.024], material=m_bone if i % 2 else m_bone_l, parent=body, sides=7)
    add_sphere('Sternum', r=0.1, loc=(0, 0.94, 0.12), scale=(0.55, 1.9, 2.4), material=m_bone_l, parent=body, segs=14, rings=10)
    add_sphere('Pelvis', r=0.2, loc=(0, 1.1, -0.52), scale=(1.25, 0.72, 0.95), material=m_bone_d, parent=body, segs=18, rings=12)
    for s in (-1, 1):
        add_sphere(f'Hip{s}', r=0.11, loc=(s * 0.22, 1.06, -0.52), material=m_bone_l, parent=body, segs=14, rings=10)
    # ragged mane / spine crest along the neck
    for k in range(4):
        blade(f'Mane{k}', 0.28 - k * 0.03, 0.11, 0.045, m_bone_d, parent=body, origin=(0, 1.24 + k * 0.025, 0.28 + k * 0.07), heading=0.0, tilt=-0.5, bend=0.1, subdiv=1)

    # ---------- neck and collar
    tube('Neck', [(0, 1.16, 0.42), (0, 1.26, 0.56), (0, 1.32, 0.68)], radius=[0.09, 0.08, 0.075], material=m_bone, parent=body, sides=10)
    add_torus('Collar', major=0.185, minor=0.05, loc=(0, 1.24, 0.55), rot=(1.02, 0, 0), material=m_collar, parent=body, major_segs=20, minor_segs=8)
    star('CollarTag', 5, 0.085, 0.036, 0.03, loc=(0, 1.06, 0.67), rot=(0.3, 0, 0), material=m_gold, parent=body)
    add_sphere('CollarBell', r=0.06, loc=(0, 0.99, 0.7), material=m_gold, parent=body, segs=14, rings=10)

    # ---------- head
    head = node('Head', body, loc=(0, 1.32, 0.74))
    add_sphere('Skull', r=0.27, loc=(0, 0.03, 0.0), scale=(0.95, 0.92, 1.02), material=m_bone, parent=head, segs=24, rings=16)
    add_box('Snout', (0.25, 0.19, 0.44), loc=(0, -0.025, 0.3), material=m_bone, parent=head, bevel_w=0.07, bevel_seg=3, taper=(0.82, 0.86))
    add_box('LowerJaw', (0.22, 0.085, 0.38), loc=(0, -0.17, 0.27), material=m_bone_l, parent=head, bevel_w=0.035, bevel_seg=2, taper=(0.8, 0.85))
    add_box('MouthGap', (0.2, 0.055, 0.34), loc=(0, -0.115, 0.28), material=m_dark, parent=head, bevel_w=0.018)
    for s in (-1, 1):
        add_torus(f'Nostril{s}', major=0.032, minor=0.014, loc=(s * 0.05, 0.015, 0.515), material=m_dark, parent=head, major_segs=12, minor_segs=5)
        # floppy ears
        blade(f'Ear{s}', 0.46, 0.26, 0.07, m_ear, parent=head, origin=(s * 0.22, 0.2, -0.04), heading=s * 0.75, tilt=1.0, bend=-0.18, tip=0.06, subdiv=2)
        blade(f'EarInner{s}', 0.34, 0.15, 0.04, m_tongue, parent=head, origin=(s * 0.225, 0.19, 0.0), heading=s * 0.75, tilt=1.0, bend=-0.16, tip=0.05, subdiv=2)
        # eye sockets with lime glow
        add_sphere(f'Socket{s}', r=0.1, loc=(s * 0.165, 0.105, 0.18), scale=(1.0, 1.05, 0.55), material=m_dark, parent=head, segs=16, rings=10)
        add_sphere(f'EyeGlow{s}', r=0.04, loc=(s * 0.165, 0.1, 0.225), scale=(1.0, 1.1, 0.5), material=m_glow, parent=head, segs=12, rings=8)
        add_sphere(f'EyeGlint{s}', r=0.018, loc=(s * 0.165 + 0.02, 0.118, 0.245), scale=(0.9, 0.9, 0.5), material=m_glint, parent=head, segs=8, rings=6)
        tube(f'Brow{s}', [(s * 0.04, 0.22, 0.16), (s * 0.15, 0.24, 0.19), (s * 0.27, 0.17, 0.1)], radius=[0.036, 0.044, 0.03], material=m_bone_d, parent=head, sides=8)
        # teeth
        for k in range(2):
            add_cone(f'Fang{s}{k}', 0.036, 0.11, loc=(s * (0.065 + k * 0.02), -0.11, 0.42 - k * 0.12), rot=(PI + 0.15, 0, 0), material=m_bone_l, parent=head, segs=7)
    add_sphere('MuttNose', r=0.075, loc=(0, 0.035, 0.545), scale=(1.05, 0.82, 0.72), material=m_dark, parent=head, segs=16, rings=10)
    add_sphere('MuttNoseShine', r=0.028, loc=(-0.03, 0.07, 0.585), scale=(0.9, 0.8, 0.4), material=m_glint, parent=head, segs=8, rings=6)
    add_box('ToothRow', (0.15, 0.035, 0.03), loc=(0, -0.122, 0.46), material=m_bone_l, parent=head, bevel_w=0.012)
    # little red tongue
    tube('Tongue', [(0, -0.145, 0.42), (0.02, -0.21, 0.48), (0.04, -0.26, 0.5)], radius=[0.045, 0.05, 0.03], material=m_tongue, parent=head, sides=8, scale=(1, 0.55, 1))
    # bone plate on the forehead
    add_sphere('ForeheadPlate', r=0.09, loc=(0, 0.2, 0.1), scale=(0.8, 0.5, 0.9), material=m_bone_g, parent=head, segs=14, rings=8)

    # ---------- tail (rest pose rx set by the wrapper)
    tail = node('Tail', body, loc=(0, 1.14, -0.62))
    tube('TailBase', [(0, 0, 0), (0.02, 0.16, -0.04), (0.05, 0.32, -0.1), (0.07, 0.46, -0.2)], radius=[0.07, 0.06, 0.05, 0.045], material=m_bone, parent=tail, sides=9)
    for k in range(3):
        add_sphere(f'TailJoint{k}', r=0.07 - k * 0.008, loc=(0.015 + k * 0.02, 0.14 + k * 0.14, -0.03 - k * 0.05), material=m_bone_d, parent=tail, segs=12, rings=8)
    add_sphere('TailTuft', r=0.11, loc=(0.08, 0.56, -0.26), scale=(0.8, 1.35, 0.85), material=m_bone_l, parent=tail, segs=16, rings=10)
    for k in range(2):
        add_sphere(f'TailWisp{k}', r=0.075, loc=(0.12 + k * 0.05, 0.62 + k * 0.05, -0.28 - k * 0.04), scale=(0.8, 1.2, 0.8), material=m_bone_l, parent=tail, segs=12, rings=8)

    # ---------- four bony legs
    leg_defs = (('LegF', 0.29, 0.34), ('LegF2', -0.29, 0.34), ('LegB', 0.29, -0.36), ('LegB2', -0.29, -0.36))
    for nm, lx, lz in leg_defs:
        leg = node(nm, body, loc=(lx, 0.92, lz))
        tube(f'{nm}_Upper', [(0, 0, 0), (0, -0.2, 0.02), (0, -0.4, 0.02)], radius=[0.06, 0.052, 0.06], material=m_bone, parent=leg, sides=9)
        add_sphere(f'{nm}_Knee', r=0.085, loc=(0, -0.42, 0.03), material=m_bone_d, parent=leg, segs=14, rings=10)
        tube(f'{nm}_Lower', [(0, -0.42, 0.02), (0, -0.62, 0.03), (0, -0.8, 0.04)], radius=[0.055, 0.048, 0.05], material=m_bone, parent=leg, sides=9)
        add_sphere(f'{nm}_Ankle', r=0.07, loc=(0, -0.82, 0.05), material=m_bone_d, parent=leg, segs=12, rings=8)
        add_sphere(f'{nm}_Paw', r=0.13, loc=(0, -0.9, 0.12), scale=(1.0, 0.62, 1.35), material=m_bone_l, parent=leg, segs=16, rings=10)
        for k in (-1, 0, 1):
            add_sphere(f'{nm}_Toe{k}', r=0.055, loc=(k * 0.085, -0.92, 0.26 - abs(k) * 0.04), scale=(0.9, 0.75, 1.15), material=m_bone, parent=leg, segs=12, rings=8)
            add_cone(f'{nm}_Claw{k}', 0.03, 0.09, loc=(k * 0.085, -0.925, 0.35 - abs(k) * 0.04), rot=(PI / 2 + 0.2, 0, 0), material=m_bone_d, parent=leg, segs=6)

    finish('marrowmutt.glb', 'marrowmutt', required=('MarrowmuttRoot', 'Body', 'Head', 'Tail', 'LegF', 'LegF2', 'LegB', 'LegB2'))
