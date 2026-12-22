#!/usr/bin/env python3
"""contact sheet for look-dev: sheet.py out.png cols a.png b.png ... ; optional crop as name.png:x0,y0,x1,y1 (0-1) and @width"""
import sys
from PIL import Image
out,cols=sys.argv[1],int(sys.argv[2]);ims=[]
for a in sys.argv[3:]:
    w=None
    if '@' in a: a,w=a.split('@');w=int(w)
    c=None
    if ':' in a: a,c=a.split(':')
    im=Image.open(a).convert('RGB')
    if c: x0,y0,x1,y1=[float(v) for v in c.split(',')];W,H=im.size;im=im.crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H)))
    if w: im=im.resize((w,int(im.size[1]*w/im.size[0])),Image.LANCZOS)
    ims.append(im)
rows=(len(ims)+cols-1)//cols;cw=max(i.size[0] for i in ims);rh=[max(i.size[1] for i in ims[r*cols:(r+1)*cols]) for r in range(rows)]
s=Image.new('RGB',(cw*cols,sum(rh)),(40,36,48));y=0
for r in range(rows):
    for k,i in enumerate(ims[r*cols:(r+1)*cols]): s.paste(i,(k*cw,y))
    y+=rh[r]
s.save(out)
