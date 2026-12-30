# Synthesises every recorded-like sound of p08 from scratch (no external material) and packs three MP3 sprites.
#   python tools/gen_audio.py            -> assets/audio/{inst,sfx,amb}.mp3 + bank.json
# Physical / modal models: strings and bells are sums of decaying modes, voices are source x formants,
# water is van den Doel's bubble model, creaks are stick-slip pulses through wooden resonances.
import numpy as np, json, os, subprocess, sys, wave
from scipy.signal import butter, sosfilt, sosfiltfilt, lfilter
SR = 44100; R = np.random.default_rng(20261230)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'audio')
TMP = os.environ.get('P08_TMP', '/tmp')
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
T = lambda s: np.arange(int(s * SR)) / SR
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, min(hi, SR * .49)], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def noise(n): return R.standard_normal(n)
def onset(x, ms):
    n = max(2, int(ms * SR / 1000)); x = x.copy(); x[:n] *= .5 - .5 * np.cos(np.pi * np.arange(n) / n); return x
def tail(x, s):
    n = min(len(x), int(s * SR)); x = x.copy(); x[-n:] *= (.5 + .5 * np.cos(np.pi * np.arange(n) / n)); return x
def norm(x, p=.8): x = x - x.mean() if abs(x.mean()) > 1e-4 else x; return x * (p / np.abs(x).max())
def modal(fs, amps, t60, dur, ph=None):
    t = T(dur); y = np.zeros(len(t))
    for i, (f, a, d) in enumerate(zip(fs, amps, t60)):
        if f < SR * .45 and a: y += a * np.sin(2 * np.pi * f * t + (0 if ph is None else ph[i])) * 10 ** (-3 * t / d)
    return y
def smooth_rand(n, rate, looped=False):          # slow random curve, ~unit variance
    k = max(4, int(n / SR * rate) + (0 if looped else 3)); v = R.standard_normal(k)
    x = np.arange(n) / n * (k if looped else k - 3)
    i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f)
    return v[i % k] * (1 - f) + v[(i + 1) % k] * f
def add(y, x, at, wrap=False):
    i = int(at * SR)
    if wrap: np.add.at(y, (i + np.arange(len(x))) % len(y), x)
    else:
        n = min(len(x), len(y) - i)
        if n > 0: y[i:i + n] += x[:n]

# ---------- instruments ----------
def harp(m, dur=2.8, soft=1.0):
    f0 = hz(m); K = int(min(42, 9000 / f0)); k = np.arange(1, K + 1); B = 7e-5
    f = k * f0 * np.sqrt(1 + B * k * k); fc = 2300 * soft * (f0 / 300) ** .25
    a = np.abs(np.sin(np.pi * k * .41)) / k ** 1.15 * np.exp(-(f / fc / 1.6) ** 1.3) + 1e-5
    t1 = 5.2 * (147 / f0) ** .42; d = t1 / (1 + .30 * (k - 1) + .012 * (k - 1) ** 2)
    ph = R.uniform(-.4, .4, K)
    y = .66 * modal(f * 1.00025, a, d, dur, ph) + .34 * modal(f * .9996, a, d * .42, dur, ph)
    board = modal([104, 176, 233, 318, 447, 640], [.5, 1, .8, .7, .4, .25], [.20, .20, .17, .14, .10, .08], dur, R.uniform(0, 6, 6))
    y += .035 * board + np.pad(bp(noise(int(.012 * SR)) * np.hanning(int(.012 * SR)), 700, 2600), (0, len(y) - int(.012 * SR))) * .03
    return norm(tail(onset(y, 2.2), 1.0))
def body(f, peaks, roll):
    g = np.full_like(f, .25, float)
    for c, q, h in peaks: g += h / (1 + ((f - c) / (c / q)) ** 2)
    return g / (1 + (f / roll) ** 2)
