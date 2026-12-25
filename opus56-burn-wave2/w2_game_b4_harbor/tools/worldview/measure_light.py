# measure_light.py — the colour temperature of every light source of the harbour, worked out from the colours written in the approved source code.
#   python3 -I tools/worldview/measure_light.py B4_SOURCE_DIR dist > light.json
import sys, re, json, math, glob, os
import numpy as np
from PIL import Image
B4, DIST = sys.argv[1], sys.argv[2]
# ---- CIE 1931 colour matching (Wyman, Sloan, Shirley 2013, multi-lobe fit) and the Planckian locus made from it
def g(x, m, a, b): t = (x - m) * np.where(x < m, a, b); return np.exp(-.5 * t * t)
W = np.arange(380, 781, 1.)
X = .362 * g(W, 442., .0624, .0374) + 1.056 * g(W, 599.8, .0264, .0323) - .065 * g(W, 501.1, .0490, .0382)
Y = .821 * g(W, 568.8, .0213, .0247) + .286 * g(W, 530.9, .0613, .0322); Z = 1.217 * g(W, 437., .0845, .0278) + .681 * g(W, 459., .0385, .0725)
def uv(x, y, z): d = x + 15 * y + 3 * z; return np.array([4 * x / d, 6 * y / d])
KS = np.exp(np.linspace(math.log(1000), math.log(100000), 6000)); L = []
for T in KS: s = W ** -5. / (np.exp(1.4388e7 / (W * T)) - 1); L.append(uv((s * X).sum(), (s * Y).sum(), (s * Z).sum()))
L = np.array(L)
def cct(rgb): # linear sRGB -> (K, distance from the black body line; + is greenish)
    M = np.array([[.4124564, .3575761, .1804375], [.2126729, .7151522, .0721750], [.0193339, .1191920, .9503041]]); q = uv(*(M @ np.maximum(np.array(rgb, float), 0))); d = np.hypot(*(L - q).T); i = int(d.argmin()); return float(KS[i]), float(d[i] * (1 if q[1] > L[i][1] else -1))
def oklch(l, c, h):
    a, b = c * math.cos(math.radians(h)), c * math.sin(math.radians(h)); v = [(l + .3963377774 * a + .2158037573 * b) ** 3, (l - .1055613458 * a - .0638541728 * b) ** 3, (l - .0894841775 * a - 1.2914855480 * b) ** 3]
    return np.maximum(np.array([[4.0767416621, -3.3077115913, .2309699292], [-1.2684380046, 2.6097574011, -.3413193965], [-.0041960863, -.7034186147, 1.7076147010]]) @ np.array(v), 0)
light = lambda C, H: oklch(.8, C, H) # lightcol() in src/core.h: only chroma and hue of a light count, its lightness is replaced by the power
def one(C, H): k, d = cct(light(C, H)); return {'K': round(k), 'duv': round(d, 4), 'C': C, 'H': H}
R = {'検算': {'D65の白 (理論 6504K)': round(cct([1, 1, 1])[0]), 'sRGBで書いた電球色 A光源 (理論 2856K)': round(cct(np.linalg.inv(np.array([[.4124564, .3575761, .1804375], [.2126729, .7151522, .0721750], [.0193339, .1191920, .9503041]])) @ np.array([1.09850, 1, .35585]))[0])}}
num = r'\s*(-?\d*\.?\d+)f?\s*'; pat = re.compile(r'(lampI|glow)\(\s*(?:Lch)?\{' + num + ',' + num + ',' + num + r'\}'); found = []
for f in sorted(glob.glob(B4 + '/zones/*/*.cpp') + glob.glob(B4 + '/src/*.cpp')):
    for n, line in enumerate(open(f, errors='replace'), 1):
        for m in pat.finditer(line): found.append((m[1], float(m[3]), float(m[4]), os.path.relpath(f, B4) + ':' + str(n)))
