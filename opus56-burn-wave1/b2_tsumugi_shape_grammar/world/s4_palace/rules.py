"""S4 形の文法：塔→段→間→窓、棟→面→間、露台・橋・階段。終端は parts/bits の部品。"""
from parts import *
G = Grammar(B, seed=41, maxdepth=40); rg = G.rg; O = PALACE['o']
ORG = Scope(O, s=(156, 80, 156))                                     # 宮殿の座標系（原点＝主塔の心、地面が y=0、+z が正面）
ROSE_R, MAUVE_R, TEAL_R, PEACH_R, SKY_R = (.690, .072, 6), (.670, .062, 318), (.690, .056, 196), (.755, .062, 32), (.700, .054, 252)      # 屋根
W0, WP, WL, WA, WC, WR = WARM, (.892, .036, 36), (.880, .027, 325), (.888, .024, 210), (.900, .040, 80), (.888, .037, 16)                 # 壁：象牙・桃・薄紫・水色・飴・薔薇（寄せはわずかに）
wt = lambda s: tint(s.a.get('col', W0), WARM)
def P(n, s, k=1.0, t=None): B.put(n, s.M(k=k), t)
def PV(n, S, k=1.0, t=None):
    """同じ部品をまとめて置く"""
    if len(S): B.put(n, np.stack([s.M(k=k) for s in S]), t)
def lit(s, p=.26):
    r = rg.random(); return 's4_lit' if r < p * .8 else 's4_litc' if r < p else 'nacre'
def tiptop(name):
    """彫った頂飾りの実際の頂の高さ（旗竿は必ずここへ挿す）"""
    from kit import load
    D = load(name); return max(float(D[k][:, 1].max()) for k in ('P', 'CP') if k in D)
def disc(R): return memo(f'disc_{f1(R)}', lambda: Geo().add(lathe([(R, 0), (R, .02), (.01, .05)], seg(R, .3)), 'tile', (.88, .03, 60)))
def lid(R, r): return memo(f'lid_{f1(R)}_{f1(r)}', lambda: Geo().add(lathe([(R + .015, -.04), (R + .015, 0), (R - .02, .02), (r, .035)], seg(R, .2)), 'pearl', WARM))      # 輪の蓋：台座の天端と胴の間を塞ぐ
# ---------------------------------------------------------------- 塔の段
@G.rule('静かな段')
def _(g, s):
    """目地だけの胴に、螺旋階段に沿って登る小窓"""
    R, R1, H = s.a['R'], s.a.get('R1', s.a['R']), s.s[1]; P(drum(R, R1, H), s, t=wt(s)); m = int(H / 2.6); a0 = s.a.get('a0', rg.uniform(-40, 10)); w = min(1.1, R * .30); h = w * 2.7
    for i in range(m):
        y = 1.0 + i * 2.6
        if y + h * 1.25 > H: break
        for k in range(max(1, int(R / 2.5))):
            r = R + (R1 - R) * (y + h / 2) / H; qs = s.sub(y=y).polar(1, r=r, a0=a0 + i * 34 + k * 360 / max(1, int(R / 2.5)))[0]; P(awin(round(w, 1), round(h, 1)), qs, t=wt(s)); P(pane(round(w, 1), round(h, 1), mat=lit(s, .35)), qs.sub(z=.05))
@G.rule('窓の段')
def _(g, s):
    """N 間に割って、縦長の窓と付け柱を回す"""
    R, H, N = s.a['R'], s.s[1], s.a['N']; W = 2 * np.pi * R / N; w = round(min(W * .52, 2.8), 2); y0 = round(min(1.5, H * .17), 2); h = round(min(H - y0 - .9 - w * .35, w * 3.6), 2); kd = s.a.get('kind', 'ogee'); n = bay(W, H, w, h, y0, R=R, kind=kd, fw=round(min(.30, w * .16), 2)); Q = s.polar(N, r=R); PV(n, Q, t=wt(s))
    for q in Q: P(pane(w, h, kd, mat=lit(s), R=R), q.sub(y=y0, z=-.42))
    PV(lesene(H, round(min(.62, W * .15), 2)), s.polar(N, r=R + .04, a0=180 / N), t=wt(s))