def low(m, dur=2.7):                              # bass and cello leaning on the bow, with a plucked edge
    f0 = hz(m); K = int(2600 / f0); t = T(dur); y = np.zeros(len(t))
    pk = [(98, 5, .9), (172, 6, 1.0), (245, 7, .8), (390, 6, .6), (620, 6, .35), (950, 5, .2)]
    for p in range(3):
        cents = [-3.5, 0, 3.8][p] + 2.0 * smooth_rand(len(t), 3) + 3.0 * np.sin(2 * np.pi * (4.3 + .3 * p) * t + p) * np.clip((t - .35) / .5, 0, 1)
        ph = 2 * np.pi * np.cumsum(f0 * 2 ** (cents / 1200)) / SR
        for k in range(1, K + 1): y += body(np.array([k * f0]), pk, 750)[0] / k ** .8 * np.sin(k * ph + R.uniform(0, 6)) / 3
    e = np.minimum(1, np.sin(np.minimum(t / .26, 1) * np.pi / 2) ** 2) * (np.where(t < .55, 1, np.exp(-(t - .55) / .75)))
    n = bp(noise(len(t)), 500, 2200) * .012
    y = y / np.abs(y).max() * e + n * e
    k = np.arange(1, int(1800 / f0) + 1); pz = modal(k * f0, np.abs(np.sin(np.pi * k * .3)) / k ** 1.3, 1.7 / (1 + .5 * (k - 1)), dur, R.uniform(-.4, .4, len(k)))
    return norm(tail(onset(y + .55 * pz / np.abs(pz).max(), 5), .5))
def box(m, dur=2.4):                              # comb tooth: cantilever modes 1, 6.27, 17.5 + the wooden case
    f0 = hz(m); d = 2.7 * (700 / f0) ** .35
    y = modal([f0, f0 * 1.0009, 2 * f0, 3 * f0, 6.27 * f0, 17.55 * f0], [.8, .22, .07, .028, .10, .012], [d, d * .55, d * .35, d * .25, .16, .04], dur, R.uniform(-.3, .3, 6))
    y += .05 * modal([236, 405, 690, 1130], [1, .9, .6, .35], [.14, .11, .08, .05], dur, R.uniform(0, 6, 4))
    c = bp(noise(300) * np.hanning(300), 1500, 4200) * .022; y[:300] += c
    return norm(tail(onset(y, 1.4), .8))
def flute(m, dur=3.2):
    f0 = hz(m); t = T(dur); n = len(t); vd = np.clip((t - .45) / 1.0, 0, 1)
    vb = np.sin(2 * np.pi * np.cumsum(4.6 + .25 * smooth_rand(n, 2)) / SR)
    ph = 2 * np.pi * np.cumsum(f0 * 2 ** ((-16 * np.exp(-t / .045) + 6 * vd * vb + 1.6 * smooth_rand(n, 5)) / 1200)) / SR
    env = np.clip(t / .085, 0, 1) ** 1.4 * (.86 + .14 * np.sin(np.pi * np.clip(t / dur, 0, 1)))
    br = (f0 / 400) ** -.35
    A = [1, .30 * br, .19 * br, .05 * br, .032 * br, .012 * br, .008 * br]; y = np.zeros(n)
    for k, a in enumerate(A, 1): y += a * np.sin(k * ph + R.uniform(0, 6)) * (1 + (.05 + .05 * k) * vd * vb) * np.clip(t / (.03 * k), 0, 1)
    w = noise(n); b = np.zeros(n)
    for k in (1, 2, 3): b += bp(w, k * f0 * .93, k * f0 * 1.07, 1) * [0, .55, .4, .25][k]
    b += .10 * bp(w, 900, 4200, 1)
    chiff = np.exp(-((t - .035) / .022) ** 2)
    y = (y + b * (.045 + .16 * chiff)) * env
    return norm(tail(onset(y, 8), .30))
def pad(m, N=2 ** 17):                            # PADsynth: every partial is a narrow band of noise, so the loop is seamless
    f0 = hz(m); fr = np.fft.rfftfreq(N, 1 / SR); S = np.zeros(len(fr))
    pk = [(280, 4, .7), (430, 5, .8), (700, 5, .5), (1150, 5, .32), (2300, 4, .10)]
    for k in range(1, int(5200 / f0) + 1):
        f = k * f0; bw = f * (2 ** (13 / 1200) - 1) * k ** -.12 + .35
        S += k ** -.95 * body(np.array([f]), pk, 1500)[0] * np.exp(-((fr - f) / bw) ** 2) / np.sqrt(bw)
    y = np.fft.irfft(S * np.exp(2j * np.pi * R.uniform(0, 1, len(fr))), N)
    return norm(y, .8)
