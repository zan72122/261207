# 画像を並べて1枚の確認表にする：python3 tools/sheet.py 出力 列数 幅 入力...
import sys
from PIL import Image
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); im=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
im=[x.resize((w,round(x.height*w/x.width)),Image.LANCZOS) for x in im]; h=max(x.height for x in im); W=Image.new('RGB',(w*c,h*((len(im)+c-1)//c)),(40,40,48))
for i,x in enumerate(im): W.paste(x,((i%c)*w,(i//c)*h))
W.save(o)
