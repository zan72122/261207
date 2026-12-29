#!/usr/bin/env python3
"""そらとぶ ききゅう の音楽と楽器音を作る。
作曲は音符の表（このファイル）。演奏は FluidSynth ＋ MuseScore General（MIT ライセンス）。
使い方: python3 music.py 出力フォルダ [曲名 ...]    必要: fluidsynth, ffmpeg, numpy, scipy"""
import sys, os, subprocess, struct, random, tempfile
import numpy as np, warnings; warnings.filterwarnings("ignore")
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile
SR, SF = 44100, '/usr/share/sounds/sf3/MuseScore_General.sf3'
OUT = sys.argv[1]; ONLY = sys.argv[2:]; os.makedirs(OUT, exist_ok=True)

# ---------- MIDI を書いて、1楽器ずつ演奏させる ----------
def vlq(n):
    b = [n & 127]
    while n > 127: n >>= 7; b.append((n & 127) | 128)
    return bytes(reversed(b))
def midi(notes, q, prog, drums=False, cc=()):
    """notes: (拍, 長さ, 高さ, 強さ)  q: 1拍の秒数  cc: (拍, 番号, 値)"""
    ch = 9 if drums else 0; T = 960; ev = [(0, 0, bytes([0xB0 | ch, 7, 110])), (0, 0, bytes([0xC0 | ch, prog]))]
    for b, n, v in cc: ev.append((int(b * T), 1, bytes([0xB0 | ch, n, int(max(0, min(127, v)))])))
    for b, d, p, v in notes:
        a = max(0, int(b * T)); ev.append((a, 3, bytes([0x90 | ch, int(p), int(max(1, min(127, v)))]))); ev.append((a + max(30, int(d * T)), 2, bytes([0x80 | ch, int(p), 0])))
    ev.sort(key=lambda e: (e[0], e[1])); trk = b'\x00\xff\x51\x03' + struct.pack('>I', int(q * 1e6))[1:]; last = 0
    for t, _, m in ev: trk += vlq(t - last) + m; last = t
    trk += b'\x00\xff\x2f\x00'; return b'MThd' + struct.pack('>IHHH', 6, 0, 1, T) + b'MTrk' + struct.pack('>I', len(trk)) + trk
