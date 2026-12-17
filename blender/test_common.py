import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset_scene()
root = node('TestRoot')
body = node('Body', root, loc=(0, 1, 2))
m1 = mat('M_Rock', '#3b3b8f', metallic=0.1, roughness=0.4)
m2 = mat('M_Glow', '#ffd166', emission='#ffd166', emission_strength=2.0)
box = add_box('Box', (0.5, 0.8, 0.3), loc=(0.2, 0.4, 0.1), rot=(0.1, 0.3, 0.05), material=m1, parent=body, bevel_w=0.03)
cyl = add_cyl('Cyl', 0.2, 0.3, 0.9, loc=(-0.6, 0.45, 0), material=m1, parent=body)
sph = add_sphere('Ball', 0.3, loc=(0, 1.1, 0), material=m2, parent=body)
lt = lathe('Vase', [(0.25, 0.0), (0.4, 0.2), (0.3, 0.6), (0.18, 0.8), (0.22, 0.95)], loc=(0.9, 0, 0), material=m1, parent=body, segs=18)
tb = tube('Tube', [(0, 0, 0), (0.1, 0.4, 0.1), (0.35, 0.8, 0.2), (0.7, 0.9, 0.1)], radius=[0.12, 0.1, 0.07, 0.03], material=m1, parent=body, loc=(-1, 0, 0))
tt = add_torus('Ring', 0.3, 0.05, loc=(0, 1.8, 0), rot=(math.pi / 2, 0, 0), material=m2, parent=body)
st = star('Star', 5, 0.2, 0.09, 0.05, loc=(0.9, 1.3, 0), material=m2, parent=body)
export_glb('_test.glb')
print('OBJECTS', [(o.name, o.type, tuple(round(x, 3) for x in o.location)) for o in bpy.data.objects])
