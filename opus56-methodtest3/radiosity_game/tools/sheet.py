# 画像を並べて一枚に：sheet.py 出力 列数 画像…
import sys
from PIL import Image
o,c,*f=sys.argv[1:];c=int(c);a=[Image.open(x).convert('RGB') for x in f];w,h=a[0].size;r=-(-len(a)//c);s=Image.new('RGB',(w*c,h*r))
for i,x in enumerate(a):s.paste(x.resize((w,h)),(i%c*w,i//c*h))
s.save(o)