def smallbell(m, dur=3.2):
    f0 = hz(m)
    y = modal([f0, f0 * 1.0011, 2.01 * f0, 2.98 * f0, 4.12 * f0, 5.40 * f0, 8.2 * f0], [.7, .3, .13, .22, .05, .05, .01], [3.6, 3.0, 2.2, 1.5, .8, .45, .15], dur, R.uniform(-.3, .3, 7))
    return norm(tail(onset(y, 2.5), 1.0))
def towerbell(m, dur=8.0):                        # strike note D3; hum, prime, tierce, quint, nominal ... each a slightly split pair
    s = hz(m); rat = [.5, 1, 1.2, 1.5, 2, 2.52, 2.67, 3.01, 4.17, 5.43, 6.80, 8.2]
    amp = [.55, .62, .70, .22, 1.0, .20, .26, .40, .24, .12, .06, .02]; d = [14, 9, 9.5, 5, 6, 3.2, 3, 3.4, 2.2, 1.4, .9, .5]
    y = np.zeros(int(dur * SR))
    for r, a, q in zip(rat, amp, d):
        b = R.uniform(.25, .7) / 2; y += modal([r * s - b * .6, r * s + b * .4], [.6 * a, .4 * a], [q, q * .9], dur, R.uniform(-.5, .5, 2))
    y[:int(.05 * SR)] += bp(noise(int(.05 * SR)), 300, 1800) * np.exp(-T(.05) / .012) * .25
    return norm(tail(lp(onset(y, 3), 3600, 1), 2.5))

# ---------- water ----------
def bubble(f, amp, xi=.06):
    d = .043 * f + .0014 * f ** 1.5; dur = min(.35, 7 / d); t = T(dur)
    return amp * onset(np.sin(2 * np.pi * f * (t + .5 * xi * d * t * t)) * np.exp(-d * t * .55), .8)
def bubbles(y, n, t0, t1, flo, fhi, amp, wrap=False, shape=None):
    for _ in range(n):
        u = R.uniform() if shape is None else R.beta(*shape); f = flo * (fhi / flo) ** R.beta(1.3, 1.9)
        add(y, bubble(f, amp * R.uniform(.2, 1) ** 2 * (flo / f) ** .35, R.uniform(.0, .12)), t0 + (t1 - t0) * u, wrap)
def slosh(dur, lo, hi, up=.3, hiss=0):
    n = int(dur * SR); t = T(dur); u = t / dur; e = np.where(u < up, np.sin(u / up * np.pi / 2) ** 2, np.exp(-(u - up) * 4.2) * (1 - np.clip((u - .8) / .2, 0, 1) ** 2))
    y = bp(noise(n), lo, hi, 1) * e * (1 + .35 * smooth_rand(n, 18))
    if hiss: y += bp(noise(n), 1500, 5200, 1) * e ** 1.5 * hiss
    return onset(lp(y, 3400), 15)

# ---------- wood, iron, stone ----------
def reson(x, fs, t60, amps):
    y = np.zeros(len(x))
    for f, d, a in zip(fs, t60, amps):
        r = 10 ** (-3 / (d * SR)); w = 2 * np.pi * f / SR; y += a * lfilter([np.sin(w)], [1, -2 * r * np.cos(w), r * r], x)
    return y
def creak(dur, r0, r1, r2, fs, t60=.03, jit=.18):
    n = int(dur * SR); x = np.zeros(n + 2000); t = .02
    while t < dur - .05:
        u = t / dur; r = (r0 + (r1 - r0) * min(1, u * 2)) if u < .5 else r1 + (r2 - r1) * (u - .5) * 2
        e = np.sin(np.pi * min(1, u * 1.05)) ** .6 * R.uniform(.5, 1); i = int(t * SR); w = int(R.uniform(12, 34)); x[i:i + w] += e * np.hanning(w) / w ** .5
        t += max(.004, (1 + jit * R.standard_normal()) / r)
    x = x[:n]; a = 1 / (1 + np.arange(len(fs)) * .45)
    y = reson(x, fs, [t60 * R.uniform(.7, 1.3) for _ in fs], a * R.uniform(.7, 1.2, len(fs)))
    return tail(onset(y + .15 * lp(noise(n) * lp(np.abs(y), 30), 1400), 5), .08)
