# compare_light.py LIN_DIR [OUT.png] — the light of the game (tests/linear.mjs LIN_DIR) against the path traced picture of the same scene from the same place (tests/ref/light.npz, written with --pack)
#   compare_light.py --pack REF_1.raw REF_2.raw     1 = view "play", 2 = view "side"; raw = 2 int32 (w, h) + float32 rgba
import sys, os
import numpy as np, yaml
here = os.path.dirname(os.path.abspath(__file__)); REF = here + '/../../tests/ref/light.npz'
if sys.argv[1] == '--pack':
    rd = lambda f: (lambda b: np.frombuffer(b[8:], np.float32).reshape(*np.frombuffer(b[:8], np.int32)[::-1], -1)[..., :3].astype(np.float16))(open(f, 'rb').read()); os.makedirs(os.path.dirname(REF), exist_ok=True); np.savez_compressed(REF, play=rd(sys.argv[2]), side=rd(sys.argv[3])); sys.exit()
R = np.load(REF); lo, hi = yaml.safe_load(open(here + '/../../WORLDVIEW.yaml'))['数値の規則']['照明の一貫性']['参照画との明るさの比_画面の中央値']; Y = lambda a: a @ np.array([.2126, .7152, .0722]); bad = 0; out = []
AREA = {'play': {'水の空': (280, 5, 330, 25), '宮殿': (250, 75, 350, 115), '灯りの道': (280, 130, 320, 175), '手前の床': (200, 320, 400, 370), '中ほどの床': (60, 230, 150, 280), '灯りのそばの柱': (5, 30, 30, 180), '奥の柱': (95, 60, 115, 180)}, 'side': {'水の空': (100, 5, 150, 40), '砂': (430, 150, 480, 170), '手前の床': (200, 320, 400, 370), '中ほどの床': (60, 230, 150, 280)}}
for k in ('play', 'side'):
    r = R[k].astype(np.float32); g = np.frombuffer(open(f'{sys.argv[1]}/{k}.lin', 'rb').read(), np.float32).reshape(375, 600, 6)[..., :3]; m = float(np.median(Y(g) / np.maximum(Y(r), 1e-3))); ok = lo <= m <= hi; bad += not ok
    print(('  合う   ' if ok else '  外れる ') + f'{k}: 明るさの比の中央値 {m:.2f} ／ ' + ' '.join(f'{n} {float(Y(g[y0:y1, x0:x1].mean((0, 1))) / Y(r[y0:y1, x0:x1].mean((0, 1)))):.2f}' for n, (x0, y0, x1, y1) in AREA[k].items()))
    tm = lambda a: np.clip((a * 1.2 / (1 + a * .72)) ** (1 / 2.2), 0, 1); e = np.clip(np.log2(np.maximum(Y(g), 1e-3) / np.maximum(Y(r), 1e-3)) / 4 + .5, 0, 1); out.append(np.concatenate([tm(r), tm(g), np.stack([e, .5 + 0 * e, 1 - e], -1)], 1))
if len(sys.argv) > 2: from PIL import Image; Image.fromarray((np.concatenate(out) * 255).astype(np.uint8)).save(sys.argv[2])
sys.exit(1 if bad else 0)
