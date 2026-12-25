#!/usr/bin/env python3
"""semantics.py DIR DIST — 場面の全ての物の一覧（semantics.json）と、遊びに使う数（pearl_data.json）と、泳ぐ物の並び（life.bin）を、変換の道具が書いた表から作る。
DIR には things.tsv（pack が出した、GLB に入った物の全部）、movers.tsv（泳ぐ物）、mats.tsv、paths.json（溝）、tri.npy（見える三角形）がある。
手で足す物は GAME の一覧だけ。件数の突き合わせは tools/check_semantics.py と tests/count.mjs がする。"""
import sys, json, math, collections, base64, re
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse.csgraph import connected_components
from scipy.ndimage import binary_dilation, binary_erosion, distance_transform_edt, label
D, OUT = sys.argv[1:3]; rd = lambda f: [l.rstrip('\n').split('\t') for l in open(D + '/' + f)]; r2 = lambda v: [round(float(x), 2) for x in v]
TH, MV, MT, PA = rd('things.tsv'), rd('movers.tsv'), rd('mats.tsv'), json.load(open(D + '/paths.json')); T = np.load(D + '/tri.npy')
def lin(L, C, H):
    h = math.radians(H); a, b = C * math.cos(h), C * math.sin(h); l, m, s = (L + .3963377774 * a + .2158037573 * b) ** 3, (L - .1055613458 * a - .0638541728 * b) ** 3, (L - .0894841775 * a - 1.2914855480 * b) ** 3
    return np.maximum(0, [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.7076147010 * s])
# ---------------------------------------------------------------- materials: seven texels each (viewer/src/glsl.js reads them)
PAT = {'brick': 11, 'scales': 12, 'mosaic': 13, 'stripes': 7, 'veins': 3}; SOFT = ('seagrass', 'weed', 'kelp', 'grass', 'anem', 'wist', 'ivy', 'bloom'); FLOOR = {}
mats = []
NWM = len(MT); KM = rd('kitspec.tsv') # the shapes that move come from the finished B1 and keep its list of materials; it follows the list of this world
for m in MT + KM:
    f = [float(x) for x in m[3:15]]; nm, pat = m[1], m[2]; b1, b2, em = (lin(*map(float, m[k].split())) for k in (16, 17, 18)); avg = np.maximum((b1 + b2) / 2, 1e-3); em = em / max(1e-4, em @ np.array([.2126, .7152, .0722])); soft = 1. if any(k in nm for k in SOFT) else .55 if 'cloth' in nm or 'silk' in nm else .30 if 'coral_' in nm or 'coralA' in nm else 0.
    fm = 0
    if nm.startswith('floor_') and len(mats) < NWM: fm = FLOOR.setdefault(nm, len(FLOOR))
    mats.append([PAT.get(pat, 0), f[0], f[2], f[3], f[4], f[5], f[6], f[7], f[10], f[11], f[8], f[1], *em, 0, *(b1 / avg), 0, *(b2 / avg), 0, soft, fm, 0, 0])
fmats = [None] * len(FLOOR)
for m in MT:
    if m[1] in FLOOR: fmats[FLOOR[m[1]]] = [list(map(float, m[16].split())), list(map(float, m[17].split()))]
