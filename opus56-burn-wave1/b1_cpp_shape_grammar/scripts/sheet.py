#!/usr/bin/env python3
"""contact sheet: sheet.py out.png cols a.png b.png ..."""
import sys
from PIL import Image
o,c,f=sys.argv[1],int(sys.argv[2]),sys.argv[3:]
im=[Image.open(x).convert('RGB') for x in f];w=max(i.width for i in im);h=max(i.height for i in im);r=(len(im)+c-1)//c
s=Image.new('RGB',(c*w+(c-1)*6,r*h+(r-1)*6),(40,44,60))
for k,i in enumerate(im): s.paste(i,((k%c)*(w+6),(k//c)*(h+6)))
s.save(o)
