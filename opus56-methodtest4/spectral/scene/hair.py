"""髪: 頭皮上の根元から、櫛の流れ場・重力・体/衣装との衝突で全ストランドを一括積分し、房へ束ねて波を付ける"""
import numpy as np
from scipy.spatial import cKDTree
from geolib import *
HL=np.array([[0,1.6335],[12,1.6365],[28,1.6385],[44,1.630],[58,1.610],[72,1.590],[84,1.566],[93,1.566],[104,1.583],[122,1.560],[150,1.520],[180,1.508]])
def scalp_mask(R,zc=0.028):
    ph=np.degrees(np.arctan2(np.abs(R[:,0]),R[:,2]-zc));return R[:,1]-np.interp(ph,HL[:,0],HL[:,1])
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def sample_scalp(P,F,R,n,rng):
    m=scalp_mask(R);k=(m[F].max(1)>-0.004)&(R[F][:,:,1].min(1)>1.49)&(np.abs(R[F][:,:,0]).max(1)<0.092);T=F[k];a=np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1);c=np.cumsum(a);i=np.searchsorted(c,rng.uniform(0,c[-1],n*4));u=np.sqrt(rng.random(len(i)));v=rng.random(len(i));w=np.stack([1-u,u*(1-v),u*v],1);t=T[i];r=(R[t]*w[...,None]).sum(1);p=(P[t]*w[...,None]).sum(1);mm=scalp_mask(r)
    ear=(np.abs(r[:,0])>0.066)&(r[:,1]<1.598)&(r[:,2]<0.035)&(r[:,2]>-0.010)   # 耳介は除外
    ok=(mm>rng.exponential(0.0026,len(mm))-0.0012)&~ear;p,r,mm=p[ok],r[ok],mm[ok];xp=0.012+0.003*np.sin(r[:,2]*70);dens=np.where((r[:,1]>1.60),1+2.6*np.exp(-((r[:,0]-xp)/0.0055)**2),1.0);sel=rng.random(len(p))<dens/3.6*1.6;return p[sel][:n],r[sel][:n],mm[sel][:n]
