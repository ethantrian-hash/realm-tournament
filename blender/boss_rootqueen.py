"""Realm Tournament boss: The Root Queen (Blender 5.3 headless)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

TAU = math.tau
XY = PI / 2


def build_rootqueen():
    fresh()
    root = node('RootQueenRoot')
    body = node('Body', root)
    vines = node('Vines', body)

    m_bark = mat('Queen_Bark', '#3b294d', roughness=0.44)
    m_bark_l = mat('Queen_BarkLight', '#5e4478', roughness=0.42)
    m_bark_d = mat('Queen_BarkDeep', '#261a36', roughness=0.5)
    m_skin = mat('Queen_Skin', '#7c9b57', roughness=0.4)
    m_skin_l = mat('Queen_SkinLight', '#a5c474', roughness=0.42)
    m_leaf = mat('Queen_Leaf', '#4d9b4d', roughness=0.38)
    m_leaf_d = mat('Queen_LeafDeep', '#2f6d42', roughness=0.46)
    m_leaf_l = mat('Queen_LeafLight', '#86c95c', roughness=0.38)
    m_violet = mat('Queen_Violet', '#7d49b8', roughness=0.38)
    m_violet_l = mat('Queen_VioletLight', '#a26ade', roughness=0.36)
    m_petal = mat('Queen_Petal', '#c9233f', roughness=0.32, emission='#7a1024', emission_strength=0.08)
    m_petal_d = mat('Queen_PetalDeep', '#8f1636', roughness=0.38)
    m_petal_l = mat('Queen_PetalLight', '#ff5d6a', roughness=0.32)
    m_acid = mat('Queen_Acid', '#c4ff4a', roughness=0.22, emission='#b8ff38', emission_strength=0.95)
    m_pupil = mat('Queen_Pupil', '#10200a', roughness=0.16)
    m_glint = mat('Queen_Glint', '#fffbe8', roughness=0.15, emission='#fffbe8', emission_strength=0.8)
    m_gold = mat('Queen_Gold', '#ffd166', metallic=0.76, roughness=0.24)
    m_copper = mat('Queen_Copper', '#b8653a', metallic=0.58, roughness=0.3)
    m_soil = mat('Queen_Soil', '#3a2318', roughness=0.7)
    m_mouth = mat('Queen_Mouth', '#3b2038', roughness=0.48)

    # ---------- grand root skirt: bark core, big leaves, curling roots
    lathe('SkirtCore', [(0.5, 0.02), (0.62, 0.16), (0.56, 0.42), (0.46, 0.78), (0.4, 1.08), (0.36, 1.3)], material=m_bark_d, parent=body, segs=20, sharp_deg=55)
    leaf_specs = [(0, m_violet, 1.0), (0.9, m_leaf, 0.92), (1.8, m_leaf_d, 1.05), (2.7, m_leaf, 0.98), (3.6, m_violet_l, 1.0), (4.5, m_leaf, 0.9), (5.4, m_violet, 1.06)]
    for i, (a, mt, ln) in enumerate(leaf_specs):
        ox, oz = math.cos(a) * 0.3, math.sin(a) * 0.3
        # big blade drooping outward to the ground
        blade(f'SkirtLeaf{i}', 1.34 * ln, 0.62, 0.11, mt, parent=body, origin=(ox, 1.14, oz), heading=a, tilt=2.62 - 0.06 * (i % 2), bend=0.16, tip=0.1, subdiv=2)
        tipx, tipz = math.cos(a) * 1.06, math.sin(a) * 1.06
        add_sphere(f'SkirtLeafTip{i}', r=0.14, loc=(tipx, 0.16, tipz), scale=(1.0, 0.45, 1.25), material=mt if mt != m_leaf_d else m_leaf, parent=body, segs=14, rings=8)
        # pale vein ridge
        mx, mz = math.cos(a) * 0.66, math.sin(a) * 0.66
        tube(f'SkirtVein{i}', [(ox * 0.8, 1.1, oz * 0.8), (mx, 0.62, mz), (tipx * 0.9, 0.24, tipz * 0.9)], radius=[0.055, 0.045, 0.03], material=m_leaf_l if mt in (m_leaf, m_leaf_d) else m_petal_l, parent=body, sides=7)
        # curl of the leaf tip on the ground
        tube(f'SkirtCurl{i}', [(tipx, 0.15, tipz), (tipx * 1.12, 0.07, tipz * 1.12), (tipx * 1.2 + math.sin(a + 1.5) * 0.12, 0.05, tipz * 1.2 + math.cos(a + 1.5) * 0.12)], radius=[0.035, 0.028, 0.01], material=m_leaf_d, parent=body, sides=7)
    # smaller violet under-leaves filling the gaps
    for i in range(7):
        a = i / 7 * TAU + 0.5
        blade(f'UnderLeaf{i}', 0.9, 0.44, 0.09, m_leaf_d if i % 2 else m_violet, parent=body, origin=(math.cos(a) * 0.2, 0.9, math.sin(a) * 0.2), heading=a + 0.42, tilt=2.5, bend=0.12, tip=0.08, subdiv=2)
    # root feet gripping the ground
    for i in range(5):
        a = i / 5 * TAU + 0.5
        tube(f'RootFoot{i}', [(math.cos(a) * 0.3, 0.56, math.sin(a) * 0.3), (math.cos(a) * 0.64, 0.3, math.sin(a) * 0.64), (math.cos(a) * 0.86, 0.1, math.sin(a) * 0.86), (math.cos(a + 0.35) * 0.98, 0.05, math.sin(a + 0.35) * 0.98)],
             radius=[0.14, 0.11, 0.075, 0.025], material=m_bark, parent=body, sides=10)
        add_sphere(f'RootKnuckle{i}', r=0.13, loc=(math.cos(a) * 0.62, 0.32, math.sin(a) * 0.62), scale=(1.1, 0.8, 1.05), material=m_bark_l, parent=body, segs=14, rings=8)
    # little glowing mushrooms nested in the skirt
    for i, (mx, my, mz) in enumerate(((0.62, 0.3, 0.5), (-0.7, 0.22, 0.34), (0.14, 0.24, -0.78))):
        add_cyl(f'MushStem{i}', 0.035, 0.05, 0.2, loc=(mx, my, mz), material=m_skin_l, parent=body, segs=8)
        add_sphere(f'MushCap{i}', r=0.12, loc=(mx, my + 0.1, mz), scale=(1.0, 0.55, 1.0), material=m_petal_l if i == 0 else m_violet_l, parent=body, segs=14, rings=8)

    # ---------- bodice: twisted bark with gold belt and mossy trim
    lathe('Bodice', [(0.37, 1.24), (0.35, 1.5), (0.33, 1.76), (0.36, 1.96), (0.4, 2.1), (0.34, 2.24), (0.26, 2.34)], material=m_bark, parent=body, segs=24, sharp_deg=55)
    for k in range(3):
        pts = []
        for j in range(19):
            t = j / 18.0
            a = k * TAU / 3 + t * TAU * 0.55
            rr = 0.39 + 0.04 * math.cos(t * 13)
            pts.append((math.cos(a) * rr, 1.3 + t * 0.9, math.sin(a) * rr))
        tube(f'BodiceVine{k}', pts, radius=[0.04] + [0.034] * 17 + [0.02], material=m_bark_l if k % 2 else m_leaf_d, parent=body, sides=7)
    add_torus('Belt', major=0.385, minor=0.06, loc=(0, 1.3, 0), rot=(PI / 2, 0, 0), material=m_gold, parent=body, major_segs=26, minor_segs=8)
    add_sphere('BeltGem', r=0.095, loc=(0, 1.3, 0.38), scale=(1.0, 1.1, 0.5), material=m_acid, parent=body, segs=16, rings=10)
    add_torus('BeltGemRim', major=0.105, minor=0.028, loc=(0, 1.3, 0.395), scale=(1.0, 1.1, 0.6), material=m_gold, parent=body, major_segs=18, minor_segs=6)
    # leaf mantle around the shoulders (two tiers)
    for i in range(11):
        a = i / 11 * TAU
        mt = (m_leaf, m_violet, m_leaf_d, m_violet_l)[i % 4]
        blade(f'MantleTop{i}', 0.92, 0.44, 0.09, mt, parent=body, origin=(math.cos(a) * 0.3, 2.2, math.sin(a) * 0.3), heading=a, tilt=2.2, bend=0.16, tip=0.06, subdiv=2)
    for i in range(9):
        a = i / 9 * TAU + 0.3
        mt = (m_violet, m_leaf, m_violet_l)[i % 3]
        blade(f'MantleLow{i}', 0.72, 0.36, 0.08, mt, parent=body, origin=(math.cos(a) * 0.33, 2.08, math.sin(a) * 0.33), heading=a + 0.16, tilt=2.55, bend=0.12, tip=0.05, subdiv=2)
    add_torus('MantleBraid', major=0.33, minor=0.055, loc=(0, 2.23, 0), rot=(PI / 2, 0, 0), material=m_gold, parent=body, major_segs=22, minor_segs=7)
    # spiky crown collar behind the neck
    for i in range(7):
        a = -PI / 2 + (i - 3) * 0.34
        blade(f'CollarSpike{i}', 0.52 - abs(i - 3) * 0.05, 0.2, 0.07, m_bark_l if i % 2 else m_bark_d, parent=body, origin=(math.cos(a) * 0.26, 2.26, math.sin(a) * 0.26), heading=a, tilt=-0.5, bend=0.08, subdiv=2)

    # ---------- seedling pot she shelters (child of Body, static)
    pot = node('SeedlingPot', body, loc=(0, 1.42, 0.48))
    lathe('PotBody', [(0.13, -0.2), (0.2, -0.17), (0.25, 0.0), (0.245, 0.14), (0.22, 0.18)], material=m_copper, parent=pot, segs=20, sharp_deg=50)
    add_torus('PotRim', major=0.235, minor=0.04, loc=(0, 0.18, 0), rot=(PI / 2, 0, 0), material=m_gold, parent=pot, major_segs=20, minor_segs=7)
    add_cyl('PotSoil', 0.205, 0.205, 0.05, loc=(0, 0.185, 0), material=m_soil, parent=pot, segs=18)
    add_torus('PotBand', major=0.235, minor=0.028, loc=(0, 0.02, 0), rot=(PI / 2, 0, 0), material=m_gold, parent=pot, major_segs=20, minor_segs=6)
    tube('SproutStem', [(0, 0.2, 0), (0.02, 0.36, 0.0), (0.0, 0.5, 0.01)], radius=[0.042, 0.036, 0.03], material=m_leaf, parent=pot, sides=8)
    blade('SproutLeafL', 0.36, 0.2, 0.055, m_leaf_l, parent=pot, origin=(-0.01, 0.38, 0.01), heading=2.2, tilt=0.35, bend=0.14, subdiv=2)
    blade('SproutLeafR', 0.34, 0.19, 0.055, m_leaf, parent=pot, origin=(0.01, 0.44, 0.01), heading=0.9, tilt=0.35, bend=0.14, subdiv=2)
    add_sphere('SproutBud', r=0.075, loc=(0, 0.6, 0.01), scale=(0.85, 1.25, 0.85), material=m_acid, parent=pot, segs=14, rings=10)
    for k in range(4):
        a = k / 4 * TAU + 0.4
        add_sphere(f'SproutBudPetal{k}', r=0.06, loc=(math.cos(a) * 0.075, 0.56, math.sin(a) * 0.075 + 0.01), scale=(1.0, 0.7, 1.0), material=m_gold, parent=pot, segs=10, rings=6)

    # ---------- branch arms (rest pose set by the wrapper)
    def arm(name, side):
        an = node(name, body, loc=(side * 0.42, 2.12, 0.05))
        add_sphere(f'{name}_Shoulder', r=0.17, loc=(0, 0.02, 0), scale=(1.05, 0.9, 0.95), material=m_leaf_d if side < 0 else m_violet, parent=an, segs=16, rings=10)
        add_sphere(f'{name}_ShoulderL', r=0.11, loc=(side * 0.06, 0.1, 0.02), scale=(1.1, 0.7, 0.9), material=m_leaf, parent=an, segs=14, rings=8)
        tube(f'{name}_Upper', [(0, -0.02, 0), (side * 0.02, -0.26, 0.01), (side * 0.01, -0.52, 0.02)], radius=[0.105, 0.088, 0.08], material=m_bark, parent=an, sides=12)
        # twisting vine around the upper arm
        tube(f'{name}_Vine', [(side * 0.1, -0.06, 0.02), (0, -0.18, 0.11), (-side * 0.08, -0.32, 0.02), (0, -0.46, -0.08), (side * 0.07, -0.56, 0.0)], radius=[0.032, 0.036, 0.034, 0.03, 0.022], material=m_leaf, parent=an, sides=7)
        add_torus(f'{name}_Bracelet', major=0.092, minor=0.034, loc=(side * 0.01, -0.54, 0.02), rot=(PI / 2, 0, 0), material=m_gold, parent=an, major_segs=16, minor_segs=6)
        add_sphere(f'{name}_Elbow', r=0.105, loc=(side * 0.01, -0.58, 0.03), material=m_bark_l, parent=an, segs=14, rings=10)
        tube(f'{name}_Fore', [(side * 0.01, -0.58, 0.03), (0, -0.8, 0.1), (side * 0.01, -1.02, 0.2), (0, -1.22, 0.3)], radius=[0.08, 0.075, 0.07, 0.06], material=m_bark, parent=an, sides=12)
        # leaf hand: a fan of long fingers
        palm = add_sphere(f'{name}_Palm', r=0.135, loc=(0, -1.32, 0.38), scale=(1.0, 0.7, 1.15), material=m_leaf, parent=an, segs=16, rings=10)
        for k in range(4):
            fa = (k - 1.5) * 0.32
            blade(f'{name}_Finger{k}', 0.44 - abs(k - 1.5) * 0.05, 0.15, 0.06, m_leaf if k % 2 else m_leaf_l, parent=an, origin=(side * 0.02 + fa * 0.12, -1.34, 0.44), heading=fa * 0.8 + side * 0.7, tilt=1.15 + fa * 0.3, bend=0.12, tip=0.04, subdiv=2)
        blade(f'{name}_Thumb', 0.34, 0.13, 0.055, m_leaf_d, parent=an, origin=(side * 0.1, -1.28, 0.36), heading=side * 1.4, tilt=0.9, bend=0.1, subdiv=2)
        add_torus(f'{name}_Ring', major=0.062, minor=0.024, loc=(0, -1.2, 0.29), rot=(PI / 2 - 0.45, 0, 0), material=m_gold, parent=an, major_segs=14, minor_segs=6)
        return an

    arm('ArmL', -1)
    arm('ArmR', 1)

    # ---------- head
    head = node('Head', body, loc=(0, 2.48, 0.04))
    # leafy hair mass behind
    add_sphere('Mane', r=0.34, loc=(0, 0.12, -0.16), scale=(1.06, 1.15, 0.9), material=m_leaf_d, parent=head, segs=24, rings=16)
    for k in range(9):
        a = -PI / 2 + (k - 4) * 0.42
        blade(f'ManeLeaf{k}', 0.58 - abs(k - 4) * 0.05, 0.24, 0.07, m_violet if k % 2 else m_leaf, parent=head, origin=(math.cos(a) * 0.28, 0.16 + math.sin(a) * 0.12, -0.16), heading=a, tilt=-0.55 + abs(k - 4) * 0.1, bend=0.1, subdiv=2)
    # face: tall smooth green oval
    add_sphere('QueenFace', r=0.31, loc=(0, 0, 0.02), scale=(0.96, 1.22, 0.88), material=m_skin, parent=head, segs=28, rings=18)
    add_sphere('FaceBridge', r=0.09, loc=(0, 0.0, 0.3), scale=(0.75, 1.7, 0.7), material=m_skin_l, parent=head, segs=16, rings=10)
    add_sphere('Chin', r=0.12, loc=(0, -0.3, 0.12), scale=(1.05, 0.85, 0.85), material=m_skin, parent=head, segs=16, rings=10)
    # glowing acid eyes with slit pupils
    for s in (-1, 1):
        add_sphere(f'EyeSocket{s}', r=0.115, loc=(s * 0.135, 0.075, 0.235), scale=(1.12, 0.86, 0.36), material=m_bark_d, parent=head, segs=20, rings=12)
        add_sphere(f'Eye{s}', r=0.092, loc=(s * 0.135, 0.07, 0.262), scale=(1.08, 0.76, 0.4), material=m_acid, parent=head, segs=20, rings=12)
        add_sphere(f'Pupil{s}', r=0.038, loc=(s * 0.13, 0.068, 0.292), scale=(0.34, 1.6, 0.4), material=m_pupil, parent=head, segs=14, rings=10)
        add_sphere(f'Glint{s}', r=0.02, loc=(s * 0.13 + 0.035, 0.098, 0.315), scale=(0.9, 0.9, 0.4), material=m_glint, parent=head, segs=8, rings=6)
        tube(f'Brow{s}', [(s * 0.03, 0.235, 0.27), (s * 0.14, 0.26, 0.28), (s * 0.28, 0.2, 0.17)], radius=[0.04, 0.052, 0.03], material=m_bark, parent=head, sides=8)
        # tiny flowers pinned at the temples
        add_sphere(f'TempleFlower{s}', r=0.075, loc=(s * 0.3, 0.1, 0.08), scale=(1.0, 1.0, 0.6), material=m_petal_l if s < 0 else m_gold, parent=head, segs=14, rings=10)
        add_sphere(f'TempleFlowerCore{s}', r=0.035, loc=(s * 0.3, 0.1, 0.13), material=m_gold if s < 0 else m_petal, parent=head, segs=10, rings=6)
    # nose ridge and stern mouth
    tube('QueenNose', [(0, 0.09, 0.29), (0, -0.06, 0.35), (0, -0.14, 0.33)], radius=[0.036, 0.05, 0.045], material=m_skin_l, parent=head, sides=9)
    tube('UpperLip', [(-0.15, -0.185, 0.265), (-0.07, -0.17, 0.3), (0, -0.165, 0.31), (0.07, -0.17, 0.3), (0.15, -0.185, 0.265)], radius=[0.022, 0.032, 0.034, 0.032, 0.022], material=m_bark_d, parent=head, sides=8)
    tube('LowerLip', [(-0.13, -0.195, 0.265), (-0.06, -0.23, 0.295), (0, -0.24, 0.305), (0.06, -0.23, 0.295), (0.13, -0.195, 0.265)], radius=[0.026, 0.038, 0.042, 0.038, 0.026], material=m_mouth, parent=head, sides=8)

    # ---------- crown of blood-red blossoms
    crown = node('Crown', head, loc=(0, 0.3, 0.0))
    for i in range(7):
        a = i / 7 * TAU + 0.3
        r = 0.33
        fx, fz = math.cos(a) * r, math.sin(a) * r
        fy = 0.12 + 0.09 * math.sin(i * 2.1)
        fl = node(f'Blossom{i}', crown, loc=(fx, fy, fz), rot=(0.35 * math.sin(a), -a, 0.35 * math.cos(a) * -1))
        size = 1.0 if i % 2 else 0.82
        for k in range(5):
            b = k / 5 * TAU + i * 0.6
            blade(f'Blossom{i}_Petal{k}', 0.3 * size, 0.2 * size, 0.06, m_petal if k % 2 else m_petal_d, parent=fl, origin=(math.cos(b) * 0.05, 0.0, math.sin(b) * 0.05), heading=XY, tilt=-b, bend=0.18, tip=0.08, subdiv=2)
        add_sphere(f'Blossom{i}_Core', r=0.07 * size, loc=(0, 0, 0.05), scale=(1.0, 1.0, 0.7), material=m_gold, parent=fl, segs=14, rings=10)
        add_sphere(f'Blossom{i}_Bud', r=0.03 * size, loc=(0, 0, 0.105), material=m_petal_l, parent=fl, segs=10, rings=6)
    add_torus('CrownBand', major=0.32, minor=0.045, loc=(0, -0.06, 0.0), rot=(PI / 2, 0, 0), material=m_bark, parent=crown, major_segs=24, minor_segs=7)
    for i in range(10):
        a = i / 10 * TAU
        blade(f'CrownLeaf{i}', 0.34, 0.14, 0.05, m_leaf if i % 2 else m_leaf_l, parent=crown, origin=(math.cos(a) * 0.3, -0.05, math.sin(a) * 0.3), heading=XY + 0.2, tilt=-a, bend=0.1, subdiv=1)

    # ---------- long living vines behind her (rotated gently by scenes)
    for i in range(4):
        x0 = -0.6 + i * 0.38
        top = (x0 * 0.75, 2.42, -0.28)
        mid1 = (x0, 1.7, -0.5)
        mid2 = (x0 * 1.24, 0.9, -0.46)
        low = (x0 * 1.12, 0.2, -0.34)
        mt = m_leaf if i % 2 else m_bark_l
        tube(f'Vines_Stem{i}', [top, mid1, mid2, low], radius=[0.075, 0.065, 0.055, 0.04], material=mt, parent=vines, sides=10)
        add_sphere(f'Vines_TopKnot{i}', r=0.135, loc=top, material=m_leaf_d if i % 2 else m_bark_l, parent=vines, segs=14, rings=10)
        blade(f'Vines_TopLeafA{i}', 0.42, 0.2, 0.06, m_violet if i % 2 else m_leaf, parent=vines, origin=top, heading=PI / 2 + (0.55 if i % 2 else -0.55), tilt=-0.95, bend=0.12, subdiv=2)
        blade(f'Vines_TopLeafB{i}', 0.36, 0.18, 0.06, m_leaf_l if i % 2 else m_violet_l, parent=vines, origin=top, heading=PI / 2 + (-0.25 if i % 2 else 0.25), tilt=-0.75, bend=0.12, subdiv=2)
        add_sphere(f'Vines_TopBloom{i}', r=0.085, loc=(top[0] + (0.1 if i % 2 else -0.1), top[1] + 0.18, top[2] + 0.03), material=m_petal_l if i % 2 else m_petal, parent=vines, segs=14, rings=10)
        for k, (pt, rr) in enumerate(((mid1, 0.13), (mid2, 0.11))):
            add_sphere(f'Vines_Knot{i}{k}', r=rr, loc=pt, material=m_bark_l if i % 2 else m_leaf_d, parent=vines, segs=14, rings=8)
            add_sphere(f'Vines_Thorn{i}{k}', r=rr * 0.55, loc=(pt[0] + (0.11 if (i + k) % 2 else -0.11), pt[1] + 0.05, pt[2] + 0.08), material=m_petal_d, parent=vines, segs=10, rings=6)
        # little leaves and a bloom along the vine
        blade(f'Vines_LeafA{i}', 0.42, 0.2, 0.055, m_leaf if i % 2 else m_violet, parent=vines, origin=(x0 * 1.02, 1.42, -0.44), heading=PI if i % 2 else 0.2, tilt=1.0, bend=0.1, subdiv=2)
        blade(f'Vines_LeafB{i}', 0.38, 0.18, 0.055, m_leaf_l if i % 2 else m_leaf, parent=vines, origin=(x0 * 1.2, 0.72, -0.4), heading=0.3 if i % 2 else PI - 0.3, tilt=1.1, bend=0.1, subdiv=2)
        add_sphere(f'Vines_Bloom{i}', r=0.1, loc=(x0 * 1.16, 0.5, -0.32), scale=(1.0, 1.0, 0.8), material=m_petal if i % 2 else m_petal_l, parent=vines, segs=14, rings=10)
        add_sphere(f'Vines_BloomCore{i}', r=0.045, loc=(x0 * 1.16, 0.5, -0.25), material=m_acid, parent=vines, segs=10, rings=6)
        # curling tendril at the bottom
        tube(f'Vines_Curl{i}', [low, (low[0] - 0.1, low[1] - 0.12, low[2] + 0.06), (low[0] - 0.02, low[1] - 0.2, low[2] + 0.18), (low[0] + 0.1, low[1] - 0.16, low[2] + 0.2)], radius=[0.035, 0.028, 0.02, 0.008], material=mt, parent=vines, sides=7)

    finish('rootqueen.glb', 'rootqueen',
           required=('RootQueenRoot', 'Body', 'Head', 'ArmL', 'ArmR', 'Vines'),
           keep_parents=('Head', 'ArmL', 'ArmR', 'Vines', 'SeedlingPot'),
           double_mats=('Queen_Petal', 'Queen_PetalDeep', 'Queen_PetalLight'))
