"""髪: 頭皮上の根元から、櫛の流れ場・重力・体/衣装との衝突で全ストランドを一括積分し、房へ束ねて波を付ける"""
import numpy as np
from scipy.spatial import cKDTree
from geolib import *
HL=np.array([[0,1.641],[22,1.642],[42,1.634],[58,1.612],[72,1.590],[84,1.566],[93,1.566],[104,1.583],[122,1.560],[150,1.520],[180,1.508]])
def scalp_mask(R,zc=0.028):
    ph=np.degrees(np.arctan2(np.abs(R[:,0]),R[:,2]-zc));return R[:,1]-np.interp(ph,HL[:,0],HL[:,1])
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def sample_scalp(P,F,R,n,rng):
    m=scalp_mask(R);k=(m[F].max(1)>-0.004)&(R[F][:,:,1].min(1)>1.49)&(np.abs(R[F][:,:,0]).max(1)<0.092);T=F[k];a=np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1);c=np.cumsum(a);i=np.searchsorted(c,rng.uniform(0,c[-1],n*2));u=np.sqrt(rng.random(len(i)));v=rng.random(len(i));w=np.stack([1-u,u*(1-v),u*v],1);t=T[i];r=(R[t]*w[...,None]).sum(1);p=(P[t]*w[...,None]).sum(1);mm=scalp_mask(r)
    ear=(np.abs(r[:,0])>0.066)&(r[:,1]<1.598)&(r[:,2]<0.035)&(r[:,2]>-0.010)   # 耳介は除外
    ok=(mm>rng.exponential(0.0016,len(mm))-0.0010)&~ear;return p[ok][:n],r[ok][:n],mm[ok][:n]
def groom(info,coll,n=45000,seed=11,steps=76,h=0.0085,nclump=520):
    rng=np.random.default_rng(seed);P,F,R=info['skinP'],info['skinF'],info['skinR'];Hm=info['b'].M['head'];Rh=Hm[:3,:3];fn=Mesh(P,F).smooth().N
    p0,r0,mm=sample_scalp(P,F,R,n,rng);n=len(p0);print('髪の本数',n)
    # 衝突形状: 肌+衣装
    use=R[:,1]>0.95;CP=[P[use]];CN=[fn[use]]
    for m in coll: CP.append(m.P);CN.append(m.N if m.N is not None else m.smooth().N)
    CP=np.concatenate(CP);CN=np.concatenate(CN);tree=cKDTree(CP)
    n0=fn[tree.query(p0)[1]%len(fn)] if False else nrm((p0-(Rh@np.array([0,1.592,0.02])+Hm[:3,3])))
    ph=np.degrees(np.arctan2(np.abs(r0[:,0]),r0[:,2]-0.028));xp=0.010;side=np.where(r0[:,0]>xp,1.0,-1.0);top=ss(1.56,1.68,r0[:,1])
    ex,ey,ez=Rh[:,0],Rh[:,1],Rh[:,2]
    layer=np.clip(0.15+0.85*top+0.12*rng.normal(size=n),0,1.15);front=1-ss(35,100,ph)
    # 前へ垂らす束: 姫の左側(+x)は肩の前へ、右側(-x)は後ろへ流す
    fwd=(side>0)&(ph<96)|((side<0)&(ph<30)&(rng.random(n)<0.0))
    d=nrm(n0*0.75+side[:,None]*ex*0.35-ez*0.45*front[:,None]);p=p0+n0*0.0006;out=np.zeros((steps+1,n,3));out[0]=p0
    L=rng.normal(1.0,0.055,n)*np.where(fwd,0.93,1.0);hh=h*L
    headc=Rh@np.array([0,1.60,0.02])+Hm[:3,3];earY=(Rh@np.array([0,1.55,0.02])+Hm[:3,3])[1]
    for k in range(steps):
        s=k*h;hi=ss(earY-0.03,earY+0.06,p[:,1]);bk=np.where(fwd,0.35,1.0)
        comb=side[:,None]*ex*(0.75*np.abs(p-headc)@np.abs(ex)*0+0.55)[...,None]*1.0 if False else side[:,None]*ex*0.50
        t=(comb-ez*(0.95*bk*(0.35+0.65*front)+0.25)[:,None]-ey*0.75)*hi[:,None]+np.array([0,-1.0,0])*(1-hi)[:,None]
        low=1-hi;tx=np.where(fwd,0.118,np.clip(p[:,0]*0.6,-0.10,0.10));tz=np.where(fwd,0.115,-0.085);t[:,0]+=low*np.clip((tx-p[:,0])*3.0,-.55,.55);t[:,2]+=low*np.clip((tz-p[:,2])*3.0,-.6,.6)
        t=nrm(t);st=0.80 if k>5 else 0.86;d=nrm(d*st+t*(1-st));p=p+d*hh[:,None]
        dist,i=tree.query(p,k=3,workers=4);q=CP[i].mean(1);nq=nrm(CN[i].sum(1));sd=((p-q)*nq).sum(1);off=0.0035+(0.004+0.017*layer)*ss(0.0,0.05,s)*(0.55+0.45*hi);near=dist[:,0]<0.05;push=np.where(near,np.maximum(0,off-sd),0);p=p+nq*np.minimum(push,0.006)[:,None];vn=(d*nq).sum(1);d=nrm(d-nq*(np.where((push>0)&(vn<0),vn,0))[:,None]);out[k+1]=p
    S=out                                                      # (K,n,3)
    # --- 房 ---
    ci=rng.choice(n,nclump,replace=False);cid=cKDTree(r0[ci]*[1,1,1]+0).query(r0+rng.normal(0,0.0016,(n,3)))[1];same=side[ci][cid]==side
    cen=S[:,ci];sk=np.arange(steps+1)*h;c=ss(0.03,0.26,sk)[:,None]*(0.80+0.16*rng.random(n))[None]*np.where(same&(fwd[ci][cid]==fwd),1,0.0)[None];fly=rng.random(n)<0.025;c=c*np.where(fly,0.25,1)
    G=cen[:,cid];S=S+(G-S)*c[...,None]
    # --- 波: 房ごとに位相・波長 ---
    lam=rng.uniform(0.085,0.120,nclump)[cid];pz=rng.uniform(0,2*np.pi,nclump)[cid]+rng.normal(0,0.22,n);am=rng.uniform(0.75,1.2,nclump)[cid];T=nrm(np.gradient(G,axis=0));e1=nrm(np.cross(T,np.array([0,0,1.0])+0.001));e2=np.cross(T,e1)
    A=(0.0026*ss(0.02,0.12,sk)+0.0150*ss(0.14,0.46,sk))[:,None]*am[None];phz=2*np.pi*sk[:,None]/lam[None]*(1+0.35*ss(0.3,0.65,sk))[:,None]+pz[None];S=S+(e1*np.cos(phz)[...,None]+e2*(np.sin(phz)*0.9)[...,None])*A[...,None]
    fr=np.cumsum(rng.normal(0,1,(steps+1,n,3)),0);fr-=np.linspace(0,1,steps+1)[:,None,None]*fr[-1];S=S+fr*(0.00012+0.0004*fly[None,:,None])*ss(0.02,0.2,sk)[:,None,None]
    # 最終の貫通除去
    for k in range(3,steps+1):
        dist,i=tree.query(S[k],k=1,workers=4);sd=((S[k]-CP[i])*CN[i]).sum(1);S[k]+=CN[i]*np.where((dist<0.04)&(sd<0.0022),0.0022-sd,0)[:,None]
    S[0]=p0-n0*0.001;return S.transpose(1,0,2)
