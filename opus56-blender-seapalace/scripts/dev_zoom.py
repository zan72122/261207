import bpy
from sealib import *
import princess_face as pf
reset(); setup_cycles(1000,700,24,look='AgX - High Contrast')
d=np.load(CACHE+'/body_L2.npz'); co=pf.deform(d['co']); F=d['F']
k=co[F].mean(1); s=(k[:,2]>1.38)&(k[:,1]<-.03); F=F[s]
o=mesh_from('head',co,F)
m,n=material('skin'); n.out(n('ShaderNodeBsdfPrincipled',Base_Color=ok(.75,.05,50),Roughness=.35)); o.data.materials.append(m)
for sg in (1,):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=pf.EYE_R,location=pf.EYE_C*[sg,1,1]); e=bpy.context.object
    m2,n=material('e'); n.out(n('ShaderNodeBsdfPrincipled',Base_Color=ok(.6,.15,230),Roughness=.5)); e.data.materials.append(m2)
studio((0,-.1,1.5),.4); 
gm,gn=material('grid'); gn.out(gn('ShaderNodeEmission',Color=ok(.6,.2,30),Strength=.8))
gm2,gn=material('grid2'); gn.out(gn('ShaderNodeEmission',Color=ok(.8,.17,110),Strength=1.2))
def line(p,q,mt):
    V,Fq=tube(np.linspace(p,q,2),.00005,4,cap=False); mesh_from('g',V,Fq,material=mt)
for k in range(-60,61,2): line((k*.001,-.4,1.40),(k*.001,-.4,1.57),gm2 if k%10==0 else gm)
for k in range(1400,1571,2): line((-.06,-.4,k*.001),(.06,-.4,k*.001),gm2 if k%10==0 else gm)
def cam(nm,x,z,sc):
    c=camera(nm,(x,-1,z),(x,0,z),50); c.data.type='ORTHO'; c.data.ortho_scale=sc; bpy.context.scene.camera=c; render(CACHE+f'/zm_{nm}.png')
cam('mouth',.012,1.467,.05); cam('eye',.034,1.5345,.05)
