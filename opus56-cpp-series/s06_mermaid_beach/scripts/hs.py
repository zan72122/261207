"""side-by-side sheet: hs.py out.png a.png b.png ..."""
import sys
from PIL import Image
a=[Image.open(f) for f in sys.argv[2:]];w=Image.new('RGB',(sum(i.width for i in a),max(i.height for i in a)));x=0
for i in a:w.paste(i,(x,0));x+=i.width
w.save(sys.argv[1]);print(w.size)
