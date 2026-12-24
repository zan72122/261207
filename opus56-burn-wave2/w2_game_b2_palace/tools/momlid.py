"""母貝の仕上げ：(1) 閉じた姿では上の殻の外がわが真上の光を受ける → 閉じた向きの法線で光を当て直す (2) 内がわの点々とした黒い影をならす (3) 上の殻に生えた真珠を殻の一部にする"""
import os, json, numpy as np
from pack_util import ico
HERE = os.path.dirname(os.path.abspath(__file__)); lum = lambda a: a @ np.array([.3, .55, .15])
def finish(P, N, I, h, c, s, al, pr, q):
    it = next(e for e in json.load(open(f'{HERE}/../semantics.json'))['items'] if e['id'] == 's1/s1_clam')['movable']; ax = np.array(it['axis'], float); ax /= np.linalg.norm(ax); an = np.radians(it['angle']) * h[:, None]
    Nc = N * np.cos(an) + np.cross(ax, N) * np.sin(an) + ax * (N @ ax)[:, None] * (1 - np.cos(an)); sun = np.array([-.45, .80, .40]); sun /= np.linalg.norm(sun)
    w = np.clip((Nc[:, 1:2] + .25) / .45, 0, 1); w = w * w * (3 - 2 * w) * np.clip((h[:, None] - .55) / .3, 0, 1); up = h > .6; inn = up & (Nc[:, 1] < -.2); L = lum(c); md = np.median(L[inn & (L > .02)]); mc = np.median(c[inn & (L > .02)], 0)
    c = np.where((up & (L < .62 * md))[:, None], mc * .62, c); al = al.astype(float) * .55 + .45 * np.median(al[up], 0); amb = lambda y: np.array([.50, .47, .54]) * (.62 + .38 * y); S1 = np.array([1.22, .97, .76]); nd = np.maximum(Nc @ sun, 0)[:, None]
    c = c * (1 - w) + al * (amb(Nc[:, 1:2]) + S1 * nd) * w; s = s * (1 - w) + al * S1 * nd * w; k = q['r'] > .0155; o = len(P); PP, NN, II, CC, SS = [P], [N], [I.astype(np.int64)], [c], [s]; S0, S2 = ico(0), ico(1)
    for x, r, cc in zip(q['P'][k], q['r'][k], q['c'][k]):
        V, F = S2; PP.append(x + V * r); NN.append(V); II.append(F + o); o += len(V); nd = np.maximum(V @ sun, 0)[:, None]; b = np.array([.97, .91, .88]) * np.clip(cc / cc.max(), .86, 1.); CC.append(b * (amb(V[:, 1:2]) + S1 * nd * .85)); SS.append(b * S1 * nd * .85)
    a = np.linspace(0, 2 * np.pi, 33)[:-1]; R = np.r_[0, np.repeat([.55, 1.12], 32)]; D = np.c_[4.42 + R * np.r_[0, np.cos(a), np.cos(a)], np.full(65, -.345), 1.16 + R * np.r_[0, np.sin(a), np.sin(a)]]; j = np.arange(32); j1 = (j + 1) % 32; F = np.concatenate([np.c_[0 * j, 1 + j1, 1 + j], np.c_[1 + j, 1 + j1, 33 + j1], np.c_[1 + j, 33 + j1, 33 + j]]); nf = len(PP) - 1      # 貝と岩の下の暗がり（見えない海底を省いた穴をふさぐ）
    PP.append(D); NN.append(np.tile([0, 1., 0], (65, 1))); II.append(F + o); g = np.clip((R - .5) / .62, 0, 1)[:, None]; CC.append(np.array([.075, .055, .066]) * (1 - g) + np.array([.42, .32, .28]) * g); SS.append(CC[-1] * 0); nd_ = 65
    PP, NN, CC, SS = [np.concatenate(x).astype(np.float32) for x in (PP, NN, CC, SS)]; II = np.concatenate(II); pr = np.concatenate([pr, np.tile(np.float32([.9, .9, 1, 0]), (len(PP) - len(P), 1))]); pr[-65:] = 0; print('母貝の真珠', k.sum(), '面 +', len(II) - len(I), 'med', md); return PP, NN, II, CC, SS, pr