def play(notes, q, prog, secs, gain=1., pan=0., hum=.007, drums=False, cc=(), lp=None, hp=None, seed=1, width=1.):
    R = random.Random(seed); N = [(max(0, b + R.gauss(0, hum) / q), d, p, v + R.gauss(0, 3)) for b, d, p, v in notes]
    with tempfile.TemporaryDirectory() as td:
        open(td + '/a.mid', 'wb').write(midi(N, q, prog, drums, cc)); subprocess.run(['fluidsynth', '-niq', '-g', '0.6', '-R', '0', '-C', '0', '-r', str(SR), '-O', 'float', '-T', 'wav', '-F', td + '/a.wav', SF, td + '/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        _, x = wavfile.read(td + '/a.wav')
    n = int(secs * SR); y = np.zeros((n, 2)); m = min(n, len(x)); y[:m] = x[:m]
    if lp: y = sosfilt(butter(2, lp, 'low', fs=SR, output='sos'), y, axis=0)
    if hp: y = sosfilt(butter(2, hp, 'high', fs=SR, output='sos'), y, axis=0)
    mid, side = (y[:, 0] + y[:, 1]) / 2, (y[:, 0] - y[:, 1]) / 2 * width
    y = np.stack([(mid + side) * min(1, 1 - pan), (mid - side) * min(1, 1 + pan)], 1); return y * gain
# やわらかいホールの響き
def hall(sec=2.6, seed=5):
    r = np.random.default_rng(seed); n = int(sec * SR); t = np.arange(n) / SR; ir = r.normal(size=(n, 2)) * np.exp(-t * 6.9 / sec)[:, None] * (1 - np.exp(-t / .03))[:, None]
    ir = sosfilt(butter(1, 4200, 'low', fs=SR, output='sos'), ir, axis=0); ir = sosfilt(butter(1, 180, 'high', fs=SR, output='sos'), ir, axis=0); d = int(.022 * SR); ir = np.concatenate([np.zeros((d, 2)), ir])
    for k, (dt, g) in enumerate([(.013, .5), (.021, .42), (.034, .34), (.047, .26)]): ir[int(dt * SR), k % 2] += g * 12
    return ir / np.sqrt((ir ** 2).sum(0))
IR = hall()
def verb(x, wet): return x + np.stack([fftconvolve(x[:, c], IR[:, c])[:len(x)] for c in (0, 1)], 1) * wet
def master(x, peak=.8):
    x = x - np.mean(x, 0); s = butter(1, 7000, 'low', fs=SR, output='sos'); x = x * .55 + sosfilt(s, x, axis=0) * .45  # 高音を少しだけ丸く
    m = np.abs(x).max(); x = x / max(m, 1e-9) * peak if peak else x
    f = int(.5 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5; return x
def save(name, x, kb, mono=False):
    with tempfile.TemporaryDirectory() as td:
        wavfile.write(td + '/a.wav', SR, (x.mean(1) if mono else x).astype(np.float32)); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', td + '/a.wav', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-cutoff', '15000', '-map_metadata', '-1', f'{OUT}/{name}.mp3'], check=True)
    wavfile.write(f'{OUT}/{name}.wav', SR, (x * 32767 * .98).clip(-32767, 32767).astype(np.int16)); r = np.sqrt((x ** 2).mean()); print(f'{name}: {len(x)/SR:.1f}s peak {np.abs(x).max():.2f} rms {r:.3f} {os.path.getsize(f"{OUT}/{name}.mp3")//1024}KB')
want = lambda n: not ONLY or n in ONLY

# ---------- 曲：ヘ長調・3拍子 ----------
_ = None
CH = [[65, 69, 72], [64, 67, 72], [62, 65, 69], [64, 69, 72], [62, 65, 70], [65, 69, 72], [62, 67, 70], [64, 67, 70], [65, 69, 72], [64, 67, 72], [62, 65, 69], [64, 69, 72], [62, 65, 70], [64, 67, 70], [65, 69, 72], [64, 67, 70]]
RT = [41, 40, 38, 45, 46, 45, 43, 48, 41, 40, 38, 45, 46, 48, 41, 36]
TA = [[72, _, _, 69, _, 72], [76, _, 74, 72, _, _], [74, _, _, 69, _, 74], [72, _, _, _, _, _], [70, _, 72, 74, _, 77], [72, _, _, 69, _, _], [70, _, 69, 67, _, 70], [72, _, _, _, _, _],
      [72, _, _, 69, _, 72], [76, _, 74, 72, _, _], [74, _, _, 77, _, 81], [79, _, _, 76, _, _], [74, _, 77, 82, _, 81], [79, _, 77, 76, _, 74], [77, _, _, _, _, _], [_, _, 67, _, 69, 70]]
TB = [[77, _, _, 76, _, 77], [79, _, 77, 76, _, _], [77, _, _, 74, _, 77], [76, _, _, 72, _, _], [74, _, 77, 82, _, 81], [81, _, 79, 77, _, _], [74, _, 77, 79, _, 81], [79, _, _, _, 76, _],
      [81, _, _, 77, _, 81], [84, _, 82, 79, _, _], [81, _, _, 77, _, 74], [76, _, _, _, 72, 76], [77, _, 74, 70, _, 74], [76, _, 79, 82, _, 79], [77, _, _, _, _, _], [_, _, 67, _, 69, 70]]
def line(bars, b0=0, vel=70, tr=0, leg=.96, acc=8, mx=3.2):  # 8分音符の表 → 音符（次の音までのばす）
    ev = [(b0 + i * 3 + j * .5, p) for i, b in enumerate(bars) for j, p in enumerate(b) if p]; end = b0 + len(bars) * 3
    return [(t, min(mx, ((ev[k + 1][0] if k + 1 < len(ev) else end) - t)) * leg, p + tr, vel + (acc if (t - b0) % 3 == 0 else 0)) for k, (t, p) in enumerate(ev)]
def longs(rows, b0=0, vel=62, tr=0):  # 行: [(高さ, 拍数), ...] または 8分6つ
    N = []
    for i, r in enumerate(rows):
        t = b0 + i * 3
        if isinstance(r[0], tuple):
            for p, d in r: N.append((t, d * .97, p + tr, vel)); t += d
        else: N += [(t + j * .5, .5, p + tr, vel - 6 + j * 2) for j, p in enumerate(r) if p]
    return N
def harp(ch, rt, b0=0, v=58, dense=False):
    N = []
    for i, (c, r) in enumerate(zip(ch, rt)):
        t = b0 + i * 3; r2 = r + 12 if r < 43 else r; u = [r2, c[0] - 12 if c[0] - 12 > r2 else c[0], c[1], c[2], c[0] + 12, c[2]]
        if dense: up = [r2, c[0], c[1], c[2], c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12, c[0] + 12, c[2], c[1], c[0]]; N += [(t + j * .25, 1.2, p, v - 4 + 6 * np.sin(j / 11 * np.pi)) for j, p in enumerate(up)]
        else: N += [(t + j * .5, 1.6, p, v + (9 if j == 0 else 0) + (4 if j == 4 else 0)) for j, p in enumerate(u)]
    return N
def pad(ch, b0=0, v=54, low=None):
    N = []
    for i, c in enumerate(ch):
        N += [(b0 + i * 3, 3.08, p, v) for p in c]
        if low: N.append((b0 + i * 3, 3.08, low[i] + (12 if low[i] < 41 else 0), v + 4))
    return N
swell = lambda n, a, b, b0=0: [(b0 + i * 3 + k * .5, 11, a + (b - a) * np.sin((i * 6 + k) / 24 * np.pi) ** 2) for i in range(n) for k in range(6)]
bassline = lambda rt, b0=0, v=76: [x for i, r in enumerate(rt) for x in ([(b0 + i * 3, 1.2, r, v)] + ([(b0 + i * 3 + 2, .8, r + (7 if r < 44 else -5), v - 18)] if i % 2 else []))]

Q = .52; L16 = 48 * Q; L32 = 96 * Q; TAIL = 3.0
if want('sky_a'): # ハープとピチカートの低音（いつも鳴る土台）
    s = L16 + TAIL; x = play(harp(CH, RT), Q, 46, s, 1.0, -.18) + play(bassline(RT), Q, 45, s, .8, .06, lp=2600) + play([(b, d, p - 12, v - 14) for b, d, p, v in bassline(RT) if b % 3 == 0], Q, 32, s, .35, 0); save('sky_a', master(verb(x, .30), .62), 96)
if want('sky_b'): # チェレスタとグロッケンの旋律
    s = L32 + TAIL; m = line(TA, 0, 66) + line(TB, 48, 68); x = play(m, Q, 8, s, 1.0, .1) + play([(b, d, p + 12, v - 26) for b, d, p, v in m if b % 1 == 0], Q, 9, s, .30, .2) + play([(b, d, p - 12, v - 12) for b, d, p, v in m], Q, 11, s, .32, 0); save('sky_b', master(verb(x, .34), .6), 64, True)
if want('sky_c'): # あたたかい弦
    s = L16 + TAIL; x = play(pad(CH, 0, 58, RT), Q, 49, s, 1., 0, hum=.012, cc=swell(16, 78, 108), lp=5200); save('sky_c', master(verb(x, .34), .5), 96)
FL = [[(81, 3)], [(79, 3)], [(77, 3)], [_, 76, 79, 81, 84, 81], [(82, 2), (81, 1)], [(81, 3)], [(79, 2), (77, 1)], [76, 77, 79, 82, 81, 79], [(81, 3)], [(79, 2), (76, 1)], [(77, 3)], [_, 76, 81, 84, 88, 84], [(86, 2), (82, 1)], [(82, 1), (79, 1), (76, 1)], [81, 84, 89, 84, 81, 77], [(84, 3)],
      [(72, 3)], [(72, 2), (70, 1)], [(69, 3)], [(72, 1), (74, 1), (76, 1)], [(70, 2), (74, 1)], [(72, 3)], [(70, 2), (74, 1)], [76, 74, 72, 70, 72, 74], [(72, 3)], [(76, 2), (74, 1)], [(74, 3)], [72, 76, 79, 81, 84, 81], [(82, 2), (77, 1)], [(79, 1), (76, 1), (74, 1)], [77, 81, 84, 89, 84, 81], [(84, 3)]]
if want('sky_d'): # フルート
    s = L32 + TAIL; x = play(longs(FL, 0, 70), Q, 73, s, 1., -.1, cc=swell(32, 88, 112), lp=6500); save('sky_d', master(verb(x, .38), .55), 64, True)
if want('sky_e'): # ずんちゃっちゃ：ピチカート・トライアングル・シェイカー
    s = L16 + TAIL; o = [(i * 3 + b, .4, p, 58 - 6 * (b == 2)) for i, c in enumerate(CH) for b in (1, 2) for p in c[1:] + [c[0]]]; d = [(i * 3 + j * .5, .2, 82, 34 + (12 if j in (2, 4) else 0)) for i in range(16) for j in range(6)] + [(i * 3, 1, 81, 44) for i in range(0, 16, 2)]
    x = play(o, Q, 45, s, .9, .12) + play(d, Q, 0, s, .5, -.1, drums=True, lp=8000); save('sky_e', master(verb(x, .26), .5), 56, True)
if want('sky_f'): # クラリネットとファゴット、アコーディオン
    s = L16 + TAIL; c1 = [(i * 3 + j * .5, .34, c[k] + 0, 62 + (8 if j == 0 else 0)) for i, c in enumerate(CH) for j, k in ((0, 2), (2, 1), (3, 0), (5, 1))]; bn = [(i * 3 + b, .5, r + (12 if r < 41 else 0) + (0 if b == 0 else 7 if r < 44 else -5), 60) for i, r in enumerate(RT) for b in ((0, 2) if i % 2 else (0,))]; ac = [(i * 3 + b, .55, p, 40) for i, c in enumerate(CH) for b in (1, 2) for p in c]
    x = play(c1, Q, 71, s, .8, .15) + play(bn, Q, 70, s, .7, -.15) + play(ac, Q, 21, s, .4, 0, lp=3800); save('sky_f', master(verb(x, .30), .52), 56, True)
if want('sky_g'): # バイオリンの旋律
    s = L32 + TAIL; m = line(TA, 0, 74, 12, 1.0) + line(TB, 48, 78, 0, 1.0); x = play(m, Q, 48, s, 1., -.12, hum=.01, cc=swell(32, 84, 112), lp=6000) + play([(b, d, p - 12, v - 8) for b, d, p, v in m], Q, 48, s, .7, .12, hum=.012, cc=swell(32, 84, 112), lp=5000); save('sky_g', master(verb(x, .36), .55), 72, True)
if want('sky_h'): # ホルン・ティンパニ・鐘
    s = L16 + TAIL; h = [(i * 3 + b, d, p - 12, v) for i, c in enumerate(CH) for b, d, p, v in ((0, 1.9, c[1], 66), (0, 1.9, c[2], 66), (2, .9, c[2], 60), (2, .9, c[0] + 12, 58))]; tp = [(i * 3, 1.5, 41 if r in (41, 46, 38, 45) else 48, 52 + (14 if i % 4 == 0 else 0)) for i, r in enumerate(RT)]; tb = [(0, 5, 77, 60), (24, 5, 77, 56), (12, 5, 72, 46)]
    x = play(h, Q, 60, s, .9, .12, hum=.012, lp=4200) + play(tp, Q, 47, s, .8, -.05, lp=1800) + play(tb, Q, 14, s, .35, .2); save('sky_h', master(verb(x, .40), .55), 64, True)

if want('sleep'): # こもりうた：オルゴールとハープ
    q = .66; s = 24 * q + 3.4; h = [n for i, (c, r) in enumerate(zip(CH[:8], RT[:8])) for n in ((i * 3, 2.6, r + (12 if r < 43 else 0), 50), (i * 3 + 1, 1.8, c[0], 38), (i * 3 + 2, 1.4, c[1], 36))]
    x = play(line(TA[:8], 0, 60, 12, 1., 6), q, 10, s, 1., .05) + play(h, q, 46, s, .9, -.15) + play(pad(CH[:8], 0, 40), q, 49, s, .28, 0, cc=swell(8, 60, 90), lp=3000); save('sleep', master(verb(x, .42), .5), 88)
if want('night'): # 夜がふけていく（7秒）
    q = .56; s = 7.4 + 2.6; m = [(0, 1, 84), (1, 1, 81), (2, 1, 77), (3, 1.5, 82), (4.5, .5, 81), (5, 1, 77), (6, 1, 79), (7, 1, 76), (8, 1, 72), (9, 1, 74), (10, 1, 70), (11, 2, 72)]; c = [([46, 62, 65, 70], 0), ([45, 60, 65, 69], 3), ([43, 58, 65, 70], 6), ([48, 60, 64, 70], 9)]
    x = play([(b, d, p, 58) for b, d, p in m], q, 10, s, 1., .08) + play([(t + k * .16, 3, p, 48) for ps, t in c for k, p in enumerate(ps)], q, 46, s, .9, -.12) + play([(t, 3, p, 40) for ps, t in c for p in ps[1:]], q, 49, s, .3, 0, lp=2800); save('night', master(verb(x, .45), .48), 88)
if want('rise'): # 朝日が顔を出すまでの盛り上がり（8秒＋余韻）
    q = .66; s = 12.5; up = lambda a, b, n0, n1: [(n0 + (n1 - n0) * i / 40, 11, a + (b - a) * (i / 40) ** 1.7) for i in range(41)]; ch = [([48, 60, 65, 70], 0, 4), ([48, 62, 65, 70, 74], 4, 4), ([48, 64, 67, 70, 76], 8, 4), ([48, 64, 70, 72, 79, 82], 12, 6)]
    st = [(t, d * 1.01, p, 70) for ps, t, d in ch for p in ps]; hn = [(1, 1, 60, 60), (2, 2, 65, 66), (4, 1, 65, 66), (5, 1, 67, 68), (6, 2, 70, 74), (8, 1.4, 72, 78), (9.5, .5, 70, 76), (10, 2, 72, 84)]; pent = [53, 55, 57, 60, 62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89]
    gl = [(2 + i * .11, 1, p, 40 + i) for i, p in enumerate(pent)] + [(6 + i * .1, 1, p, 46 + i) for i, p in enumerate(pent)] + [(10 + i * .115, 1, p + 0, 56 + i * 2) for i, p in enumerate(pent)]
    x = play(st, q, 44, s, .8, 0, cc=up(34, 118, 0, 12), lp=5200) + play(st, q, 48, s, .8, 0, hum=.014, cc=up(28, 112, 0, 12), lp=5000) + play(hn, q, 60, s, .9, .12, lp=4200, cc=up(76, 120, 0, 12)) + play(gl, q, 46, s, .8, -.2) + play([(8 + i * .125, .2, 48, 30 + i * 1.6) for i in range(34)], q, 47, s, .55, 0, lp=1500) + play([(8.5, 6, 49, 30)], q, 48, s, .0, 0, drums=True); save('rise', master(verb(x, .42), .62), 96)
if want('top'): # 朝日のテーマ：全員で
    q = .58; s = 48 * q + 4; m = line(TA, 0, 84, 12, 1.0); m2 = [(b, d, p - 12, v) for b, d, p, v in m]; h = [(i * 3, 2.95, p - 12, 68) for i, c in enumerate(CH) for p in c]; tp = [(i * 3, 1.5, 41 if RT[i] in (41, 46, 38, 45) else 48, 70 + (12 if i % 4 == 0 else 0)) for i in range(16)] + [(i * 3 + 2, 1, 41 if RT[i] in (41, 46, 38, 45) else 48, 48) for i in range(1, 16, 2)]
    bs = [(i * 3, 2.9, r, 78) for i, r in enumerate(RT)]; fl = longs(FL[:16], 0, 66, 0); gk = [(b, 1, p, 52) for b, d, p, v in m if b % 3 == 0] + [(11 * 3 + j * .25, .5, p + 12, 40 + j) for j, p in enumerate([72, 74, 76, 79, 81, 84])]
    x = play(m, q, 48, s, 1., -.16, hum=.012, cc=swell(16, 92, 118), lp=6200) + play(m2, q, 48, s, .95, .14, hum=.012, cc=swell(16, 92, 118), lp=5200) + play(pad(CH, 0, 60), q, 48, s, .5, 0, hum=.015, lp=4200) + play(h, q, 60, s, .55, .2, hum=.014, lp=3800) + play(m2, q, 60, s, .42, -.05, lp=4200) + play([(i * 3, 3, p, 58) for i, c in enumerate(CH) for p in c], q, 52, s, .5, 0, hum=.02, lp=4500) + play(harp(CH, RT, 0, 60, True), q, 46, s, .75, -.3) + play(fl, q, 73, s, .42, .25) + play(gk, q, 9, s, .22, .3) + play(tp, q, 47, s, .75, 0, lp=1700) + play(bs, q, 43, s, .85, .1, lp=2200) + play([(0, 6, 49, 58), (24, 6, 49, 46)], q, 48, s, .32, .1, drums=True, lp=7000)
    save('top', master(verb(x, .38), .72), 112)
if want('party'): # 着陸おめでとう（7.6秒で「じゃん！」）
    q = .42; s = 18 * q + 3; ch = [CH[7], CH[0], CH[1], CH[4], CH[7], CH[0]]; rt = [48, 41, 40, 46, 48, 41]; fan = [(0, .3, 72, 84), (.5, .3, 72, 80), (1, .3, 72, 84), (1.5, .3, 76, 86), (2, .9, 79, 92)]; th = [[72, _, _, 69, _, 72], [76, _, 74, 72, _, _], [74, _, 77, 82, _, 81], [79, _, 77, 76, 77, 79]]
    m = line(th, 3, 84, 0, .85) + [(15, .5, 81, 96), (16, .4, 81, 88), (17, .9, 77, 98)]; oom = [(i * 3 + b, .4, p, 62) for i, c in enumerate(ch[:5]) if i for b in (1, 2) for p in c] + [(15, .5, p, 78) for p in CH[0]] + [(17, .9, p, 84) for p in CH[0]]; bs = [(i * 3, .8, r, 84) for i, r in enumerate(rt) if i] + [(17, .9, 41, 90)]
    x = play(fan + [(b, d, p - 5 if p == 72 else p - 7, v - 8) for b, d, p, v in fan], q, 56, s, .55, .1, lp=5200) + play(m, q, 21, s, .8, -.1, lp=5200) + play([(b, d, p + 12, v - 14) for b, d, p, v in m], q, 13, s, .5, .25) + play([(b, d, p, v - 6) for b, d, p, v in m], q, 71, s, .7, .1) + play(oom, q, 45, s, .9, .1) + play(oom, q, 21, s, .35, -.2, lp=3500) + play(bs, q, 58, s, .7, 0, lp=2200) + play(bs, q, 32, s, .5, 0) + play([(b, 1, 41 if b != 12 else 48, 72) for b in (3, 9, 12, 15, 17)], q, 47, s, .7, 0, lp=1700) + play([(i * 3 + b, .2, 39, 44) for i in range(1, 5) for b in (1, 2)] + [(i * 3, .5, 81, 48) for i in range(1, 6)] + [(17, 4, 49, 56)], q, 0, s, .30, 0, drums=True, lp=7500)
    save('party', master(verb(x, .28), .66), 104)

# ---------- 合図の音 ----------
pent = [53, 55, 57, 60, 62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89, 91, 93, 96]
if want('cue_deco'): # 飾りがついた
    s = 3.6; x = play([(i * .07, 1.5, p, 50 + i * 2) for i, p in enumerate(pent[3:])], 1, 46, s, 1., -.2) + play([(.5 + i * .07, 1, p, 48) for i, p in enumerate([77, 81, 84, 89, 93])], 1, 9, s, .35, .25) + play([(1.0, 1.4, p, 70) for p in (65, 72, 77, 81)], 1, 48, s, .5, 0, lp=5500) + play([(1.0, 1.1, p, 74) for p in (60, 65, 69)], 1, 60, s, .55, .1, lp=4500) + play([(1.0, 1.4, 84, 70), (1.0, 1.4, 89, 66)], 1, 8, s, .8, .1); save('cue_deco', master(verb(x, .36), .62), 72, True)
if want('cue_wake'):
    s = 2.8; x = play([(i * .11, .8, p, 66) for i, p in enumerate([65, 69, 72, 77, 81])], 1, 8, s, 1., 0) + play([(i * .11, .5, p - 12, 64) for i, p in enumerate([65, 69, 72, 77, 81])], 1, 45, s, .7, .1) + play([(.55, .3, 89, 60), (.72, .7, 93, 62)], 1, 73, s, .5, -.1); save('cue_wake', master(verb(x, .34), .58), 64, True)
if want('cue_lift'): # ふわりと離陸
    s = 4.8; x = play([(i * .085, 1.6, p, 48 + i * 1.6) for i, p in enumerate(pent)], 1, 46, s, 1., -.2) + play([(.3, 2.6, p, 74) for p in (53, 60, 65, 69, 72)] + [(1.7, 1.4, 77, 74), (1.7, 1.4, 81, 70)], 1, 48, s, .8, 0, cc=[(i * .1, 11, 40 + min(80, i * 4.4)) for i in range(40)], lp=5500) + play([(1.7, 1.3, p, 72) for p in (53, 60, 65, 69)], 1, 60, s, .6, .12, lp=4200) + play([(.7 + i * .09, .12, p, 58 + i) for i, p in enumerate([77, 79, 81, 82, 84, 86, 88, 89])] + [(1.45, 1.1, 93, 70)], 1, 73, s, .5, .15) + play([(1.7, 1.2, 41, 72)], 1, 47, s, .8, 0, lp=1700); save('cue_lift', master(verb(x, .38), .66), 80)
if want('notes'): # 集めた雲の音：6つの楽器 × 4つの高さ（1.4秒おき、頭に 0.1秒の余白）
    P = [66, 72, 78, 84]; I = [(9, .55, 0, 78), (46, 1.0, 0, 84), (73, .62, 0, 74), (12, 1.25, 0, 92), (11, 1.0, 0, 82), (45, 1.25, 0, 92)]; sl = 1.4; total = len(I) * len(P) * sl; x = np.zeros((int(total * SR), 2))
    for a, (pr, g, tr, v) in enumerate(I):
        Y = verb(play([(b * 4 + .1, .3 if pr == 73 else 1.0, p + tr, v) for b, p in enumerate(P)], 1, pr, 16, 1., 0, hum=0), .16)
        for b, p in enumerate(P):
            y = Y[b * 4 * SR:][:int(sl * SR)].copy(); y *= g * .5 / max(1e-6, np.abs(y).max()); f = int(.25 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]; o = int((a * 4 + b) * sl * SR); x[o:o + len(y)] += y
    save('notes', x * 1., 72, True)
