"""orthographic zoom with a mm grid: bl.sh dev_fz.py base|new mouth,eye,nose,side tag"""
import bpy
from sealib import *
import princess_face as pf
a=args(); reset(); setup_cycles(1100,770,20,look='AgX - High Contrast')
d=np.load(CACHE+'/body_L2.npz'); co=d['co'] if a[0]=='base' else pf.deform(d['co']); F=d['F']
k=co[F].mean(1); F=F[(k[:,2]>1.38)&(k[:,1]<.02)]
o=mesh_from('head',co,F)
m,n=material('skin'); n.out(n('ShaderNodeBsdfPrincipled',Base_Color=ok(.75,.05,50),Roughness=.35)); o.data.materials.append(m)
C,R=((np.array([.0329,-.1219,1.5344]),.012) if a[0]=='base' else (pf.EYE_C,pf.EYE_R))
bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=R,location=C); e=bpy.context.object
m2,n=material('e'); n.out(n('ShaderNodeBsdfPrincipled',Base_Color=ok(.6,.15,230),Roughness=.5)); e.data.materials.append(m2)
studio((0,-.1,1.5),.4); w=bpy.context.scene.world
gm,gn=material('grid'); gn.out(gn('ShaderNodeEmission',Color=ok(.6,.2,30),Strength=.8))
gm2,gn=material('grid2'); gn.out(gn('ShaderNodeEmission',Color=ok(.8,.17,110),Strength=1.2))
def line(p,q,mt):
    V,Fq=tube(np.linspace(p,q,2),.00004,4,cap=False); mesh_from('g',V,Fq,material=mt)
VW={'mouth':(.012,1.467,.055),'eye':(.034,1.5345,.055),'nose':(.0,1.505,.055),'mouth0':(0,1.467,.065)}
for v in a[1].split(','):
    for g in [o for o in bpy.data.objects if o.name.startswith('g')]: bpy.data.objects.remove(g)
    if v=='side':
        x0,z0,sc=-.12,1.50,.17
        for k in range(-200,1,5): line((.4,k*.001,1.40),(.4,k*.001,1.60),gm2 if k%10==0 else gm)
        for k in range(1400,1601,5): line((.4,-.2,k*.001),(.4,0,k*.001),gm2 if k%10==0 else gm)
        c=camera(v,(1,x0,z0),(0,x0,z0),50)
    else:
        x0,z0,sc=VW[v]
        for k in range(-60,61,2): line((k*.001,-.4,1.40),(k*.001,-.4,1.57),gm2 if k%10==0 else gm)
        for k in range(1400,1571,2): line((-.06,-.4,k*.001),(.06,-.4,k*.001),gm2 if k%10==0 else gm)
        c=camera(v,(x0,-1,z0),(x0,0,z0),50)
    c.data.type='ORTHO'; c.data.ortho_scale=sc; bpy.context.scene.camera=c; render(CACHE+f'/fz_{a[2]}_{v}.png')
