#!/usr/bin/env python3
"""音を全部ここで合成する（録音素材は使わない）。調は D の五音階で統一し、何を同時に触っても濁らない。
  python3 tools/sound.py [sfx|day|nightm|amb]   → dist/assets/snd/*.mp3"""
import sys, os, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt, sosfiltfilt
SR = 44100; OUT = os.path.join(os.path.dirname(__file__), '..', 'dist', 'assets', 'snd'); os.makedirs(OUT, exist_ok=True); R = np.random.default_rng(7)
D4 = 293.665; hz = lambda n: D4 * 2 ** (n / 12); T = lambda d: np.arange(int(SR * d)) / SR
PENT = [0, 2, 4, 7, 9]; pt = lambda i: hz(PENT[i % 5] + 12 * (i // 5))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, min(hi, SR * .49)], 'band', fs=SR, output='sos'), x)
def lpf(x, f, o=2): return sosfilt(butter(o, f, fs=SR, output='sos'), x)
def hpf(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def noise(d): return R.standard_normal(int(SR * d))
def fade(x, a=.004, r=.02):
    n, m = max(2, int(a * SR)), max(2, int(r * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
class S(np.ndarray):  # 長さの違う音どうしも、そのまま足せる
    def __add__(a, b):
        if isinstance(b, np.ndarray) and b.shape != a.shape: n = max(len(a), len(b)); return (np.pad(np.asarray(a), (0, n - len(a))) + np.pad(np.asarray(b), (0, n - len(b)))).view(S)
        return np.ndarray.__add__(a, b)
def tone(f, d, parts, a=.002, det=0.):  # parts: (倍率, 強さ, 減衰秒)
    t = T(d); x = np.zeros_like(t)
    for m, g, dc in parts: x += g * np.sin(2 * np.pi * f * m * (1 + det * R.normal()) * t + R.uniform(0, 6.28)) * np.exp(-t / dc)
    return fade(x * np.minimum(1, t / a), .0005, .02).view(S)
celesta = lambda f, d=2.2, v=1: v * (tone(f, d, [(1, 1, .75), (2.0, .16, .5), (4.02, .22, .22), (6.8, .05, .08), (10.1, .03, .04)]))
glassy = lambda f, d=2.6, v=1: v * tone(f, d, [(1, 1, .9), (2.76, .35, .55), (5.4, .18, .25), (8.93, .08, .12)])
bigbell = lambda f, d=5, v=1: v * tone(f, d, [(.5, .5, 2.6), (1, 1, 1.9), (1.19, .45, 1.3), (1.5, .3, 1.0), (2, .5, .9), (2.52, .25, .6), (3.0, .2, .45), (4.2, .15, .3), (5.4, .08, .18)], det=.0008)
def harp(f, d=2.4, v=1, br=.5):  # はじいた弦
    n = int(SR / f); b = lpf(R.uniform(-1, 1, n * 3), min(9000, 1200 + 6500 * br))[-n:]; b -= b.mean(); N = int(SR * d); y = np.zeros(N); y[:n] = b; dec = .9965 if f < 500 else .994
    for k in range(n, N, n): m = min(n, N - k); s = y[k - n:k]; y[k:k + m] = (dec * (.52 * s + .48 * np.roll(s, 1)))[:m]
    return fade(v * y / (np.abs(y).max() + 1e-6) * .8, .001, .1).view(S)
def flute(f, d, v=1):
    t = T(d); vib = 1 + .0045 * np.sin(2 * np.pi * 4.9 * t) * np.clip((t - .18) / .3, 0, 1); ph = 2 * np.pi * np.cumsum(f * vib) / SR; e = np.minimum(1, t / .07) * np.minimum(1, (d - t) / .12)
    return v * e * (np.sin(ph) + .22 * np.sin(2 * ph) + .07 * np.sin(3 * ph) + .035 * bp(noise(d), f * .9, f * 3.5) * 1.0)
def pad(f, d, v=1, a=1.2, r=1.6):
    t = T(d); e = np.minimum(1, t / a) * np.minimum(1, (d - t) / r); x = 0
    for q in (-.004, -.0015, .0018, .0042): x = x + np.sin(2 * np.pi * f * (1 + q) * t + R.uniform(0, 6)) + .30 * np.sin(4 * np.pi * f * (1 + q) * t) + .10 * np.sin(6 * np.pi * f * (1 - q) * t)
    return v * e * x / 4 * (1 + .08 * np.sin(2 * np.pi * .21 * t))
def irs(dec=1.8, d=2.6, hi=6500):
    t = T(d); return [hpf(lpf(R.standard_normal(len(t)) * np.exp(-t / dec * 3.2) * np.minimum(1, t / .012), hi), 180) for _ in 'LR']
def verb(x, wet=.28, dec=1.6, d=2.2, hi=6500, circ=False):
    x = np.atleast_2d(np.asarray(x)); x = np.vstack([x, x]) if x.shape[0] == 1 else x; h = irs(dec, d, hi); out = []
    for c in (0, 1):
        w = fftconvolve(x[c], h[c]); w *= wet / np.sqrt(np.sum(h[c] ** 2)); n = x.shape[1]
        if circ: y = x[c] + w[:n]; y[:len(w) - n] += w[n:]
        else: y = np.zeros(len(w)); y[:n] += x[c]; y += w
        out.append(y)
    return np.array(out)
def put(b, x, at, g=1, pan=0., wrap=False):
    x = np.asarray(x); i = int(at * SR); L, Rr = np.cos((pan + 1) * np.pi / 4) * 1.41, np.sin((pan + 1) * np.pi / 4) * 1.41; N = b.shape[1]
    if wrap:
        idx = (i + np.arange(len(x))) % N; np.add.at(b[0], idx, x * g * L); np.add.at(b[1], idx, x * g * Rr)
    else: m = min(len(x), N - i); b[0, i:i + m] += x[:m] * g * L; b[1, i:i + m] += x[:m] * g * Rr
def save(name, x, peak=.7, rate='72k', mono=True, trim=True):
    x = np.atleast_2d(x)
    if trim: e = np.abs(x).max(0) > 2.5e-3 * np.abs(x).max(); x = x[:, :min(x.shape[1], np.nonzero(e)[0][-1] + 800)]; x = np.array([fade(c, .0008, .03) for c in x])
    if mono: x = x.mean(0, keepdims=True)
    x = x * peak / (np.abs(x).max() + 1e-9); pcm = (np.clip(x.T, -1, 1) * 32000).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', str(x.shape[0]), '-i', '-', '-b:a', rate, os.path.join(OUT, name + '.mp3')], input=pcm, check=True)
B = lambda d: np.zeros((2, int(SR * d)))
def seq(notes, d, inst=celesta, wet=.3):
    b = B(d)
    for at, f, g in notes: put(b, inst(f), at, g, R.uniform(-.4, .4))
    return verb(b, wet)
def sfx():
    J = {}
    J['wake'] = lambda: seq([(0, pt(10), .5), (.09, pt(12), .6), (.18, pt(13), .7), (.30, pt(15), 1), (.44, pt(17), .45)], 1.6)
    def tick(): x = harp(pt(8), .35, .8, .3); return verb(x, .10, .5, .6)
    J['tick'] = tick
    def gear():
        b = B(2.2)
        for k in range(11): put(b, fade(bp(noise(.03), 1500, 5200) * np.exp(-T(.03) * 160), .0005, .005), .02 + .10 * k * (1 + .035 * k), .55 - .03 * k)
        put(b, pad(hz(-12), 1.8, .5, .2, 1.2), 0, .45); put(b, glassy(pt(5), 1.6), .12, .35); put(b, glassy(pt(7), 1.6), .42, .3); return verb(b, .25)
    J['gear'] = gear
    J['ready'] = lambda: seq([(0, pt(5), .8), (.16, pt(7), .8), (.32, pt(8), .8), (.48, pt(10), 1), (.80, pt(12), .7)], 2.0, lambda f: harp(f, 1.6) + .5 * celesta(f, 1.6))
    def fly():
        t = T(1.35); f = pt(8) * 2 ** (np.clip(t / 1.2, 0, 1) ** 1.4 * 1.0); ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) * .35 * np.sin(np.pi * np.clip(t / 1.35, 0, 1)); x += .25 * bp(noise(1.35), 2500, 9000) * np.sin(np.pi * t / 1.35) ** 2 * .5
        b = B(1.5); put(b, x, 0)
        for k in range(8): put(b, celesta(pt(12 + k % 5), .6, .3), .1 + .13 * k, .5, R.uniform(-.6, .6))
        return verb(b, .35)
    J['fly'] = fly
    def lamp(): b = B(2.4); [put(b, celesta(hz(n), 2.2) + .4 * harp(hz(n), 1.8), t, g, p) for n, t, g, p in ((0, 0, .9, 0), (7, .03, .5, -.3), (12, .10, .8, .3), (16, .19, .45, 0))]; put(b, bp(noise(.5), 300, 1800) * np.exp(-T(.5) * 9), 0, .15); return verb(b, .35)
    J['lamp'] = lamp
    J['glass'] = lambda: verb(glassy(pt(9), 1.2) + .3 * fade(bp(noise(1.2), 3000, 9000) * np.exp(-T(1.2) * 90)), .2)
    def brass(): b = B(1.4); [put(b, tone(190 * m, .5, [(1, 1, .09), (2.7, .5, .06), (5.1, .3, .03)]), t, g) for m, t, g in ((1, 0, .8), (1.3, .16, .6), (1.05, .30, .7), (1.7, .52, .5))]; put(b, glassy(pt(7), 1.2), .56, .4); return verb(b, .2)
    J['brass'] = brass
    J['note'] = lambda: verb(celesta(hz(12), 2.0) + .35 * harp(hz(12), 1.6), .35)
    for i, ns in enumerate(([0, 4, 7, 12, 16, 19, 24], [7, 12, 14, 19, 16, 21, 24], [-5, 0, 7, 9, 12, 16, 19, 24])):
        def cons(ns=ns):
            b = B(5.6)
            for k, n in enumerate(ns): put(b, celesta(hz(n), 2.6) + .5 * harp(hz(n), 2.4), .19 * k, .75, -.6 + 1.2 * k / len(ns))
            for n in (ns[0], ns[2], ns[3]): put(b, pad(hz(n), 5.2, .4, .9, 2.2), .1, .5)
            put(b, flute(hz(ns[-2]), 1.2, .3), 1.55); put(b, flute(hz(ns[-1]), 2.0, .32), 2.55); return verb(b, .4, 2.2, 3)
        J['const%d' % i] = cons
    def meteor():
        d = 3.2; t = T(d); e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2; f = pt(15) * 2 ** (-t / d * 1.0); x = .22 * e * np.sin(2 * np.pi * np.cumsum(f) / SR) + .10 * e * bp(noise(d), 3000, 10000); b = B(d); put(b, x, 0)
        for k in range(14): put(b, celesta(pt(17 - k // 2 + k % 2), .7, .3), .25 + .17 * k, .5, -.7 + k / 10)
        return verb(b, .5, 2.4, 3)
    J['meteor'] = meteor
    def wish(): b = B(3.6); [put(b, pad(hz(n), 3.4, .4, .5, 1.8), 0, .6) for n in (0, 7, 12, 16)]; [put(b, harp(hz(n), 2.4), .13 * k, .6, -.5 + .1 * k) for k, n in enumerate((0, 4, 7, 9, 12, 16, 19, 24))]; return verb(b, .4, 2.2, 3)
    J['wish'] = wish
    def drops(n, d, lo, hi, g=.5):
        b = B(d)
        for k in range(n):
            f = R.uniform(lo, hi); q = R.uniform(.03, .08); t = T(q); put(b, fade(np.sin(2 * np.pi * (f * t + f * 4 * t * t)) * np.exp(-t * 45), .001, .004), R.uniform(0, 1) ** 1.6 * (d - .3), g * R.uniform(.3, 1), R.uniform(-.6, .6))
        return b
    def splash(): b = drops(46, 1.8, 500, 1900); put(b, bp(noise(1.1), 350, 3800) * np.exp(-T(1.1) * 5) * np.minimum(1, T(1.1) / .02), 0, .32); [put(b, celesta(pt(k), 1.8), .06 * j, .5) for j, k in enumerate((10, 12, 13, 15, 17))]; return verb(b, .35)
    J['splash'] = splash
    J['water'] = lambda: verb(drops(18, .9, 550, 1700) + .0, .22)
    def grow():
        b = B(4.2)
        for k in range(15): put(b, harp(pt(k), 2.0) + .5 * celesta(pt(k + 5), 1.8), .19 * k, .4 + .02 * k, -.6 + .085 * k)
        [put(b, pad(hz(n), 4.0, .4, 1.6, 1.4), 0, .5) for n in (-12, 0, 7, 16)]; return verb(b, .4, 2, 3)
    J['grow'] = grow
    J['bells'] = lambda: seq([(R.uniform(0, .9) if k else 0, pt(R.integers(9, 18)), R.uniform(.3, .8)) for k in range(12)], 1.8, lambda f: glassy(f, 1.4), .4)
    def twirl(): t = T(.9); x = bp(noise(.9), 500, 3200) * np.sin(np.pi * t / .9) ** 2 * (.7 + .3 * np.sin(2 * np.pi * 3 * t)); b = B(1.3); put(b, x, 0, .28); [put(b, celesta(pt(10 + k), .9), .09 * k, .4) for k in range(6)]; return verb(b, .3)
    J['twirl'] = twirl
    def owl():
        b = B(1.5)
        for at, d, f in ((0, .16, 415), (.24, .52, 392)):
            t = T(d); e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** .7; ff = f * (1 + .05 * np.sin(np.pi * t / d)); ph = 2 * np.pi * np.cumsum(ff) / SR; put(b, e * (np.sin(ph) + .16 * np.sin(2 * ph) + .03 * bp(noise(d), 300, 900)), at, .8)
        return verb(b, .3, 1.2, 1.6)
    J['owl'] = owl
    def baa():
        d = .62; t = T(d); f = 470 * (1 - .10 * t / d) * (1 + .030 * np.sin(2 * np.pi * 9.5 * t)); ph = np.cumsum(f) / SR; s = 2 * (ph % 1) - 1; s = lpf(s, 3200); x = 1.2 * bp(s, 620, 1000, 1) + .8 * bp(s, 1500, 2300, 1) + .25 * bp(s, 2700, 3400, 1); return verb(x * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .18) * (.8 + .2 * np.sin(2 * np.pi * 9.5 * t)), .14, .8, 1)
    J['baa'] = baa
    J['crystal'] = lambda: verb(glassy(hz(12), 3.2) + .4 * glassy(hz(24.06), 2.4) + .25 * np.pad(glassy(hz(19), 2.4), (0, int(SR * .8))), .55, 2.8, 3.4)
    def stone(): t = T(1.1); x = tone(196, 1.1, [(1, 1, .16), (2.3, .6, .10), (3.9, .4, .05), (6.1, .2, .03)]) + .4 * bp(noise(1.1), 200, 1400) * np.exp(-t * 30) + .5 * tone(hz(0), 1.1, [(1, 1, .35), (4, .1, .1)]); return verb(x, .25)
    J['stone'] = stone
    def bell(): b = B(5); put(b, bigbell(hz(7), 4.8), 0, .9); put(b, bigbell(hz(7), 4), .82, .5); put(b, bigbell(hz(7), 3.4), 1.62, .28); return verb(b, .3, 2, 3)
    J['bell'] = bell
    def knock(f, d=.4, n=.5): return tone(f, d, [(1, 1, .07), (2.1, .5, .04), (3.4, .3, .02)]) + n * bp(noise(d), 300, 2600) * np.exp(-T(d) * 55)
    def wood(): b = B(.9); [put(b, knock(f, .4), t, g) for f, t, g in ((150, 0, .9), (210, .13, .6), (135, .30, .7))]; return verb(b, .15, .8, 1)
    J['wood'] = wood
    def chest(): b = B(1.9); t = T(.6); ph = np.cumsum(120 + 90 * t + 14 * np.sin(2 * np.pi * 11 * t)) / SR; put(b, bp(((ph % 1) < .12) * 1. - .12, 300, 2400) * np.sin(np.pi * t / .6), .05, .3); put(b, knock(120, .5), .62, .8); [put(b, celesta(pt(k), 1.1), .66 + .07 * j, .32) for j, k in enumerate((8, 10, 12, 13))]; return verb(b, .2)
    J['chest'] = chest
    def petal(): x = bp(noise(.5), 1800, 7000) * np.sin(np.pi * T(.5) / .5) ** 2 * .22; b = B(1.1); put(b, x, 0); [put(b, harp(pt(9 + 2 * k), 1.0), .05 + .08 * k, .45) for k in range(3)]; return verb(b, .25)
    J['petal'] = petal
    def page(): t = T(.55); x = bp(noise(.55), 1100, 7500) * (np.exp(-((t - .13) / .06) ** 2) + .8 * np.exp(-((t - .36) / .08) ** 2)) * (.6 + .4 * np.sin(2 * np.pi * 37 * t)); return verb(x, .1, .5, .7)
    J['page'] = page
    def globe(): d = 2.2; t = T(d); x = bp(noise(d), 260, 900) * np.exp(-t * 1.6) * (.7 + .3 * np.sin(2 * np.pi * np.cumsum(7 * np.exp(-t * .9)) / SR)) * np.minimum(1, t / .05) * .35; b = B(d); put(b, x, 0); [put(b, celesta(pt(k), 1.3), .10 * j, .35) for j, k in enumerate((7, 8, 10))]; return verb(b, .2)
    J['globe'] = globe
    def book(): b = B(.9); put(b, bp(noise(.22), 500, 3000) * np.sin(np.pi * T(.22) / .22), 0, .22); put(b, knock(170, .3, .3), .22, .6); put(b, harp(pt(7), .8), .24, .4); return verb(b, .15)
    J['book'] = book
    def leaves(): d = 1.6; t = T(d); e = np.exp(-t * 1.8) * (.45 + .55 * np.abs(np.sin(2 * np.pi * 3.1 * t))); return verb(bp(noise(d), 1700, 8500) * e * np.minimum(1, t / .04) * (R.uniform(.4, 1, len(t) // 300 + 1).repeat(300)[:len(t)]), .15)
    J['leaves'] = leaves
    def wind(): d = 2.8; t = T(d); w = bp(noise(d), 180, 900) * .8 + bp(noise(d), 700, 1500) * .25 * np.sin(np.pi * t / d); return verb(w * np.sin(np.pi * t / d) ** 2, .2)
    J['wind'] = wind
    J['cloth'] = lambda: bp(noise(.34), 500, 4200) * np.sin(np.pi * T(.34) / .34) ** 2
    def squeak(): d = 1.0; t = T(d); f = 1150 + 260 * np.sin(2 * np.pi * 2.6 * t); x = .16 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.abs(np.sin(2 * np.pi * 2.6 * t)) ** 2 * np.exp(-t * 2); b = B(1.4); put(b, x, 0); put(b, bp(noise(.9), 300, 1300) * np.sin(np.pi * T(.9) / .9) ** 2, 0, .3); [put(b, glassy(pt(12 + k), .9), .1 + .12 * k, .25) for k in range(3)]; return verb(b, .25)
    J['squeak'] = squeak
    def step(lo, hi, dc, th): x = bp(noise(.16), lo, hi) * np.exp(-T(.16) * dc) * np.minimum(1, T(.16) / .003); return fade(x * .8 + th * np.sin(2 * np.pi * 95 * T(.16)) * np.exp(-T(.16) * 40), .001, .02)
    J['stepS'] = lambda: step(500, 3200, 48, .5); J['stepG'] = lambda: step(1400, 6500, 30, .25); J['stepW'] = lambda: step(180, 1300, 38, 1.1)
    def flap(): d = .16; return bp(noise(d), 200, 1500) * np.sin(np.pi * T(d) / d) ** 2
    J['flap'] = flap
    def dusk():
        b = B(9.5); [put(b, pad(hz(n), 9, .5, 2.4, 3), t, .5) for n, t in ((-12, 0), (-5, .2), (0, .5), (4, 1.2))]
        for k in range(20): put(b, harp(pt(16 - k), 2.4, .8, .35) + .4 * celesta(pt(16 - k), 1.8), .5 + .31 * k, .5, .7 - .07 * k)
        [put(b, flute(hz(n), d, .3), t) for n, t, d in ((16, 1.0, 1.4), (14, 2.4, .8), (12, 3.2, 1.8), (9, 5.0, .9), (7, 5.9, 2.6))]; return verb(b, .42, 2.4, 3)
    J['dusk'] = dusk
    def dawn():
        b = B(9.0); [put(b, pad(hz(n), 8.4, .5, 2, 2.6), t, .5) for n, t in ((-12, 0), (-5, .2), (0, .5), (7, 1.2))]
        for k in range(20): put(b, harp(pt(k), 2.4, .8, .5), .4 + .29 * k, .45, -.7 + .07 * k)
        [put(b, flute(hz(n), d, .32), t) for n, t, d in ((7, 1.0, .9), (9, 1.9, .5), (12, 2.4, 1.3), (14, 3.7, .6), (16, 4.3, .8), (19, 5.1, 2.8))]; return verb(b, .38, 2.2, 3)
    J['dawn'] = dawn
    def finale():
        b = B(17); ch = [(-12, -5, 0, 4, 7), (-7, 0, 5, 9, 12), (-5, 2, 7, 11, 14), (-12, -5, 4, 7, 12), (-3, 0, 4, 9, 12), (-7, 0, 5, 9, 12), (-5, 2, 5, 7, 11), (-12, -5, 0, 7, 12)]
        for i, c in enumerate(ch):
            for n in c: put(b, pad(hz(n), 2.9, .4, .5, 1), 2 * i, .42)
            for k in range(8): n = c[(k * 2) % 5] + 12; put(b, harp(hz(n), 2) + .3 * celesta(hz(n + 12), 1.4), 2 * i + .25 * k, .4, -.6 + .15 * k)
        for n, t, d in ((7, 0, .9), (12, 1, .9), (16, 2, 1.4), (14, 3.5, .5), (12, 4, .9), (14, 5, .9), (16, 6, 1.9), (19, 8, 1.4), (16, 9.5, .5), (14, 10, .9), (12, 11, .9), (14, 12, 1.9), (12, 14, 2.9)): put(b, flute(hz(n), d, .42) + .0, t); put(b, celesta(hz(n + 12), 2), t, .35)
        for t in (0, 4, 8, 14): put(b, bigbell(hz(0), 4), t, .22)
        return verb(b, .36, 2.2, 3)
    J['finale'] = finale
    only = sys.argv[2:]; 
    for n, f in J.items():
        if only and n not in only: continue
        st = n in ('dusk', 'dawn', 'finale', 'const0', 'const1', 'const2', 'meteor', 'grow', 'wish'); save(n, f(), {'tick': .35, 'stepS': .5, 'stepG': .4, 'stepW': .5, 'flap': .4, 'cloth': .3, 'baa': .5, 'wind': .45, 'leaves': .45}.get(n, .7), '80k' if st else '64k', not st)
    print(len(J), '音')
PRE = .25  # 継ぎ目をまたぐ前後の余白（再生側は loopStart/loopEnd で中だけを回す）
def loop(name, b, peak, rate): p = int(PRE * SR); save(name, np.concatenate([b[:, -p:], b, b[:, :p]], 1), peak, rate, False, False); print(name, b.shape[1] / SR)
def day():
    bt = 60 / 92; bar = 3 * bt; N = 24; b = B(bar * N); W = lambda x, bar_, beat, g, p=0: put(b, x, (bar_ * 3 + beat) * bt, g, p, True)
    ch = [(0, 4, 7), (-3, 4, 9), (5, 9, 12), (7, 11, 14), (0, 4, 7), (-3, 4, 9), (2, 5, 9), (7, 11, 14)]; pr = ch * 3
    for i, c in enumerate(pr):
        W(harp(hz(c[0] - 12), 2.6, 1, .2), i, 0, .62, -.2)
        for k, n in ((1, c[1]), (1.5, c[2]), (2, c[1] + 12 if i % 2 else c[2])): W(harp(hz(n), 1.6, 1, .35), i, k, .30, .3)
        if i >= 8: [W(pad(hz(n), bar * 1.15, .35, .6, .7), i, 0, .20) for n in c]
    A = [(0, 0, 7, 2), (0, 2, 9, 1), (1, 0, 12, 2), (1, 2, 9, 1), (2, 0, 9, 1), (2, 1, 7, 1), (2, 2, 5, 1), (3, 0, 7, 3), (4, 0, 7, 2), (4, 2, 9, 1), (5, 0, 12, 2), (5, 2, 16, 1), (6, 0, 14, 1.5), (6, 1.5, 12, .5), (6, 2, 9, 1), (7, 0, 7, 3)]
    C = [(0, 0, 16, 2), (0, 2, 14, 1), (1, 0, 12, 3), (2, 0, 14, 1), (2, 1, 12, 1), (2, 2, 9, 1), (3, 0, 11, 2), (3, 2, 7, 1), (4, 0, 16, 2), (4, 2, 19, 1), (5, 0, 16, 2), (5, 2, 12, 1), (6, 0, 14, 2), (6, 2, 9, 1), (7, 0, 11, 1), (7, 1, 14, 1), (7, 2, 7, 1)]
    for a, q, n, d in A: W(flute(hz(n), d * bt * .97, .42), a + 0, q, .5, -.15); W(celesta(hz(n + 12), 1.8), a + 16, q, .40, .2); W(flute(hz(n), d * bt * .97, .32), a + 16, q, .42, -.2)
    for a, q, n, d in C: W(celesta(hz(n), 1.8) + .3 * harp(hz(n), 1.4), a + 8, q, .50, .15); W(flute(hz(n - 12 if n > 14 else n), d * bt * .97, .20), a + 8, q, .4, -.3)
    loop('day', verb(b, .30, 1.7, 2.4, circ=True), .62, '96k')
def nightm():
    bar = 4.0; N = 16; b = B(bar * N); W = lambda x, t, g, p=0: put(b, x, t, g, p, True)
    ch = [(-12, -5, 4, 9), (-15, -3, 4, 7), (-7, 0, 5, 7), (-5, 2, 7, 9)] * 4
    for i, c in enumerate(ch):
        for n in c: W(pad(hz(n), bar * 1.45, .4, 1.5, 1.7), i * bar, .36)
        for k, j in enumerate((1, 2, 3, 2, 3, 1)): W(harp(hz(c[j] + (12 if k in (2, 4) else 0)), 2.6, 1, .15), i * bar + .5 * k + .02 * R.normal() + .25, .17, -.5 + .2 * k)
    M = [(0, 0, 16), (0, 1.5, 19), (0, 2.5, 16), (1, 0, 14), (1, 2, 12), (2, 0, 9), (2, 1, 12), (2, 2, 14), (3, 0, 14), (4, 0, 16), (4, 1.5, 19), (4, 2.5, 21), (5, 0, 19), (5, 2, 16), (6, 0, 14), (6, 1, 12), (6, 2, 9), (7, 0, 7), (7, 2, 9)]
    for a, q, n in M: W(celesta(hz(n), 3) + .2 * glassy(hz(n + 12), 2.4), a * bar + q, .46, .2); W(celesta(hz(n + 12), 2.4), (a + 8) * bar + q, .26, -.35); W(flute(hz(n), 1.35, .26), (a + 8) * bar + q, .5, .1)
    for k in range(26): W(celesta(pt(15 + R.integers(0, 6)), 1.4), R.uniform(0, bar * N), .08, R.uniform(-.9, .9))
    loop('nightm', verb(b, .46, 2.6, 3.4, circ=True), .60, '96k')
def amb():
    d = 26; n = int(SR * d); b = B(d)
    for c in (0, 1):
        w = np.fft.rfft(R.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); w *= (f > 60) / (1 + (f / 320) ** 1.6); x = np.fft.irfft(w, n); t = T(d); b[c] = x / np.abs(x).max() * (.6 + .25 * np.sin(2 * np.pi * t * 2 / d + c) + .15 * np.sin(2 * np.pi * t * 5 / d + 2 * c))
    for k in range(9):  # 遠い小鳥（調の中の高さで鳴く）
        at, f, p = R.uniform(0, d), pt(R.integers(15, 20)), R.uniform(-.8, .8)
        for j in range(R.integers(2, 5)): q = .09; t = T(q); put(b, np.sin(2 * np.pi * (f * t + f * R.uniform(-1.2, 1.2) * t * t)) * np.sin(np.pi * t / q) ** 2, at + .13 * j, .045, p, True)
    loop('amb', b, .5, '64k')
if __name__ == '__main__':
    w = sys.argv[1] if len(sys.argv) > 1 else 'all'
    for n, f in dict(sfx=sfx, day=day, nightm=nightm, amb=amb).items():
        if w in (n, 'all'): f()
