"""ミナモ姫の造形。単位は cm、原点は頭の中心（目の高さ）、+z が顔の向き、足もとは y=-FOOT。
頭・体・手は距離関数（SDF）で彫り、面を張ってから減らす。法線は距離関数の傾きから取るので、少ない面でもなめらか。"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../world'))
import numpy as np
from skimage.measure import marching_cubes
from props import Mesh, ok, lerp, rotX, rotY, rotZ, starfish, scallop_dish
from grid import fbm, ss, A
PI = np.pi; FOOT = 100.5; F32 = np.float32
# ---------- 距離関数 ----------
def L(v): return np.sqrt((v*v).sum(-1))
def sph(p, c, r): return L(p-A(c, F32))-r
def ell(p, c, r, R=None):
    q = p-A(c, F32); q = q if R is None else q@A(R, F32); r = A(r, F32); k0 = L(q/r); k1 = L(q/(r*r)); return k0*(k0-1)/np.maximum(k1, 1e-6)
def cap(p, a, b, ra, rb=None):
    a, b = A(a, F32), A(b, F32); rb = ra if rb is None else rb; d = b-a; t = np.clip(((p-a)@d)/(d@d), 0, 1); return L(p-a-t[..., None]*d)-(ra+(rb-ra)*t)
def su(a, b, k): h = np.clip(.5+.5*(b-a)/k, 0, 1); return b*(1-h)+a*h-k*h*(1-h)
def sd(a, b, k): h = np.clip(.5-.5*(a+b)/k, 0, 1); return a*(1-h)-b*h+k*h*(1-h)   # a から b を引く
EYE = A([3.55, -.55, 5.25]); ER = 2.55
def lid_up(u): return 1.40*(1-np.clip(np.abs(u-.06)/2.08, 0, 1)**2.2)+.09*u
def lid_lo(u): return -1.30*(1-np.clip(np.abs(u+.02)/2.04, 0, 1)**2.6)+.10*u
MW = 1.92
def m_up(x): return -5.72+.40*np.clip(np.abs(x)/MW, 0, 1.4)**2
def m_op(x): return 1.18*np.clip(1-(x/MW)**2, 0, 1)**1.5
def m_lo(x): return m_up(x)-m_op(x)
def head(p):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; ax = np.abs(x); q = np.stack([ax, y, z], -1).astype(F32)
    d = ell(q, (0, 2.7, -1.0), (8.35, 8.9, 9.3)); d = su(d, ell(q, (0, -2.6, 1.6), (6.75, 7.0, 6.75)), 2.6); d = su(d, sph(q, (3.75, -3.5, 4.55), 3.15), 2.2); d = su(d, sph(q, (0, -8.0, 5.0), 1.75), 2.4)
    d = su(d, ell(q, (0, 4.2, 5.2), (5.6, 3.6, 3.0)), 2.0)
    d = sd(d, ell(q, (3.65, -.35, 9.15), (2.9, 2.2, 1.7)), 1.5)
    # 鼻
    d = su(d, cap(q, (0, -.9, 7.65), (0, -3.05, 9.02), .42, .66), 1.15); d = su(d, sph(q, (.58, -3.28, 8.30), .40), .55)
    # くちびる（開いた形で彫り、閉じる動きは後で作る）
    for i in range(6):
        t = i/6*MW; u = (i+1)/6*MW; zf = lambda t: 7.74-.34*(t/MW)**2; r0 = .22*(1-.60*(t/MW)**2); d = su(d, cap(q, (t, m_up(t)+.30, zf(t)-.10), (u, m_up(u)+.26, zf(u)-.10), r0, .22*(1-.60*(u/MW)**2)), .50); d = su(d, cap(q, (t, m_lo(t)-.30, zf(t)-.42), (u, m_lo(u)-.26, zf(u)-.42), .26*(1-.55*(t/MW)**2), .26*(1-.55*(u/MW)**2)), .55)
    cut = np.maximum(np.maximum(y-m_up(x), m_lo(x)-y), 6.1-z)*.85; cut = np.maximum(cut, ax-MW); d = sd(d, cut, .10)
    # 耳
    e = ell(q, (8.15, -1.3, -.9), (.95, 2.25, 1.45), rotY(.35)); e = sd(e, ell(q, (8.95, -1.2, -.6), (.6, 1.5, .85), rotY(.35)), .5); d = su(d, e, .7)
    # まぶた：眼球を包む薄い皮
    c = EYE; r = L(q-A(c, F32)); d = su(d, r-(ER+.26), .75); d = np.maximum(d, -(r-(ER+.03))); u = ax-c[0]; v = y-c[1]; op = np.maximum(v-lid_up(u), lid_lo(u)-v)*.8; op = np.maximum(np.maximum(op, 5.6-z), np.abs(u)-2.02); d = sd(d, op, .14)
    d = su(d, cap(q, (0, -7.5, -1.0), (0, -17, -2.1), 3.15, 3.3), 1.8); return d
SH = A([7.9, -17.2, -2.1]); EL = A([15.6, -30.8, -2.4]); WR = A([21.3, -43.6, .8]); HIP = A([4.2, -46, -1.2]); KN = A([4.4, -70, -.4]); AN = A([4.4, -93.5, -1.8])
def body(p):
    q = np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1).astype(F32); d = ell(q, (0, -24.5, -1.4), (7.9, 9.2, 5.5)); d = su(d, ell(q, (0, -36, -1.2), (6.0, 7, 4.7)), 4); d = su(d, ell(q, (0, -44, -1.4), (7.9, 7, 6.3)), 4); d = su(d, cap(q, (0, -11, -1.6), (0, -19, -2.1), 3.25, 3.9), 2.2)
    d = su(d, cap(q, (2, -16.6, -2.1), SH, 2.7, 2.65), 1.8); a = cap(q, SH, EL, 2.55, 1.90); a = su(a, cap(q, EL, WR, 1.92, 1.32), .8); a = su(a, ell(q, EL*.72+WR*.28, (1.78, 3.2, 1.78)), 1.0); d = su(d, a, 1.4)
    l = cap(q, HIP, KN, 4.3, 2.75); l = su(l, cap(q, KN, AN, 2.7, 1.75), 1); l = su(l, ell(q, (4.4, -78, -1.6), (2.7, 6, 2.9)), 1.2); return su(d, l, 1.2)
HF = np.stack([A([.30, .10, .95]), A([-.44, .89, .05]), A([-.84, -.44, .31])])   # 手の座標：x=親指側(前) y=手首へ戻る向き z=手のひらの向き
def hand_frame():
    y = (EL-WR)/np.linalg.norm(EL-WR); f = A([0., 0, 1]); x = f-y*(f@y); x /= np.linalg.norm(x); z = np.cross(x, y); return np.stack([x, y, z])   # 行=軸
FING = [((.98, -4.3), 3.0, .16, .53), ((.33, -4.55), 3.35, .03, .55), ((-.33, -4.45), 3.10, -.05, .54), ((-.95, -4.05), 2.45, -.20, .47)]
def hand(p, curl=.30):
    R = hand_frame(); q = ((p-A(WR, F32))@A(R.T, F32)).astype(F32); d = ell(q, (0, -2.6, .05), (1.42, 2.35, .72)); d = su(d, cap(q, (0, 1.5, 0), (0, -1.0, 0), 1.24, 1.05), .7); d = su(d, ell(q, (.95, -1.7, .28), (.75, 1.3, .62)), .5)
    for (x, y), l, sp, r in FING:
        a = A([x*.92, y+.7, .05]); d1 = A([np.sin(sp), -np.cos(sp)*np.cos(curl*.5), np.sin(curl*.5)]); d2 = A([np.sin(sp), -np.cos(sp)*np.cos(curl*1.7), np.sin(curl*1.7)]); m = a+d1*(l*.55+.3); e = m+d2*l*.45; f = cap(q, a, m, r*1.04, r*.98); f = su(f, cap(q, m, e, r*.98, r*.82), .12); d = su(d, f, .20)
    t0 = A([1.15, -1.5, .35]); t1 = A([2.02, -2.9, .75]); t2 = A([2.25, -4.1, .95]); f = cap(q, t0, t1, .66, .60); f = su(f, cap(q, t1, t2, .60, .48), .15); return su(d, f, .42)
def shoe(p):
    q = np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1).astype(F32); c = A([4.5, -97.9, 1.6]); d = ell(q, c+A([0, .1, 1.6]), (2.45, 2.3, 4.6)); d = su(d, ell(q, c+A([-.1, .9, -3.0]), (2.1, 2.9, 2.5)), 1.6); d = np.maximum(d, -(q[..., 1]+FOOT-.2)); return d
def mesh_sdf(f, lo, hi, h, target, tag):
    """面を張る → Blender で面を減らす → 法線は距離関数から"""
    ax = [np.arange(lo[i], hi[i]+h, h, dtype=F32) for i in range(3)]; D = np.empty([len(a) for a in ax], F32); Y, Z = np.meshgrid(ax[1], ax[2], indexing='ij')
    for i in range(0, len(ax[0]), 16):
        xs = ax[0][i:i+16]; P = np.stack([np.broadcast_to(xs[:, None, None], (len(xs),)+Y.shape), np.broadcast_to(Y, (len(xs),)+Y.shape), np.broadcast_to(Z, (len(xs),)+Y.shape)], -1); D[i:i+16] = f(P)
    V, T, _, _ = marching_cubes(D, 0, spacing=(h, h, h)); V = V+A(lo); T = T[:, ::-1]
    import bpy
    me = bpy.data.meshes.new('t'); me.from_pydata(V.tolist(), [], T.tolist()); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, target/len(T)); m.use_symmetry = True; m.symmetry_axis = 'X'; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); n = len(e.vertices); V = np.empty(n*3, F32); e.vertices.foreach_get('co', V); V = V.reshape(-1, 3); T = np.empty(len(e.loop_triangles)*3, np.int32); e.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3)
    g = np.stack([f(V+A(k, F32)*.05)-f(V-A(k, F32)*.05) for k in np.eye(3)], -1); N = g/np.maximum(L(g)[..., None], 1e-9); fn = np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]])
    if (fn*N[T[:, 0]]).sum() < 0: T = T[:, ::-1]
    bpy.data.objects.remove(o); print(tag, D.shape, '→', len(V), 'v', len(T), 't', flush=True); return V.astype(float), N.astype(float), T
# ---------- 骨 ----------
BONES = []  # (名前, 親, 位置cm)
def bone(n, p, pos): BONES.append((n, p, [float(c) for c in pos])); return n
bone('hips', None, (0, -43, -1.2)); bone('spine', 'hips', (0, -35, -1.2)); bone('chest', 'spine', (0, -26, -1.4)); bone('neck', 'chest', (0, -14, -2)); bone('head', 'neck', (0, -8.5, -1.2))
for s, k in ((1, 'L'), (-1, 'R')):
    m = A([s, 1, 1]); bone('clav'+k, 'chest', A([2, -17, -2])*m); bone('arm'+k, 'clav'+k, SH*m); bone('fore'+k, 'arm'+k, EL*m); bone('hand'+k, 'fore'+k, WR*m); bone('leg'+k, 'hips', HIP*m); bone('shin'+k, 'leg'+k, KN*m); bone('foot'+k, 'shin'+k, AN*m)
NC, NS = 12, 4   # スカートの骨：12本 × 4節
def skirt_r(v): return 5.9+23.5*np.clip(v, 0, 1)**.80+1.6*np.sin(np.clip(v, 0, 1)*PI)
WY, HY = -33.0, -97.3
for c in range(NC):
    a = c/NC*2*PI
    for j in range(NS): v = [.10, .36, .62, .86][j]; bone(f'sk{c}_{j}', 'hips' if j == 0 else f'sk{c}_{j-1}', (np.sin(a)*skirt_r(v), WY+(HY-WY)*v, np.cos(a)*skirt_r(v)*.93-1.2))
HC = [(-5.2, 0), (0, -1), (5.2, 0)]; HJ = [(-6, -6.5), (-16, -9.5), (-27, -10.5), (-38, -10.8), (-49, -10.5)]
for i, (x, dz) in enumerate(HC):
    for j, (y, z) in enumerate(HJ): bone(f'hr{i}_{j}', 'head' if j == 0 else f'hr{i}_{j-1}', (x*(1+.06*j), y, z+dz))
for i, x in enumerate((-1, 1)):
    for j in range(3): bone(f'bw{i}_{j}', 'hips' if j == 0 else f'bw{i}_{j-1}', (x*(2.2+1.6*j), -36-13*j, -7.6-4.6*j))
BI = {b[0]: i for i, b in enumerate(BONES)}
def rigid(n, name): return np.tile([BI[name], 0, 0, 0], (n, 1)), np.tile([1., 0, 0, 0], (n, 1))
def blend(V, specs):
    """specs: [(骨, 重みの関数値)]。上位4つを残して正規化"""
    W = np.stack([w for _, w in specs], -1); ix = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, ix, 1); w = np.maximum(w, 0); w /= np.maximum(w.sum(1, keepdims=True), 1e-9); b = np.array([BI[n] for n, _ in specs])[ix]
    if b.shape[1] < 4: k = 4-b.shape[1]; b = np.pad(b, ((0, 0), (0, k))); w = np.pad(w, ((0, 0), (0, k)))
    return b, w
def seg_t(V, a, b): d = b-a; return ((V-a)@d)/(d@d)
def body_weights(V):
    x, y = V[:, 0], V[:, 1]; S = []; torso = np.ones(len(V))
    for s, k in ((1, 'L'), (-1, 'R')):
        m = A([s, 1, 1]); q = V*m; ta = seg_t(q, SH, EL); tf = seg_t(q, EL, WR); on = ss(6.2, 9.6, q[:, 0]-.32*(q[:, 1]+17)*0)*(y > -60)*ss(-.35, .10, ta); on = on*(q[:, 0] > 5.0); fo = ss(-.13, .13, tf); ha = ss(.90, 1.04, tf); S += [('arm'+k, on*(1-fo)), ('fore'+k, on*fo*(1-ha)), ('hand'+k, on*fo*ha)]; torso = torso*(1-on)
        lg = ss(-43, -51, y)*(q[:, 0] > 0); sh = ss(-66, -74, y); ft = ss(-91.5, -95, y); S += [('leg'+k, lg*(1-sh)*(1-on)), ('shin'+k, lg*sh*(1-ft)*(1-on)), ('foot'+k, lg*ft*(1-on))]; torso = torso*(1-lg)
    ne = ss(-17.5, -13.0, y)*(np.abs(x) < 6); ch = ss(-33, -27, y); sp = ss(-42, -35, y); S += [('neck', torso*ne), ('chest', torso*ch*(1-ne)), ('spine', torso*sp*(1-ch)), ('hips', torso*(1-sp))]; return blend(V, S)
def skirt_weights(V):
    a = np.arctan2(V[:, 0], V[:, 2]+1.2) % (2*PI); c = a/(2*PI)*NC; c0 = np.floor(c).astype(int) % NC; f = c-np.floor(c); f = f*f*(3-2*f); v = np.clip((V[:, 1]-WY)/(HY-WY), 0, 1.02); js = A([.04, .23, .49, .74]); j = np.clip(np.searchsorted(js, v)-1, 0, NS-1); jn = np.minimum(j+1, NS-1); nx = A(list(js[1:])+[1.4])[j]; g = ss(js[j]+(nx-js[j])*.45, nx+.02, v)*(jn > j); hip = 1-ss(.0, .16, v)
    b = np.zeros((len(V), 4), int); w = np.zeros((len(V), 4))
    for k, (cc, wf) in enumerate(((c0, 1-f), ((c0+1) % NC, f))):
        for q, (jj, wg) in enumerate(((j, 1-g), (jn, g))): b[:, k*2+q] = [BI[f'sk{a_}_{b_}'] for a_, b_ in zip(cc, jj)]; w[:, k*2+q] = wf*wg
    # 腰まわりは腰の骨へ：いちばん軽い骨と入れかえる
    i = np.argmin(w, 1); r = np.arange(len(V)); w[r, i] = 0; w *= (1-hip)[:, None]/np.maximum(w.sum(1, keepdims=True), 1e-9); b[r, i] = BI['hips']; w[r, i] = hip; return b, w/w.sum(1, keepdims=True)
def hair_weights(V, root):
    """root: 0..1 先端へ。頭に近い所は頭の骨"""
    x, y = V[:, 0], V[:, 1]; hx = np.clip((x+5.2)/5.2, 0, 1.999); i = np.floor(hx).astype(int); f = hx-i; f = f*f*(3-2*f); ys = A([h[0] for h in HJ]); d = np.clip(-(y+4)/11.0, 0, 4.0); j = np.clip(np.floor(d).astype(int), 0, 4); g = d-j; jn = np.minimum(j+1, 4); hd = 1-ss(-4, -13, y); b = np.stack([[BI[f'hr{a}_{c}'] for a, c in zip(i, j)], [BI[f'hr{a}_{c}'] for a, c in zip(i, jn)], [BI[f'hr{a+1}_{c}'] for a, c in zip(i, j)], [BI[f'hr{a+1}_{c}'] for a, c in zip(i, jn)]], -1); w = np.stack([(1-f)*(1-g), (1-f)*g, f*(1-g), f*g], -1); q = np.argmin(w, 1); r = np.arange(len(V)); w[r, q] = 0; w = w*(1-hd)[:, None]/np.maximum(w.sum(1, keepdims=True), 1e-9); b[r, q] = BI['head']; w[r, q] = hd; return b, w/np.maximum(w.sum(1, keepdims=True), 1e-9)
# ---------- 色 ----------
SKIN = ok(.885, .060, 52); BLUSH = ok(.76, .115, 28); LIP = ok(.66, .135, 20); LINE = ok(.33, .055, 40)
def head_color(V, N):
    x, y, z = V.T; ax = np.abs(x); C = np.tile(SKIN, (len(V), 1)); C = lerp(C, np.tile(BLUSH, (len(V), 1)), .50*np.exp(-(((ax-4.7)/1.9)**2+((y+3.5)/1.35)**2))*(z > 3)); C = lerp(C, np.tile(BLUSH, (len(V), 1)), .20*np.exp(-((x/.9)**2+((y+3.2)/.7)**2))*(z > 8)); C = lerp(C, np.tile(BLUSH, (len(V), 1)), .30*(ax > 8.0)*(y < 2)*(y > -4))
    up = np.exp(-((y-(m_up(x)+.20))/.24)**4)*(ax < MW*.98); lo = np.exp(-((y-(m_lo(x)-.25))/.28)**4)*(ax < MW*.90); C = lerp(C, np.tile(LIP, (len(V), 1)), np.clip((up*ss(MW, MW*.75, ax)+lo*ss(MW*.95, MW*.6, ax)), 0, 1)*.62*(z > 6.6)); C = lerp(C, np.tile(ok(.47, .125, 20), (len(V), 1)), np.clip(np.exp(-((y-m_up(x)-.02)/.085)**2)+np.exp(-((y-m_lo(x)+.02)/.085)**2), 0, 1)*ss(MW*1.10, MW*.98, ax)*.80*(z > 6.0)); ins = (y < m_up(x)+.02) & (y > m_lo(x)-.02) & (ax < MW*1.02) & (z > 5.6) & (z < 7.75); C[ins] = ok(.42, .11, 18)
    u = ax-EYE[0]; v = y-EYE[1]; r = L(V*A([0, 1, 1])+np.stack([ax, y*0, z*0], -1)-EYE); near = (r < ER+.55)*(z > 5.3); e = np.abs(v-lid_up(u)); lw = np.exp(-(e/.20)**2)*(np.abs(u) < 2.15)*(v > -.4); C = lerp(C, np.tile(LINE, (len(V), 1)), np.clip(lw*near*1.1, 0, 1)); e = np.abs(v-lid_lo(u)); C = lerp(C, np.tile(ok(.62, .08, 35), (len(V), 1)), np.exp(-(e/.13)**2)*near*(np.abs(u) < 2.05)*.55); C = lerp(C, np.tile(ok(.80, .075, 35), (len(V), 1)), np.exp(-((v-lid_up(u)-.55)/.45)**2)*near*.45); return C
def lerp1(a, b, t): return a*(1-t)+b*t
def head_morphs(V):
    x, y, z = V.T; ax = np.abs(x); s = np.sign(x); M = np.zeros((3, len(V), 3))
    # まばたき：上まぶたの皮を眼球にそって回しおろす
    c = np.stack([s*EYE[0], np.full_like(x, EYE[1]), np.full_like(x, EYE[2])], -1); q = V-c; u = ax-EYE[0]; v = q[:, 1]; r = L(q); on = ss(ER+1.0, ER+.30, r)*ss(5.0, 5.9, z); top = lid_up(u); bot = lid_lo(u); w = on*np.where(v > (top+bot)/2, np.clip(1-(v-top)/1.5, 0, 1)**1.2, 0)*ss(2.35, 1.95, np.abs(u)); ang = (np.arcsin(np.clip(top/ER, -.9, .9))-np.arcsin(np.clip((bot+.12)/ER, -.9, .9)))*w*1.0; ca, sa = np.cos(ang), np.sin(ang); Q = q.copy(); Q[:, 1] = q[:, 1]*ca-q[:, 2]*sa; Q[:, 2] = q[:, 1]*sa+q[:, 2]*ca; rr = L(Q); k = np.where(w > .01, np.maximum(rr, ER+.12+(r-ER)*.8)/np.maximum(rr, 1e-6), 1); M[0] = Q*k[:, None]-q; lo = on*np.where(v <= (top+bot)/2, np.clip(1-(bot-v)/.8, 0, 1), 0)*ss(2.3, 1.9, np.abs(u)); M[0, :, 1] += lo*.12
    # 口を閉じる：下くちびるを上げる
    reg = ss(MW*1.35, MW*.95, ax)*(z > 5.0); gap = m_op(x); mid = m_lo(x)+gap*.5; dn = np.clip(m_lo(x)-.35-y, 0, 9); f = np.where(y < mid, np.exp(-(dn/1.55)**1.5), 0); bump = 1.18*np.exp(-(ax/1.15)**2.2); gp = lerp1(np.maximum(gap-.02, 0), bump, ss(.0, .9, dn)); M[1, :, 1] = ss(MW*2.0, MW*.9, ax)*(z > 4.4)*f*gp*.97; M[1, :, 2] = .24*M[1, :, 1]; inner = (y >= mid) & (y < m_up(x)-.02); M[1, inner, 1] = (reg*(m_up(x)-y))[inner]*.9; M[1, inner, 2] = 0
    # ほほえみ：口の端とほほを持ちあげる
    g = np.exp(-(((ax-MW)/1.0)**2+((y+5.5)/1.0)**2))*(z > 5); M[2, :, 1] += .80*g; M[2, :, 0] += .55*g*s; M[2, :, 2] -= .12*g; g = np.exp(-(((ax-4.2)/2.0)**2+((y+3.3)/1.5)**2))*(z > 4); M[2, :, 1] += .28*g; M[2, :, 2] += .16*g; return M
# ---------- 顔の部品 ----------
def eyes():
    m = Mesh()
    for s in (1, -1): c = EYE*A([s, 1, 1]); t = np.linspace(0, PI*.62, 20)[None]; a = np.linspace(0, 2*PI, 41)[:, None]; P = np.stack([np.sin(t)*np.cos(a), np.sin(t)*np.sin(a), np.cos(t)*np.ones_like(a)], -1); m.grid(c+P*ER, (1, 1, 1), P[..., :2]*A([1, 1]), 1., closed=True, out=('out', c), X=np.concatenate([np.broadcast_to(A([s, 0, 0]), P.shape), np.zeros(P.shape[:2]+(1,))], -1))
    return m.done()
def brows_lashes():
    m = Mesh(); h = []
    for s in (1, -1):
        u = np.linspace(-2.1, 2.5, 14); X = EYE[0]+u; Y = 3.15+.66*np.cos((u-.4)*.62)-.12*u; Z = np.array([surf_z(x, y) for x, y in zip(X, Y)])+.05; m.tube(np.stack([s*X, Y, Z], -1), .17*np.sin(np.linspace(.18, .97, 14)*PI)**.6+.015, ok(.58, .085, 55), 6, flat=1.)
        # まつげ：上まぶたのふちから外へ
        U = np.linspace(-1.75, 1.98, 60); e = []
        for u0 in np.linspace(-1.55, 2.0, 13):
            k = (u0+1.75)/3.7; v = lid_up(u0)+.02; r = ER+.24; z0 = np.sqrt(max(r*r-u0*u0-v*v, .1)); b = A([EYE[0]+u0, EYE[1]+v, EYE[2]+z0]); d = A([.25+.75*(k-.35)*1.3, .62+.10*k, .62-.35*k]); d /= np.linalg.norm(d); ln = .55+.75*k**1.3; pts = [b, b+d*ln*.45+A([0, -.03, .10]), b+d*ln*.9+A([0, .20, .04])]; m.tube(A(pts)*A([s, 1, 1]), [.075, .055, .012], ok(.24, .045, 40), 4)
        P = np.stack([EYE[0]+U, EYE[1]+lid_up(U)+.03, EYE[2]+np.sqrt(np.maximum((ER+.25)**2-U*U-lid_up(U)**2, .1))], -1); m.tube(P*A([s, 1, 1]), .065+.05*ss(-1.7, 1.9, U), ok(.24, .045, 40), 5)
    return m.done()
def surf_z(x, y, f=None):
    lo, hi = 0., 14.
    for _ in range(26):
        k = (lo+hi)/2
        if (f or head)(A([[x, y, k]], F32))[0] > 0: hi = k
        else: lo = k
    return (lo+hi)/2
def mouth():
    m = Mesh(); x = np.linspace(-MW*.80, MW*.80, 21)[:, None]; v = np.linspace(0, 1, 5)[None]; Y = m_up(x)+.10-.42*v*(1-.35*(x/MW)**2); Z = 6.98-.55*(x/MW)**2-.06*np.sin(v*PI)*0+.06*np.cos((v-.3)*2); m.grid(np.stack([x+0*v, Y, Z], -1), ok(.955, .012, 85), out=(0, 0, 1)); m.sphere((0, -6.42, 5.90), 1, ok(.70, .125, 18), 14, sq=(1.0, .36, .80)); return m.done()
# ---------- 髪 ----------
def hair():
    r = np.random.default_rng(3); m = Mesh(); base, light = ok(.62, .110, 50), ok(.80, .105, 72); Vt = []
    CR = lambda p, o: _push(p, o)
    def _push(p, o):
        # 頭と背中の内側へ入らない
        q = (p-A([0, 2.6, -1.0]))/(A([8.35, 9.0, 9.3])+o); l = np.linalg.norm(q)
        if l < 1: p = A([0, 2.6, -1.0])+q/max(l, 1e-6)*(A([8.35, 9.0, 9.3])+o)
        q = (p-A([0, -23, -1.5]))/(A([9.6, 11.5, 6.6])+o*.8); l = np.linalg.norm(q)
        if l < 1: d = q.copy(); d[1] *= .2; d /= max(np.linalg.norm(d), 1e-6); p = p+d*(1-l)*(6.6+o)
        q = (p-A([0, -40, -1.5]))/(A([10, 12, 8.6])+o*.8); l = np.linalg.norm(q)
        if l < 1: d = q.copy(); d[1] = 0; d /= max(np.linalg.norm(d), 1e-6); p = p+d*(1-l)*(8.6+o)
        return p
    def lock(pts, w, th, k, tw=0.):
        P = A(pts); n = len(P); t = np.linspace(0, 1, n); W = w*np.clip(np.sin(np.clip(t*.90+.09, 0, 1)*PI), 0, 1)**.55*(.04+.96*ss(-.001, .10, t)); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); C0 = P-A([0, -4, -1.2]); C0[:, 1] *= .25; N = C0-T*(C0*T).sum(1, keepdims=True); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-6); B = np.cross(T, N); a = np.linspace(0, 2*PI, 11)[:, None, None]; rr = W[None, :, None]; ca, sa = np.cos(a), np.sin(a); G = P[None]+B[None]*ca*rr+N[None]*(np.sign(sa)*np.abs(sa)**.8)*rr*th+N[None]*(-.35*ca**2)*rr*.5
        tone = np.clip(.25+.60*t[None, :]+k+.10*ca[..., 0], 0, 1); col = lerp(base, light, tone); X = np.concatenate([np.broadcast_to(T[None], G.shape), np.full(G.shape[:2]+(1,), r.random())], -1); m.grid(G, col, np.stack(np.broadcast_arrays(a[..., 0]/(2*PI), t[None]*3.4), -1), 1., closed=True, X=X); q = m.N[-1].reshape(G.shape)
        if (q*(G-P[None])).sum() < 0: m.N[-1] *= -1; m.F[-1] = m.F[-1][:, ::-1]
        Vt.append(np.broadcast_to(t[None], G.shape[:2]).reshape(-1))
    # 地肌をおおう帽子状の面（すじ入り）
    a = np.linspace(0, 2*PI, 97)[:, None]; v = np.linspace(0, 1, 26)[None]; lift = 1.35*np.exp(-(v/.34)**2); front = np.exp(-((np.abs(((a-PI/2+PI) % (2*PI))-PI))/1.02)**4); ymin = -6.8+front*11.9; el = np.linspace(0, 1, 26)[None]; y0 = 2.6; ph = PI/2-v*(PI/2-np.arcsin(np.clip((ymin-y0)/9.7, -1, 1))); rad = 1.0+.012*np.sin(a*36+v*4); X = np.cos(ph)*np.cos(a)*(8.35+.75)*rad; Z = np.cos(ph)*np.sin(a)*(9.3+.75)*rad-1.0; Y = y0+np.sin(ph)*(9.0+.75+lift)*rad; G = np.stack([X, Y, Z], -1); T = np.gradient(G, axis=1); T /= np.maximum(np.linalg.norm(T, axis=-1, keepdims=True), 1e-6); m.grid(G, lerp(base*.8, light, .25+.2*np.sin(a*36)*np.ones_like(v)), np.stack(np.broadcast_arrays(a*3, v), -1), 1., closed=True, out=('out', (0, 2, -1)), X=np.concatenate([T, np.full(G.shape[:2]+(1,), .5)], -1)); Vt.append(np.zeros(G.shape[0]*G.shape[1]))
    # 後ろへ流れる長い髪
    for lay, (cnt, off, w, L0) in enumerate(((26, .9, 1.75, 1.0), (24, 2.0, 1.75, .97), (17, 3.0, 1.55, .90))):
        for i in range(cnt):
            u = (i+.5+r.uniform(-.25, .25))/cnt; az = -PI/2+(u*2-1)*(PI*.72 if lay < 2 else PI*.60); part = 1 if np.cos(az) >= 0 else -1; root = A([.5*part+np.cos(az)*3.4, 10.8, -1.0+np.sin(az)*3.2+1.6]); pts = []; ph = r.uniform(0, 6.28); ln = L0*r.uniform(.88, 1.05)*(60-7*abs(np.cos(az))); n = 27; dirx, dirz = np.cos(az), np.sin(az)
            for k in range(n):
                t = k/(n-1); s = 17*k/10 if k <= 10 else 17+(ln-17)*(k-10)/(n-11)
                if s < 17: g = s/17; e = PI/2*(1-g*1.05); p = A([0, 2.6, -1.0])+A([np.cos(e)*dirx*(8.35+off), np.sin(e)*(9.0+off), np.cos(e)*dirz*(9.3+off)]); p = p*(1-max(0, .35-g)*.6)+root*max(0, .35-g)*.6 if g < .35 else p
                else:
                    q = (s-17)/(ln-17); y = 2.0-(s-17); x = dirx*(8.6+off)*(1-.42*ss(0, .55, q))+.9*np.sin(q*8.2+ph)*ss(.05, .5, q); z = -1.0+dirz*(9.3+off)-1.6*q; z = min(z, -4.5-3.2*q) if q > .12 or dirz < -.3 else z*(1-q/.12*.0)-4*q; x += np.sin(q*9.0+ph*1.3)*1.15*ss(.08, .6, q); z += np.cos(q*8.5+ph)*.95*ss(.08, .6, q); p = A([x, y, z])
                pts.append(CR(p, off*.75))
            lock(_smooth(pts), w*r.uniform(.85, 1.15), .52, r.uniform(-.12, .16)+.05*lay)
    # 前髪：左よりの分け目から、額にそって流す
    def onhead(x, y, o):   # 額の面の上の点
        k = 1-(x/(8.35+o))**2-((y-2.6)/(9.0+o))**2; return A([x, y, -1.0+(9.3+o)*np.sqrt(max(k, .02))])
    px = 1.6
    for i, (x1, y1, w, o) in enumerate([(-1.2, 4.6, 1.15, 1.0), (-3.3, 3.9, 1.35, 1.15), (-5.4, 2.4, 1.35, 1.1), (-7.1, -.2, 1.25, 1.0), (-7.9, -3.4, 1.1, .9), (3.0, 4.7, 1.1, 1.0), (4.8, 3.6, 1.3, 1.15), (6.4, 1.6, 1.3, 1.05), (7.6, -1.2, 1.15, .95), (8.1, -4.2, 1.0, .9), (.6, 5.3, .8, .9)]):
        s = np.linspace(0, 1, 11); x0 = px+(x1-px)*.10; X = px+(x1-px)*(s**.78); Y = 11.0+(y1-11.0)*s**1.35; pts = [onhead(np.clip(x, -8.6, 8.6), min(y, 11.2), o+.35*np.sin(t*PI)) for x, y, t in zip(X, Y, s)]
        if abs(x1) > 7: pts += [pts[-1]+A([np.sign(x1)*.15, -1.6*(k+1), -.5*(k+1)*.4]) for k in range(3)]
        lock(_smooth(pts), w, .48, .10+.12*(i % 3))
    # 耳の前の長いおくれ毛
    for s in (-1, 1):
        for j, (dx, ln) in enumerate(((0, 25), (.9, 20))): 
            pts = [A([s*(7.9+.5*np.sin(t*3)+dx*.8+.9*np.sin(t*9+j)*t+1.2*t), 1.0-ln*t, 3.8-1.2*t-dx+.8*np.cos(t*9+j)*t]) for t in np.linspace(0, 1, 13)]; lock(pts, .95-.2*j, .55, .20)
    d = m.done(); d['t'] = np.concatenate(Vt); return d
def _smooth(P, n=2):
    P = A(P, float)
    for _ in range(n): Q = P.copy(); Q[1:-1] = (P[:-2]+2*P[1:-1]+P[2:])/4; P = Q
    return P
# ---------- ドレス ----------
PEARLW, CORAL, ROSE, MINT, GOLD = ok(.935, .022, 60), ok(.80, .105, 25), ok(.68, .150, 15), ok(.90, .045, 185), ok(.80, .115, 82)
def torso_r(y, a):   # 胴の断面（体より少し外）
    rx = np.interp(-y, [18, 21, 25, 30, 34, 38], [7.6, 8.15, 8.05, 6.9, 6.25, 6.9]); rz = np.interp(-y, [18, 21, 25, 30, 34, 38], [5.0, 5.75, 5.75, 5.0, 4.85, 5.4]); return rx, rz
def dress():
    m = Mesh(); W = []; n = 193; a = np.linspace(0, 2*PI, n)[:, None]; sa, ca = np.sin(a), np.cos(a); mark = lambda k: W.append((k, m.n))
    # 胴：うろこ模様の身ごろ
    v = np.linspace(0, 1, 20)[None]; top = -19.4+1.5*np.exp(-((np.abs(((a+PI) % (2*PI))-PI)-.52)/.34)**2)-.6*np.exp(-(((a+PI) % (2*PI)-PI)/.22)**2)-1.3*ss(1.2, 2.6, np.abs(((a+PI) % (2*PI))-PI)); Y = top+(-34.6-top)*v; rx, rz = torso_r(Y, a); P = np.stack([sa*(rx+.42), Y, ca*(rz+.42)-1.3], -1); sc = _scales(a/(2*PI)*30, (Y+20)/1.35); P = P+np.stack([sa, 0*sa, ca], -1)*sc[..., None]*.16; m.grid(P, lerp(PEARLW, lerp(CORAL, PEARLW, A(.35)), np.clip(sc*.75+.35*v, 0, 1)), np.stack(np.broadcast_arrays(a, Y*.1), -1), 1., closed=True, out=('out', (0, -27, -1.3))); mark('body')
    m.tube(np.stack([sa[:, 0]*(np.interp(-top[:, 0], [18, 21], [7.6, 8.15])+.55), top[:, 0], ca[:, 0]*(np.interp(-top[:, 0], [18, 21], [5.0, 5.75])+.55)-1.3], -1), .26, GOLD, 6, cap=False, a=.2); mark('body')
    # スカート：下の段（長い）
    def skirt(y1v, rr, folds, amp, cols, hem, nv=26, off=0, sharp=1., phase=0, scal=0, a0=1.):
        v = np.linspace(0, 1, nv)[None]; sv = v*y1v; an = a+.05*np.sin(a*3+phase); f = np.cos(an*folds+phase); f2 = np.cos(an*folds*2.0+1.7+phase*2)*.28; fo = (np.sign(f)*np.abs(f)**sharp+f2)*amp*ss(.02, .9, sv)*(.35+.65*sv); e = 1+scal*(np.abs(np.sin(a*folds/2+phase/2))**.9-.35)*ss(.30, 1, v); sv = sv*e; R = (skirt_r(sv)*rr+off)+fo; Y = WY+(HY-WY)*sv; Rz = R*.93; P = np.stack([sa*R, Y, ca*Rz-1.2], -1); c = lerp(A(cols[0]), A(cols[1]), ss(.25, 1.0, v)*np.ones_like(a)); c = lerp(c, np.broadcast_to(A(hem), c.shape), ss(.93, .965, v)*np.ones_like(a)); c = c*(1-.16*np.clip(-fo/np.maximum(amp, .1), 0, 1))[..., None]; m.grid(P, c, np.stack(np.broadcast_arrays(a/(2*PI), sv), -1), a0, closed=True, out=('out', (0, -65, -1.2))); mark('skirt'); return P
    skirt(1.0, 1.0, 14, 1.9, (PEARLW, ok(.84, .085, 30)), ok(.95, .02, 80), 34); P0 = skirt(.985, .955, 14, 1.8, (ok(.86, .06, 25), ok(.78, .10, 20)), ok(.90, .04, 60), 12)
    P1 = skirt(.60, 1.045, 8, .7, (ok(.93, .028, 40), ok(.90, .045, 185)), GOLD, 30, 2.3, phase=.4, scal=.26, a0=.6); P2 = skirt(.27, 1.10, 10, .5, (ok(.92, .035, 40), ok(.88, .07, 30)), GOLD, 18, 2.6, phase=1.2, scal=.22, a0=.6)
    # 帯と背中の大きなリボン
    Y = np.linspace(-32.2, -35.6, 7)[None]; rx, rz = torso_r(Y, a); b = .95+.22*np.sin((Y+32.2)/3.4*PI*3)*0+.35*np.sin((Y+32.2)/-3.4*PI); m.grid(np.stack([sa*(rx+b), Y+0*a, ca*(rz+b)-1.3], -1), ROSE, closed=True, out=('out', (0, -34, -1.3))); mark('body')
    for s in (-1, 1):
        u = np.linspace(0, 1, 15)[:, None]; w = np.linspace(0, 2*PI, 17)[None]; lx = 8.6*np.sin(u*PI*.5)**.9; hgt = 4.4*np.sin(np.clip(u*1.05, 0, 1)*PI*.86)**.75*(1-.12*np.cos(w*4)*u); th = 1.9*np.sin(np.clip(u*1.02, 0, 1)*PI*.9)**.7; X = s*(.8+lx); YY = -33.7+np.sin(w)*hgt*.62+1.0*u+.25*np.cos(w*3)*u; ZZ = -7.6-np.cos(w)*th*.7-1.2*np.sin(u*PI); m.grid(np.stack(np.broadcast_arrays(X, YY, ZZ), -1), lerp(ROSE, ok(.80, .12, 20), (.5+.5*np.cos(w*2))*u), closed=False, out=('out', (s*5, -33.5, -8))); mark('hips')
        t = np.linspace(0, 1, 18)[:, None]; q = np.linspace(-1, 1, 9)[None]; wd = (1.3+2.6*t); X = s*(1.2+5.2*t)+q*wd*.95; YY = -35-27*t+1.2*np.abs(q)*(t > .97); R = skirt_r(np.clip((YY-WY)/(HY-WY), 0, 1))*1.10+4.6*ss(0, .22, t)+1.6*ss(.5, 1, t); ZZ = -1.4-.93*np.sqrt(np.maximum(R*R-X*X, 1))-.5+.6*np.sin(q*4+t*5)*t; ZZ = np.minimum(ZZ, -8.2-3*t)
        for z0, o in ((0, (0, 0, -1)), (.12, (0, 0, 1))): m.grid(np.stack([X, YY, ZZ+z0], -1), lerp(ROSE, ok(.82, .11, 25), t*np.ones_like(q)), out=o); mark('bow%d' % (0 if s < 0 else 1))
    m.sphere((0, -33.6, -7.9), 1.75, ok(.72, .14, 15), 14, sq=(1, 1.05, .8)); mark('hips')
    # ふくらんだ袖
    for s, k in ((1, 'L'), (-1, 'R')):
        c = SH*A([s, 1, 1])+A([s*1.9, -2.2, 0]); ax = (EL-SH)*A([s, 1, 1]); ax /= np.linalg.norm(ax); u1 = np.cross(ax, [0, 0, 1.]); u1 /= np.linalg.norm(u1); u2 = np.cross(ax, u1); t = np.linspace(0, 2*PI, 65)[:, None, None]; v = np.linspace(-.98, .98, 15)[None, :, None]; rr = np.sqrt(1-v*v*.90); pl = 1+.045*np.cos(t*13)*(1-np.abs(v)**3); G = c+ax*v*3.5+(u1*np.cos(t)+u2*np.sin(t))*rr*4.15*pl; m.grid(G, lerp(ok(.95, .02, 70), ok(.86, .07, 28), (np.abs(v[..., 0])**2*.8)*np.ones((65, 1))), closed=True, out=('out', c)); mark('sleeve'+k)
        e = c+ax*3.45; m.tube([e+(u1*np.cos(q)+u2*np.sin(q))*2.25 for q in np.linspace(0, 2*PI, 25)], .30, GOLD, 6, cap=False, a=.2); mark('sleeve'+k)
    # 重み
    d = m.done(); b = np.zeros((m.n, 4), int); w = np.zeros((m.n, 4)); i0 = 0
    for k, i1 in W:
        V = d['V'][i0:i1]
        if k == 'skirt': b[i0:i1], w[i0:i1] = skirt_weights(V)
        elif k == 'body': V2 = V.copy(); V2[:, 0] = np.clip(V2[:, 0], -4.9, 4.9); b[i0:i1], w[i0:i1] = body_weights(V2)
        elif k == 'hips': b[i0:i1], w[i0:i1] = blend(V, [('hips', np.full(len(V), .45)), ('spine', np.full(len(V), .55))])
        elif k.startswith('sleeve'): s = k[-1]; b[i0:i1], w[i0:i1] = blend(V, [('arm'+s, np.full(len(V), .62)), ('chest', np.full(len(V), .38))])
        elif k.startswith('bow'): t = np.clip((-36-V[:, 1])/11., 0, 3); b[i0:i1], w[i0:i1] = blend(V, [('hips', np.clip(1-t, 0, 1)*.9+.01), (f'bw{k[-1]}_0', np.clip(1-np.abs(t-.6), 0, 1)), (f'bw{k[-1]}_1', np.clip(1-np.abs(t-1.6), 0, 1)), (f'bw{k[-1]}_2', np.clip(t-1.7, 0, 1))])
        i0 = i1
    return d, (b, w)
def _scales(u, v):   # うろこ（青海波）の段差 0..1
    row = np.floor(v); out = np.zeros(np.broadcast_shapes(np.shape(u), np.shape(v)))
    for k in (1, 0, -1): r0 = row+k; ox = (r0 % 2)*.5; x = ((u+ox) % 1)-.5; y = v-r0; q = np.hypot(x*1.55, (y-.0)*.75); h = np.clip(1-q/.92, 0, 1); out = np.maximum(out, np.where(q < .92, .35+.65*(1-h), 0)*(y > -.2))
    return out
# ---------- 飾り ----------
def jewels():
    m = Mesh(); W = []
    # かんむり：貝と真珠
    a = np.linspace(-1.25, 1.25, 41); R = lambda y: (9.6, 10.45); c = A([0, 0, -1.0]); band = lambda a, y, o=0: A([np.sin(a)*(9.15+o), y-1.3*(1-np.cos(a))*1.2, np.cos(a)*(8.5+o)-1.0]); tilt = rotX(-.32); piv = A([0, 3, -1.]); tf = lambda p: (A(p)-piv)@tilt.T+piv
    m.tube([tf(band(q, 8.2)) for q in a], .22, GOLD, 7); m.tube([tf(band(q, 7.55)) for q in a], .14, GOLD, 6)
    for i, q in enumerate(np.linspace(-1.05, 1.05, 9)):
        h = 2.5*np.exp(-(q/.62)**2)+.75; p = band(q, 8.3); t = band(q, 8.3+h, .15); m.tube([tf(p+(band(q+.09, 8.3)-p)), tf(p*.5+t*.5+(band(q+.05, 8.3)-p)*.9), tf(t)], .12, GOLD, 5); m.tube([tf(p-(band(q+.09, 8.3)-p)), tf(p*.5+t*.5-(band(q+.05, 8.3)-p)*.9), tf(t)], .12, GOLD, 5); m.sphere(tf(t+A([0, .25, 0])), .42 if i != 4 else .75, ok(.94, .02, 60), 12, a=0.)
    for q in np.linspace(-1.2, 1.2, 15): m.sphere(tf(band(q, 7.88, .12)), .26, ok(.94, .02, 60), 8, a=0.)
    sh = scallop_dish(1.15, 9, .25, (.86, .06, 30), (.93, .03, 60), n=3); d = sh.done(); q = d['V']@rotX(-PI/2+.15).T; q = q*A([1, 1, 1])+A([0, 9.35, 9.55]); m.V.append(A([tf(z) for z in q])); m.N.append(d['N']@rotX(-PI/2+.15).T@tilt.T); m.U.append(d['U']); c4 = d['C'].copy(); c4[:, 3] = .5; m.C.append(c4); m.X.append(d['X']*0); m.F.append(d['F']+m.n); m.n += len(d['V']); W.append(('head', m.n))
    # 首かざりのくさり、腕輪、胸の貝、耳の真珠
    t = np.linspace(0, 2*PI, 49)[:-1]
    for q in np.linspace(0, 2*PI, 30, endpoint=False): m.sphere(neckpt(q), .40, ok(.94, .02, 60), 8, a=0.)
    W.append(('chest', m.n))
    for s, k in ((1, 'L'), (-1, 'R')):
        ax = (WR-EL)/np.linalg.norm(WR-EL); u1 = np.cross(ax, [0, 0, 1.]); u1 /= np.linalg.norm(u1); u2 = np.cross(ax, u1)
        for q in np.linspace(0, 2*PI, 14, endpoint=False): m.sphere((WR+ax*(-.4)+(u1*np.cos(q)+u2*np.sin(q))*1.58)*A([s, 1, 1]), .34, ok(.94, .02, 60), 8, a=0.)
        W.append(('hand'+k, m.n))
        m.sphere((s*8.7, -4.3, -.4), .52, ok(.94, .02, 60), 10, a=0.); W.append(('head', m.n))
    sh = scallop_dish(1.45, 9, .25, (.84, .08, 25), (.93, .03, 60), n=3); d = sh.done(); V = d['V']@rotX(-PI/2).T+A([0, -33.6, 4.95]); m.V.append(V); m.N.append(d['N']@rotX(-PI/2).T); m.U.append(d['U']); c4 = d['C'].copy(); c4[:, 3] = .5; m.C.append(c4); m.X.append(d['X']*0); m.F.append(d['F']+m.n); m.n += len(V); m.sphere((0, -34.2, 5.6), .55, ok(.94, .02, 60), 12, a=0.); W.append(('spine', m.n))
    d = m.done(); b = np.zeros((m.n, 4), int); w = np.zeros((m.n, 4)); w[:, 0] = 1; i0 = 0
    for k, i1 in W: b[i0:i1, 0] = BI[k]; i0 = i1
    return d, (b, w)
def neckpt(q): return A([np.sin(q)*(4.6+1.0*(np.cos(q) > 0)*np.cos(q)*0), -15.1-2.5*np.clip(np.cos(q), 0, 1)-.2, np.cos(q)*(3.9+.55*np.clip(np.cos(q), 0, 1))-1.9])
HS, HP = 1.16, A([0, -8.5, -1.2])
def upsize(out):
    """頭の骨に付いた分だけ 1.16 倍。髪の先へいくほど等倍へ戻す"""
    for k, d in out.items():
        b, w = d['skin']; V = d['V']
        f = ss(-18, -9, V[:, 1]) if k in ('head', 'hair') else (w*(b == BI['head'])).sum(1)
        if k == 'hair': f = np.maximum(f, .35*ss(-60, -18, V[:, 1]))
        if k not in ('head', 'hair', 'eyes', 'lash', 'mouth', 'jewel'): continue
        g = 1+(HS-1)*f[:, None]; d['V'] = HP+(V-HP)*g
        if 'M' in d: d['M'] = d['M']*g[None]
    for i, b in enumerate(BONES):
        if b[0].startswith('hr'): g = 1+(HS-1)*max(ss(-18, -9, b[2][1]), .35*ss(-60, -18, b[2][1])); BONES[i] = (b[0], b[1], [float(HP[c]+(b[2][c]-HP[c])*g) for c in range(3)])
def build(fine=False):
    import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); out = {}; h = .085 if fine else .13
    V, N, T = mesh_sdf(head, (-10, -16, -11.5), (10, 12.6, 10.6), h, 15000, 'head'); C = head_color(V, N); y = V[:, 1]; ne = 1-ss(-13.5, -9.0, y+.35*np.abs(V[:, 2]-1)*.0); out['head'] = dict(V=V, N=N, T=T, C=np.c_[C, np.ones(len(V))], M=head_morphs(V), skin=blend(V, [('head', 1-ne), ('neck', ne)]))
    V, N, T = mesh_sdf(body, (-24, -97, -9), (24, -11, 7), .5 if not fine else .36, 7000, 'body'); k = (V[T].mean(1)[:, 1] < -37) & (V[T].mean(1)[:, 1] > -66) & (np.abs(V[T].mean(1)[:, 0]) < 10); T = T[~k]; C = np.tile(SKIN, (len(V), 1)); el = np.exp(-(L(np.stack([np.abs(V[:, 0]), V[:, 1], V[:, 2]], -1)-EL)/2.2)**2); C = lerp(C, np.tile(BLUSH, (len(V), 1)), .22*el); out['body'] = dict(V=V, N=N, T=T, C=np.c_[C, np.ones(len(V))], skin=body_weights(V))
    R = hand_frame(); c = WR-R[1]*4.0; V, N, T = mesh_sdf(hand, tuple(c-6.4), tuple(c+6.4), .11 if not fine else .085, 2600, 'hand'); q = (V-WR)@R.T; k = q[T].mean(1)[:, 1] < 1.35; T = T[k]; C = np.tile(SKIN, (len(V), 1)); tip = ss(-5.6, -7.6, q[:, 1]); C = lerp(C, np.tile(BLUSH, (len(V), 1)), .28*tip)
    for s, n in ((1, 'L'), (-1, 'R')): m = A([s, 1, 1]); out['hand'+n] = dict(V=V*m, N=N*m, T=T if s > 0 else T[:, ::-1], C=np.c_[C, np.ones(len(V))], skin=blend(V, [('hand'+n, ss(1.4, .2, q[:, 1])), ('fore'+n, ss(.2, 1.4, q[:, 1]))]))
    V, N, T = mesh_sdf(shoe, (-8, -101, -6), (8, -93, 9), .16, 2400, 'shoe'); C = lerp(ok(.86, .06, 45), GOLD, ss(-98.8, -99.8, V[:, 1])); b = np.where(V[:, 0] > 0, BI['footL'], BI['footR']); out['shoe'] = dict(V=V, N=N, T=T, C=np.c_[C, np.full(len(V), .3)], skin=(np.stack([b, b*0, b*0, b*0], -1), np.tile([1., 0, 0, 0], (len(V), 1))))
    tri = lambda F: np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
    d = eyes(); out['eyes'] = dict(V=d['V'], N=d['N'], T=tri(d['F']), C=d['C'], U=d['U'], X=d['X'], skin=rigid(len(d['V']), 'head')); d = brows_lashes(); M = np.zeros((3, len(d['V']), 3)); V = d['V']; la = V[:, 1] < 2.2; q = np.stack([np.sign(V[:, 0])*EYE[0]*np.ones(len(V)), np.full(len(V), EYE[1]), np.full(len(V), EYE[2])], -1); r = V-q; an = -np.where(la, .92*ss(2.3, 1.2, np.abs(np.abs(V[:, 0])-EYE[0])*.8), 0); ca, sa = np.cos(-an), np.sin(-an); Q = r.copy(); Q[:, 1] = r[:, 1]*ca-r[:, 2]*sa; Q[:, 2] = r[:, 1]*sa+r[:, 2]*ca; M[0] = Q-r; M[2, ~la, 1] += .22; out['lash'] = dict(V=V, N=d['N'], T=tri(d['F']), C=d['C'], M=M, skin=rigid(len(V), 'head'))
    d = mouth(); out['mouth'] = dict(V=d['V'], N=d['N'], T=tri(d['F']), C=d['C'], skin=rigid(len(d['V']), 'head')); d = hair(); out['hair'] = dict(V=d['V'], N=d['N'], T=tri(d['F']), C=d['C'], U=d['U'], X=d['X'], skin=hair_weights(d['V'], d['t'])); d, s = dress(); out['dress'] = dict(V=d['V'], N=d['N'], T=tri(d['F']), C=d['C'], U=d['U'], skin=s); d, s = jewels(); out['jewel'] = dict(V=d['V'], N=d['N'], T=tri(d['F']), C=d['C'], skin=s)
    upsize(out)
    print({k: len(v['T']) for k, v in out.items()}, 'total', sum(len(v['T']) for v in out.values())); return out