def knock(fs, t60, amps, dur, click=.3, cl=(500, 2500)):
    y = modal(fs, amps, t60, dur, R.uniform(-.5, .5, len(fs))); k = int(.006 * SR); y[:k] += bp(noise(k) * np.hanning(k), *cl) * click; return onset(y, 1.2)
def step(kind):
    y = np.zeros(int(.36 * SR)); j = lambda: R.uniform(.92, 1.08); gap = R.uniform(.055, .085)
    for a, at in ((1, .004), (R.uniform(.35, .6), .004 + gap)):       # heel, then the ball of the foot
        if kind == 'wood':
            s = j(); h = knock([118 * s, 205 * s, 318 * s, 470 * s, 760 * s], [.16, .13, .09, .06, .035], [1, .9, .55, .4, .18], .28, .12, (400, 1500))
        elif kind == 'stone':
            s = j(); h = .42 * knock([104 * s, 182 * s], [.055, .05], [.8, .7], .28, 0) + 1.0 * knock([330 * s, 610 * s], [.035, .024], [.55, .5], .28, 0) + .8 * knock([640 * s, 980 * s, 1490 * s, 2150 * s], [.022, .018, .013, .009], [.6, .6, .4, .22], .28, .5, (500, 2600))
        else:
            s = j(); h = .42 * knock([98 * s, 170 * s], [.06, .05], [.8, .7], .28, 0) + .75 * knock([290 * s, 480 * s], [.03, .02], [.5, .5], .28, 0) + .55 * knock([480 * s, 820 * s, 1300 * s], [.02, .016, .012], [.6, .5, .3], .28, .5, (400, 2000))
        add(y, h * a, at)
    if kind == 'stone':                                              # the thinnest film of water under the sole
        w = np.zeros(len(y)); bubbles(w, 5, .02, .16, 900, 2600, .05); y += w + np.pad(slosh(.16, 700, 2600, .2) * .035, (int(.03 * SR), len(y)))[:len(y)]
    if kind == 'rock':
        for _ in range(16): g = bp(noise(260) * np.hanning(260), 900, 3400) * R.uniform(.03, .12); add(y, g, R.uniform(.0, .17))
    if kind == 'wood' and R.uniform() < .5: add(y, creak(.2, 40, 55, 40, [410, 690, 1020], .02) * .10, .05)
    return norm(tail(y, .08))

# ---------- voices ----------
def formant_gain(f, F, BW):
    g = np.ones_like(f)
    for i in range(len(F)): fc, b = F[i], BW[i]; g = g * (fc * fc) / np.sqrt((fc * fc - f * f) ** 2 + (b * f) ** 2)
    return g
def voice(f0, F, amp, breath=.05, tilt=1.15, rough=0, fmax=5200):
    """additive source x moving formants. f0,amp: arrays, F: list of formant arrays"""
    n = len(f0); ph = 2 * np.pi * np.cumsum(f0) / SR; y = np.zeros(n); BW = [70, 95, 140, 220]
    dec = 64; idx = np.arange(0, n + dec, dec).clip(0, n - 1); xs = np.arange(n)
    Fd = [f[idx] for f in F]; fd = f0[idx]
    for k in range(1, int(fmax / f0.min()) + 1):
        g = formant_gain(k * fd, Fd, BW) * k ** -tilt * (k * fd < fmax) * np.clip((fmax - k * fd) / 800, 0, 1)
        y += np.interp(xs, idx, g) * np.sin(k * ph + 1.7 * k * k * .01)
    if rough: y *= 1 + rough * lp(noise(n), 60) / .05
    if breath:
        w = noise(n); b = sum(bp(w, max(120, f.mean() * .85), f.mean() * 1.15, 1) * a for f, a in zip(F[:3], (.5, .5, .3)))
        y = y / (np.abs(y).max() + 1e-9) + breath * b
    return y * amp
