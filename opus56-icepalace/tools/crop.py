import sys; from PIL import Image
# crop.py out cols img...
o,c,*f=sys.argv[1:]; a=[Image.open(x).convert('RGB') for x in f]; c=int(c); w,h=a[0].size; r=-(-len(a)//c); O=Image.new('RGB',(w*c,h*r))
for i,x in enumerate(a): O.paste(x,((i%c)*w,(i//c)*h))
O.save(o,quality=93)
