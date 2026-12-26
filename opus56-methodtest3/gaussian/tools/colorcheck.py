# 色の検査：純白・純黒・彩度ゼロの灰（R=G=B）が一画素も無いこと。 python3 tools/colorcheck.py 画像...
import sys,numpy as np
from PIL import Image
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert('RGB')).astype(int);g=((a[...,0]==a[...,1])&(a[...,1]==a[...,2])).sum()
    print(f.split('/')[-1],'純白',(a.min(2)==255).sum(),'純黒',(a.max(2)==0).sum(),'灰(R=G=B)',g,'最暗',a.max(2).min(),'最明',a.min(2).max(),'全画素',a.shape[0]*a.shape[1])
