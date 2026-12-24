"""路面の継ぎ目合わせ(監査 E3-901)。となり合う2枚の縁を、同じ頂点の列(両側の頂点の和)・同じ高さ(両側の平均)・同じ法線へそろえる。
高さの差は縁から BAND m の中でなだらかに吸収する。重なっていた中央と左右の帯は u=±2.56 の線で切って突き合わせる"""
import numpy as np
from core import terrain as T
SX=lambda y:np.asarray(T.street_x(y),float)
_s=lambda t:(lambda q:q*q*(3-2*q))(np.clip(t,0,1))
BAND=.35
class Tile:
    def __init__(s,m): s.m=m;s.V=m['V'].astype(float);s.N=m['N'].astype(float);s.UV=m['UV'].astype(float);s.F=m['F'].astype(np.int64);s.M=m['M'];s.R=m['R']
    def out(s):
        u,i=np.unique(s.F,return_inverse=True);s.m.update(V=s.V[u].astype(np.float32),N=(s.N[u]/np.linalg.norm(s.N[u],axis=1,keepdims=True)).astype(np.float32),UV=s.UV[u].astype(np.float32),F=i.reshape(-1,3).astype(np.uint32),M=s.M,R=s.R)
    def tri(s,A,G,M,R): n=len(s.V);s.V=np.concatenate([s.V,A[:,:3]]);s.N=np.concatenate([s.N,A[:,3:6]]);s.UV=np.concatenate([s.UV,A[:,6:]]);s.F=np.concatenate([s.F,G+n]);s.M=np.concatenate([s.M,M]);s.R=np.concatenate([s.R,R])
    def clip(s,uc,sd):
        """u*sd<=uc*sd の側だけ残し、切り口の頂点をちょうど u=uc に置く"""
        d=(s.UV[:,0]-uc)*sd;d[np.abs(d)<1e-5]=0;f=d[s.F];ins=(f<=0).all(1);cr=~ins&(f<0).any(1);G,Mc,Rc,f=s.F[cr],s.M[cr],s.R[cr],f[cr];s.F,s.M,s.R=s.F[ins],s.M[ins],s.R[ins];A=np.concatenate([s.V,s.N,s.UV],1);P=[];I=[];mm=[];rr=[]
        for g,h,m,r in zip(G,f,Mc,Rc):
            q=[]
            for k in range(3):
                i,j=g[k],g[(k+1)%3];a,b=h[k],h[(k+1)%3]
                if a<=0: q.append(A[i])
                if a*b<0:
                    if i>j: i,j,a,b=j,i,b,a
                    p=A[i]+(A[j]-A[i])*(a/(a-b));p[6]=uc;q.append(p)
            for k in range(1,len(q)-1): I.append((len(P),len(P)+k,len(P)+k+1));mm.append(m);rr.append(r)
            P+=q
        if P: s.tri(np.array(P),np.array(I),np.array(mm,s.M.dtype),np.array(rr,s.R.dtype))
