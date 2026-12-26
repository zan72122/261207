"""実測：(1) 要素の細かさと質と時間  (2) 経路追跡・環境マップ方式との見え方の違い  (3) 色移りの量。
python3 study/measure.py ref|res|solver|table   （ref と res は C++ の核を何度も走らせる。同時に流さないこと）"""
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
def main(what):
    if what == 'ref':
        for v in VIEW: rad('ref_' + v, 'stage=ref', 'spp=' + os.environ.get('SPP', '900'), *cam(v)); rad('env_' + v, 'stage=env', 'spp=16', *cam(v)); rad('rad_' + v, 'stage=image', 'mode=1', 'rays=576', 'final=1024', *cam(v)); print(v, flush=True)
    if what == 'res':
        rows = []
        for h in [float(x) for x in os.environ.get('HS', '6 4 2.5 1.6 1 .7 .5').split()]:
            r = dict(h=h)
            for v in ('全景', '色移り'):
                for md in (1, 4):
                    t = f'res_{h}_{v}_{md}'; s = rad(t, 'stage=image', f'mode={md}', f'hscale={h}', 'rays=256', 'final=576', *cam(v)); g = lambda p: float(re.search(p, s).group(1)); r.update(n=int(g(r'elements: (\d+)')), ff=g(r'elements = [\d.]+M rays, ([\d.]+)s'), nz=g(r'nonzeros ([\d.]+)M'), mb=g(r'N\^2\), (\d+) MB'), it=int(g(r'Jacobi (\d+)')), sol=g(r'residual [\de.+-]+, ([\d.]+)s'), area=g(r'surface (\d+)')); r[f'{v}{md}'] = err(im(f'{O}/{t}/rad.f32'), im(f'{O}/ref_{v}/ref.f32')) if md == 1 else 0
                    if md == 4: r[f'{v}4'] = err(box(im(f'{O}/{t}/rad.f32')), box(im(f'{O}/ref_{v}/ref.f32')))
            rows.append(r); print(json.dumps(r, ensure_ascii=False), flush=True); json.dump(rows, open(O + '/res.json', 'w'), ensure_ascii=False, indent=1)
if __name__ == '__main__': main(sys.argv[1])
