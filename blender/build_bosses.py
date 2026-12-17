"""Build the four Blender bosses. Run: blender --background --factory-startup --python blender/build_bosses.py [-- name ...]"""
import sys, os, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import boss_brindle, boss_fiddler, boss_rootqueen, boss_auctioneer

BUILDERS = {
    'brindle': boss_brindle.build_brindle,
    'fiddler': boss_fiddler.build_fiddler,
    'rootqueen': boss_rootqueen.build_rootqueen,
    'auctioneer': boss_auctioneer.build_auctioneer,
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
print('BOSSES_DONE', 'ok=' + ','.join(n for n in names if n not in failed), 'failed=' + ','.join(failed))
if failed:
    sys.exit(1)
