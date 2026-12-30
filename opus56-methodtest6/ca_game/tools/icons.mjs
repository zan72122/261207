import { chromium } from 'playwright'; import { writeFileSync, mkdirSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; const root = new URL('..', import.meta.url).pathname, T = root + 'tmp/'; mkdirSync(T, { recursive: true }); execFileSync('node', [root + 'tools/build.mjs', 'src/icons.js', T + 'icons.html', '--dev']);
const O = ['bell', 'tall', 'wide', 'rabbit', 'squirrel', 'hedgehog', 'frog', 'owl', 'fox', 'bear', 'fawn', 'mouse']; const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await Promise.all([0, 1, 2, 3].map(async w => { const p = await b.newPage({ viewport: { width: 384, height: 384 } }); p.on('pageerror', e => console.log(e.message)); await p.goto('file://' + T + 'icons.html'); await p.waitForFunction('window.__ready'); for (let i = w; i < O.length; i += 4) for (const on of i < 3 ? [0, 1] : [1]) for (const wh of [0, 1]) writeFileSync(`${T}${O[i]}_${on}_${wh}.png`, Buffer.from((await p.evaluate(([k, o, w]) => window.__icon(k, o, w), [O[i], on, wh])).split(',')[1], 'base64')); })); await b.close();
writeFileSync(T + 'mat.py', `# 生の絵を切り出して 12種×2段の1枚にする。上の段=まだ（色を抜いた、ねむりの色）、下の段=見つけた（色つき）
import numpy as np
from PIL import Image
O = ${JSON.stringify(O)}; C = 128
# 切り出す窓 [まんなかx, 上y, 大きさ]（384の絵の画素）。ほかはまるに収まるように自動
WIN = {'bell_0': (188, 118, 268), 'bell_1': (188, 84, 292), 'tall_0': (186, 120, 196), 'tall_1': (190, 62, 218), 'wide_0': (191, 138, 246), 'wide_1': (188, 52, 334), 'fox_1': (172, 46, 256), 'bear_1': (190, 20, 272), 'fawn_1': (204, 22, 236)}
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - .055)
M1 = np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]]); M2 = np.array([[.2104542553,.7936177850,-.0040720468],[1.9779984951,-2.4285922050,.4505937099],[.0259040371,.7827717662,-.8086757660]])
lab = lambda c: np.cbrt(lin(c) @ M1.T) @ M2.T
rgb = lambda l: np.clip(srgb((l @ np.linalg.inv(M2).T) ** 3 @ np.linalg.inv(M1).T), 0, 1)
yy, xx = np.mgrid[0:C, 0:C]; R = np.hypot(xx - C / 2 + .5, yy - C / 2 + .5); round_ = np.where(yy > C / 2, np.clip(C * .485 - R, 0, 1), 1)
W = np.zeros((2 * C, 12 * C, 4), 'u1')
for i, k in enumerate(O):
  for row in (0, 1):
    n = f'{k}_{row if i < 3 else 1}'; a, b = [np.asarray(Image.open(f'${T}{n}_{w}.png').convert('RGB')).astype(float) / 255 for w in (0, 1)]
    al = np.clip(1 - (b - a).mean(-1) / (b - a)[:8, :8].mean(), 0, 1); al = np.clip((al - .03) / .94, 0, 1)
    ys, xs = np.nonzero(al > .5); edge = min(xs.min(), ys.min(), 383 - xs.max(), 383 - ys.max()); assert edge > 3, (n, '撮った絵が端で切れている', edge)
    if n in WIN: cx, ty, S = WIN[n]
    else: cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2; S = np.percentile(np.hypot(xs - cx, ys - cy), 99.5) * 2 / .95; ty = cy - S / 2
    box = (cx - S / 2, ty, cx + S / 2, ty + S); pm = [Image.fromarray(ch.astype('f4')).transform((C * 2, C * 2), Image.EXTENT, box, Image.BICUBIC).resize((C, C), Image.BOX) for ch in [*np.moveaxis(a, -1, 0), al]]
    p = np.dstack([np.asarray(q) for q in pm]); A = np.clip(p[..., 3], 0, 1); c = np.clip(p[..., :3] / np.maximum(A, .05)[..., None], 0, 1)
    if row == 0:
      l = lab(c); m = A > .5; L = l[..., 0]; mu = np.median(L[m]); sd = L[m].std() + 1e-3; t = np.clip((L - mu) / sd, -2.2, 2.2)
      L2 = .62 + .05 * t; tint = (-.022, -.016)
      c = rgb(np.dstack([L2, np.full_like(L, tint[0]), np.full_like(L, tint[1])]))
    else:
      l = lab(c); m = A > .5; mu = np.median(l[..., 0][m])
      if mu < .57: e = np.clip((L := np.clip(l[..., 0], 0, 1)) * 5 - 1, 0, 1); l[..., 0] = L + e * (L ** (np.log(.57) / np.log(mu)) - L); l[..., 1:] *= .92; c = rgb(l) # 暗い毛の動物は、暗いまるの上で沈まないように明るく写す（黒い目はそのまま）
      print(n, 'L', round(float(mu), 2), end='  ')
    W[row * C:row * C + C, i * C:i * C + C] = (np.dstack([c, A * round_]) * 255 + .5).astype('u1')
print(); Image.fromarray(W).save('${root}assets/icons.webp', quality=88, method=6)
bg = Image.new('RGBA', (12 * C, 2 * C), (24, 44, 46, 255)); bg.alpha_composite(Image.fromarray(W)); bg.convert('RGB').save('${T}icons_view.png')
`); console.log(execFileSync('python3', [T + 'mat.py']).toString() + 'icons ok');
