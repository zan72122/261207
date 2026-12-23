"""紡ぎ彫り法の道具箱：実体の書き出し・OKLCH・描画の起動・現像・覗き窓。単位は全てメートル。"""
import json, os, struct, subprocess, hashlib
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, 'cache'); OUT = os.path.join(ROOT, 'out'); WITNESS = os.path.join(ROOT, 'witness')
BIN = os.path.join(ROOT, 'core/target/release/tsumugi')
os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)

# ---------- 色：全て OKLCH(L, C, h度) で決める ----------
M1 = np.array([[0.8189330101, 0.3618667424, -0.1288597137], [0.0329845436, 0.9293118715, 0.0361456387], [0.0482003018, 0.2643662691, 0.6338517070]])
M2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])
XYZ = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
A1 = M1 @ XYZ; A1 = A1 / A1.sum(1, keepdims=True); A1I = np.linalg.inv(A1)
M2 = M2.copy(); M2[1] -= M2[1].sum() / 3; M2[2] -= M2[2].sum() / 3; M2I = np.linalg.inv(M2)
def lin2lab(c): return np.cbrt(np.maximum(np.asarray(c) @ A1.T, 0)) @ M2.T
def lab2lin(l): return ((np.asarray(l) @ M2I.T) ** 3) @ A1I.T
def lch(L, C, h):
    """OKLCH → 線形sRGB。配列可"""
    L, C, h = np.broadcast_arrays(np.asarray(L, float), np.asarray(C, float), np.asarray(h, float)); r = np.radians(h)
    return np.maximum(lab2lin(np.stack([L, C * np.cos(r), C * np.sin(r)], -1)), 1e-4)
def lcl(L, C, h): return [float(x) for x in lch(L, C, h)]
def light(L, C, h, k): return [float(x) * k for x in lch(L, C, h)]
def srgb(x): x = np.clip(x, 0, 1); return np.where(x <= 0.0031308, x * 12.92, 1.055 * np.power(np.maximum(x, 1e-9), 1 / 2.4) - 0.055)

# ---------- 実体の書き出し ----------
def path(name): return os.path.join(CACHE, name + '.tsg')
def normals(P, I):
    P = np.asarray(P, np.float64); a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; n = np.cross(b - a, c - a)
    N = np.zeros_like(P)
    for k in range(3):
        for j in range(3): N[:, j] += np.bincount(I[:, k], n[:, j], len(P))
    return (N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-20)).astype(np.float32)
def _w(name, head, arrs):
    with open(path(name), 'wb') as f:
        f.write(struct.pack('<6I', 0x474d5354, *head))
        for a in arrs: np.ascontiguousarray(a).tofile(f)
    return name
def mesh(name, P, I, N=None, C=None, A=None, T=None, S=None):
    P = np.asarray(P, np.float32); I = np.asarray(I, np.uint32); N = normals(P, I) if N is None else np.asarray(N, np.float32)
    fl = (C is not None) | (A is not None) << 1 | (T is not None) << 2 | (S is not None) << 3; ar = [P, N]
    for q, k in ((C, 3), (A, 4), (T, 3)):
        if q is not None: ar.append(np.broadcast_to(np.asarray(q, np.float32), (len(P), k)))
    return _w(name, (0, len(P), len(I), 0, fl), ar + [I] + ([np.asarray(S, np.uint8)] if S is not None else []))
def curves(name, strands=None, CP=None, off=None, S=None, C=None):
    """strands: [(n,4)配列...] もしくは CP(点列 xyz+半径) と off"""
    if strands is not None: off = np.concatenate([[0], np.cumsum([len(s) for s in strands])]); CP = np.concatenate(strands)
    CP = np.asarray(CP, np.float32); off = np.asarray(off, np.uint32); n = len(off) - 1
    S = np.zeros((n, 4), np.float32) if S is None else np.broadcast_to(np.asarray(S, np.float32), (n, 4)); ar = [CP, off, S]
    if C is not None: ar.append(np.broadcast_to(np.asarray(C, np.float32), (len(CP), 3)))
    return _w(name, (1, len(CP), n, 0, int(C is not None)), ar)
def spheres(name, P, R, C=None, S=None):
    P = np.asarray(P, np.float32); X = np.concatenate([P, np.broadcast_to(np.asarray(R, np.float32).reshape(-1, 1), (len(P), 1))], 1); n = len(P)
    ar = [X, np.broadcast_to(np.asarray(np.zeros(4) if S is None else S, np.float32), (n, 4))]
    if C is not None: ar.append(np.broadcast_to(np.asarray(C, np.float32), (n, 3)))
    return _w(name, (2, n, 0, 0, int(C is not None)), ar)
