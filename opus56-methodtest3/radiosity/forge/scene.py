"""場面ぜんぶ：中庭＋噴水・アーチ・カーテン＋プリンセス。scene.py <出力名> [aぶ部品だけ: her]"""
from kit import *
from light import light
import arch, props, body, dress, hair, carry
def princess(S):
    i0 = len(S.m); D = np.load(body.CACHE + '/body.npz'); keep = dress.build(S); I = D['I'][keep[D['I']].all(1)]; u, inv = np.unique(I, return_inverse=True); I = inv.reshape(I.shape); C = D['C'][u].copy(); sc = np.load(body.CACHE + '/scalp.npz')['dn']; hd = D['head'] > -.16; full = np.zeros(len(D['P'])); full[hd] = sc; full = full[u][:, None]; C = C * (1 - .85 * full) + lch(.42, .060, 58) * .85 * full   # 分け目に見える地肌を髪の色へ寄せる
    S.mesh('skin', (D['P'][u], D['N'][u], I, C), lch(*body.SKIN), 'skin', h=.03, attr=D['attr'][u], smooth=2); body.eyes(S); body.facehair(S); hair.build(S); carry.build(S)
    for m in S.m[i0:]: m['meta']['who'] = 0 if m['name'] in ('hrose', 'hleaf', 'stems') else 2 if m['name'] == 'tails' else 1
if __name__ == '__main__':
    name = sys.argv[1]; S = Scene(); S.light = light(); part = sys.argv[2:]
    if 'her' in part: M = lch(.93, .0075, 85); S.lm('floor', [rect([-2, 0, -3], [7, 0, 0], [0, 0, 7], [0, 1, 0], 9, 9)], M, 'marble', h=.3, dens=.3); S.lm('inner', [rect([-2, 0, -2.2], [7, 0, 0], [0, 4, 0], [0, 0, 1], 9, 9), rect([4.5, 0, -3], [0, 0, 7], [0, 4, 0], [-1, 0, 0], 9, 9), rect([-2, 0, 4], [7, 0, 0], [0, 5, 0], [0, 0, -1], 9, 9)], M, 'marble', h=.35, dens=.3)
    else: arch.build(S); props.build(S)
    princess(S); r = S.write(f'{BUILD}/{name}', 1024 if 'her' in part else 2048, 37.); T = V_ = 0
    for m in sorted(r, key=lambda m: -len(m['V']) * (len(m['inst']) if m.get('inst') is not None else 1) * (m['two'] + 1)):
        k = len(m['inst']) if m.get('inst') is not None else 1; T += len(m['I']) * k
        if m['kind'] == 'vtx': n = len(m['V']) * k * (m['two'] + 1) // (6 if 'strands' in m['meta'] else 1); V_ += n; (n > 15000) and print(f"{m['name']}:{n}", end='  ')
    print('\n三角形', T, '頂点の光', V_)
