# measure_light.py B1_SOURCE_DIR > light.json — the colour temperature of every light source of the pearl palace, worked out from the colours written in the approved source code
import sys, re, json, math, glob, os
import numpy as np
B = sys.argv[1]
# ---- CIE 1931 colour matching (Wyman, Sloan, Shirley 2013, multi-lobe fit) and the Planckian locus made from it
def g(x, m, a, b): t = (x - m) * np.where(x < m, a, b); return np.exp(-.5 * t * t)
W = np.arange(380, 781, 1.)
X = .362 * g(W, 442., .0624, .0374) + 1.056 * g(W, 599.8, .0264, .0323) - .065 * g(W, 501.1, .0490, .0382)
Y = .821 * g(W, 568.8, .0213, .0247) + .286 * g(W, 530.9, .0613, .0322); Z = 1.217 * g(W, 437., .0845, .0278) + .681 * g(W, 459., .0385, .0725)
def uv(x, y, z): d = x + 15 * y + 3 * z; return np.array([4 * x / d, 6 * y / d])
KS = np.exp(np.linspace(math.log(1000), math.log(100000), 6000)); L = []
for T in KS: s = W ** -5. / (np.exp(1.4388e7 / (W * T)) - 1); L.append(uv((s * X).sum(), (s * Y).sum(), (s * Z).sum()))
L = np.array(L); M = np.array([[.4124564, .3575761, .1804375], [.2126729, .7151522, .0721750], [.0193339, .1191920, .9503041]])
def cct(rgb): q = uv(*(M @ np.maximum(np.array(rgb, float), 0))); d = np.hypot(*(L - q).T); i = int(d.argmin()); return float(KS[i]), float(d[i] * (1 if q[1] > L[i][1] else -1))
def oklch(l, c, h):
    a, b = c * math.cos(math.radians(h)), c * math.sin(math.radians(h)); v = [(l + .3963377774 * a + .2158037573 * b) ** 3, (l - .1055613458 * a - .0638541728 * b) ** 3, (l - .0894841775 * a - 1.2914855480 * b) ** 3]
    return np.maximum(np.array([[4.0767416621, -3.3077115913, .2309699292], [-1.2684380046, 2.6097574011, -.3413193965], [-.0041960863, -.7034186147, 1.7076147010]]) @ np.array(v), 0)
light = lambda C, H: oklch(.8, C, H)  # lightcol(C, H, power): only chroma and hue count, the lightness is replaced by the power
lum = lambda c: float(np.dot(c, [.2126, .7152, .0722]))
def one(C, H, P=None):
    k, d = cct(light(C, H)); r = {'K': round(k) if k < 25000 and abs(d) < .02 else '黒体の線の外（色のついた光）', 'duv': round(d, 4), 'C': C, 'H': H}
    if P is not None: r['強さ'] = P
    return r
R = {'検算': {'D65の白 (理論 6504K)': round(cct([1, 1, 1])[0]), 'sRGBで書いた電球色 A光源 (理論 2856K)': round(cct(np.linalg.inv(M) @ np.array([1.09850, 1, .35585]))[0])}}
look = open(B + '/src/look.cpp').read(); mat = open(B + '/src/materials.cpp').read()
num = lambda pat, s: [float(x) for x in re.search(pat, s).groups()]
sc, sh, si = num(r'E\("SC",\.?([\d.]+)f\),E\("SH",(\d+)\),E\("SI",([\d.]+)', look); sc = float(re.search(r'E\("SC",([\d.]+)f', look)[1]); sd = np.array(num(r'E\("SX",(-?[\d.]+)f\),E\("SY",([\d.]+)f\),E\("SZ",([\d.]+)f', look)); sd /= np.linalg.norm(sd)
R['日の光'] = {**one(sc, sh, si), '高さの角度': round(math.degrees(math.asin(sd[1])), 1), '向き(x右,y上,z手前)': [round(float(x), 3) for x in sd]}
def lc(name): m = re.search(name + r'=lightcol\(([\d.]+)f,([\d.]+),([\d.]+)f', look); return float(m[1]), float(m[2]), float(m[3])
env = {'水の上の方': lc('top'), '水平の方': lc(',hor'), '下の方': lc(',low')}; R['まわりの水の光'] = {k: one(*v) for k, v in env.items()}; R['まわりの水の光']['水面の明るい窓'] = one(.06, 95, 1.3)
# the light of the water that falls on a level surface, seen through nothing: cosine-weighted mean of the sky function of look.cpp (without the window of the surface)
acc = np.zeros(3)
for i in range(400):
    y = math.sqrt((i + .5) / 400); acc += light(env['水平の方'][0], env['水平の方'][1]) * env['水平の方'][2] / lum(light(env['水平の方'][0], env['水平の方'][1])) * (1 - y ** .6) + light(env['水の上の方'][0], env['水の上の方'][1]) * env['水の上の方'][2] / lum(light(env['水の上の方'][0], env['水の上の方'][1])) * y ** .6
