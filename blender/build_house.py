"""Build the Crooked House for Realm Tournament (public/models/house.glb)."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset_scene()
root = node('HouseRoot')
random.seed(11)

# ------------------------------------------------------------------ materials
M = {}
def mk():
    M['stucco'] = mat('House_Stucco', '#ecd9b6', roughness=0.82)
    M['stucco2'] = mat('House_StuccoLavender', '#bba4d2', roughness=0.84)
    M['stuccoBlue'] = mat('House_StuccoBlue', '#5667bd', roughness=0.8)
    M['stuccoWarm'] = mat('House_StuccoWarm', '#d8bfa1', roughness=0.84)
    M['timber'] = mat('House_Timber', '#47261f', roughness=0.72)
    M['timberL'] = mat('House_TimberWarm', '#6c3a29', roughness=0.7)
    M['timberD'] = mat('House_TimberDark', '#2c1717', roughness=0.76)
    M['stone'] = mat('House_Stone', '#514b84', roughness=0.84)
    M['stoneD'] = mat('House_StoneDark', '#36315f', roughness=0.86)
    M['stoneL'] = mat('House_StoneLight', '#6c65a4', roughness=0.82)
    M['roof'] = mat('House_RoofPlum', '#7c213d', roughness=0.58)
    M['roof2'] = mat('House_RoofRose', '#a63452', roughness=0.54)
    M['roof3'] = mat('House_RoofDeep', '#51183a', roughness=0.64)
    M['roof4'] = mat('House_RoofHighlight', '#bf4862', roughness=0.5)
    M['brass'] = mat('House_Brass', '#ffd166', metallic=0.78, roughness=0.28)
    M['brassD'] = mat('House_BrassDark', '#b17a2c', metallic=0.72, roughness=0.36)
    M['copper'] = mat('House_Copper', '#cc7047', metallic=0.62, roughness=0.36)
    M['iron'] = mat('House_Iron', '#26244d', metallic=0.55, roughness=0.48)
    M['glow'] = mat('House_WindowGlow', '#ffd58a', roughness=0.35, emission='#ffb44d', emission_strength=2.6)
    M['glowWarm'] = mat('House_WindowAmber', '#ffc172', roughness=0.35, emission='#ff983d', emission_strength=2.2)
    M['glowCool'] = mat('House_WindowMoon', '#b7d8ff', roughness=0.3, emission='#6ea8ff', emission_strength=1.7)
    M['glowPink'] = mat('House_EmissivePink', '#ff8fbf', emission='#ff5fa2', emission_strength=1.8, roughness=0.4)
    M['glowAcid'] = mat('House_EmissiveAcid', '#c8ff5e', emission='#9dff38', emission_strength=1.6, roughness=0.4)
    M['glowBlue'] = mat('House_EmissiveBlue', '#79c9ff', emission='#4aa4ff', emission_strength=1.8, roughness=0.4)
    M['door'] = mat('House_DoorBlue', '#273a98', roughness=0.52)
    M['door2'] = mat('House_DoorBlueLight', '#3c52b8', roughness=0.5)
    M['glassG'] = mat('House_GreenhouseGlass', '#93ecd4', roughness=0.15, metallic=0.05, emission='#46cfb4', emission_strength=0.55, alpha=0.34)
    M['glassCool'] = mat('House_WindowGlass', '#9cc7e8', roughness=0.2, alpha=0.35)
    M['leaf'] = mat('House_Ivy', '#3e8e5f', roughness=0.8)
    M['leaf2'] = mat('House_IvyLight', '#63b277', roughness=0.78)
    M['leaf3'] = mat('House_LeafDark', '#275f57', roughness=0.8)
    M['leafBlue'] = mat('House_LeafTeal', '#2f7f7c', roughness=0.76)
    M['flowerA'] = mat('House_FlowerRose', '#e8567c', roughness=0.6)
    M['flowerB'] = mat('House_FlowerGold', '#ffd166', roughness=0.55, emission='#ffb347', emission_strength=0.3)
    M['flowerC'] = mat('House_FlowerViolet', '#9a6cf0', roughness=0.6)
    M['soil'] = mat('House_Soil', '#2f1c2a', roughness=0.95)
    M['pink'] = mat('House_FlowerPink', '#ff93c2', roughness=0.55)
mk()

GLOWS = [M['glow'], M['glowWarm'], M['glow'], M['glowWarm']]

# ------------------------------------------------------------------ geometry helpers
def diag(parent, x1, y1, x2, y2, z, thick, depth, material, name='Brace', bevel_w=0.0):
    dx, dy = x2 - x1, y2 - y1
    length = math.hypot(dx, dy)
    ang = math.atan2(dy, dx)
    return add_box(name, (length, thick, depth), loc=((x1 + x2) / 2, (y1 + y2) / 2, z),
                   rot=(0, 0, ang), material=material, parent=parent,
                   bevel_w=bevel_w, bevel_seg=1)


def add_window(parent, name, x, y, z, w, h, ry=0.0, style='rect', cols=2, rows=2,
               glow=None, frame=None, shutters=None, flowerbox=False, flowers=4, sill=True,
               trim_glow=False):
    """Add a fully framed window (local +Z faces outward)."""
    g = node(name, parent, loc=(x, y, z), rot=(0, ry, 0))
    glow = glow or M['glow']
    frame = frame or M['timberD']
    if style == 'round':
        r = w / 2.0
        add_cyl(name + '_glass', r, r, 0.05, loc=(0, 0, 0.02), rot=(math.pi / 2, 0, 0), material=glow, parent=g, segs=24)
        add_torus(name + '_ring', r + 0.06, 0.085, loc=(0, 0, 0.035), material=frame, parent=g, major_segs=24, minor_segs=7)
        add_box(name + '_mV', (0.065, 2 * r, 0.08), loc=(0, 0, 0.075), material=frame, parent=g, bevel_w=0.012, bevel_seg=1)
        add_box(name + '_mH', (2 * r, 0.065, 0.08), loc=(0, 0, 0.075), material=frame, parent=g, bevel_w=0.012, bevel_seg=1)
        if trim_glow:
            add_torus(name + '_ringGold', r + 0.145, 0.026, loc=(0, 0, 0.05), material=M['brass'], parent=g, major_segs=24, minor_segs=5)
        if sill:
            add_box(name + '_sill', (2 * r + 0.36, 0.11, 0.26), loc=(0, -r - 0.10, 0.09), material=M['timber'], parent=g, bevel_w=0.025, bevel_seg=1)
    elif style == 'arch':
        hr = h - w / 2.0
        yb = -h / 2.0
        yc = h / 2.0 - w / 2.0
        add_box(name + '_glass', (w, hr, 0.05), loc=(0, yb + hr / 2, 0.02), material=glow, parent=g)
        add_cyl(name + '_glassArch', w / 2, w / 2, 0.05, loc=(0, yc, 0.02), rot=(math.pi / 2, 0, 0),
                material=glow, parent=g, segs=24)
        # jambs
        for sx in (-1, 1):
            add_box(name + '_jamb', (0.15, hr + 0.20, 0.2), loc=(sx * (w / 2 + 0.075), yb + hr / 2 + 0.04, 0.0),
                    material=frame, parent=g, bevel_w=0.02, bevel_seg=1)
        add_torus(name + '_archFrame', w / 2 + 0.075, 0.083, loc=(0, yc, 0.025), material=frame, parent=g,
                  major_segs=18, minor_segs=6, arc=math.pi)
        add_box(name + '_keystone', (0.22, 0.24, 0.24), loc=(0, yc + w / 2 + 0.06, 0.045), material=M['stoneL'], parent=g,
                bevel_w=0.035, bevel_seg=1)
        # mullions
        for i in range(1, cols):
            mx = -w / 2 + (w / cols) * i
            mh = hr + (math.sqrt(max(0, (w / 2) ** 2 - mx ** 2)) if cols > 1 else 0) * 0.82
            add_box(name + '_mV', (0.055, mh, 0.07), loc=(mx, yb + mh / 2, 0.075), material=frame, parent=g)
        for j in range(1, rows + 1):
            my = yb + hr * (j / (rows + 1)) if j <= rows else yc
            if j <= rows:
                add_box(name + '_mH', (w, 0.055, 0.07), loc=(0, my, 0.075), material=frame, parent=g)
        # radial sunburst in arch
        for ang in (-0.62, -0.28, 0.28, 0.62):
            L = w * 0.46
            add_box(name + '_spoke', (0.045, L, 0.055), loc=(math.sin(ang) * L / 2, yc + math.cos(ang) * L / 2, 0.07),
                    rot=(0, 0, -ang), material=frame, parent=g)
        if trim_glow:
            add_torus(name + '_goldArch', w / 2 + 0.19, 0.024, loc=(0, yc, 0.02), material=M['brass'], parent=g,
                      major_segs=18, minor_segs=5, arc=math.pi)
        if sill:
            add_box(name + '_lintel', (w + 0.62, 0.16, 0.24), loc=(0, yb - 0.055, 0.01), material=frame, parent=g,
                    bevel_w=0.025, bevel_seg=1)
            add_box(name + '_sill', (w + 0.78, 0.12, 0.38), loc=(0, yb - 0.19, 0.1), material=M['timber'], parent=g,
                    bevel_w=0.03, bevel_seg=1)
    else:
        add_box(name + '_glass', (w, h, 0.05), loc=(0, 0, 0.02), material=glow, parent=g)
        for sx in (-1, 1):
            add_box(name + '_jamb', (0.15, h + 0.30, 0.2), loc=(sx * (w / 2 + 0.075), 0, 0.0), material=frame, parent=g,
                    bevel_w=0.02, bevel_seg=1)
        add_box(name + '_top', (w + 0.44, 0.17, 0.22), loc=(0, h / 2 + 0.085, 0.0), material=frame, parent=g, bevel_w=0.025, bevel_seg=1)
        add_box(name + '_bottom', (w + 0.48, 0.18, 0.26), loc=(0, -h / 2 - 0.09, 0.0), material=frame, parent=g, bevel_w=0.025, bevel_seg=1)
        for i in range(1, cols):
            add_box(name + '_mV', (0.055, h, 0.07), loc=(-w / 2 + (w / cols) * i, 0, 0.075), material=frame, parent=g)
        for j in range(1, rows):
            add_box(name + '_mH', (w, 0.055, 0.07), loc=(0, -h / 2 + (h / rows) * j, 0.075), material=frame, parent=g)
        if trim_glow:
            add_box(name + '_goldBar', (w + 0.62, 0.05, 0.05), loc=(0, h / 2 + 0.2, 0.05), material=M['brass'], parent=g)
            add_ico(name + '_finial', 0.11, 1, loc=(0, h / 2 + 0.32, 0.05), material=M['brass'], parent=g)
        if sill:
            add_box(name + '_sill', (w + 0.68, 0.13, 0.38), loc=(0, -h / 2 - 0.23, 0.1), material=M['timber'], parent=g, bevel_w=0.03, bevel_seg=1)
    if shutters:
        for sx in (-1, 1):
            add_box(name + '_shutter', (0.34, h + 0.2, 0.09), loc=(sx * (w / 2 + 0.36), 0, 0.035), material=shutters, parent=g, bevel_w=0.02, bevel_seg=1)
            for k in range(3):
                add_box(name + '_shutterSlat', (0.24, 0.045, 0.04), loc=(sx * (w / 2 + 0.36), -h / 2 + 0.2 + k * (h - 0.3) / 2, 0.09), material=frame, parent=g)
    if flowerbox:
        boxY = -h / 2 - (0.46 if style != 'round' else (w / 2 + 0.34))
        add_box(name + '_fbox', (w + 0.3, 0.28, 0.36), loc=(0, boxY, 0.26), material=M['timber'], parent=g, bevel_w=0.035, bevel_seg=1)
        add_box(name + '_soil', (w + 0.2, 0.06, 0.28), loc=(0, boxY + 0.14, 0.26), material=M['soil'], parent=g)
        add_box(name + '_fboxGold', (w + 0.34, 0.05, 0.38), loc=(0, boxY + 0.13, 0.26), material=M['brassD'], parent=g)
        cols = [M['flowerA'], M['flowerB'], M['flowerC'], M['pink']]
        for i in range(flowers):
            fx = -w / 2 + 0.1 + (w - 0.2) * (i / max(1, flowers - 1))
            fy = boxY + 0.28 + (0.08 if i % 2 else 0.0)
            add_ico(name + '_leaf', 0.16, 0, loc=(fx, boxY + 0.2, 0.28 + (0.05 if i % 2 else -0.03)),
                    scale=(1.0, 0.75, 0.6), material=M['leaf'] if i % 2 else M['leaf2'], parent=g)
            add_ico(name + '_fl', 0.105, 1, loc=(fx + 0.04 * (1 if i % 2 else -1), fy, 0.33),
                    scale=(1.0, 0.9, 0.9), material=cols[i % len(cols)], parent=g)
            add_ico(name + '_fl2', 0.06, 0, loc=(fx - 0.07, fy - 0.03, 0.38), material=cols[(i + 1) % len(cols)], parent=g)
    return g


def gable_wall(parent, name, x, z, width, depth, base_y, peak_y, material, peak_offset=0.0):
    hw, hd = width / 2.0, depth / 2.0
    v = [(-hw, base_y, -hd), (hw, base_y, -hd), (peak_offset, peak_y, -hd),
         (-hw, base_y, hd), (hw, base_y, hd), (peak_offset, peak_y, hd)]
    f = [(0, 2, 1), (3, 4, 5), (0, 3, 5, 2), (1, 2, 5, 4), (0, 1, 4, 3)]
    return mesh_from_verts(name, v, f, material, parent=parent, loc=(x, 0, z), flat=True)


def shingle_roof(parent, name, eave_pt, ridge_pt, z_min, z_max, mats, thickness=0.18,
                 rows=10, tile_w=0.5, scallop=True, gold_ridge=True, ridge=True, tiles=True):
    """Sloped roof from eave (x,y) up to ridge (x,y), span in z. Shingles layered like fish scales."""
    ex, ey = eave_pt
    rx, ry_ = ridge_pt
    dx, dy = rx - ex, ry_ - ey
    L = math.hypot(dx, dy)
    ux, uy = dx / L, dy / L
    # outward normal (always with +Y)
    nx, ny = (-uy, ux) if dx > 0 else (uy, -ux)
    theta = math.atan2(dy, dx)
    cx, cy = (ex + rx) / 2 + nx * thickness / 2, (ey + ry_) / 2 + ny * thickness / 2
    span = z_max - z_min
    zc = (z_min + z_max) / 2
    add_box(name + '_deck', (L + 0.12, thickness, span), loc=(cx, cy, zc), rot=(0, 0, theta),
            material=M['roof3'], parent=parent, bevel_w=0.03, bevel_seg=1)
    # fascia along eave and ridge inside/outside
    add_box(name + '_eaveBeam', (0.16, 0.24, span + 0.12), loc=(ex - nx * 0.02, ey - ny * 0.02 - 0.03, zc),
            rot=(0, 0, theta), material=M['timberD'], parent=parent, bevel_w=0.025, bevel_seg=1)
    if tiles:
        row_len = L / rows
        for r in range(rows):
            d = (r + 0.5) * row_len + 0.04
            bx = ex + ux * d + nx * (thickness + 0.035)
            by = ey + uy * d + ny * (thickness + 0.035)
            n_tiles = max(1, int(round(span / tile_w)))
            tw = span / n_tiles
            offset = (r % 2) * tw * 0.5
            for c in range(n_tiles + (1 if r % 2 else 0)):
                z0 = z_min + c * tw - offset
                z1 = z0 + tw
                if z1 <= z_min - 0.02 or z0 >= z_max + 0.02:
                    continue
                zc2 = max(z0 + 0.06, z_min) / 2 + min(z1 - 0.06, z_max) / 2
                wdt = min(z1 - 0.05, z_max) - max(z0 + 0.05, z_min)
                if wdt < 0.08:
                    continue
                pick = random.random()
                tm = mats[0] if pick < 0.52 else (mats[1] if pick < 0.8 else (mats[2] if pick < 0.94 else mats[3]))
                # slight lift on each tile's lower edge for depth
                lift = random.uniform(0.0, 0.025)
                add_box(name + '_tile', (row_len * 1.20, 0.075, wdt - 0.035),
                        loc=(bx + nx * lift, by + ny * lift, zc2),
                        rot=(0, 0, theta), material=tm, parent=parent, flat=True)
    # ridge cap
    if ridge:
        add_cyl(name + '_ridgeCap', 0.22, 0.22, span + 0.24, loc=(rx, ry_ + 0.06, zc), rot=(math.pi / 2, 0, 0),
                material=M['roof3'], parent=parent, segs=12, scale=(1.0, 0.9, 1.0)) if False else None
        add_box(name + '_ridge', (0.34, 0.28, span + 0.26), loc=(rx, ry_ + 0.08, zc), material=M['roof3'],
                parent=parent, bevel_w=0.06, bevel_seg=2)
        if gold_ridge:
            add_cyl(name + '_ridgeRoll', 0.105, 0.105, span + 0.30, loc=(rx, ry_ + 0.25, zc),
                    rot=(math.pi / 2, 0, 0), material=M['brass'], parent=parent, segs=10)
    # scalloped eave trim along the front edge
    if scallop:
        n_sc = max(3, int(round(span / 0.46)))
        for k in range(n_sc):
            zz = z_min + (k + 0.5) * (span / n_sc)
            # round-lobed tile ends at the eave edge (cylinder axes along Z, disc faces front)
            sm = mats[2] if k % 2 else mats[1]
            add_cyl(name + '_scallop', 0.21, 0.21, 0.10, loc=(ex + ux * 0.06 + nx * 0.06, ey + uy * 0.06 + ny * 0.06, zz),
                    rot=(math.pi / 2, 0, 0), material=sm, parent=parent, segs=10, sharp_deg=180.0)
            add_ico(name + '_scallopDot', 0.055, 0, loc=(ex + ux * 0.12 + nx * 0.14, ey + uy * 0.12 + ny * 0.14, z_max + 0.04 if k % 3 == 0 else zz),
                    material=M['brassD'], parent=parent)
    return theta


def ivy_on_wall(parent, name, x0, y0, x1, y1, z, n_leaves=16, seed=1):
    rnd = random.Random(seed)
    pts = []
    for i in range(n_leaves + 1):
        t = i / n_leaves
        px = x0 + (x1 - x0) * t + math.sin(t * 6.3 + seed) * 0.26
        py = y0 + (y1 - y0) * t
        pts.append((px, py, z))
    tube(name + '_vine', pts, radius=[0.055 * (1 - 0.55 * i / n_leaves) for i in range(n_leaves + 1)],
         material=M['timberD'], parent=parent, sides=6)
    for i in range(n_leaves * 2):
        t = rnd.random()
        px = x0 + (x1 - x0) * t + (rnd.random() - 0.5) * 0.75
        py = y0 + (y1 - y0) * t + (rnd.random() - 0.5) * 0.55
        if py < 0.75:
            continue
        lm = [M['leaf'], M['leaf2'], M['leaf3'], M['leafBlue']][rnd.randrange(4)]
        add_ico(name + '_leaf', 0.15 + rnd.random() * 0.09, 0, loc=(px, py, z + 0.06),
                rot=(0, 0, rnd.random() * 3.0), scale=(1.0, 0.75, 0.35), material=lm, parent=parent)


# ================================================================== BASE HOUSE
# ---- foundation
add_box('Foundation', (8.3, 0.58, 5.0), loc=(0, 0.29, 0.0), material=M['stone'], parent=root, bevel_w=0.09, bevel_seg=2)
add_box('FoundationTrim', (8.55, 0.15, 5.25), loc=(0, 0.62, 0.0), material=M['stoneL'], parent=root, bevel_w=0.055, bevel_seg=2)
add_box('FoundationDark', (8.38, 0.24, 5.08), loc=(0, 0.14, 0.0), material=M['stoneD'], parent=root, bevel_w=0.045, bevel_seg=1)
# stone blocks along the front of the plinth
for i in range(9):
    bx = -3.85 + i * 0.96
    add_box('PlinthBlock', (0.78, 0.20, 0.14), loc=(bx, 0.36 + (i % 2) * 0.05, 2.52), material=M['stoneL'] if i % 3 == 0 else M['stone'],
            parent=root, bevel_w=0.045, bevel_seg=1)
# mossy tufts at the foundation corners
for (mx, mz) in [(-3.9, 2.4), (3.85, 2.45), (3.95, -1.8), (-3.95, -2.1), (-2.6, -2.55)]:
    add_ico('Moss', 0.28, 0, loc=(mx, 0.61, mz), scale=(1.35, 0.42, 0.9), material=M['leaf3'], parent=root)

# ---- ground floor body & timber frame
add_box('GroundFloor', (7.5, 2.12, 4.25), loc=(0, 1.66, 0.0), material=M['stucco'], parent=root, bevel_w=0.06, bevel_seg=2)
# slightly warmer inset plaster panels and a stone belt course
add_box('BeltCourse', (7.74, 0.16, 4.48), loc=(0, 2.64, 0.0), material=M['timberD'], parent=root, bevel_w=0.04, bevel_seg=2)
add_box('Wainscot', (7.58, 0.36, 4.34), loc=(0, 0.88, 0.0), material=M['stuccoWarm'], parent=root, bevel_w=0.035, bevel_seg=1)

# Front timber framing (z = 2.16)
FZ = 2.155
for x in (-3.70, -2.85, -0.86, 1.26, 2.95, 3.70):
    add_box('FrontPost', (0.24, 2.14, 0.24), loc=(x, 1.62, FZ), material=M['timber'], parent=root, bevel_w=0.035, bevel_seg=2)
for y in (0.70, 2.56):
    add_box('FrontRail', (7.56, 0.20, 0.26), loc=(0, y, FZ), material=M['timber'], parent=root, bevel_w=0.035, bevel_seg=2)
# diagonal braces
diag(root, -3.62, 0.82, -2.95, 2.42, FZ - 0.01, 0.18, 0.23, M['timber'], bevel_w=0.025)
diag(root, -2.93, 0.82, -3.60, 2.42, FZ - 0.01, 0.18, 0.23, M['timber'], bevel_w=0.025)
diag(root, 2.97, 0.82, 3.62, 2.42, FZ - 0.01, 0.18, 0.23, M['timber'], bevel_w=0.025)
diag(root, 1.28, 2.42, 1.90, 1.9, FZ - 0.01, 0.15, 0.2, M['timberL'])
# Back timber framing (z = -2.14)
BZ = -2.14
for x in (-3.66, -1.3, 1.2, 3.66):
    add_box('BackPost', (0.24, 2.1, 0.24), loc=(x, 1.62, BZ), material=M['timber'], parent=root, bevel_w=0.03, bevel_seg=1)
for y in (0.72, 2.55):
    add_box('BackRail', (7.5, 0.18, 0.24), loc=(0, y, BZ), material=M['timber'], parent=root, bevel_w=0.03, bevel_seg=1)
diag(root, -3.6, 0.84, -2.6, 2.42, BZ + 0.01, 0.17, 0.2, M['timber'])
diag(root, 2.6, 0.84, 3.6, 2.42, BZ + 0.01, 0.17, 0.2, M['timber'])
# Side framing
for sx, X in ((-1, -3.76), (1, 3.76)):
    for z in (-1.65, 0.05, 1.65):
        add_box('SidePost', (0.23, 2.1, 0.24), loc=(X, 1.62, z), material=M['timber'], parent=root, bevel_w=0.03, bevel_seg=1)
    for y in (0.72, 2.55):
        add_box('SideRail', (0.24, 0.18, 4.3), loc=(X, y, 0.0), material=M['timber'], parent=root, bevel_w=0.03, bevel_seg=1)

# ---- ground floor windows
add_window(root, 'WinGF_Left', -2.25, 1.66, 2.20, 1.12, 1.50, style='arch', cols=2, rows=1,
           glow=M['glow'], frame=M['timberD'], flowerbox=True, flowers=5, trim_glow=True)
add_window(root, 'WinGF_Right', 2.12, 1.66, 2.20, 1.12, 1.50, style='arch', cols=2, rows=1,
           glow=M['glowWarm'], frame=M['timberD'], shutters=M['door2'], flowerbox=True, flowers=4, trim_glow=True)
add_window(root, 'WinGF_West', -3.79, 1.66, 0.55, 1.05, 1.38, ry=-math.pi / 2, style='arch', cols=2, rows=1,
           glow=M['glow'], frame=M['timberD'], flowerbox=True, flowers=3)
add_window(root, 'WinGF_East', 3.79, 1.66, 0.35, 1.05, 1.38, ry=math.pi / 2, style='arch', cols=2, rows=1,
           glow=M['glowWarm'], frame=M['timberD'], flowerbox=True, flowers=3)
add_window(root, 'WinGF_Back1', -2.0, 1.7, -2.17, 1.1, 1.3, ry=math.pi, style='rect', cols=2, rows=2, glow=M['glowWarm'], frame=M['timberD'])
add_window(root, 'WinGF_Back2', 2.05, 1.7, -2.17, 1.1, 1.3, ry=math.pi, style='rect', cols=2, rows=2, glow=M['glow'], frame=M['timberD'])

# ---- front door and grand little porch
DX = 0.20
add_box('DoorSurround', (1.72, 2.32, 0.18), loc=(DX, 1.63, 2.15), material=M['timberD'], parent=root, bevel_w=0.045, bevel_seg=2)
add_box('DoorRecess', (1.36, 2.12, 0.12), loc=(DX, 1.58, 2.21), material=M['door'], parent=root)
# arched top cap
add_cyl('DoorArch', 0.79, 0.79, 0.2, loc=(DX, 2.52, 2.14), rot=(math.pi / 2, 0, 0), material=M['timberD'], parent=root, segs=20)
add_cyl('DoorArchGlass', 0.56, 0.56, 0.07, loc=(DX, 2.52, 2.25), rot=(math.pi / 2, 0, 0), material=M['glow'], parent=root, segs=18)
add_box('DoorArchBarV', (0.07, 1.0, 0.05), loc=(DX, 2.5, 2.31), material=M['timberD'], parent=root)
add_box('DoorArchBarH', (1.04, 0.07, 0.05), loc=(DX, 2.52, 2.31), material=M['timberD'], parent=root)
# door planks and panels
for i in range(3):
    px = DX - 0.43 + i * 0.43
    add_box('DoorPlank', (0.06, 1.95, 0.045), loc=(px, 1.56, 2.285), material=M['timberD'], parent=root)
for py in (1.2, 1.95):
    add_box('DoorPanel', (1.08, 0.56, 0.05), loc=(DX, py, 2.30), material=M['door2'], parent=root, bevel_w=0.025, bevel_seg=1)
    add_box('DoorPanelInset', (0.90, 0.40, 0.04), loc=(DX, py, 2.33), material=M['door'], parent=root, bevel_w=0.02, bevel_seg=1)
add_torus('DoorKnob', 0.115, 0.035, loc=(DX + 0.40, 1.46, 2.36), material=M['brass'], parent=root, major_segs=16, minor_segs=6)
add_ico('DoorKnobGem', 0.085, 1, loc=(DX + 0.40, 1.46, 2.37), material=M['brass'], parent=root)
add_box('DoorHinge1', (0.3, 0.07, 0.05), loc=(DX - 0.5, 2.05, 2.33), material=M['iron'], parent=root)
add_box('DoorHinge2', (0.3, 0.07, 0.05), loc=(DX - 0.5, 1.05, 2.33), material=M['iron'], parent=root)
star('DoorStar', 5, 0.17, 0.07, 0.04, loc=(DX, 2.12, 2.36), material=M['brass'], parent=root)
# door-side lanterns
for sx in (-1, 1):
    LX = DX + sx * 0.98
    add_box('LanternBracket', (0.075, 0.075, 0.34), loc=(LX, 2.34, 2.3), material=M['iron'], parent=root, bevel_w=0.02, bevel_seg=1)
    add_box('LanternCage', (0.24, 0.34, 0.24), loc=(LX, 2.14, 2.46), material=M['brassD'], parent=root, bevel_w=0.04, bevel_seg=1)
    add_box('LanternGlass', (0.16, 0.24, 0.16), loc=(LX, 2.14, 2.48), material=M['glowWarm'], parent=root)
    add_cone('LanternCap', 0.2, 0.18, loc=(LX, 2.39, 2.46), material=M['iron'], parent=root, segs=6)
    add_torus('LanternRing', 0.07, 0.02, loc=(LX, 2.48, 2.46), material=M['brass'], parent=root, major_segs=10, minor_segs=4)

# porch deck & steps
add_box('PorchDeck', (2.95, 0.16, 0.95), loc=(DX, 0.52, 2.62), material=M['timber'], parent=root, bevel_w=0.045, bevel_seg=2)
for i in range(5):
    add_box('PorchPlank', (2.80, 0.045, 0.16), loc=(DX, 0.615, 2.22 + i * 0.185), material=M['timberL'], parent=root, bevel_w=0.02, bevel_seg=1)
add_box('Step1', (2.05, 0.16, 0.40), loc=(DX, 0.16, 3.30), material=M['stoneL'], parent=root, bevel_w=0.05, bevel_seg=2)
add_box('Step2', (1.80, 0.17, 0.36), loc=(DX, 0.34, 3.06), material=M['stone'], parent=root, bevel_w=0.05, bevel_seg=2)
add_box('PorchCarpet', (0.95, 0.035, 0.78), loc=(DX, 0.645, 2.56), material=M['flowerA'], parent=root, bevel_w=0.02, bevel_seg=1)
for i in range(3):
    add_box('PorchCarpetGold', (0.72, 0.02, 0.05), loc=(DX, 0.668, 2.34 + i * 0.22), material=M['brassD'], parent=root)
# posts + scroll brackets
for sx, PX in ((-1, -1.02), (1, 1.42)):
    add_cyl('PorchPostBase', 0.15, 0.19, 0.2, loc=(PX, 0.7, 2.94), material=M['stoneL'], parent=root, segs=10)
    add_cyl('PorchPost', 0.095, 0.12, 2.05, loc=(PX, 1.72, 2.94), material=M['timber'], parent=root, segs=10, bevel_w=0.02)
    add_cyl('PorchPostCollar', 0.15, 0.12, 0.12, loc=(PX, 2.28, 2.94), material=M['timberD'], parent=root, segs=10)
    add_box('PorchPostCap', (0.34, 0.12, 0.34), loc=(PX, 2.76, 2.94), material=M['timberD'], parent=root, bevel_w=0.03, bevel_seg=1)
    # curved bracket toward the house
    tube('PorchScroll', [(PX, 2.22, 2.94), (PX, 2.55, 2.82), (PX + sx * -0.04, 2.72, 2.54), (PX + sx * -0.02, 2.62, 2.34), (PX, 2.52, 2.27)],
         radius=[0.06, 0.055, 0.05, 0.045, 0.04], material=M['timberD'], parent=root, sides=8)
    # little railing between post and wall
    for ry in (0.95, 1.22):
        add_box('PorchRail', (0.06, 0.06, 0.82), loc=(PX, ry, 2.63), material=M['timber'], parent=root)
    for k in range(3):
        add_box('PorchSpindle', (0.045, 0.55, 0.045), loc=(PX, 1.35, 2.38 + k * 0.25), material=M['timberL'], parent=root)
# porch roof (little pitched canopy)
add_box('PorchRoofL', (1.85, 0.16, 1.30), loc=(DX - 0.86, 2.97, 2.62), rot=(0, 0, 0.42), material=M['roof'], parent=root, bevel_w=0.04, bevel_seg=2)
add_box('PorchRoofR', (1.85, 0.16, 1.30), loc=(DX + 0.86, 2.97, 2.62), rot=(0, 0, -0.42), material=M['roof2'], parent=root, bevel_w=0.04, bevel_seg=2)
add_box('PorchRidge', (0.26, 0.2, 1.38), loc=(DX, 3.36, 2.62), material=M['roof3'], parent=root, bevel_w=0.05, bevel_seg=2)
add_cyl('PorchRidgeGold', 0.06, 0.06, 1.42, loc=(DX, 3.5, 2.62), rot=(math.pi / 2, 0, 0), material=M['brass'], parent=root, segs=8)
for k in range(4):
    add_ico('PorchRoofStud', 0.055, 0, loc=(DX, 3.27 + (k % 2) * 0.04, 2.06 + k * 0.38), material=M['brass'], parent=root)
# gable-ish little brackets across top of door
for sx in (-1, 1):
    tube('PorchGingerbread', [(DX + sx * 0.22, 2.86, 2.2), (DX + sx * 0.5, 2.9, 2.2), (DX + sx * 0.82, 2.78, 2.2), (DX + sx * 0.95, 2.66, 2.2)],
         radius=0.045, material=M['timberD'], parent=root, sides=6)
# star plate above door under the porch roof
add_cyl('PorchRoundel', 0.22, 0.22, 0.08, loc=(DX, 2.86, 2.2), rot=(math.pi / 2, 0, 0), material=M['roof2'], parent=root, segs=16)
star('PorchRoundelStar', 8, 0.16, 0.065, 0.05, loc=(DX, 2.86, 2.26), material=M['brass'], parent=root)

# ---- upper floor (slightly crooked jettied storey)
UP = node('UpperFloor', root, loc=(0.28, 2.68, -0.10), rot=(0, 0, 0.035))
add_box('UpperBody', (6.72, 2.04, 3.8), loc=(0, 1.0, 0.0), material=M['stucco2'], parent=UP, bevel_w=0.06, bevel_seg=2)
add_box('UpperJetty', (7.0, 0.22, 4.05), loc=(0, 0.02, 0.0), material=M['timberD'], parent=UP, bevel_w=0.04, bevel_seg=2)
# carved corbels under jetty on front
for cx in (-3.1, -1.7, 0.0, 1.7, 3.1):
    add_box('Corbel', (0.22, 0.46, 0.34), loc=(cx, -0.26, 1.88), rot=(0, 0, 0), material=M['timber'], parent=UP, taper=(1.4, 0.7), bevel_w=0.03, bevel_seg=1)
    add_ico('CorbelBoss', 0.075, 0, loc=(cx, -0.34, 2.07), material=M['brassD'], parent=UP)
# upper timber framing front
UFZ = 1.93
for x in (-3.28, -1.18, -0.06, 1.02, 3.28):
    add_box('UpperPost', (0.23, 2.06, 0.23), loc=(x, 1.0, UFZ), material=M['timber'], parent=UP, bevel_w=0.035, bevel_seg=2)
for y in (0.18, 1.94):
    add_box('UpperRail', (6.82, 0.21, 0.26), loc=(0, y, UFZ), material=M['timber'], parent=UP, bevel_w=0.035, bevel_seg=2)
# decorative curved braces under the eaves
diag(UP, -3.22, 0.28, -2.8, 0.82, UFZ, 0.16, 0.21, M['timber'])
diag(UP, -1.24, 0.28, -1.64, 0.82, UFZ, 0.16, 0.21, M['timber'])
diag(UP, 3.22, 0.28, 2.82, 0.82, UFZ, 0.16, 0.21, M['timber'])
# upper back + sides framing
for x in (-3.24, -1.2, 1.2, 3.24):
    add_box('UpperBackPost', (0.22, 2.04, 0.22), loc=(x, 1.0, -1.92), material=M['timber'], parent=UP, bevel_w=0.03, bevel_seg=1)
for y in (0.2, 1.92):
    add_box('UpperBackRail', (6.72, 0.2, 0.24), loc=(0, y, -1.92), material=M['timber'], parent=UP, bevel_w=0.03, bevel_seg=1)
for sx, X in ((-1, -3.39), (1, 3.39)):
    for z in (-1.2, 0.45, 1.2):
        add_box('UpperSidePost', (0.22, 2.04, 0.22), loc=(X, 1.0, z), material=M['timber'], parent=UP, bevel_w=0.03, bevel_seg=1)
    for y in (0.2, 1.92):
        add_box('UpperSideRail', (0.23, 0.2, 3.82), loc=(X, y, 0.0), material=M['timber'], parent=UP, bevel_w=0.03, bevel_seg=1)
# upper windows
add_window(UP, 'WinUF_Left', -2.16, 1.16, 1.98, 0.94, 1.26, style='arch', cols=2, rows=1,
           glow=M['glow'], frame=M['timberD'], flowerbox=True, flowers=4, trim_glow=True)
add_window(UP, 'WinUF_Mid', 0.42, 1.22, 1.98, 0.55, 0.96, style='arch', cols=1, rows=1,
           glow=M['glowWarm'], frame=M['timberD'], sill=True)
add_window(UP, 'WinUF_Right', 2.0, 1.13, 1.98, 1.02, 1.26, style='arch', cols=2, rows=1,
           glow=M['glowWarm'], frame=M['timberD'], shutters=M['door2'], flowerbox=True, flowers=4, trim_glow=True)
add_window(UP, 'WinUF_East', 3.42, 1.08, 0.55, 0.95, 1.36, ry=math.pi / 2, style='arch', cols=2, rows=1,
           glow=M['glow'], frame=M['timberD'], flowerbox=True, flowers=3)
add_window(UP, 'WinUF_East2', 3.42, 1.08, -0.95, 0.75, 1.05, ry=math.pi / 2, style='rect', cols=2, rows=2, glow=M['glowWarm'], frame=M['timberD'])
add_window(UP, 'WinUF_West', -3.42, 1.08, 0.2, 0.92, 1.32, ry=-math.pi / 2, style='arch', cols=2, rows=1, glow=M['glowWarm'], frame=M['timberD'], flowerbox=True, flowers=3)
add_window(UP, 'WinUF_Back', 0.6, 1.1, -1.95, 1.05, 1.25, ry=math.pi, style='rect', cols=2, rows=2, glow=M['glow'], frame=M['timberD'])
# hanging little star ornaments in the upper window bays
for (ox, oy) in [(-2.16, 1.05), (2.0, 1.0)]:
    add_cyl('BayCharmString', 0.012, 0.012, 0.30, loc=(ox, oy + 0.46, 2.24), material=M['brassD'], parent=UP, segs=5)
    star('BayCharm', 5, 0.11, 0.045, 0.035, loc=(ox, oy + 0.28, 2.24), material=M['brass'], parent=UP)

# ---- gable walls (front & back)
GABLE_BASE = 4.55
GABLE_PEAK = 7.55
GABLE_ZF = 1.86
GABLE_ZB = -1.92
gable_wall(root, 'GableFront', 0.18, GABLE_ZF, 6.98, 0.36, GABLE_BASE, GABLE_PEAK, M['stucco2'], peak_offset=0.06)
gable_wall(root, 'GableBack', 0.18, GABLE_ZB, 6.98, 0.36, GABLE_BASE, GABLE_PEAK, M['stucco'], peak_offset=0.06)
# gable timber beams
for zface, zsign in ((GABLE_ZF + 0.2, 1), (GABLE_ZB - 0.2, -1)):
    diag(root, -3.32, GABLE_BASE, 0.24, GABLE_PEAK - 0.02, zface, 0.2, 0.18, M['timber'], bevel_w=0.025)
    diag(root, 3.68, GABLE_BASE, 0.24, GABLE_PEAK - 0.02, zface, 0.2, 0.18, M['timber'], bevel_w=0.025)
    add_box('GableTie', (6.9, 0.22, 0.2), loc=(0.18, GABLE_BASE + 0.02, zface), material=M['timber'], parent=root, bevel_w=0.03, bevel_seg=2)
    add_box('GableKing', (0.2, 2.32, 0.19), loc=(0.22, GABLE_BASE + 1.16, zface), material=M['timber'], parent=root, bevel_w=0.03, bevel_seg=1)
    add_box('GableCollar', (2.0, 0.17, 0.18), loc=(0.2, GABLE_BASE + 1.28, zface), material=M['timber'], parent=root, bevel_w=0.025, bevel_seg=1)
# gable attic round window (front) and little twin windows
add_window(root, 'WinGableMoon', 0.25, 5.72, GABLE_ZF + 0.23, 1.08, 1.08, style='round', glow=M['glow'], frame=M['timberD'], trim_glow=True, sill=False)
add_window(root, 'WinGableTinyL', -1.45, 5.3, GABLE_ZF + 0.22, 0.42, 0.68, style='arch', cols=1, rows=1, glow=M['glowWarm'], frame=M['timberD'], sill=False)
add_window(root, 'WinGableTinyR', 1.95, 5.3, GABLE_ZF + 0.22, 0.42, 0.68, style='arch', cols=1, rows=1, glow=M['glowWarm'], frame=M['timberD'], sill=False)
add_window(root, 'WinGableBack', 0.25, 5.75, GABLE_ZB - 0.23, 0.8, 0.8, ry=math.pi, style='round', glow=M['glowWarm'], frame=M['timberD'], sill=False)

# ---- great steep roof with layered shingles
EAVE_L = (-3.72, 4.58)
RIDGE_L = (0.18, 7.66)
EAVE_R = (4.08, 4.48)
ZMIN, ZMAX = -2.78, 2.94
roof_mats = [M['roof'], M['roof2'], M['roof3'], M['roof4']]
shingle_roof(root, 'RoofLeft', EAVE_L, RIDGE_L, ZMIN, ZMAX, roof_mats, thickness=0.22, rows=10, tile_w=0.56, scallop=True)
shingle_roof(root, 'RoofRight', EAVE_R, RIDGE_L, ZMIN, ZMAX, roof_mats, thickness=0.22, rows=10, tile_w=0.56, scallop=True, ridge=False, gold_ridge=False)
# ridge ornaments / finials and weathervane
for fz in (ZMAX + 0.05, ZMIN - 0.1):
    add_cyl('RidgeFinialPost', 0.06, 0.08, 0.62, loc=(0.18, 8.02, fz), material=M['brassD'], parent=root, segs=8)
    add_sphere('RidgeFinialBall', 0.13, loc=(0.18, 8.32, fz), material=M['brass'], parent=root, segs=10, rings=6)
    star('RidgeFinialStar', 8, 0.21, 0.08, 0.045, loc=(0.18, 8.46, fz), material=M['brass'], parent=root)
# weathervane crowning the front gable ridge
add_cyl('VanePole', 0.045, 0.06, 0.82, loc=(0.18, 7.98, 2.55), material=M['iron'], parent=root, segs=8)
add_torus('VaneCrescent', 0.27, 0.05, loc=(0.38, 8.48, 2.55), rot=(0, 0.15, 0.6), material=M['brass'], parent=root, major_segs=20, minor_segs=6, arc=math.pi * 1.25, start=0.4)
star('VaneStar', 5, 0.16, 0.065, 0.045, loc=(0.2, 8.56, 2.55), rot=(0, 0.3, 0), material=M['brass'], parent=root)
add_box('VaneArrow', (0.64, 0.065, 0.035), loc=(0.02, 8.38, 2.55), rot=(0, 0.2, -0.12), material=M['brassD'], parent=root, bevel_w=0.015, bevel_seg=1)
add_cone('VaneArrowHead', 0.12, 0.26, loc=(-0.36, 8.33, 2.6), rot=(0, 0, math.pi / 2), material=M['brass'], parent=root, segs=4)
add_sphere('VanePoleBall', 0.11, loc=(0.18, 7.62, 2.55), material=M['brass'], parent=root, segs=10, rings=6)

# ---- bent chimney
CH = node('Chimney', root, loc=(2.92, 4.9, -1.22), rot=(0, 0, -0.14))
add_box('ChimneyLower', (0.94, 2.3, 0.9), loc=(0, 1.05, 0), material=M['stone'], parent=CH, bevel_w=0.06, bevel_seg=2)
for i in range(6):
    add_box('ChimneyBrickA', (0.3, 0.16, 0.08), loc=(-0.28 + (i % 3) * 0.28, 0.5 + (i // 3) * 0.8 + (i % 2) * 0.2, 0.47), material=M['stoneL'] if i % 2 else M['stoneD'], parent=CH, bevel_w=0.025, bevel_seg=1)
add_box('ChimneyCollarA', (1.08, 0.2, 1.04), loc=(0, 2.22, 0), material=M['timberD'], parent=CH, bevel_w=0.045, bevel_seg=2)
add_box('ChimneyUpper', (0.8, 0.95, 0.78), loc=(-0.13, 2.76, 0), rot=(0, 0, 0.2), material=M['stone'], parent=CH, bevel_w=0.055, bevel_seg=2)
add_box('ChimneyCollarB', (1.06, 0.17, 1.02), loc=(-0.2, 3.22, 0), rot=(0, 0, 0.2), material=M['roof3'], parent=CH, bevel_w=0.045, bevel_seg=2)
add_cyl('ChimneyPot1', 0.21, 0.26, 0.48, loc=(-0.36, 3.53, 0.12), material=M['copper'], parent=CH, segs=12, bevel_w=0.03)
add_cyl('ChimneyPot2', 0.16, 0.2, 0.36, loc=(-0.05, 3.47, -0.18), material=M['timberD'], parent=CH, segs=12, bevel_w=0.025)
add_torus('ChimneyPotRim1', 0.21, 0.045, loc=(-0.36, 3.77, 0.12), rot=(math.pi / 2, 0, 0), material=M['brassD'], parent=CH, major_segs=12, minor_segs=5)
add_ico('ChimneyLichen', 0.22, 0, loc=(0.34, 1.55, 0.4), scale=(1.0, 1.4, 0.4), material=M['leaf3'], parent=CH)
# SmokeAnchor sits at the top pot (roughly world 2.7, 8.7, -1.1)
add_cyl('ChimneyDrift', 0.12, 0.2, 0.55, loc=(-0.38, 4.02, 0.12), rot=(0, 0, 0.16), material=M['stoneD'], parent=CH, segs=10)
smoke = node('SmokeAnchor', root, loc=(2.62, 8.78, -1.08))

# ---- ivy, moss and roof accents
ivy_on_wall(root, 'IvyLeft', -3.42, 0.85, -3.76, 4.3, 2.17, n_leaves=16, seed=3)
ivy_on_wall(root, 'IvyRight', 3.52, 0.8, 3.12, 3.25, 2.16, n_leaves=9, seed=7)
ivy_on_wall(root, 'IvyPorch', 1.36, 0.7, 1.62, 2.45, 2.18, n_leaves=7, seed=12)
ivy_on_wall(root, 'IvyGable', -2.2, 4.7, -0.6, 6.3, GABLE_ZF + 0.24, n_leaves=9, seed=21)
# roof moss patches on eave
for (mx, my, mz, ms) in [(-3.05, 5.02, 1.1, 0.5), (-2.25, 5.6, -0.8, 0.42), (3.45, 4.95, 0.4, 0.52), (1.1, 6.92, -1.4, 0.44)]:
    add_ico('RoofMoss', 0.5, 0, loc=(mx, my, mz), scale=(ms * 1.6, 0.28, ms * 1.5), rot=(0, 0, 0.2 if mx < 0 else -0.2), material=M['leaf3'], parent=root, smooth=True)

# hanging sign support bracket (the painted signboard itself is added by the game at x -1.9, y 2.85, z 2.42)
add_box('SignBeam', (1.85, 0.12, 0.2), loc=(-1.9, 3.34, 2.3), material=M['timberD'], parent=root, bevel_w=0.035, bevel_seg=2)
diag(root, -2.78, 2.72, -2.2, 3.28, 2.3, 0.11, 0.17, M['timberD'], bevel_w=0.02)
for sx in (-1, 1):
    add_cyl('SignChain', 0.022, 0.022, 0.34, loc=(-1.9 + sx * 0.56, 3.15, 2.42), material=M['brassD'], parent=root, segs=5)
    add_torus('SignScroll', 0.12, 0.03, loc=(-2.42, 3.34, 2.32), rot=(math.pi / 2, 0, 0), material=M['timberD'], parent=root, major_segs=14, minor_segs=5, arc=math.pi * 1.25)
    add_ico('SignFinial', 0.075, 0, loc=(-1.06, 3.34, 2.3), material=M['brass'], parent=root)

# ================================================================== ROOM 1 — potion wing
R1 = node('Room1', root, loc=(-4.30, 0, 0.15))
add_box('R1_Foundation', (2.25, 0.58, 2.45), loc=(-0.05, 0.29, 0.0), material=M['stone'], parent=R1, bevel_w=0.07, bevel_seg=2)
add_box('R1_Trim', (2.36, 0.14, 2.56), loc=(-0.05, 0.62, 0.0), material=M['stoneL'], parent=R1, bevel_w=0.04, bevel_seg=1)
add_box('R1_Body', (2.02, 2.18, 2.06), loc=(-0.08, 1.64, -0.04), material=M['stuccoWarm'], parent=R1, bevel_w=0.055, bevel_seg=2)
# timber frame
for (px, pz) in [(-1.06, 0.98), (0.92, 0.98), (-1.06, -1.04), (0.92, -1.04), (-0.06, 0.99)]:
    add_box('R1_Post', (0.19, 2.2, 0.19), loc=(px, 1.64, pz), material=M['timber'], parent=R1, bevel_w=0.03, bevel_seg=1)
for py in (0.7, 2.62):
    add_box('R1_RailF', (2.06, 0.17, 0.2), loc=(-0.06, py, 0.99), material=M['timber'], parent=R1, bevel_w=0.03, bevel_seg=1)
    add_box('R1_RailB', (2.06, 0.17, 0.2), loc=(-0.06, py, -1.05), material=M['timber'], parent=R1, bevel_w=0.03, bevel_seg=1)
for sx in (-1.08, 0.96):
    add_box('R1_SideRail', (0.2, 0.17, 2.06), loc=(sx, 2.6, -0.02), material=M['timber'], parent=R1, bevel_w=0.03, bevel_seg=1)
# bay display window on front
add_window(R1, 'R1_BayWin', -0.06, 1.72, 1.0, 1.5, 1.38, style='rect', cols=3, rows=1,
           glow=M['glow'], frame=M['timberD'], flowerbox=True, flowers=5, trim_glow=True, sill=True)
# bottle shelves in front of the glass (display behind a slightly proud glass case)
add_box('R1_CaseBack', (1.56, 1.12, 0.08), loc=(-0.06, 1.75, 1.055), material=M['roof3'], parent=R1)
for sy in (1.24, 1.64, 2.04):
    add_box('R1_Shelf', (1.5, 0.06, 0.22), loc=(-0.06, sy, 1.13), material=M['timberL'], parent=R1, bevel_w=0.02, bevel_seg=1)
    add_box('R1_ShelfGold', (1.5, 0.035, 0.04), loc=(-0.06, sy + 0.03, 1.24), material=M['brassD'], parent=R1)
cols = [M['glowPink'], M['glowBlue'], M['glowAcid'], M['glow']]
for r in range(3):
    for i in range(5):
        bx = -0.66 + i * 0.30 + (r % 2) * 0.04
        by = 1.27 + r * 0.40
        bm_ = cols[(i + r * 2) % 4]
        add_lathe = lathe('R1_Bottle', [(0.006, 0.0), (0.085, 0.0), (0.09, 0.10), (0.065, 0.20), (0.035, 0.25), (0.035, 0.32), (0.05, 0.34)],
                          loc=(bx, by, 1.16), material=bm_, parent=R1, segs=10)
        add_cyl('R1_Cork', 0.04, 0.038, 0.06, loc=(bx, by + 0.365, 1.16), material=M['timberL'], parent=R1, segs=8)
        if (i + r) % 2 == 0:
            star('R1_BottleStar', 5, 0.065, 0.025, 0.025, loc=(bx, by + 0.12, 1.265), material=M['brass'], parent=R1)
# window-case glass sheen strips
add_box('R1_CaseGlassBar', (0.035, 1.12, 0.03), loc=(-0.06, 1.75, 1.27), material=M['glassCool'], parent=R1)
# little crooked roof
shingle_roof(R1, 'R1_RoofL', (-1.08, 2.66), (-0.06, 3.38), -1.28, 1.24, roof_mats, thickness=0.15, rows=5, tile_w=0.44, scallop=False, gold_ridge=False, ridge=False)
shingle_roof(R1, 'R1_RoofR', (1.04, 2.64), (-0.06, 3.38), -1.28, 1.24, roof_mats, thickness=0.15, rows=5, tile_w=0.44, scallop=False, gold_ridge=False, ridge=False)
add_box('R1_Ridge', (0.28, 0.24, 2.72), loc=(-0.06, 3.40, -0.02), material=M['roof3'], parent=R1, bevel_w=0.055, bevel_seg=2)
add_cyl('R1_RidgeGold', 0.07, 0.07, 2.76, loc=(-0.06, 3.54, -0.02), rot=(math.pi / 2, 0, 0), material=M['brass'], parent=R1, segs=8)
add_ico('R1_RoofFinial', 0.15, 1, loc=(-0.06, 3.72, 1.22), material=M['brass'], parent=R1)
star('R1_RoofStar', 5, 0.17, 0.07, 0.04, loc=(-0.06, 3.96, 1.22), material=M['brass'], parent=R1)
add_cone('R1_RoofSpire', 0.1, 0.28, loc=(-0.06, 3.9, 1.22), material=M['brassD'], parent=R1, segs=6)
# herbs hanging under the R1 eave
for i in range(4):
    hx = -0.75 + i * 0.44
    add_cyl('R1_HerbString', 0.012, 0.012, 0.22, loc=(hx, 2.56, 1.16), material=M['timberL'], parent=R1, segs=4)
    add_cone('R1_HerbBundle', 0.13, 0.36, loc=(hx, 2.33, 1.16), material=M['leaf'] if i % 2 else M['leaf2'], parent=R1, segs=5)
    add_ico('R1_HerbFlower', 0.065, 0, loc=(hx + 0.04, 2.43, 1.18), material=M['flowerC'] if i % 2 else M['flowerB'], parent=R1)
add_window(R1, 'R1_SideWin', -1.12, 1.72, -0.08, 0.68, 0.9, ry=-math.pi / 2, style='round', glow=M['glowBlue'], frame=M['timberD'], sill=False)

# ================================================================== ROOM 2 — music room + gramophone
R2 = node('Room2', root, loc=(4.25, 0, 0.10))
add_box('R2_Foundation', (2.55, 0.58, 2.55), loc=(0.0, 0.29, 0.0), material=M['stone'], parent=R2, bevel_w=0.07, bevel_seg=2)
add_box('R2_Trim', (2.66, 0.14, 2.66), loc=(0.0, 0.62, 0.0), material=M['stoneL'], parent=R2, bevel_w=0.04, bevel_seg=1)
add_box('R2_Body', (2.3, 2.42, 2.2), loc=(-0.05, 1.75, -0.06), material=M['stucco2'], parent=R2, bevel_w=0.06, bevel_seg=2, rot=(0, 0, -0.025))
for (px, pz) in [(-1.18, 1.0), (1.0, 1.0), (-1.18, -1.08), (1.0, -1.08), (-0.1, 1.0)]:
    add_box('R2_Post', (0.2, 2.48, 0.2), loc=(px, 1.77, pz), material=M['timber'], parent=R2, bevel_w=0.03, bevel_seg=1)
for py in (0.72, 2.86):
    add_box('R2_RailF', (2.34, 0.19, 0.22), loc=(-0.08, py, 1.01), material=M['timber'], parent=R2, bevel_w=0.03, bevel_seg=1)
    add_box('R2_RailB', (2.34, 0.19, 0.22), loc=(-0.08, py, -1.1), material=M['timber'], parent=R2, bevel_w=0.03, bevel_seg=1)
diag(R2, -1.12, 0.84, -0.72, 1.5, 1.0, 0.14, 0.18, M['timberL'])
diag(R2, 0.95, 0.84, 0.58, 1.5, 1.0, 0.14, 0.18, M['timberL'])
# bay window, wide and bright
add_window(R2, 'R2_BayWin', -0.08, 1.82, 1.04, 1.62, 1.5, style='arch', cols=3, rows=1,
           glow=M['glowWarm'], frame=M['timberD'], shutters=M['door2'], flowerbox=True, flowers=5, trim_glow=True)
add_window(R2, 'R2_EastWin', 1.08, 1.8, 0.0, 0.8, 1.25, ry=math.pi / 2, style='arch', cols=2, rows=1, glow=M['glow'], frame=M['timberD'], flowerbox=True, flowers=3)
# little roof
shingle_roof(R2, 'R2_RoofL', (-1.46, 2.94), (-0.06, 3.84), -1.4, 1.34, roof_mats, thickness=0.16, rows=6, tile_w=0.46, scallop=True, gold_ridge=False, ridge=False)
shingle_roof(R2, 'R2_RoofR', (1.34, 2.94), (-0.06, 3.84), -1.4, 1.34, roof_mats, thickness=0.16, rows=6, tile_w=0.46, scallop=True, gold_ridge=False, ridge=False)
add_box('R2_Ridge', (0.3, 0.26, 2.9), loc=(-0.06, 3.86, -0.03), material=M['roof3'], parent=R2, bevel_w=0.06, bevel_seg=2)
add_cyl('R2_RidgeGold', 0.075, 0.075, 2.94, loc=(-0.06, 4.02, -0.03), rot=(math.pi / 2, 0, 0), material=M['brass'], parent=R2, segs=8)
for fz in (1.38, -1.44):
    add_sphere('R2_RidgeBall', 0.15, loc=(-0.06, 4.14, fz), material=M['brass'], parent=R2, segs=10, rings=6)
    star('R2_RidgeStar', 5, 0.16, 0.065, 0.04, loc=(-0.06, 4.38, fz), material=M['brass'], parent=R2)
# ---- golden gramophone horn on the roof (the icon of the music wing)
HG = node('R2_Gramophone', R2, loc=(0.16, 3.84, 0.24), rot=(-0.32, 0.08, -0.12))
# cabinet & tone arm base
add_box('R2_GramBox', (0.86, 0.48, 0.68), loc=(0.0, 0.02, 0.02), material=M['timber'], parent=HG, bevel_w=0.06, bevel_seg=2)
add_box('R2_GramBoxGold', (0.9, 0.09, 0.72), loc=(0.0, 0.26, 0.02), material=M['brassD'], parent=HG, bevel_w=0.025, bevel_seg=1)
add_cyl('R2_GramDisc', 0.24, 0.24, 0.035, loc=(0.0, 0.32, 0.06), material=M['roof3'], parent=HG, segs=18)
add_cyl('R2_GramLabel', 0.09, 0.09, 0.036, loc=(0.0, 0.345, 0.06), material=M['brass'], parent=HG, segs=12)
add_cyl('R2_GramStem', 0.1, 0.14, 0.65, loc=(-0.28, 0.6, -0.14), rot=(0.2, 0, -0.12), material=M['brassD'], parent=HG, segs=12)
# horn neck curving up and forward
tube('R2_HornNeck', [(-0.28, 0.68, -0.14), (-0.2, 1.02, -0.05), (-0.02, 1.26, 0.08), (0.2, 1.36, 0.16)],
     radius=[0.11, 0.115, 0.15, 0.2], material=M['brass'], parent=HG, sides=12)
# giant flaring morning-glory bell, authored pointing +Y (lathe) at the end of neck
bell = node('R2_HornBell', HG, loc=(0.12, 1.30, 0.15), rot=(0.06, 0, -0.10))
BS = 0.80
lathe('R2_BellOuter', [(0.18 * BS, 0.0), (0.23 * BS, 0.16), (0.30 * BS, 0.34), (0.42 * BS, 0.54), (0.60 * BS, 0.72), (0.80 * BS, 0.86), (0.95 * BS, 0.94), (1.0 * BS, 1.02)],
      loc=(0, 0, 0), material=M['brass'], parent=bell, segs=24, smooth=True, sharp_deg=70.0)
lathe('R2_BellInner', [(0.82 * BS, 0.84), (0.72 * BS, 0.82), (0.6 * BS, 0.77), (0.52 * BS, 0.7), (0.42 * BS, 0.68), (0.02, 0.68)],
      loc=(0, 0, 0), material=M['roof3'], parent=bell, segs=24, smooth=True, sharp_deg=70.0)
add_torus('R2_BellRim', 1.0 * BS, 0.07, loc=(0, 1.02, 0), rot=(math.pi / 2, 0, 0), material=M['brassD'], parent=bell, major_segs=28, minor_segs=8)
add_torus('R2_BellRimGold', 0.97 * BS, 0.032, loc=(0, 0.98, 0), rot=(math.pi / 2, 0, 0), material=M['brass'], parent=bell, major_segs=28, minor_segs=6)
# curved ribs along the outside of the bell
for k in range(6):
    a = k / 6 * math.tau
    pts = []
    for (rr, hh) in [(0.2, 0.06), (0.26, 0.2), (0.34, 0.4), (0.48, 0.6), (0.68, 0.78), (0.9, 0.93), (1.0, 1.02)]:
        pts.append((math.cos(a) * rr * BS, hh, math.sin(a) * rr * BS))
    tube('R2_BellRib', pts, radius=[0.042, 0.04, 0.038, 0.036, 0.034, 0.032, 0.028], material=M['brassD'], parent=bell, sides=6)
# scalloped petal lip around the rim
for k in range(8):
    a = k / 8 * math.tau + 0.2
    add_sphere('R2_BellPetal', 0.2, loc=(math.cos(a) * 0.99 * BS, 1.02, math.sin(a) * 0.99 * BS), scale=(1.0, 0.42, 1.0),
               material=M['brass'] if k % 2 else M['brassD'], parent=bell, segs=10, rings=6)
# gramophone crank + floating notes
add_cyl('R2_CrankRod', 0.035, 0.035, 0.42, loc=(0.5, 0.12, 0.14), rot=(0, 0, math.pi / 2), material=M['brassD'], parent=HG, segs=8)
add_sphere('R2_CrankKnob', 0.085, loc=(0.72, 0.12, 0.14), material=M['brass'], parent=HG, segs=10, rings=6)
# floating golden stars on the roof, rising from the horn
for i, (nx, ny, nz) in enumerate([(-0.8, 1.35, 0.35), (-0.42, 1.8, 0.55), (0.95, 1.45, 0.2), (1.2, 1.92, -0.05), (0.72, 2.1, 0.45), (0.05, 2.42, 0.2)]):
    star('R2_NoteStar', 5, 0.13 + (i % 2) * 0.045, 0.055, 0.04, loc=(nx, ny, nz), rot=(0.2 * (i % 2), 0.3 * i, 0.3 * i), material=M['brass'], parent=HG)
    add_cyl('R2_NoteStem', 0.016, 0.016, 0.3, loc=(nx + 0.09, ny - 0.16, nz), rot=(0, 0, -0.3), material=M['brassD'], parent=HG, segs=5)

# ================================================================== ROOM 3 — glass greenhouse dome
R3 = node('Room3', root, loc=(-4.33, 3.46, 0.20))
add_cyl('R3_Base', 1.12, 1.2, 0.46, loc=(0, 0.08, 0), material=M['timber'], parent=R3, segs=20, bevel_w=0.035)
add_torus('R3_BaseGold', 1.14, 0.06, loc=(0, 0.31, 0), rot=(math.pi / 2, 0, 0), material=M['brassD'], parent=R3, major_segs=22, minor_segs=6)
add_cyl('R3_BaseTop', 1.06, 1.06, 0.07, loc=(0, 0.33, 0), material=M['soil'], parent=R3, segs=20)
# teal glass dome
add_sphere('R3_Glass', 1.0, loc=(0, 0.36, 0), scale=(1.0, 1.12, 1.0), material=M['glassG'], parent=R3, segs=24, rings=14)
# ribs: meridian arcs via tubes from base ring up to apex
for k in range(8):
    a = k / 8 * math.tau
    pts = []
    for t in range(10):
        ang = (t / 9.0) * math.pi * 0.5
        rr = math.cos(ang) * 1.035
        yy = 0.36 + math.sin(ang) * 1.16
        pts.append((math.cos(a) * rr, yy, math.sin(a) * rr))
    tube('R3_Rib', pts, radius=0.045, material=M['copper'], parent=R3, sides=6)
for (yr, rr) in [(0.5, 1.0), (0.85, 0.90), (1.16, 0.72), (1.38, 0.42)]:
    add_torus('R3_Ring', rr + 0.01, 0.04, loc=(0, yr, 0), rot=(math.pi / 2, 0, 0), material=M['copper'] if yr != 0.85 else M['brass'], parent=R3, major_segs=22, minor_segs=6)
add_cyl('R3_FinialStem', 0.05, 0.08, 0.44, loc=(0, 1.68, 0), material=M['brass'], parent=R3, segs=8)
add_sphere('R3_FinialBall', 0.14, loc=(0, 1.94, 0), material=M['brass'], parent=R3, segs=12, rings=8)
star('R3_FinialStar', 5, 0.2, 0.085, 0.04, loc=(0, 2.2, 0), material=M['brass'], parent=R3)
# lush plants inside
add_cyl('R3_Trunk', 0.06, 0.1, 0.7, loc=(0.02, 0.7, 0.0), rot=(0.06, 0, 0.08), material=M['timberL'], parent=R3, segs=8)
for i, (lx, ly, lz, rotz, sc) in enumerate([(-0.42, 0.86, 0.1, 0.8, 0.95), (0.42, 0.95, -0.02, -0.78, 1.0), (-0.2, 1.12, 0.22, 0.42, 0.85), (0.25, 1.22, 0.14, -0.4, 0.8), (-0.5, 0.68, -0.15, 1.15, 0.7), (0.55, 0.72, 0.2, -1.05, 0.72)]):
    add_sphere('R3_GreatLeaf', 0.3, loc=(lx, ly, lz), rot=(0.2, 0.3 * i, rotz), scale=(1.5 * sc, 0.32 * sc, 0.72 * sc), material=[M['leaf'], M['leaf2'], M['leafBlue'], M['leaf']][i % 4], parent=R3, segs=10, rings=6)
# glowing orchid bloom
for k in range(6):
    a = k / 6 * math.tau
    add_sphere('R3_BloomPetal', 0.17, loc=(0.03 + math.cos(a) * 0.24, 1.32 + math.sin(a * 2) * 0.04, 0.12 + math.sin(a) * 0.24),
               rot=(0.2, -a, 0.3), scale=(1.3, 0.32, 0.75), material=M['glowPink'], parent=R3, segs=10, rings=6)
add_sphere('R3_BloomHeart', 0.14, loc=(0.03, 1.36, 0.12), material=M['glow'], parent=R3, segs=12, rings=8)
for k in range(3):
    a = k / 3 * math.tau + 0.4
    add_lathe_ = lathe('R3_Mushroom', [(0.025, 0), (0.05, 0.1), (0.035, 0.24), (0.12, 0.3), (0.11, 0.36), (0.02, 0.38)],
                       loc=(math.cos(a) * 0.62, 0.38, math.sin(a) * 0.62), material=M['glowAcid'], parent=R3, segs=8)

# ================================================================== ROOM 4 — attic observatory tower
R4 = node('Room4', root, loc=(1.45, 6.15, -0.70))
# walls from world y 4.62..6.95  -> local y -1.53..0.80
add_box('R4_Body', (2.32, 2.25, 2.12), loc=(0, -0.36, 0.0), material=M['stucco'], parent=R4, bevel_w=0.06, bevel_seg=2)
add_box('R4_Sill', (2.5, 0.2, 2.3), loc=(0, -1.44, 0.0), material=M['timberD'], parent=R4, bevel_w=0.04, bevel_seg=1)
for (px, pz) in [(-1.12, 1.02), (1.12, 1.02), (-1.12, -1.02), (1.12, -1.02), (0.0, 1.03)]:
    add_box('R4_Post', (0.19, 2.28, 0.19), loc=(px, -0.36, pz), material=M['timber'], parent=R4, bevel_w=0.03, bevel_seg=1)
for py in (-1.28, 0.6):
    add_box('R4_RailF', (2.36, 0.17, 0.2), loc=(0, py, 1.03), material=M['timber'], parent=R4, bevel_w=0.03, bevel_seg=1)
    add_box('R4_RailB', (2.36, 0.17, 0.2), loc=(0, py, -1.03), material=M['timber'], parent=R4, bevel_w=0.03, bevel_seg=1)
# star-map window on front face
add_window(R4, 'R4_StarWin', 0.12, -0.32, 1.08, 1.02, 1.02, style='round', glow=M['glowCool'], frame=M['timberD'], trim_glow=True, sill=True)
# golden constellations over the blue glass
for (sx_, sy_, ss) in [(-0.15, 0.0, 0.075), (0.25, 0.22, 0.06), (0.32, -0.2, 0.055), (-0.1, -0.32, 0.05), (0.06, 0.36, 0.05)]:
    star('R4_ConstStar', 5, ss * 2.2, ss, 0.025, loc=(0.12 + sx_, -0.32 + sy_, 1.145), material=M['brass'], parent=R4)
for (ax1, ay1, ax2, ay2) in [(-0.15, 0.0, 0.25, 0.22), (0.25, 0.22, 0.32, -0.2), (0.32, -0.2, -0.1, -0.32)]:
    diag(R4, 0.12 + ax1, -0.32 + ay1, 0.12 + ax2, -0.32 + ay2, 1.14, 0.028, 0.02, M['brass'], bevel_w=0.0)
# little balcony + railing under the star window
add_box('R4_Balcony', (1.5, 0.1, 0.52), loc=(0.08, -0.98, 1.3), material=M['timber'], parent=R4, bevel_w=0.03, bevel_seg=1)
for k in range(6):
    add_cyl('R4_Baluster', 0.035, 0.045, 0.42, loc=(-0.56 + k * 0.26, -0.74, 1.52), material=M['brassD'], parent=R4, segs=6)
add_box('R4_BalconyRail', (1.5, 0.07, 0.09), loc=(0.08, -0.51, 1.52), material=M['brass'], parent=R4, bevel_w=0.025, bevel_seg=1)
# brass telescope poking out
TEL = node('R4_Telescope', R4, loc=(-0.62, -0.2, 1.08), rot=(-0.72, 0.2, -0.5))
add_cyl('R4_TelTube', 0.11, 0.17, 1.25, loc=(0, 0.44, 0), material=M['brass'], parent=TEL, segs=14)
add_cyl('R4_TelBand', 0.19, 0.19, 0.11, loc=(0, 0.88, 0), material=M['brassD'], parent=TEL, segs=14)
add_cyl('R4_TelBand2', 0.15, 0.15, 0.08, loc=(0, 0.3, 0), material=M['brassD'], parent=TEL, segs=14)
add_cyl('R4_TelLens', 0.135, 0.135, 0.04, loc=(0, 1.08, 0), material=M['glowCool'], parent=TEL, segs=14)
add_torus('R4_TelRim', 0.17, 0.03, loc=(0, 1.06, 0), rot=(math.pi / 2, 0, 0), material=M['brass'], parent=TEL, major_segs=16, minor_segs=5)
# orrery on the balcony side
ORR = node('R4_Orrery', R4, loc=(0.72, -0.58, 1.38))
add_cyl('R4_OrrBase', 0.2, 0.26, 0.08, loc=(0, -0.34, 0), material=M['brassD'], parent=ORR, segs=12)
add_cyl('R4_OrrStem', 0.035, 0.05, 0.66, loc=(0, -0.02, 0), material=M['brass'], parent=ORR, segs=8)
add_torus('R4_OrrRing1', 0.36, 0.028, loc=(0, 0.3, 0), rot=(1.15, 0.1, 0.2), material=M['brass'], parent=ORR, major_segs=22, minor_segs=5)
add_torus('R4_OrrRing2', 0.24, 0.024, loc=(0, 0.32, 0), rot=(0.55, 0.3, -0.5), material=M['brassD'], parent=ORR, major_segs=20, minor_segs=5)
add_sphere('R4_OrrSun', 0.11, loc=(0, 0.3, 0), material=M['glow'], parent=ORR, segs=12, rings=8)
add_sphere('R4_OrrPlanetA', 0.065, loc=(0.35, 0.3, 0.02), material=M['glowBlue'], parent=ORR, segs=10, rings=6)
add_sphere('R4_OrrPlanetB', 0.055, loc=(-0.18, 0.38, 0.2), material=M['glowPink'], parent=ORR, segs=10, rings=6)
add_ico('R4_OrrPlanetC', 0.05, 1, loc=(0.08, 0.55, 0.05), material=M['glowAcid'], parent=ORR)
# steep witch-hat tower roof: 4-sided pyramid, slightly skewed, with shingle tiers
PYR = node('R4_Pyramid', R4, loc=(0.06, 0.76, -0.02), rot=(0.03, 0.2, -0.04))
HS = 0.72
# base tiers as stacked roof slabs like layered witch hat (world peak about 8.3)
lathe('R4_Hat', [(1.80, 0.0), (1.70, 0.08), (1.38, 0.24), (1.24, 0.30), (1.00, 0.50), (0.86, 0.57), (0.60, 0.80), (0.48, 0.88), (0.24, 1.15), (0.08, 1.40), (0.02, 1.52)],
      loc=(0, 0, 0), material=M['roof'], parent=PYR, segs=4, ry_offset=math.pi / 4, smooth=False, sharp_deg=20)
for (rr, yy, mm) in [(1.56, 0.16, M['roof2']), (1.10, 0.47, M['roof4']), (0.66, 0.81, M['roof2']), (0.28, 1.18, M['roof4'])]:
    lathe('R4_HatBand', [(rr + 0.12, yy - 0.025), (rr + 0.18, yy + 0.025), (rr + 0.02, yy + 0.12), (rr - 0.02, yy + 0.075)],
          material=mm, parent=PYR, segs=4, ry_offset=math.pi / 4, smooth=False, sharp_deg=20)
add_torus('R4_HatEave', 1.80, 0.085, loc=(0, 0.02, 0), rot=(math.pi / 2, 0, 0), material=M['roof3'], parent=PYR, major_segs=4, minor_segs=5, start=math.pi / 4)
add_cyl('R4_HatFinial', 0.04, 0.065, 0.36, loc=(-0.05, 1.66, 0.02), rot=(0.1, 0, 0.2), material=M['brassD'], parent=PYR, segs=8)
star('R4_HatStar', 8, 0.22, 0.085, 0.055, loc=(-0.08, 1.88, 0.04), rot=(0, 0.3, 0.2), material=M['brass'], parent=PYR)
add_sphere('R4_HatStarGem', 0.07, loc=(-0.08, 1.88, 0.085), material=M['glowCool'], parent=PYR, segs=10, rings=6)
# little gable lucarne on the tower roof front
add_box('R4_Lucarne', (0.58, 0.5, 0.34), loc=(0.06, 1.02, 0.92), material=M['stucco2'], parent=R4, bevel_w=0.035, bevel_seg=1)
add_box('R4_LucarneGlass', (0.28, 0.3, 0.06), loc=(0.06, 1.02, 1.10), material=M['glowWarm'], parent=R4)
add_box('R4_LucarneBarV', (0.045, 0.32, 0.05), loc=(0.06, 1.02, 1.14), material=M['timberD'], parent=R4)
add_box('R4_LucarneBarH', (0.30, 0.045, 0.05), loc=(0.06, 1.02, 1.14), material=M['timberD'], parent=R4)
add_box('R4_LucarneRoofL', (0.52, 0.09, 0.46), loc=(-0.14, 1.37, 0.93), rot=(0, 0, 0.62), material=M['roof2'], parent=R4, bevel_w=0.025, bevel_seg=1)
add_box('R4_LucarneRoofR', (0.52, 0.09, 0.46), loc=(0.26, 1.37, 0.93), rot=(0, 0, -0.62), material=M['roof2'], parent=R4, bevel_w=0.025, bevel_seg=1)
# tiny flag from the finial
add_box('R4_FlagPole', (0.035, 0.42, 0.035), loc=(0.24, 1.55, -0.06), rot=(0, 0, -0.3), material=M['iron'], parent=R4)
add_box('R4_Flag', (0.36, 0.21, 0.03), loc=(0.42, 1.68, -0.06), rot=(0, 0.15, 0.12), material=M['door2'], parent=R4, bevel_w=0.015, bevel_seg=1)
add_torus('R4_FlagGold', 0.05, 0.018, loc=(0.42, 1.68, -0.02), material=M['brass'], parent=R4, major_segs=10, minor_segs=4)

# ================================================================== ROOM 5 — little blue bedroom dormer
R5 = node('Room5', root, loc=(-1.05, 4.72, 2.20))
# local y -0.45..1.08
add_box('R5_Body', (1.94, 1.52, 1.28), loc=(0, 0.31, 0.0), material=M['stuccoBlue'], parent=R5, bevel_w=0.055, bevel_seg=2)
add_box('R5_Sill', (2.1, 0.15, 1.42), loc=(0, -0.47, 0.0), material=M['timberD'], parent=R5, bevel_w=0.035, bevel_seg=1)
for px in (-0.94, 0.94):
    add_box('R5_CornerPost', (0.17, 1.54, 0.17), loc=(px, 0.31, 0.62), material=M['timber'], parent=R5, bevel_w=0.03, bevel_seg=1)
add_box('R5_Rail', (1.96, 0.15, 0.17), loc=(0, 0.98, 0.63), material=M['timber'], parent=R5, bevel_w=0.03, bevel_seg=1)
# gable triangle at front
gable_wall(R5, 'R5_Gable', 0.0, 0.64, 1.94, 0.24, 1.04, 1.52, M['stuccoBlue'], peak_offset=0.02)
diag(R5, -0.99, 1.04, 0.02, 1.53, 0.78, 0.16, 0.16, M['timber'], bevel_w=0.025)
diag(R5, 0.99, 1.04, 0.02, 1.53, 0.78, 0.16, 0.16, M['timber'], bevel_w=0.025)
add_box('R5_GableKing', (0.15, 0.5, 0.15), loc=(0.02, 1.25, 0.78), material=M['timber'], parent=R5, bevel_w=0.025, bevel_seg=1)
# roof: ridge along Z, slopes descending left/right; deep overhang
shingle_roof(R5, 'R5_RoofL', (-1.24, 1.0), (0.02, 1.64), -0.72, 1.04, roof_mats, thickness=0.15, rows=4, tile_w=0.42, scallop=True, gold_ridge=False, ridge=False)
shingle_roof(R5, 'R5_RoofR', (1.28, 1.0), (0.02, 1.64), -0.72, 1.04, roof_mats, thickness=0.15, rows=4, tile_w=0.42, scallop=True, gold_ridge=False, ridge=False)
add_box('R5_Ridge', (0.24, 0.2, 1.88), loc=(0.02, 1.68, 0.16), material=M['roof3'], parent=R5, bevel_w=0.055, bevel_seg=2)
add_cyl('R5_RidgeGold', 0.05, 0.05, 1.92, loc=(0.02, 1.81, 0.16), rot=(math.pi / 2, 0, 0), material=M['brass'], parent=R5, segs=8)
for fz in (1.12, -0.76):
    add_sphere('R5_RidgeBall', 0.095, loc=(0.02, 1.9, fz), material=M['brass'], parent=R5, segs=10, rings=6)
    star('R5_RidgeStar', 5, 0.115, 0.048, 0.03, loc=(0.02, 2.06, fz), material=M['brass'], parent=R5)
# round glowing window with criss-cross mullions
add_window(R5, 'R5_RoundWin', 0.29, 0.26, 0.67, 0.72, 0.72, style='round', glow=M['glow'], frame=M['timberD'], trim_glow=True, sill=True)
# diagonal lattice cross
for ang in (0.785, -0.785):
    add_box('R5_WinCross', (0.05, 0.94, 0.055), loc=(0.29, 0.26, 0.755), rot=(0, 0, ang), material=M['timberD'], parent=R5)
# tiny curtains
for sx in (-1, 1):
    add_sphere('R5_Curtain', 0.15, loc=(0.29 + sx * 0.26, 0.28, 0.74), rot=(0, 0, sx * 0.3), scale=(0.55, 1.0, 0.25), material=M['flowerC'], parent=R5, segs=10, rings=6)
# little blue door with gold star plate
add_box('R5_DoorFrame', (0.72, 1.18, 0.12), loc=(-0.48, 0.0, 0.67), material=M['timberD'], parent=R5, bevel_w=0.035, bevel_seg=2)
add_box('R5_Door', (0.58, 1.04, 0.09), loc=(-0.48, -0.03, 0.73), material=M['door'], parent=R5, bevel_w=0.045, bevel_seg=2)
add_box('R5_DoorPanel', (0.4, 0.42, 0.04), loc=(-0.48, -0.28, 0.79), material=M['door2'], parent=R5, bevel_w=0.025, bevel_seg=1)
add_box('R5_DoorPanel2', (0.4, 0.26, 0.04), loc=(-0.48, 0.2, 0.79), material=M['door2'], parent=R5, bevel_w=0.025, bevel_seg=1)
star('R5_DoorStar', 5, 0.13, 0.055, 0.035, loc=(-0.48, 0.22, 0.83), material=M['brass'], parent=R5)
add_sphere('R5_DoorKnob', 0.055, loc=(-0.72, -0.02, 0.81), material=M['brass'], parent=R5, segs=10, rings=6)
add_box('R5_DoorStep', (0.74, 0.1, 0.3), loc=(-0.48, -0.56, 0.8), material=M['stoneL'], parent=R5, bevel_w=0.03, bevel_seg=1)
# tiny hanging star mobile under a little bracket
MZ = 0.9
add_box('R5_MobileBracket', (0.8, 0.055, 0.055), loc=(0.3, 0.94, MZ), material=M['brassD'], parent=R5, bevel_w=0.018, bevel_seg=1)
add_cyl('R5_MobileBracketStem', 0.03, 0.035, 0.34, loc=(-0.06, 0.94, MZ), rot=(0, 0, 0.5), material=M['brassD'], parent=R5, segs=6)
star('R5_MobileStar0', 5, 0.12, 0.05, 0.035, loc=(0.04, 0.68, MZ), material=M['brass'], parent=R5)
star('R5_MobileStar1', 5, 0.09, 0.038, 0.03, loc=(0.2, 0.56, MZ), material=M['glowCool'], parent=R5)
star('R5_MobileStar2', 5, 0.075, 0.032, 0.03, loc=(0.52, 0.63, MZ), material=M['brass'], parent=R5)
add_cyl('R5_MobileString', 0.012, 0.012, 0.34, loc=(0.04, 0.84, MZ), material=M['brassD'], parent=R5, segs=5)
add_cyl('R5_MobileString2', 0.012, 0.012, 0.42, loc=(0.2, 0.78, MZ), material=M['brassD'], parent=R5, segs=5)
add_cyl('R5_MobileString3', 0.012, 0.012, 0.31, loc=(0.52, 0.81, MZ), material=M['brassD'], parent=R5, segs=5)
# flower box under the round window
for (fx, fc) in [(0.02, M['flowerA']), (0.24, M['flowerB']), (0.46, M['flowerC']), (0.62, M['flowerA'])]:
    add_ico('R5_FlowerLeaf', 0.13, 0, loc=(fx, 0.74, 0.9), scale=(1.0, 0.7, 0.55), material=M['leaf2'], parent=R5)
    add_ico('R5_Flower', 0.08, 1, loc=(fx + 0.03, 0.84, 0.94), material=fc, parent=R5)
add_box('R5_FlowerBox', (0.88, 0.2, 0.26), loc=(0.3, 0.67, 0.88), material=M['timber'], parent=R5, bevel_w=0.03, bevel_seg=1)
# little carved brackets holding the dormer against the roof edge
for sx in (-1, 1):
    tube('R5_Bracket', [(sx * 0.72, -0.42, 0.1), (sx * 0.8, -0.72, 0.34), (sx * 0.72, -0.9, 0.62), (sx * 0.6, -0.92, 0.82)],
         radius=[0.075, 0.065, 0.055, 0.04], material=M['timberD'], parent=R5, sides=7)
    add_ico('R5_BracketBoss', 0.075, 0, loc=(sx * 0.72, -0.42, 0.1), material=M['brassD'], parent=R5)

# ================================================================== PACK DOWN DRAW CALLS
def descendants(o):
    out = []
    for c in o.children:
        out.append(c)
        out.extend(descendants(c))
    return out


def pack_tree(top, prefix, exclude=()):
    """Join all meshes under `top` (skipping excluded subtrees) by material to cut draw calls."""
    ex = list(exclude)
    def blocked(o):
        p = o
        while p is not None and p is not top:
            if p in ex:
                return True
            p = p.parent
        return False
    meshes = [o for o in descendants(top) if o.type == 'MESH' and not blocked(o)]
    groups = {}
    for o in meshes:
        key = o.data.materials[0].name if o.data.materials else 'none'
        groups.setdefault(key, []).append(o)
    # join groups
    joined_count = 0
    for key, objs in groups.items():
        if not objs:
            continue
        target = join(objs, f'{prefix}_{key}')
        joined_count += 1
    return len(meshes), joined_count

excl = [R1, R2, R3, R4, R5, smoke]
print('PACK base', pack_tree(root, 'HouseBase', exclude=excl + [UP]))
print('PACK upper', pack_tree(UP, 'HouseUpper'))
for rn, pf in [(R1, 'Room1'), (R2, 'Room2'), (R3, 'Room3'), (R4, 'Room4'), (R5, 'Room5')]:
    print('PACK', pf, pack_tree(rn, pf))

# keep required empties even if they are empty: Room1..Room5, SmokeAnchor, Chimney, UpperFloor
for n in (R1, R2, R3, R4, R5, smoke, UP):
    print('NODE', n.name, 'parent', n.parent.name if n.parent else None, 'loc', tuple(round(v, 2) for v in n.location))

# ---- stats
tris = 0
for o in bpy.data.objects:
    if o.type == 'MESH':
        me = o.data
        tris += sum(max(1, len(p.vertices) - 2) for p in me.polygons)
print('TRIS', tris, 'MESHES', sum(1 for o in bpy.data.objects if o.type == 'MESH'))
mins = [1e9, 1e9, 1e9]; maxs = [-1e9, -1e9, -1e9]
bpy.context.view_layer.update()
for o in bpy.data.objects:
    if o.type != 'MESH':
        continue
    for corner in o.bound_box:
        w = o.matrix_world @ Vector(corner)
        tx, ty, tz = w.x, w.z, -w.y
        for i, v in enumerate((tx, ty, tz)):
            mins[i] = min(mins[i], v); maxs[i] = max(maxs[i], v)
print('BOUNDS x %.2f..%.2f  y %.2f..%.2f  z %.2f..%.2f' % (mins[0], maxs[0], mins[1], maxs[1], mins[2], maxs[2]))
os.makedirs(os.path.join(ROOT_DIR, 'blender', 'source'), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT_DIR, 'blender', 'source', 'house.blend'))
export_glb('house.glb')
