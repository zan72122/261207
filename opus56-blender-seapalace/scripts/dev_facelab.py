import bpy, importlib
from sealib import *
import princess_face as pf
a=args(); tag=a[0]; lvl=a[1] if len(a)>1 else '2'
reset(); setup_cycles(620,760,32,look='AgX - Medium High Contrast')
d=np.load(CACHE+f'/body_L{lvl}.npz'); co0=d['co']; co=pf.deform(co0); F=d['F']
o=mesh_from('head',co,F)
th,L=pf.lid_ring(co); lp=co[L]; print('lids w',np.ptp(lp[:,0])*1e3,'h',np.ptp(lp[:,2])*1e3,'inner',lp[np.argmin(lp[:,0])].round(4),'outer',lp[np.argmax(lp[:,0])].round(4)); dd=np.linalg.norm(lp-pf.EYE_C,axis=1)*1e3; print('lid R',dd.min().round(2),dd.max().round(2))
m,n=material('skin'); 
b=n('ShaderNodeBsdfPrincipled',Base_Color=ok(.80,.055,50),Roughness=.45); n.set(b,'Subsurface Weight',1.0); n.set(b,'Subsurface Scale',.0012); n.set(b,'Subsurface Radius',(1,.35,.2)); n.out(b); lm,_=pf.lip_mask(co); set_attr(o.data,'lip',lm); n.set(b,'Base Color',n.mix(n.attr('lip'),ok(.80,.055,50),ok(.62,.14,20))); o.data.materials.append(m)
def ball(nm,r,cap,col,rough,off):
    me=bpy.data.meshes.new(nm)
    for s in (1,-1):
        th=np.linspace(0,cap,24); ph=np.linspace(0,2*np.pi,64,endpoint=False)
        T,P=np.meshgrid(th,ph,indexing='ij'); V=np.stack([np.sin(T)*np.cos(P),-np.cos(T),np.sin(T)*np.sin(P)],-1).reshape(-1,3)*(r+off)+pf.EYE_C*[s,1,1]
        mt,nn=material(nm+str(s)); nn.out(nn('ShaderNodeBsdfPrincipled',Base_Color=col,Roughness=rough)); mesh_from(nm,V,grid_faces(24,64,closed_v=True),material=mt)
ball('scl',pf.EYE_R,2.4,ok(.92,.012,70),.15,0)
ball('iris',pf.EYE_R,.56,ok(.55,.09,215),.1,.00006)
ball('pup',pf.EYE_R,.23,ok(.12,.03,280),.1,.00012)
studio((0,-.1,1.52),.5); light('fill','AREA',(-.6,-1.1,1.45),(0,-.1,1.5),7,ok(.9,.03,240),1.0)
bpy.data.objects['key'].location=Vector((.35,-.9,1.95)); look_at(bpy.data.objects['key'],(0,-.1,1.5))
import math
T=Vector((0,-.07,1.515))
for nm,az,el in (('front',0,2),('q34',38,3),('side',90,0)):
    A=math.radians(az); E=math.radians(el); D=1.25
    c=camera(nm,T+Vector((math.sin(A)*math.cos(E),-math.cos(A)*math.cos(E),math.sin(E)))*D,T,130); bpy.context.scene.camera=c
    render(CACHE+f'/fl_{tag}_{nm}.png')
from PIL import Image
ims=[Image.open(CACHE+f'/fl_{tag}_{k}.png').convert('RGB') for k in ('front','q34','side')]
W=Image.new('RGB',(620*3,760)); [W.paste(im,(620*i,0)) for i,im in enumerate(ims)]; W.save(CACHE+f'/fl_{tag}.png')
