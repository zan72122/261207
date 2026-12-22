"""本描画：何度でも中断・再開できる積み上げ描画。
python3 forge/final.py add  view w h spp passes   … spp ずつ passes 回足し込む（out/acc_<view>.npz に平均と回数を保存）
python3 forge/final.py dev  view [grain]          … 現像して shots/<view>.png へ。grain=生の粒を残す割合（毛穴や織り目を消さない）"""
import sys; from scene import *
def acc(v): return os.path.join(OUT, f'acc_{v}.npy'), os.path.join(OUT, f'acc_{v}.json')
def add(v, w, h, spp, passes):
    f, g = acc(v); sc = scene(v)
    for _ in range(passes):
        n = json.load(open(g)) if os.path.exists(g) else dict(n=0, w=w, h=h); assert (n['w'], n['h']) == (w, h)
        r = render(sc, 'fin_' + v, w, h, spp, sample0=n['n']); A = np.load(f) if n['n'] else np.zeros_like(r); k = n['n'] + spp
        A = (A * n['n'] + r * spp) / k if n['n'] else r.copy(); A[..., 10] = r[..., 10]; np.save(f + '.tmp.npy', A); os.replace(f + '.tmp.npy', f); n['n'] = k; json.dump(n, open(g, 'w')); print(v, k, 'spp', flush=True)
def develop_final(v, grain=.30, out=None):
    f, g = acc(v); A = np.load(f); n = json.load(open(g))['n']; dn = denoise(A, prefilter=n < 48); raw_ = A[..., :3]
    # 粒の戻し：はみ出した輝点だけ抑え、細部（毛穴・織り・雪粒）が消えないよう生の像を混ぜる
    lim = dn * 1.6 + .03; c = dn * (1 - grain) + np.clip(raw_, dn * .5 - .02, lim) * grain; o = develop(bloom(c)); p = out or f'shots/{v}.png'; save(o, p); print(p, n, 'spp', o.shape)
if __name__ == '__main__':
    a = sys.argv
    if a[1] == 'add': add(a[2], *[int(x) for x in a[3:7]])
    else: develop_final(a[2], float(a[3]) if len(a) > 3 else .30)
