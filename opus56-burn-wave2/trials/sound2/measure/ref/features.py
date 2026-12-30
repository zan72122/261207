"""音の特徴。録音にも、作った音にも、まったく同じ処理をかける（numpy だけ）。
音量・長さ・録音の前後の無音に引っぱられないよう、先頭をそろえ、山を1にし、長くても1.5秒までを見る。"""
import numpy as np
SR = 44100
BANDS = [(60, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 16000)]
NAMES = (['atk', 't20', 't50', 't90', 'decLow', 'decMid', 'decHigh', 'cent', 'spread', 'p15', 'p85', 'centMove', 'flat0', 'flat1', 'top1', 'top3', 'ratio2',
          'harm', 'slope', 'start', 'wob', 'grain', 'crest', 'rough', 'cyc'] + ['b%d' % i for i in range(len(BANDS))])
JP = dict(atk='立ち上がりの長さ', t20='-20dBまで消える時間', t50='音の力の半分が出るまで', t90='力の9割が出るまで', decLow='低い帯の消え方(全体比)', decMid='中の帯の消え方(全体比)',
          decHigh='高い帯の消え方(全体比)', cent='明るさ(重心)', spread='音の広がり', p15='下の端の高さ', p85='上の端の高さ', centMove='頭は後より明るいか', flat0='頭の雑音らしさ',
          flat1='余韻の雑音らしさ', top1='1本の音への集まり', top3='3本の音への集まり', ratio2='2番目の音の高さの比', harm='整数倍の音の割合', slope='高さの上がり下がり',
          start='打った瞬間の上ずり', wob='高さのゆれ', grain='つぶの密度', crest='つぶ立ち(山と平均の比)', rough='音量のざらつき', cyc='消えるまでに何回ふるえるか(材料のにぶさの逆)',
          b0='60-250Hz', b1='250-500Hz', b2='500-1kHz', b3='1-2kHz', b4='2-4kHz', b5='4-8kHz', b6='8-16kHz')


def smooth(e, n):
    k = np.ones(n) / n
    return np.convolve(e, k, 'same')


def trim(x, maxsec=1.5):
    """前の無音を切り、終わりは雑音の床に沈む所まで"""
    x = x - x.mean()
    e = np.sqrt(smooth(x * x, 88)) + 1e-9
    pk = e.max(); i = int(np.argmax(e > pk * 10 ** (-28 / 20)))
    i = max(0, i - 66); x = x[i:i + int(maxsec * SR)]; e = e[i:i + len(x)]
    floor = np.percentile(e, 5); last = np.nonzero(e > max(pk * 10 ** (-48 / 20), min(floor * 2, pk * .05)))[0]
    x = x[:max(int(.03 * SR), last[-1] + 1)] if len(last) else x
    if len(x) < .03 * SR: x = np.pad(x, (0, int(.03 * SR) - len(x)))
    return x / (np.abs(x).max() + 1e-9)


def band(X, f, lo, hi, n):
    return np.fft.irfft(np.where((f >= lo) & (f < hi), X, 0), n)


def when(e, q):
    c = np.cumsum(e); return (np.searchsorted(c, q * c[-1]) + 1) / SR


