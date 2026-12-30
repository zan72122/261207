#!/usr/bin/env python3
"""空のパノラマを 8bit(平方根符号化) の webp にする"""
import numpy as np,os
from PIL import Image
W=os.environ.get('P04_WORK','/tmp/claude-0/s/536156171213/scratchpad/work'); D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../dist/assets')
S=dict(day=2.2,dusk=2.2,night=.45); r=np.random.default_rng(1)
for n,s in S.items():
    a=np.fromfile(W+f'/hi/sky_{n}.f32',np.float32); h=int(round((len(a)/6)**.5)); a=a.reshape(h,2*h,3)
    if n=='dusk': a=a.reshape(h//2,2,h,2,3).mean((1,3))
    v=np.sqrt(np.clip(a/s,0,1))*255; v=np.clip(v+r.uniform(-.5,.5,v.shape)+.5,0,255).astype(np.uint8); f=D+f'/sky_{n}.webp'; Image.fromarray(v).save(f,quality=96 if n=='night' else 88,method=5); print(n,v.shape,os.path.getsize(f)//1024,'KB')
