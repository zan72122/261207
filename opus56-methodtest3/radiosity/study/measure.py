"""実測：(1) 要素の細かさと質と時間  (2) 経路追跡・環境マップ方式との見え方の違い  (3) 色移りの量。
python3 study/measure.py ref|res|solver|probe|table|fig   （どれも C++ の核を何度も走らせる。同時に流さないこと）"""
import sys, os, subprocess, json, re, time; import numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, R + '/forge')
from light import *
SC = R + '/build/main'; O = R + '/build/study'; os.makedirs(O, exist_ok=True); W, H = 480, 300
VIEW = {'全景': ('-.95,1.45,4.75', '.78,1.52,-1.3', 46), '色移り': ('7.75,1.45,.55', '7.6,1.72,-3.6', 62), 'ドレス': ('.95,1.2,1.25', '1.50,1.0,.05', 36)}
def rad(tag, *kv): p = subprocess.run([R + '/core/rad', SC, f'{O}/{tag}', *kv], capture_output=True, text=True); assert p.returncode == 0, p.stderr; open(f'{O}/{tag}.log', 'w').write(p.stdout); return p.stdout
def cam(v): e, a, f = VIEW[v]; return [f'eye={e}', f'at={a}', f'fov={f}', f'w={W}', f'h={H}']
im = lambda p: np.fromfile(p, 'f4').reshape(H, W, 3).astype(float); Y = np.array([.2126, .7152, .0722])
def err(a, r): d = np.abs((a - r) @ Y); m = r @ Y; ok = m < 8; return 100 * d[ok].sum() / m[ok].sum()
def box(a, k=3): from scipy.ndimage import uniform_filter; return uniform_filter(a, (k, k, 1))
# 色移りを測る場所：名, 狙いと予想, カメラの位置, 見る点, 視野角（小さい面だけを覗く）
PROBE = [('回廊の壁', '閉じた赤い幕の裏。強い赤のはず', '7.0,1.35,-3.6', '9.5,1.35,-3.6', 14), ('回廊の床', '幕のすぐ裏。赤のはず', '6.75,1.0,-3.6', '6.75,0,-3.601', 16), ('回廊の天井', '床と幕からの二次の光。弱い赤のはず', '7.4,2.2,-3.25', '7.4,5,-3.251', 14), ('向かい側の回廊の壁', '幕の無い同じ場所。赤は無いはず', '-7.0,1.35,-3.6', '-9.5,1.35,-3.6', 14), ('中庭の床', '幕の前の日なた。日差しに負けて弱いはず', '5.1,1.2,-3.6', '5.1,0,-3.601', 14)]
def main(what):
    if what == 'probe':
        rows = []; tint = lambda c: (lambda L: (float(np.hypot(L[1], L[2])), float(np.degrees(np.arctan2(L[2], L[1])) % 360)))(lin2oklab(c / (c @ Y) * .5))
        for k, (n, why, e, a, f) in enumerate(PROBE):
            C = [f'eye={e}', f'at={a}', f'fov={f}', 'w=40', 'h=40']; r = dict(n=n, why=why); rad(f'pr{k}_ref', 'stage=ref', 'spp=400', *C); rad(f'pr{k}_env', 'stage=env', 'spp=16', *C); rad(f'pr{k}_rad', 'stage=image', 'mode=1', 'rays=256', 'final=400', *C); rad(f'pr{k}_grey', 'stage=image', 'mode=1', 'grey=1', 'rays=256', 'final=400', *C)
            for t in ('ref', 'rad', 'grey', 'env'): c = np.fromfile(f"{O}/pr{k}_{t}/{dict(ref='ref', env='env').get(t, 'rad')}.f32", 'f4').reshape(-1, 3).astype(float).mean(0); r[t] = [round(float(c @ Y), 4), *[round(x, 4) for x in tint(c)]]
            rows.append(r); print(json.dumps(r, ensure_ascii=False), flush=True)
        json.dump(rows, open(O + '/probe.json', 'w'), ensure_ascii=False, indent=1)
    if what == 'ref':
        for v in VIEW: rad('ref_' + v, 'stage=ref', 'spp=' + os.environ.get('SPP', '900'), *cam(v)); rad('env_' + v, 'stage=env', 'spp=16', *cam(v)); rad('rad_' + v, 'stage=image', 'mode=1', 'rays=576', 'final=1024', *cam(v)); rad('grey_' + v, 'stage=image', 'mode=1', 'grey=1', 'rays=576', 'final=1024', *cam(v)); print(v, flush=True)
    if what == 'res':
        rows = []
        for h in [float(x) for x in os.environ.get('HS', '6 4 2.5 1.6 1 .7 .5').split()]:
            r = dict(h=h)
            for v in ('全景', '色移り'):
                for md in (1, 4):
                    t = f'res_{h}_{v}_{md}'; s = rad(t, 'stage=image', f'mode={md}', f'hscale={h}', 'rays=256', 'final=576', *cam(v)); g = lambda p: float(re.search(p, s).group(1)); r.update(n=int(g(r'elements: (\d+)')), ff=g(r'elements = [\d.]+M rays, ([\d.]+)s'), nz=g(r'nonzeros ([\d.]+)M'), mb=g(r'N\^2\), (\d+) MB'), it=int(g(r'Jacobi (\d+)')), sol=g(r'residual [\de.+-]+, ([\d.]+)s'), area=g(r'surface (\d+)')); r[f'{v}{md}'] = err(im(f'{O}/{t}/rad.f32'), im(f'{O}/ref_{v}/ref.f32')) if md == 1 else 0
                    if md == 4: r[f'{v}4'] = err(box(im(f'{O}/{t}/rad.f32')), box(im(f'{O}/ref_{v}/ref.f32')))
            rows.append(r); print(json.dumps(r, ensure_ascii=False), flush=True); json.dump(rows, open(O + '/res.json', 'w'), ensure_ascii=False, indent=1)
    if what == 'solver': rad('solver', 'stage=bake', 'rays=256', 'final=16', 'fvert=16', 'sunspp=16', 'vsun=16', 'compare=1', 'recip=1'); print(open(O + '/solver.log').read())
    if what == 'table':  # 保存した画から、3×3 画素の平均で比べ直す（輪郭のギザギザの差を除く）
        rows = json.load(open(O + '/res.json')); smooth = lambda v: im(f'{O}/ref_{v}/ref.f32')
        for r in rows:
            for v in ('全景', '色移り'):
                R_ = smooth(v)
                for md in (1, 4): r[f'{v}{md}b'] = err(box(im(f"{O}/res_{r['h']}_{v}_{md}/rad.f32")), box(R_))
            print(f"| {r['h']} | {r['n']:,} | {1e4 * r['area'] / r['n'] / 1e0:.0f} cm² | {r['nz']:.0f} 百万 | {r['mb']:.0f} MB | {r['ff']:.1f} 秒 | {r['it']} 回・{r['sol']:.2f} 秒 | {r['全景4b']:.1f}% / {r['色移り4b']:.1f}% | {r['全景1b']:.1f}% / {r['色移り1b']:.1f}% |")
        from PIL import Image, ImageDraw, ImageFont
        fnt = ImageFont.truetype(os.environ.get('FONT', '/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf'), 18); hs = (6.0, 2.5, 1.0, 0.5); S = Image.new('RGB', (W * 4, (H + 28) * 2), (240, 233, 224)); d = ImageDraw.Draw(S)
        for i, h in enumerate(hs):
            n = [r['n'] for r in rows if r['h'] == h][0]
            for j, (md, l) in enumerate(((4, '要素の値そのまま'), (1, '集め直した後'))): S.paste(Image.fromarray((develop(im(f'{O}/res_{h}_色移り_{md}/rad.f32')) * 255 + .5).clip(0, 255).astype(np.uint8)), (i * W, j * (H + 28) + 28)); d.text((i * W + 6, j * (H + 28) + 5), f'{n:,} 要素：{l}', font=fnt, fill=(60, 50, 90))
        S.save(R + '/study/fig_resolution.jpg', quality=90)
    if what == 'fig':
        from PIL import Image, ImageDraw, ImageFont
        fnt = ImageFont.truetype(os.environ.get('FONT', '/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf'), 20); T = [('ref', '経路追跡（正解とみなす）'), ('rad', 'ラジオシティ（この作品）'), ('grey', 'ラジオシティ・色を抜いた解'), ('env', '環境マップ方式の模擬')]; S = Image.new('RGB', (W * 4, (H + 30) * len(VIEW)), (240, 233, 224)); d = ImageDraw.Draw(S)
        for j, v in enumerate(VIEW):
            for i, (t, l) in enumerate(T): a = im(f"{O}/{t}_{v}/{dict(ref='ref', env='env').get(t, 'rad')}.f32"); S.paste(Image.fromarray((develop(a) * 255 + .5).clip(0, 255).astype(np.uint8)), (i * W, j * (H + 30) + 30)); d.text((i * W + 8, j * (H + 30) + 4), f'{v}：{l}', font=fnt, fill=(60, 50, 90))
        S.save(R + '/study/fig_compare.jpg', quality=90)
if __name__ == '__main__': main(sys.argv[1])
