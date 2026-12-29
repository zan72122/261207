# 比較図： python3 tools/panel.py 出力.png 列数 "説明=画像" ...
import sys
from PIL import Image,ImageDraw,ImageFont
o,c,*f=sys.argv[1:];c=int(c);it=[x.split('=',1) for x in f];im=[(t,Image.open(p).convert('RGB')) for t,p in it];w,h=im[0][1].size;b=max(26,w//26);g=max(4,w//160)
try:ft=ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf',int(b*.62))
except Exception:ft=None
r=(len(im)+c-1)//c;W=Image.new('RGB',(w*c+g*(c-1),(h+b)*r+g*(r-1)),(34,42,48));d=ImageDraw.Draw(W)
for i,(t,a) in enumerate(im):
    x=(i%c)*(w+g);y=(i//c)*(h+b+g);W.paste(a.resize((w,h),Image.LANCZOS),(x,y+b));d.text((x+b*.3,y+b*.17),t,fill=(243,240,230),font=ft)
W.save(o)
