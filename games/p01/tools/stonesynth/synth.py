"""stonesynth — 高さ場を先に作り、色・法線・粗さをすべて同じ高さ場から導く素材生成器。

写真は使わない。工程は「積む → 沈む → 割れる → すり減る → 砂がたまる → 濡れて色づく」の順。
出力（1素材2枚）：
  <name>_a.webp : アルベド（sRGB、谷の遮蔽を少し含む）
  <name>_n.jpg  : R=法線x, G=法線y, B=粗さ
どれも上下左右がつながる。MapSynth など別の生成器の albedo/normal/roughness に
差し替えるときは pack() に渡せば同じ形式になる。
使い方: python synth.py <出力フォルダ> [素材名 ...]
"""
import sys, os
import numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from scipy.interpolate import LinearNDInterpolator
from PIL import Image, ImageDraw

TAU = 2*np.pi

# ---------- 色（OKLCH → linear sRGB） ----------
def oklch(L, C, H):
    h = np.deg2rad(H); a = C*np.cos(h); b = C*np.sin(h)
    l = (L+0.3963377774*a+0.2158037573*b)**3
    m = (L-0.1055613458*a-0.0638541728*b)**3
    s = (L-0.0894841775*a-1.2914855480*b)**3
    return np.stack(np.broadcast_arrays(
        4.0767416621*l-3.3077115913*m+0.2309699292*s,
        -1.2684380046*l+2.6097574011*m-0.3413193965*s,
        -0.0041960863*l-0.7034186147*m+1.7076147010*s), -1).clip(0.002, 1)
def srgb(x):
    x = x.clip(0, 1)
    return np.where(x <= .0031308, 12.92*x, 1.055*x**(1/2.4)-.055)

# ---------- つながる雑音 ----------
class Tile:
    def __init__(s, n, size, seed):
        s.n, s.size, s.rng = n, size, np.random.default_rng(seed)
        s.y, s.x = np.meshgrid((np.arange(n)+.5)/n*size, (np.arange(n)+.5)/n*size, indexing='ij')
        f = np.fft.fftfreq(n, 1/n); s.fx, s.fy = np.meshgrid(f, f)
        s.fr = np.hypot(s.fx, s.fy)
    def fbm(s, beta=2.0, lo=1, hi=1e9, ax=1, ay=1):
        """スペクトル法の雑音。beta が大きいほどなめらか。lo/hi はタイル1枚あたりの波数。"""
        fr = np.hypot(s.fx*ax, s.fy*ay)
        amp = np.where((fr >= lo) & (fr <= hi), np.maximum(fr, 1e-6)**(-beta/2-.5), 0)
        z = np.fft.ifft2(np.fft.fft2(s.rng.standard_normal((s.n, s.n)))*amp).real
        return z/(z.std()+1e-12)
    def worley(s, cells, k=2, jitter=.9):
        """周期つきボロノイ。戻り値：距離(k枚, m), 種番号"""
        g = np.stack(np.meshgrid(np.arange(cells), np.arange(cells)), -1).reshape(-1, 2)
        p = (g+.5+(s.rng.random(g.shape)-.5)*jitter)/cells*s.size
        off = np.array([(i, j) for i in (-1, 0, 1) for j in (-1, 0, 1)])*s.size
        P = (p[None]+off[:, None]).reshape(-1, 2); ids = np.tile(np.arange(len(p)), 9)
        d, i = cKDTree(P).query(np.stack([s.x, s.y], -1).reshape(-1, 2), k=k, workers=-1)
        return d.reshape(s.n, s.n, k), ids[i].reshape(s.n, s.n, k), p
    def warp(s, a, dx, dy):
        c = s.n/s.size
        yy, xx = np.meshgrid(np.arange(s.n), np.arange(s.n), indexing='ij')
        return ndi.map_coordinates(a, [yy+dy*c, xx+dx*c], order=1, mode='grid-wrap')
    def blur(s, a, m): return ndi.gaussian_filter(a, m*s.n/s.size, mode='wrap')
    def normal(s, h, k=1):
        d = s.size/s.n
        gx = (np.roll(h, -1, 1)-np.roll(h, 1, 1))/(2*d)*k
        gy = (np.roll(h, -1, 0)-np.roll(h, 1, 0))/(2*d)*k
        q = 1/np.sqrt(1+gx*gx+gy*gy)
        return -gx*q, gy*q   # 画像の下向き＝v の減少方向（OpenGL 形式）
    def cavity(s, h, radii=(.004, .012, .04), k=60):
        o = 0
        for r in radii: o = o+np.clip((s.blur(h, r)-h)/r, 0, None)
        return np.exp(-o*k/60)

def ss(a, b, x):
    t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def mix(a, b, t):
    t = t[..., None] if (np.ndim(a) == 3 or np.ndim(b) == 3) and np.ndim(t) == 2 else t
    return a*(1-t)+b*t

