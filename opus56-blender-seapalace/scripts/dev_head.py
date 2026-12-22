import bpy
from sealib import *
import princess_face as pf, princess_head as ph
from PIL import Image
a=args(); tag=a[0]; lvl=a[1] if len(a)>1 else '2'; views=a[2].split(',') if len(a)>2 else ['front','q34']
W,H=(int(a[3]),int(a[4])) if len(a)>4 else (700,860); spp=int(a[5]) if len(a)>5 else 48
reset(); setup_cycles(W,H,spp,look='AgX - Medium High Contrast')
d=np.load(CACHE+f'/body_L{lvl}.npz'); co=pf.deform(d['co']); F=d['F']
k=co[F].mean(1); F=F[k[:,2]>1.2]
C=coll('princess')
o=mesh_from('princess_skin',co,F,C); at=ph.skin_attributes(co); at['rest']=co
for q,v in at.items(): set_attr(o.data,q,v)
o.data.materials.append(ph.skin_material())
ph.build_eyes(C,gaze=(0,0)); ph.build_brows(co,F,C); ph.build_lashes(co,C); ph.build_tearline(co,C)
studio((0,-.1,1.52),.5); light('fill','AREA',(-.6,-1.1,1.45),(0,-.1,1.5),6,ok(.9,.03,240),1.0)
kk=bpy.data.objects['key']; kk.location=Vector((.35,-.9,1.95)); look_at(kk,(0,-.1,1.5)); kk.data.size=.35
import math
V={'front':(0,2,1.25,(0,-.07,1.515),130),'q34':(38,3,1.25,(0,-.07,1.515),130),'q34r':(-38,3,1.25,(0,-.07,1.515),130),'side':(90,0,1.25,(0,-.07,1.515),130),
   'eye':(20,2,.6,(.034,-.13,1.535),260),'mouth':(25,4,.6,(0,-.145,1.468),220),'far':(42,3,.8,(0,-.12,1.51),170)}
for nm in views:
    az,el,D,T,lens=V[nm]; A=math.radians(az); E=math.radians(el); T=Vector(T)
    c=camera(nm,T+Vector((math.sin(A)*math.cos(E),-math.cos(A)*math.cos(E),math.sin(E)))*D,T,lens); bpy.context.scene.camera=c
    render(CACHE+f'/hd_{tag}_{nm}.png')
ims=[Image.open(CACHE+f'/hd_{tag}_{k}.png').convert('RGB') for k in views]
X=Image.new('RGB',(W*len(ims),H)); [X.paste(im,(W*i,0)) for i,im in enumerate(ims)]; X.save(CACHE+f'/hd_{tag}.png')
