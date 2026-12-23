"""4b 主塔（目玉）：段を重ねて細り、二つの露台・オウムガイの渦の控え・貝の冠と大真珠。"""
from rules import *
def volute():
    """オウムガイの渦の控え（高さ約1の単位形。渦が外下、尾が上で胴に触れる。+z が外）"""
    def mk():
        P_, I, u, v = nautilus(1.0, 2.3, 2.9, .46, 300, 36, rib=.02); L = np.clip(.90 - .10 * np.abs(np.sin(u * 60)) * u - .05 * (1 - u), .3, .94); C = lch(L, .035 + .045 * np.abs(np.sin(u * 30)), 30 + 40 * u); g = Geo().add(ow((np.stack([P_[:, 2], P_[:, 1], P_[:, 0]], 1), I)), 'nacre', C); return g
    return memo('volute', mk)
def crownshell(i):
    """冠の貝：縁が反り返る大きな帆立（要が原点、+y へ、内側が中心）"""
    def mk(): F = petal(1.0, [15, 13][i], 241, 70, dome=.30, rib=.042, th=.035, flare=[.42, .30][i], wavy=.05, span=118); g = Geo().add((F[0], F[1]), 'nacre', shellcol(F, *[((.62, .165, 10), (.90, .075, 38), 1.7), ((.72, .13, 12), (.93, .045, 62), 1.3)][i])); n = 241; e = F[0][:n * 70].reshape(n, 70, 3)[:, -1]; g.add(ow(tube(e, .016, 8, mode='pt')), 'gold'); return g
    return memo(f'crown{i}', mk)