def insts(name, M, tint=None):
    """M: (n,3,4) の変換, tint: (n,3)"""
    M = np.asarray(M, np.float32).reshape(-1, 12); t = np.ones((len(M), 3), np.float32) if tint is None else np.broadcast_to(np.asarray(tint, np.float32), (len(M), 3))
    p = os.path.join(CACHE, name + '.ins'); np.concatenate([M, t], 1).tofile(p); return p
def load(name):
    b = open(path(name), 'rb').read(); h = struct.unpack('<6I', b[:24]); o = 24; r = {}
    def rd(k, n, m, t=np.float32):
        nonlocal o; r[k] = np.frombuffer(b, t, n * m, o).reshape(n, m); o += n * m * 4
    if h[1] == 0:
        rd('P', h[2], 3); rd('N', h[2], 3)
        for bit, k, m in ((1, 'C', 3), (2, 'A', 4), (4, 'T', 3)):
            if h[5] & bit: rd(k, h[2], m)
        rd('I', h[3], 3, np.uint32)
    elif h[1] == 1: rd('CP', h[2], 4); rd('off', h[3] + 1, 1, np.uint32); rd('S', h[3], 4)
    else: rd('CP', h[2], 4)
    return r

# ---------- 描画と現像 ----------
import contextlib, fcntl, time
@contextlib.contextmanager
def slot(need=2.5):
    """計算の順番待ち：同時に描く数を TSUMUGI_SLOTS（既定2）までに抑え、空きメモリが need GB を切る間は待つ。始まったばかりの隣の描画がこれから使う分も差し引く"""
    n = int(os.environ.get('TSUMUGI_SLOTS', 2)); f = None; t0 = time.time(); D = '/tmp/tsumugi_slots'; os.makedirs(D, exist_ok=True)
    while f is None:
        free = int([l for l in open('/proc/meminfo') if l.startswith('MemAvailable')][0].split()[1]) / 1048576 - 1.3
        for k in range(n):
            try: a, b = open(f'{D}/{k}.need').read().split(); free -= float(b) if time.time() - float(a) < 30 else 0
            except Exception: pass
        for k in range(n):
            if free < need and time.time() - t0 < 600: break
            g = open(f'{D}/{k}', 'w')
            try: fcntl.flock(g, fcntl.LOCK_EX | fcntl.LOCK_NB); f = g; q = f'{D}/{k}.need'; open(q, 'w').write(f'{time.time()} {need}'); break
            except OSError: g.close()
        if f is None: time.sleep(.4)
    try: yield
    finally:
        try: os.remove(q)
        except OSError: pass
        fcntl.flock(f, fcntl.LOCK_UN); f.close()
def mem_gb(objects):
    """場面が載るのに要るメモリの見積り(GB)：実体1個 約100B＋配置"""
    n = 0
    for f in {o['file'] for o in objects}:
        with open(f, 'rb') as q: h = struct.unpack('<6I', q.read(24))
        n += h[3] if h[1] == 0 else max(h[2] - h[3], 0) if h[1] == 1 else h[2]
    return n * 1.05e-7
def render(scene, name, w, h, spp, crop=None, mode='', quiet=False, sample0=0, threads=None):
    s = dict(scene); s.update(w=w, h=h, spp=spp, out=os.path.join(OUT, name + '.raw'), mode=mode, sample0=sample0)
    if crop: s['crop'] = list(crop)
    for o in s['objects']:
        if not o['file'].endswith('.tsg'): o['file'] = path(o['file'])
    js = os.path.join(OUT, name + '.json'); json.dump(s, open(js, 'w'), default=lambda x: np.asarray(x).tolist())
    env = dict(os.environ); 
    if threads: env['RAYON_NUM_THREADS'] = str(threads)
    with slot(max(2.5, 1.0 + mem_gb(s['objects']))): r = subprocess.run([BIN, js], capture_output=True, text=True, env=env, timeout=float(os.environ.get('TSUMUGI_TIMEOUT', 7200)))
    if r.returncode: raise RuntimeError(r.stderr[-2000:])
    lines = [l for l in r.stderr.strip().split('\n') if '%' not in l]; quiet or print(name, '|', ' | '.join(l[10:] for l in lines), flush=True)
    return raw(name)
def raw(name):
    b = np.fromfile(os.path.join(OUT, name + '.raw'), np.float32); w, h = np.frombuffer(b[1:3].tobytes(), np.uint32); return b[4:].reshape(h, w, 12).copy()
