# 前後の画の差を全部まとめて out/diff.json へ。見比べ用に「前・後・差4倍」を並べた画も作る: python3 bench/diffall.py
import json, os, numpy as np; from PIL import Image
N = ['はじまりの全景', '駅で灯をともす', '灯が8つ', '列車が来る', '旅・鉄橋', '旅・雲の上', '旅・町の上', '旅・夕焼け', '帰り着く', '昼が過ぎる']; out = []; os.makedirs('../results/img', exist_ok=True)
for q, tag in ((3, '_q3'), (0, '_q0')):
    for i in range(10):
        f = [f'out/shots/{w}{tag}_{i}.png' for w in ('before', 'after')]
        if not all(map(os.path.exists, f)): continue
        A, B = [np.asarray(Image.open(x).convert('RGB')).astype(int) for x in f]; d = np.abs(A - B); s = d.sum(2); m = (d ** 2).mean()
        r = dict(q=q, i=i, name=N[i], psnr=round(float(10 * np.log10(65025 / max(m, 1e-9))), 1), mean=round(float(d.mean()), 2), d30=round(float(100 * (s > 30).mean()), 2), d90=round(float(100 * (s > 90).mean()), 3)); out.append(r); print(r)
        im = np.concatenate([A, B, np.clip(d * 4, 0, 255)], 1).astype('uint8'); I = Image.fromarray(im); I.resize((I.width // 2, I.height // 2), Image.LANCZOS).save(f'../results/img/比較{tag}_{i}.jpg', quality=88)
json.dump(out, open('out/diff.json', 'w'), ensure_ascii=False, indent=1)
