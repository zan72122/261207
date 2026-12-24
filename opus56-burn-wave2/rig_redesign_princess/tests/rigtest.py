"""骨を入れて動かす検査。関節は joints.py の推定だけを使い、重みは Blender の自動計算（bone heat）に任せる（手直しなし）。
使い方: python rigtest.py x.glb 出力フォルダ [--render] [--glb out.glb]"""
import bpy, sys, math, json, argparse, numpy as np, mathutils; from pathlib import Path
from mathutils import Vector as Ve, Matrix as Mx, Quaternion as Qu
sys.path.insert(0,str(Path(__file__).resolve().parent)); from joints import estimate, load
a=argparse.ArgumentParser(); a.add_argument('glb');a.add_argument('out');a.add_argument('--render',default='');a.add_argument('--glb_out',default='');a.add_argument('--w',type=int,default=420);a.add_argument('--h',type=int,default=500);a.add_argument('--spp',type=int,default=6);a=a.parse_args()
_,V,_,_,T,_=load(a.glb); J=estimate(V,T)
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=a.glb,merge_vertices=False); sc=bpy.context.scene; me=next(o for o in sc.objects if o.type=='MESH')
B=lambda p:Ve((p[0],-p[2],p[1])); L=lambda p:Ve(p); mir=lambda p:[-p[0],p[1],p[2]]
hip=J['hip'];pel=[0,hip[1]+.03,hip[2]]; nk=J['neck'];sh=J['shoulder']; sp=lambda t:[0,pel[1]+(nk[1]-pel[1])*t,pel[2]*(1-t)+nk[2]*t]
bones=[('Hips',None,pel,sp(.18)),('Spine','Hips',sp(.18),sp(.45)),('Chest','Spine',sp(.45),sp(.75)),('UpperChest','Chest',sp(.75),nk),('Neck','UpperChest',nk,J['head']),('Head','Neck',J['head'],[0,J['top'][1]-.03,.02])]
for s,f in(('L',lambda p:p),('R',mir)):
    c=[.022,sh[1]+.005,sh[2]]; bones+=[('Shoulder.'+s,'UpperChest',f(c),f(sh)),('UpperArm.'+s,'Shoulder.'+s,f(sh),f(J['elbow'])),('LowerArm.'+s,'UpperArm.'+s,f(J['elbow']),f(J['wrist'])),('Hand.'+s,'LowerArm.'+s,f(J['wrist']),f(J['hand_tip'])),
      ('UpperLeg.'+s,'Hips',f(hip),f(J['knee'])),('LowerLeg.'+s,'UpperLeg.'+s,f(J['knee']),f(J['ankle'])),('Foot.'+s,'LowerLeg.'+s,f(J['ankle']),f(J['toe']))]
arm=bpy.data.armatures.new('rig');ao=bpy.data.objects.new('rig',arm);sc.collection.objects.link(ao);bpy.context.view_layer.objects.active=ao;bpy.ops.object.mode_set(mode='EDIT')
for n,p,h,t in bones: b=arm.edit_bones.new(n);b.head=B(h);b.tail=B(t);b.parent=arm.edit_bones[p] if p else None
bpy.ops.object.mode_set(mode='OBJECT'); K=10.                                                      # 重みの計算だけ 10 倍の大きさで行う（1 倍だと細かい三角形が単精度で潰れて解けない）
def scale(k): me.data.transform(Mx.Scale(k,4)); arm.transform(Mx.Scale(k,4)); me.data.update()
me.parent=None; scale(K); me.select_set(True);ao.select_set(True);bpy.context.view_layer.objects.active=ao; bpy.ops.object.parent_set(type='ARMATURE_AUTO'); scale(1/K)
n=len(me.data.vertices); W=np.zeros((n,len(me.vertex_groups)),np.float32)
for v in me.data.vertices:
    for g in v.groups: W[v.index,g.group]=g.weight
gn=[g.name for g in me.vertex_groups]; print('頂点',n,'重みの無い頂点',int((W.sum(1)<1e-4).sum()),'骨',len(gn))
for b in ao.pose.bones: b.rotation_mode='QUATERNION'
def rot(name,ax,deg):
    b=ao.pose.bones[name]; M=b.bone.matrix_local.to_3x3(); R=Mx.Rotation(math.radians(deg),3,ax); return (M.inverted()@R@M).to_quaternion()
def pose(P,root=(0,0,0)):
    for b in ao.pose.bones: b.rotation_quaternion=(1,0,0,0)
    for k,l in P.items():
        q=Qu((1,0,0,0))
        for ax,d in l: q=rot(k,ax,d)@q
        ao.pose.bones[k].rotation_quaternion=q
    h=ao.pose.bones['Hips']; h.location=h.bone.matrix_local.to_3x3().inverted()@Ve(root)