_dev = None
def denoise(img, strength=1.0, prefilter=True):
    """Intel OIDN（部品）で残りの粒を均す。strength<1 で生の粒を混ぜ、毛穴や糸目を守る"""
    global _dev
    import oidn_run
    d = oidn_run.run(img[..., :3], np.clip(img[..., 3:6], 0, 1), img[..., 6:9], prefilter)
    return d * strength + img[..., :3] * (1 - strength)
GRADE = dict(ev=-0.12, contrast=1.42, sat=1.10, sh=(0.018, -0.030), hi=(0.004, 0.006))
def develop(c, **kw):
    """線形→表示。対数S字の粘りのある階調を OKLab 上で仕上げ、影は青紫、光は暖色へ。純白・純黒・無彩色を作らない"""
    g = dict(GRADE); g.update(kw); c = np.maximum(np.asarray(c, np.float64), 0) * 2.0 ** g['ev']
    k = 0.10; mix = np.full((3, 3), k / 3) + np.eye(3) * (1 - k); x = c @ mix.T   # 強い光ほど隣の色へ染み出す
    lg = (np.log2(np.maximum(x, 1e-6) / 0.18) + 9.0) / (9.0 + 4.6); lg = np.clip(lg, 0, 1)
    p = 9.0 / 13.6; sl = 2.35 * g['contrast']; y0 = 0.46  # 中間灰 0.18 → 0.46(表示値)
    a = lambda t, l, pw: l * t / (1 + (t / 1.0) ** pw) ** (1 / pw)
    lo = y0 - y0 * ((sl * (p - lg) / y0) / (1 + np.maximum(sl * (p - lg) / y0, 0) ** 1.9) ** (1 / 1.9)); hi = y0 + (1 - y0) * ((sl * (lg - p) / (1 - y0)) / (1 + np.maximum(sl * (lg - p) / (1 - y0), 0) ** 2.6) ** (1 / 2.6))
    d = np.where(lg < p, lo, hi); d = np.clip(d, 0, 1)
    lin = np.where(d <= 0.04045, d / 12.92, ((d + 0.055) / 1.055) ** 2.4); unmix = np.linalg.inv(np.full((3, 3), 0.06 / 3) + np.eye(3) * 0.94); lin = np.maximum(lin @ unmix.T, 0)
    lab = lin2lab(lin); L = lab[..., :1]; ab = lab[..., 1:] * g['sat']
    s = np.clip(1 - L / 0.55, 0, 1) ** 1.6; h = np.clip((L - 0.72) / 0.28, 0, 1) ** 1.5
    ab = ab + s * np.array(g['sh']) + h * np.array(g['hi'])
    L = 0.085 + L * (0.982 - 0.085); C = np.linalg.norm(ab, axis=-1, keepdims=True); ab = ab * np.sqrt(1 + (0.009 / np.maximum(C, 1e-4)) ** 2); C = np.linalg.norm(ab, axis=-1, keepdims=True); mn = 0.009; ab = np.where(C < mn, np.where(C > 1e-6, ab / np.maximum(C, 1e-6), np.array([-0.35, -0.94])) * mn, ab)
    out = lab2lin(np.concatenate([L, ab], -1)); return srgb(out)
def bloom(c, amt=0.05, rad=(3, 9, 27), hw=None):
    from scipy.ndimage import gaussian_filter
    c = np.minimum(c, 40.0); b = sum(gaussian_filter(c, (r, r, 0)) for r in rad) / len(rad); return c * (1 - amt) + b * amt
def save(img8, p, q=95):
    from PIL import Image
    a = (np.clip(img8, 0, 1) * 255 + 0.5).astype(np.uint8)
    n = (a[..., 0] == a[..., 1]) & (a[..., 1] == a[..., 2])  # 8bit化で R=G=B になった画素を寒色へ1段
    a[..., 2] = np.where(n, np.minimum(a[..., 2].astype(int) + 2, 254), a[..., 2]); a = np.clip(a, 1, 254)
    os.makedirs(os.path.dirname(os.path.abspath(p)), exist_ok=True); Image.fromarray(a).save(p, quality=q, subsampling=0) if p.endswith('.jpg') else Image.fromarray(a).save(p)
def peek(scene, name, w=900, h=900, spp=32, crop=None, mode='', dn=True, ev=0.0, scale=1, **kw):
    """覗き窓：任意の場所を任意の倍率で即座に見る"""
    r = render(scene, name, w, h, spp, crop, mode); c = denoise(r) if dn and not mode else r[..., :3]
    o = develop(bloom(c), ev=ev, **kw) if not mode else srgb(c); p = os.path.join(OUT, name + '.png')
    if scale != 1: o = np.repeat(np.repeat(o, scale, 0), scale, 1)
    save(o, p); return p
