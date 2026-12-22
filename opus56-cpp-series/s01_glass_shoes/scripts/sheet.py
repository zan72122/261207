#!/usr/bin/env python3
# contact sheet: sheet.py out.png height img...
import sys
from PIL import Image
H=int(sys.argv[2]);a=[Image.open(p).convert('RGB') for p in sys.argv[3:]];a=[i.resize((round(i.width*H/i.height),H),Image.LANCZOS) for i in a]
o=Image.new('RGB',(sum(i.width for i in a)+4*(len(a)-1),H),(40,34,48));x=0
for i in a:o.paste(i,(x,0));x+=i.width+4
o.save(sys.argv[1])