@G.rule('廊の段')
def _(g, s):
    """柱とアーチの透かしの回廊。奥に小さい胴"""
    R, H, N = s.a['R'], s.s[1], s.a['N']; W = 2 * np.pi * R / N; w = round(W * .74, 2); h = round(H - .7, 2); ri = R * s.a.get('core', .66); P(drum(ri, ri, H, 0), s, t=tint((.80, .055, 30), WARM)); P(disc(R), s); P(disc(R), s.sub(y=H - .06)); n = bay(W, H, w, h, 0, R=R, kind=s.a.get('kind', 'ogee'), spring=.62, thick=.42, trac=False, sill=False, hood=W > 1.6, fw=round(min(.22, W * .10), 2)); PV(n, s.polar(N, r=R), t=wt(s)); PV(column(round(h * .62, 2), round(min(.20, W * .10), 2), 'twist'), s.polar(N, r=R + .10, a0=180 / N))
    for q in s.sub(y=.5).polar(max(4, N // 2), r=ri): P(awin(round(min(1.2, ri * .4), 1), round(H * .55, 1), sill=False), q); P(pane(round(min(1.2, ri * .4), 1), round(H * .55, 1), mat=lit(s, .7)), q.sub(z=.05))
@G.rule('見切り')
def _(g, s): P(ring(s.a['mk'], s.a['R'], gold=s.a.get('gold', s.a['mk'] in ('cornice', 'gallery'))), s, t=wt(s))
@G.rule('帯')
def _(g, s):
    """帯状の浮き彫り：帆立貝と真珠を交互に"""
    R = s.a['R']; n = max(8, int(2 * np.pi * R / s.a.get('p', .62))); PV(relief(0), s.polar(n, r=R), k=s.a.get('k', 1.), t=wt(s))
def relief(i):
    """浮き彫りの単位：0=帆立と真珠 1=波の渦 2=海星の丸紋"""
    def mk():
        g = Geo()
        if i == 0: F = petal(.40, 7, 29, 7, dome=.3, th=.1, rib=.08); g.add((F[0] + [0, .02, .0], F[1]), 'nacre', shellcol(F, (.82, .08, 15), (.94, .03, 75))).add(ball(.075), 'pearl_s', V, M=TRS([.31, .10, .05]))
        elif i == 1: t = np.linspace(0, 1, 40); a = t * 9.0; r = .30 * (1 - t) ** .8 + .03; g.add(tube(np.stack([.0 + np.cos(a) * r, .34 + np.sin(a) * r, .05 + 0 * a], 1), np.interp(t, [0, 1], [.07, .035]), 7), 'pearl', V).add(tube(spline(np.array([[.30, .34, .05], [.36, .10, .05], [.62, .03, .05], [.80, .10, .05]]), 14), np.linspace(.07, .05, 14), 7), 'pearl', V)
        else: g.add(lathe(pj((.62, 0), (.62, .06), q((.60, .07), (.48, .08), 'tor', 5), (.46, .03), (0, .03)), 32), 'pearl', V, M=np.c_[rot([1, 0, 0], 90), [0, .62, 0]]); p, I, _ = star(.40, 5, .25, 80, 9); g.add(ow((p @ rot([1, 0, 0], 90).T, I)), 'nacre', (.88, .06, 25), M=TRS([0, .62, .03]))
        return g
    return memo(f'relief{i}', mk)
@G.rule('露台')
def _(g, s):
    """持送りに載る環状の露台。縁は立てた貝か欄干"""
    R = s.a['R']; P(ring('gallery', R, gold=True), s, t=wt(s)); n = max(8, int(2 * np.pi * R / 1.25)); PV(corbel(1.1, .34), s.sub(y=.20).polar(n, r=R), t=wt(s)); r = R + 1.18; e = s.sub(y=1.68)
    if s.a.get('crest', 'shell') == 'shell': m = int(2 * np.pi * r / 1.05); k = 2 * np.pi * r / m; Q = e.polar(m, r=r); bk = rg.random(m) < .035; PV(merlon(), [q for q, b in zip(Q, bk) if not b], k=k * .95); PV(merlon_brk(), [q for q, b in zip(Q, bk) if b], k=k * .95); [P(drip(int(rg.integers(0, 3))), q.sub(y=-.42, z=-.36), k=rg.uniform(.7, 1.3)) for q in Q if rg.random() < .07]
    else: m = max(8, int(round(2 * np.pi * r / 1.6))); k = 2 * r * np.tan(np.pi / m) / 1.6; B.put(rail_module(s.a['crest']), np.stack([q.sub().M(size=None, k=(k, 1, 1)) for q in e.polar(m, r=r)]))
def corbel(h, w): return memo(f'corbel_{f1(h)}_{f1(w)}', lambda: Geo().add(scroll(h, w), 'pearl', V).add(ball(w * .42), 'pearl_s', V, M=TRS([0, h * .60, h * .92])))
@G.rule('頂')
def _(g, s):
    """屋根：軒の輪 → 瓦 → 頂華"""
    R, kd, col = s.a['R'], s.a['roof'], s.a['rcol']; k = R / 3.0
    if kd == 'conch':
        n, b = conch(R * 1.12, s.a.get('RH', R * 4.6), s.a.get('turns', 8), key=s.a.get('ck', '')); P(ring('eave', R, gold=True), s, t=wt(s)); e = s.sub(y=.7, yaw=s.a.get('spin', 0)); P(n, e, t=tint(col, (.86, .04, 40), .55)); B.put(PEARL, mul(e.M()[None], b)); top, rt = .7 + s.a.get('RH', R * 4.6) - .25, .16
    else: P(ring('eave', R, gold=True), s, t=wt(s)); r, y = roof(s.sub(y=.72).M(), kd, R, col, ribs=s.a.get('ribs', 0), w=s.a.get('tw', .44), e=s.a.get('te', .36), seed=int(R * 100) % 97, k=s.a.get('rk', 1.0), cut=True); top, rt = y + .72, r
    f = s.sub(y=top + .1); kk = max(rt / .36, .45) * 1.05; fi = finial(int(s.a.get('fin', rg.integers(0, 5)))); P(fi, f, k=kk)
    if s.a.get('flag'): P(flag(int(rg.integers(0, 3))), f.sub(y=tiptop(fi) * kk - .30, yaw=0).sub(yaw=rg.uniform(-8, 12)), k=.9)
@G.rule('小塔')
def _(g, s):
    """壁から張り出す小塔：貝の持送り → 胴 → 軒 → 尖り屋根"""
    r, h = s.a['r'], s.a['h']; p = pj((.05, -1.9), q((.10, -1.85), (.10, -1.65), 'tor', 5), q((.12, -1.6), (1.0, -.25), 'cyma', 12), (1.10, -.22), (1.10, -.05), (1.0, 0)) * [r, r]; P(memo(f'cone_{f1(r)}', lambda: Geo().add(lathe(p, 48), 'pearl', V)), s, t=wt(s)); P(drum(r, r, h, 0), s, t=wt(s)); w = round(r * .62, 1); hh = round(h * .55, 1)
    for qs in s.sub(y=h * .2).polar(4, r=r, a0=s.a.get('a0', 0)): P(awin(w, hh, sill=False, fw=.12), qs, t=wt(s)); P(pane(w, hh, mat=lit(s, .5)), qs.sub(z=.04))
    g('頂', s.sub(y=h), R=r, roof=s.a.get('roof', 'spire'), RH=r * 5, ck='t', turns=6, tw=.30, te=.26, fin=s.a.get('fin', 2))
def barn(i): import props; return props.barnacle(i)
RK = dict(onion=2.55, bulb=3.0, spire=5.2, hat=3.6, bell=2.7, conch=4.6)
@G.rule('塔')
def _(g, s):
    """塔＝基壇 + 静かな胴 + 窓の段 + 露台 + 頭（窓か廊） + 屋根。総高 H と半径 R から割り付ける"""
    R, H, kd = s.a['R'], s.a['H'], s.a['roof']; hd = s.a.get('head', 1.0); Rt = round(R * .86 * hd, 2); body = H - RK[kd] * Rt - 1.0 - 2.4 * Rt / 3; P(ring('base', R), s, t=wt(s)); N = max(8, int(2 * np.pi * R / 2.3) // 2 * 2); top = min(6.5, max(3.6, body * .17)); mid = min(8.5, max(3.8, body * .20)); low = body - top - mid - 1.6 - 1.7 - 1.6; R1, R2 = round(R * .95, 2), round(R * .90, 2); ri = R + (R1 - R) * 1.62 / low if low > 1.62 else R1 if low > .02 else R2      # ri=台座の天端(1.62m)での胴の半径。背の低い塔は窓の段まで細る
    if R - ri > .02: P(lid(R, round(ri - .05, 2)), s.sub(y=1.60), t=wt(s))
    for q in s.polar(3, r=R + .02, a0=rg.uniform(-50, 50)): P(barn(int(rg.integers(0, 3))), q.sub(y=rg.uniform(1.9, 3.2)), k=rg.uniform(.7, 1.4))
    if s.a.get('ban') is not None: P(banner(s.a['ban'], 1.2, 3.9, .42), s.sub(y=round(low, 2) + 1.6 + round(mid, 2) - .22).polar(1, r=R2, a0=s.a.get('bana', 180 / N))[0])
    y = 0.; g('静かな段', s.sub(h=round(low, 2)), R=R, R1=R1); y += round(low, 2); g('見切り', s.sub(y=y), mk='string', R=R1); g('帯', s.sub(y=y + .5), R=R1, k=.9); P(drum(R1, R1, 1.6, 0), s.sub(y=y), t=wt(s)); g('見切り', s.sub(y=y + 1.1), mk='string', R=R1); y += 1.6; P(disc(R1), s.sub(y=y - .06))
    g('窓の段', s.sub(y=y, h=round(mid, 2)), R=R2, N=N); y += round(mid, 2); g('露台', s.sub(y=y), R=R2, crest=s.a.get('crest', 'shell')); P(disc(R2), s.sub(y=y + 1.66)); y += 1.68
    if s.a.get('tur'):
        for qs in s.sub(y=y + 1.0).polar(s.a['tur'], r=R2 + .3, a0=45): g('小塔', qs, r=round(R * .24, 2), h=round(top * .8, 2), rcol=s.a['rcol'], a0=0)
    g(s.a.get('mode', '窓の段'), s.sub(y=y, h=round(top, 2)), R=Rt, N=max(6, int(2 * np.pi * Rt / 2.0) // 2 * 2), core=.62)
    if s.a.get('bell'): P(bellpart(), s.sub(y=y + top * .30), k=Rt * .42)
    y += round(top, 2); g('見切り', s.sub(y=y), mk='cornice', R=Rt); y += 1.55; g('頂', s.sub(y=y), R=round(Rt * 1.06, 2))
def headtop(R, H, kd):
    """『塔』の頭の段の天端（軒の輪の下）の高さ"""
    Rt = round(R * .86, 2); body = H - RK[kd] * Rt - 1.0 - 2.4 * Rt / 3; top = min(6.5, max(3.6, body * .17)); mid = min(8.5, max(3.8, body * .20)); return round(body - top - mid - 4.9, 2) + 1.6 + round(mid, 2) + 1.68 + round(top, 2)
def bellpart():
    def mk(): p = pj((1.0, 0), (1.02, .06), q((.98, .08), (.62, .75), 'cove', 10)[::1], (.55, 1.15), q((.50, 1.25), (.12, 1.5), 'cove', 6)); g = Geo().add(lathe(p, 64), 'gold').add(ball(.22), 'pearl_s', V, M=TRS([0, -.08, 0])); return g
    return memo('bell', mk)
# ---------------------------------------------------------------- 棟
def hipmesh(w, d, pr):
    L = []; 
    for ins, y in pr: a, b = w / 2 - ins, d / 2 - ins; L.append([(-a, y, b), (a, y, b), (a, y, -b), (-a, y, -b)])
    P_ = np.array(L, float).transpose(1, 0, 2).reshape(-1, 3); return P_, tri_grid(4, len(pr), True)
@G.rule('寄棟')
def _(g, s):
    """反りのある寄棟屋根を貝の瓦で葺く。棟に貝の列、隅に肋、所々に屋根窓"""
    w, H, d = s.s; col = np.array(s.a['rcol'], float); t = np.linspace(0, 1, 40); D = d / 2 + .5; pr = np.c_[t * D, H * (1 - (1 - t) ** 1.0 * (1 - .30 * np.sin(t * np.pi)))]; pr[:, 1] = H * (t ** .80 * .5 + .5 * ss(0, 1, t * .9 + .02) / ss(0, 1, .92)); pr[0, 1] = 0; W_, D_ = w + 1.0, d + 1.0
    B.put(memo(f'hip_{f1(w)}_{f1(d)}_{f1(H)}', lambda: Geo().add(ow(hipmesh(W_, D_, pr[:-1])), 's4_roof', (.80, .03, 40))), s.M(), tint(col)); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pr, axis=0), axis=1))]; e = .42; m = int(L[-1] / e); M, C = [], []
    for f, (hw, hd) in zip(range(4), ((W_ / 2, D_ / 2), (D_ / 2, W_ / 2)) * 2):
        A = s.R @ rot([0, 1, 0], 90 * f)
        for i in range(m):
            u = (i + .35) * L[-1] / m; ins, y = np.interp(u, L, pr[:, 0]), np.interp(u, L, pr[:, 1]); du = np.array([np.interp(u + .05, L, pr[:, 0]) - np.interp(u - .05, L, pr[:, 0]), np.interp(u + .05, L, pr[:, 1]) - np.interp(u - .05, L, pr[:, 1])]); du /= np.linalg.norm(du); hl = hw - ins
            if hl < .25: continue
            n = max(1, int(round(2 * hl / .50))); x = (np.arange(n) + .5 + .5 * (i % 2) - .25) / n * 2 * hl - hl; R_ = A @ np.stack([[1, 0, 0], [0, du[1], -du[0]], [0, du[0], du[1]]], 1); M.append(np.concatenate([np.broadcast_to(R_ * [2 * hl / n, L[-1] / m * 1.02, L[-1] / m], (n, 3, 3)), (s.o + np.stack([x, 0 * x + y, 0 * x + hd - ins], 1) @ A.T)[:, :, None]], -1)); C.append(np.full(n, i / m))
    M, h = np.concatenate(M), np.concatenate(C); n = len(M); C = np.stack([col[0] + .05 * h + rg.normal(0, .018, n), col[1] * (1 - .15 * h), col[2] + 18 * h + rg.normal(0, 5, n)], 1); tn = lch(*C.T) / lch(*V); j = rg.integers(0, 6, n); j[rg.random(n) < .004] = -1
    for k in range(6): B.put(tile(k), M[j == k], tn[j == k])
    for sx, sz in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
        pts = np.stack([sx * (W_ / 2 - pr[:-1, 0]), pr[:-1, 1] + .06, sz * (D_ / 2 - pr[:-1, 0])], 1); B.put(memo(f'hipr_{f1(w)}_{f1(d)}_{f1(H)}_{sx}{sz}', lambda: Geo().add(ow(tube(pts, .13, 10, mode='up')), 'gold')), s.M()); P(finial(0), s.sub(x=sx * (W_ / 2 - .3), y=.15, z=sz * (D_ / 2 - .3)), k=.55)
    rl = w - d; r = s.sub(y=pr[-1, 1] - .05)
    if rl > 2:
        for qs in r.sub(w=rl, d=.1).repeat('x', .9): P(merlon(), qs, k=rl / max(1, round(rl / .9)))
        P(finial(1), r.sub(x=-rl / 2 - .4), k=.9); P(finial(1), r.sub(x=rl / 2 + .4), k=.9)
    for f in ((0, 2) if s.a.get('dorm', 1) else ()):
        qf = s.sub(yaw=90 * f); k = int((w - d * .5) / 5.5)
        for i in range(k): g('屋根窓', qf.sub(x=(i - (k - 1) / 2) * 5.5, y=np.interp(.26 * D, pr[:, 0], pr[:, 1]), z=D_ / 2 - .26 * D))
def dormer():
    """屋根窓：小さな張り出しに半円アーチの窓、帆立貝の破風"""
    def mk():
        g = Geo(); W, H = 1.7, 2.1; A = outline(.95, 1.6, 'round', .7); Q, p, I = loops(A, W, H, .25, 2); I = I if np.cross(p[I[0, 1]] - p[I[0, 0]], p[I[0, 2]] - p[I[0, 0]])[2] > 0 else I[:, ::-1]; g.add((p, I), 'pearl', V)
        for x in (-W / 2, W / 2): g.add(box(.16, H, 2.6, .02), 'pearl', V, M=TRS([x, 0, -1.25]))
        g.add(frame(A, .25, .16, .10, .3), 'pearl', V).add(box(W + .5, .14, 2.9, .03), 'pearl', V, M=TRS([0, H, -1.25])); F = petal(1.10, 11, 56, 12, dome=.24, th=.07, rib=.06); g.add((F[0] + [0, H + .05, .10], F[1]), 'nacre', shellcol(F, (.84, .08, 12), (.94, .03, 75))).add(ball(.16), 'pearl_s', V, M=TRS([0, H + .25, .30]))
        a = np.linspace(0, np.pi, 16); g.add(ow(tube(np.stack([np.cos(a) * .92, H + .10 + np.sin(a) * .80, 0 * a - .1], 1), .07, 8, mode='up', up=(0, 0, 1))), 'gold'); xs_ = np.linspace(-1, -.05, 2); a2 = np.linspace(0, np.pi, 17); S = np.concatenate([np.stack([np.cos(a2) * .95, H + .08 + np.sin(a2) * .85, 0 * a2 + z], 1) for z in (0, -2.6)]); g.add((S, tri_grid(2, 17)), 's4_roof', (.86, .04, 20)); return g
    return memo('dormer', mk)
@G.rule('屋根窓')
def _(g, s): P(dormer(), s); P(pane(.95, 1.6, 'round', .7, lit(s, .6)), s.sub(y=.25, z=-.22))
@G.rule('棟')
def _(g, s):
    """長い棟：四面それぞれを 腰・主階・帯・軒 に割り、主階を間へ繰り返す"""
    w, H, d = s.s; bw = s.a.get('bw', 4.2); skip = s.a.get('skip', ())
    for sx, sz, yw in ((1, 1, 0), (1, -1, 90), (-1, -1, 180), (-1, 1, 270)):      # 軒と腰の繰形は角で留めに組む
        for kd, y_ in (('base', 0), ('cornice', H - 1.6)): P(corner(kd), s.sub(x=sx * w / 2, y=y_, z=sz * d / 2, yaw=yw), t=wt(s))
    for i, f in enumerate(s.faces()):
        if i in skip: continue
        n = max(1, int(round(f.s[0] / bw))); W = f.s[0] / n; PVX('base', f, f.s[0]); top = f.sub(y=H - 1.6); PVX('cornice', top, f.s[0]); hb = round(H - 1.6 - 1.0, 2); m = f.sub(y=0, h=hb); two = s.a.get('floors', 1); B.put(memo(f'band_{f1(1.0)}', lambda: Geo().add(box(1, 1.0, .1, 0), 'pearl', DEEP)), f.sub(y=H - 2.6, z=-.05).M(k=(f.s[0], 1, 1)), wt(s))
        for r in f.sub(y=H - 2.55).repeat('x', .72): P(relief(0), r.sub(z=.02), t=wt(s))
        for qs in m.repeat('x', bw):
            for l in range(two):
                hh = round(hb / two, 2); w_, y0 = round(W * .52, 2), (2.0 if l == 0 else 1.1); h_ = round(min(hh - y0 - 1.3, w_ * 3.4), 2); g('間', qs.sub(y=l * hh, h=hh), w_=w_, y0=y0, h_=h_, W=round(W, 2))
        L = [f.sub(x=-f.s[0] / 2 + W * j, z=.06) for j in range(0, n + 1)]; PV(lesene(hb, .62, .34), L, t=wt(s))
        if s.a.get('butt') and i % 2 == 0: PV(buttress(round(hb * .92, 1), .8, 1.7), [q_.sub(z=.05) for j, q_ in enumerate(L) if j % 2 == 0 and abs(q_.at()[0]) > 13], t=wt(s))
        for j in np.arange(.5, int(f.s[0] / .95) + .5): P(corbel(.62, .26), top.sub(x=-f.s[0] / 2 + j * f.s[0] / int(f.s[0] / .95), y=.30), t=wt(s))
        c = f.sub(y=H, z=.72)
        for qs in c.sub(w=f.s[0] + 1.4).repeat('x', 1.6): B.put(rail_module(s.a.get('crest', 'bal')), qs.M(k=(qs.s[0] / 1.6, 1, 1)))
    B.put(memo('slab', lambda: Geo().add(box(1, .3, 1, 0), 'tile', (.88, .03, 60))), s.sub(y=H - .32).M(k=(w + .2, 1, d + .2)))
@G.rule('間')
def _(g, s): n = bay(s.a['W'], s.s[1], s.a['w_'], s.a['h_'], s.a['y0'], fw=.32); P(n, s, t=wt(s)); P(pane(s.a['w_'], s.a['h_'], mat=lit(s)), s.sub(y=s.a['y0'], z=-.42))
@G.rule('間', w=.38, when=lambda s: s.a['h_'] > 5)
def _(g, s):
    """露台つきの窓"""
    n = bay(s.a['W'], s.s[1], s.a['w_'], s.a['h_'], s.a['y0'], fw=.32); P(n, s, t=wt(s)); P(pane(s.a['w_'], s.a['h_'], mat=lit(s, .5)), s.sub(y=s.a['y0'], z=-.42)); P(balcony(round(s.a['w_'] + 1.0, 1)), s.sub(y=s.a['y0'] - .25), t=wt(s))
def balcony(w):
    """小露台：貝殻の受け皿に金の手すり"""
    def mk():
        d = 1.1; F = petal(w * .62, 11, 56, 12, dome=.55, th=.05, rib=.05, span=170); g = Geo().add((F[0] @ rot([1, 0, 0], 180).T * [1, .85, -1.0] + [0, .02, .1], F[1][:, ::-1] if 0 else F[1]), 'nacre', shellcol(F, (.84, .08, 12), (.93, .03, 75))); g.add(box(w, .18, d, .04), 'pearl', V, M=TRS([0, 0, d / 2])); a = np.linspace(-1, 1, 25); pth = np.stack([a * w / 2 * .94, 0 * a, d * .92 * (1 - np.abs(a) ** 8)], 1)
        g.add(ow(tube(pth + [0, 1.05, 0], .05, 8, mode='up')), 'gold').add(ow(tube(pth + [0, .30, 0], .03, 6, mode='up')), 'gold'); 
        for k in np.linspace(.02, .98, 15): c = [np.interp(k, np.linspace(0, 1, 25), pth[:, 0]), 0, np.interp(k, np.linspace(0, 1, 25), pth[:, 2])]; g.add(lathe([(.03, .18), (.045, .4), (.02, .6), (.045, .8), (.025, 1.05)], 8), 'gold', M=TRS(c))
        return g
    return memo(f'balcony_{f1(w)}', mk)
def PVX(kind, f, L): B.put(rail(kind), f.M(k=(L, 1, 1)), wt(f))
# ---------------------------------------------------------------- 橋
def bridge(A, Bp, w=2.0, rise=3.2, key='', col=W0, crest='bal'):
    """二点を結ぶ空中の橋：平らな床、尖頭の飛び梁、欄干。A,Bp は宮殿座標"""
    A, Bp = np.asarray(A, float), np.asarray(Bp, float); L = np.linalg.norm((Bp - A)[[0, 2]]); yaw = np.degrees(np.arctan2(*(Bp - A)[[2, 0]] * [-1, 1])); s = ORG.sub(*A, yaw=yaw); dy = Bp[1] - A[1]; n = max(16, int(L / .25)); x = np.linspace(0, 1, n)
    def mk():
        top = np.c_[x * L, x * dy]; lo = np.c_[x * L, x * dy - .45 - rise * np.abs(2 * x - 1) ** 2.2]; S = [np.stack([p[:, 0], p[:, 1], np.full(n, z)], 1) for p, z in ((top, w / 2), (lo, w / 2 - .12), (lo, -w / 2 + .12), (top, -w / 2))]; G4 = np.stack(S, 1).reshape(-1, 3); g = Geo().add(ow((G4, tri_grid(n, 4, False, True))), 'pearl', tone(G4, WARM, .012, .005, 5, .5, 3))
        for z in (w / 2 - .10, -w / 2 + .10): g.add(ow(tube(np.c_[lo + [0, .04], 0 * x + z], .13, 8, mode='up', up=(0, 0, 1))), 'pearl', V); g.add(ow(tube(np.c_[top + [0, -.10], 0 * x + z * 1.10], .10, 8, mode='up', up=(0, 0, 1))), 'gold')
        return g
    P(memo(f'bridge_{key}', mk), s, t=tint(col, WARM)); m = max(2, int(round(L / 1.6))); sl = np.degrees(np.arctan2(dy, L))
    for z, yw in ((w / 2 - .18, 0), (-w / 2 + .18, 180)):
        for i in range(m): f = (i + .5) / m; qs = s.sub(x=f * L, y=f * dy, z=z); R_ = qs.R @ rot([0, 0, 1], sl) @ rot([0, 1, 0], yw); B.put(rail_module(crest), np.c_[R_ * [L / m / 1.6, 1, 1], qs.o])
    PV(PEARL, [s.sub(x=f * L, y=f * dy - .45 - rise * abs(2 * f - 1) ** 2.2 - .15, z=0) for f in (.5,)], k=.32)