warm = [q for q in found if q[1] <= .16 and q[2] >= 48]; other = [q for q in found if q not in warm]
T = np.array([cct(light(q[1], q[2]))[0] for q in warm]); D = np.array([cct(light(q[1], q[2]))[1] for q in warm])
R['町の灯り'] = {'数えた箇所': len(found), '電球色・炎色の箇所': len(warm), 'K': {k: round(float(v)) for k, v in zip(['最小', '5%', '中央', '95%', '最大'], np.percentile(T, [0, 5, 50, 95, 100]))}, 'OKLCHの色相': [min(q[2] for q in warm), max(q[2] for q in warm)], 'OKLCHの彩度': [min(q[1] for q in warm), max(q[1] for q in warm)], 'duv': [round(float(D.min()), 4), round(float(D.max()), 4)]}
fire = [q for q in other if 40 <= q[2] <= 52]; F = [cct(light(q[1], q[2])) for q in fire]; other = [q for q in other if q not in fire]
R['炭火・かがり火'] = {'箇所': len(fire), 'K': [round(min(f[0] for f in F)), round(max(f[0] for f in F))], 'duv': [round(min(f[1] for f in F), 4), round(max(f[1] for f in F), 4)], 'OKLCHの色相': [min(q[2] for q in fire), max(q[2] for q in fire)], 'OKLCHの彩度': [min(q[1] for q in fire), max(q[1] for q in fire)], '出所': sorted({q[3] for q in fire})}
R['それ以外の色の灯り'] = sorted({f'C{q[1]} H{q[2]:g} {q[3]}' for q in other})
mat = open(B4 + '/src/matlib.cpp').read(); m = re.search(r'winLit\(float p,int style,bool nee\)\{vec3 e1=lightcol\((.*?)f,(\d+),p\),e2=lightcol\((.*?)f,(\d+),p\),wall=lightcol\((.*?)f,(\d+),p\)', mat)
R['窓の灯り'] = {'窓a': one(float(m[1]), float(m[2])), '窓b': one(float(m[3]), float(m[4])), '室内の壁の照り返し': one(float(m[5]), float(m[6]))}
s = re.search(r'S\.sun\.E=lightcol\(([\d.]+)f,([\d.]+)', open(B4 + '/src/main.cpp').read()); R['夕日'] = one(float(s[1]), float(s[2]))
R['ゲームの灯りの色 uLampC (1.654,.877,.294)'] = dict(zip(['K', 'duv'], [round(cct([1.654, .877, .294])[0]), round(cct([1.654, .877, .294])[1], 4)]))
R['月'] = {'K': round(cct([.93, .87, .74])[0])}; R['星'] = {'K': round(cct([.95, .97, 1.1])[0])}
# ---- the light of the sky that falls on level snow, exactly as the game gathers it (main.js ambientFrom), for the three moods
im = np.asarray(Image.open(DIST + '/sky.webp').convert('RGB').resize((128, 32), Image.BILINEAR)).astype(float) / 255; el = np.radians(90 - (np.arange(32) + .5) / 32 * 95); w = np.where(el > 0, np.sin(el) * np.cos(el), 0); amb = ((im ** 2.2 * 2.5) * w[:, None, None]).sum((0, 1)) / (w.sum() * 128) * np.array([.80, .955, 1.19])
R['空の光'] = {}
for k, t in {'薄暮 (灯りなし)': (.30, .40, .66), '半分灯った時': (.52, .56, .80), '全灯・納品画の夕方': (1, 1, 1)}.items(): K, d = cct(amb * np.array(t)); R['空の光'][k] = {'K': 'locusの外（25000K超の青）' if K > 25000 else round(K), '計算値K': round(K), 'duv': round(d, 4)}
hz = im[int((90 - 4) / 95 * 32)] ** 2.2; R['空の見た目の色域'] = '画面の色として測る（measure_image.py）'
if len(sys.argv) > 3: # the lights an extension brought: python3 … SRC_DIR(viewer/src)
    E = {}
    for f, names in {'magic.js': 'マフの灯り・金の粉', 'a14_lanterns.js': '空へ昇る灯籠'}.items():
        for m in re.finditer(r'(?:C|oklch)\((\.\d+), (\.\d+), (\d+)\)', open(sys.argv[3] + '/' + f).read()):
            if float(m[2]) > .05: E.setdefault(names, {})[f'C{m[2]} H{m[3]}'] = one(float(m[2]), float(m[3]))
    R['拡充の光源'] = E
json.dump(R, sys.stdout, ensure_ascii=False, indent=1)
