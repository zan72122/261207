"""assets/water_map.png : what the still town does to the water surface (y=0). R moon visibility, G sky visibility, B distance to the nearest solid (0..4 m).
python gen_water.py <world.pkl> <out.png>"""
import sys, pickle, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
X0,Z0,X1,Z1=-46.,-18.,76.,47.; W=1024; H=round(W*(Z1-Z0)/(X1-X0)); S=2                 # keep in step with MAP_RECT in src/water.js
w=pickle.load(open(sys.argv[1],'rb'))
P=np.concatenate([w['ST']['P'],w['LF']['P']]); F=np.concatenate([w['ST']['F'],w['LF']['F']+len(w['ST']['P'])]); T=P[F]                       # n,3,3
px=np.array([W*S/(X1-X0),H*S/(Z1-Z0)]); o=np.array([X0,Z0])
near=(T[:,:,0].max(1)>X0-60)&(T[:,:,0].min(1)<X1+60)&(T[:,:,2].min(1)<Z1+60)&(T[:,:,2].max(1)>Z0-60); T=T[near]
def cast(L):
    """mask of the plane y=0 covered by everything above it, seen along L (unit vector towards the light)"""
    t=T[T[:,:,1].max(1)>.03].copy(); t[:,:,1]=np.maximum(t[:,:,1],0); q=(t[:,:,[0,2]]-t[:,:,1:2]*np.array([L[0]/L[1],L[2]/L[1]])-o)*px
    lo,hi=q.min(1),q.max(1); q=q[(hi[:,0]>0)&(hi[:,1]>0)&(lo[:,0]<W*S)&(lo[:,1]<H*S)]
    im=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(im)
    for a in q.reshape(-1,6).tolist(): d.polygon(a,fill=255)
    return np.asarray(im.resize((W,H),Image.BOX),np.float32)/255
m=[np.sin(np.radians(28))*np.cos(np.radians(24)),np.sin(np.radians(24)),np.cos(np.radians(28))*np.cos(np.radians(24))]
moon=1-cast(m)
sky=np.zeros((H,W),np.float32); sw=0; rng=np.random.default_rng(3)
for i in range(28):                                                                     # cosine-weighted directions
    u=(i+.5)/28; r=np.sqrt(u); a=i*2.399963; L=np.array([r*np.cos(a),max(np.sqrt(1-u),.2),r*np.sin(a)]); sky+=1-cast(L); sw+=1
sky=nd.gaussian_filter(sky/sw,1.2)
# solids cut by the surface: outline, then flood the sea from outside
im=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(im); t=T[(T[:,:,1].min(1)<=0)&(T[:,:,1].max(1)>0)]
for tr in t:
    seg=[]
    for i in range(3):
        a,b=tr[i],tr[(i+1)%3]
        if (a[1]<=0)!=(b[1]<=0): k=-a[1]/(b[1]-a[1]); seg.append((a[[0,2]]+(b-a)[[0,2]]*k-o)*px)
    if len(seg)==2: d.line([*seg[0],*seg[1]],fill=255,width=2)
wall=np.asarray(im)>0; lab,n=nd.label(~wall); s=lambda x,z:lab[int((z-Z0)*px[1]),int((x-X0)*px[0])]
sea=np.zeros_like(wall)
for q in((0,40),(-30,20),(-3,-10),(-3,0),(20,20),(-42,30)): sea|=lab==s(*q)
print('sea share',sea.mean(),'labels',n)
dist=nd.distance_transform_edt(sea)/px[0]; dist=np.asarray(Image.fromarray(dist.astype(np.float32)).resize((W,H),Image.BOX))
out=np.stack([moon,sky,np.clip(dist/4,0,1)],-1); Image.fromarray((out*255+.5).astype(np.uint8)).save(sys.argv[2],optimize=True)
