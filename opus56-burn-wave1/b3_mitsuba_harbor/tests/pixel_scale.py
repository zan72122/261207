#!/usr/bin/env python
"""納品画角の「画素あたり実寸」。描画の深度(cache/shot_*.npz)から、画面中央・手前・奥の距離を取り、1画素が覆う幅(mm)を出す。
 使い方: tests/pixel_scale.py  → docs/pixel_scale.md と標準出力"""
import sys,os,glob,json,numpy as np
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
from core import cameras as C
SH=json.load(open(R+'/render/final.json'));rows=[]
for s in SH:
    f=f"{R}/cache/shot_{s['name']}.npz"
    if not os.path.exists(f): continue
    q=np.load(f);d=q['depth'].astype(np.float32);h,w=d.shape;fov=s.get('fov') or C.CAM[s['shot']]['fov'];m=d[(d>.05)&(d<1.5e4)];k=2*np.tan(np.radians(fov/2))/w
    c=d[h//2-h//40:h//2+h//40,w//2-w//40:w//2+w//40];c=c[(c>.05)&(c<1.5e4)];p=np.percentile(m,[5,50,95]);cd=float(np.median(c)) if len(c) else float('nan')
    rows.append((s['name'],f'{w}x{h}',int(q['spp']),fov,cd,cd*k*1e3,*[v for x in p for v in (float(x),float(x)*k*1e3)]))
L=['| 画角 | 画素数 | spp | 水平画角 | 中央の距離 | 中央の1画素 | 手前(5%)の距離 / 1画素 | 中央値の距離 / 1画素 | 奥(95%)の距離 / 1画素 |','|---|---|---|---|---|---|---|---|---|']
for r in rows: L.append(f'| {r[0]} | {r[1]} | {r[2]} | {r[3]:.0f}° | {r[4]:.1f} m | {r[5]:.2f} mm | {r[6]:.1f} m / {r[7]:.2f} mm | {r[8]:.1f} m / {r[9]:.2f} mm | {r[10]:.0f} m / {r[11]:.1f} mm |')
t='\n'.join(L);open(R+'/docs/pixel_scale.md','w').write(t+'\n');print(t)
