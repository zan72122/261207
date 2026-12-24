"""複数の絵を1枚に並べる（確認用）"""
import sys; from PIL import Image
out,cols,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); im=[Image.open(f).convert('RGB') for f in sys.argv[4:]]; im=[i.resize((int(i.width*h/i.height),h),Image.LANCZOS) for i in im]
w=max(i.width for i in im); r=-(-len(im)//cols); s=Image.new('RGB',(w*cols,h*r),(120,110,150))
for k,i in enumerate(im): s.paste(i,(k%cols*w,k//cols*h))
s.save(out,quality=92)
