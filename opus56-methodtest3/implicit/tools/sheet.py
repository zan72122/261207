# 撮った絵を並べる：sheet.py 出力 列数 幅 画像...
import sys; from PIL import Image
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); a=[Image.open(x).convert('RGB') for x in sys.argv[4:]]; a=[x.resize((w,round(x.height*w/x.width)),Image.LANCZOS) for x in a]; h=max(x.height for x in a); r=-(-len(a)//c); s=Image.new('RGB',(w*c,h*r))
for i,x in enumerate(a): s.paste(x,(i%c*w,i//c*h))
s.save(o)
