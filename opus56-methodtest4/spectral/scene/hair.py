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
def groom(info,coll,n=45000,seed=11,steps=78,h=0.0085,nclump=620,nlock=64):
    rng=np.random.default_rng(seed);P,F,R=info['skinP'],info['skinF'],info['skinR'];Hm=info['b'].M['head'];Rh=Hm[:3,:3];fn=Mesh(P,F).smooth().N
    p0,r0,mm=sample_scalp(P,F,R,n,rng);n=len(p0);print('髪の本数',n)
    use=R[:,1]>0.95;CP=[P[use]];CN=[fn[use]]
    for m in coll: CP.append(m.P);CN.append(m.N if m.N is not None else m.smooth().N)
    CP=np.concatenate(CP);CN=np.concatenate(CN);tree=cKDTree(CP);hw=lambda q:Rh@np.asarray(q,float)+Hm[:3,3]
    headc=hw([0,1.592,0.018]);n0=nrm(p0-headc);ph=np.degrees(np.arctan2(np.abs(r0[:,0]),r0[:,2]-0.028))
    xp=0.016+0.006*np.sin(r0[:,2]*60);side=np.where(r0[:,0]>xp,1.0,-1.0);top=ss(1.56,1.68,r0[:,1]);ex,ey,ez=Rh[:,0],Rh[:,1],Rh[:,2]
    layer=np.clip(0.10+0.90*top+0.10*rng.normal(size=n),0,1.15);front=1-ss(30,95,ph);earY=hw([0,1.552,0.02])[1]
    fwd=(side>0)&(ph<100+18*rng.normal(size=n))          # 姫の左側(+x)は肩の前へ、右側は背へ
    tend=(ph>58)&(ph<80)&(mm<0.010)&(rng.random(n)<0.16)   # 顔まわりの後れ毛
    d=nrm(n0*0.42+side[:,None]*ex*0.60-ez*0.35*front[:,None]);p=p0+n0*0.0006;out=np.zeros((steps+1,n,3));out[0]=p0
    L=rng.normal(1.0,0.05,n)*np.where(fwd,0.95,1.0)*np.where(tend,0.62,1);hh=h*L
    for k in range(steps):
        s=k*h;hi=ss(earY-0.045,earY+0.045,p[:,1]);rel=(p-headc)@Rh;bk=np.where(fwd,0.55,1.0)*np.where(tend,0.1,1)
        # 頭の上: 分け目から横へ、額から耳の上を通って後ろ下へ流す。高い所ほど横向き、側頭で下向き
        up=np.clip(rel[:,1]/0.085,-1,1);w=np.clip(up,0,1);t=(side*(0.95*w+0.05))[:,None]*ex-(0.25+0.85*front*bk+0.15*bk)[:,None]*ez*(1-0.35*w)[:,None]-(0.25+1.0*(1-w))[:,None]*ey
        t=nrm(t)*hi[:,None]+np.array([0,-1.0,0])*(1-hi)[:,None];low=1-hi
        tx=np.where(fwd,0.125,np.where(tend,p[:,0],np.clip(p[:,0]*0.75,-0.115,0.115)));tz=np.where(fwd,0.105,np.where(tend,p[:,2]+0.01,-0.080));t[:,0]+=low*np.clip((tx-p[:,0])*3.0,-.5,.5);t[:,2]+=low*np.clip((tz-p[:,2])*3.0,-.6,.6)
        t=nrm(t);st=0.72 if k<4 else 0.80;d=nrm(d*st+t*(1-st));p=p+d*hh[:,None]
        dist,i=tree.query(p,k=3,workers=4);q=CP[i].mean(1);nq=nrm(CN[i].sum(1));sd=((p-q)*nq).sum(1);off=0.0030+(0.002+0.0125*layer)*ss(0.0,0.045,s)*(0.45+0.55*hi);near=dist[:,0]<0.05;push=np.where(near,np.maximum(0,off-sd),0);p=p+nq*np.minimum(push,0.006)[:,None]
        pull=np.where(near&(hi>0.35),np.clip(sd-off-0.002,0,0.0035),0);p=p-nq*pull[:,None]      # 頭の丸みに沿わせる
        vn=(d*nq).sum(1);d=nrm(d-nq*(np.where((push>0)&(vn<0),vn,0))[:,None]);out[k+1]=p
    S=out;sk=np.arange(steps+1)*h
    def assign(m,jit): 
        ci=rng.choice(n,m,replace=False);key=lambda q,s_,f:np.column_stack([q,s_*0.03,f*0.05]);return ci,cKDTree(key(r0[ci],side[ci],fwd[ci]|0)).query(key(r0+rng.normal(0,jit,(n,3)),side,fwd|0))[1]
    ci,cid=assign(nclump,0.0012);li,lid=assign(nlock,0.004);lid=lid[ci][cid];fly=rng.random(n)<0.03
    # 太い房(波の位相を共有) → 細い房 の二段で束ねる
    G=S[:,ci][:,cid];GL=S[:,li][:,lid];cs=(ss(0.02,0.22,sk)[:,None]*(0.62+0.22*rng.random(n))[None])*np.where(fly,0.2,1);cl=(ss(0.16,0.50,sk)*0.42)[:,None]*np.where(fly,0.3,1)
    T=nrm(np.gradient(GL,axis=0));base=G+(GL-G)*cl[...,None];S=S+(base-S)*cs[...,None]
    e1=nrm(np.cross(T,np.array([0.05,0.02,1.0])));e2=np.cross(T,e1);lam=rng.uniform(0.125,0.165,nlock)[lid];pz=rng.uniform(0,2*np.pi,nlock)[lid]+rng.normal(0,0.30,nclump)[cid]+rng.normal(0,0.10,n);am=rng.uniform(0.85,1.25,nlock)[lid]
    A=(0.0022*ss(0.03,0.12,sk)+0.0185*ss(0.13,0.40,sk))[:,None]*am[None];phz=2*np.pi*sk[:,None]/lam[None]*(1+0.45*ss(0.38,0.66,sk))[:,None]+pz[None];S=S+(e1*np.cos(phz)[...,None]+e2*(np.sin(phz)*0.85)[...,None])*A[...,None]
    fr=np.cumsum(rng.normal(0,1,(steps+1,n,3)),0);fr-=np.linspace(0,1,steps+1)[:,None,None]*fr[-1];S=S+fr*(0.00012+0.0005*fly[None,:,None])*ss(0.02,0.2,sk)[:,None,None]
    for k in range(3,steps+1):
        dist,i=tree.query(S[k],k=1,workers=4);sd=((S[k]-CP[i])*CN[i]).sum(1);S[k]+=CN[i]*np.where((dist<0.04)&(sd<0.0022),0.0022-sd,0)[:,None]
    S[0]=p0-n0*0.001;info['hair_fwd']=fwd;return S.transpose(1,0,2)
