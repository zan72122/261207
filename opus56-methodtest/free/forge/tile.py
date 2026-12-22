"""下見の並べ見：tile.py out a.png b.png …"""
import sys; from PIL import Image
I=[Image.open(p) for p in sys.argv[2:]]; h=max(i.height for i in I); c=Image.new('RGB',(sum(i.width for i in I),h),(20,24,40)); x=0
for i in I: c.paste(i,(x,0)); x+=i.width
c.save(sys.argv[1])
