#!/usr/bin/env python3
"""Tile look-dev renders into one contact sheet: contact.py out.png a.png b.png ... (needs pillow)"""
import sys
from PIL import Image
o,fs=sys.argv[1],sys.argv[2:]; ims=[Image.open(f).convert('RGB') for f in fs]; h=min(i.height for i in ims)
ims=[i.resize((round(i.width*h/i.height),h)) for i in ims]; s=Image.new('RGB',(sum(i.width for i in ims)+6*(len(ims)-1),h),(40,44,60)); x=0
for i in ims: s.paste(i,(x,0)); x+=i.width+6
s.save(o)
