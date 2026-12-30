# 主人公と動物の立体。距離の場（SDF）で継ぎ目なく作り、面を張り、色・毛の長さ・骨の重みを頂点に持たせる
import numpy as np, os, sys, json, struct
from skimage.measure import marching_cubes
import fast_simplification as fs
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(__file__)); from ok import srgb
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets')
A = lambda *v: np.array(v, float)
def rot(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = np.cos(rx), np.sin(rx), np.cos(ry), np.sin(ry), np.cos(rz), np.sin(rz)
    return A([cy, 0, sy], [0, 1, 0], [-sy, 0, cy]) @ A([1, 0, 0], [0, cx, -sx], [0, sx, cx]) @ A([cz, -sz, 0], [sz, cz, 0], [0, 0, 1])
class Prim:
    def __init__(s, kind, bone, col, k, **q): s.kind, s.bone, s.col, s.k = kind, bone, np.array(col, float), k; s.__dict__.update(q)
    def d(s, p):
        if s.kind == 'E': q = (p - s.c) @ s.R; l = np.linalg.norm(q / s.r, axis=-1); g = np.linalg.norm(q / s.r ** 2, axis=-1) + 1e-9; return l * (l - 1) / g
        if s.kind == 'K': ab = s.b - s.a; t = np.clip(((p - s.a) @ ab) / (ab @ ab), 0, 1); c = p - s.a - t[..., None] * ab; c = c @ s.R / s.f; return np.linalg.norm(c, axis=-1) * min(1, s.f.min()) - (s.ra + (s.rb - s.ra) * t) * min(1, s.f.min())
        return s.fn(p)
    def box(s):
        if s.kind == 'E': m = np.abs(s.R) @ s.r; return s.c - m, s.c + m
        if s.kind == 'K': r = max(s.ra, s.rb) * s.f.max(); return np.minimum(s.a, s.b) - r, np.maximum(s.a, s.b) + r
        return s.lo, s.hi
def E(c, r, bone, col, k=.02, R=None): return Prim('E', bone, col, k, c=A(*c), r=A(*r), R=np.eye(3) if R is None else R)
def K(a, b, ra, rb, bone, col, k=.02, R=None, f=(1, 1, 1)): return Prim('K', bone, col, k, a=A(*a), b=A(*b), ra=ra, rb=rb, R=np.eye(3) if R is None else R, f=A(*f))
def F(fn, lo, hi, bone, col, k=.01): return Prim('F', bone, col, k, fn=fn, lo=A(*lo), hi=A(*hi))
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
class Part:
    """ひと続きの面になる部品。prims をなめらかにつなぐ。paint(p, n, col) で色と毛を上書き"""
    def __init__(s, prims, vox, tris, fur=0., gloss=.0, kind=0, paint=None, sub=None, bw=.012, cw=.004): s.prims, s.vox, s.tris, s.fur, s.gloss, s.kind, s.paint, s.sub, s.bw, s.cw = prims, vox, tris, fur, gloss, kind, paint, sub, bw, cw
    def f(s, p):
        d = s.prims[0].d(p)
        for q in s.prims[1:]: d = smin(d, q.d(p), q.k)
        if s.sub: d = s.sub(p, d)
        return d
    def mesh(s):
        lo = np.min([q.box()[0] for q in s.prims], 0) - s.vox * 4; hi = np.max([q.box()[1] for q in s.prims], 0) + s.vox * 4; n = np.ceil((hi - lo) / s.vox).astype(int) + 1
        g = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * s.vox for i in range(3)], indexing='ij'), -1); D = np.concatenate([s.f(c) for c in np.array_split(g, max(1, n[0] // 12))]); v, t, _, _ = marching_cubes(D, 0, spacing=(s.vox,) * 3, gradient_direction='descent'); v = v + lo
        if len(t) > s.tris: v, t = fs.simplify(v.astype('f4'), t.astype('i4'), 1 - s.tris / len(t), agg=3); v = v.astype(float)
        G = lambda p, e=s.vox * .6: np.stack([s.f(p + A(e, 0, 0)) - s.f(p - A(e, 0, 0)), s.f(p + A(0, e, 0)) - s.f(p - A(0, e, 0)), s.f(p + A(0, 0, e)) - s.f(p - A(0, 0, e))], -1) / (2 * e)
        for _ in range(3): gr = G(v); L = (gr ** 2).sum(-1, keepdims=True); v = v - np.clip(s.f(v)[:, None] * gr / np.maximum(L, .2), -s.vox, s.vox)
        nn = G(v); nn /= np.linalg.norm(nn, axis=-1, keepdims=True) + 1e-9
        ds = np.stack([q.d(v) for q in s.prims], -1); m = ds.min(-1, keepdims=True); wc = np.exp(-(ds - m) / s.cw); wc /= wc.sum(-1, keepdims=True); col = wc @ np.stack([q.col for q in s.prims])
        nb = max(q.bone for q in s.prims) + 1; wb = np.zeros((len(v), nb)); e = np.exp(-(ds - m) / s.bw)
        for i, q in enumerate(s.prims): wb[:, q.bone] += e[:, i]
        ao = np.ones(len(v))
        for h in (.012, .03, .06): ao *= np.clip(.5 + .5 * s.f(v + nn * h) / h, .35, 1) ** .8
        fur = np.full(len(v), s.fur); gl = np.full(len(v), s.gloss)
        if s.paint: r = s.paint(v, nn, col, fur, gl); col, fur, gl = r
        return v, nn, t, col, fur, gl, wb, ao, np.full(len(v), s.kind)
def pack(name, parts, bones, extra={}):
    V, N, T, C, FU, GL, W, AO, KD = [], [], [], [], [], [], [], [], []; o = 0; nb = len(bones)
    ec = [(q.c, q.r.max()) for p in parts if p.kind == 1 for q in p.prims]
    for p in parts:
        v, n, t, c, f, g, w, a, k = p.mesh()
        if p.kind == 0 and ec:
            for e, r in ec: f = f * (.12 + .88 * ss(r * 1.05, r * 2.1, np.linalg.norm(v - e, axis=1)))
        V.append(v); N.append(n); T.append(t + o); C.append(c); FU.append(f); GL.append(g); q = np.zeros((len(v), nb)); q[:, :w.shape[1]] = w; W.append(q); AO.append(a); KD.append(k); o += len(v)
    V, N, T, C, FU, GL, W, AO, KD = map(np.concatenate, (V, N, T, C, FU, GL, W, AO, KD)); ix = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, ix, 1); w /= w.sum(1, keepdims=True); w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
    lo, hi = V.min(0), V.max(0); P = np.round((V - lo) / (hi - lo) * 65535).astype('<u2'); P = np.c_[P, np.round(np.clip(FU / .06, 0, 1) * 65535).astype('<u2')]
    b = P.tobytes() + np.c_[np.round(N * 127), np.round(KD)].astype('i1').tobytes() + np.c_[np.round(np.clip(C, 0, 1) * 255), np.round(AO * 255)].astype('u1').tobytes() + np.c_[ix].astype('u1').tobytes() + w8.astype('u1').tobytes() + np.round(np.clip(GL, 0, 1) * 255).astype('u1').tobytes(); b += b'\0' * (-len(b) % 4); b += T.astype('<u2').tobytes(); b += b'\0' * (-len(b) % 4)
    h = json.dumps(dict(name=name, nv=len(V), ni=T.size, lo=lo.tolist(), hi=hi.tolist(), bones=[dict(n=q[0], p=q[1], at=list(q[2])) for q in bones], **extra)).encode(); h += b' ' * (-len(h) % 4)
    open(f'{OUT}/m_{name}.bin', 'wb').write(struct.pack('<I', len(h)) + h + b); return f'{name}: {len(V)} verts {T.size // 3} tris {len(b) // 1024} KB'
def S(f): return [f(1), f(-1)]  # 左右
def noise(p, f, s=0): q = p * f + s; return (np.sin(q[:, 0] * 1.3 + 2.1 * np.sin(q[:, 1] * 1.1)) + np.sin(q[:, 1] * 1.7 + 1.9 * np.sin(q[:, 2] * 1.3)) + np.sin(q[:, 2] * 1.5 + 2.3 * np.sin(q[:, 0] * .9))) / 3
mixc = lambda c, d, k: c * (1 - k[:, None]) + np.array(d) * k[:, None]
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
BONES4 = lambda body, head, fl, bl, tail, tail2, ear, eye: [('body', -1, body), ('head', 0, head), ('FL', 0, fl), ('FR', 0, (-fl[0], *fl[1:])), ('BL', 0, bl), ('BR', 0, (-bl[0], *bl[1:])), ('tail', 0, tail), ('tail2', 6, tail2), ('earL', 1, ear), ('earR', 1, (-ear[0], *ear[1:])), ('eyes', 1, eye)]
BLACK = srgb(.20, .03, 40); PINK = srgb(.74, .07, 20)
def eyes(x, y, z, r, tilt=.5, col=BLACK, bone=10): return Part([E((s * x, y, z), r, bone, col, .001, rot(0, s * tilt, 0)) for s in (1, -1)], min(r) / 5, 420, gloss=1, kind=1)
def nose(c, r, col=BLACK): return Part([E(c, r, 1, col, .001)], min(r) / 3.5, 160, gloss=.7, kind=2)

def rabbit():
    a, b, w, p = srgb(.55, .065, 62), srgb(.62, .06, 66), srgb(.90, .025, 80), srgb(.78, .06, 28)
    pr = [E((0, .13, -.03), (.082, .092, .122), 0, a), E((0, .125, .07), (.060, .068, .062), 0, b, .03), E((0, .095, .10), (.045, .045, .035), 0, w, .03)] + [E((s * .055, .085, -.08), (.040, .066, .066), 4 + i, a, .02) for i, s in enumerate((1, -1))] + [K((s * .062, .020, -.105), (s * .062, .017, -.015), .019, .018, 4 + i, w, .012) for i, s in enumerate((1, -1))] + [K((s * .034, .09, .095), (s * .036, .018, .112), .022, .016, 2 + i, b, .015) for i, s in enumerate((1, -1))] + [E((s * .036, .015, .122), (.017, .014, .023), 2 + i, w, .01) for i, s in enumerate((1, -1))]
    pr += [E((0, .242, .115), (.070, .064, .070), 1, b, .03)] + [E((s * .028, .220, .150), (.034, .031, .034), 1, w, .015) for s in (1, -1)] + [E((0, .222, .175), (.022, .018, .018), 1, w, .012)] + [E((s * .034, .355, .085), (.024, .078, .012), 8 + i, b, .012, rot(-.18, s * .35, -s * .16)) for i, s in enumerate((1, -1))] + [E((0, .15, -.160), (.034, .034, .030), 6, w, .008)]
    def paint(v, n, c, f, g): e = ((v[:, 1] > .29) & (n[:, 2] > .35)) * 1.; c = mixc(c, p, e * .75); f = np.where(v[:, 1] > .30, .007, f); f = np.where(v[:, 1] < .035, .006, f); f = np.where((v[:, 2] > .17), .006, f); f = np.where((v[:, 2] < -.13) & (v[:, 1] > .11), .026, f); c = mixc(c, w, ss(.07, .03, v[:, 1]) * .7); return c * (1 + .10 * noise(v, 60)[:, None]), f, g
    return pack('rabbit', [Part(pr, .0055, 3600, fur=.015, paint=paint), eyes(.056, .252, .146, (.0135, .0155, .011), .95), nose((0, .234, .192), (.009, .006, .005), srgb(.62, .09, 18))], BONES4((0, .12, 0), (0, .20, .09), (.034, .10, .09), (.055, .09, -.07), (0, .15, -.14), (0, .15, -.17), (.030, .29, .095), (0, .252, .146)), dict(size=.38, gait='hop', r=.16))
def squirrel():
    a, w, t = srgb(.52, .11, 46), srgb(.90, .03, 78), srgb(.60, .12, 52)
    pr = [E((0, .105, .0), (.050, .070, .052), 0, a), E((0, .060, -.022), (.060, .052, .058), 0, a, .03), E((0, .10, .034), (.034, .056, .026), 0, w, .015)] + [E((s * .044, .048, -.005), (.026, .042, .046), 4 + i, a, .015) for i, s in enumerate((1, -1))] + [K((s * .045, .012, -.01), (s * .047, .011, .045), .013, .012, 4 + i, a, .01) for i, s in enumerate((1, -1))] + [K((s * .036, .135, .030), (s * .018, .108, .075), .014, .010, 2 + i, a, .008) for i, s in enumerate((1, -1))]
    pr += [E((0, .205, .035), (.050, .046, .052), 1, a, .02)] + [E((s * .021, .190, .066), (.024, .021, .022), 1, w, .012) for s in (1, -1)] + [E((0, .193, .084), (.014, .012, .012), 1, w, .008)] + [K((s * .030, .238, .025), (s * .040, .284, .018), .015, .004, 8 + i, a, .008) for i, s in enumerate((1, -1))]
    tl = [(.05, -.065, .026, 6), (.075, -.105, .034, 6), (.125, -.130, .042, 6), (.180, -.132, .047, 7), (.235, -.115, .046, 7), (.272, -.080, .036, 7), (.280, -.048, .022, 7)]; pr += [E((0, y, z), (r * .95, r * 1.05, r), b, t, .03) for y, z, r, b in tl]
    def paint(v, n, c, f, g): tail = ss(-.045, -.075, v[:, 2]); f = np.where(v[:, 1] < .02, .003, f); f = f * (1 - tail) + .032 * tail; f = np.where((v[:, 2] > .07), .004, f); c = mixc(c, t * 1.12, tail * ss(.2, .27, v[:, 1])); return c * (1 + .12 * noise(v, 80)[:, None]), f, g
    return pack('squirrel', [Part(pr, .0045, 3400, fur=.010, paint=paint), eyes(.040, .213, .062, (.0115, .0130, .009), .9), nose((0, .200, .096), (.0065, .005, .004))], BONES4((0, .08, 0), (0, .165, .02), (.034, .135, .03), (.044, .05, -.01), (0, .06, -.06), (0, .16, -.13), (.030, .235, .025), (0, .213, .062)), dict(size=.30, gait='hop', r=.13))
def hedgehog():
    a, w, sp = srgb(.70, .05, 70), srgb(.86, .035, 78), srgb(.44, .045, 60)
    pr = [E((0, .092, -.025), (.090, .082, .108), 0, sp), E((0, .055, .0), (.070, .045, .095), 0, w, .02), E((0, .072, .078), (.050, .046, .050), 1, a, .02), K((0, .062, .105), (0, .066, .150), .026, .011, 1, a, .015)] + [E((s * .046, .100, .076), (.016, .017, .008), 8 + i, a, .006, rot(0, s * .5, 0)) for i, s in enumerate((1, -1))] + [K((s * .046, .04, .05), (s * .048, .012, .058), .017, .013, 2 + i, a, .01) for i, s in enumerate((1, -1))] + [K((s * .050, .04, -.065), (s * .052, .012, -.060), .019, .014, 4 + i, a, .01) for i, s in enumerate((1, -1))]
    def paint(v, n, c, f, g): k = ss(.030, .075, v[:, 1] + ss(.10, -.02, v[:, 2]) * .012 - ss(.02, .10, v[:, 2]) * .055) * ss(.085, .045, v[:, 2]); c = mixc(c, sp, k); f = .004 + k * .046; return c, f, np.where(k > .5, .35, 0)
    return pack('hedgehog', [Part(pr, .0050, 3200, paint=paint), eyes(.031, .084, .112, (.0095, .0105, .008), .75), nose((0, .070, .160), (.0105, .009, .008))], BONES4((0, .07, 0), (0, .07, .05), (.046, .05, .05), (.05, .05, -.065), (0, .08, -.12), (0, .08, -.13), (.046, .095, .076), (0, .084, .112)), dict(size=.24, gait='walk', r=.14, spine=1))
def frog():
    a, w = srgb(.66, .13, 128), srgb(.90, .06, 105)
    pr = [E((0, .062, -.015), (.058, .046, .072), 0, a), E((0, .044, .0), (.050, .032, .062), 0, w, .02), E((0, .086, .046), (.060, .038, .046), 1, a, .025), E((0, .068, .055), (.048, .026, .040), 1, w, .015)] + [E((s * .036, .122, .040), (.0215, .0215, .020), 1, a, .010) for s in (1, -1)] + [E((s * .060, .040, -.050), (.024, .024, .046), 4 + i, a, .012, rot(0, s * .35, 0)) for i, s in enumerate((1, -1))] + [K((s * .066, .014, -.075), (s * .080, .009, .005), .011, .010, 4 + i, a, .008) for i, s in enumerate((1, -1))] + [K((s * .044, .052, .045), (s * .058, .012, .066), .013, .009, 2 + i, a, .01) for i, s in enumerate((1, -1))]
    pr += [K((s * .080, .008, .002), (s * (.080 + d), .007, .030), .0065, .0075, 4 + i, a, .004) for i, s in enumerate((1, -1)) for d in (-.014, .004, .020)] + [K((s * .058, .010, .066), (s * (.058 + d), .007, .086), .0055, .0065, 2 + i, a, .004) for i, s in enumerate((1, -1)) for d in (-.014, .0, .014)]
    def paint(v, n, c, f, g): sp = ss(.35, .5, noise(v, 95, 3)) * ss(.05, .09, v[:, 1]) * ss(.2, .6, n[:, 1]); c = mixc(c, srgb(.55, .12, 138), sp * .7); return c, f, g
    return pack('frog', [Part(pr, .0042, 3600, gloss=.45, paint=paint), eyes(.041, .125, .052, (.0145, .0155, .012), .55)], BONES4((0, .05, 0), (0, .07, .02), (.044, .055, .045), (.055, .04, -.05), (0, .05, -.08), (0, .05, -.09), (.036, .12, .04), (0, .125, .052)), dict(size=.18, gait='hop', r=.12, smile=[.078, .101, .034]))
def owl():
    a, w, d, o = srgb(.56, .05, 66), srgb(.88, .03, 82), srgb(.42, .045, 58), srgb(.76, .12, 75)
    pr = [E((0, .155, 0), (.098, .122, .092), 0, a), E((0, .14, .040), (.074, .098, .062), 0, w, .02), E((0, .290, .012), (.094, .082, .084), 1, a, .03)] + [E((s * .037, .294, .066), (.042, .046, .026), 1, w, .01) for s in (1, -1)] + [E((s * .098, .165, -.010), (.020, .092, .066), 2 + i, d, .008, rot(.12, 0, s * .10)) for i, s in enumerate((1, -1))] + [E((0, .065, -.085), (.044, .020, .052), 6, d, .02, rot(-.5, 0, 0))] + [K((s * .058, .345, .015), (s * .078, .395, .005), .020, .004, 8 + i, d, .015) for i, s in enumerate((1, -1))]
    ft = Part([K((s * .036, .035, .02), (s * (.036 + e), .009, .062 - abs(e) * .4), .011, .008, 4 + i, o, .006) for i, s in enumerate((1, -1)) for e in (-.016, 0, .016)], .003, 700, gloss=.2)
    def paint(v, n, c, f, g):
        bar = np.sin(v[:, 1] * 230 + np.abs(np.sin(np.arctan2(v[:, 0], v[:, 2]) * 9)) * 2.2); fr = ss(.0, .05, v[:, 2]) * ss(.26, .22, v[:, 1]); c = mixc(c, d, ss(.45, .8, bar) * fr * .55); c = mixc(c, w * .92, ss(.6, .9, noise(v, 120)) * (1 - fr) * .5 * ss(.24, .2, v[:, 1])); r = np.minimum(np.hypot(v[:, 0] - .037, v[:, 1] - .294), np.hypot(v[:, 0] + .037, v[:, 1] - .294)); fc = ss(.055, .08, v[:, 2]); c = mixc(c, d, ss(.036, .041, r) * ss(.050, .044, r) * fc * .8); c = mixc(c, o, ss(.026, .022, r) * fc); f = np.where((v[:, 2] > .06) & (v[:, 1] > .24), .005, f); return c, f, g
    return pack('owl', [Part(pr, .0055, 3600, fur=.012, paint=paint), ft, Part([K((0, .286, .090), (0, .262, .104), .012, .003, 1, o, .001)], .0025, 200, gloss=.4), eyes(.037, .296, .091, (.0185, .0195, .012), .25)], BONES4((0, .10, 0), (0, .235, 0), (.092, .23, 0), (.036, .05, .02), (0, .08, -.06), (0, .06, -.09), (.058, .345, .015), (0, .296, .084)), dict(size=.38, gait='waddle', r=.15))
def fox():
    a, w, d = srgb(.62, .13, 50), srgb(.92, .02, 80), srgb(.30, .03, 45)
    pr = [E((0, .195, -.045), (.064, .068, .125), 0, a), E((0, .195, .070), (.058, .070, .060), 0, a, .03), E((0, .200, .108), (.036, .055, .030), 0, w, .015), K((0, .22, .085), (0, .285, .125), .045, .042, 1, a, .03), E((0, .312, .135), (.068, .058, .062), 1, a, .02)] + [E((s * .042, .293, .140), (.034, .030, .032), 1, w, .012) for s in (1, -1)] + [K((0, .290, .175), (0, .285, .222), .028, .012, 1, w, .015), K((0, .312, .165), (0, .295, .220), .022, .009, 1, a, .008)] + [K((s * .042, .345, .120), (s * .060, .425, .108), .030, .005, 8 + i, a, .010, rot(0, -s * .3, 0), (1, 1, .5)) for i, s in enumerate((1, -1))]
    pr += [K((s * .036, .165, .080), (s * .037, .022, .088), .024, .015, 2 + i, a, .012) for i, s in enumerate((1, -1))] + [E((s * .037, .014, .097), (.017, .013, .023), 2 + i, d, .006) for i, s in enumerate((1, -1))] + [E((s * .042, .150, -.105), (.030, .056, .044), 4 + i, a, .015) for i, s in enumerate((1, -1))] + [K((s * .042, .115, -.130), (s * .040, .022, -.115), .020, .014, 4 + i, a, .012) for i, s in enumerate((1, -1))] + [E((s * .040, .014, -.104), (.017, .013, .023), 4 + i, d, .006) for i, s in enumerate((1, -1))]
    pr += [K((0, .205, -.150), (0, .185, -.215), .028, .044, 6, a, .02), E((0, .180, -.270), (.050, .050, .075), 7, a, .02), E((0, .185, -.345), (.038, .038, .052), 7, w, .015)]
    def paint(v, n, c, f, g):
        c = mixc(c, d, ss(.085, .06, v[:, 1])); c = mixc(c, d, ss(.385, .405, v[:, 1]) * .8); e = ((v[:, 1] > .355) & (n[:, 2] > .4)) * 1.; c = mixc(c, w * .9, e * .8 * ss(.40, .385, v[:, 1])); f = np.where(v[:, 1] < .09, .005, f); f = np.where(v[:, 1] > .35, .007, f); f = np.where(v[:, 2] > .175, .004, f); t = ss(-.17, -.22, v[:, 2]) * (v[:, 1] > .12); f = f * (1 - t) + .034 * t; c = mixc(c, w, ss(-.6, -.95, n[:, 1]) * (v[:, 1] > .1) * (v[:, 2] > -.15) * .7); return c * (1 + .08 * noise(v, 60)[:, None]), f, g
    return pack('fox', [Part(pr, .0058, 4200, fur=.014, paint=paint), eyes(.040, .322, .182, (.0115, .0135, .009), .65), nose((0, .293, .234), (.010, .008, .007))], BONES4((0, .18, 0), (0, .25, .10), (.036, .17, .08), (.042, .16, -.10), (0, .20, -.15), (0, .18, -.23), (.042, .345, .12), (0, .322, .182)), dict(size=.45, gait='walk', r=.17))
def bear():
    a, w, d = srgb(.42, .055, 52), srgb(.70, .06, 68), srgb(.34, .045, 48)
    pr = [E((0, .235, -.050), (.128, .128, .165), 0, a), E((0, .250, .080), (.112, .112, .092), 0, a, .04), E((0, .400, .145), (.108, .098, .092), 1, a, .035)] + [E((s * .045, .372, .185), (.045, .038, .036), 1, a, .02) for s in (1, -1)] + [E((0, .368, .222), (.050, .040, .045), 1, w, .015)] + [E((s * .082, .478, .130), (.036, .036, .018), 8 + i, a, .012, rot(0, s * .3, 0)) for i, s in enumerate((1, -1))] + [K((s * .072, .19, .090), (s * .076, .045, .098), .056, .046, 2 + i, a, .02) for i, s in enumerate((1, -1))] + [E((s * .076, .030, .118), (.045, .029, .050), 2 + i, d, .015) for i, s in enumerate((1, -1))] + [K((s * .078, .18, -.125), (s * .080, .045, -.120), .062, .048, 4 + i, a, .02) for i, s in enumerate((1, -1))] + [E((s * .080, .030, -.100), (.046, .029, .052), 4 + i, d, .015) for i, s in enumerate((1, -1))] + [E((0, .27, -.215), (.030, .030, .026), 6, a, .012)]
    def paint(v, n, c, f, g): e = ((v[:, 1] > .465) & (n[:, 2] > .45)) * 1.; c = mixc(c, w, e * .75); f = np.where(v[:, 1] < .05, .007, f); f = np.where(v[:, 2] > .215, .006, f); f = np.where(v[:, 1] > .47, .010, f); bib = ss(.075, .055, np.abs(np.hypot(v[:, 0], (v[:, 1] - .335) * 1.2) - .02) + ss(.15, .11, v[:, 2])) * (v[:, 1] < .32); return mixc(c, w, bib * .8) * (1 + .08 * noise(v, 40)[:, None]), f, g
    return pack('bear', [Part(pr, .0075, 4000, fur=.020, paint=paint), eyes(.050, .412, .222, (.0125, .0145, .010), .45), nose((0, .384, .262), (.0165, .0115, .010))], BONES4((0, .22, 0), (0, .33, .10), (.072, .20, .09), (.078, .19, -.12), (0, .27, -.20), (0, .27, -.22), (.082, .455, .13), (0, .412, .222)), dict(size=.55, gait='walk', r=.24))
def fawn():
    a, w, d = srgb(.61, .085, 56), srgb(.92, .02, 82), srgb(.30, .025, 50)
    pr = [E((0, .375, -.040), (.076, .084, .148), 0, a), E((0, .380, .080), (.064, .080, .066), 0, a, .03), K((0, .42, .110), (0, .545, .165), .052, .040, 1, a, .03), E((0, .595, .185), (.056, .056, .062), 1, a, .02), K((0, .580, .225), (0, .566, .275), .033, .023, 1, a, .015), E((0, .560, .262), (.021, .015, .020), 1, w, .008)] + [E((s * .092, .635, .160), (.050, .024, .010), 8 + i, a, .010, rot(0, s * .35, s * .42)) for i, s in enumerate((1, -1))]
    pr += [K((s * .040, .335, .085), (s * .042, .185, .090), .030, .017, 2 + i, a, .015) for i, s in enumerate((1, -1))] + [K((s * .042, .185, .090), (s * .042, .040, .084), .0165, .0135, 2 + i, a, .01) for i, s in enumerate((1, -1))] + [K((s * .042, .034, .086), (s * .042, .012, .092), .0145, .018, 2 + i, d, .004) for i, s in enumerate((1, -1))] + [E((s * .046, .330, -.120), (.036, .068, .052), 4 + i, a, .015) for i, s in enumerate((1, -1))] + [K((s * .046, .280, -.140), (s * .045, .180, -.165), .026, .016, 4 + i, a, .012) for i, s in enumerate((1, -1))] + [K((s * .045, .180, -.165), (s * .044, .040, -.138), .0165, .0135, 4 + i, a, .01) for i, s in enumerate((1, -1))] + [K((s * .044, .034, -.136), (s * .044, .012, -.130), .0145, .018, 4 + i, d, .004) for i, s in enumerate((1, -1))] + [K((0, .425, -.175), (0, .395, -.215), .022, .016, 6, w, .010)]
    rng = np.random.default_rng(4); sp = A(*[(s * (.035 + .045 * abs(np.sin(i * 2.4))), .36 + .085 * np.cos(i * 2.4) ** 2, -.165 + i * .021) for i in range(12) for s in (1, -1)])
    def paint(v, n, c, f, g): r = np.min(np.linalg.norm(v[:, None] - sp[None], axis=-1) + rng.random(len(sp)) * .004, 1); c = mixc(c, w, ss(.0145, .0095, r) * (n[:, 1] > -.2)); c = mixc(c, w, ss(-.45, -.85, n[:, 1]) * (v[:, 1] > .26) * .85); e = ((v[:, 1] > .60) & (np.abs(v[:, 0]) > .062) & (n[:, 2] > .3)) * 1.; c = mixc(c, PINK * .95, e * .6); f = np.where(v[:, 1] < .24, .003, f); f = np.where(v[:, 1] > .53, .006, f); f = np.where((v[:, 2] < -.18) & (v[:, 1] > .38), .018, f); return c * (1 + .06 * noise(v, 50)[:, None]), f, g
    return pack('fawn', [Part(pr, .0058, 4600, fur=.009, paint=paint), eyes(.047, .606, .215, (.0135, .0160, .010), .95), nose((0, .580, .295), (.0125, .0095, .008))], BONES4((0, .36, 0), (0, .45, .12), (.040, .34, .085), (.046, .34, -.12), (0, .42, -.17), (0, .40, -.21), (.060, .615, .165), (0, .606, .215)), dict(size=.66, gait='walk', r=.18))
def mouse():
    a, w, p = srgb(.62, .035, 62), srgb(.92, .02, 80), srgb(.80, .06, 24)
    pr = [E((0, .064, -.015), (.052, .053, .066), 0, a), E((0, .045, .005), (.040, .034, .050), 0, w, .015), E((0, .104, .054), (.046, .042, .047), 1, a, .02), E((0, .092, .078), (.030, .025, .028), 1, w, .012), E((0, .094, .100), (.013, .011, .014), 1, w, .01)] + [E((s * .042, .152, .038), (.031, .033, .006), 8 + i, a, .006, rot(-.1, s * .35, -s * .25)) for i, s in enumerate((1, -1))] + [K((s * .026, .045, .040), (s * .026, .010, .052), .012, .009, 2 + i, p, .008) for i, s in enumerate((1, -1))] + [K((s * .032, .012, -.040), (s * .034, .010, .008), .013, .011, 4 + i, p, .008) for i, s in enumerate((1, -1))]
    pts = [(0, .045, -.075), (.012, .035, -.110), (.004, .050, -.145), (-.014, .085, -.165), (-.010, .122, -.165)]; pr += [K(pts[i], pts[i + 1], .0085 - i * .0012, .0075 - i * .0012, 6 if i < 2 else 7, p, .004) for i in range(4)]
    def paint(v, n, c, f, g): e = ((v[:, 1] > .128) & (n[:, 2] > .3)) * 1.; c = mixc(c, p, e * .85); f = np.where((v[:, 1] > .13) | (v[:, 1] < .018) | (v[:, 2] < -.082) | (v[:, 2] > .098), .0015, f); return c * (1 + .07 * noise(v, 110)[:, None]), f, g
    return pack('mouse', [Part(pr, .0040, 3200, fur=.009, paint=paint), eyes(.034, .112, .086, (.0100, .0115, .008), .7), nose((0, .099, .114), (.0062, .0052, .0045), srgb(.66, .10, 18))], BONES4((0, .05, 0), (0, .085, .03), (.026, .05, .04), (.032, .03, -.03), (0, .045, -.07), (0, .05, -.145), (.034, .135, .04), (0, .112, .086)), dict(size=.20, gait='hop', r=.11))

def girl():
    red, redd, cream, brn, skin, hair, boot, brass = srgb(.50, .165, 27), srgb(.42, .14, 25), srgb(.86, .04, 82), srgb(.40, .035, 45), srgb(.80, .070, 52), srgb(.76, .105, 78), srgb(.42, .055, 52), srgb(.78, .11, 82)
    B = [('hips', -1, (0, .30, 0)), ('chest', 0, (0, .45, 0)), ('head', 1, (0, .690, .005)), ('armR', 1, (-.095, .600, .01)), ('foreR', 3, (-.165, .500, .03)), ('armL', 1, (.095, .600, .01)), ('foreL', 5, (.170, .490, .01)), ('legR', 0, (-.055, .27, 0)), ('legL', 0, (.055, .27, 0)), ('ckB', 1, (0, .60, -.05)), ('ckL', 1, (.08, .60, 0)), ('ckR', 1, (-.08, .60, 0)), ('braidL', 2, (.085, .745, .085)), ('braidR', 2, (-.085, .745, .085)), ('eyes', 2, (0, .848, .12))]
    # マント：釣り鐘形の布。ひだは下ほど深い。前はひらく
    def cloak(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2] + .012; t = np.clip((.690 - y) / .46, 0, 1.1); th = np.arctan2(x, z); r = np.hypot(x, z * 1.06); R = .072 + .125 * np.sqrt(np.clip(t * 2.2, 0, 1)) * .72 + .135 * t ** 1.25; fold = (np.cos(th * 9 + 1.1 * np.sin(th * 2)) * .5 + np.cos(th * 14 + 2) * .25) * .021 * t ** 1.3; d = (r - R - fold) * .86; d = np.abs(d) - .0065; d = np.maximum(d, y - .694); hem = .232 + .012 * np.cos(th * 5 + 1); d = np.maximum(d, hem - y); op = (.18 + .62 * t) - np.abs(th); cut = op * r; return np.maximum(d, cut * .9 - .0)
    def ckbone(v, nn, col, fur, gl): return col * (1 + .05 * noise(v, 45)[:, None]), fur, gl
    ck = Part([F(cloak, (-.31, .20, -.33), (.31, .71, .31), 1, red)], .0050, 9000, paint=ckbone, kind=3); m0 = ck.mesh
    def m1():
        v, nn, t, c, f, g, w, a, k = m0(); W = np.zeros((len(v), 15)); q = ss(.62, .26, v[:, 1]) * .92; th = np.arctan2(v[:, 0], v[:, 2]); bk = np.clip(np.cos(th - np.pi), 0, 1) ** 1; L = np.clip(np.sin(th), 0, 1); R = np.clip(-np.sin(th), 0, 1); s = bk + L + R + 1e-6; W[:, 9] = q * bk / s; W[:, 10] = q * L / s; W[:, 11] = q * R / s; W[:, 1] = 1 - q; e = ss(.30, .235, v[:, 1]); c = mixc(c, srgb(.74, .11, 78), ss(.254, .250, v[:, 1] - .012 * np.cos(th * 5 + 1)) * .85); return v, nn, t, c, f, g, W, a, k
    ck.mesh = m1
    # ずきん：頭を包む殻。うしろに小さくとがる
    hc = A(0, .862, -.006)
    def hood(p):
        q = p - hc; back = np.clip(-q[..., 2] / .16, 0, 1); d1 = (np.linalg.norm(q / A(.172, .176, .176), axis=-1) - 1) * .172; tip = Prim('K', 2, red, 0, a=A(0, .955, -.075), b=A(0, .985, -.205), ra=.095, rb=.016, R=np.eye(3), f=A(1, 1, 1)).d(p); nk = Prim('K', 2, red, 0, a=A(0, .725, -.012), b=A(0, .800, -.010), ra=.112, rb=.140, R=np.eye(3), f=A(1, 1, 1)).d(p); d = smin(smin(d1, tip, .07), nk, .05); wr = .0035 * np.sin(p[..., 1] * 60 + p[..., 0] * 22) * back; o = np.abs(d + wr) - .0075; fc = (np.linalg.norm((p - A(0, .838, .205)) / A(.126, .146, .170), axis=-1) - 1) * .126; o = -smin(-o, fc, .014); band = np.hypot(fc - .004, d) - .0125; band = np.maximum(band, .700 - p[..., 1]); return smin(np.maximum(o, .700 - p[..., 1]), band, .012)
    hd = Part([F(hood, (-.22, .68, -.25), (.22, 1.07, .20), 2, red)], .0044, 8000, kind=3, paint=lambda v, n, c, f, g: (c * (1 + .05 * noise(v, 45)[:, None]), f, g))
    # 顔
    hp = [E((0, .842, .010), (.128, .126, .124), 2, skin), E((0, .795, .040), (.092, .070, .088), 2, skin, .04)] + [E((s * .062, .802, .070), (.048, .044, .046), 2, skin, .035) for s in (1, -1)] + [E((0, .7600, .062), (.038, .026, .040), 2, skin, .03), E((0, .812, .1335), (.0095, .0085, .0095), 2, skin, .012), K((0, .67, -.005), (0, .76, 0), .042, .046, 2, skin, .03)]
    fc = Part(hp, .0046, 5200, kind=4, gloss=.12)
    # 髪：前髪と、肩の前へ垂れる2本のおさげ
    H = [E((0, .872, -.004), (.136, .124, .128), 2, hair)]
    for i, (x, y1, w) in enumerate([(-.104, .800, .026), (-.082, .862, .028), (-.052, .884, .030), (-.018, .892, .030), (.020, .884, .031), (.056, .876, .030), (.086, .856, .027), (.106, .798, .025)]):
        z0 = np.sqrt(max(0, 1 - (x / .150) ** 2)) * .142; H.append(K((x * .55, .952, z0 * .72), (x * 1.03, y1 + .045, z0 * .93 + .004), w * .9, w * .82, 2, hair * (1 + .05 * np.sin(i * 2.7)), .010)); H.append(K((x * 1.03, y1 + .045, z0 * .93 + .004), (x * 1.12 + .004 * np.sin(i), y1, z0 * .96), w * .8, w * .18, 2, hair * (1 + .05 * np.sin(i * 2.7)), .008))
    def hsub(p, d): return np.maximum(d, -((np.linalg.norm((p - A(0, .800, .115)) / A(.092, .078, .10), axis=-1) - 1) * .078)) if True else d
    hr = Part(H, .0050, 5200, kind=5, sub=hsub, paint=lambda v, n, c, f, g: (c * (1 + .10 * np.sin(np.arctan2(v[:, 0], v[:, 1] - .96) * 46)[:, None] * .6), f, g))
    BR = []
    for i, s in enumerate((1, -1)):
        for j in range(6): t = j / 5; r = .0235 * (1 - .22 * t); BR.append(E((s * (.098 + .012 * np.sin(t * 2)) + (.007 if j % 2 else -.007), .738 - j * .0285, .100 + .030 * np.sin(t * 2.0)), (r * 1.02, r * .92, r * .86), 12 + i, hair * (1 - .04 * (j % 2)), .006, rot(0, 0, .5 if j % 2 else -.5)))
        BR.append(K((s * .109, .578, .126), (s * .110, .540, .124), .015, .020, 12 + i, hair, .006))
    br = Part(BR, .0042, 3000, kind=5, bw=.008); rb = Part([E((s * .1085, .583, .1265), (.0175, .0085, .0165), 12 + i, redd, .001) for i, s in enumerate((1, -1))], .003, 400, kind=3)
    # 服、足、腕
    ds = Part([K((0, .62, 0), (0, .30, 0), .070, .128, 0, cream, .02), K((0, .30, 0), (0, .245, 0), .130, .150, 0, cream, .02), E((0, .60, 0), (.085, .060, .066), 1, cream, .03)], .0055, 2600, kind=3, bw=.06, sub=lambda p, d: np.maximum(d, .238 - p[..., 1]), paint=lambda v, n, c, f, g: (mixc(c * (1 + .04 * np.cos(np.arctan2(v[:, 0], v[:, 2]) * 22)[:, None]), srgb(.62, .11, 70), ss(.272, .268, v[:, 1]) * ss(.250, .254, v[:, 1])), f, g))
    lg = Part([K((s * .055, .27, 0), (s * .056, .10, .002), .040, .034, 7 + i, brn, .01) for i, s in enumerate((-1, 1))], .005, 900, kind=3)
    bt = Part([K((s * .056, .150, .000), (s * .056, .060, .000), .046, .042, 7 + i, boot, .015) for i, s in enumerate((-1, 1))] + [E((s * .058, .036, .030), (.043, .036, .070), 7 + i, boot, .025) for i, s in enumerate((-1, 1))] + [E((s * .056, .152, 0), (.052, .013, .052), 7 + i, srgb(.60, .06, 62), .004) for i, s in enumerate((-1, 1))] + [E((s * .058, .009, .030), (.046, .010, .073), 7 + i, srgb(.30, .03, 50), .003) for i, s in enumerate((-1, 1))], .0046, 2400, kind=6, gloss=.28, sub=lambda p, d: np.maximum(d, -p[..., 1]))
    ar = Part([K((-.090, .600, .010), (-.165, .500, .030), .036, .034, 3, cream, .015), K((-.165, .500, .030), (-.170, .455, .130), .034, .036, 4, cream, .015), K((.090, .600, .010), (.170, .490, .010), .036, .034, 5, cream, .015), K((.170, .490, .010), (.200, .385, .040), .034, .037, 6, cream, .015)], .0048, 1800, kind=3, bw=.02)
    hn = Part([E((-.170, .452, .158), (.024, .026, .028), 4, skin), K((-.155, .462, .165), (-.148, .480, .172), .010, .008, 4, skin, .008), E((.207, .358, .048), (.022, .031, .026), 6, skin), K((.194, .365, .062), (.186, .350, .072), .010, .008, 6, skin, .008)], .004, 900, kind=4, gloss=.1)
    cl = Part([E((0, .672, .086), (.016, .016, .008), 1, brass, .001)], .003, 240, gloss=.9, kind=7)
    ey = Part([E((s * .0465, .8440, .1235), (.0170, .0240, .0085), 14, srgb(.30, .06, 50), .001, rot(-.08, s * .36, 0)) for s in (1, -1)], .0022, 1200, gloss=1, kind=1)
    return pack('girl', [ck, hd, fc, hr, br, rb, ds, lg, bt, ar, hn, cl, ey], B, dict(size=1.05, r=.3))
ALL = dict(rabbit=rabbit, squirrel=squirrel, hedgehog=hedgehog, frog=frog, owl=owl, fox=fox, bear=bear, fawn=fawn, mouse=mouse, girl=girl)
def run(n): return ALL[n]()
if __name__ == '__main__':
    os.environ['OMP_NUM_THREADS'] = '1'
    with ProcessPoolExecutor(4) as ex: [print(r) for r in ex.map(run, sys.argv[1:] or list(ALL))]