def cam(pos, look, fov, aperture=0.0, focus=None, shift=(0, 0), up=(0, 1, 0)):
    d = float(np.linalg.norm(np.subtract(look, pos))); return dict(pos=list(map(float, pos)), look=list(map(float, look)), up=list(map(float, up)), fov=float(fov), aperture=float(aperture), focus=float(focus or d), shift=list(map(float, shift)))

# ---------- 補助 ----------
def norm(v, axis=-1): v = np.asarray(v, float); return v / np.maximum(np.linalg.norm(v, axis=axis, keepdims=True), 1e-20)
def ss(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def rot(ax, deg):
    ax = norm(ax); a = np.radians(deg); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
def spline(P, n, closed=False):
    """中心型 Catmull-Rom を等弧長で n 点へ"""
    P = np.asarray(P, float); 
    if len(P) == 2: t = np.linspace(0, 1, n)[:, None]; return P[0] * (1 - t) + P[1] * t
    from scipy.interpolate import CubicSpline
    d = np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1) ** 0.5; t = np.concatenate([[0], np.cumsum(np.maximum(d, 1e-9))]); cs = CubicSpline(t, P, bc_type='natural'); u = np.linspace(0, t[-1], max(n * 8, 200)); q = cs(u)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1))]); w = np.interp(np.linspace(0, s[-1], n), s, u); return cs(w)

# ---------- 立体ノイズ（numba） ----------
import numba as nb
@nb.njit(cache=True, inline='always')
def _h(x, y, z, s):
    h = (x * 374761393 + y * 668265263 + z * 1274126177 + s * 1440865359) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; h = ((h ^ (h >> 16)) * 2246822519) & 0xffffffff; return h ^ (h >> 13)
@nb.njit(cache=True)
def _vn(x, y, z, s):
    xi = int(np.floor(x)); yi = int(np.floor(y)); zi = int(np.floor(z)); fx = x - xi; fy = y - yi; fz = z - zi; fx = fx * fx * fx * (fx * (fx * 6 - 15) + 10); fy = fy * fy * fy * (fy * (fy * 6 - 15) + 10); fz = fz * fz * fz * (fz * (fz * 6 - 15) + 10); r = 0.0
    for i in range(2):
        for j in range(2):
            for k in range(2):
                h = _h(xi + i, yi + j, zi + k, s) & 0xffff; r += (fx if i else 1 - fx) * (fy if j else 1 - fy) * (fz if k else 1 - fz) * h
    return r / 65535.0 * 2 - 1
@nb.njit(parallel=True, cache=True)
def _fbm(P, o, s, rid):
    r = np.empty(len(P), np.float32)
    for i in nb.prange(len(P)):
        x, y, z = P[i, 0], P[i, 1], P[i, 2]; a = .5; v = 0.0
        for k in range(o):
            q = _vn(x, y, z, s + k); v += a * ((1 - 2 * abs(q)) if rid else q); x = x * 2.03 + 17.3; y = y * 2.03 + 5.1; z = z * 2.03 + 9.7; a *= .5
        r[i] = v
    return r
def fbm(P, freq=1.0, octaves=4, seed=0, ridged=False): return _fbm(np.asarray(P, np.float64) * freq, octaves, seed, ridged)
@nb.njit(parallel=True, cache=True)
def _cell(P, s, jit):
    r = np.empty((len(P), 3), np.float32)
    for i in nb.prange(len(P)):
        x, y, z = P[i, 0], P[i, 1], P[i, 2]; xi = int(np.floor(x)); yi = int(np.floor(y)); zi = int(np.floor(z)); d1 = 9.0; d2 = 9.0; hh = 0
        for a in range(-1, 2):
            for b in range(-1, 2):
                for c in range(-1, 2):
                    h = _h(xi + a, yi + b, zi + c, s); u = (h & 1023) / 1023.0; v = ((h >> 10) & 1023) / 1023.0; w = ((h >> 20) & 1023) / 1023.0
                    d = (xi + a + .5 + jit * (u - .5) - x) ** 2 + (yi + b + .5 + jit * (v - .5) - y) ** 2 + (zi + c + .5 + jit * (w - .5) - z) ** 2
                    if d < d1: d2 = d1; d1 = d; hh = h
                    elif d < d2: d2 = d
        r[i, 0] = np.sqrt(d1); r[i, 1] = np.sqrt(d2); r[i, 2] = ((hh * 2654435761) & 0xffff) / 65535.0
    return r
def cell(P, freq=1.0, seed=0, jit=1.0): return _cell(np.asarray(P, np.float64) * freq, seed, jit)
