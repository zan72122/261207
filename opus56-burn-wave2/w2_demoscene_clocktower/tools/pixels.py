# 画素検査: 純白・純黒・R=G=B の画素数を数える。 python3 tools/pixels.py shots/*.png
import sys
from PIL import Image
import numpy as np
bad=0
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert('RGB')).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
    w=int(((r==255)&(g==255)&(b==255)).sum());k=int(((r==0)&(g==0)&(b==0)).sum());n=int(((r==g)&(g==b)).sum());bad+=w+k+n
    print(f"{f}: {a.shape[1]}x{a.shape[0]} white={w} black={k} gray={n} min={a.min()} max={a.max()} mean={a.mean():.1f}")
print('TOTAL',bad);sys.exit(bad>0)