VOW = dict(a=(760, 1250, 2500), o=(480, 860, 2400), u=(340, 1050, 2250), e=(470, 1900, 2550), i=(300, 2150, 2900), m=(250, 1000, 2100))
#        f0  tract breath tilt rough shake
PEOPLE = dict(fisher=(112, .96, .16, 1.05, .10, 0), granny=(208, 1.13, .12, 1.25, .02, 5.5), bridge=(92, .90, .06, 1.10, .04, 0),
    baker=(158, 1.03, .05, .95, 0, 0), child=(318, 1.38, .06, 1.15, 0, 0), clock=(131, 1.01, .03, .85, 0, 0), flower=(238, 1.17, .20, 1.35, 0, 0),
    ferry=(118, .97, .13, 1.0, .12, 0), light=(100, .95, .22, 1.35, .03, 2.5), sailor=(140, 1.0, .07, .95, .03, 0))
SYL = [('m', 'o'), ('n', 'a'), ('w', 'e'), ('b', 'u'), ('l', 'o')]
def syll(who, c, v):
    f, tr, br, ti, ro, sh = PEOPLE[who]; d = .25 if who in ('child', 'baker', 'clock', 'sailor') else .30; t = T(d); u = t / d; n = len(t)
    V = np.array(VOW[v]) * tr; C = np.array(dict(m=VOW['m'], n=(270, 1500, 2500), w=(300, 700, 2200), b=(230, 800, 2200), l=(350, 1300, 2700))[c]) * tr
    on = dict(m=.055, n=.05, w=.05, b=.018, l=.045)[c]; s = 1 / (1 + np.exp(-(t - on) / .011)); F = [C[i] + (V[i] - C[i]) * s for i in range(3)] + [np.full(n, 3500 * tr)]
    a = (dict(m=.42, n=.42, w=.4, b=.12, l=.45)[c] * (1 - s) + s) * np.clip(t / .014, 0, 1) * np.cos(np.clip((u - .45) / .55, 0, 1) * np.pi / 2) ** 1.3
    f0 = f * (1 + .05 * np.sin(np.pi * u) - .05 * u) * (1 + (.018 if sh else .003) * np.sin(2 * np.pi * max(sh, 3) * t + R.uniform(0, 6)))
    return norm(lp(tail(onset(voice(f0, F, a, br, ti, ro), 6), .03), 4800, 1))
def cat(kind):
    d = [.62, .50, .42][kind]; t = T(d); u = t / d; X = lambda *p: np.interp(u, np.linspace(0, 1, len(p)), p)
    if kind == 2:                                                    # "mrrp": a short rolled greeting
        f0 = X(330, 380, 470, 560, 540); a = np.sin(np.pi * u ** .8) ** 1.1 * (1 - .55 * (u < .6) * (.5 + .5 * np.sin(2 * np.pi * 27 * t))); F = [X(420, 480, 700, 760), X(1500, 1700, 2100, 1900), X(3200, 3300, 3400)]
    else:
        f0 = X(*[(520, 640, 690, 640, 540, 450), (560, 700, 760, 690, 600, 520)][kind]) * (1 + .006 * np.sin(2 * np.pi * 7 * t)); a = np.clip(u / .16, 0, 1) ** 1.2 * np.cos(np.clip((u - .42) / .58, 0, 1) * np.pi / 2) ** 1.2
        F = [X(420, 700, 1050, 980, 700, 480), X(2700, 2500, 1950, 1700, 1300, 1050), X(3700, 3600, 3500, 3400, 3200, 3100)]
    F.append(np.full(len(t), 4900.)); return norm(lp(tail(onset(voice(f0, [np.asarray(x) for x in F], a, .05, 1.35, 0, 6000), 12), .05), 3800, 1))
def gull(kind):
    y = np.zeros(int(1.75 * SR)); at = .02; c = [4, 3][kind]
    for i in range(c):
        d = [.40, .52][kind] * (1 - .10 * i); t = T(d); u = t / d; p = [1.0, .97][kind] * (1 - .035 * i)
        f0 = np.interp(u, [0, .12, .35, .7, 1], [820, 1180, 1240, 1080, 830]) * p * (1 + .012 * np.sin(2 * np.pi * 23 * t))
        F = [np.full(len(t), 1250.), np.interp(u, [0, .3, 1], [2300, 2700, 2100]), np.full(len(t), 3900.), np.full(len(t), 5200.)]
        add(y, voice(f0, F, np.sin(np.pi * u ** .7) ** .9 * (.95 - .14 * i), .10, 1.2, .05, 5200), at); at += d * [.93, 1.05][kind]
    return norm(tail(lp(y, 2600, 1), .1))

