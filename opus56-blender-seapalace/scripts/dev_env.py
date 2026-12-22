"""env test with stand-ins: bl.sh dev_env.py tag [w h spp vol]"""
import bpy, sys, time
from sealib import *
import env
a=args(); tag=a[0]; w,h,spp=(int(a[1]),int(a[2]),int(a[3])) if len(a)>3 else (960,540,48); vol=(a[4]!='0') if len(a)>4 else True
t=time.time(); reset(); setup_cycles(w,h,spp,look=(a[5] if len(a)>5 else 'AgX - Medium High Contrast')); env.build(vol=vol); print('build',time.time()-t)
C=coll('standin')
def mat(nm,c,r=.4,**k):
    m,n=material(nm); p=n('ShaderNodeBsdfPrincipled',Base_Color=c,Roughness=r); n.out(p); return m
pal=mat('pal',ok(.90,.025,75)); cor=mat('cor',ok(.78,.14,95),.7); pink=mat('pink',ok(.72,.13,15),.7); skin=mat('skin',ok(.80,.06,55),.5)
def box(x,y,z,sx,sy,sz,m):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.5,depth=1,location=(x,y,z+sz/2)); o=bpy.context.object; o.scale=(sx,sy,sz); o.data.materials.append(m)
def sph(x,y,z,r,m,sz=1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=r,location=(x,y,z)); o=bpy.context.object; o.scale.z=sz; o.data.materials.append(m); bpy.ops.object.shade_smooth()
box(0,28,0,26,12,5,pal); box(0,28,5,12,10,3,pal); sph(0,28,8,5,pal,1.2)
for x,hh in ((-15,10),(-9,12),(9,12),(15,10)): box(x,24,0,2.6,2.6,hh,pal); sph(x,24,hh,1.6,pal,1.4)
sph(2.2,2,.9,.26,pal); box(2.2,2,0,1.6,1.6,.5,pal); box(-.2,1.2,.1,.5,.4,1.6,skin)
rng=np.random.default_rng(1)
for i in range(46):
    s=rng.choice([-1,1]); y=rng.uniform(-9,14); x=s*rng.uniform(2.6,8)*(1+.04*(y+9)); sph(x,y,.1,rng.uniform(.2,.8),[cor,pink][i%2],.7)
S=bpy.context.scene
S.camera=camera('wide',(-2,-12,1.5),(.8,10,4.0),23)
render(ROOT+f'/renders/dev/env_{tag}_wide.png')
S.camera=camera('mid',(-2.6,-3.2,1.35),(1.0,1.8,1.0),40)
render(ROOT+f'/renders/dev/env_{tag}_mid.png')