k, d = cct(acc / 400); R['床に届く水の光'] = {'K': '黒体の線の外（青緑）' if abs(d) > .02 or k > 25000 else round(k), '計算値K': round(k), 'duv': round(d, 4)}
def glow(n): m = re.search(r'M\("' + n + r'".*?s\.emit=\{[\d.]+f?,([\d.]+)f,([\d.]+)\};s\.glow=([\d.]+)f?', mat); return float(m[1]), float(m[2]), float(m[3])
R['窓とランプの材質'] = {k: one(*glow(k)) for k in ['glass_warm', 'glass_rose', 'glass_aqua', 'glow_warm', 'glow_aqua', 'glow_pink', 'biolum', 'jelly']}
P = [float(x) for x in re.findall(r'lightcol\((\.\d+)f?,66,E\("KI"', look)]; R['姫だけを照らす反射板'] = {'暖かい主光': one(.050, 66, 14), '青紫のふち': one(.060, 288, 9), '水色の補い': one(.045, 200, .8)}
F = []
for f in sorted(glob.glob(B + '/sectors/**/*.sg', recursive=True) + glob.glob(B + '/grammar/*.sg')):
    for n, l in enumerate(open(f), 1):
        for m in re.finditer(r'\blight\(([^()]*(?:\([^()]*\)[^()]*)*)\)', l):
            a = m[1]
            if 'power' not in a: continue
            h = re.search(r'\bh=(\d+|sel\([^)]*\)|pick\([^)]*\))', a); c = re.search(r'\bc=(\.?\d*\.?\d+)', a); hs = [70.] if not h else [float(x) for x in re.findall(r'\d+', h[1].split(',', 1)[1] if h[1].startswith('sel') else h[1])]
            for x in hs: F.append((float(c[1]) if c else .08, x, os.path.relpath(f, B) + ':' + str(n)))
        for m in re.finditer(r'\b(?:mat|emit)=oklch\((\.\d+),(\.\d+),(\d+)\)\s*glow', l): F.append((float(m[2]), float(m[3]), os.path.relpath(f, B) + ':' + str(n)))
for f in sorted(glob.glob(B + '/src/assets/*.cpp') + glob.glob(B + '/sectors/**/*.cpp', recursive=True)):
    for n, l in enumerate(open(f), 1):
        for m in re.finditer(r'lightcol\((\.?\d*\.?\d+)f?,(\d+)', l): F.append((float(m[1]), float(m[2]), os.path.relpath(f, B) + ':' + str(n)))
warm = [q for q in F if 48 <= q[1] <= 85]; oth = [q for q in F if q not in warm]; T = np.array([cct(light(q[0], q[1]))[0] for q in warm]); D = np.array([cct(light(q[0], q[1]))[1] for q in warm])
R['ランプ（置かれた灯り）'] = {'数えた箇所': len(F), '電球色の箇所': len(warm), 'K': {k: round(float(v)) for k, v in zip(['最小', '5%', '中央', '95%', '最大'], np.percentile(T, [0, 5, 50, 95, 100]))}, 'duv': [round(float(D.min()), 4), round(float(D.max()), 4)], 'OKLCHの色相': [min(q[1] for q in warm), max(q[1] for q in warm)], 'OKLCHの彩度': [min(q[0] for q in warm), max(q[0] for q in warm)]}
R['色のついたランプ'] = sorted({f'C{q[0]} H{q[1]:g} {q[2]}' for q in oth})
json.dump(R, sys.stdout, ensure_ascii=False, indent=1)
