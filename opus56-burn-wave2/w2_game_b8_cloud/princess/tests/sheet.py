"""画像を横に並べる: python3 sheet.py 出力 列数 縮小高さ 入力…"""
import sys
from PIL import Image
o,c,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); I=[Image.open(f).convert('RGB') for f in sys.argv[4:]]; I=[i.resize((round(i.width*h/i.height),h),Image.LANCZOS) for i in I]; w=max(i.width for i in I); r=-(-len(I)//c); S=Image.new('RGB',(w*min(c,len(I)),h*r))
for k,i in enumerate(I): S.paste(i,(k%c*w,k//c*h))
S.save(o,quality=88)