def pack(out, name, alb, nx, ny, rough, q=86, qn=88):
    a = (srgb(alb)*255+.5).astype(np.uint8)
    Image.fromarray(a).save(f'{out}/{name}_a.webp', quality=q, method=6)
    n = np.stack([nx*.5+.5, ny*.5+.5, rough], -1).clip(0, 1)
    Image.fromarray((n*255+.5).astype(np.uint8)).save(f'{out}/{name}_n.jpg', quality=qn, subsampling=0, optimize=True)
    print(name, a.shape[0], os.path.getsize(f'{out}/{name}_a.webp')//1024, 'KB +', os.path.getsize(f'{out}/{name}_n.jpg')//1024, 'KB', 'mean', alb.mean((0, 1)).round(3))

# ---------- 石組み ----------
def courses(T, rows, wmin, wmax, gap, wob, bond=None):
    """段積みの割り付け。戻り値：目地までの距離(m), 石の番号, 石の中心, 石ごとの局所座標"""
    S = T.size; r = T.rng
    dx = T.blur(T.rng.standard_normal((T.n, T.n)), .10); dx = dx/dx.std()*wob
    dy = T.blur(T.rng.standard_normal((T.n, T.n)), .10); dy = dy/dy.std()*wob
    x = (T.x+dx) % S; y = (T.y+dy) % S
    hs = np.array(rows, float); hs = hs/hs.sum()*S; ys = np.concatenate([[0], np.cumsum(hs)])
    d = np.zeros_like(x); idm = np.zeros(x.shape, int); u = np.zeros_like(x); v = np.zeros_like(x); n = 0
    for j in range(len(hs)):
        m = (y >= ys[j]) & (y < ys[j+1])
        ws = []
        while sum(ws) < S-wmin*.5: ws.append(r.uniform(wmin, wmax))
        ws = np.array(ws)/sum(ws)*S; x0 = r.uniform(0, S) if bond is None else bond*(j % 2)
        xs = np.concatenate([[0], np.cumsum(ws)])
        xx = (x[m]-x0) % S; k = np.clip(np.searchsorted(xs, xx, 'right')-1, 0, len(ws)-1)
        ax = xx-xs[k]; bx = xs[k+1]-xx; ay = y[m]-ys[j]; by = ys[j+1]-y[m]
        ex = np.minimum(ax, bx)-gap/2; ey = np.minimum(ay, by)-gap/2
        R = .035  # 角の丸み
        qx = np.maximum(R-ex, 0); qy = np.maximum(R-ey, 0)
        dist = np.where((ex < R) & (ey < R), R-np.hypot(qx, qy), np.minimum(ex, ey))
        d[m] = dist; idm[m] = n+k; u[m] = ax/ws[k]-.5; v[m] = ay/hs[j]-.5; n += len(ws)
    return d, idm, u, v, n

def limestone_color(T, L=.80, C=.028, H=82, var=1.0):
    """石灰岩の地色：堆積の濃淡、鉄分の黄み、青緑のくすみ"""
    a = T.fbm(2.2, 1, 40); b = T.fbm(1.8, 2, 80); c = T.fbm(1.0, 20, 400)
    return oklch(L+var*(.022*a+.012*c), np.clip(C+var*(.007*b), .004, .09), H+var*(9*a-6*b))

def pave(T):
    """石畳：割り付け → 沈みと傾き → 縁の欠け → ひび → 人の足によるすり減り → 目地の砂"""
    r = T.rng; S = T.size
    d, idm, u, v, n = courses(T, [r.uniform(.8, 1.25) for _ in range(8)], .55, 1.15, .014, .006)
    off = r.normal(0, .0035, n); tx = r.normal(0, .006, n); ty = r.normal(0, .006, n)
    base = off[idm]+tx[idm]*u+ty[idm]*v
    chipn = T.fbm(1.6, 14, 220); big = T.fbm(2, 3, 30)
    edge = .020+.012*np.clip(big, -1, 2)+.006*np.clip(chipn, -1, 2)
    prof = np.clip(d/edge, 0, 1); prof = 1-(1-prof)**2.4
    # 欠け：縁の近くだけ、雑音のしきい値で削る
    chip = ss(1.25, 1.9, T.fbm(1.9, 10, 90)+.4*chipn)*ss(.10, .0, d)
    h = base+.022*prof-.012*chip*ss(0, .02, d)
    # ひび：広い石の一部だけ
    w, _, _ = T.worley(9, 2, 1); wd = T.warp(w[..., 1]-w[..., 0], .03*T.fbm(2, 4, 60), .03*T.fbm(2, 4, 60))
    cracked = (r.random(n) < .20)[idm]
    crack = ss(.012, .0, wd)*cracked*ss(0, .02, d); h -= .007*crack
    # 表面：のみ跡（低い所に残り、踏まれた所は消える）と小さなくぼみ
    worn = ss(-.6, 1.0, T.fbm(2.4, 1, 14)+.6*ss(.02, .25, d))
    ang = r.uniform(0, np.pi, n)[idm]
    chis = np.sin((T.x*np.cos(ang)+T.y*np.sin(ang))*TAU/.022+1.8*T.fbm(1.6, 6, 60))
    h += .0010*chis*(1-worn)*ss(-.3, .7, T.fbm(1.8, 5, 60))+.0016*T.fbm(1.7, 6, 120)*(1-.5*worn)+.0005*T.fbm(.8, 60, 700)
    pit = ss(1.75, 2.3, T.fbm(1.2, 30, 160)); h -= .0028*pit*(1-.5*worn)
    # 砂：低い所から埋まる
    grain = T.fbm(.3, 200, 900); sandh = .0085+.0045*T.fbm(2.2, 1, 18)+.0006*T.fbm(1.5, 10, 100)
    sand = ss(-.0015, .0025, sandh-h); H = np.maximum(h, sandh*sand+h*(1-sand))+.00035*grain*sand
    # 色
    tone = r.normal(0, .034, n)[idm]; hue = r.normal(0, 4, n)[idm]; chroma = r.normal(0, .004, n)[idm]
    warmer = (r.random(n) < .16)[idm]
    a = T.fbm(2.1, 2, 60); b = T.fbm(1.7, 3, 120)
    strat = np.sin((T.y+.05*T.fbm(2.3, 1, 14))*TAU/.055*(.7+.6*(ang/np.pi)))*.010
    L = .755+tone+.020*a+.012*T.fbm(1, 30, 500)+strat+.022*worn-.10*crack-.05*pit-.02*warmer
    C = np.clip(.030+chroma+.003*b+.010*warmer, .012, .06); Hh = 80+hue+3*a-8*warmer
    col = oklch(L, C, Hh)
    fresh = oklch(L+.05, .022, 88); col = mix(col, fresh, chip*.6)
    algae = ss(.2, 1.5, T.fbm(2.2, 2, 40)+1.2*ss(.06, 0, d))*(1-worn*.7)*.38
    col = mix(col, oklch(L-.13, .042, 165), algae)
    sc = oklch(.80+.012*grain+.012*T.fbm(1.6, 4, 60), .036, 80); col = mix(col, sc, sand*.92)
    cav = T.cavity(H, (.003, .010, .03), 26)
    rough = .80-.22*worn*(1-sand)+.05*b-.06*algae; rough = mix(rough, .94, sand)
    nx, ny = T.normal(H, 1.0)
    return col*(.42+.58*cav)[..., None], nx, ny, rough.clip(.35, 1), H

def ashlar(T):
    """切り石の壁：規則的な段、風化した縁、水だれの筋"""
    r = T.rng
    d, idm, u, v, n = courses(T, [1, 1, 1, 1, 1, 1], .85, 1.25, .010, .0035, bond=.5)
    base = r.normal(0, .0045, n)[idm]+r.normal(0, .004, n)[idm]*u+r.normal(0, .005, n)[idm]*v
    e = .018+.008*np.clip(T.fbm(2, 6, 80), -1, 2); prof = 1-(1-np.clip(d/e, 0, 1))**2.2
    chip = ss(1.4, 2.0, T.fbm(1.9, 10, 90))*ss(.09, 0, d)
    ero = T.fbm(2.0, 3, 60, ax=.45)       # 横に長い層のえぐれ
    pit = ss(1.5, 2.3, T.fbm(1.2, 24, 150, ax=.6))
    h = base+.020*prof-.014*chip*ss(0, .02, d)+.0020*ero+.0009*T.fbm(1.4, 20, 300)-.0035*pit*ss(-.2, 1.2, T.fbm(2.2, 2, 14))
    tone = r.normal(0, .028, n)[idm]; hue = r.normal(0, 3.5, n)[idm]
    a = T.fbm(2.1, 2, 60)
    L = .775+tone+.018*a+.012*ero+.010*T.fbm(1, 30, 500)-.06*pit
    col = oklch(L, np.clip(.030+.003*T.fbm(1.8, 3, 90), .012, .06), 80+hue+3*a)
    streak = ss(.3, 2.0, T.fbm(1.5, 2, 200, ax=.9, ay=14)+.5*T.fbm(2, 1, 12))
    col = mix(col, oklch(L-.10, .034, 170), streak*.42)
    joint = ss(.006, -.004, d); col = mix(col, oklch(.62, .03, 80), joint*.55)
    cav = T.cavity(h, (.003, .010, .03), 26)
    nx, ny = T.normal(h)
    return col*(.40+.60*cav)[..., None], nx, ny, (.82-.05*a+.05*pit-.10*streak).clip(.4, 1), h

def limestone(T):
    """柱と縁石に使う、目地のない磨かれた石灰岩。貝の化石がうすく見える"""
    h = .0011*T.fbm(1.9, 3, 80)+.0004*T.fbm(1, 40, 700)
    pit = ss(1.7, 2.5, T.fbm(1.1, 26, 170)); h -= .0022*pit
    a = T.fbm(2.1, 1, 40); b = T.fbm(1.6, 4, 120)
    w, ids, _ = T.worley(13, 2, 1); wx = T.warp(w[..., 0], .02*b, .02*a)
    ring = np.sin(wx*TAU/.017)*ss(.085, .03, wx)*(T.rng.random(169) < .20)[ids[..., 0]]
    h += .0004*ring
    vein = ss(.10, 0, np.abs(T.fbm(2.4, 1, 24)))*ss(-.2, 1.2, T.fbm(2.2, 1, 9))
    L = .815+.020*a+.010*T.fbm(1, 30, 500)-.05*pit+.022*ring-.045*vein
    col = oklch(L, np.clip(.028+.003*b+.010*vein, .012, .06), 82+3*a-8*vein)
    cav = T.cavity(h, (.003, .010), 26); nx, ny = T.normal(h)
    return col*(.5+.5*cav)[..., None], nx, ny, (.62+.07*b+.18*pit-.06*vein).clip(.35, 1), h

def _facets(T, n, seed_amp, wx=0, wy=0):
    """割れ面：点の高さを三角の面でつなぐ。折れ目はまっすぐだが、段差はない（つながる）"""
    g = np.stack(np.meshgrid(np.arange(n), np.arange(n)), -1).reshape(-1, 2); p = (g+.5+(T.rng.random(g.shape)-.5)*.95)/n*T.size; z = T.rng.standard_normal(len(p))*seed_amp
    off = np.array([(i, j) for i in (-1, 0, 1) for j in (-1, 0, 1)])*T.size; P = (p[None]+off[:, None]).reshape(-1, 2); Z = np.tile(z, 9); m = ((P > -T.size*.35) & (P < T.size*1.35)).all(1)
    return LinearNDInterpolator(P[m], Z[m])(np.stack([T.x+wx, T.y+wy], -1).reshape(-1, 2)).reshape(T.n, T.n)

def rock(T):
    """海の岩：水平に積もった石灰岩の層。層ごとに厚みと出入りがちがい、縦の割れ目で切れ、水が上の角を丸め、下をえぐる。
    2枚目の B には、ざらつきでなく高さ（0=くぼみ, 1=出っぱり）を入れる。materials.js の ROCK が、重ね方と堆積に使う"""
    r = T.rng; S = T.size; a = T.fbm(2.3, 1, 24); b = T.fbm(1.9, 3, 110); g = T.fbm(1.25, 24, 420)
    x = (T.x+.05*T.fbm(2.2, 3, 40)) % S; y = (T.y+.13*T.fbm(2.8, 1, 5)+.013*T.fbm(2.5, 6, 60)) % S; fade = .25+.75*ss(-.9, .7, T.fbm(2.4, 2, 14, ay=2))
    hs = np.array([.66, .27, .92, .19, .50, .74, .31, .58, .17, .82, .40, .46]); hs = hs/hs.sum()*S; ys = np.concatenate([[0], np.cumsum(hs)])
    h = np.zeros_like(x); tone = np.zeros_like(x); cool = np.zeros_like(x); gap = np.zeros_like(x); shelf = np.zeros_like(x); lam = np.zeros_like(x)
    for j, H in enumerate(hs):
        m = (y >= ys[j]) & (y < ys[j+1]); ay = y[m]-ys[j]; by = ys[j+1]-y[m]
        ws = []
        while sum(ws) < S-.5: ws.append(r.uniform(1.1, 3.6)*(.28+H*.75))
        ws = np.array(ws)/sum(ws)*S; xs = np.concatenate([[0], np.cumsum(ws)]); n = len(ws); sl = r.normal(0, .30)
        xx = (x[m]+sl*(ay-H/2)-r.uniform(0, S)) % S; k = np.clip(np.searchsorted(xs, xx, 'right')-1, 0, n-1); ax = xx-xs[k]; bx = xs[k+1]-xx
        jw = np.where(r.random(n) < .55, r.uniform(.03, .06, n), .010); wl = jw[k]; wr = jw[(k+1) % n]; J = np.maximum(np.clip(1-ax/wl, 0, 1), np.clip(1-bx/wr, 0, 1))*np.where(np.minimum(ax, bx) == ax, wl, wr)/.06
        o = r.normal(0, .032, n)[k]+(.028 if j % 2 else -.012); tl = r.normal(0, .10, n)[k]*(ax/ws[k]-.5)*np.minimum(ws[k], 1.0)
        rt = np.minimum(.16, H*.42); top = np.clip(1-ay/rt, 0, 1)**2; bot = np.clip(1-by/.032, 0, 1)*fade[m]
        h[m] = o+tl-.070*top*(.4+.6*fade[m])-.060*bot**1.5-.045*J**1.3
        tone[m] = r.normal(0, .020)+r.normal(0, .014, n)[k]; cool[m] = 1.0*(j in (1, 4, 8, 10)); gap[m] = np.maximum(bot, J); shelf[m] = top
        q = (ay/(.050+.03*r.random())) % 1; lam[m] = ss(0, .12, q)*ss(1, .55, q)*(1 if j in (0, 3, 5, 9) else .35)
    h = T.blur(h, .007)
    f1 = _facets(T, 12, .046, .04*b, .03*a); f2 = _facets(T, 32, .0125, .012*b, .01*b)
    h += T.blur(f1+f2, .005)+.0045*lam*ss(-.2, 1, T.fbm(2.2, 2, 40))
    run = T.fbm(2.0, 5, 60, ay=5); h -= .012*ss(.3, 1.6, run)*(1-shelf)                   # 流れ落ちる水がけずった、たての浅い溝
    dish = ss(1.45, 2.3, T.fbm(2.4, 7, 34)); h -= .016*dish; h += .006*b+.0019*g         # まばらで大きめのくぼみと、石の肌
    hi = h-T.blur(h, .10); hb = h-T.blur(h, .30); nx, ny = T.normal(h, 1.0)
    # 色：層ごとの地色 → 角のすれ → 水のしみ → 藻 → サンゴ色の付着 → たなに積もった砂
    L = .690+tone+.022*a+.45*np.clip(hi, -.07, .07)+.013*g; C = np.clip(.027+.004*b-.012*cool, .010, .045); col = oklch(L-.030*cool, C, 82+4*a+50*cool)
    wet = ss(.4, 1.8, T.fbm(2.2, 3, 60, ay=4)); col = mix(col, oklch(L-.075, .022, 130), wet*.45)
    alg = ss(.2, 1.7, T.fbm(2.3, 2, 60)+9*np.clip(-hi, -.05, .08)); col = mix(col, oklch(L-.045+.012*g, .040, 160), alg*.58)
    crn = T.fbm(2.1, 4, 90); cr = ss(1.30, 2.0, crn+6*np.clip(hi, -.05, .05)); col = mix(col, oklch(L+.04+.02*g, .050, 30), cr*.62)
    dep = T.blur(ss(.08, .45, ny), .008)*ss(-.6, .6, a+b); col = mix(col, oklch(.79+.012*g, .030, 86), dep*.55)
    cav = T.cavity(h, (.006, .02, .07), 11); col = mix(col, oklch(.40, .030, 175), ss(.35, 1, gap)*.45)
    return col*(.40+.60*cav)[..., None], nx, ny, (.5+hb/.16).clip(0, 1), h

def sand(T):
    """海の砂：流れが作る左右非対称の砂紋"""
    a = T.fbm(2.6, 1, 6); b = T.fbm(2.2, 2, 20)
    k = round(T.size/.16); ph = (T.y/T.size*k+.55*a+.16*b) % 1
    rip = np.where(ph < .68, ss(0, .68, ph), 1-ss(.68, 1, ph))
    amp = .5+.5*ss(-1, 1, T.fbm(2.4, 1, 6)); g = T.fbm(.2, 180, 900)
    h = .012*rip*amp+.004*b+.0006*g
    shells = ss(3.1, 3.5, T.fbm(.9, 60, 260))
    L = .80+.030*rip*amp+.016*g+.010*b+.08*shells
    col = oklch(L, .036-.008*rip, 82-6*b); cav = T.cavity(h, (.006, .02), 20)
    nx, ny = T.normal(h)
    return col*(.55+.45*cav)[..., None], nx, ny, np.full_like(h, .93), h

def _tesserae(T, cells):
    w, ids, p = T.worley(cells, 2, .42)
    d = (w[..., 1]-w[..., 0])*.5
    return d, ids[..., 0], p

def _mosaic(T, d, i, p, cid, pal, cell):
    r = T.rng; n = len(p)
    pal = np.array(pal); L, C, H = pal[cid].T
    L = L+r.normal(0, .035, n); C = np.clip(C+r.normal(0, .012, n), .01, .2); H = H+r.normal(0, 7, n)
    col = oklch(L, C, H)[i]; g = cell*.10
    face = ss(0, g, d-cell*.055)
    tilt = r.normal(0, .05, (n, 2)); off = r.normal(0, .0006, n)
    lx = (T.x-p[i, 0]+T.size/2) % T.size-T.size/2; ly = (T.y-p[i, 1]+T.size/2) % T.size-T.size/2
    h = .0035*face+face*(off[i]+tilt[i, 0]*lx+tilt[i, 1]*ly)+.0002*T.fbm(1.2, 40, 500)
    grout = oklch(.60+.03*T.fbm(1.6, 4, 90), .028, 85); lost = (r.random(n) < .012)[i]
    col = mix(grout, col, face*(1-lost)); gold = (cid == len(pal)-1)[i]*face
    cav = T.cavity(h, (.002, .006), 20); nx, ny = T.normal(h)
    rough = mix(np.full_like(h, .85), .30+.10*r.random(n)[i], face)
    return col*(.5+.5*cav)[..., None], nx, ny, rough, h

def mosaic(T):
    """池の底：青海波のモザイク"""
    cells = 72; cell = T.size/cells; d, i, p = _tesserae(T, cells)
    R = T.size/6; rr = np.zeros(len(p))
    # 青海波：下の列ほど手前。半径 R の円を千鳥に置く
    for row in range(-2, 28):                       # 後の行（下）ほど手前に重なる
        cy = row*R*.5; ox = (row % 2)*R
        cx = np.round((p[:, 0]-ox)/(2*R))*2*R+ox
        q = np.hypot(p[:, 0]-cx, p[:, 1]-cy); m = q < R; rr[m] = q[m]/R
    t = rr
    cid = np.select([t > .90, t > .74, t > .58, t > .42, t > .26], [5, 0, 1, 2, 3], 4)
    pal = [(.46, .095, 235), (.60, .100, 212), (.74, .075, 196), (.86, .040, 180), (.90, .030, 95), (.78, .115, 82)]
    return _mosaic(T, d, i, p, cid, pal, cell)

def medallion(T):
    """床の中心の大きな丸いモザイク：貝のひだと波と星（つながらない1枚もの）"""
    cells = 170; cell = T.size/cells; d, i, p = _tesserae(T, cells)
    c = T.size/2; x = p[:, 0]-c; y = p[:, 1]-c; q = np.hypot(x, y)/c; a = np.arctan2(y, x)
    cid = np.full(len(p), 4)
    star = np.cos(a*8)*.10+.30; cid[q < .46] = 1
    cid[(q < star+.045)] = 7; cid[q < star] = 5; cid[q < .13] = 0; cid[q < .10] = 7
    fl = np.abs(((a/TAU*32) % 1)-.5)                                     # 貝のひだ
    ring = (q >= .50) & (q < .74); lob = .70+.035*np.cos(a*32)
    cid[ring & (q < lob)] = np.where(fl[ring & (q < lob)] < .17, 6, 5); cid[ring & (q >= lob)] = 0
    wv = .84+.028*np.sin(a*24+np.sin(a*24)*.7)
    cid[(q >= .74) & (q < .755)] = 7; cid[(q >= .755) & (q < wv)] = 2; cid[(q >= wv) & (q < .93)] = 0
    cid[(np.abs(q-wv) < .010) & (q > .76)] = 3
    cid[(q >= .93) & (q < .96)] = 7; cid[q >= .96] = 4; cid[(q >= .46) & (q < .50)] = 7
    pal = [(.44, .095, 238), (.58, .095, 214), (.72, .080, 196), (.88, .030, 175), (.82, .030, 85), (.88, .040, 60), (.74, .110, 25), (.78, .115, 82)]
    return _mosaic(T, d, i, p, cid, pal, cell)

def bronze(T):
    """青銅：緑青がまだらに残り、触られた所は金色に光る。B=粗さ、金属度は緑青の少なさから出す"""
    a = T.fbm(2.2, 2, 60); b = T.fbm(1.7, 5, 200); pat = ss(-.7, .5, a+.55*b)
    h = .0010*pat+.0007*b*pat+.0003*T.fbm(1.2, 30, 500); ham = T.fbm(2.0, 10, 40); h += .0010*ham*(1-pat)
    met = oklch(.62+.03*b, .085, 72); ver = oklch(.60+.045*b, .062, 178+8*a)
    col = mix(met, ver, pat*.92); cav = T.cavity(h, (.003, .01), 20); nx, ny = T.normal(h)
    return col*(.55+.45*cav)[..., None], nx, ny, mix(.34+.05*b, .80, pat).clip(.2, 1), h

# ---------- 浮き彫り ----------
def _inflate(mask, r, p=.5):
    """影絵の形を、縁から r 画素でふくらむ浮き彫りにする"""
    d = ndi.distance_transform_edt(mask); t = np.clip(d/r, 0, 1); return (1-(1-t)**2)**p
def _poly(W, H, polys, ssn=1):
    im = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(im)
    for P in polys: dr.polygon([tuple(q) for q in P], fill=255)
    return np.asarray(im) > 127
def _bez(P, n=40):
    P = np.array(P, float); t = np.linspace(0, 1, n)[:, None]; out = []
    for k in range(0, len(P)-3, 3):
        a, b, c, d = P[k:k+4]; out.append((1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d)
    return np.concatenate(out)

def scallop(W, cx, cy, R, ribs=11):
    """帆立貝の浮き彫り。戻り値：高さ0..1"""
    y, x = np.mgrid[0:W, 0:W].astype(float); x = (x-cx)/R; y = (cy-y)/R     # y 上向き、蝶つがいは下
    yy = y+.78; r = np.hypot(x, yy); a = np.arctan2(x, yy); amax = 1.02
    t = np.clip(np.abs(a)/amax, 0, 1); edge = 1.62*(1-.17*t**2.2)+.035*np.cos(a/amax*np.pi*ribs)
    inside = (np.abs(a) < amax) & (r < edge); rib = .5+.5*np.cos(a/amax*np.pi*ribs)
    body = np.clip(1-(r/edge)**5, 0, 1)**.5*np.clip(r/.35, 0, 1)**.4*np.clip((1-t)*9, 0, 1)**.5
    gro = .5+.5*np.cos(r*34); h = np.where(inside, body*(.58+.36*rib**.8+.045*gro*(r > .5)), 0)
    ear = (np.abs(x) < .46-.25*np.clip(yy-.02, 0, 1)) & (yy > -.10) & (yy < .20)
    return np.maximum(h, np.where(ear, _inflate(ear, R*.07)*.45, 0))

def trim(T):
    """浮き彫りの帯 4段：上から 波、貝と真珠、組みひも、魚の行列"""
    n = T.n; q = n//4; h = np.zeros((n, n)); y, x = np.mgrid[0:q, 0:n].astype(float)
    def frame(b):  # 帯の上下の縁どり
        yy = np.abs(np.arange(q)/q-.5)[:, None]*2; return np.maximum(b*.8, ss(.86, .90, yy)*(1-ss(.965, 1, yy))*.55)
    # 波（渦巻く波頭）
    P = n/6; b = np.zeros((q, n))
    for k in range(-1, 8):
        cx = (k+.5)*P; cy = q*.50; X = x-cx; Y = y-cy; r = np.hypot(X, Y); a = np.arctan2(Y, X)
        for turn in range(3):
            rr = P*.40*np.exp(-.24*(a+np.pi+TAU*turn)); wd = np.maximum(P*.075*np.exp(-.10*(a+np.pi+TAU*turn)), 2)
            b = np.maximum(b, np.clip(1-((r-rr)/wd)**2, 0, 1)**.5)
        t = np.clip((x-(cx-P*.40))/(P), -.02, 1); mid = q*.50+q*.27*np.sin(np.clip(t, 0, 1)*np.pi)**1.0
        on = (x > cx-P*.42) & (x < cx+P*.62); b = np.maximum(b, np.where(on, np.clip(1-((y-mid)/(P*.062))**2, 0, 1)**.5, 0))
        for s in range(3): b = np.maximum(b, np.clip(1-(np.hypot(x-cx-P*.03*s, y-q*(.83))/(q*.03))**2, 0, 1)**.5*0)
    h[0:q] = frame(b)
    # 貝と真珠
    b = np.zeros((q, n)); P = n/8; s = scallop(q, q/2, q*.52, q*.34, 9)
    for k in range(8):
        x0 = int((k+.5)*P-q/2)
        for j in range(q): b[:, (x0+j) % n] = np.maximum(b[:, (x0+j) % n], s[:, j])
        px = k*P
        for w in (0, n): b = np.maximum(b, np.sqrt(np.clip(1-((x-px-w)**2+(y-q*.5)**2)/(q*.10)**2, 0, 1))*.9)
        for dy in (-.24, .24):
            for w in (0, n): b = np.maximum(b, np.sqrt(np.clip(1-((x-px-w)**2+(y-q*(.5+dy))**2)/(q*.05)**2, 0, 1))*.6)
    h[q:2*q] = frame(b)
    # 組みひも
    b = np.zeros((q, n)); P = n/10
    for sgn in (1, -1):
        c = q*.5+sgn*q*.20*np.sin(x/P*np.pi); up = .5+.5*np.cos(x/P*np.pi*1+(np.pi/2 if sgn > 0 else -np.pi/2))
        t = np.clip(1-((y-c)/(q*.105))**2, 0, 1)**.5; gro = 1-.28*np.exp(-((y-c)/(q*.03))**2)
        b = np.maximum(b, t*gro*(.65+.35*up))
    for k in range(11): b = np.maximum(b, np.sqrt(np.clip(1-((x-(k+.5)*P)**2+(y-q*.5)**2)/(q*.075)**2, 0, 1))*.8)
    h[2*q:3*q] = frame(b)
    # 魚の行列と波
    b = np.zeros((q, n)); P = n/5
    fish = _bez([(-.42, 0), (-.25, -.20), (.10, -.21), (.27, -.03), (.33, -.07), (.40, -.15), (.47, -.17), (.43, -.06), (.43, .06), (.47, .17), (.40, .15), (.33, .07), (.27, .03), (.10, .19), (-.25, .18), (-.42, 0)])
    fin = _bez([(-.10, -.15), (-.02, -.30), (.10, -.30), (.16, -.26), (.12, -.20), (.12, -.16), (.13, -.12), (.05, -.12), (-.05, -.12), (-.10, -.15)])
    for k in range(5):
        cx = (k+.5)*P; cy = q*(.44+.05*(-1)**k); sc = q*.92
        for w in (-n, 0, n):
            m = _poly(n, q, [fish*sc+[cx+w, cy]]); 
            if not m.any(): continue
            f = _inflate(m, q*.13); X = (x-cx-w)/sc; Y = (y-cy)/sc
            sca = .10*np.maximum(0, np.cos((X*1.0+np.abs(np.sin(Y*48))*.018)*TAU/.055))*(X > -.20)*(X < .24)
            eye = np.exp(-(((X+.31)**2+(Y+.03)**2)/.022**2)**2)
            gill = np.exp(-((np.hypot(X+.13, Y*.8)-.13)/.010)**2)*(X < -.13+.14)*(X > -.13)*0
            b = np.maximum(b, f*(.80+sca)-.22*eye*f)
            m2 = _poly(n, q, [fin*sc+[cx+w, cy]]); b = np.maximum(b, _inflate(m2, q*.05)*(.42+.10*np.cos(X*160)))
        for w in (0, n): b = np.maximum(b, np.sqrt(np.clip(1-((x-(k*P)-w)**2+(y-q*.36)**2)/(q*.045)**2, 0, 1))*.6)
    wave = q*.80+q*.045*np.sin(x/n*TAU*15); b = np.maximum(b, np.clip(1-((y-wave)/(q*.035))**2, 0, 1)**.5*.6)
    h[3*q:] = frame(b)
    h = ndi.gaussian_filter(h, 1.1, mode='wrap')
    H = h*.034; wear = .0016*T.fbm(1.8, 4, 120)+.0004*T.fbm(1, 40, 600); pit = ss(1.7, 2.4, T.fbm(1.1, 26, 170)); H = H+wear-.0022*pit
    a = T.fbm(2.1, 1, 40); cav = T.cavity(H, (.005, .015, .04), 30)
    L = .80+.02*a+.03*h-.05*pit+.010*T.fbm(1, 30, 500); col = oklch(L, .028, 82+6*a)
    dirt = ss(.92, .55, cav); col = mix(col, oklch(L-.18, .040, 160), dirt*.6)
    nx, ny = T.normal(H); return col*(.40+.60*cav)[..., None], nx, ny, (.68+.14*dirt).clip(.3, 1), H

def panel(T):
    """壁の丸い浮き彫り 2×2：貝、クジラ、タツノオトシゴ、カメ"""
    n = T.n; q = n//2; H = np.zeros((n, n)); y, x = np.mgrid[0:q, 0:q].astype(float); X = (x-q/2)/(q/2); Y = (q/2-y)/(q/2)
    R = np.hypot(X, Y); A = np.arctan2(Y, X)
    ringw = np.clip(1-((R-.86)/.055)**2, 0, 1)**.5*.7
    k = 40; pa = (A/TAU*k) % 1-.5; pearl = np.sqrt(np.clip(1-((R-.76)**2+(pa*TAU/k*.76)**2)/.026**2, 0, 1))*.45
    fr = np.maximum(ringw, pearl); bowl = -.35*np.clip(1-(R/.72)**2, 0, 1)
    def P(*b): return _bez(list(b))
    def m(poly): return _poly(q, q, [np.stack([poly[:, 0]*q/2+q/2, q/2-poly[:, 1]*q/2], -1)])
    c = [fr+np.where(R < .70, scallop(q, q/2, q*.50, q*.27, 13), 0)]
    whale = P((-.60, .02), (-.60, .30), (-.20, .38), (.12, .26), (.30, .18), (.40, .10), (.46, .22), (.42, .36), (.52, .40), (.60, .38), (.56, .26), (.56, .20), (.64, .16), (.66, .06), (.52, .06), (.46, .04), (.40, -.10), (.10, -.30), (-.20, -.30), (-.50, -.28), (-.62, -.16), (-.60, .02))
    w = m(whale); f = _inflate(w, q*.12)
    groove = .10*np.cos((Y+.25*X*X)*70)*(Y < -.02+.1*X)*(X < .12)*(X > -.58)
    eye = np.exp(-((X+.36)**2+(Y-.06)**2)/.020**2); fin = m(P((-.16, -.14), (-.10, -.34), (.02, -.44), (.12, -.44), (.10, -.34), (.06, -.22), (.02, -.12), (-.04, -.10), (-.10, -.10), (-.16, -.14)))
    sp = 0
    for s in (-1, 1): sp = np.maximum(sp, np.clip(1-((X+.22-s*(.02+.20*np.clip(Y-.36, 0, 1)**.7*1.2))/.022)**2, 0, 1)**.5*(Y > .36)*(Y < .56))
    c.append(fr+np.maximum(np.maximum(f*(.8+groove)-.25*eye*f, _inflate(fin, q*.05)*1.0*fin), sp*.5))
    # タツノオトシゴ：太さの変わる曲線を重ねる
    t = np.linspace(0, 1, 240); cx = np.where(t < .5, .10*np.sin(t*2*np.pi)+.02, 0); cy = .36-.80*t
    th = np.clip(t-.62, 0, 1)/.38*TAU*1.25; rad = .15*(1-np.clip(t-.62, 0, 1)/.38*.72)
    bx, by = .10*np.sin(.62*2*np.pi)+.02, .36-.80*.62
    cx = np.where(t < .62, .10*np.sin(t*2*np.pi)+.02, bx+.15-rad*np.cos(th)); cy = np.where(t < .62, .36-.80*t, by-rad*np.sin(th))
    wd = np.interp(t, [0, .12, .34, .62, 1], [.07, .10, .15, .075, .020]); b = np.zeros((q, q))
    for i in range(0, 240): b = np.maximum(b, np.sqrt(np.clip(1-((X-cx[i])**2+(Y-cy[i])**2)/wd[i]**2, 0, 1))*(wd[i]/.15)**.4*(.82+.18*np.cos(i*.9)))
    head = [(-.02, .42, .095), (-.09, .40, .070), (-.15, .375, .048), (-.21, .355, .036), (-.26, .34, .034)]
    for hx, hy, hr in head: b = np.maximum(b, np.sqrt(np.clip(1-((X-hx)**2+(Y-hy)**2)/hr**2, 0, 1))*.8)
    for i in range(4):
        aa = np.deg2rad(60+i*28); b = np.maximum(b, np.sqrt(np.clip(1-((X+.0-.12*np.cos(aa))**2+(Y-.44-.10*np.sin(aa))**2)/.035**2, 0, 1))*.55)
    df = m(P((.12, .16), (.26, .22), (.36, .14), (.34, .02), (.32, -.06), (.22, -.06), (.12, -.04), (.14, .02), (.14, .10), (.12, .16))); b = np.maximum(b, _inflate(df, q*.04)*(.40+.09*np.cos((Y+X*.4)*110)))
    b -= .25*np.exp(-((X+.045)**2+(Y-.435)**2)/.018**2); c.append(fr+np.clip(b, 0, 1))
    # カメ
    sh = np.sqrt(np.clip(1-(X/.30)**2-((Y+.02)/.36)**2, 0, 1)); hexs = np.zeros_like(X)
    pts = np.array([(0, .16), (0, -.04), (0, -.24), (.17, .08), (-.17, .08), (.17, -.13), (-.17, -.13)]); D = np.sort(np.stack([np.hypot(X-a0, Y-b0) for a0, b0 in pts]), 0); hexs = ss(.0, .045, D[1]-D[0])
    b = sh*(.72+.28*hexs)
    for sx in (-1, 1):
        for py in (P((.18, .22), (.34, .44), (.56, .46), (.62, .30), (.50, .28), (.36, .18), (.26, .06), (.22, .10), (.18, .16), (.18, .22)), P((.18, -.24), (.26, -.30), (.38, -.46), (.34, -.54), (.24, -.52), (.14, -.42), (.12, -.32), (.14, -.28), (.16, -.26), (.18, -.24))):
            pp = py.copy(); pp[:, 0] *= sx; b = np.maximum(b, _inflate(m(pp), q*.05)*(.5+.05*np.cos(R*120)))
    b = np.maximum(b, np.sqrt(np.clip(1-(X/.105)**2-((Y-.45)/.13)**2, 0, 1))*.62); c.append(fr+b)
    for i, e in enumerate(c):
        j0, i0 = (i//2)*q, (i % 2)*q; H[j0:j0+q, i0:i0+q] = np.where(R < .80, np.maximum(e, 0)*.9+bowl, e)
    H = ndi.gaussian_filter(H, 1.2)
    h = H; HH = h*.055+.0018*T.fbm(1.8, 4, 120)+.0004*T.fbm(1, 40, 600); pit = ss(1.7, 2.4, T.fbm(1.1, 26, 170)); HH -= .0022*pit
    a = T.fbm(2.1, 1, 40); cav = T.cavity(HH, (.006, .02, .05), 26)
    L = .80+.02*a-.05*pit+.02*h; col = oklch(L, .028, 82+6*a); dirt = ss(.92, .5, cav); col = mix(col, oklch(L-.18, .042, 162), dirt*.6)
    nx, ny = T.normal(HH); return col*(.38+.62*cav)[..., None], nx, ny, (.68+.14*dirt).clip(.3, 1), HH

MATS = {  # 名前: (関数, 画素, 一辺の長さm, 種)
    'pave': (pave, 2048, 5.0, 11), 'ashlar': (ashlar, 1024, 3.0, 12), 'limestone': (limestone, 1024, 2.0, 13),
    'rock': (rock, 1024, 6.0, 14), 'sand': (sand, 1024, 4.0, 15), 'mosaic': (mosaic, 1024, 2.4, 16),
    'medallion': (medallion, 1536, 6.0, 17), 'bronze': (bronze, 512, 1.0, 18), 'trim': (trim, 1024, 2.0, 19), 'panel': (panel, 1024, 3.0, 20)}

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for k in (sys.argv[2:] or MATS):
        f, n, size, seed = MATS[k]; T = Tile(n, size, seed); alb, nx, ny, ro, h = f(T); pack(out, k, alb, nx, ny, ro, *((85, 87) if k == 'rock' else ()))
        if os.environ.get('PREVIEW'):
            l = np.array([-.5, .6, .62]); l /= np.linalg.norm(l); nz = np.sqrt(np.clip(1-nx**2-ny**2, 0, 1))
            sh = np.clip(nx*l[0]+ny*l[1]+nz*l[2], 0, 1)*1.25+.18; im = (srgb(alb*sh[..., None])*255).astype(np.uint8)
            Image.fromarray(im).resize((768, 768), Image.LANCZOS).save(f"{os.environ['PREVIEW']}/{k}.png")