# ---------------------------------------------------------------- where is something solid (half a metre boxes, out to the palace)
def fill(tri, st, lo, n):
    occ = np.zeros(n, bool); a, b, c = tri[:, 0], tri[:, 1], tri[:, 2]; L = np.maximum(np.linalg.norm(b - a, axis=1), np.maximum(np.linalg.norm(c - a, axis=1), np.linalg.norm(c - b, axis=1))); k = np.clip(np.ceil(L / (st * .7)).astype(int), 1, 260)
    for q in np.unique(k):
        s = k == q; i, j = np.meshgrid(np.arange(q + 1), np.arange(q + 1), indexing='ij'); w = i + j <= q; u, v = (i[w] / q)[None, :, None], (j[w] / q)[None, :, None]
        for z in np.array_split(np.nonzero(s)[0], max(1, int(s.sum()) * u.shape[1] // 4000000 + 1)):
            P = a[z][:, None] + (b[z] - a[z])[:, None] * u + (c[z] - a[z])[:, None] * v; g = np.floor((P.reshape(-1, 3) - lo) / st).astype(int); ok = ((g >= 0) & (g < n)).all(1); g = g[ok]; occ[g[:, 0], g[:, 1], g[:, 2]] = True
    return occ
OL, OS, ON = np.array([-150., -6., -260.]), .5, (600, 240, 580); lo, hi = T.min(1), T.max(1); m = ((hi > OL) & (lo < OL + np.array(ON) * OS)).all(1); occ = fill(T[m], OS, OL, ON); print('solid boxes', occ.sum())
def solid(P):
    g = np.floor((P - OL) / OS).astype(int); ok = ((g >= 0) & (g < ON)).all(-1); o = np.zeros(P.shape[:-1], bool); q = g[ok]; o[ok] = occ[q[:, 0], q[:, 1], q[:, 2]]; return o
# ---------------------------------------------------------------- the things that stand still
SOUND = lambda n, m: 'glass' if 'glass' in m or 'glow' in m or 'win' in n or 'amp' in n or 'antern' in n else 'pearl' if 'pearl' in m or 'nacre' in m or n == 'ball' else 'gold' if 'gold' in m and 'cloth' not in m and 'fish' not in m else 'soft' if any(k in m for k in SOFT) or 'cloth' in m or 'silk' in m else 'coral' if 'coral' in m or 'sponge' in m or 'hedge' in m else 'shell' if 'shell' in n.lower() or 'shell' in m or n in ('clam', 'conch', 'scallop', 'nautilus') else 'stone'
LOOSE = ('bread_loaf', 'tea_cup', 'cafe_stool', 'flower_pail', 'cargo', 'pebble'); HANG = ('baker_sign', 'cafe_sign', 'florist_sign', 'tower_bell'); ROCK = HANG + ('shell_parasol', 'mooring_rope'); FLOAT = ('shell_boat', 'row_boat')
NAMES = {'nursery': 'pearl_cradle', 'round_tree': 'coral_tree', 'mooring_rope': 'mooring_rope'}
# the place a thing belongs to: what the place is for can be read from the list as well as from the picture
def place(p): x, z = p[0], p[2]; return 'pavilion' if abs(x) < 10 and z > -19.2 else 'palace' if z < -92 and abs(x) < 32 else 'town' if -43 < x < -7 and -70 < z < -30 else 'harbor' if 8 < x < 45 and -66 < z < -27 else 'way' if abs(x) < 4 and -93 < z else 'sea'
def clean(b): b = re.sub(r'^bake:(G\d_[a-z]+:)?', '', b); b = re.sub(r'^e\d_', '', b); b = re.sub(r'g_.*$|[\d.].*$', '', b).strip('_') or b; return NAMES.get(b, b)
PLANT = ('round_tree', 'coral_hedge', 'seagrass', 'fan', 'anemone', 'lettuce', 'staghorn', 'tuft', 'table', 'softtree', 'brain', 'hedge', 'kelp', 'Bommie', 'tubes', 'whip', 'wisteria', 'ivy', 'tubeworms', 'staghorn')
E = []; cnt = collections.Counter(); thing = np.zeros((len(TH), 4)); KIND = collections.Counter()
for t in TH:
    i, src, name, mat = int(t[0]), int(t[1]), t[2], t[3]; b = np.array(list(map(float, t[4].split()))); a, c = b[:3], b[3:]; w = c - a; mid = (a + c) / 2; base = name.split('|')[0]; r = math.hypot(mid[0], mid[2]); zone = place(mid)
    ty = clean(base); kind = 0; act = 'gleam'; col = 'box'
    if src >= 2000000: ty = PA['things'][str(src - 2000000)]['type']; act = 'ring'; zone = 'floor'
    elif src < 0: ty = 'sea_bed'; zone = 'sea'
    elif any(k in base for k in FLOAT): kind = 4; act = 'float'
    elif any(k in base for k in LOOSE): kind = 2; act = 'hop'
    elif any(k in base for k in ROCK): kind = 3; act = 'swing'
    elif any(k in base for k in PLANT): kind = 1; act = 'sway'
    if any(k in ty for k in ('window', 'lamp', 'light_room', 'terrace_pier')) or 'glow' in mat or 'glass' in mat: act = 'shine' if act == 'gleam' else act
    KIND[act] += 1; cnt[zone, ty] += 1; size = max(.05, min(990., float(max(w)))); thing[i] = [mid[0], c[1] if kind == 3 and any(k in base for k in HANG) else a[1], mid[2], kind * 1000 + size]
    e = {'id': f'{zone}/{ty}/{cnt[zone, ty]:03d}', 'n': i, 'type': ty, 'material': mat, 'position': r2([mid[0], a[1], mid[2]]), 'bounds': r2(w), 'movable': {'kind': act} if kind else None, 'interact': {'point': r2(mid), 'action': act, 'sound': SOUND(base, mat)}}
    e['collision'] = {'shape': 'box', 'walkable': True} if src >= 2000000 or src < 0 else {'shape': 'cylinder', 'radius': round(float(max(.05, min(w[0], w[2]) * .5)), 2)} if kind else {'shape': 'box'}; E.append(e)
print('things', len(E), dict(KIND))
# ---------------------------------------------------------------- the things that swim: each school turns about its own upright axis, chosen so that nobody swims through a wall
def cols(v): return np.array([list(map(float, r[5].split())) for r in v])
KF = {0: 'fish0', 1: 'fish1', 2: 'fish2', 3: 'fish3'}; swim = []; stat = collections.Counter()
F = [r for r in MV if r[1].startswith('fish')]; M = cols(F); P = M[:, 9:12]; Z = M[:, 6:9]; arg = [dict(q.split('=') for q in r[1].split('|')[1:]) for r in F]; LEN = np.linalg.norm(Z, axis=1) * np.array([float(a['l']) for a in arg]); eye = np.array([0, 2.6, 5.]); px = LEN / np.maximum(1, np.linalg.norm(P - eye, axis=1)) * 1178
keep = px > 2.6; F, M, P, Z, LEN, px, arg = [f for f, k in zip(F, keep) if k], M[keep], P[keep], Z[keep], LEN[keep], px[keep], [a for a, k in zip(arg, keep) if k]; print('fish', len(MV), '->', len(F), 'big enough to be seen')
tr = cKDTree(P); pr = tr.query_pairs(9.); pr = np.array([(i, j) for i, j in pr if np.linalg.norm(P[i] - P[j]) < 3.2 * max(LEN[i], LEN[j]) + .15]); from scipy.sparse import coo_matrix
n = len(P); _, lab = connected_components(coo_matrix((np.ones(len(pr)), (pr[:, 0], pr[:, 1])), shape=(n, n)), directed=False); print('schools', lab.max() + 1, sorted(collections.Counter(lab).values())[-12:])
ang = np.linspace(0, 2 * np.pi, 64, endpoint=False); rng = np.random.default_rng(7)
def orbit(p, h, size, vmax): # p: places, h: unit headings (x,z) -> pivot, turning speed
    q = p[:, [0, 2]]; c = q.mean(0); mh = h.mean(0); sub = np.arange(len(p)) if len(p) < 46 else rng.choice(len(p), 46, False); lo = p[sub]
    def clear(pv, dy=0): d = q[sub] - pv; R = np.linalg.norm(d, axis=1); a0 = np.arctan2(d[:, 1], d[:, 0]); A = a0[:, None] + ang; X = np.stack([pv[0] + R[:, None] * np.cos(A), np.repeat(lo[:, 1:2], len(ang), 1), pv[1] + R[:, None] * np.sin(A)], -1); return not solid(X).any() and not solid(X + [0, -.6 * size, 0]).any()
    d = q - c; tan = np.stack([-d[:, 1], d[:, 0]], 1); tl = np.linalg.norm(tan, axis=1).mean(); t0 = (tan * h).sum(1).sum() / max(1e-6, np.linalg.norm(tan, axis=1).sum()); cand = []
    if abs(t0) > .55 and len(p) > 5: cand.append((c, np.sign(t0)))
    if np.linalg.norm(mh) > .1:
        u = mh / np.linalg.norm(mh); s = np.array([-u[1], u[0]])
        for R in (2.4, 3.6, 1.5, 5.5, 8., 12., 1., .6, .35): 
            R = R * max(.5, size ** .5)
            for sg in (1, -1): cand.append((c + s * R * sg, -sg)) # turning about a pivot on one side
    cand.append((c, 1.)); cand.append((c, -1.))
    for pv, sg in cand:
        if clear(pv): R = max(.3, np.linalg.norm(q - pv, axis=1).mean()); return pv, sg * vmax / R, 1
    return None, 0., 0
def add(kind, p, yaw, pitch, sc, pv, om, mat, size): swim.append((kind, *p, sc, yaw, pitch, *(pv if pv is not None else (p[0], p[2])), om, size, mat))
for g in range(lab.max() + 1):
    I = np.nonzero(lab == g)[0]; h = Z[I][:, [0, 2]]; h = h / np.maximum(1e-6, np.linalg.norm(h, axis=1))[:, None]; sz = float(np.median(LEN[I])); pv, om, ok = orbit(P[I], h, sz, .35 + .55 * min(sz, 1.6)); stat['schools that travel' if ok else 'schools that hover'] += 1; stat['fish that travel' if ok else 'fish that hover'] += len(I)
    for k, i in enumerate(I):
        hd = h[k]
        if ok: # every fish looks along its own path, give or take
            d = P[i][[0, 2]] - pv; t = np.array([-d[1], d[0]]) * np.sign(om); t /= max(1e-6, np.linalg.norm(t)); hd = t + .22 * (hd if hd @ t > 0 else 0 * hd); hd /= np.linalg.norm(hd)
        st = int(arg[i]['style']); cl = F[i][2][5:] if F[i][2][5:] in ('gold', 'blue', 'silver', 'coral', 'violet') else 'silver'; near = px[i] > 26; add(f'fish{st}_{cl}' + ('' if near else '_far'), P[i], math.atan2(hd[0], hd[1]), float(np.clip(Z[i][1] / max(1e-6, np.linalg.norm(Z[i])), -.4, .4)) * (.4 if ok else 1), LEN[i], pv, om, 'fish', LEN[i])
big = {'jellyfish': 'jelly', 'turtle': 'turtle', 'manta': 'manta', 'e2_whale': 'whale', 'whale': 'whale'}
for r in MV:
    b = r[1].split('|')[0]
    if b == 'fish': continue
    m = cols([r])[0]; a = dict(q.split('=') for q in r[1].split('|')[1:]); z = m[6:9]; s = np.linalg.norm(z); p = m[9:12]; k = big[b]; sc = s * {'jelly': float(a.get('r', .9)) / .9, 'turtle': float(a.get('l', 1)), 'manta': float(a.get('w', 1)), 'whale': float(a.get('l', 15)) / 15}[k]; sz = {'jelly': 1.8, 'turtle': 1.3, 'manta': 1., 'whale': 15.}[k] * sc; h = z[[0, 2]] / max(1e-6, np.linalg.norm(z[[0, 2]])); d = np.linalg.norm(p - eye); pxs = sz / d * 1178
    if k == 'jelly': pv, om, ok = None, 0., 0
    else:
        pv, om, ok = orbit(p[None], h[None], sz, {'turtle': .5, 'manta': 1.6, 'whale': 2.2}[k] * (1. if k != 'manta' else max(.4, sz / 6)))
    stat[k + (' travels' if ok else ' stays')] += 1; yaw = math.atan2(h[0], h[1])
    if ok: t = p[[0, 2]] - pv; t = np.array([-t[1], t[0]]) * np.sign(om); yaw = math.atan2(*t)
    add(k + ('' if k == 'whale' or pxs > (110 if k == 'jelly' else 70) else '_far'), p, yaw, 0., sc, pv, om, k, sz)
print(dict(stat), collections.Counter(s[0] for s in swim).most_common(8))
swim.sort(key=lambda s: s[0]); n0 = len(E); kinds = []; rows = []; c2 = collections.Counter()
for k, s in enumerate(swim):
    kd = s[0]
    if not kinds or kinds[-1][0] != kd: kinds.append([kd, k, 0])
    kinds[-1][2] += 1; ty = s[11]; c2[ty] += 1; sz = s[10]; W3 = {'fish': (.25, .5, 1), 'jelly': (1, 1.45, 1), 'turtle': (1.2, .25, 1), 'manta': (1, .2, .8), 'whale': (.35, .3, 1)}[ty]; p = np.array(s[1:4]); R = math.hypot(p[0] - s[7], p[2] - s[8])
    rows.append([*p, s[4], s[5], s[6], s[7], s[8], s[9], rng.random() * 6.283, sz, n0 + k]); E.append({'id': f'sea/{ty}/{c2[ty]:04d}', 'n': n0 + k, 'type': ty, 'material': kd, 'position': r2(p), 'bounds': r2(np.array(W3) * sz), 'movable': {'kind': 'swim', 'pivot': r2([s[7], p[1], s[8]]), 'radius': round(R, 2), 'speed': round(abs(s[9]) * R, 2)} if s[9] else {'kind': 'drift' if ty == 'jelly' else 'hover', 'range': .25}, 'interact': {'point': r2(p), 'action': 'glow' if ty == 'jelly' else 'dart' if ty == 'fish' else 'turn', 'sound': 'soft' if ty == 'jelly' else 'whale' if ty == 'whale' else 'fish'}, 'collision': {'shape': 'sphere', 'radius': round(sz * .5, 2)}})
np.array(rows, np.float32).tofile(OUT + '/life.bin')
# ---------------------------------------------------------------- the things of the game itself
hw = PA['hw']; CR = [[4.05, -3.0, 4], [-4.05, -3.3, 3], [3.1, 1.9, 2], [-3.45, 2.3, 4], [1.95, 3.35, 1], [-2.1, 3.9, 2], [3.2, -8.5, 3], [-3.1, -8.6, 4], [1.0, -8.1, 2], [-1.1, -7.9, 1]]; C = PA['C']; GAME = []
for c in CR: # how high the nest of coral or shell under each spring of bubbles is
    q = T[(np.hypot(T[:, :, 0] - c[0], T[:, :, 2] - c[1]).min(1) < .22) & (T[:, :, 1].max(1) < 1.6)][:, :, 1]; c.append(round(float(np.percentile(q.max(1), 70)) if len(q) else .05, 3))
print('cradle tops', [c[3] for c in CR])
def game(id, ty, p, w, mov, act, snd, col): GAME.append({'id': id, 'type': ty, 'material': ty, 'position': r2(p), 'bounds': r2(w), 'movable': mov, 'interact': {'point': r2([p[0], p[1] + w[1] / 2, p[2]]), 'action': act, 'sound': snd}, 'collision': col})
game('game/princess', 'princess', [-1.95, .022, -1.0], [.95, 1.69, 1.42], {'kind': 'glide', 'area': 'nav'}, 'twirl', 'pearl', {'shape': 'cylinder', 'radius': .42})
game('game/clam_lower', 'clam', [C[0], .09, C[1]], [2.05, .65, 1.4], None, 'ring', 'shell', {'shape': 'cylinder', 'radius': 1.02}); game('game/clam_upper', 'clam', [C[0], .6, C[1] - .5], [2.05, .65, 1.4], {'kind': 'hinge', 'hinge': r2([C[0], .09 + .33 * 1.55, C[1] - .33 * 1.55]), 'axis': [1, 0, 0], 'range': 1.05}, 'open', 'shell', {'shape': 'cylinder', 'radius': 1.02}); game('game/clam_soft', 'clam', [C[0], .3, C[1]], [1.9, .3, 1.2], None, 'glow', 'soft', {'shape': 'cylinder', 'radius': .95}); game('game/clam_pearl', 'pearl', [C[0], .37, C[1]], [.42, .42, .42], {'kind': 'glow'}, 'glow', 'pearl', {'shape': 'sphere', 'radius': .21})
for k, (x, z, n, top) in enumerate(CR): game(f'game/bubbles/{k:02d}', 'bubble_cluster', [x, top, z], [.8, 1.5, .8], {'kind': 'rise'}, 'pearls', 'bubble', {'shape': 'cylinder', 'radius': .4})
for k in range(64): game(f'game/pearl/{k:02d}', 'pearl', [C[0], .3, C[1]], [.19, .19, .19], {'kind': 'roll', 'path': 'channel'}, 'hop', 'pearl', {'shape': 'sphere', 'radius': .095})
# the festival swim: the small fish leave their ring under the vault, wind down around the clam, fly out through the gate, turn over the garden and come back past the eye of the player
RING = [C[0], 6.9, C[1], 3.7]; PTS = np.array([[3.7, 6.9, -3.2], [3.2, 5.6, -.5], [.6, 3.2, .5], [-2.3, 2.1, -1.0], [-2.6, 1.8, -4.6], [0, 1.9, -6.3], [2.7, 2.4, -4.6], [2.9, 3.0, -1.6], [.6, 3.3, .5], [-2.7, 3.3, -1.2], [-3.2, 3.4, -5], [-2.6, 3.7, -10], [-2.8, 4.6, -15], [-6.5, 6.5, -21], [-7, 8.3, -29], [0, 9, -35], [7, 8, -29], [6.5, 6, -21], [3, 4.4, -14.5], [2.8, 3.6, -9], [3.2, 3.2, -3.6], [2.6, 3.0, 1.0], [0, 2.95, 2.9], [-2.7, 3.1, 1.0], [-3.2, 3.6, -3.2], [-2.6, 4.9, -5.9], [0, 6.2, -6.9], [2.62, 6.9, -5.82], [3.7, 6.9, -3.2]])
def spline(P, n):
    k = np.linalg.norm(np.diff(P, axis=0), axis=1) ** .5; u = np.concatenate([[0], np.cumsum(k)]); from scipy.interpolate import CubicSpline
    x = np.linspace(0, u[-1], 6000); cs = CubicSpline(u, P, bc_type=((1, np.array([0, 0, 3.])), (1, np.array([0, 0, 3.])))); Q = cs(x); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); return np.stack([np.interp(np.linspace(0, s[-1], n), s, Q[:, j]) for j in range(3)], 1), s[-1]
PATH, PLEN = spline(PTS, 1024); off = np.array([[x, y, z] for x in (-.45, 0, .45) for y in (-.35, 0, .35) for z in (-.45, 0, .45)]); near = T[((T.max(1) > PATH.min(0) - 1) & (T.min(1) < PATH.max(0) + 1)).all(1)]; oc = fill(near, .2, PATH.min(0) - 1.4, tuple(((PATH.max(0) - PATH.min(0) + 2.8) / .2).astype(int)))
g = np.floor(((PATH[:, None] + off).reshape(-1, 3) - PATH.min(0) + 1.4) / .2).astype(int); hit = oc[g[:, 0], g[:, 1], g[:, 2]].reshape(1024, -1).any(1); print(f'festival swim: {PLEN:.1f} m, places too near to something: {hit.sum()}', [r2(PATH[i]) for i in np.nonzero(hit)[0][::12]])
ra = np.linspace(0, 2 * np.pi, 200); rg = np.stack([RING[0] + RING[3] * np.cos(ra), np.full(200, RING[1]), RING[2] + RING[3] * np.sin(ra)], 1); g = np.floor(((rg[:, None] + off).reshape(-1, 3) - PATH.min(0) + 1.4) / .2).astype(int); print('ring under the vault, places too near:', int(oc[g[:, 0], g[:, 1], g[:, 2]].reshape(200, -1).any(1).sum()))
# the great ring about the palace: a leaning circle, low before the front, high behind the towers; [x, y, z, radius, how much the front leans down]
PR = [0., 21., -121., 27.5, 10.]; rg = np.stack([PR[0] + PR[3] * np.cos(ra), PR[1] - PR[4] * np.sin(ra), PR[2] + PR[3] * np.sin(ra)], 1); print('great ring', PR, 'places too near', int(solid(rg[:, None] + off * 3.6).any(1).sum()), [r2(rg[i]) for i in np.nonzero(solid(rg[:, None] + off * 3.6).any(1))[0][::9]])
NP, NG = 160, 100
for k in range(NP): game(f'game/parade_fish/{k:03d}', 'fish', [RING[0], RING[1], RING[2]], [.05, .09, .19], {'kind': 'swim', 'path': 'parade'}, 'dart', 'fish', {'shape': 'sphere', 'radius': .10})
for k in range(NG): game(f'game/palace_fish/{k:03d}', 'fish', [PR[0], PR[1], PR[2]], [.35, .6, 1.3], {'kind': 'swim', 'path': 'palace_ring', 'radius': PR[3]}, 'dart', 'fish', {'shape': 'sphere', 'radius': .65})
for e in GAME: e['n'] = len(E); E.append(e)
# ---------------------------------------------------------------- where she can stand: squares of ten centimetres on the floor of the hall
NL, NS, NN = np.array([-7.2, -12.5]), .1, (144, 250); m = (T[:, :, 1].max(1) > .10) & (T[:, :, 1].min(1) < 1.95) & (T[:, :, 0].max(1) > -8) & (T[:, :, 0].min(1) < 8) & (T[:, :, 2].max(1) > -13.5) & (T[:, :, 2].min(1) < 13.5); Q = T[m]; g = np.zeros((NN[0] + 20, NN[1] + 20), bool); o3 = fill(Q, .05, np.array([NL[0] - 1, .10, NL[1] - 1]), (328, 37, 540)).any(1); g = o3.reshape(164, 2, 270, 2).any((1, 3)); fl = np.zeros_like(g)
F3 = T[(np.abs(T[:, :, 1] - .02).max(1) < .03)]; ff = fill(F3, .05, np.array([NL[0] - 1, -.03, NL[1] - 1]), (328, 2, 540)).any(1).reshape(164, 2, 270, 2).any((1, 3)); ff = binary_erosion(binary_dilation(ff, iterations=4), iterations=4); free = distance_transform_edt(~g) * NS; yy, xx = np.meshgrid(np.arange(270), np.arange(164)); wx, wz = NL[0] - 1 + (xx + .5) * NS, NL[1] - 1 + (yy + .5) * NS; dc = np.hypot(wx - C[0], wz - C[1]); walk = (free > .50) & (distance_transform_edt(ff) * NS > .45) & (dc > 1.55) & (np.abs(wx) < 6.6) & (wz < 4.6) & (wz > -11.6); lb, nl = label(walk); s0 = lb[int((-1.95 - NL[0] + 1) / NS), int((-1.0 - NL[1] + 1) / NS)]; print('nav: open', walk.sum(), 'connected', (lb == s0).sum(), 'of', nl, 'areas, start', s0); walk = lb == s0 if s0 else walk; walk = walk[10:154, 10:260]
if '-v' in sys.argv:
    for z in range(0, 250, 5): print(f'{NL[1] + z * NS:6.1f}', ''.join('.' if walk[x, z] else '#' if g[x + 10, z + 10] else ' ' if ff[x + 10, z + 10] else '~' for x in range(0, 144, 2)))
data = {'kitMat': NWM, 'mats': [[round(float(x), 4) for x in m] for m in mats], 'floor': fmats, 'things': len(TH), 'kinds': kinds, 'lifeStride': 12, 'cradles': CR, 'clam': [C[0], .09, C[1]], 'paths': {k: [[round(a, 3), round(b, 3)] for a, b in v] for k, v in PA['paths'].items()}, 'hw': hw, 'depth': PA['depth'], 'ring': RING, 'palace': PR, 'parade': {'len': round(PLEN, 2), 'pts': [r2(p) for p in PATH]}, 'nav': {'lo': NL.tolist(), 'step': NS, 'n': NN, 'bits': base64.b64encode(np.packbits(walk.reshape(-1))).decode()}, 'counts': {'things': len(TH), 'swimmers': len(swim), 'game': len(GAME)}}
json.dump(data, open(OUT + '/pearl_data.json', 'w'), separators=(',', ':'))
json.dump({'unit': 'metre, x right / y up / -z towards the palace', 'counts': data['counts'], 'entries': E}, open(OUT + '/semantics.json', 'w'), ensure_ascii=False, separators=(',', ':')); assert all(e['n'] == i for i, e in enumerate(E)); np.array(thing, np.float32).tofile(OUT + '/things.bin'); print('entries', len(E), data['counts'])
import os; print({f: round(os.path.getsize(OUT + '/' + f) / 1e6, 2) for f in ('semantics.json', 'pearl_data.json', 'life.bin', 'things.bin')})
