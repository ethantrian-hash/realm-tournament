"""Realm Tournament stage props: the witch's cauldron and the Great Organ (Blender 5.3 headless)."""
import sys, os, math, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

TAU = math.tau
XY = PI / 2


# ============================================================ CAULDRON
def build_cauldron():
    fresh()
    root = node('CauldronRoot')
    R = 1.45
    H = 1.25

    m_pot = mat('Cauldron_Pot', '#2e2c70', metallic=0.5, roughness=0.34)
    m_pot_l = mat('Cauldron_PotLight', '#4a489c', metallic=0.55, roughness=0.3)
    m_pot_d = mat('Cauldron_PotDeep', '#1b1848', metallic=0.45, roughness=0.42)
    m_trim = mat('Cauldron_Trim', '#c98a3a', metallic=0.72, roughness=0.26)
    m_trim_l = mat('Cauldron_TrimLight', '#f0b45a', metallic=0.76, roughness=0.22)
    m_trim_d = mat('Cauldron_TrimDeep', '#8a5a22', metallic=0.66, roughness=0.34)
    m_inner = mat('Cauldron_Inner', '#14101f', roughness=0.6)
    m_ember = mat('Cauldron_Ember', '#ff9b3a', roughness=0.3, emission='#ff7a1e', emission_strength=1.8)
    m_ember_y = mat('Cauldron_EmberGold', '#ffe16a', roughness=0.3, emission='#ffd23a', emission_strength=2.2)
    m_rivet = mat('Cauldron_Rivet', '#e8c46a', metallic=0.8, roughness=0.2)

    # ---------- heavy round-bellied pot
    prof = [(0.5, 0.22), (0.92, 0.26), (1.16, 0.4), (1.3, 0.62), (1.35, 0.86), (1.33, 1.06), (1.26, 1.22), (1.17, 1.3), (1.12, 1.34)]
    lathe('Pot', prof, material=m_pot, parent=root, segs=34, sharp_deg=52)
    # belly band with studs and embossed runes
    add_torus('BellyBand', major=1.355, minor=0.075, loc=(0, 0.78, 0), rot=(PI / 2, 0, 0), material=m_trim, parent=root, major_segs=34, minor_segs=8)
    for k in range(16):
        a = k / 16 * TAU
        add_sphere(f'BellyStud{k}', r=0.06, loc=(math.cos(a) * 1.42, 0.78, math.sin(a) * 1.42), scale=(1.0, 0.85, 1.0), material=m_rivet, parent=root, segs=10, rings=6)
    # thick rolled rim and dark inner wall
    add_torus('Rim', major=1.2, minor=0.095, loc=(0, 1.4, 0), rot=(PI / 2, 0, 0), material=m_pot_l, parent=root, major_segs=34, minor_segs=9)
    add_torus('RimGold', major=1.23, minor=0.042, loc=(0, 1.46, 0), rot=(PI / 2, 0, 0), material=m_trim, parent=root, major_segs=34, minor_segs=7)
    lathe('Inside', [(1.06, 1.36), (1.03, 1.12), (0.98, 0.82), (0.7, 0.6), (0.001, 0.56)], material=m_inner, parent=root, segs=30, sharp_deg=55)
    # embossed crest on the front and back
    for s, z in ((1, 1.0), (-1, -1.0)):
        add_sphere(f'CrestDisc{s}', r=0.36, loc=(0, 0.74, z * 1.24), scale=(1.0, 1.0, 0.34), material=m_trim_d, parent=root, segs=22, rings=14)
        add_torus(f'CrestRing{s}', major=0.33, minor=0.04, loc=(0, 0.74, z * 1.37), scale=(1.0, 1.0, 0.7), material=m_trim, parent=root, major_segs=24, minor_segs=7)
        star(f'CrestStar{s}', 5, 0.25, 0.105, 0.07, loc=(0, 0.74, z * 1.41), rot=(0, 0 if s > 0 else PI, 0), material=m_trim_l, parent=root)
        add_sphere(f'CrestGem{s}', r=0.07, loc=(0, 0.74, z * 1.45), scale=(1, 1, 0.5), material=m_ember_y, parent=root, segs=14, rings=8)
    # side scroll handles on heavy brackets
    for s in (-1, 1):
        add_sphere(f'BracketTop{s}', r=0.14, loc=(s * 1.29, 1.02, 0), scale=(0.8, 1, 1), material=m_pot_d, parent=root, segs=16, rings=10)
        add_sphere(f'BracketLow{s}', r=0.13, loc=(s * 1.33, 0.74, 0), scale=(0.8, 1, 1), material=m_pot_d, parent=root, segs=16, rings=10)
        add_torus(f'Handle{s}', major=0.3, minor=0.075, loc=(s * 1.56, 0.88, 0), rot=(0, s * PI / 2, 0), arc=PI, start=-PI / 2 if s < 0 else PI / 2, material=m_trim, parent=root, major_segs=22, minor_segs=9)
        add_torus(f'HandleBand{s}', major=0.305, minor=0.038, loc=(s * 1.58, 0.88, 0), rot=(0, s * PI / 2, 0), arc=PI, start=-PI / 2 if s < 0 else PI / 2, material=m_trim_l, parent=root, major_segs=22, minor_segs=6)
        # hanging little charm on each handle
        tube(f'HandleCharm{s}', [(s * 1.62, 0.68, 0), (s * 1.63, 0.58, 0.02), (s * 1.63, 0.5, 0.02)], radius=[0.022, 0.02, 0.02], material=m_trim, parent=root, sides=7)
        add_sphere(f'HandleCharmBead{s}', r=0.06, loc=(s * 1.63, 0.46, 0.02), material=m_trim_l, parent=root, segs=12, rings=8)
    # three clawed feet with brass talons
    for i in range(3):
        a = i / 3 * TAU + PI / 2
        fx, fz = math.cos(a), math.sin(a)
        pts = [(fx * 0.82, 0.42, fz * 0.82), (fx * 1.02, 0.28, fz * 1.02), (fx * 1.12, 0.14, fz * 1.12)]
        tube(f'Leg{i}', pts, radius=[0.24, 0.19, 0.16], material=m_pot_d, parent=root, sides=12)
        add_sphere(f'Foot{i}', r=0.21, loc=(fx * 1.1, 0.1, fz * 1.1), scale=(1.0, 0.68, 1.0), material=m_trim, parent=root, segs=16, rings=10)
        for k in (-1, 0, 1):
            ta = a + k * 0.5
            add_sphere(f'Claw{i}{k}', r=0.1, loc=(fx * 1.1 + math.cos(ta) * 0.22, 0.06, fz * 1.1 + math.sin(ta) * 0.22), scale=(1.15, 0.7, 1.0), material=m_trim_l, parent=root, segs=12, rings=8)
            px, pz = fx * 1.1 + math.cos(ta) * 0.28, fz * 1.1 + math.sin(ta) * 0.28
            tube(f'Talon{i}{k}', [(px, 0.075, pz), (px + math.cos(ta) * 0.15, 0.08, pz + math.sin(ta) * 0.15), (px + math.cos(ta) * 0.27, 0.035, pz + math.sin(ta) * 0.27)], radius=[0.075, 0.055, 0.012], material=m_trim_d, parent=root, sides=8)
    # embers and logs under the pot
    for k, (ex, ez, ry) in enumerate(((0.3, 0.12, 0.5), (-0.28, 0.18, -0.4), (0.02, -0.3, 1.2))):
        add_cyl(f'Log{k}', 0.075, 0.085, 0.56, loc=(ex, 0.07, ez), rot=(PI / 2, 0, ry), material=m_pot_d, parent=root, segs=9)
    for k in range(5):
        a = k * 1.9
        add_sphere(f'Coal{k}', r=0.11, loc=(math.cos(a) * 0.36, 0.09, math.sin(a) * 0.36), scale=(1.1, 0.7, 1.0), material=m_ember if k % 2 else m_ember_y, parent=root, segs=12, rings=8)

    finish('cauldron.glb', 'cauldron', required=('CauldronRoot', 'Pot'))


