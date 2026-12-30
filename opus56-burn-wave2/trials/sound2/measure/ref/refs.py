"""録音 → 特徴の数値。録音そのものはどこにも写さない（使い捨て置き場の wav も終わったら消してよい）。
使い方: python3 -I -B measure/ref/refs.py <使い捨て置き場> <VCSLの一覧.json> [追加の一覧.json]"""
import sys, os, json, subprocess, re, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, features as F
TMP, VCSL_LIST, EXTRA = sys.argv[1], sys.argv[2], sys.argv[3:]
VCSL, ESC, DIRT = '/home/user/sgossner/vcsl/', '/home/user/karolpiczak/esc-50/', '/home/user/tidalcycles/dirt-samples/'


def load(p):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(F.SR), '-f', 'f32le', '-'], capture_output=True, stdin=subprocess.DEVNULL).stdout
    return np.frombuffer(b, np.float32).astype(float)


def cut(x, gap=.22, rise=10, top=20, keep=4, maxlen=1.0):
    """1本に何度も鳴る録音を、立ち上がりで切り出す。静かな所から急に大きくなった所だけを、強い順に keep 個まで"""
    e = np.sqrt(F.smooth(x * x, 220))[::44] + 1e-7; d = 20 * np.log10(e); pk = d.max(); on = []; i = 60
    while i < len(d) - 20:
        w = d[i:i + 12].max()
        if w > pk - top and w - np.median(d[i - 50:i - 5]) > rise and (not on or i - on[-1] > gap * 1000): on.append(i); i += 30
        else: i += 1
    out = []
    for a, i in enumerate(on):
        end = min(on[a + 1] - 10 if a + 1 < len(on) else len(d), i + int(maxlen * 1000)); s = x[max(0, i - 8) * 44:end * 44]
        if len(s) > .06 * F.SR: out.append((d[i:i + 40].max(), i, s))
    return [(i, s) for _, i, s in sorted(out, key=lambda r: -r[0])[:keep]]


rows = []; add = lambda mat, inst, src, lic, x, at=None: rows.append(dict(mat=mat, inst=inst, src=src, lic=lic, at=at, f=[round(float(z), 4) for z in F.features(x)]))
for mat, insts in json.load(open(VCSL_LIST)).items():
    for inst, files in insts.items():
        for p in files:
            x = load(VCSL + p)
            if len(x) < 500: print('空', p); continue
            add(mat, 'VCSL ' + inst, 'VCSL/' + p, 'CC0', x)
lic = {}
for l in subprocess.run(['git', '-C', ESC, 'show', 'HEAD:LICENSE'], capture_output=True, text=True).stdout.splitlines():
    m = re.match(r'- \[(\S+)\.ogg\].* by (.+?) \[(CC[^\]]*)\]', l)
    if m: lic[m[1]] = (m[2], m[3])
for f in sorted(os.listdir(ESC + 'audio')):
    if not f.endswith('-15.wav'): continue
    for at, s in cut(load(ESC + 'audio/' + f)): add('water', 'freesound ' + lic[f[:-7]][0], 'ESC-50/audio/' + f, lic[f[:-7]][1] + '（ESC-50 全体は CC BY-NC）', s, at)   # 同じ人の録音は1つの出どころと数える
for d, mat in dict(glasstap='glass', bottle='glass', bubble='water').items():
    for f in sorted(os.listdir(DIRT + d)): add(mat, 'Dirt ' + d, 'Dirt-Samples/%s/%s' % (d, f), '記載なし（測るだけに使用）', load(DIRT + d + '/' + f))
for p in EXTRA:
    for q in json.load(open(p)):
        x = load(q['path'])
        for at, s in cut(x, **q.get('cut', {})) if q.get('cut') is not None else [(None, x)]: add(q['mat'], q['inst'], q['src'], q['lic'], s, at)
json.dump(dict(names=F.NAMES, rows=rows), open(TMP + '/refs.json', 'w'), ensure_ascii=False)
for k, n in sorted(collections.Counter((r['mat'], r['inst']) for r in rows).items()): print(*k, n)
