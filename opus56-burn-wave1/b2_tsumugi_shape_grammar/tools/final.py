"""本番描画：何度でも中断・再開できる積み上げ描画。同じ場面を8つの画角で撮る。
 python3 tools/final.py add <番号_名前> [spp] [passes]   … spp ずつ passes 回足し込む（out/acc_*.npy に平均、.json に回数）
 python3 tools/final.py dev <番号_名前> [grain]          … 現像して shots/<番号_名前>.png。grain=生の粒を残す割合（毛穴や織り目を消さない）
 python3 tools/final.py px                               … 各画角の1画素あたり実寸(mm)の表"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(sys.path[0], 'world'))
from world.scene import *
S = {'1_wide': ('wide', 2560, 1600, 'full'), '2_wide_no_princess': ('wide', 2560, 1600, 'none'), '3_princess': ('hero', 1600, 2000, 'full'), '4_face': ('face', 1500, 1600, 'full'), '5_mid': ('mid', 2560, 1600, 'full'), '6_far': ('far', 2560, 1600, 'full'), '7_aerial': ('aerial', 2560, 1600, 'full'), '8_pearl': ('pearl', 2000, 1500, 'full')}
def acc(v): return os.path.join(OUT, f'acc_{v}.npy'), os.path.join(OUT, f'acc_{v}.json')
def build(v):
    c, w, h, p = S[v]; k = CAMS[c]; sc = scene(None, princess=p, water=WATER_ON); sc.update(cam=cam(k['pos'], k['look'], k['fov'], aperture=k.get('ap', 0.0) if WATER_ON else 0.0, focus=k.get('focus')), clamp=6.0); return sc, w, h
def add(v, spp=16, passes=1):
    f, g = acc(v); sc, w, h = build(v)
    for _ in range(passes):
        n = json.load(open(g)) if os.path.exists(g) else dict(n=0, w=w, h=h, sec=0); assert (n['w'], n['h']) == (w, h); t = time.time(); r = render(sc, 'fin_' + v, w, h, spp, sample0=n['n']); k = n['n'] + spp
        if n['n']: A = np.load(f); A *= n['n'] / k; A += r * (spp / k); A[..., 10] = r[..., 10]
        else: A = r
        np.save(f + '.tmp.npy', A); os.replace(f + '.tmp.npy', f); n['n'] = k; n['sec'] = round(n['sec'] + time.time() - t); json.dump(n, open(g, 'w')); print(v, k, 'spp', n['sec'], '秒', flush=True); del A, r
def dev(v, grain=.12, out=None):
    f, g = acc(v); A = np.load(f); n = json.load(open(g))['n']; dn = denoise(A, prefilter=n < 48); q = A[..., :3]
    c = dn * (1 - grain) + np.clip(q, dn * .5 - .02, dn * 1.6 + .03) * grain; k = CAMS[S[v][0]]; o = develop(bloom(c), ev=k.get('ev', GRADE['ev']), contrast=k.get('contrast', GRADE['contrast'])); p = out or os.path.join(ROOT, 'shots', v + '.png'); save(o, p); print(p, n, 'spp', o.shape)
def px():
    print('| 画角 | 画素 | 縦画角 | 被写体までの距離 | 1画素の実寸 |\n|---|---|---|---|---|')
    for v, (c, w, h, _) in S.items():
        k = CAMS[c]; d = k.get('dist') or float(np.linalg.norm(np.subtract(k['look'], k['pos']))); t = 2 * np.tan(np.radians(k['fov'] / 2)) / FOVPX(w, h); print(f'| {v} | {w}×{h} | {k["fov"]}° | {d:.2f} m | {d * t * 1e3:.2f} mm |')
FOVPX = lambda w, h: h
if __name__ == '__main__':
    a = sys.argv
    if a[1] == 'add': add(a[2], *[int(x) for x in a[3:5]])
    elif a[1] == 'dev': dev(a[2], *[float(x) for x in a[3:4]])
    else: px()