# ============================================================ GREAT ORGAN
def build_organ():
    fresh()
    root = node('OrganRoot')

    m_wood = mat('Organ_Wood', '#2a1a44', roughness=0.4)
    m_wood_l = mat('Organ_WoodLight', '#46285e', roughness=0.38)
    m_wood_d = mat('Organ_WoodDeep', '#1a0f30', roughness=0.48)
    m_bone = mat('Organ_Bone', '#e9ddc4', roughness=0.36)
    m_bone_d = mat('Organ_BoneShade', '#c9bb9c', roughness=0.42)
    m_steel = mat('Organ_Steel', '#bcb3d8', metallic=0.62, roughness=0.28)
    m_steel_d = mat('Organ_SteelDeep', '#7c72a8', metallic=0.58, roughness=0.34)
    m_gold = mat('Organ_Gold', '#ffd166', metallic=0.8, roughness=0.24)
    m_gold_d = mat('Organ_GoldDeep', '#b9873a', metallic=0.74, roughness=0.3)
    m_dark = mat('Organ_Dark', '#100a28', roughness=0.5)
    m_candle = mat('Organ_Wax', '#f6ecd2', roughness=0.46)
    m_flame = mat('Organ_Flame', '#ffd36b', roughness=0.3, emission='#ffb83e', emission_strength=2.4)
    m_key = mat('Organ_Key', '#fff3dc', roughness=0.3)
    m_key_d = mat('Organ_KeyDark', '#3b2a52', roughness=0.36)
    m_glow = mat('Organ_PipeGlow', '#8b6bff', roughness=0.3, emission='#8b6bff', emission_strength=0.55)
    m_red = mat('Organ_Velvet', '#7a1f44', roughness=0.56)

    # ---------- back wall with panelled bays and gothic tracery
    add_box('BackWall', (15.0, 8.6, 0.6), loc=(0, 4.3, -0.4), material=m_wood, parent=root, bevel_w=0.06)
    add_box('RailTop', (15.3, 0.5, 0.95), loc=(0, 8.52, -0.3), material=m_wood_l, parent=root, bevel_w=0.06)
    add_box('RailBottom', (15.3, 0.42, 0.95), loc=(0, 0.24, -0.3), material=m_wood_l, parent=root, bevel_w=0.06)
    add_box('RailGoldTop', (15.0, 0.1, 0.12), loc=(0, 8.8, 0.16), material=m_gold, parent=root, bevel_w=0.03)
    add_box('RailGoldLow', (15.0, 0.1, 0.12), loc=(0, 0.46, 0.16), material=m_gold, parent=root, bevel_w=0.03)
    for k in range(6):
        vx = -6.25 + k * 2.5
        add_box(f'Pilaster{k}', (0.42, 8.0, 0.3), loc=(vx, 4.42, -0.06), material=m_wood_l, parent=root, bevel_w=0.05)
        add_box(f'PilasterCap{k}', (0.62, 0.3, 0.42), loc=(vx, 8.2, -0.02), material=m_gold_d, parent=root, bevel_w=0.05)
        add_box(f'PilasterBase{k}', (0.6, 0.26, 0.42), loc=(vx, 0.6, -0.02), material=m_gold_d, parent=root, bevel_w=0.05)
        star(f'PilasterStar{k}', 4, 0.14, 0.06, 0.05, loc=(vx, 8.2, 0.21), material=m_gold, parent=root)
    # gothic pointed arches in each bay behind the pipes
    for k in range(5):
        cx = -5.0 + k * 2.5
        for s in (-1, 1):
            pts = [(cx + s * 1.05, 0.8, -0.04), (cx + s * 1.05, 5.6, -0.04), (cx + s * 0.86, 6.6, -0.04), (cx + s * 0.42, 7.3, -0.04), (cx, 7.55, -0.04)]
            tube(f'Arch{k}{s}', pts, radius=[0.11, 0.11, 0.1, 0.09, 0.085], material=m_gold_d if k % 2 else m_wood_l, parent=root, sides=8)
        add_sphere(f'ArchKeystone{k}', r=0.16, loc=(cx, 7.56, -0.02), scale=(1.0, 1.15, 0.7), material=m_gold, parent=root, segs=14, rings=10)
        add_sphere(f'ArchGem{k}', r=0.075, loc=(cx, 7.56, 0.1), scale=(1, 1, 0.5), material=m_glow, parent=root, segs=12, rings=8)

    # ---------- thirteen towering pipes in three ranks
    heights = [5.6, 6.6, 4.8, 7.5, 5.9, 8.1, 6.3, 7.0, 5.2, 6.7, 4.6, 5.8, 7.3]
    for i, h in enumerate(heights):
        x = -5.4 + i * 0.9
        pipe = node(f'Pipe{i}', root, loc=(x, 0.9, 0.15))
        big = i in (3, 5, 7, 9)
        mt = m_steel if i % 3 == 1 else m_bone
        mt_d = m_steel_d if i % 3 == 1 else m_bone_d
        # flared foot, body, collar, lip, crown
        lathe(f'PipeFoot{i}', [(0.4, 0.0), (0.4, 0.1), (0.33, 0.22), (0.29, 0.36), (0.26, 0.4)], material=mt_d, parent=pipe, segs=18, sharp_deg=50)
        add_cyl(f'PipeBody{i}', 0.25, 0.285, h, loc=(0, 0.36 + h / 2, 0), material=mt, parent=pipe, segs=18, bevel_w=0.02)
        add_torus(f'PipeBandLow{i}', major=0.3, minor=0.055, loc=(0, 0.36 + h * 0.16, 0), rot=(PI / 2, 0, 0), material=m_gold, parent=pipe, major_segs=20, minor_segs=7)
        add_torus(f'PipeBandMid{i}', major=0.275, minor=0.042, loc=(0, 0.36 + h * 0.62, 0), rot=(PI / 2, 0, 0), material=m_gold_d, parent=pipe, major_segs=20, minor_segs=6)
        add_cyl(f'PipeCollar{i}', 0.305, 0.305, 0.22, loc=(0, 0.36 + h - 0.5, 0), material=m_gold, parent=pipe, segs=18, bevel_w=0.03)
        lathe(f'PipeCrown{i}', [(0.27, 0.36 + h), (0.3, 0.36 + h + 0.1), (0.22, 0.36 + h + 0.26), (0.001, 0.36 + h + 0.42)], material=mt_d, parent=pipe, segs=18, sharp_deg=50)
        # the mouth of the pipe: dark slot with two brass lips
        add_box(f'PipeMouth{i}', (0.25, 0.42, 0.12), loc=(0, 0.36 + h * 0.42, 0.245), material=m_dark, parent=pipe, bevel_w=0.03)
        add_box(f'PipeLipUp{i}', (0.3, 0.075, 0.14), loc=(0, 0.36 + h * 0.42 + 0.24, 0.255), rot=(-0.35, 0, 0), material=m_gold, parent=pipe, bevel_w=0.02)
        add_box(f'PipeLipLow{i}', (0.3, 0.075, 0.14), loc=(0, 0.36 + h * 0.42 - 0.21, 0.27), rot=(0.5, 0, 0), material=m_gold, parent=pipe, bevel_w=0.02)
        star(f'PipeStar{i}', 5, 0.095, 0.04, 0.045, loc=(0, 0.36 + h * 0.28, 0.3), material=m_gold if big else m_gold_d, parent=pipe)
        if big:
            add_sphere(f'PipeJewel{i}', r=0.065, loc=(0, 0.36 + h * 0.16, 0.34), scale=(1, 1, 0.5), material=m_glow, parent=pipe, segs=12, rings=8)
    # lower rank of short glowing pipes in front of the tall ones
    for k in range(8):
        x = -4.9 + k * 1.4
        if -0.9 < x < 0.9:
            continue
        h = 2.2 + (k % 3) * 0.4
        add_cyl(f'SmallPipe{k}', 0.14, 0.16, h, loc=(x, 1.1 + h / 2, 0.5), material=m_steel, parent=root, segs=14, bevel_w=0.015)
        add_torus(f'SmallPipeBand{k}', major=0.165, minor=0.035, loc=(x, 1.1 + 0.36, 0.5), rot=(PI / 2, 0, 0), material=m_gold, parent=root, major_segs=16, minor_segs=6)
        lathe(f'SmallPipeCrown{k}', [(0.15, 1.1 + h), (0.17, 1.1 + h + 0.08), (0.12, 1.1 + h + 0.2), (0.001, 1.1 + h + 0.3)], loc=(x, 0, 0.5), material=m_steel_d, parent=root, segs=14, sharp_deg=50)

    # ---------- central rose window emblem above the console
    add_sphere('RoseDisc', r=0.8, loc=(0, 6.9, 0.02), scale=(1.0, 1.0, 0.22), material=m_wood_d, parent=root, segs=28, rings=16)
    add_torus('RoseRim', major=0.8, minor=0.09, loc=(0, 6.9, 0.08), material=m_gold, parent=root, major_segs=30, minor_segs=8)
    add_torus('RoseRimInner', major=0.5, minor=0.055, loc=(0, 6.9, 0.11), material=m_gold_d, parent=root, major_segs=24, minor_segs=7)
    star('RoseStar', 8, 0.44, 0.2, 0.08, loc=(0, 6.9, 0.15), material=m_gold_d, parent=root)
    add_sphere('RoseCore', r=0.17, loc=(0, 6.9, 0.17), scale=(1, 1, 0.55), material=m_glow, parent=root, segs=18, rings=12)
    for k in range(8):
        a = k / 8 * TAU
        add_sphere(f'RosePetal{k}', r=0.1, loc=(math.cos(a) * 0.65, 6.9 + math.sin(a) * 0.65, 0.14), scale=(1.0, 1.0, 0.5), material=m_glow if k % 2 else m_steel, parent=root, segs=12, rings=8)

    # ---------- carved console with twin manuals and stop knobs
    cons = node('Console', root, loc=(0, 0, 1.15))
    add_box('ConsoleBody', (4.9, 1.0, 1.05), loc=(0, 0.52, 0), material=m_wood_l, parent=cons, bevel_w=0.08)
    add_box('ConsoleDeck', (5.2, 0.16, 1.28), loc=(0, 1.08, 0.02), material=m_wood_d, parent=cons, bevel_w=0.06)
    add_box('ConsoleGold', (5.0, 0.07, 1.12), loc=(0, 0.98, 0), material=m_gold, parent=cons, bevel_w=0.025)
    add_box('ConsoleSkirt', (4.2, 0.5, 0.7), loc=(0, 0.2, -0.05), material=m_wood, parent=cons, bevel_w=0.05)
    for s, cname in ((-1, 'CandelabraL'), (1, 'CandelabraR')):
        # carved side panels with a gold star each
        add_box(f'ConsoleWing{s}', (0.9, 1.25, 0.9), loc=(s * 2.9, 0.66, -0.04), material=m_wood_l, parent=cons, bevel_w=0.08)
        add_box(f'ConsoleWingCap{s}', (1.05, 0.14, 1.06), loc=(s * 2.9, 1.34, -0.04), material=m_gold_d, parent=cons, bevel_w=0.05)
        star(f'ConsoleWingStar{s}', 5, 0.24, 0.1, 0.06, loc=(s * 2.9, 0.72, 0.43), material=m_gold, parent=cons)
        add_sphere(f'ConsoleWingGem{s}', r=0.06, loc=(s * 2.9, 0.72, 0.48), material=m_glow, parent=cons, segs=12, rings=8)
    # twin keyboards with white and dark keys
    for r in range(2):
        ky = 1.2 + r * 0.2
        kz = 0.24 + r * 0.16
        add_box(f'ManualBase{r}', (3.5, 0.1, 0.6), loc=(0, ky, kz), rot=(-0.14, 0, 0), material=m_wood_d, parent=cons, bevel_w=0.03)
        for i in range(17):
            add_box(f'Key{r}_{i}', (0.155, 0.075, 0.46), loc=(-1.6 + i * 0.2, ky + 0.08, kz + 0.04), rot=(-0.14, 0, 0), material=m_key, parent=cons, bevel_w=0.02)
        for i in range(16):
            if i % 7 in (2, 6):
                continue
            add_box(f'Sharp{r}_{i}', (0.085, 0.09, 0.26), loc=(-1.5 + i * 0.2, ky + 0.13, kz - 0.08), rot=(-0.14, 0, 0), material=m_key_d, parent=cons, bevel_w=0.02)
    # stop knobs in two rows on the console front
    for r in range(2):
        for i in range(9):
            kx = -1.8 + i * 0.45
            add_cyl(f'Stop{r}_{i}', 0.085, 0.085, 0.12, loc=(kx, 0.72 - r * 0.24, 0.56), rot=(PI / 2, 0, 0), material=m_candle, parent=cons, segs=14, bevel_w=0.02)
            add_cyl(f'StopCap{r}_{i}', 0.055, 0.055, 0.13, loc=(kx, 0.72 - r * 0.24, 0.575), rot=(PI / 2, 0, 0), material=m_gold if (i + r) % 3 else m_glow, parent=cons, segs=12)
    # a little open score book on the music stand
    add_box('ScoreStand', (1.9, 0.08, 0.5), loc=(0, 1.62, 0.5), rot=(-0.5, 0, 0), material=m_wood_d, parent=cons, bevel_w=0.03)
    for s in (-1, 1):
        add_box(f'ScorePage{s}', (0.86, 0.05, 0.42), loc=(s * 0.44, 1.67, 0.52), rot=(-0.5, 0, s * 0.06), material=m_bone, parent=cons, bevel_w=0.02)
        for k in range(4):
            add_box(f'ScoreLine{s}{k}', (0.7, 0.012, 0.018), loc=(s * 0.44, 1.69 + k * 0.022 * 0.5, 0.55 - k * 0.05), rot=(-0.5, 0, s * 0.06), material=m_dark, parent=cons, bevel_w=0.004)
    add_box('ScoreSpine', (0.1, 0.1, 0.46), loc=(0, 1.67, 0.5), rot=(-0.5, 0, 0), material=m_red, parent=cons, bevel_w=0.02)

    # ---------- tall candelabra on both sides with wax candles and golden flames
    for s, cname in ((-1, 'CandelabraL'), (1, 'CandelabraR')):
        add_cyl(f'{cname}_Post', 0.11, 0.16, 2.6, loc=(s * 6.0, 1.3, 1.2), material=m_wood_l, parent=root, segs=12, bevel_w=0.02)
        add_sphere(f'{cname}_Base', r=0.32, loc=(s * 6.0, 0.14, 1.2), scale=(1.0, 0.5, 1.0), material=m_gold_d, parent=root, segs=18, rings=10)
        add_sphere(f'{cname}_Knob', r=0.17, loc=(s * 6.0, 1.3, 1.2), material=m_gold, parent=root, segs=16, rings=10)
        add_box(f'{cname}_Arm', (1.5, 0.12, 0.14), loc=(s * 6.0, 2.6, 1.2), material=m_gold_d, parent=root, bevel_w=0.04)
        for i in (-1, 0, 1):
            cx = s * 6.0 + i * 0.62
            cy = 2.66 + (0.12 if i == 0 else 0.0)
            add_cyl(f'{cname}_Dish{i}', 0.17, 0.09, 0.1, loc=(cx, cy, 1.2), material=m_gold, parent=root, segs=14, bevel_w=0.02)
            add_cyl(f'{cname}_Candle{i}', 0.05, 0.062, 0.36, loc=(cx, cy + 0.22, 1.2), material=m_candle, parent=root, segs=12)
            add_sphere(f'{cname}_Drip{i}', r=0.06, loc=(cx + 0.045, cy + 0.16, 1.22), scale=(0.7, 1.6, 0.7), material=m_candle, parent=root, segs=10, rings=6)
            lathe(f'{cname}_Flame{i}', [(0.001, 0.0), (0.065, 0.04), (0.075, 0.12), (0.045, 0.24), (0.015, 0.36), (0.001, 0.44)], loc=(cx, cy + 0.38, 1.2), material=m_flame, parent=root, segs=12, sharp_deg=55)
        # keep the candelabra cluster as a named node for the wrapper glow sprites
        node(cname, root, loc=(s * 6.0, 3.0, 1.25))

    # ---------- velvet swags draped along the top rail between the pilasters
    for k in range(5):
        cx = -5.0 + k * 2.5
        pts = []
        for j in range(11):
            t = j / 10.0
            pts.append((cx - 1.05 + t * 2.1, 8.3 - 0.55 * math.sin(t * PI) - 0.18 * math.sin(t * TAU) ** 2, 0.24 + 0.08 * math.sin(t * PI)))
        tube(f'Swag{k}', pts, radius=[0.15, 0.17, 0.19, 0.2, 0.21, 0.21, 0.21, 0.2, 0.19, 0.17, 0.15], material=m_red, parent=root, sides=10, scale=(1.0, 1.0, 0.58))
        add_sphere(f'SwagTasselL{k}', r=0.14, loc=(cx - 1.02, 8.12, 0.3), scale=(0.7, 1.35, 0.7), material=m_gold, parent=root, segs=14, rings=10)
        add_sphere(f'SwagTasselR{k}', r=0.14, loc=(cx + 1.02, 8.12, 0.3), scale=(0.7, 1.35, 0.7), material=m_gold, parent=root, segs=14, rings=10)

    finish('organ.glb', 'organ', required=('OrganRoot', 'CandelabraL', 'CandelabraR'), keep_parents=('CandelabraL', 'CandelabraR', 'Console'),
           double_mats=('Organ_Velvet',))


if __name__ == '__main__':
    ok = []
    for fn, nm in ((build_cauldron, 'cauldron'), (build_organ, 'organ')):
        try:
            fn()
            ok.append(nm)
        except Exception:
            print(f'FAILED {nm}')
            traceback.print_exc()
    print('STAGE_DONE ok=' + ','.join(ok))
