#!/usr/bin/env python3
# side-by-side contact sheet for look-dev: sheet.py out.png height a.png b.png ...
import sys
from PIL import Image
ims=[Image.open(f).convert('RGB') for f in sys.argv[3:]]; h=int(sys.argv[2]); ims=[i.resize((round(i.width*h/i.height),h),Image.LANCZOS) for i in ims]
W=Image.new('RGB',(sum(i.width for i in ims)+8*(len(ims)-1),h),(40,44,60)); x=0
for i in ims: W.paste(i,(x,0)); x+=i.width+8
W.save(sys.argv[1])