def flat(x):
    """150〜12000Hz の平らさ（dB）。0に近いほど雑音、低いほど澄んだ音"""
    n = 2048
    if len(x) < n: x = np.pad(x, (0, n - len(x)))
    P = 0; w = np.hanning(n)
    for i in range(0, len(x) - n + 1, n // 2): P = P + np.abs(np.fft.rfft(x[i:i + n] * w)) ** 2
    f = np.fft.rfftfreq(n, 1 / SR); P = P[(f > 150) & (f < 12000)] + 1e-12
    return 10 * np.log10(np.exp(np.log(P).mean()) / P.mean())


def peaks(P, f):
    """目立つ音の束。[(高さ, 力)] を強い順に"""
    Q = P.copy(); out = []; tot = P.sum()
    for _ in range(8):
        k = int(np.argmax(Q)); m = (f > f[k] * .965) & (f < f[k] * 1.035) | (np.abs(f - f[k]) < 12)
        out.append((f[k], Q[m].sum() / tot)); Q[m] = 0
    return out


def track(x):
    """いちばん強い音の高さの動き（100分の1半音）。力の重みつき"""
    n, h = 1024, 128; x = np.pad(x, (0, n)); w = np.hanning(n); N = 4096
    f = np.fft.rfftfreq(N, 1 / SR); ok = (f > 90) & (f < 7000); T, F, W = [], [], []
    for i in range(0, min(len(x) - n, int(.35 * SR)), h):
        S = np.abs(np.fft.rfft(x[i:i + n] * w, N)) ** 2 * ok; k = int(np.argmax(S))
        if S[k] <= 0 or k < 1: continue
        a, b, c = np.log(S[k - 1:k + 2] + 1e-15); d = .5 * (a - c) / (a - 2 * b + c + 1e-15)
        T.append(i / SR); F.append(1200 * np.log2((k + np.clip(d, -.5, .5)) * SR / N)); W.append(S[k])
    T, F, W = map(np.array, (T, F, W))
    if len(T) < 4: return 0., 0., 0.
    g = W > W.max() * 1e-3; T, F, W = T[g], F[g], np.sqrt(W[g])
    if len(T) < 4: return 0., 0., 0.
    o = np.argsort(F); mid = F[o][np.searchsorted(np.cumsum(W[o]), W.sum() / 2)]
    D = np.clip(F - mid, -1200, 1200); tm = (T * W).sum() / W.sum(); dm = (D * W).sum() / W.sum()
    s = (W * (T - tm) * (D - dm)).sum() / ((W * (T - tm) ** 2).sum() + 1e-12); s = float(np.clip(s, -20000, 20000))
    res = D - dm - s * (T - tm)
    return float(np.sign(s) * np.log1p(abs(s) / 300)), float(np.clip(D[:3].mean(), -1200, 1200) / 300), float(np.log1p(np.sqrt((W * res ** 2).sum() / W.sum()) / 30))


def features(x):
    x = trim(np.asarray(x, float)); n = len(x); e = x * x
    env = np.sqrt(smooth(e, 88)); k = int(np.argmax(env)); pk = env[k]
    lo = np.nonzero(env[:k + 1] < pk * .1)[0]; hi = int(np.argmax(env > pk * .9)); a = max(1., (hi - (lo[-1] if len(lo) and lo[-1] < hi else 0)) / SR * 1000)
    slow = np.sqrt(smooth(e, 441)); ks = int(np.argmax(slow)); t20 = (np.nonzero(slow[ks:] > slow[ks] * .1)[0][-1] + 1) / SR
    v = dict(atk=np.log10(a), t20=np.log10(max(t20, .004)), t50=np.log10(max(when(e, .5), .002)), t90=np.log10(max(when(e, .9), .004)))
    X = np.fft.rfft(x, max(n, 1 << 15)); N = max(n, 1 << 15); f = np.fft.rfftfreq(N, 1 / SR)
    if N != n: X = np.fft.rfft(x, N)
    P = np.abs(X) ** 2 * ((f > 60) & (f < 16000)); tot = P.sum() + 1e-12
    for nm, (l, h) in dict(decLow=(60, 400), decMid=(400, 2000), decHigh=(2000, 16000)).items():
        sh = P[(f >= l) & (f < h)].sum() / tot; b = band(X, f, l, h, N)[:n] ** 2
        v[nm] = 0. if sh < 3e-4 else float(np.log10(max(when(b, .9), .004)) - v['t90'])
    c = np.cumsum(P) / tot; q = lambda u: np.log2(max(60., f[np.searchsorted(c, u)]))
    lf = np.log2(np.maximum(f, 60)); v['cent'] = float((P * lf).sum() / tot); v['spread'] = float(np.sqrt((P * (lf - v['cent']) ** 2).sum() / tot)); v['p15'], v['p85'] = q(.15), q(.85)

    def cen(y):
        S = np.abs(np.fft.rfft(y, 4096 if len(y) < 4096 else len(y))) ** 2; g = np.fft.rfftfreq(4096 if len(y) < 4096 else len(y), 1 / SR); S = S * ((g > 60) & (g < 16000))
        return (S * np.log2(np.maximum(g, 60))).sum() / (S.sum() + 1e-12)
    cut = int(.025 * SR); late = x[cut:cut + int(.15 * SR)]
    v['centMove'] = float(cen(x[:cut]) - cen(late)) if len(late) > 400 and (late ** 2).sum() > 1e-4 * e.sum() else 0.
    v['flat0'] = flat(x[:int(.06 * SR)]); v['flat1'] = flat(late if len(late) > 400 else x)
    p = peaks(P, f); v['top1'] = p[0][1]; v['top3'] = sum(r[1] for r in p[:3]); v['ratio2'] = float(np.clip(np.log2(p[1][0] / p[0][0]), -3, 3))
    st = [r for r in p if r[1] > p[0][1] * .02]; f0 = min(r[0] for r in st); up = [r for r in p if r[0] > f0 * 1.3]
    v['harm'] = sum(w for g, w in up if abs(g / f0 - round(g / f0)) < .035 * max(1, g / f0 * .5)) / (sum(w for _, w in up) + .02)
    v['slope'], v['start'], v['wob'] = track(x)
    i0, i1 = int(when(e, .03) * SR), int(when(e, .95) * SR); i1 = max(i1, i0 + int(.02 * SR)); hp = band(X, f, 1200, 16000, N)[:n]
    g = 20 * np.log10(np.sqrt(smooth(hp * hp, 33))[i0:i1:11] + 1e-6)   # 0.25ms ごと
    cnt, low, high = 0, g[0], g[0]
    for z in g:                                                         # 4dB 以上の谷と山を1つぶと数える
        low = min(low, z)
        if z - low > 4: high = max(high, z)
        if z - low > 4 and high - z > 4: cnt += 1; low = high = z
    v['grain'] = np.log10(1 + cnt / ((i1 - i0) / SR)); m = 10 ** (g / 20)
    v['crest'] = float(np.log2(m.max() / (m.mean() + 1e-9))); v['rough'] = float(np.std(g - smooth(np.pad(g, 20, 'edge'), 41)[20:-20][:len(g)]))
    v['cyc'] = v['t20'] + v['cent'] * np.log10(2)
    for i, (l, h) in enumerate(BANDS): v['b%d' % i] = max(-40., 10 * np.log10(P[(f >= l) & (f < h)].sum() / tot + 1e-9))
    return np.array([float(v[k]) for k in NAMES])
