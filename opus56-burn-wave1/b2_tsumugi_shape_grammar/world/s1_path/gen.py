"""S1 参道・橋・大階段・泡と真珠の泉。python3 world/s1_path/gen.py → cache/s1.json（一発で全部）。下見は  gen.py floor → cache/s1_floor.json のように部分だけ"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib, time
from base import *
ALL = ['floor', 'props', 'shoulder', 'spring', 'bridge']
if __name__ == '__main__':
    pick = sys.argv[1:] or [m for m in ALL if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), m + '.py'))]; b = Bag('s1' if not sys.argv[1:] else 's1_' + '-'.join(pick), 'S1 参道・橋・大階段・泡と真珠の泉')
    for m in pick: t = time.time(); importlib.import_module(m).go(b); print(m, round(time.time() - t, 1), 's', flush=True)
    b.write()
