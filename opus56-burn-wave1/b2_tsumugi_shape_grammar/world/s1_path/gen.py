"""S1 参道・橋・大階段・泡と真珠の泉。python3 world/s1_path/gen.py → cache/s1.json（一発で全部）。下見は  gen.py floor → cache/s1_floor.json のように部分だけ。
通しは互いに頼らない組を別の過程で同時に彫る：[床] と [親柱→路肩] → [泉] と [橋]。まとめる順は一列で彫るのと同じなので、出来る物も同じ（--seq で一列）"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib, pickle, subprocess, time
from base import *
ALL = ['floor', 'props', 'shoulder', 'spring', 'bridge']; NOTE = 'S1 参道・橋・大階段・泡と真珠の泉'; part = lambda m: os.path.join(CACHE, f's1_part_{m}.pkl')
def carve(b, m): t = time.time(); importlib.import_module(m).go(b); print(m, round(time.time() - t, 1), 's', flush=True)
def one(m, known):
    """段 m だけを空の袋で彫り、中身を控える。known=先に出来た段（部品と物質の名だけ借りる）"""
    b = Bag('s1', NOTE)
    for k in known: q = pickle.load(open(part(k), 'rb')); b.parts.update(q['parts']); b.mats.update(q['mats'])
    carve(b, m); pickle.dump({k: getattr(b, k) for k in ('parts', 'mats', 'buf', 'objs', 'lts', 'log')}, open(part(m), 'wb'))
def together():
    t0 = time.time(); b = Bag('s1', NOTE); [os.path.exists(part(m)) and os.remove(part(m)) for m in ALL]
    go = lambda m, *known: subprocess.Popen([sys.executable, os.path.abspath(__file__), '--one', m, *known])
    def wait(p):
        if p.wait(): raise SystemExit(f'段が失敗した: {p.args[3]}')
    f = go('floor'); wait(go('props')); wait(go('shoulder', 'props')); s = go('spring', 'props', 'shoulder'); wait(f); r = go('bridge', 'floor', 'props', 'shoulder'); wait(s); wait(r)
    for m in ALL:
        q = pickle.load(open(part(m), 'rb')); b.parts.update(q['parts']); b.mats.update(q['mats']); b.objs += q['objs']; b.lts += q['lts']; [b.buf.setdefault(n, []).extend(L) for n, L in q['buf'].items()]
        for k, v in q['log'].items(): b.log[k] = b.log[k] + v if k in b.log and isinstance(v, (int, float)) else v
        os.remove(part(m))
    b.t0 = t0; b.write()
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['--one']: one(a[1], a[2:])
    elif not a: together()
    else:
        pick = ALL if a == ['--seq'] else a; b = Bag('s1' if a == ['--seq'] else 's1_' + '-'.join(pick), NOTE); [carve(b, m) for m in pick]; b.write()
