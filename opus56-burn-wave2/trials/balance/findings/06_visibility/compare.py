# 担当06：同じ種・同じ時刻の2枚（破綻した画面／していない画面）を並べ、画素の差を数える。
#   python3 findings/06_visibility/compare.py <生の画像の置き場> <出力先>
import sys, json, os
from PIL import Image, ImageDraw, ImageFont, ImageChops
import numpy as np
src, dst = sys.argv[1], sys.argv[2]
F = lambda s: ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf', s)
info = json.load(open(os.path.join(dst, 'records/shots.json')))
PAIR = [('a', 'a_tap', 'a_answered', '起動前のタップ（例外）→ 1.5秒後', '起動直後の同じタップ → 1.5秒後'),
        ('b', 'b_broken', 'b_right', '破綻：灯らないランタンが残る', '破綻なし：灯っている'),
        ('c', 'c_broken', 'c_right', '破綻：山場は1回と数えたのに、昼のまま', '破綻なし：山場1回ぶん、夕やけに進む'),
        ('d', 'd_broken', 'd_right', '破綻：299粒にもどる', '破綻なし：1本目が閉まり、つぎのビン'),
        ('e', 'e_broken', 'e_right', '破綻：花がふえない', '破綻なし：花が74本ふえている'),
        ('a0', 'a_tap', 'a_none', '起動前のタップ（例外）', '何も触らない')]
out = {}
def stat(A, B):
    d = np.abs(np.asarray(A, int) - np.asarray(B, int)).max(axis=2); m = d > 16; ys, xs = np.nonzero(m)
    return d, dict(画素数=int(d.size), 差が16をこえる画素の割合=round(float(m.mean() * 100), 3), 差の平均=round(float(d.mean()), 3), 差の最大=int(d.max()), 差のある範囲=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None)
for key, l, r, tl, tr in PAIR:
    if not (os.path.exists(f'{src}/{l}.png') and os.path.exists(f'{src}/{r}.png')): continue
    A, B = Image.open(f'{src}/{l}.png').convert('RGB'), Image.open(f'{src}/{r}.png').convert('RGB'); d, s = stat(A, B); out[key] = s
    if os.path.exists(f'{src}/{key}_before.png'): out[key + '_読み直しの前と後'] = stat(Image.open(f'{src}/{key}_before.png').convert('RGB'), A)[1]
    if key == 'a0': continue
    W = 620; H = round(W * A.height / A.width); top = 30; im = Image.new('RGB', (W * 3 + 20, H + top), 'white'); g = ImageDraw.Draw(im)
    D = Image.fromarray(np.uint8(np.clip(255 - d * 3, 0, 255))).convert('RGB')
    for i, (p, t) in enumerate([(A, tl), (B, tr), (D, f"差（濃いほど違う）{s['差が16をこえる画素の割合']}％の画素")]): im.paste(p.resize((W, H), Image.LANCZOS), (i * (W + 10), top)); g.text((i * (W + 10) + 4, 6), t, fill='black', font=F(18))
    k = W / A.width; info_k = info.get(f'{key}_broken')
    if key == 'b' and info_k: # 灯らないランタンに丸をつけ、拡大図も作る
        for i in info_k['atLoss']['fly']:
            x, y, _ = info_k['lamps'][i]; sx = info_k['cv'][0] / 1194; X, Y = x * sx, y * sx
            for j in (0, 1): g.ellipse([X * k - 22 + j * (W + 10), Y * k - 22 + top, X * k + 22 + j * (W + 10), Y * k + 22 + top], outline='red', width=3)
            box = [int(X - 90), int(max(0, Y - 60)), int(X + 90), int(max(0, Y - 60) + 120)]; z = Image.new('RGB', (1090, 390), 'white'); q = ImageDraw.Draw(z)
            for j, (p, t) in enumerate([(A, tl), (B, tr)]): z.paste(p.crop(box).resize((540, 360), Image.LANCZOS), (j * 550, 30)); q.text((j * 550 + 4, 6), t + '（3倍に拡大）', fill='black', font=F(18))
            z.save(f'{dst}/{key}_zoom.jpg', quality=85)
    if key == 'd' and info_k:
        x0, y0 = int(A.width * .10), int(A.height * .60); box = [x0, y0, x0 + 300, y0 + 200]; z = Image.new('RGB', (1210, 430), 'white'); q = ImageDraw.Draw(z)
        for j, (p, t) in enumerate([(A, tl), (B, tr)]): z.paste(p.crop(box).resize((600, 400), Image.LANCZOS), (j * 610, 30)); q.text((j * 610 + 4, 6), t + '（2倍に拡大）', fill='black', font=F(18))
        z.save(f'{dst}/{key}_zoom.jpg', quality=85)
    im.save(f'{dst}/{key}_side.jpg', quality=82)
json.dump(out, open(os.path.join(dst, 'records/pixels.json'), 'w'), ensure_ascii=False, indent=1); print(json.dumps(out, ensure_ascii=False, indent=1))
