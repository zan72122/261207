"""意味マップの統合。区画の出力（配置と同時に作られた sem.json）と、親が作る固定の要素をまとめ、生成コード側の構造物一覧と件数を突き合わせる。
 python -m core.semantics → semantics.json"""
import json, os, numpy as np
from core.paths import ROOT
from core import terrain as TR
from render.shots import PRINCESS
def fixed():
    from sim.spring import SPR, CH
    T = TR.load(); x, y = PRINCESS['xy']; g = float(T.height(x, y)); E = lambda id, ty, p, b, inter=None, coll='box': dict(id=id, type=ty, position=[round(float(q), 3) for q in p], bounds=[round(float(q), 3) for q in b], yaw_deg=0., movable=None, interact=inter, collision=dict(shape='box', center=[round(float(q), 3) for q in p], size=[round(float(q), 3) for q in b], yaw_deg=0.) if coll == 'box' else dict(shape='cylinder', center=[round(float(q), 3) for q in p], radius=round(max(b[0], b[2]) / 2, 3), height=round(b[1], 3)))
    L = [E('hero.princess', 'character', (x, y, g + .68), (.75, 1.36, .75), dict(pos=[x, y - .6, g + 1.], action='greet'), 'cylinder'), E('water.moon_spring', 'water', (0, -8, -1.1), (70, 2.2, 56), dict(pos=[-1., -33.5, 0.], action='splash')), E('water.west_stream', 'water', (float(CH[:, 0].mean()), float(CH[:, 1].mean()), -.4), (float(np.ptp(CH[:, 0])), .8, float(np.ptp(CH[:, 1]))), dict(pos=[-40., 24.2, -.3], action='splash')), E('water.west_sink', 'water', (float(CH[-1, 0]), float(CH[-1, 1]), -1.), (10, 1., 8), None)]
    return L + [E(f'water.spring_boil_{i}', 'water', (a, b, 0.), (2.4 * w + .6, .2, 2.4 * w + .6), dict(pos=[a, b, .05], action='ripple'), 'cylinder') for i, (a, b, w) in enumerate(SPR)]
def main():
    A = fixed(); exp = {'fixed': len(A)}; got = {'fixed': len(A)}; d = os.path.join(ROOT, 'zones')
    for z in sorted(os.listdir(d)):
        f = os.path.join(d, z, 'out', 'sem.json')
        if z.startswith('_') or not os.path.exists(f): continue
        s = json.load(open(f)); st = json.load(open(os.path.join(d, z, 'out', 'info.json')))['stats']; got[z] = len(s); exp[z] = st['sem_expected']; A += s
    ids = [q['id'] for q in A]; assert len(ids) == len(set(ids)); ty = {}
    for q in A: ty[q['type']] = ty.get(q['type'], 0) + 1
    out = dict(version=1, units='m', axes='x=東 y=北 z=上', bounds_order='[w(x), h(z), d(y)]（yaw_deg で回転する前の寸法）', count=len(A), expected=sum(exp.values()), per_group=got, types=ty, entries=A); json.dump(out, open(os.path.join(ROOT, 'semantics.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('意味マップ', len(A), '件 / 生成側', sum(exp.values()), '件', '一致' if got == exp else '不一致', ty, '可動', sum(q['movable'] is not None for q in A), '反応', sum(q['interact'] is not None for q in A)); return got == exp
if __name__ == '__main__': raise SystemExit(0 if main() else 1)
