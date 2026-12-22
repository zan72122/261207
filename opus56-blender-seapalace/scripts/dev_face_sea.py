"""head in the final sea light: bl.sh dev_face_sea.py tag [az el dist lens w h spp]"""
import bpy, math
from sealib import *
import princess_face as pf, princess_head as ph, env
a=args(); tag=a[0]; az,el,D,lens=(float(x) for x in a[1:5]) if len(a)>4 else (25,2,1.25,100)
W,H,spp=(int(x) for x in a[5:8]) if len(a)>7 else (800,800,64)
reset(); setup_cycles(W,H,spp); env.build(cau_contrast=.45)
d=np.load(CACHE+'/body_L2.npz'); co=pf.deform(d['co']); F=d['F']; k=co[F].mean(1); F=F[k[:,2]>1.1]
C=coll('princess'); o=mesh_from('princess_skin',co,F,C); at=ph.skin_attributes(co); at['rest']=co
for q,v in at.items(): set_attr(o.data,q,v)
o.data.materials.append(ph.skin_material()); ph.build_eyes(C,gaze=(16,-5)); ph.build_brows(co,F,C); ph.build_lashes(co,C); ph.build_tearline(co,C)
R=bpy.data.objects.new('P',None); C.objects.link(R)
for ob in list(C.objects):
    if ob is not R and ob.parent is None: ob.parent=R
R.rotation_euler=(0,0,math.radians(60)); R.location=(-.2,1.2,.1); bpy.context.view_layer.update()
light('pearl','POINT',(.75,.75,1.05),None,16,ok(.95,.05,70),.22)
T=R.matrix_world@Vector((0,-.07,1.515)); A=math.radians(60+az); E=math.radians(el)
c=camera('c',T+Vector((math.sin(A)*math.cos(E),-math.cos(A)*math.cos(E),math.sin(E)))*D,T,lens); bpy.context.scene.camera=c
render(CACHE+f'/fs_{tag}.png')
