import sys,glob; from PIL import Image; out,cols=sys.argv[1],int(sys.argv[2]); fs=[]
for h in sys.argv[3:]:
    i=0
    import os
    while os.path.exists(f'{h}_{i}.jpg'): fs.append(f'{h}_{i}.jpg'); i+=1
I=[Image.open(f) for f in fs]; w,h=I[0].size; r=(len(I)+cols-1)//cols; o=Image.new('RGB',(w*cols,h*r))
for i,m in enumerate(I): o.paste(m,(i%cols*w,i//cols*h))
if o.size[0]>1900: o=o.resize((1900,int(o.size[1]*1900/o.size[0])),1)
o.save(out,quality=90); print(o.size)
