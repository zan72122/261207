"""姫の全パーツを組み立ててシーンに書き出す。world: キャラクター座標 -> 部屋座標 の (R,t)"""
import numpy as np,os
from geolib import *;from body import *
import princess,pose,dress,jewel,hair as hairmod
def skirt_mesh(q):
    d=np.load(dress.CACHE+f'/skirt_{q}.npz');nu,nv=int(d['nu']),int(d['nv']);P=d['Q'].astype(float);G=P.reshape(nv+1,nu,3)
    if nu>400:      # 細かな折れを均す(腰の付け根は保つ)
        from scipy.ndimage import gaussian_filter1d as g1
        k=np.clip(np.arange(nv+1)/12,0,1)[:,None,None];G=G*(1-k)+g1(g1(G,1.8,axis=1,mode='wrap'),1.2,axis=0,mode='nearest')*k
    G=np.concatenate([G,G[:,:1]],1)
    # 縫い目の継ぎ足し + 双3次細分(x2) は行わず、法線を周期で合わせる
    m=grid(nv,nu,lambda U,V:G);N=m.N;m.UV=np.stack([m.UV[:,1]*5.0,m.UV[:,0]*1.05],1)
    if (m.N*(m.P-m.P.mean(0))*[1,0,1]).sum(1).mean()<0: m.F=m.F[:,::-1];m.N=-m.N
    m.nu,m.nv=nu,nv;return m
def build(s,world=(np.eye(3),np.zeros(3)),skirt='lo',hair=True,subd=2,jewels=True):
    Rw,tw=world;b=Body(princess.FACE);rot,W,p=pose.build(b);V=b.pose(rot);w=lambda P:np.asarray(P)@Rw.T+tw;put=lambda m:m.xf(M=Rw,t=tw);info={'b':b,'V':V,'W':W,'w':w}
    princess.skin_material(s);princess.eye_materials(s)
    # --- 肌(衣装の下は削除) ---
    F,FT=b.G['body'];A=princess.skin_attr(b);arm=np.zeros(len(b.V))
    for n,l in b.w.items():
        if any(k in n for k in ('arm','wrist','finger','meta','clavicle','shoulder')): a=np.array(l);arm[a[:,0].astype(int)]+=a[:,1]
    P,Fq,UV,A2=subdivide(V,F,b.T,FT,np.column_stack([A,b.V,arm]),subd);R=A2[:,3:6];A2[:,:3]=princess.lips(A2[:,:3],subdivide(Body(princess.FACE_REF).V,F,None,None,None,subd)[0]);keep=(R[:,1]>1.19)|(A2[:,6]>0.5);Fk=Fq[keep[Fq].all(1)];uvk=UV[keep[Fq].all(1)]
    m=princess.quadmesh(P,Fk,uvk,A2[:,:3]);s.mesh('p_body',put(m),'skin');info['skinP']=P;info['skinF']=np.concatenate([Fq[:,[0,1,2]],Fq[:,[0,2,3]]]);info['skinR']=R
    # --- 目・眉・まつ毛: 静止姿勢で作り頭の行列で運ぶ ---
    Hm=b.M['head'];hx=lambda q:np.asarray(q)@Hm[:3,:3].T+Hm[:3,3];rng=np.random.default_rng(3);Pr,_,_,_=subdivide(b.V,F,None,None,None,2);fs=princess.FaceSurf(Pr[Pr[:,1]>1.3],b.center('helper-l-eye')[2]-0.03)
    s.curves('p_brow',[w(hx(q)) for q in princess.brows(b,b.V,rng,fs)],'brow',0.00005,0.3);s.curves('p_lash',[w(hx(q)) for q in princess.lashes(b,b.V,rng)],'lash',0.000068,0.25)
    palm_c=V[b.joints[b.bones['finger3-1.R']['head']]].mean(0);info['palm']=w(palm_c);look=palm_c+np.array([0,0.05,0])
    for sd in 'lr':
        i=np.unique(b.G[f'helper-{sd}-eye'][0]);q=b.V[i];c=(q.min(0)+q.max(0))/2;Re=(np.ptp(q[:,0])+np.ptp(q[:,1]))/4;cw=hx(c);g=nrm(look-cw);f=Hm[:3,:3]@np.array([0,0,1.]);ang=np.degrees(np.arccos(np.clip(g@f,-1,1)));g=nrm(f+(g-f)*min(1,15/max(ang,1e-3)));print('視線角',sd,round(float(ang),1))
        for n,mm in princess.eyeball(cw,g,Re,seed=5): s.mesh(f'p_{sd}_{n}',put(mm),n)
        info['eye_'+sd]=w(cw)
    # --- 身頃 ---
    s.mat('satin',type='princ',lch=(0.86,0.030,78),rough=0.46,ry=0.25,f0=0.10,spec=(0.98,0.012,80),sheen=0.12,sheenlch=(0.9,0.02,80),weave=1,weavescale=420)
    s.mat('satin2',type='princ',lch=(0.75,0.068,305),rough=0.46,ry=0.27,f0=0.085,spec=(0.96,0.02,300),sheen=0.12,sheenlch=(0.85,0.04,300))
    s.mat('gold',type='cond',n='n_au',k='k_au',rough=0.22)
    bo,Rb=dress.bodice(b,V);u=np.arctan2(bo.P[:,0],bo.P[:,2])/(2*np.pi);bo.UV=np.stack([u*0.9,bo.P[:,1]],1);s.mesh('p_bodice',put(bo),'satin2')
    L=dress.loops(bo.F)[:2]
    for k,l in enumerate(L):
        q=dress.smooth_closed(dress.resample(bo.P[l],400),6);q=np.vstack([q,q[:1]]);s.mesh(f'p_trim{k}',put(tube(q,0.0028,10,cap=False)),'gold')
    sk=skirt_mesh(skirt);s.mesh('p_skirt',put(sk),'satin');info['skirt']=sk
    coll=[bo]
    # --- 袖 ---
    for sd in 'LR':
        J=lambda n,e='head':V[b.joints[b.bones[n+'.'+sd][e]]].mean(0);a=J('upperarm01');c=J('lowerarm01');sl=dress.puff(a+(c-a)*0.10,a+(c-a)*0.56,0.052,0.040,0.050,seed=3+ord(sd));coll.append(sl);info.setdefault('cuffs',[]).append((a+(c-a)*0.565+np.array([0,-0.006,0]),c-a,0.0425));info['cuffs'].append((a+(c-a)*0.095,c-a,0.0535));s.mesh('p_sleeve'+sd,put(sl),'satin2')
    if hair:
        s.mat('hair',type='hair',eum=0.30,phe=0.09,bm=0.22,bn=0.30,hvar=0.30)
        H=hairmod.groom(info,coll,n=hair if hair>1 else 45000);info['hair']=H;s.curves('p_hair',[w(x) for x in H],'hair',0.000055 if hair>70000 else 0.00008,0.3)
    if jewels: jewel.build(s,info,put,bo,Rb,sk,(sk.nu,sk.nv))
    return info
