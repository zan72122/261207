import bpy
from sealib import *
a=args(); src=a[0]; tag=a[1]
reset(); setup_cycles(900,900,20,look='AgX - Medium High Contrast')
d=np.load(src); co=d['co']; F=d['F']
o=mesh_from('head',co,F)
m,n=material('clay'); n.out(n('ShaderNodeBsdfPrincipled',Base_Color=ok(.78,.04,50),Roughness=.45)); o.data.materials.append(m)
m2,n2=material('eye'); n2.out(n2('ShaderNodeBsdfPrincipled',Base_Color=ok(.93,.01,80),Roughness=.2))
for s in (1,-1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=.012,location=(s*.0329,-.1219,1.5344)); e=bpy.context.object; e.data.materials.append(m2)
studio((0,-.1,1.52),.5)
# mm grid lines every 10 mm drawn as thin tubes in front
gm,gn=material('grid'); gn.out(gn('ShaderNodeEmission',Color=ok(.6,.2,30),Strength=.8))
gm2,gn=material('grid2'); gn.out(gn('ShaderNodeEmission',Color=ok(.8,.17,110),Strength=1.2))
def line(p,q,mt):
    V,Fq=tube(np.linspace(p,q,2),.00012,4,cap=False); mesh_from('g',V,Fq,material=mt)
fr=len(a)>2 and a[2]=='grid'
def cam(nm,loc,tg,sc):
    c=camera(nm,loc,tg,50); c.data.type='ORTHO'; c.data.ortho_scale=sc; bpy.context.scene.camera=c
for k in range(-9,10):
    mt=gm2 if k%5==0 else gm
    if fr:
        line((k*.01,-.4,1.38),(k*.01,-.4,1.68),mt)
for k in range(-14,16):
    z=1.52+k*.01; mt=gm2 if k%5==0 else gm
    if fr:
        line((-.09,-.4,z),(.09,-.4,z),mt); line((.4,-.2,z),(.4,.06,z),mt)
for k in range(-20,6):
    if fr: line((.4,k*.01,1.38),(.4,k*.01,1.68),gm2 if k%5==0 else gm)
cam('front',(0,-1,1.52),(0,0,1.52),.2); render(CACHE+f'/fc_{tag}_front.png')
cam('side',(1,-.09,1.52),(0,-.09,1.52),.2); render(CACHE+f'/fc_{tag}_side.png')