SK = roofprof('skirt', 11.4, 1.30)[-1]      # 腰屋根の上端の (半径, 高さ)
def gallery6(s, R, Ri):
    """腰屋根の上端 R から胴 Ri までの回廊（y=0 が屋根の上端）：床の下地・二列の敷石・縁の笠石と金の線・貝の透かし手すり・鉢植え。乱数は使わず、ほかの配置に触れない"""
    import props
    def fl():
        o = R + .24; p = pj((R - .2, -.34), (o - .04, -.30), (o, -.26), (o, -.06), q((o, -.04), (o, .12), 'tor', 6), (o - .04, .16), (R - .54, .16), (R - .58, .12), (R - .58, -.05), (Ri - .5, -.01)); X, I = lathe(p, seg(R, .16)); g = Geo().add((X, I), 'pearl', tone(X, WARM, .015, .006, 5, .35, 3)); T = np.linspace(0, 2 * np.pi, 241); return g.add(ow(tube(np.stack([np.sin(T) * (o + .02), 0 * T + .04, np.cos(T) * (o + .02)], 1), .035, 8, mode='up')), 'gold')
    P(memo('gal6_floor', fl), s); w = (R - .60 - Ri - .02) / 2
    for j in range(2):
        rm = Ri + .02 + w * (j + .5); n = 48
        def st(): X, I = box(2 * np.pi * rm / n - .025, .06, w - .025, .012); X = X * [1, 1, 1]; X[:, 0] *= 1 + X[:, 2] / rm; return Geo().add((X, I), 'tile', V)
        S_ = s.sub(y=-.03).polar(n, r=rm, a0=(j % 2) * 180 / n)
        for c in range(2): PV(memo(f'gal6_st{j}', st), S_[c::2], t=lch(*((.875, .045, 18), (.865, .040, 205))[(c + j) % 2]) / lch(*V))
    r = R - .20; m = int(round(2 * np.pi * r / 1.6)); k = 2 * r * np.tan(np.pi / m) / 1.6; B.put(rail_module('shell'), np.stack([q_.sub().M(size=None, k=(k, 1, 1)) for q_ in s.sub(y=.16).polar(m, r=r)]))
    for i, q_ in enumerate(s.sub(y=.02).polar(12, r=Ri + .72, a0=15)):      # 窓と窓の間の付け柱の前に
        if i % 2 == 0: P(props.urn(i // 2 % 3), q_, k=.62); P(props.coral(i // 2 % 7), q_.sub(y=.55), k=.55)
        else: P(props.shellet(i // 2 % 5), q_.sub(z=-.1, yaw=40 * i), k=1.2); P(props.grass(i // 2 % 4), q_.sub(x=.35, z=-.25), k=.55)
G.rules.pop('主塔', None)
@G.rule('主塔')
def _(g, s):
    c = s.a; s = s.sub(col=W0)
    # 壱：高い腰（棟の屋根から立ち上がる）
    P(ring('base', 14.0), s); g('静かな段', s.sub(h=14.), R=14.0, R1=13.0, a0=-60, col=W0)
    y = 14.; g('見切り', s.sub(y=y), mk='string', R=13.0); g('帯', s.sub(y=y + .5), R=13.0, p=.85, k=1.35); P(drum(13.0, 13.0, 2.0, 0), s.sub(y=y)); g('見切り', s.sub(y=y + 1.5), mk='string', R=13.0); y += 2; P(disc(13.0), s.sub(y=y - .06))
    # 弐：大窓の段
    g('窓の段', s.sub(y=y, h=11.4), R=12.4, N=20, col=WP); y += 11.4; g('帯', s.sub(y=y - .9), R=12.4, p=.80, k=1.2); g('露台', s.sub(y=y), R=12.4, crest='bal'); P(disc(12.4), s.sub(y=y + 1.66)); y += 1.68
    for q_ in s.sub(y=y).polar(10, r=13.3, a0=18): P(statue(int(rg.integers(0, 2))), q_.sub(y=1.1), k=.9)
    G.hook(s.sub(y=y)) if hasattr(G, 'hook') else None      # 物語：窓辺の竪琴（props で差し込む）
    # 参：柱廊、その上に貝の傘屋根と小塔
    g('廊の段', s.sub(y=y, h=6.8), R=10.4, N=20, core=.80, col=WC); y += 6.8; g('見切り', s.sub(y=y), mk='cornice', R=10.4); y += 1.5
    r, yy = roof(s.sub(y=y).M(), 'skirt', 11.4, c['r1'], k=1.30, w=.52, e=.44, ribs=0, seed=5)
    for q_ in s.sub(y=y + .75).polar(10, r=11.05, a0=0): g('屋根窓', q_.sub(y=-.35))
    for q_ in s.sub(y=y + .2).polar(6, r=10.6, a0=30): g('小塔', q_, r=1.05, h=4.6, rcol=c['r2'], roof='spire', col=WL)
    y += yy - .4
    # 肆：胴の細る段、オウムガイの控え
    R3 = 7.2; P(ring('plinth', R3), s.sub(y=y)); g('窓の段', s.sub(y=y, h=10.4), R=R3, N=12, col=WP)
    gallery6(s.sub(y=y + .4 + SK[1]), SK[0], R3)      # 腰屋根の上端と胴の間を回廊の床と手すりで塞ぐ
    for q_ in s.sub(y=y).polar(6, r=R3, a0=0): e = q_.sub(y=3.1, z=1.75); B.put(volute(), np.c_[e.R @ rot([1, 0, 0], 90) * 2.9, e.o], tint(WR, WARM))
    y += 10.4; g('帯', s.sub(y=y - .8), R=R3, p=.72, k=1.05); g('露台', s.sub(y=y), R=R3, crest='shell'); P(disc(R3), s.sub(y=y + 1.66)); y += 1.68
    for q_ in s.sub(y=y).polar(8, r=R3 - .2, a0=22.5): g('小塔', q_, r=.62, h=2.7, rcol=c['r1'], roof='spire', col=WC, fin=0)
    # 伍：灯りの間（透かし）
    g('廊の段', s.sub(y=y, h=6.0), R=5.0, N=12, core=.62, col=WC); y += 6.0; g('見切り', s.sub(y=y), mk='cornice', R=5.0); y += 1.5
    # 陸：反りのある高い屋根
    P(ring('eave', 5.2, gold=True), s.sub(y=y)); y += .7; H6 = CROWN - y; p = spline(np.array([(6.2, 0, 0), (5.25, H6 * .05, 0), (4.35, H6 * .17, 0), (3.15, H6 * .38, 0), (2.25, H6 * .62, 0), (1.72, H6 * .84, 0), (1.62, H6, 0)]), 90)[:, :2]; roof(s.sub(y=y).M(), 'main', 5.2, c['r2'], w=.46, e=.40, ribs=12, prof=p, seed=9, col2=c['r1'])
    for q_ in s.sub(y=y + H6 * .10).polar(6, r=5.05, a0=0): P(dormer(), q_, k=.85); P(pane(.95, 1.6, 'round', .7, lit(s, .8)), q_.sub(y=.21, z=-.18), k=.85)
    for q_ in s.sub(y=y + H6 * .44).polar(6, r=2.98, a0=30): P(dormer(), q_, k=.48); P(pane(.95, 1.6, 'round', .7, 's4_lit' if rg.random() < .6 else 'nacre'), q_.sub(y=.12, z=.02), k=.48)
    # 漆：貝の冠と大真珠
    t = s.sub(y=CROWN); P(ring('cornice', 1.6, gold=True), t.sub(y=-.6), t=wt(s)); P(disc(1.6), t.sub(y=.94)); r = 2.35      # 受け座のまわりの口を塞ぐ
    # 正面へ開いた貝：後ろに大扇、脇・前へ行くほど低く寝る。真珠は正面から丸見え
    for az, k, lean, w in ((180, 8.7, 2, 0), (112, 6.6, 13, 0), (-112, 6.6, 13, 0), (62, 3.6, 40, 1), (-62, 3.6, 40, 1), (22, 2.6, 60, 1), (-22, 2.6, 60, 1), (148, 5.0, 36, 1), (-148, 5.0, 36, 1), (88, 4.0, 48, 1), (-88, 4.0, 48, 1)):
        q_ = t.sub(y=.45, yaw=az).sub(z=.95 if w == 0 else 1.25); B.put(crownshell(w), np.c_[q_.R @ rot([1, 0, 0], lean) * k, q_.o])
    F = petal(1.0, 15, 31, 20, dome=.30, rib=.042, th=.035, flare=.42, wavy=.05, span=118)[0]; e = F[np.argmax(F[:, 1])] * 8.7; P(finial(4), t.sub(y=.45 + e[1] - .1, z=-.95 - e[2]), k=.62)
    P(memo('cushion', lambda: Geo().add(lathe(pj((.66, -.62), q((.60, -.56), (.34, -.30), 'cove', 10), q((.34, -.28), (.62, .20), 'cyma', 12), q((.62, .22), (.70, .26), 'tor', 6), (.60, .19), (.3, .04), (0, .0)), 96, mod=lambda T, K: 1 + .035 * np.cos(16 * T)), 'gold')), t.sub(y=1.05, z=.25), k=r)      # 真珠の受け座（金の萼）
    B.put(PEARL, t.sub(y=1.05 + r, z=.25).M(k=r), lch(.95, .03, 55) / lch(*V))
CROWN = 68.6
def statue(i):
    """欄干の像：0=竜の落とし子 1=貝の壺から溢れる真珠。台座つき、高さ約2.6m"""
    def mk():
        g = Geo().add(box(.80, .30, .80, .03), 'pearl', V).add(box(.62, .70, .62, .03), 'pearl', WARM, M=TRS([0, .30, 0])).add(box(.84, .14, .84, .03), 'pearl', V, M=TRS([0, 1.0, 0]))
        if i == 0:
            p = spline(np.array([[0, 1.30, .30], [0, 1.18, .12], [0, 1.24, -.08], [0, 1.42, -.10], [0, 1.60, .02], [0, 1.95, .16], [0, 2.35, .06], [0, 2.62, -.02], [0, 2.80, .06]]), 90); t = np.linspace(0, 1, 90); r = np.interp(t, [0, .2, .45, .66, .80, .92, 1], [.025, .06, .12, .25, .19, .12, .13]) * (1 + .07 * np.sin(t * 120)); P_, I = tube(p, r, 20); g.add(ow((P_, I)), 'pearl', tone(P_, (.90, .05, 40), .02, .01, 12, 2, 3)); h = spline(np.array([[0, 2.86, -.06], [0, 2.90, .12], [0, 2.80, .30], [0, 2.70, .52]]), 20); g.add(ow(tube(h, np.interp(np.linspace(0, 1, 20), [0, .25, .5, .8, 1], [.05, .17, .13, .06, .075]), 16)), 'pearl', (.90, .05, 40)); F = petal(.42, 7, 29, 9, dome=.1, th=.06); M = np.c_[rot([0, 1, 0], -90) @ rot([1, 0, 0], 0) @ rot([0, 0, 1], -70), [0, 2.10, -.10]]; g.add((F[0], F[1]), 'nacre', shellcol(F, (.82, .08, 12), (.94, .03, 75)), M=M)
            for k in range(5): g.add(lathe([(.045, 0), (.03, .08), (.004, .22)], 8), 'gold', M=np.c_[rot([1, 0, 0], -35 + k * 17), [0, 2.98, .02 - .05 * (k - 2) * .5]])
        else:
            pr = spline(np.array([(.20, 1.14, 0), (.24, 1.20, 0), (.12, 1.30, 0), (.40, 1.62, 0), (.46, 1.90, 0), (.30, 2.20, 0), (.24, 2.32, 0), (.44, 2.50, 0)]), 40)[:, :2]; P_, I = lathe(pr, 72, mod=lambda T, K: 1 + .06 * np.cos(12 * T) * np.sin(np.pi * K)); g.add((P_, I), 'nacre', tone(P_, (.88, .05, 20), .02, .01, 15, 1.5, 3)); rr = np.random.default_rng(3)
            for k in range(16): a, u = rr.uniform(0, 6.28), rr.uniform(0, .30); g.add(ball(rr.uniform(.09, .13), 14, 8), 'pearl_s', V, M=TRS([np.sin(a) * u, 2.48 + .16 * (1 - u / .3), np.cos(a) * u]))
        return g
    return memo(f'statue{i}', mk)