def seam(A,B,ax,c,rngs,band=BAND):
    """A,B: 線の両側の Tile の列。ax=1: y=c の線(線に沿う座標は u)、ax=0: u=c の線(線に沿う座標は y)。rngs: 向かい合う区間"""
    par=(lambda t:t.V[:,0]-SX(t.V[:,1])) if ax else (lambda t:t.V[:,1]);dis=(lambda t:t.V[:,1]-c) if ax else (lambda t:t.UV[:,0]-c);E=[];st=0.
    for S_ in(A,B):
        P=[]
        for t in S_: k=np.abs(dis(t))<2e-4;P.append(np.concatenate([par(t)[k][:,None],t.V[k][:,2:],t.N[k]],1))
        P=np.concatenate(P);P=P[np.argsort(P[:,0],kind='stable')];E.append(P[np.concatenate([[True],np.diff(P[:,0])>1e-5])])
    for lo,hi in rngs:
        ea,eb=[e[(e[:,0]>lo-1e-3)&(e[:,0]<hi+1e-3)] for e in E];K=np.sort(np.concatenate([ea[:,0],eb[:,0],[lo,hi]]));K=K[(K>=lo)&(K<=hi)];K=K[np.concatenate([[True],np.diff(K)>4e-4])];I=lambda e:np.stack([np.interp(K,e[:,0],e[:,j]) for j in range(1,5)],1);za,zb=I(ea),I(eb);st=max(st,float(np.abs(za-zb)[:,0].max()));zm=(za+zb)/2
        for S_,z in((A,za),(B,zb)):
            dz=(zm-z)[:,0]
            def off(p,d): return np.interp(p,K,dz)*_s(1-np.maximum(lo-p,p-hi)/.15)*_s(1-np.abs(d)/band)
            for t in S_:
                p,d=par(t),dis(t);k=(np.abs(d)<band)&(p>lo-.15)&(p<hi+.15)
                if not k.any(): continue
                o=off(p[k],d[k]);h=1e-3;gp=(off(p[k]+h,d[k])-off(p[k]-h,d[k]))/(2*h);gd=(off(p[k],np.abs(d[k])+h)-off(p[k],np.maximum(np.abs(d[k])-h,0)))/(h+np.minimum(np.abs(d[k]),h))*np.sign(d[k]);g=np.stack([gp,gd] if ax else [gd,gp],1);t.V[k,2]+=o;t.N[k]=t.N[k]/t.N[k][:,2:];t.N[k,:2]-=g;t.N[k]/=np.linalg.norm(t.N[k],axis=1,keepdims=True)
                on=(np.abs(dis(t))<2e-4)&(p>lo-1e-3)&(p<hi+1e-3);w=np.flatnonzero(on);j=np.clip(np.searchsorted(K,p[w]),1,len(K)-1);j=j-(p[w]-K[j-1]<K[j]-p[w])
                near=np.abs(K[j]-p[w])<1e-3;w,j=w[near],j[near];idx=np.full(len(t.V),-1);idx[w]=j   # 縁の頂点を共通の列へ乗せる
                def put(i,j_):
                    if ax: t.V[i,0]=SX(c)+K[j_];t.V[i,1]=c;t.UV[i,0]=K[j_]
                    else: t.V[i,0]=SX(K[j_])+c;t.V[i,1]=K[j_]
                    t.V[i,2]=zm[j_,0];t.N[i]=zm[j_,1:]
                put(w,j)
                q=idx[t.F];e=(q>=0).sum(1)==2;T_=np.flatnonzero(e);ap=(q[T_]<0).argmax(1);a=(ap+1)%3;b=(ap+2)%3;ia,ib=q[T_,a],q[T_,b];gap=np.abs(ia-ib)>1;drop=[];P=[];G=[];mm=[];rr=[];AT=np.concatenate([t.V,t.N,t.UV],1)
                for x,ka,kb,kc in zip(T_[gap],a[gap],b[gap],ap[gap]):   # 相手の頂点の所で三角を割る
                    va,vb,vc=t.F[x,ka],t.F[x,kb],t.F[x,kc];ja,jb=idx[va],idx[vb];s_=1 if jb>ja else -1;L=[AT[va]]
                    for jj in range(ja+s_,jb,s_):
                        f=(K[jj]-K[ja])/(K[jb]-K[ja]);r=AT[va]*(1-f)+AT[vb]*f;r[2]=zm[jj,0];r[3:6]=zm[jj,1:]
                        if ax: r[0]=SX(c)+K[jj];r[1]=c;r[6]=K[jj]
                        else: r[0]=SX(K[jj])+c;r[1]=K[jj]
                        L.append(r)
                    L.append(AT[vb]);n=len(P);P+=[AT[vc]]+L;G+=[(n,n+1+i,n+2+i) for i in range(len(L)-1)];mm+=[t.M[x]]*(len(L)-1);rr+=[t.R[x]]*(len(L)-1);drop.append(x)
                if drop: k_=np.ones(len(t.F),bool);k_[drop]=False;t.F,t.M,t.R=t.F[k_],t.M[k_],t.R[k_];t.tri(np.array(P),np.array(G),np.array(mm,t.M.dtype),np.array(rr,t.R.dtype))
    return st
def roads(ms):
    """ms: {名前: mesh}(road_ を除いた名前)。その場で書きかえ、継ぎ目ごとの直す前の最大の段差を返す"""
    t={n:Tile(m) for n,m in ms.items()};o={};U=2.56
    for i,(y0,y1) in((1,(60.,100.)),(2,(100.,140.)),(3,(140.,204.4))):
        w,c,e=[t[f'b{i}{q}'] for q in 'wce'];w.clip(-U,1);c.clip(-U,-1);c.clip(U,1);e.clip(U,-1);o[f'b{i} u=-2.56']=seam([w],[c],0,-U,[(y0,y1)]);o[f'b{i} u=2.56']=seam([c],[e],0,U,[(y0,y1)])
    B=lambda i:[t[f'b{i}{q}'] for q in 'wce'];W0=-5.1
    for y,A,C,r in((-8.6,[t['s6']],[t['a0']],[(W0,6.35)]),(-3.6,[t['a0']],[t['a1'],t['a2']],[(W0,-1.87),(2.57,6.35)]),(8.,[t['a1'],t['a2']],[t['a3'],t['a4']],[(W0,-1.87),(2.57,6.35)]),(17.,[t['a3'],t['a4']],[t['a5']],[(W0,-1.87),(2.57,6.35)]),(24.6,[t['a5']],[t['a6']],[(W0,6.35)]),(34.,[t['a6']],[t['a7']],[(W0,6.35)]),(44.,[t['a7']],[t['b0']],[(W0,6.35)]),(60.,[t['b0']],B(1),[(-6.35,6.35)]),(100.,B(1),B(2),[(-6.35,6.35)]),(140.,B(2),B(3),[(-6.35,6.35)])): o[f'y={y:g}']=seam(A,C,1,y,r)
    for n in t: t[n].out()
    return {k:round(v*1000,1) for k,v in o.items()}
