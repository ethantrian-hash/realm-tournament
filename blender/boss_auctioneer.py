"""Realm Tournament boss: The Gilded Auctioneer, Master of the Night Auction (Blender 5.3 headless)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

TAU = math.tau
XY = PI / 2


def build_auctioneer():
    fresh()
    root = node('AuctioneerRoot')
    body = node('Body', root)

    m_coat = mat('Auct_Coat', '#241a50', roughness=0.42)
    m_coat_l = mat('Auct_CoatLight', '#3d2a7a', roughness=0.42)
    m_coat_d = mat('Auct_CoatDeep', '#181038', roughness=0.48)
    m_coat2 = mat('Auct_Waistcoat', '#47287e', roughness=0.4)
    m_feather = mat('Auct_Feather', '#3d2b6e', roughness=0.44)
    m_feather_l = mat('Auct_FeatherLight', '#6350a8', roughness=0.42)
    m_feather_d = mat('Auct_FeatherDeep', '#281a4c', roughness=0.5)
    m_gold = mat('Auct_Gold', '#ffd166', metallic=0.82, roughness=0.22)
    m_gold_d = mat('Auct_GoldDeep', '#c98a2e', metallic=0.78, roughness=0.28)
    m_gold_l = mat('Auct_GoldLight', '#ffe9a8', metallic=0.74, roughness=0.2)
    m_mask = mat('Auct_Mask', '#f4ecd9', roughness=0.34)
    m_mask_d = mat('Auct_MaskShade', '#d8cab0', roughness=0.42)
    m_dark = mat('Auct_Dark', '#0e0a1c', roughness=0.5)
    m_pupil = mat('Auct_Pupil', '#ffd166', roughness=0.2, emission='#ffc83a', emission_strength=1.7)
    m_glint = mat('Auct_Glint', '#fffbe8', roughness=0.15, emission='#fffbe8', emission_strength=0.8)
    m_red = mat('Auct_Crimson', '#9b1d3d', roughness=0.44)
    m_red_l = mat('Auct_CrimsonLight', '#cf3355', roughness=0.42)
    m_wood = mat('Auct_Wood', '#5b2b1e', roughness=0.48)
    m_wood_l = mat('Auct_WoodLight', '#7a3a25', roughness=0.4)
    m_white = mat('Auct_Wig', '#f1e8d4', roughness=0.5)
    m_white_d = mat('Auct_WigShade', '#d2c6ac', roughness=0.54)
    m_hat = mat('Auct_Hat', '#191338', roughness=0.46)
    m_plume = mat('Auct_Plume', '#b32650', roughness=0.44)
    m_plume_d = mat('Auct_PlumeDeep', '#7c1636', roughness=0.5)
    m_glass = mat('Auct_Metal', '#e8c46a', metallic=0.8, roughness=0.2)

    # ---------- long golden bird legs with cuffs and three-toed feet
    for s in (-1, 1):
        leg = node(f'Leg{s}', body, loc=(s * 0.24, 0.96, 0.0))
        tube(f'LegThigh{s}', [(0, 0.0, 0), (0, -0.22, 0.01), (0, -0.42, 0.02)], radius=[0.11, 0.09, 0.07], material=m_coat_d, parent=leg, sides=12)
        # feathered pantaloon puff at the top
        add_sphere(f'PantLoon{s}', r=0.2, loc=(0, -0.06, 0), scale=(0.95, 0.9, 0.95), material=m_coat2, parent=leg, segs=18, rings=12)
        add_torus(f'PantLoonCuff{s}', major=0.15, minor=0.035, loc=(0, -0.24, 0.01), rot=(PI / 2, 0, 0), material=m_gold, parent=leg, major_segs=16, minor_segs=6)
        add_sphere(f'Knee{s}', r=0.105, loc=(0, -0.44, 0.03), scale=(1.0, 0.95, 1.0), material=m_gold, parent=leg, segs=16, rings=10)
        tube(f'LegShin{s}', [(0, -0.46, 0.02), (0, -0.64, 0.03), (0, -0.82, 0.03)], radius=[0.06, 0.052, 0.055], material=m_gold, parent=leg, sides=12)
        add_torus(f'LegRing{s}', major=0.068, minor=0.024, loc=(0, -0.68, 0.03), rot=(PI / 2, 0, 0), material=m_red, parent=leg, major_segs=14, minor_segs=6)
        add_sphere(f'Ankle{s}', r=0.085, loc=(0, -0.85, 0.04), scale=(1.0, 0.8, 1.0), material=m_gold_d, parent=leg, segs=14, rings=10)
        add_sphere(f'Foot{s}', r=0.11, loc=(0, -0.9, 0.1), scale=(1.05, 0.6, 1.35), material=m_gold, parent=leg, segs=16, rings=10)
        for k in (-1, 0, 1):
            add_cone(f'Toe{s}{k}', 0.055, 0.3, loc=(k * 0.1, -0.925, 0.2 + (k == 0) * 0.1), rot=(PI / 2 + 0.05, 0, k * 0.35), material=m_gold_l, parent=leg, segs=8)
            add_sphere(f'ToeClaw{s}{k}', r=0.04, loc=(k * 0.11, -0.93, 0.34 + (k == 0) * 0.1), scale=(1, 0.8, 1.2), material=m_gold_d, parent=leg, segs=10, rings=6)
        add_cone(f'BackToe{s}', 0.045, 0.2, loc=(0, -0.92, -0.06), rot=(-PI / 2 - 0.2, 0, 0), material=m_gold_d, parent=leg, segs=8)

    # ---------- body: coat, waistcoat, buttons, watch chain, tails
    add_sphere('BodyBell', r=0.54, loc=(0, 1.44, 0), scale=(0.92, 1.12, 0.86), material=m_coat, parent=body, segs=28, rings=18)
    lathe('CoatSkirt', [(0.5, 0.9), (0.54, 0.96), (0.52, 1.08), (0.5, 1.24), (0.52, 1.44), (0.54, 1.62), (0.5, 1.78), (0.42, 1.92)], material=m_coat, parent=body, segs=26, sharp_deg=55)
    # waistcoat panel on the front
    arc_shell('Waistcoat', [(0.535, 1.06), (0.52, 1.22), (0.535, 1.4), (0.555, 1.58), (0.525, 1.74), (0.47, 1.88)], m_coat2, parent=body, arc=math.radians(118), center=PI / 2, segs=20, sharp_deg=70)
    arc_shell('WaistcoatTrim', [(0.545, 1.04), (0.53, 1.2), (0.545, 1.4), (0.565, 1.58), (0.535, 1.74), (0.48, 1.88)], m_gold_d, parent=body, arc=math.radians(122), center=PI / 2, segs=20, sharp_deg=70)
    for k in range(4):
        by = 1.24 + k * 0.16
        bz = 0.555 - abs(k - 1.5) * 0.022
        add_sphere(f'CoatButton{k}', r=0.055, loc=(0, by, bz), scale=(1, 1, 0.55), material=m_gold, parent=body, segs=14, rings=8)
    # pocket watch chain and gold watch
    pts = [(0.1, 1.34, 0.565), (0.2, 1.24, 0.535), (0.31, 1.28, 0.49), (0.4, 1.36, 0.44), (0.45, 1.42, 0.4)]
    tube('WatchChain', pts, radius=[0.02, 0.024, 0.024, 0.024, 0.02], material=m_gold_l, parent=body, sides=7)
    for k, (cx, cy, cz) in enumerate(pts[1:4]):
        add_sphere(f'ChainBead{k}', r=0.03, loc=(cx, cy, cz), material=m_gold, parent=body, segs=10, rings=6)
    add_cyl('Watch', 0.125, 0.125, 0.06, loc=(0.42, 1.24, 0.43), rot=(PI / 2 - 0.1, 0, 0.3), material=m_gold, parent=body, segs=18)
    add_cyl('WatchFace', 0.095, 0.095, 0.065, loc=(0.425, 1.245, 0.44), rot=(PI / 2 - 0.1, 0, 0.3), material=m_white, parent=body, segs=18)
    add_torus('WatchCrown', major=0.035, minor=0.018, loc=(0.44, 1.38, 0.44), rot=(0.2, 0, 0), material=m_gold_l, parent=body, major_segs=12, minor_segs=5)
    # back coat tails with feather tips
    tail_specs = [(-0.36, 0.5, -0.3, m_coat), (-0.18, 0.42, -0.36, m_coat2), (0.0, 0.38, -0.38, m_coat), (0.18, 0.42, -0.36, m_coat2), (0.36, 0.5, -0.3, m_coat)]
    for i, (tx, ty, tz, mt) in enumerate(tail_specs):
        blade(f'CoatTail{i}', 1.0, 0.3, 0.095, mt, parent=body, origin=(tx * 0.42, 0.98, -0.24), heading=tx * 1.1, tilt=2.86 - abs(tx) * 0.3, bend=-0.1, tip=0.06, subdiv=2)
        tipx = tx * 1.42
        blade(f'TailTip{i}', 0.36, 0.2, 0.06, m_feather_l if i % 2 else m_feather, parent=body, origin=(tipx, 0.36 + abs(tx) * 0.3, tz - 0.14), heading=tx * 1.4, tilt=2.6, bend=0.06, subdiv=2)
        add_sphere(f'TailGem{i}', r=0.05, loc=(tipx, 0.44 + abs(tx) * 0.3, tz - 0.08), material=m_gold, parent=body, segs=12, rings=8)

    # starched white collar ruff with pleated spikes
    lathe('CollarBase', [(0.34, 1.9), (0.4, 1.98), (0.38, 2.1), (0.3, 2.14), (0.24, 2.08)], material=m_white, parent=body, segs=24, sharp_deg=50)
    for i in range(12):
        a = i / 12 * TAU
        blade(f'CollarPleat{i}', 0.42 - (i % 2) * 0.06, 0.22, 0.06, m_white if i % 2 else m_white_d, parent=body, origin=(math.cos(a) * 0.34, 2.04, math.sin(a) * 0.34), heading=a, tilt=2.35, bend=0.16, tip=0.08, subdiv=2)
    add_torus('CollarGold', major=0.375, minor=0.03, loc=(0, 2.02, 0), rot=(PI / 2, 0, 0), material=m_gold, parent=body, major_segs=24, minor_segs=6)
    add_sphere('Cravat', r=0.15, loc=(0, 1.98, 0.36), scale=(1.15, 0.9, 0.55), material=m_red, parent=body, segs=16, rings=10)
    add_sphere('CravatGem', r=0.075, loc=(0, 2.0, 0.44), scale=(1.0, 1.1, 0.5), material=m_gold, parent=body, segs=14, rings=10)
    add_sphere('CravatGemCore', r=0.04, loc=(0, 2.0, 0.47), scale=(1.0, 1.1, 0.5), material=m_pupil, parent=body, segs=10, rings=6)

    # ---------- left wing arm and golden scales (rest pose set by the wrapper)
    armL = node('ArmL', body, loc=(-0.52, 1.68, 0.05))
    add_sphere('ShoulderL', r=0.24, loc=(0, 0.02, 0), scale=(1.12, 0.82, 0.95), material=m_feather, parent=armL, segs=20, rings=12)
    add_sphere('ShoulderTrimL', r=0.16, loc=(-0.08, 0.12, 0.02), scale=(1.1, 0.7, 0.95), material=m_feather_l, parent=armL, segs=16, rings=10)
    add_torus('ShoulderRingL', major=0.2, minor=0.04, loc=(-0.02, 0.08, 0.0), rot=(PI / 2 + 0.15, 0, -0.2), material=m_gold, parent=armL, major_segs=18, minor_segs=7)
    tube('ArmLTube', [(0, -0.02, 0), (-0.03, -0.3, 0), (-0.02, -0.62, 0.01), (0, -0.88, 0.02)], radius=[0.2, 0.17, 0.14, 0.11], material=m_feather, parent=armL, sides=12)
    for k in range(3):
        blade(f'ArmLFeather{k}', 0.52 - k * 0.05, 0.2, 0.06, m_feather_l if k % 2 else m_feather_d, parent=armL, origin=(-0.12 - k * 0.03, -0.2 - k * 0.16, -0.04), heading=-2.6, tilt=1.15, bend=0.1, subdiv=2)
    add_torus('ArmLCuff', major=0.115, minor=0.035, loc=(0, -0.86, 0.02), rot=(PI / 2, 0, 0), material=m_gold, parent=armL, major_segs=16, minor_segs=6)
    scales = node('Scales', armL, loc=(0, -0.98, 0.12))
    add_sphere('ScalesGrip', r=0.1, loc=(0, 0.06, 0.0), scale=(1.0, 0.85, 1.0), material=m_feather_l, parent=scales, segs=14, rings=10)
    tube('ScalesBeam', [(-0.46, 0.0, 0), (-0.2, 0.02, 0), (0, 0.03, 0), (0.2, 0.02, 0), (0.46, 0.0, 0)], radius=[0.04, 0.042, 0.05, 0.042, 0.04], material=m_gold, parent=scales, sides=9)
    add_sphere('ScalesFinial', r=0.075, loc=(0, 0.12, 0), scale=(0.8, 1.35, 0.8), material=m_gold_l, parent=scales, segs=14, rings=10)
    star('ScalesStar', 5, 0.085, 0.036, 0.035, loc=(0, 0.24, 0.0), material=m_gold, parent=scales)
    for s in (-1, 1):
        ax = s * 0.44
        add_sphere(f'ScalesTip{s}', r=0.06, loc=(ax, -0.01, 0), material=m_gold_l, parent=scales, segs=12, rings=8)
        for k in (-1, 1):
            tube(f'ScalesChain{s}{k}', [(ax + k * 0.05, -0.02, 0), (ax + k * 0.19, -0.2, 0), (ax + k * 0.26, -0.36, 0)], radius=[0.016, 0.016, 0.016], material=m_gold_d, parent=scales, sides=6)
        # little golden pan
        lathe(f'ScalesPan{s}', [(0.001, -0.42), (0.14, -0.41), (0.26, -0.34), (0.3, -0.28), (0.27, -0.28), (0.22, -0.33), (0.001, -0.36)], loc=(ax, 0, 0), material=m_gold, parent=scales, segs=20, sharp_deg=48)
        add_torus(f'ScalesPanRim{s}', major=0.292, minor=0.024, loc=(ax, -0.28, 0), rot=(PI / 2, 0, 0), material=m_gold_l, parent=scales, major_segs=20, minor_segs=6)
        # a tiny glowing memory or gem on each pan
        add_sphere(f'ScalesLot{s}', r=0.09, loc=(ax, -0.28, 0), scale=(1.0, 0.9, 1.0), material=m_pupil if s < 0 else m_red_l, parent=scales, segs=14, rings=10)

    # ---------- right wing arm and the terrible gavel (rest pose set by the wrapper)
    armR = node('ArmR', body, loc=(0.52, 1.68, 0.05))
    add_sphere('ShoulderR', r=0.24, loc=(0, 0.02, 0), scale=(1.12, 0.82, 0.95), material=m_feather, parent=armR, segs=20, rings=12)
    add_sphere('ShoulderTrimR', r=0.16, loc=(0.08, 0.12, 0.02), scale=(1.1, 0.7, 0.95), material=m_feather_l, parent=armR, segs=16, rings=10)
    add_torus('ShoulderRingR', major=0.2, minor=0.04, loc=(0.02, 0.08, 0.0), rot=(PI / 2 + 0.15, 0, 0.2), material=m_gold, parent=armR, major_segs=18, minor_segs=7)
    tube('ArmRTube', [(0, -0.02, 0), (0.03, -0.3, 0), (0.02, -0.62, 0.01), (0, -0.88, 0.02)], radius=[0.2, 0.17, 0.14, 0.11], material=m_feather, parent=armR, sides=12)
    for k in range(3):
        blade(f'ArmRFeather{k}', 0.52 - k * 0.05, 0.2, 0.06, m_feather_l if k % 2 else m_feather_d, parent=armR, origin=(0.12 + k * 0.03, -0.2 - k * 0.16, -0.04), heading=2.6, tilt=1.15, bend=0.1, subdiv=2)
    add_torus('ArmRCuff', major=0.115, minor=0.035, loc=(0, -0.86, 0.02), rot=(PI / 2, 0, 0), material=m_gold, parent=armR, major_segs=16, minor_segs=6)
    gavelArm = node('GavelArm', armR, loc=(0, -0.98, 0.1))
    add_sphere('GavelGrip', r=0.1, loc=(0, 0.05, 0.0), scale=(1.0, 0.88, 1.0), material=m_feather_l, parent=gavelArm, segs=14, rings=10)
    tube('GavelHandle', [(0, 0.08, 0.0), (0, -0.16, 0.0), (0, -0.44, 0.0), (0, -0.74, 0.0)], radius=[0.062, 0.056, 0.054, 0.062], material=m_wood, parent=gavelArm, sides=12)
    add_torus('GavelGripRing', major=0.066, minor=0.024, loc=(0, -0.58, 0), rot=(PI / 2, 0, 0), material=m_gold, parent=gavelArm, major_segs=14, minor_segs=6)
    add_sphere('GavelPommel', r=0.075, loc=(0, 0.12, 0), material=m_gold, parent=gavelArm, segs=14, rings=10)
    # mallet head: wooden barrel with gold bands and medallions
    add_cyl('GavelHead', 0.19, 0.19, 0.7, loc=(0, -0.82, 0), rot=(0, 0, PI / 2), material=m_wood_l, parent=gavelArm, segs=18, bevel_w=0.03)
    for s in (-1, 1):
        add_cyl(f'GavelBand{s}', 0.2, 0.2, 0.1, loc=(s * 0.22, -0.82, 0), rot=(0, 0, PI / 2), material=m_gold, parent=gavelArm, segs=18, bevel_w=0.02)
        add_cyl(f'GavelFace{s}', 0.185, 0.185, 0.06, loc=(s * 0.36, -0.82, 0), rot=(0, 0, PI / 2), material=m_gold_d, parent=gavelArm, segs=18, bevel_w=0.02)
        add_sphere(f'GavelStar{s}', r=0.085, loc=(s * 0.395, -0.82, 0), scale=(0.3, 1.0, 1.0), material=m_red_l, parent=gavelArm, segs=14, rings=10)
        add_sphere(f'GavelStarCore{s}', r=0.04, loc=(s * 0.415, -0.82, 0), scale=(0.3, 1.0, 1.0), material=m_gold_l, parent=gavelArm, segs=10, rings=6)
    add_torus('GavelCollar', major=0.105, minor=0.036, loc=(0, -0.68, 0), rot=(PI / 2, 0, 0), material=m_gold, parent=gavelArm, major_segs=16, minor_segs=6)
    # sound-block charm hanging from the handle
    tube('GavelCharmCord', [(0.05, -0.52, 0.06), (0.11, -0.6, 0.1), (0.13, -0.68, 0.1)], radius=[0.016, 0.016, 0.016], material=m_red, parent=gavelArm, sides=6)
    add_sphere('GavelCharm', r=0.055, loc=(0.13, -0.74, 0.1), material=m_gold, parent=gavelArm, segs=12, rings=8)

    # ---------- head
    head = node('Head', body, loc=(0, 2.42, 0.02))
    add_sphere('HeadFeathers', r=0.42, loc=(0, 0.04, -0.05), scale=(1.0, 0.96, 0.96), material=m_feather, parent=head, segs=28, rings=18)
    # feathered cheek ruffs
    for k in range(10):
        a = k / 10 * TAU
        blade(f'HeadRuff{k}', 0.36, 0.18, 0.065, m_feather_l if k % 2 else m_feather_d, parent=head, origin=(math.cos(a) * 0.34, 0.02 + math.sin(a) * 0.32, -0.08), heading=XY, tilt=-a, bend=0.1, subdiv=2)
    # white magistrate wig rolls at the sides
    for s in (-1, 1):
        for k in range(4):
            add_sphere(f'WigRoll{s}{k}', r=0.115 - k * 0.008, loc=(s * (0.37 + k * 0.012), 0.12 - k * 0.13, 0.04 - k * 0.02), scale=(0.9, 1.0, 1.12), material=m_white if k % 2 else m_white_d, parent=head, segs=18, rings=12)
        add_torus(f'WigTie{s}', major=0.07, minor=0.024, loc=(s * 0.38, -0.42, -0.04), rot=(0.2, 0, 0), material=m_red, parent=head, major_segs=14, minor_segs=6)
    # white mask face
    add_sphere('Mask', r=0.36, loc=(0, 0.03, 0.14), scale=(1.0, 1.07, 0.44), material=m_mask, parent=head, segs=28, rings=18)
    add_torus('MaskRim', major=0.355, minor=0.036, loc=(0, 0.03, 0.235), scale=(1.0, 1.06, 1.0), material=m_gold, parent=head, major_segs=28, minor_segs=7)
    star('MaskCrest', 5, 0.085, 0.036, 0.04, loc=(0, 0.29, 0.26), material=m_gold, parent=head)
    add_sphere('MaskCrestGem', r=0.04, loc=(0, 0.29, 0.295), material=m_red_l, parent=head, segs=12, rings=8)
    for s in (-1, 1):
        add_sphere(f'EyeHole{s}', r=0.1, loc=(s * 0.15, 0.1, 0.31), scale=(1.2, 0.86, 0.34), material=m_dark, parent=head, segs=20, rings=12)
        add_sphere(f'EyeGlow{s}', r=0.042, loc=(s * 0.145, 0.1, 0.345), scale=(1.0, 1.05, 0.4), material=m_pupil, parent=head, segs=14, rings=10)
        add_sphere(f'EyeGlint{s}', r=0.02, loc=(s * 0.145 + 0.025, 0.122, 0.36), scale=(0.9, 0.9, 0.4), material=m_glint, parent=head, segs=8, rings=6)
        # gold arched brows
        pts = [(s * 0.04, 0.245, 0.335), (s * 0.14, 0.285, 0.325), (s * 0.27, 0.235, 0.27), (s * 0.32, 0.17, 0.23)]
        tube(f'Brow{s}', pts, radius=[0.028, 0.04, 0.036, 0.02], material=m_gold, parent=head, sides=8)
        # painted cheek lines and rosy cheek star
        tube(f'CheekLine{s}', [(s * 0.22, 0.0, 0.31), (s * 0.27, -0.06, 0.285), (s * 0.3, -0.12, 0.24)], radius=[0.02, 0.026, 0.014], material=m_red_l, parent=head, sides=7)
        star(f'CheekStar{s}', 5, 0.055, 0.024, 0.03, loc=(s * 0.22, -0.11, 0.295), rot=(0, s * 0.35, 0), material=m_gold, parent=head)
    # crimson painted smile: center bar and upturned corners
    pts = [(-0.3, -0.09, 0.235), (-0.2, -0.14, 0.29), (-0.08, -0.165, 0.32), (0.08, -0.165, 0.32), (0.2, -0.14, 0.29), (0.3, -0.09, 0.235)]
    tube('MaskSmile', pts, radius=[0.026, 0.036, 0.04, 0.04, 0.036, 0.026], material=m_red, parent=head, sides=9)
    add_sphere('SmileTipL', r=0.045, loc=(-0.31, -0.08, 0.225), scale=(1.0, 1.0, 0.5), material=m_red_l, parent=head, segs=12, rings=8)
    add_sphere('SmileTipR', r=0.045, loc=(0.31, -0.08, 0.225), scale=(1.0, 1.0, 0.5), material=m_red_l, parent=head, segs=12, rings=8)
    # golden beak
    add_cone('BeakUpper', 0.155, 0.52, loc=(0, -0.02, 0.56), rot=(PI / 2 + 0.1, 0, 0), scale=(1.0, 1.0, 0.76), material=m_gold, parent=head, segs=12)
    add_cone('BeakLower', 0.105, 0.36, loc=(0, -0.125, 0.46), rot=(PI / 2 + 0.42, 0, 0), scale=(1.0, 1.0, 0.7), material=m_gold_l, parent=head, segs=10)
    tube('BeakRidge', [(0, 0.045, 0.45), (0, 0.0, 0.62), (0, -0.075, 0.79)], radius=[0.03, 0.026, 0.012], material=m_gold_l, parent=head, sides=7)
    # monocle (right eye) with chain
    add_torus('Monocle', major=0.125, minor=0.024, loc=(0.15, 0.1, 0.365), material=m_gold, parent=head, major_segs=20, minor_segs=6)
    tube('MonocleChain', [(0.25, 0.05, 0.33), (0.31, -0.06, 0.28), (0.32, -0.2, 0.22), (0.28, -0.3, 0.18)], radius=[0.014, 0.014, 0.014, 0.014], material=m_gold_l, parent=head, sides=6)
    # tall top hat with crimson band, gold buckle and sweeping plume
    cap = node('HatPivot', head, loc=(0.02, 0.36, -0.02), rot=(0.03, 0, -0.07))
    add_cyl('HatBrim', 0.5, 0.52, 0.075, loc=(0, 0.03, 0), material=m_hat, parent=cap, segs=26)
    add_torus('HatBrimCurlL', major=0.16, minor=0.038, loc=(-0.46, 0.07, 0.06), rot=(0.2, 0.3, 0.5), material=m_hat, parent=cap, major_segs=16, minor_segs=6)
    add_torus('HatBrimCurlR', major=0.16, minor=0.038, loc=(0.46, 0.07, 0.06), rot=(0.2, -0.3, -0.5), material=m_hat, parent=cap, major_segs=16, minor_segs=6)
    lathe('HatCrown', [(0.34, 0.06), (0.345, 0.2), (0.33, 0.5), (0.335, 0.76), (0.37, 0.82), (0.35, 0.86), (0.001, 0.87)], material=m_hat, parent=cap, segs=26, sharp_deg=50)
    add_torus('HatBand', major=0.35, minor=0.055, loc=(0, 0.2, 0), rot=(PI / 2, 0, 0), material=m_red, parent=cap, major_segs=26, minor_segs=8)
    add_box('HatBuckle', (0.18, 0.2, 0.06), loc=(0, 0.2, 0.36), material=m_gold, parent=cap, bevel_w=0.025)
    add_box('HatBuckleHole', (0.085, 0.1, 0.065), loc=(0, 0.2, 0.365), material=m_red_l, parent=cap, bevel_w=0.015)
    add_torus('HatTopRim', major=0.36, minor=0.03, loc=(0, 0.83, 0), rot=(PI / 2, 0, 0), material=m_gold_d, parent=cap, major_segs=26, minor_segs=6)
    # sweeping crimson plume with a gold spine
    tube('PlumeSpine', [(0.3, 0.26, 0.05), (0.56, 0.52, -0.04), (0.78, 0.86, -0.16), (0.82, 1.2, -0.3)], radius=[0.035, 0.04, 0.032, 0.012], material=m_gold, parent=cap, sides=8)
    for k in range(4):
        t = 0.2 + k * 0.2
        px = 0.3 + 0.52 * t
        py = 0.26 + 0.96 * t
        pz = 0.05 - 0.35 * t
        blade(f'PlumeFeather{k}', 0.5 - k * 0.05, 0.24 - k * 0.02, 0.055, m_plume if k % 2 else m_plume_d, parent=cap, origin=(px, py, pz), heading=1.1, tilt=1.35 - k * 0.12, bend=0.14, tip=0.05, subdiv=2)
    # second smaller plume on the left for balance
    blade('PlumeSide', 0.46, 0.2, 0.06, m_plume_d, parent=cap, origin=(-0.28, 0.24, -0.04), heading=-1.5, tilt=0.9, bend=-0.14, tip=0.04, subdiv=2)
    add_sphere('PlumeBrooch', r=0.085, loc=(0.31, 0.25, 0.09), scale=(1.0, 1.0, 0.6), material=m_gold, parent=cap, segs=14, rings=10)
    add_sphere('PlumeBroochGem', r=0.04, loc=(0.31, 0.25, 0.13), scale=(1.0, 1.0, 0.6), material=m_pupil, parent=cap, segs=10, rings=6)

    finish('auctioneer.glb', 'auctioneer',
           required=('AuctioneerRoot', 'Body', 'Head', 'ArmL', 'ArmR', 'GavelArm', 'Scales'),
           keep_parents=('Head', 'ArmL', 'ArmR', 'GavelArm', 'Scales', 'HatPivot'),
           double_mats=('Auct_Crimson', 'Auct_CrimsonLight', 'Auct_Plume', 'Auct_PlumeDeep', 'Auct_Waistcoat'))