def groom(info,coll,n=45000,seed=11,steps=78,h=0.0085,nclump=1500,nlock=96):
    rng=np.random.default_rng(seed);P,F,R=info['skinP'],info['skinF'],info['skinR'];Hm=info['b'].M['head'];Rh=Hm[:3,:3];fn=Mesh(P,F).smooth().N
    p0,r0,mm=sample_scalp(P,F,R,n,rng);n=len(p0);print('髪の本数',n)
    earv=(np.abs(R[:,0])>0.0645)&(R[:,1]>1.485)&(R[:,1]<1.598)&(R[:,2]<0.040)&(R[:,2]>-0.030)     # 耳介は衝突から外し、髪で覆う
    ref=np.zeros(len(P),bool);ref[F.ravel()]=True;use=(R[:,1]>0.95)&~earv&ref&(np.linalg.norm(fn,axis=1)>0.5);   # 面に使われない補助頂点(法線0)を混ぜない
    CP=[P[use]];CN=[fn[use]]
    for m in coll: CP.append(m.P);CN.append(m.N if m.N is not None else m.smooth().N)
    CP=np.concatenate(CP);CN=np.concatenate(CN);tree=cKDTree(CP);hw=lambda q:Rh@np.asarray(q,float)+Hm[:3,3]
    headc=hw([0,1.592,0.018]);n0=nrm(p0-headc);ph=np.degrees(np.arctan2(np.abs(r0[:,0]),r0[:,2]-0.028))
    xp=0.012+0.003*np.sin(r0[:,2]*70)+rng.normal(0,0.0012,n);side=np.where(r0[:,0]>xp,1.0,-1.0);top=ss(1.56,1.68,r0[:,1]);ex,ey,ez=Rh[:,0],Rh[:,1],Rh[:,2]
    layer=np.clip(0.05+0.90*top+0.12*rng.normal(size=n),0,1.15);front=1-ss(25,100,ph);earY=hw([0,1.545,0.02])[1]
    fwd=(side>0)&(ph<105+18*rng.normal(size=n))          # 姫の左側(+x)は肩の前へ、右側は背へ
    tend=(ph>50)&(ph<82)&(mm<0.010)&(rng.random(n)<0.10)   # 顔まわりの後れ毛
    d=nrm(n0*0.55+side[:,None]*ex*0.55-ez*0.20);p=p0+n0*0.0006;out=np.zeros((steps+1,n,3));out[0]=p0
    lk=rng.choice(n,60,replace=False);lkid=cKDTree(np.column_stack([r0[lk],side[lk]*0.03])).query(np.column_stack([r0+rng.normal(0,0.004,(n,3)),side*0.03]))[1]
    L=rng.normal(1.0,0.035,n)*rng.uniform(0.80,1.06,60)[lkid]*(1-0.22*rng.random(n)**3)*np.where(fwd,0.95,1.0)*np.where(tend,0.55,1);hh=h*L;u1=rng.random(n);u2=rng.random(n);sp=(ph/180)
    # 首より下での落ち着き先: 前へ回す側は鎖骨の外から胸の脇へ、後ろへ流す側は首の後ろから背へ広がる
    txf=0.066+0.060*u1+0.02*sp;tzf=0.080+0.03*u2;txb=side*np.clip(0.020+0.085*(1-sp)+0.02*u1,0,0.10);tzb=-0.050-0.035*u2
    for k in range(steps):
        s=k*h;hi=np.where(fwd,ss(earY-0.050,earY+0.020,p[:,1]),ss(earY-0.020,earY+0.040,p[:,1]));rel=(p-headc)@Rh;w=np.clip(rel[:,1]/0.080,0,1)
        wb=np.where(fwd,0.10+0.10*u1,0.34+0.14*u1)*(0.55+0.45*(1-w))+0.32*(1-front);wb=np.where(tend,0.02,wb)
        t=(side*1.0*w)[:,None]*ex-(0.10+1.0*(1-w))[:,None]*ey-wb[:,None]*ez
        # 耳より下: 重力 + 首の後ろ/肩の前への寄せ
        low=1-hi;tx=np.where(fwd,txf,np.where(tend,p[:,0],txb));tz=np.where(fwd,tzf,np.where(tend,p[:,2],tzb));sh=ss(earY-0.02,earY-0.12,p[:,1])
        g=np.stack([np.clip((tx-p[:,0])*np.where(np.abs(p[:,0])>np.abs(tx),7,3.5),-.75,.75),-np.ones(n),np.clip((tz-p[:,2])*np.where(fwd|tend,4.0,11.0),np.where(fwd,-.6,-1.6),.6)],1)
        t=nrm(t)*hi[:,None]+nrm(g)*low[:,None];t=nrm(t);st=0.60 if k<4 else 0.62*hi+0.72*low;st=np.broadcast_to(st,(n,))[:,None];d=nrm(d*st+t*(1-st))
        dist,i=tree.query(p,k=4,workers=4);nq=nrm(CN[i].sum(1));vn=(d*nq).sum(1);nr=(dist[:,0]<0.05)
        if k>=3: d=nrm(d-nq*(np.where(nr,np.where(hi>0.3,vn*0.9,np.minimum(vn,0)),0))[:,None])
        p=p+d*hh[:,None];dist,i=tree.query(p,k=4,workers=4);q=CP[i].mean(1);nq=nrm(CN[i].sum(1));sd=((p-q)*nq).sum(1)
        off=0.0025+(0.0015+0.0175*layer*(0.55+0.45*w)+0.007*(1-w)*hi)*ss(0.0,0.05,s)*(0.40+0.60*hi);near=dist[:,0]<0.05
        push=np.where(near,np.clip(off-sd,0,0.005),0);pull=np.where(near&(hi>0.05),np.clip(sd-off,0,0.005)*hi,0);p=p+nq*(push-pull)[:,None];out[k+1]=p
    from scipy.ndimage import gaussian_filter1d
    q=gaussian_filter1d(out,3.0,axis=0,mode='nearest');wq=ss(0.02,0.07,np.arange(steps+1)*h)[:,None,None];S=out*(1-wq)+q*wq;sk=np.arange(steps+1)*h   # 折れを均す
    def assign(m,jit): 
        ci=rng.choice(n,m,replace=False);key=lambda q,s_,f:np.column_stack([q,s_*0.03,f*0.05]);return ci,cKDTree(key(r0[ci],side[ci],fwd[ci]|0)).query(key(r0+rng.normal(0,jit,(n,3)),side,fwd|0))[1]
    ci,cid=assign(nclump,0.0012);li,lid=assign(nlock,0.004);lid=lid[ci][cid];fly=rng.random(n)<0.03
    # 太い房(波の位相を共有) → 細い房 の二段で束ねる
    G=S[:,ci][:,cid];GL=S[:,li][:,lid];cs=(ss(0.02,0.22,sk)[:,None]*(0.62+0.22*rng.random(n))[None])*np.where(fly,0.2,1);fr_=np.arange(steps+1)/steps;tip=ss(0.72,1.0,fr_)[:,None];cs=cs+(np.where(fly,0.35,0.93)[None]-cs)*tip*np.where(cs>0,1,0);cl=(ss(0.16,0.46,sk)*0.58+0.30*ss(0.78,1.0,fr_))[:,None]*np.where(fly,0.3,1)
    T=nrm(np.gradient(GL,axis=0));base=G+(GL-G)*cl[...,None];S=S+(base-S)*cs[...,None]
    # 波: 振れ幅を波長に対して小さく取り(毛の向きと房の向きのずれは最大25度ほど)、隣り合う房の位相をなめらかにつなげて、面として波打たせる
    e1=nrm(np.cross(T,np.array([0.05,0.02,1.0])));e2=np.cross(T,e1);lam=rng.uniform(0.160,0.200,nlock)[lid];pl=(2.2*np.sin(r0[li,2]*38+1.0)+1.5*side[li]+rng.normal(0,0.42,nlock))[lid];pz=pl+rng.normal(0,0.16,nclump)[cid]+rng.normal(0,0.05,n);am=rng.uniform(0.75,1.25,nlock)[lid]
    A=(0.0012*ss(0.03,0.12,sk)+0.0132*ss(0.13,0.42,sk)*(1-0.25*ss(0.80,1.0,fr_)))[:,None]*am[None];phz=2*np.pi*sk[:,None]/lam[None]*(1+0.30*ss(0.38,0.66,sk))[:,None]+pz[None];S=S+(e1*np.cos(phz)[...,None]+e2*(np.sin(phz)*0.45)[...,None])*A[...,None]
    fr=np.cumsum(rng.normal(0,1,(steps+1,n,3)),0);fr-=np.linspace(0,1,steps+1)[:,None,None]*fr[-1];S=S+fr*(0.00012+0.0005*fly[None,:,None])*ss(0.02,0.2,sk)[:,None,None]
    for k in range(3,steps+1):
        dist,i=tree.query(S[k],k=1,workers=4);sd=((S[k]-CP[i])*CN[i]).sum(1);S[k]+=CN[i]*np.where((dist<0.04)&(sd<0.0022),0.0022-sd,0)[:,None]
    S[0]=p0-n0*0.001
    # 後ろへ流す側から肩の前へこぼれた毛は抜く(後れ毛は顔まわりだけ)
    bad=(~fwd)&((S[...,0]<-0.045)&(S[...,1]<earY-0.085)&(S[...,2]>-0.004)).any(0)
    for k in range(3,steps+1):   # 僧帽筋から前の、体の前を向いた面に触れている毛
        dist,i=tree.query(S[k],k=1,workers=4);bad|=(~fwd)&(S[k,:,0]<-0.030)&(S[k,:,1]<earY-0.060)&(dist<0.012)&(CN[i][:,2]>0.02)
        bad|=tend&(~fwd)&(S[k,:,1]<earY-0.050)&(dist<0.022)
    print('前へこぼれた毛',int(bad.sum()));keep=~bad;info['hair_fwd']=fwd[keep];return S.transpose(1,0,2)[keep]
