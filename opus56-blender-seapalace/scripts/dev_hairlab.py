"""head + hair in studio light: bl.sh dev_hairlab.py tag views(csv) [w h spp lod]"""
import bpy, math, time
from sealib import *
import princess_face as pf, princess_head as ph, princess_hair, numpy as np
a=args(); tag=a[0]; views=a[1].split(','); W,H,spp=(int(x) for x in a[2:5]) if len(a)>4 else (640,640,32); lod=a[5] if len(a)>5 else 'preview'
reset(); setup_cycles(W,H,spp,look='AgX - Medium High Contrast')
d=np.load(CACHE+'/body_L2.npz'); co=pf.deform(d['co']); F=d['F']; k=co[F].mean(1); F=F[k[:,2]>1.15]
C=coll('p'); o=mesh_from('princess_skin',co,F,C); at=ph.skin_attributes(co); at['rest']=co
for q,v in at.items(): set_attr(o.data,q,v)
o.data.materials.append(ph.skin_material()); ph.build_eyes(C,gaze=(12,-6)); ph.build_brows(co,F,C); ph.build_lashes(co,C); ph.build_tearline(co,C)
t=time.time(); princess_hair.build(C,head_M=np.eye(4),lod=lod); print('hair s',time.time()-t)
studio((0,0,1.5),.7); light('fill','AREA',(-.9,-1.3,1.6),(0,-.1,1.5),14,ok(.92,.03,80),1.0)
V={'face':(-27,2,1.35,(0.0,-.03,1.50),70),'side':(-90,2,2.2,(0,.20,1.50),50),'back':(170,10,2.2,(0,.1,1.5),50),'q34':(38,4,1.9,(0,.10,1.50),50),'top':(-30,55,1.5,(0,-.03,1.55),60),'wide':(-40,3,3.0,(0,.15,1.45),50)}
ims=[]
for nm in views:
    az,el,D,T,lens=V[nm]; A=math.radians(az); E=math.radians(el); T=Vector(T)
    c=camera(nm,T+Vector((math.sin(A)*math.cos(E),-math.cos(A)*math.cos(E),math.sin(E)))*D,T,lens); bpy.context.scene.camera=c
    p=CACHE+f'/hair_{tag}_{nm}.png'; render(p); ims.append(p)
from PIL import Image
im=[Image.open(p).convert('RGB') for p in ims]; X=Image.new('RGB',(W*len(im),H)); [X.paste(q,(W*i,0)) for i,q in enumerate(im)]; X.save(CACHE+f'/hair_{tag}.png')
