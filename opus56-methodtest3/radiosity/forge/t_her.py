"""王女だけの試し場。python3 forge/t_her.py 部品... （body eyes hair dress ...）"""
from kit import *
from light import light
import body
S = Scene(); S.light = light(); M = lch(.93, .0075, 85)
S.lm('floor', [rect([-2, 0, -3], [7, 0, 0], [0, 0, 7], [0, 1, 0], 9, 9)], M, 'marble', h=.3, dens=.3); S.lm('walls', [rect([-2, 0, -2.2], [7, 0, 0], [0, 4, 0], [0, 0, 1], 9, 9), rect([4.5, 0, -3], [0, 0, 7], [0, 4, 0], [-1, 0, 0], 9, 9), rect([-2, 0, 4], [7, 0, 0], [0, 5, 0], [0, 0, -1], 9, 9)], M, 'marble', h=.35, dens=.3)
a = sys.argv[1:]
D = np.load(body.CACHE + '/body.npz'); keep = None
if 'dress' in a: import dress; keep = dress.build(S)
I = D['I'] if keep is None else D['I'][keep[D['I']].all(1)]; S.mesh('skin', (D['P'], D['N'], I, D['C']), lch(*body.SKIN), 'skin', h=.03, attr=D['attr'], smooth=2)
if 'eyes' in a: body.eyes(S); body.facehair(S)
if 'hair' in a: import hair; hair.build(S)
if 'props' in a: import carry; carry.build(S)
S.write(BUILD + '/t_her', 1024, 40.)
