# 床の画像 floor.tex を WebP 2 枚へ（色 / 傾きxz・濡れ）。出力は assets/ に入れてあり、普段の build では作り直さない
import sys,struct
from PIL import Image
d=open(sys.argv[1],'rb').read();w,h=struct.unpack('ii',d[:8]);a=Image.frombytes('RGB',(w,h),d[8:8+w*h*3]);m=Image.frombytes('RGBA',(w,h),d[8+w*h*3:])
a.save(sys.argv[2]+'/floor_a.webp',quality=92,method=6);r,g,b,_=m.split();Image.merge('RGB',(r,g,b)).save(sys.argv[2]+'/floor_n.webp',quality=93,method=6)
