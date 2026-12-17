"""Build all nine regular foes. Run: blender --background --factory-startup --python blender/build_foes.py [-- name ...]"""
import sys, os, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import foes_a, foes_b, foes_c

BUILDERS = {
    'mothkin': foes_a.build_mothkin,
    'thornling': foes_a.build_thornling,
    'potboggart': foes_a.build_potboggart,
    'spoonimp': foes_b.build_spoonimp,
    'rattlebones': foes_b.build_rattlebones,
    'marrowmutt': foes_b.build_marrowmutt,
    'skullflower': foes_c.build_skullflower,
    'maskrow': foes_c.build_maskrow,
    'lanternwisp': foes_c.build_lanternwisp,
}

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
names = [a for a in args if a in BUILDERS] or list(BUILDERS)
failed = []
for n in names:
    try:
        BUILDERS[n]()
    except Exception:
        failed.append(n)
        print(f'FAILED {n}')
        traceback.print_exc()
print('FOES_DONE', 'ok=' + ','.join(n for n in names if n not in failed), 'failed=' + ','.join(failed))
if failed:
    sys.exit(1)
