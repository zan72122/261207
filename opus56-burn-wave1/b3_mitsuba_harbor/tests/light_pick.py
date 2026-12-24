#!/usr/bin/env python
"""光源の選び分けの検査: 各光源のすぐそば(6方向)に点を置き、エミッターツリーがその光源を選ぶ割合を数える。
姫の手灯りと、カメラから12m以内の強い灯り(光束の上位40)が選ばれているかを確かめる。広い範囲に散った灯りを1つの発光メッシュにすると、ここが0になる(DECISIONS D33)。
 使い方: [HARBOR_BUILD=場面のフォルダ] tests/light_pick.py  → docs/light_pick.md。不合格なら終了符号1"""
import sys,os,numpy as np
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
import mitsuba as mi,drjit as dr;mi.set_variant('llvm_ad_spectral')
from core import assemble as AS
s=AS.Asm(list(AS.DISTRICTS),disp=False);sc=s.scene;ids=np.array(dr.reinterpret_array(mi.UInt32,sc.emitters_dr()));eid={id(e):int(i) for i,e in zip(ids,sc.emitters())}
sh=[x for x in sc.shapes() if x.is_emitter() and id(x.emitter()) in eid];idl=np.array([eid[id(x.emitter())] for x in sh]);bb=np.array([[np.array(x.bbox().min).ravel(),np.array(x.bbox().max).ravel()] for x in sh],np.float32);c=bb.mean(1);r=np.linalg.norm(bb[:,1]-bb[:,0],axis=1)/2;N=512;hit=np.zeros(len(c),int)
def dummy(n,p,wi=None):
    si=dr.zeros(mi.SurfaceInteraction3f,n);si.p=mi.Point3f(p);si.wavelengths=type(si.wavelengths)(450,520,590,650);si.t=1.;si.wi=mi.Vector3f(0,0,1);return si
for ax in range(6):
    d=np.zeros(3,np.float32);d[ax//2]=1 if ax%2 else -1;P=np.repeat(c+d*(r[:,None]*1.2+.25),N,0);si=dummy(len(P),P.T);n=mi.Normal3f(*(np.repeat(-d[None],len(P),0).T));si.n=n;si.sh_frame=mi.Frame3f(n)
    g=mi.PCG32(size=len(P),initstate=ax+1);u=mi.Point2f(g.next_float32(),g.next_float32());ds,w=sc.sample_emitter_direction(si,u,False,mi.Bool(True));e=np.array(dr.reinterpret_array(mi.UInt32,ds.emitter));hit+=((e==np.repeat(idl,N))&(np.array(ds.pdf)>0)).reshape(-1,N).sum(1)
fr=hit/(N*6);fx=np.array([float(np.mean(np.array(x.emitter().eval(dummy(1,mi.Point3f(0,0,0))))))*float(np.array(x.surface_area()).ravel()[0]) for x in sh])
p=np.array([.4637,-.2434,34.7407]);h=int(np.linalg.norm(c-p,axis=1).argmin());near=np.where(np.hypot(c[:,0],c[:,1])<12)[0];top=near[np.argsort(-fx[near])[:40]];z=int((fr[top]==0).sum());ok=fr[h]>.004 and fx[near][fr[near]==0].sum()<.06*fx[near].sum()
t=[f'# 光源の選び分け（{len(sh)}個の発光体）','','| 見る物 | 値 |','|---|---|',f'| 姫の手灯りが選ばれる割合（そばの6方向の平均） | {100*fr[h]:.2f}% |',f'| 12m以内の強い灯り40個のうち、一度も選ばれない数 | {z} |',f'| 12m以内の{len(near)}個で、一度も選ばれない灯りの光束の割合 | {100*fx[near][fr[near]==0].sum()/fx[near].sum():.1f}% |',f'| 判定 | {"合格" if ok else "不合格"} |']
open(R+'/docs/light_pick.md','w').write('\n'.join(t)+'\n');print('\n'.join(t));sys.exit(0 if ok else 1)
