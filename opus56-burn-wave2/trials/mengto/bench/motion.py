# 動きの中の前後の差: python3 bench/motion.py 札A[/名] 札B[/名] …  例: motion.py ride21 ride21cut
import sys, glob, json, os, numpy as np; from PIL import Image
out = json.load(open('out/motion.json')) if os.path.exists('out/motion.json') else {}
for tag in sys.argv[1:]:
    base = tag.split(':')[0]; new = tag.split(':')[-1]; R = []
    for f in sorted(glob.glob(f'out/motion/{base}/before_*.png')):
        g = f.replace(f'/{base}/', f'/{new}/').replace('before_', 'old_' if new.endswith('_old') else 'after_')
        if not os.path.exists(g): continue
        A, B = [np.asarray(Image.open(x).convert('RGB')).astype(int) for x in (f, g)]; s = np.abs(A - B).sum(2); R.append((int((s > 90).sum()), round(float(100 * (s > 30).mean()), 3), f, g, s))
    if not R: print(tag, 'なし'); continue
    d = [r[0] for r in R]; k = int(np.argmax(d)); n = R[0][4].size; print(new, len(R), 'コマ 差90超の画素：最大', max(d), f'({100*max(d)/n:.3f}%)', k, 'コマ目 中央', sorted(d)[len(d) // 2], '差30超% 最大', max(r[1] for r in R))
    out[new] = dict(コマ=len(R), 最大=max(d), 最大pct=round(100 * max(d) / n, 3), 中央=sorted(d)[len(d) // 2]); s = R[k][4]; y, x = np.unravel_index(np.argmax(np.asarray(Image.fromarray(np.clip(s, 0, 255).astype('uint8')).resize((s.shape[1] // 32, s.shape[0] // 32), Image.BOX))), (s.shape[0] // 32, s.shape[1] // 32)); x0 = min(max(0, x * 32 - 144), s.shape[1] - 320); y0 = min(max(0, y * 32 - 104), s.shape[0] - 240)
    I = Image.new('RGB', (1280, 480)); [I.paste(Image.open(q).convert('RGB').crop((x0, y0, x0 + 320, y0 + 240)).resize((640, 480), Image.LANCZOS), (640 * i, 0)) for i, q in enumerate(R[k][2:4])]; I.save(f'out/motion/worst_{new}.png')
json.dump(out, open('out/motion.json', 'w'), ensure_ascii=False, indent=1)
