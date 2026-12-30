# 2枚の画の差: python3 bench/diff.py 札A 札B [番号,..]  → PSNR、差が目立つ画素の割合、差を拡大した画
import sys, numpy as np; from PIL import Image
a, b = sys.argv[1], sys.argv[2]; ids = [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '0,1,2,3,4,5,6,7,8,9').split(',')]
for i in ids:
    try: A, B = [np.asarray(Image.open(f'out/shots/{k}_{i}.png').convert('RGB')).astype(int) for k in (a, b)]
    except FileNotFoundError: continue
    d = np.abs(A - B); m = (d ** 2).mean(); s = d.sum(2); print(i, 'PSNR %.1f dB' % (10 * np.log10(65025 / max(m, 1e-9))), '平均差 %.2f' % d.mean(), '差>30の画素 %.2f%%' % (100 * (s > 30).mean()), '差>90 %.2f%%' % (100 * (s > 90).mean()))
    Image.fromarray(np.clip(d * 4, 0, 255).astype('uint8')).save(f'out/shots/d_{a}_{b}_{i}.png')
