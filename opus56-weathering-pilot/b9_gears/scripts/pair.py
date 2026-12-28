#!/usr/bin/env python3
# pair.py OUT A B [x0 y0 x1 y1 scale] — 2枚を左右に並べる（切り抜きと拡大も可）
import sys
from PIL import Image
o,a,b=sys.argv[1:4];A=Image.open(a).convert('RGB');B=Image.open(b).convert('RGB')
if len(sys.argv)>4:
    x0,y0,x1,y1=map(float,sys.argv[4:8]);s=float(sys.argv[8]) if len(sys.argv)>8 else 1
    f=lambda m:(lambda c:c.resize((int(c.width*s),int(c.height*s)),Image.LANCZOS))(m.crop((int(x0*m.width),int(y0*m.height),int(x1*m.width),int(y1*m.height))))
    A,B=f(A),f(B)
O=Image.new('RGB',(A.width+B.width+8,A.height),(30,24,44));O.paste(A,(0,0));O.paste(B,(A.width+8,0));O.save(o)
