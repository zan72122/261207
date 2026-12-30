"""ltmap.py out.jpg dump.bin... : top views of the level test (ground shaded, water by depth, speed as brightness)"""
import numpy as np, sys; from PIL import Image
NX,NY=311,125; ims=[]
sd=np.fromfile('work/level.bin','<f4').reshape(2,NY,NX)[1]
for f in sys.argv[2:]:
    b=open(f,'rb').read(); n,m=np.frombuffer(b,'<i4',2); o=8; X=np.frombuffer(b,'<f4',n*4,o).reshape(n,4); o+=n*16; V=np.frombuffer(b,'<f4',n*4,o).reshape(n,4); o+=n*16; H=np.frombuffer(b,'<f4',m,o).reshape(NY,NX); o+=m*4; S=np.frombuffer(b,'<f4',m*4,o).reshape(NY,NX,4)
    gy,gx=np.gradient(H,.1); sh=np.clip(.62+.35*(-gx*.6+gy*.5)/np.sqrt(1+gx*gx+gy*gy)*1.6,0.1,1); c=np.stack([sh*.62,sh*.68,sh*.45],-1); k=(sd>.05)[...,None]; c=np.where(k,np.stack([sh*.95,sh*.82,sh*.58],-1),c)
    P=np.floor(S[...,3])/63; dp=S[...,0]-H; w=np.clip(P*2.5,0,1)*(dp>.0); sp=np.hypot(S[...,1],S[...,2]); fo=(S[...,3]%1)[...,None]; wc=np.stack([.10+.25*np.clip(sp,0,1),.45+.35*np.clip(sp,0,1)-.4*np.clip(dp,0,.5),.75-.3*np.clip(dp,0,.5)],-1); wc=wc*(1-fo)+fo; c=c*(1-w[...,None]*.85)+wc*w[...,None]*.85
    im=Image.fromarray((np.clip(c[::-1],0,1)*255).astype('u1')).resize((NX*4,NY*4),2); ims.append(im)
W,h=ims[0].size; col=2 if len(ims)>1 else 1; o=Image.new('RGB',(W*col,h*((len(ims)+col-1)//col)))
for i,im in enumerate(ims): o.paste(im,((i%col)*W,(i//col)*h))
o.save(sys.argv[1],quality=88)
