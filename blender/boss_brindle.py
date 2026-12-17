"""Realm Tournament boss: Mother Brindle, the Yellow-Eyed Witch (Blender 5.3 headless)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

TAU = math.tau


def build_brindle():
    fresh()
    root = node('BrindleRoot')
    body = node('Body', root)

    m_dress = mat('Brindle_Dress', '#54257a', roughness=0.44)
    m_dress2 = mat('Brindle_DressLight', '#7a3bb0', roughness=0.42)
    m_dress_l = mat('Brindle_Lace', '#b07ad8', roughness=0.46)
    m_skin = mat('Brindle_Skin', '#d9c6b8', roughness=0.4)
    m_skin_d = mat('Brindle_SkinShade', '#b89f92', roughness=0.46)
    m_apron = mat('Brindle_Apron', '#dccba3', roughness=0.54)
    m_apron_d = mat('Brindle_ApronShade', '#bfae88', roughness=0.58)
    m_rose = mat('Brindle_Rose', '#c23a58', roughness=0.42)
    m_rose_d = mat('Brindle_RoseDeep', '#9c2e4b', roughness=0.46)
    m_hair = mat('Brindle_Hair', '#7c2e9a', roughness=0.5)
    m_hair2 = mat('Brindle_HairPink', '#d94a82', roughness=0.48)
    m_hair_d = mat('Brindle_HairDeep', '#54206a', roughness=0.54)
    m_eye = mat('Brindle_Eye', '#ffd63a', roughness=0.22, emission='#ffd23a', emission_strength=1.2)
    m_pupil = mat('Brindle_Pupil', '#140c1e', roughness=0.16)
    m_glint = mat('Brindle_Glint', '#fffbe8', roughness=0.15, emission='#fffbe8', emission_strength=0.7)
    m_lip = mat('Brindle_Lip', '#6b2046', roughness=0.42)
    m_gold = mat('Brindle_Gold', '#ffd166', metallic=0.72, roughness=0.26)
    m_copper = mat('Brindle_Copper', '#c77a3e', metallic=0.6, roughness=0.28)
    m_copper_l = mat('Brindle_CopperLight', '#e8a05a', metallic=0.66, roughness=0.24)
    m_wood = mat('Brindle_Wood', '#6e4226', roughness=0.48)
    m_soup = mat('Brindle_Soup', '#ffc24d', roughness=0.26, emission='#ff9e2e', emission_strength=1.5)
    m_shoe = mat('Brindle_Shoe', '#35194e', roughness=0.4)
    m_tooth = mat('Brindle_Tooth', '#fff3dc', roughness=0.28)

    # ---------- skirt: full bell with soft folds
    rings = [(0.04, 0.99, 1.0, 0.95, 0.05, 9, 0.3, 0.012), (0.16, 1.035, 1.0, 0.95, 0.06, 9, 0.3, 0.018),
             (0.4, 0.945, 1.0, 0.95, 0.045, 9, 0.3, 0.012), (0.72, 0.81, 1.0, 0.95, 0.03, 9, 0.3, 0.008),
             (1.02, 0.69, 1.0, 0.95, 0.02, 8, 0.3, 0.004), (1.3, 0.59, 1.0, 0.95, 0.012, 8, 0.3, 0.0), (1.56, 0.5, 1.0, 0.95, 0.0, 8, 0.3, 0.0)]
    cloth('Skirt', rings, m_dress, parent=body, segs=34)
    add_torus('SkirtHem', major=0.985, minor=0.07, loc=(0, 0.12, 0), rot=(PI / 2, 0, 0), scale=(1.0, 0.95, 1.0), material=m_dress2, parent=body, major_segs=34, minor_segs=8)
    for k in range(18):
        a = k / 18 * TAU + 0.15
        add_sphere(f'HemBead{k}', r=0.06, loc=(math.cos(a) * 0.96, 0.2, math.sin(a) * 0.91), scale=(1, 0.8, 1), material=m_dress_l if k % 2 else m_apron, parent=body, segs=10, rings=6)
    # petticoat frill peeking out
    add_torus('Petticoat', major=0.93, minor=0.065, loc=(0, 0.03, 0), rot=(PI / 2, 0, 0), scale=(1.0, 0.95, 1.0), material=m_apron_d, parent=body, major_segs=30, minor_segs=8)

    # ---------- apron front panel with pocket and spoon
    arc_shell('Apron', [(0.985, 0.2), (0.96, 0.38), (0.88, 0.62), (0.79, 0.88), (0.72, 1.08), (0.645, 1.3), (0.565, 1.54), (0.515, 1.7), (0.475, 1.82)],
              m_apron, parent=body, arc=math.radians(104), center=PI / 2, segs=22, sharp_deg=70)
    arc_shell('ApronFrill', [(0.985, 0.2), (1.03, 0.14), (1.04, 0.05)], m_apron_d, parent=body, arc=math.radians(104), center=PI / 2, segs=22, sharp_deg=70)
    add_box('ApronPocket', (0.34, 0.28, 0.07), loc=(0.16, 0.78, 0.815), rot=(-0.31, 0, 0.1), material=m_apron_d, parent=body, bevel_w=0.025)
    add_torus('PocketStitch', major=0.17, minor=0.016, loc=(0.16, 0.92, 0.775), rot=(PI / 2 - 0.31, 0, 0.1), scale=(1.0, 0.55, 1.0), material=m_rose, parent=body, major_segs=18, minor_segs=5)
    # wooden spoon tucked in the pocket
    tube('TuckSpoon', [(0.07, 0.8, 0.845), (0.05, 0.99, 0.83), (0.03, 1.14, 0.8)], radius=[0.03, 0.032, 0.045], material=m_wood, parent=body, sides=8)
    add_sphere('TuckSpoonBowl', r=0.075, loc=(0.025, 1.19, 0.785), scale=(1.0, 1.25, 0.5), material=m_copper, parent=body, segs=14, rings=10)
    # heart patch stitched on the apron skirt
    add_sphere('ApronPatch', r=0.11, loc=(-0.28, 0.52, 0.79), scale=(1.05, 1.05, 0.25), material=m_rose, parent=body, segs=16, rings=10)
    add_sphere('ApronPatchL', r=0.075, loc=(-0.335, 0.58, 0.775), scale=(1, 1, 0.25), material=m_rose, parent=body, segs=12, rings=8)
    add_sphere('ApronPatchR', r=0.075, loc=(-0.225, 0.58, 0.795), scale=(1, 1, 0.25), material=m_rose, parent=body, segs=12, rings=8)

    # ---------- waist sash and bodice
    add_torus('Sash', major=0.575, minor=0.085, loc=(0, 1.32, 0), rot=(PI / 2, 0, 0), scale=(1.0, 0.95, 1.0), material=m_rose, parent=body, major_segs=28, minor_segs=8)
    add_sphere('SashKnot', r=0.12, loc=(0.42, 1.32, 0.44), scale=(1.0, 1.0, 0.8), material=m_rose_d, parent=body, segs=14, rings=10)
    for k, (dx, dz) in enumerate(((0.5, 0.36), (0.34, 0.52))):
        blade(f'SashTail{k}', 0.42, 0.16, 0.06, m_rose if k else m_rose_d, parent=body, origin=(0.42, 1.28, 0.45), heading=0.3 if k else -0.2, tilt=0.35, bend=0.06, subdiv=1, roll=0.7)
    bod = [(0.57, 1.28), (0.55, 1.42), (0.53, 1.58), (0.49, 1.72), (0.44, 1.86), (0.39, 1.98), (0.32, 2.06)]
    lathe('Bodice', bod, material=m_dress2, parent=body, segs=26, sharp_deg=55)
    for k in range(3):
        by = 1.46 + k * 0.17
        bz = 0.545 - k * 0.035
        add_sphere(f'Button{k}', r=0.055, loc=(-0.09, by, bz), scale=(1, 1, 0.55), material=m_copper_l, parent=body, segs=14, rings=8)
        add_sphere(f'ButtonMirror{k}', r=0.055, loc=(0.09, by, bz), scale=(1, 1, 0.55), material=m_copper_l, parent=body, segs=14, rings=8)
    # corset lacing across the front
    for k in range(4):
        y0 = 1.43 + k * 0.13
        z0 = 0.56 - k * 0.024
        tube(f'LaceA{k}', [(-0.105, y0, z0), (0, y0 + 0.065, z0 + 0.02), (0.105, y0 + 0.13, z0 - 0.02)], radius=0.016, material=m_apron, parent=body, sides=6)
        tube(f'LaceB{k}', [(0.105, y0, z0 - 0.02), (0, y0 + 0.065, z0 + 0.022), (-0.105, y0 + 0.13, z0 - 0.03)], radius=0.016, material=m_apron, parent=body, sides=6)
    # lace collar ruff
    lathe('Collar', [(0.34, 1.98), (0.46, 2.04), (0.57, 2.12), (0.54, 2.17), (0.42, 2.1), (0.3, 2.06)], material=m_dress_l, parent=body, segs=24, sharp_deg=50)
    for k in range(11):
        a = k / 11 * TAU + 0.2
        add_sphere(f'CollarFrill{k}', r=0.11, loc=(math.cos(a) * 0.55, 2.13 + 0.02 * math.sin(k * 1.9), math.sin(a) * 0.53), scale=(1.15, 0.62, 1.15), material=m_apron if k % 2 else m_dress_l, parent=body, segs=12, rings=8)
    # bead necklace with a little silver spoon charm
    for k in range(7):
        a = PI / 2 + (k - 3) * 0.34
        add_sphere(f'NeckBead{k}', r=0.045, loc=(math.cos(a) * 0.36, 2.02 - math.cos((k - 3) * 0.34) * 0.1 + 0.08, math.sin(a) * 0.36 + 0.04), material=m_gold if k % 2 else m_copper_l, parent=body, segs=10, rings=6)
    add_sphere('CharmSpoon', r=0.075, loc=(0, 1.84, 0.45), scale=(0.7, 1.3, 0.35), material=m_gold, parent=body, segs=12, rings=8)
    # shoes peeking under the hem
    for s in (-1, 1):
        add_sphere(f'Shoe{s}', r=0.15, loc=(s * 0.34, 0.06, 0.88), scale=(0.95, 0.62, 1.55), material=m_shoe, parent=body, segs=16, rings=10)
        add_torus(f'ShoeStrap{s}', major=0.115, minor=0.026, loc=(s * 0.34, 0.12, 0.94), rot=(PI / 2 - 0.25, 0, 0), material=m_gold, parent=body, major_segs=14, minor_segs=6)
        add_sphere(f'ShoeBuckle{s}', r=0.05, loc=(s * 0.34, 0.14, 1.0), scale=(1, 1, 0.4), material=m_gold, parent=body, segs=10, rings=6)

    # ---------- arms (hang straight in rest pose; wrapper sets rest rotations)
    def arm(name, side):
        an = node(name, body, loc=(side * 0.46, 1.74, 0.02))
        add_sphere(f'{name}_Puff', r=0.25, loc=(0, 0.02, 0), scale=(1.0, 0.92, 0.95), material=m_dress2, parent=an, segs=20, rings=14)
        add_torus(f'{name}_PuffBand', major=0.2, minor=0.045, loc=(0, -0.2, 0), rot=(PI / 2, 0, 0), material=m_rose, parent=an, major_segs=18, minor_segs=6)
        tube(f'{name}_Sleeve', [(0, -0.16, 0), (side * 0.02, -0.36, 0.01), (side * 0.01, -0.56, 0.02)], radius=[0.2, 0.165, 0.125], material=m_dress, parent=an, sides=12)
        # lace cuff
        for k in range(6):
            a = k / 6 * TAU
            add_sphere(f'{name}_Cuff{k}', r=0.075, loc=(math.cos(a) * 0.12 + side * 0.01, -0.585, math.sin(a) * 0.12 + 0.02), scale=(1.0, 0.75, 1.0), material=m_apron, parent=an, segs=10, rings=6)
        add_torus(f'{name}_CuffBand', major=0.125, minor=0.032, loc=(side * 0.01, -0.56, 0.02), rot=(PI / 2, 0, 0), material=m_apron_d, parent=an, major_segs=16, minor_segs=6)
        # long forearm, wrist and hand with fingers
        tube(f'{name}_Fore', [(side * 0.01, -0.58, 0.02), (side * 0.01, -0.78, 0.025), (0, -0.98, 0.03)], radius=[0.1, 0.085, 0.078], material=m_skin, parent=an, sides=12)
        add_torus(f'{name}_Bangle', major=0.083, minor=0.022, loc=(0, -0.86, 0.028), rot=(PI / 2, 0, 0), material=m_gold, parent=an, major_segs=14, minor_segs=6)
        add_sphere(f'{name}_Hand', r=0.125, loc=(0, -1.06, 0.035), scale=(0.95, 1.05, 0.9), material=m_skin, parent=an, segs=16, rings=12)
        for k in range(3):
            fx = (k - 1) * 0.07
            tube(f'{name}_Finger{k}', [(fx, -1.12, 0.06), (fx * 1.1, -1.22, 0.1), (fx * 1.05, -1.3, 0.14)], radius=[0.036, 0.032, 0.026], material=m_skin, parent=an, sides=8)
        tube(f'{name}_Thumb', [(side * 0.1, -1.04, 0.05), (side * 0.15, -1.1, 0.1), (side * 0.16, -1.18, 0.14)], radius=[0.04, 0.035, 0.026], material=m_skin, parent=an, sides=8)
        return an

    arm('ArmL', -1)
    armR = arm('ArmR', 1)

    # ---------- the great copper ladle (pivot in the right fist)
    ladle = node('Ladle', armR, loc=(0, -1.05, 0.08))
    tube('LadleHandle', [(0, -0.34, 0.0), (0, 0.1, 0.0), (0, 0.6, 0.0), (0, 1.08, 0.0), (0, 1.38, 0.0)], radius=[0.052, 0.048, 0.046, 0.05, 0.062], material=m_wood, parent=ladle, sides=10)
    add_torus('LadleBand1', major=0.06, minor=0.022, loc=(0, 0.24, 0), rot=(PI / 2, 0, 0), material=m_copper_l, parent=ladle, major_segs=12, minor_segs=6)
    add_torus('LadleBand2', major=0.062, minor=0.022, loc=(0, 0.82, 0), rot=(PI / 2, 0, 0), material=m_copper_l, parent=ladle, major_segs=12, minor_segs=6)
    add_sphere('LadleKnob', r=0.085, loc=(0, 1.44, 0), scale=(1.0, 1.15, 1.0), material=m_copper, parent=ladle, segs=16, rings=10)
    add_sphere('LadleBowl', r=0.3, loc=(0, -0.5, 0.03), scale=(1.0, 0.86, 1.06), material=m_copper, parent=ladle, segs=24, rings=16)
    add_sphere('LadleBowlShade', r=0.22, loc=(0, -0.66, 0.02), scale=(0.85, 0.6, 0.9), material=m_copper_l, parent=ladle, segs=18, rings=10)
    add_torus('LadleRim', major=0.275, minor=0.042, loc=(0, -0.27, 0.03), rot=(PI / 2 - 0.12, 0, 0), scale=(1.0, 1.05, 1.0), material=m_copper_l, parent=ladle, major_segs=24, minor_segs=8)
    add_sphere('LadleSoup', r=0.25, loc=(0, -0.265, 0.03), scale=(0.96, 0.16, 1.0), material=m_soup, parent=ladle, segs=22, rings=10)
    add_sphere('LadleDrip', r=0.05, loc=(0.14, -0.31, 0.22), scale=(0.8, 1.4, 0.8), material=m_soup, parent=ladle, segs=12, rings=8)
    add_sphere('LadleDrop', r=0.035, loc=(0.15, -0.45, 0.23), material=m_soup, parent=ladle, segs=10, rings=6)
    # copper rivets and a little engraved star
    for k in range(3):
        a = k / 3 * TAU + 0.5
        add_sphere(f'LadleRivet{k}', r=0.04, loc=(math.cos(a) * 0.25, -0.42, math.sin(a) * 0.25 + 0.03), material=m_copper_l, parent=ladle, segs=10, rings=6)
    star('LadleStar', 5, 0.07, 0.03, 0.03, loc=(0, -0.5, 0.33), rot=(-0.15, 0, 0), material=m_gold, parent=ladle)

    # ---------- head
    head = node('Head', body, loc=(0, 2.16, 0.12))
    add_sphere('Face', r=0.33, loc=(0, 0, 0.02), scale=(1.0, 1.12, 0.9), material=m_skin, parent=head, segs=28, rings=18)
    # cheekbones and chin
    add_sphere('Chin', r=0.13, loc=(0, -0.3, 0.14), scale=(1.15, 0.8, 0.85), material=m_skin, parent=head, segs=16, rings=10)
    for s in (-1, 1):
        add_sphere(f'Cheek{s}', r=0.105, loc=(s * 0.2, -0.09, 0.24), scale=(1.05, 0.82, 0.6), material=m_skin, parent=head, segs=16, rings=10)
        add_sphere(f'Blush{s}', r=0.07, loc=(s * 0.225, -0.105, 0.29), scale=(1.1, 0.68, 0.3), material=m_rose, parent=head, segs=14, rings=8)
    # long crooked nose
    tube('BrindleNose', [(0, 0.02, 0.3), (0, -0.06, 0.44), (0.03, -0.15, 0.5), (0.02, -0.2, 0.47)], radius=[0.075, 0.07, 0.06, 0.035], material=m_skin, parent=head, sides=12)
    add_sphere('NoseTip', r=0.072, loc=(0.02, -0.2, 0.47), material=m_skin_d, parent=head, segs=14, rings=10)
    add_sphere('NoseShine', r=0.028, loc=(-0.01, -0.145, 0.535), scale=(0.9, 0.9, 0.5), material=m_glint, parent=head, segs=8, rings=6)
    # yellow cat eyes (slanted) with vertical slit pupils
    for s in (-1, 1):
        add_sphere(f'Eye{s}', r=0.13, loc=(s * 0.145, 0.085, 0.255), scale=(1.12, 0.8, 0.4), material=m_eye, parent=head, segs=22, rings=12)
        add_sphere(f'Pupil{s}', r=0.05, loc=(s * 0.145, 0.085, 0.292), scale=(0.36, 1.5, 0.4), material=m_pupil, parent=head, segs=14, rings=10)
        add_sphere(f'Glint{s}', r=0.024, loc=(s * 0.145 + 0.04, 0.115, 0.315), scale=(0.9, 0.9, 0.4), material=m_glint, parent=head, segs=8, rings=6)
        # heavy arched brows
        tube(f'Brow{s}', [(s * 0.04, 0.24, 0.27), (s * 0.14, 0.275, 0.27), (s * 0.27, 0.22, 0.17)], radius=[0.036, 0.048, 0.03], material=m_hair_d, parent=head, sides=8)
        # lashes at the outer corner
        for k in range(2):
            tube(f'Lash{s}{k}', [(s * 0.24, 0.11 - k * 0.05, 0.22), (s * 0.31, 0.15 - k * 0.08, 0.18), (s * 0.36, 0.2 - k * 0.1, 0.13)], radius=[0.02, 0.014, 0.006], material=m_hair_d, parent=head, sides=6)
    # painted lips with a sly smile and a little tooth gap
    tube('UpperLip', [(-0.17, -0.19, 0.26), (-0.08, -0.165, 0.31), (0, -0.185, 0.325), (0.08, -0.165, 0.31), (0.17, -0.19, 0.26)], radius=[0.026, 0.036, 0.032, 0.036, 0.026], material=m_lip, parent=head, sides=8)
    tube('LowerLip', [(-0.15, -0.2, 0.265), (-0.07, -0.25, 0.3), (0, -0.265, 0.315), (0.07, -0.25, 0.3), (0.15, -0.2, 0.265)], radius=[0.028, 0.042, 0.048, 0.042, 0.028], material=m_lip, parent=head, sides=8)
    add_box('Teeth', (0.1, 0.04, 0.03), loc=(0.035, -0.207, 0.325), rot=(0.1, 0, -0.1), material=m_tooth, parent=head, bevel_w=0.012)
    add_sphere('Mole', r=0.025, loc=(0.23, -0.17, 0.245), material=m_hair_d, parent=head, segs=8, rings=6)
    # earrings
    for s in (-1, 1):
        add_sphere(f'Ear{s}', r=0.075, loc=(s * 0.32, 0.02, 0.02), scale=(0.55, 1.15, 0.9), material=m_skin, parent=head, segs=14, rings=10)
        add_torus(f'Earring{s}', major=0.07, minor=0.022, loc=(s * 0.34, -0.12, 0.03), material=m_gold, parent=head, major_segs=14, minor_segs=6)
        add_sphere(f'EarringBead{s}', r=0.04, loc=(s * 0.34, -0.19, 0.03), material=m_rose, parent=head, segs=10, rings=6)

    # ---------- wild hair tower
    add_sphere('HairBack', r=0.36, loc=(0, 0.16, -0.16), scale=(1.02, 1.05, 0.92), material=m_hair, parent=head, segs=24, rings=16)
    for s in (-1, 1):
        # side curls framing the face
        add_sphere(f'HairSide{s}', r=0.17, loc=(s * 0.3, 0.06, -0.04), scale=(0.85, 1.3, 0.95), material=m_hair, parent=head, segs=18, rings=12)
        tube(f'HairCurl{s}', [(s * 0.3, 0.12, 0.02), (s * 0.4, -0.05, 0.06), (s * 0.36, -0.24, 0.1), (s * 0.24, -0.34, 0.12)], radius=[0.095, 0.085, 0.07, 0.035], material=m_hair2, parent=head, sides=10)
        add_sphere(f'HairCurlTip{s}', r=0.07, loc=(s * 0.22, -0.36, 0.12), material=m_hair2, parent=head, segs=14, rings=10)
        # swept bangs across the forehead
        blade(f'Bang{s}', 0.44, 0.22, 0.1, m_hair_d, parent=head, origin=(s * 0.02, 0.29, 0.2), heading=s * 0.9, tilt=2.15, bend=0.1, subdiv=2)
    add_sphere('HairMid', r=0.31, loc=(-0.06, 0.5, -0.18), scale=(1.05, 0.95, 0.95), material=m_hair, parent=head, segs=22, rings=14)
    tube('HairSwoop', [(-0.28, 0.56, -0.08), (-0.12, 0.66, 0.0), (0.1, 0.62, 0.02), (0.25, 0.5, -0.04)], radius=[0.1, 0.115, 0.1, 0.06], material=m_hair2, parent=head, sides=10)
    add_sphere('HairBun', r=0.24, loc=(-0.02, 0.82, -0.22), scale=(1.05, 0.95, 1.0), material=m_hair, parent=head, segs=22, rings=14)
    add_sphere('HairBun2', r=0.15, loc=(0.15, 0.98, -0.24), material=m_hair2, parent=head, segs=18, rings=12)
    add_sphere('HairBun3', r=0.13, loc=(-0.2, 0.96, -0.2), material=m_hair2, parent=head, segs=18, rings=12)
    tube('HairSpire', [(0.02, 0.92, -0.22), (0.1, 1.12, -0.22), (0.26, 1.26, -0.2), (0.4, 1.3, -0.16)], radius=[0.17, 0.14, 0.095, 0.022], material=m_hair, parent=head, sides=10)
    tube('HairWisp', [(-0.1, 0.9, -0.24), (-0.26, 1.06, -0.22), (-0.4, 1.08, -0.18), (-0.46, 1.0, -0.14)], radius=[0.1, 0.075, 0.045, 0.014], material=m_hair_d, parent=head, sides=9)
    for k in range(3):
        add_sphere(f'HairBead{k}', r=0.055, loc=(-0.3 + k * 0.28, 0.99 + (k % 2) * 0.14, -0.14), material=m_gold, parent=head, segs=12, rings=8)
    # two knitting needles skewering the bun
    tube('Needle1', [(0.3, 0.48, -0.24), (0.36, 0.74, -0.22), (0.42, 1.02, -0.2), (0.5, 1.32, -0.18)], radius=[0.022, 0.024, 0.024, 0.012], material=m_gold, parent=head, sides=8)
    tube('Needle2', [(0.5, 0.52, -0.2), (0.44, 0.78, -0.22), (0.36, 1.02, -0.2), (0.24, 1.26, -0.18)], radius=[0.022, 0.024, 0.024, 0.012], material=m_gold, parent=head, sides=8)
    add_sphere('Needle1Cap', r=0.05, loc=(0.3, 0.46, -0.24), material=m_copper_l, parent=head, segs=12, rings=8)
    add_sphere('Needle2Cap', r=0.05, loc=(0.51, 0.5, -0.2), material=m_copper_l, parent=head, segs=12, rings=8)
    # pink yarn ball tucked in the bun
    lumpy('YarnBall', (0.11, 0.1, 0.11), (0.14, 0.88, -0.04), m_hair2, parent=head, seed=3, subdiv=2, rough=0.05)

    finish('brindle.glb', 'brindle',
           required=('BrindleRoot', 'Body', 'Head', 'ArmL', 'ArmR', 'Ladle'),
           keep_parents=('ArmR', 'Ladle', 'Head'),
           double_mats=('Brindle_Apron', 'Brindle_ApronShade'))