X,Y,Z=(1,0,0),(0,1,0),(0,0,1)
def arms(dn=66,sw=0,bend=14): return {'Shoulder.L':[(Y,7)],'Shoulder.R':[(Y,-7)],'UpperArm.L':[(Y,dn),(X,sw)],'UpperArm.R':[(Y,-dn),(X,-sw)],'LowerArm.L':[(Z,-bend*.4),(Y,-bend*.4)],'LowerArm.R':[(Z,bend*.4),(Y,bend*.4)]}
def idle(t): s=math.sin(2*math.pi*t); P=arms(66+1.5*s); P.update({'Chest':[(X,1.2*s)],'UpperChest':[(X,1.0*s)],'Head':[(X,-1.5*s),(Z,3*math.sin(2*math.pi*t+1))],'Hips':[(Y,1.0*s)]}); return P,(0,0,.002*s)
def wave(t): s=math.sin(4*math.pi*t); P=arms(66); P.update({'Shoulder.R':[(Y,16)],'UpperArm.R':[(Y,26),(Z,-12)],'LowerArm.R':[(Y,58+20*s)],'Hand.R':[(Y,8*s)],'Head':[(Y,-5),(Z,4)],'Spine':[(Y,-2)]}); return P,(0,0,0)
def walk(t):
    w=2*math.pi*t; s=math.sin(w); P=arms(66,-20*s,22); kn=lambda p:4+46*max(0,math.sin(p+.9))**1.6
    P.update({'UpperLeg.L':[(X,-24*s)],'UpperLeg.R':[(X,24*s)],'LowerLeg.L':[(X,kn(w+math.pi*0-1.2+math.pi*.5))],'LowerLeg.R':[(X,kn(w+math.pi-1.2+math.pi*.5))],'Foot.L':[(X,-8*math.cos(w))],'Foot.R':[(X,8*math.cos(w))],'Hips':[(Z,5*s)],'Chest':[(Z,-7*s)],'Head':[(Z,2*s)]}); return P,(0,0,-.010*abs(s))
ANI=dict(idle=(idle,60),wave=(wave,48),walk=(walk,30))
def coords():
    dg=bpy.context.evaluated_depsgraph_get(); dg.update(); e=me.evaluated_get(dg); q=np.empty(len(e.data.vertices)*3,np.float32); e.data.vertices.foreach_get('co',q); return q.reshape(-1,3)
pose({}); R0=coords(); E=np.unique(np.sort(np.concatenate([T[:,[i,(i+1)%3]] for i in range(3)]),1),axis=0); l0=np.linalg.norm(R0[E[:,0]]-R0[E[:,1]],axis=1); g=l0>.0008; ar=lambda P:np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1)
rep={}; worst=np.zeros(len(E))
for nme,(f,_) in ANI.items():
    for t in(0,.125,.25,.375,.5,.625,.75,.875):
        pose(*f(t)); P=coords(); r=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1)[g]/l0[g]; dd=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1)-l0; worst=np.maximum(worst,dd-l0); q=rep.setdefault(nme,[]); q.append((float(np.percentile(r,99)),float((r>2).mean()),float(dd.max()*1000),(P[:,2].min())))
        if t==.25 or t==.75: bad=E[g][r>2.2]; c=R0[bad].mean(1) if len(bad) else np.zeros((0,3)); 
        if len(c) and t in(.25,): h,_=np.histogramdd(c[:,[0,2]],bins=[np.arange(-.6,.61,.1),np.arange(0,1.3,.1)]); i=np.argsort(-h.ravel())[:4]; print('  ',nme,'伸びの大きい辺の場所(x,高さ,本数)',[(round(-.6+.1*(k//h.shape[1])+.05,2),round(.1*(k%h.shape[1])+.05,2),int(h.ravel()[k])) for k in i if h.ravel()[k]])
    q=np.array(rep[nme]); print(f'{nme}: 辺の伸び 99%点 {q[:,0].max():.2f}倍 / 2倍を超える辺 {q[:,1].max()*100:.2f}% / 最大の伸び {q[:,2].max():.1f}mm / 足もとの最低 {q[:,3].min()*1000:.1f}mm')
i=np.argsort(-worst)[:400]; i=i[worst[i]>.004]; print('元の長さより 4mm 以上余計に伸びる辺',int((worst>.004).sum()))
used=[]
for k in i:
    c=R0[E[k]].mean(0)
    if all(np.linalg.norm(c-u)>.02 for u in used):
        used.append(c)
        if len(used)<=12: print('   場所(glTF座標)',np.round([c[0],c[2],-c[1]],3),'元',round(l0[k]*1000,2),'mm 余計な伸び',round(worst[k]*1000,1),'mm', [ {gn[g]:round(float(W[v,g]),2) for g in np.argsort(-W[v])[:3]} for v in E[k]])
if a.glb_out:
    ao.animation_data_create()
    for nme,(f,nf) in ANI.items():
        ac=bpy.data.actions.new(nme); ao.animation_data.action=ac
        for k in range(0,nf+1,3):
            pose(*f(k/nf))
            for b in ao.pose.bones: b.keyframe_insert('rotation_quaternion',frame=k)
            ao.pose.bones['Hips'].keyframe_insert('location',frame=k)
        tr=ao.animation_data.nla_tracks.new(); tr.name=nme; tr.strips.new(nme,0,ac); ao.animation_data.action=None
    pose({}); bpy.ops.object.select_all(action='DESELECT'); me.select_set(True);ao.select_set(True); bpy.ops.export_scene.gltf(filepath=a.glb_out,use_selection=True,export_animation_mode='NLA_TRACKS',export_yup=True,export_all_vertex_colors=False,export_vertex_color='ACTIVE')
if a.render:
    sys.argv=[sys.argv[0]]; import types; src=open(Path(__file__).resolve().parent.parent/'src/render.py').read(); 
    for nt in me.data.materials: pass
    ns={}; body=src.split("bpy.ops.wm.read_factory_settings",1)[1].split("sc=bpy.context.scene",1)[1]; ns.update(bpy=bpy,sys=sys,math=math,mathutils=mathutils,Path=Path,sc=sc,a=types.SimpleNamespace(clay=False,fast=True,spp=a.spp,w=a.w,h=a.h,out=a.out,prefix='',views=''))
    pre=src.split("V=dict(",1)[1].split("bpy.ops.wm",1)[0]; exec("V=dict("+pre,ns); setup,loop=body.split("names=list(V)",1); exec(setup,ns); loop="names=list(V)"+loop; ao.hide_render=True
    for item in a.render.split(','):
        nme,t,view=item.split(':'); pose(*ANI[nme][0](float(t))); ns['a'].views=view; ns['a'].prefix=f'{nme}_{t}_'; exec(loop,ns)