# ---------- the list ----------
def build():
    I, S, A = [], [], []                        # (name, samples, {meta})
    for m in range(50, 83, 4): I.append((f'harp{m}', harp(m), dict(m=m)))
    for m in (38, 43, 48, 53): I.append((f'low{m}', low(m), dict(m=m)))
    for m in (69, 74, 79, 84): I.append((f'box{m}', box(m), dict(m=m)))
    for m in (62, 67, 72, 77, 82): I.append((f'flute{m}', flute(m), dict(m=m)))
    for m in (52, 58, 64, 70): I.append((f'pad{m}', pad(m), dict(m=m, loop=1)))
    for m in (74, 81): I.append((f'bell{m}', smallbell(m), dict(m=m)))
    I.append(('tower50', towerbell(50), dict(m=50)))
    # moon drop: a glass rim (1 : 2.32 : 4.25) struck by one bubble
    for m in (74, 81):
        f = hz(m); y = modal([f, f * 1.0013, 2.32 * f, 4.25 * f], [.75, .25, .16, .05], [1.3, 1.1, .5, .2], 1.3, [0, .2, 0, 0]); b = bubble(f * .5, .5, .10); y[:len(b)] += b * .8
        S.append((f'drop{m}', norm(tail(onset(y, 2), .5)), dict(m=m)))
    # a lamp takes: soft breath of flame, then the glass chimney answers
    for m in (67, 76):
        f = hz(m); y = modal([f, f * .999, 2 * f, 2.76 * f, 5.4 * f], [.8, .2, .12, .10, .02], [.95, .7, .4, .28, .08], .95, [0] * 5); y = np.concatenate([np.zeros(int(.012 * SR)), y])[:len(y)]
        fl = bp(noise(int(.16 * SR)), 260, 1300, 1) * np.sin(np.pi * np.linspace(0, 1, int(.16 * SR)) ** .5) ** 2; y[:len(fl)] += .16 * fl
        S.append((f'light{m}', norm(tail(onset(y, 2), .4)), dict(m=m)))
    y = np.zeros(int(1.8 * SR)); bubbles(y, 170, .0, 1.35, 480, 2600, .55, shape=(1.4, 1.6)); u = T(1.8)
    for i, m in enumerate((74, 77, 79, 81, 84, 86, 89)): add(y, modal([hz(m), 2.32 * hz(m)], [.2, .03], [.8, .3], .9) * onset(np.ones(int(.9 * SR)), 25), .10 + i * .17)
    S.append(('pour', norm(tail(y, .4)), {}))
    for k in range(2):
        y = np.zeros(int(1.7 * SR)); y[:int(.05 * SR)] += .6 * knock([330, 610, 980, 1720], [.04, .03, .03, .05], [1, .8, .5, .35], .05) * .7
        add(y, norm(creak(1.25, [16, 21][k], [44, 36][k], [20, 27][k], np.array([370, 640, 905, 1330, 1880]) * [1, 1.12][k], .032), .75), .09)
        add(y, knock([138, 225, 390], [.13, .1, .06], [1, .7, .4], .2, .1) * .45, 1.36); S.append((f'door{k}', norm(tail(y, .12)), {}))
    for s in ('stone', 'wood', 'rock'):
        for k in range(4): S.append((f'{s}{k}', step(s), {}))
    y = np.zeros(int(2.9 * SR)); add(y, slosh(2.7, 260, 1500, .28, .18), .0); y /= np.abs(y).max(); bubbles(y, 90, .3, 2.4, 420, 1900, .22, shape=(1.6, 2.2)); S.append(('swish', norm(tail(y, .5)), {}))
    y = np.zeros(int(1.6 * SR))                  # chain over the drum, circular so that it can loop
    for i in range(12):
        at = i * 1.6 / 12 + R.uniform(-.012, .012) + .02
        add(y, knock([285 * R.uniform(.95, 1.05), 520, 840], [.05, .035, .025], [1, .7, .4], .12, .2) * .8, at, True)
        for q in range(3): s = R.uniform(.85, 1.2); add(y, knock([1460 * s, 2230 * s, 3370 * s], [.055, .04, .02], [.5, .34, .14], .12, .06) * R.uniform(.12, .32), at + R.uniform(.01, .09), True)
    S.append(('chain', norm(lp(y, 4200, 1)), dict(loop=1)))
    for k in range(2): S.append((f'groan{k}', norm(creak(1.7, [17, 24][k], [46, 38][k], [20, 17][k], np.array([172, 268, 395, 610, 905]) * [1, .9][k], .06, .12)), {}))
    y = np.zeros(int(1.7 * SR)); add(y, knock([46, 68, 103, 158, 236, 340], [.55, .45, .33, .22, .15, .1], [1, 1, .9, .7, .5, .3], 1.2, .8, (150, 900)), .0)
    for at, g in ((.17, .34), (.29, .15)): add(y, knock([72, 118, 190, 330, 520], [.2, .2, .15, .1, .06], [1, .9, .7, .5, .3], .4, .3, (200, 1200)) * g, at)
    for q in range(9): s = R.uniform(.8, 1.2); add(y, knock([1500 * s, 2300 * s], [.05, .04], [.5, .3], .12, .03) * R.uniform(.02, .07), R.uniform(.03, .6))
    S.append(('thud', norm(tail(y, .5)), {}))
    for k in range(3): S.append((f'cat{k}', cat(k), {}))
    for k in range(2): S.append((f'gull{k}', gull(k), {}))
    y = np.zeros(int(1.25 * SR)); add(y, slosh(.9, 300, 2400, .06, .22) * .5, 0); y /= np.abs(y).max() * 1.4; bubbles(y, 80, .03, .9, 380, 2400, .5, shape=(1.1, 2.6)); S.append(('splash0', norm(tail(y, .3)), {}))
    y = np.zeros(int(.9 * SR)); add(y, bubble(210, .9, .16), .0); add(y, bubble(330, .5, .14), .06); bubbles(y, 16, .04, .55, 420, 1500, .3, shape=(1.1, 2.4)); add(y, slosh(.6, 250, 1300, .12) * .35, .01); S.append(('plop', norm(tail(y, .2)), {}))
    for k, s in enumerate((1, 1.12, .9)): S.append((f'tap{k}', norm(tail(knock([392 * s, 655 * s, 1010 * s, 1640 * s], [.085, .055, .035, .02], [1, .5, .28, .1], .2, .10, (500, 1800)), .06)), {}))
    for k in range(2):                           # oar: the oarlock leans, the blade enters, pulls, drips
        y = np.zeros(int(2.0 * SR)); add(y, norm(creak(.5, 17, 30, 20, np.array([240, 395, 610, 930]) * (1 + .08 * k), .04), .32), .0); add(y, bubble(240 + 40 * k, .4, .15), .30)
        s = slosh(1.1, 260, 1500, .3, .08); add(y, s / np.abs(s).max() * .6, .34); bubbles(y, 34, .35, 1.2, 420, 1700, .25); bubbles(y, 9, 1.2, 1.8, 800, 2400, .16); S.append((f'oar{k}', norm(tail(y, .2)), {}))
    for w in PEOPLE:
        for i, (c, v) in enumerate(SYL): S.append((f'{w}{i}', syll(w, c, v), {}))
    for k, (r, fs) in enumerate((((22, 38, 18), [205, 330, 520, 800]), ((30, 52, 24), [310, 470, 700, 1010]), ((17, 29, 15), [150, 240, 390, 590]))): S.append((f'rope{k}', norm(creak(1.1, *r, fs, .045, .16)), {}))
    # loops: all events are laid on a circle, noise is made periodic in the frequency domain
    def circ_noise(sec, lo, hi, tilt=0):
        n = int(sec * SR); f = np.fft.rfftfreq(n, 1 / SR); g = 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4) / np.sqrt(1 + (f / hi) ** 4) * np.maximum(f, 30.) ** -tilt; y = np.fft.irfft(g * np.exp(2j * np.pi * R.uniform(0, 1, len(f))), n); return y / y.std()
    n = 12; y = np.zeros(n * SR)                 # small waves against the quay wall
    for i in range(6): at = i * 2 + R.uniform(-.45, .45); g = R.uniform(.55, 1); s = slosh(R.uniform(1.5, 2.2), 220, R.uniform(1000, 1500), R.uniform(.22, .38), .10); add(y, s / np.abs(s).max() * .5 * g, at, True); bubbles(y, int(26 * g), at + .3, at + 1.7, 380, 1700, .22 * g, True, (1.3, 2.3))
    A.append(('quay', norm(y + .010 * circ_noise(n, 200, 900, .3) * 1), dict(loop=1)))
    n = 11; y = np.zeros(n * SR)                 # under the pier: hollow glops between the posts
    for i in range(9): at = i * n / 9 + R.uniform(-.35, .35); g = R.uniform(.4, 1); [add(y, bubble(R.uniform(150, 420), R.uniform(.2, .6) * g, R.uniform(.08, .2)), at + R.uniform(0, .5), True) for _ in range(R.integers(2, 5))]; s = slosh(1.2, 160, 800, .3); add(y, s / np.abs(s).max() * .28 * g, at, True); bubbles(y, 8, at, at + .9, 400, 1300, .12 * g, True)
    for i in range(3): add(y, knock([132, 214, 330], [.18, .14, .09], [1, .7, .4], .4, .05) * R.uniform(.10, .2), i * n / 3 + R.uniform(0, 2.5), True)
    A.append(('pier', norm(y), dict(loop=1)))
    n = 13; m = n * SR; sw = .5 + .5 * np.sin(2 * np.pi * np.arange(m) / m * 2 - 1) ; sw2 = .5 + .5 * np.sin(2 * np.pi * np.arange(m) / m * 3 + 2)
    A.append(('surf', norm(circ_noise(n, 90, 420, .5) * (.35 + .65 * sw ** 1.5) + .22 * circ_noise(n, 500, 1500, .4) * sw2 ** 2.2), dict(loop=1)))
    w = circ_noise(9, 160, 420, .4) * (.55 + .30 * smooth_rand(9 * SR, .9, True).clip(-1.4, 1.6)) + .30 * circ_noise(9, 520, 760, .2) * (.4 + .4 * smooth_rand(9 * SR, .7, True)).clip(0, 1.4); A.append(('wind', norm(w), dict(loop=1)))
    y = np.zeros(6 * SR); bubbles(y, 900, 0, 6, 650, 3000, .5, True); y = y / y.std() + .55 * circ_noise(6, 700, 2600, .25); A.append(('fount', norm(y), dict(loop=1)))
    return dict(inst=I, sfx=S, amb=A)
