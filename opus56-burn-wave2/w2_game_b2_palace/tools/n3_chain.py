"""参道の真珠の鎖の玉に印を付ける（半径を負にする）。姫が縁石を越えるあいだだけ、そこの鎖が下りて道をあける。$W2TMP/glb の beads_*.bin を直す（何度でも同じ結果）"""
import os, sys, json; import numpy as np; from scipy.spatial import cKDTree
TMP = os.environ.get('W2TMP', '/tmp/claude-0/s/082130935698/scratchpad/w2'); B2 = os.environ.get('B2ROOT', '/tmp/claude-0/s/082130935698/scratchpad/B'); sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), B2]
from common import read
T = cKDTree(np.asarray(read(f'{B2}/cache/s1_beads.tsg')['CP'])[:, :3]); n = 0
for e in json.load(open(f'{TMP}/glb/manifest.json')):
    if e['group'] != 'beads': continue
    f = f"{TMP}/glb/{e['name']}.bin"; b = bytearray(open(f, 'rb').read()); g = lambda k: np.frombuffer(b, dtype=np.float32, count=e['attrs'][k][1] // 4, offset=e['attrs'][k][0]); P = g('POSITION').reshape(-1, 3); R = g('_CLEAR').copy(); d, _ = T.query(P); m = d < 2e-3; R = np.where(m, -np.abs(R), np.abs(R)).astype(np.float32); o, l = e['attrs']['_CLEAR'][:2]; b[o:o + l] = R.tobytes(); open(f, 'wb').write(b); n += m.sum()
print('鎖の玉', n)
