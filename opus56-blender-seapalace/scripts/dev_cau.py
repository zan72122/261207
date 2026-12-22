import numpy as np, caustics as c, time, bpy, sys
a=sys.argv[sys.argv.index('--')+1:]
ims=[]
for d in (1.2,2.4,3.6):
    t=time.time(); W=c.spectrum(); m=c.caustic(W,1.3,1024,depth=d); print(d,m.mean(),np.percentile(m,[5,50,95,99.5]),time.time()-t)
    ims.append(m)
A=np.concatenate(ims,1); h,w=A.shape[:2]
im=bpy.data.images.new('x',w,h); px=np.ones((h,w,4),np.float32); px[...,:3]=np.clip(A/6,0,1)**(1/2.2)*[.95,.97,1]; im.pixels.foreach_set(px.ravel()); im.filepath_raw='cache/cau_test.png'; im.file_format='PNG'; im.save()