def pack(name, items, rate, kbps, bank):
    GAP = .06; WR = .10; out = [np.zeros(int(.1 * SR))]; pulse = np.exp(-(np.arange(-60, 61) / 9.) ** 2) * .9; out.append(pulse); pos = len(out[0]) + 60; org = pos; cur = len(out[0]) + 121; g = np.zeros(int(.35 * SR)); out.append(g); cur += len(g); ent = {}
    for nm, x, meta in items:
        if meta.get('loop'): w = int(WR * SR); y = np.concatenate([x[-w:], x, x[:w]]); st = cur + w
        else: y = x; st = cur
        e = dict(s=name, t=round((st - org) / SR, 6), d=round(len(x) / SR, 6), **{k: v for k, v in meta.items()}); ent[nm] = e
        out += [y, np.zeros(int(GAP * SR))]; cur += len(y) + int(GAP * SR)
    y = np.concatenate(out); wav = os.path.join(TMP, f'{name}.wav')
    with wave.open(wav, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(y, -1, 1) * 32767 + R.uniform(-.5, .5, len(y))).astype('<i2').tobytes())
    mp3 = os.path.join(OUT, f'{name}.mp3'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', str(rate), '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-abr', '1', '-map_metadata', '-1', mp3], check=True)
    bank['clips'].update(ent); print(name, f'{len(y) / SR:.1f}s', os.path.getsize(mp3) // 1024, 'KB', len(items), 'clips')
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); bank = dict(files=['inst', 'sfx', 'amb'], clips={}); b = build()
    pack('inst', b['inst'], 44100, 56, bank); pack('sfx', b['sfx'], 44100, 56, bank); pack('amb', b['amb'], 32000, 40, bank)
    json.dump(bank, open(os.path.join(OUT, 'bank.json'), 'w'), separators=(',', ':')); print('total', sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) // 1024, 'KB')
