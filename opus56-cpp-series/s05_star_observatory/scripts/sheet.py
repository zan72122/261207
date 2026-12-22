#!/usr/bin/env python3
"""contact sheet: sheet.py out.png width file..."""
import sys
from PIL import Image
o,w=sys.argv[1],int(sys.argv[2]);ims=[Image.open(f).convert('RGB') for f in sys.argv[3:]]
h=min(im.height for im in ims);ims=[im.resize((round(im.width*h/im.height),h),Image.LANCZOS) for im in ims]
W=Image.new('RGB',(sum(i.width for i in ims),h));x=0
for i in ims: W.paste(i,(x,0));x+=i.width
if W.width>w: W=W.resize((w,round(h*w/W.width)),Image.LANCZOS)
W.save(o)
