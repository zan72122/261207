"""画像を並べて 1 枚にする: python sheet.py out.jpg 列数 幅 a.png b.png …"""
import sys; from PIL import Image, ImageDraw
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); I=[(p.split('/')[-1][:-4],Image.open(p).convert('RGB')) for p in sys.argv[4:]]; h=int(I[0][1].height*w/I[0][1].width); r=(len(I)+c-1)//c; S=Image.new('RGB',(c*w,r*h))
for k,(n,i) in enumerate(I): S.paste(i.resize((w,h),Image.LANCZOS),(k%c*w,k//c*h)); ImageDraw.Draw(S).text((k%c*w+6,k//c*h+4),n,fill=(40,20,70))
S.save(o,quality=90)
