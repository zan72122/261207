"""p08 住人10人の造形。頭・手・服は滑らかな距離場 → marching cubes → 間引き。飾りは格子とチューブ。
usage: python gen_residents.py [out.bin] [name,name,...]     (UV は服・髪とも 1.0 = 1 m)"""
import sys,os,math,time,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
from scipy.interpolate import PchipInterpolator
import fast_simplification as fs
import meshpack
BN='hips spine chest neck head armL foreL handL armR foreR handR legL shinL footL legR shinR footR'.split()
PAR=[None,'hips','spine','chest','neck','chest','armL','foreL','chest','armR','foreR','hips','legL','shinL','hips','legR','shinR']
BI={b:i for i,b in enumerate(BN)}
SKIN,HAIR,CLOTH,METAL,EYE,LEATHER,VELVET,WOOL,SILK,LIP=range(10)
A=lambda *a:np.array(a,float)
def lin(h): h=h.lstrip('#'); c=np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def nrm(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ln(v): return np.sqrt((v*v).sum(-1))
# ---------- distance fields
def ell(p,c,r,R=None):
    q=p-np.asarray(c,p.dtype); q=q if R is None else q@np.asarray(R,p.dtype); r=np.asarray(r,p.dtype); k0=ln(q/r); k1=ln(q/(r*r)); return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(p,a,b,ra,rb=None):
    a=np.asarray(a,p.dtype); ba=np.asarray(b,p.dtype)-a; rb=ra if rb is None else rb; t=np.clip(((p-a)@ba)/max(float(ba@ba),1e-12),0,1); return ln(p-a-t[...,None]*ba)-(ra+(rb-ra)*t)
def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def rbox(p,c,h,r,R=None):
    q=p-np.asarray(c,p.dtype); q=q if R is None else q@np.asarray(R,p.dtype); q=np.abs(q)-(np.asarray(h,p.dtype)-r); return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
class Fld:
    def __init__(s,fn,lo,hi,h):
        s.lo=np.asarray(lo,np.float32); s.h=h; s.n=np.ceil((np.asarray(hi)-s.lo)/h).astype(int)+1
        ax=[s.lo[i]+np.arange(s.n[i],dtype=np.float32)*h for i in range(3)]; s.v=np.empty(s.n,np.float32); s.G=None
        for i in range(0,s.n[0],24):
            P=np.stack(np.meshgrid(ax[0][i:i+24],ax[1],ax[2],indexing='ij'),-1); s.v[i:i+24]=fn(P.reshape(-1,3)).reshape(P.shape[:3])
    def smp(s,v,p): return map_coordinates(v,((p-s.lo)/s.h).T,order=1,mode='nearest')
    def d(s,p): return s.smp(s.v,p)
    def g(s,p):
        if s.G is None: s.G=np.gradient(s.v,s.h)
        return nrm(np.stack([s.smp(a,p) for a in s.G],1))
    def mesh(s,target,warp=None):
        v=s.v.copy(); m=s.h*2
        for a in range(3):
            q=[slice(None)]*3; q[a]=0; v[tuple(q)]=np.maximum(v[tuple(q)],m); q[a]=-1; v[tuple(q)]=np.maximum(v[tuple(q)],m)
        V,F,_,_=marching_cubes(v,0.); V=V*s.h+s.lo; F=F[:,::-1].copy()
        W=V if warp is None else warp[0](V)
        if len(F)>target: W,F=fs.simplify(np.ascontiguousarray(W,np.float32),F.astype(np.int32),target_count=int(target),agg=4)
        V=W.astype(float) if warp is None else warp[1](W.astype(float))
        for _ in range(2): d=np.clip(s.d(V),-s.h,s.h); V=V-s.g(V)*d[:,None]*.8
        F=F[ln(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]))>1e-10]
        n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); G=s.g(V)
        if (n*G[F[:,0]]).sum()<0: F=F[:,::-1]
        return V,G,F
    def ray(s,o,d,L,m=110,miss=None):
        """first surface hit from outside; o,d (n,3)"""
        o=np.asarray(o,float).reshape(-1,3); d=np.broadcast_to(nrm(np.asarray(d,float)),o.shape); t=np.linspace(0,L,m); P=o[:,None]+t[None,:,None]*d[:,None]; v=s.d(P.reshape(-1,3)).reshape(len(o),m)
        hit=v<0; i=np.where(hit.any(1),hit.argmax(1),m-1); i=np.maximum(i,1); r=np.arange(len(o)); a,b=v[r,i-1],v[r,i]; f=np.where(hit.any(1)&(a>0),a/np.maximum(a-b,1e-9),0); tt=t[i-1]+f*(t[1]-t[0]); s.miss=~hit.any(1)
        return o+tt[:,None]*d
def stamp(f,a,b,ra,rb,k):
    """union one capsule into an existing field, touching only its box"""
    a,b=np.asarray(a,float),np.asarray(b,float); m=max(ra,rb)+k+f.h*3; lo=np.floor((np.minimum(a,b)-m-f.lo)/f.h).astype(int).clip(0); hi=np.minimum(np.ceil((np.maximum(a,b)+m-f.lo)/f.h).astype(int)+1,f.n)
    if (hi<=lo).any(): return
    ax=[f.lo[i]+np.arange(lo[i],hi[i],dtype=np.float32)*f.h for i in range(3)]; P=np.stack(np.meshgrid(*ax,indexing='ij'),-1); q=tuple(slice(lo[i],hi[i]) for i in range(3)); f.v[q]=smin(f.v[q],cap(P,a,b,ra,rb).astype(np.float32),k)
def lockfield(paths,lo,hi,h,k=.008,base=None):
    """paths = [(pts, r_fn or (r0,r1))]"""
    f=Fld(base if base is not None else (lambda p:np.full(len(p),.05,np.float32)),lo,hi,h)
    for pts,rr in paths:
        pts=np.asarray(pts,float); n=len(pts); r=[rr(i/(n-1)) for i in range(n)] if callable(rr) else np.linspace(rr[0],rr[1],n)
        for i in range(n-1): stamp(f,pts[i],pts[i+1],r[i],r[i+1],k)
    return f
def magnify(c,a,s):
    """more triangles near c: radial zoom before decimation and its inverse"""
    c=np.asarray(c,float); r=np.linspace(0,3,4000); q=r*(1+a*np.exp(-(r/s)**2))
    def f(P): d=P-c; l=ln(d); return c+d*(np.interp(l,r,q)/np.maximum(l,1e-9))[:,None]
    def g(P): d=P-c; l=ln(d); return c+d*(np.interp(l,q,r)/np.maximum(l,1e-9))[:,None]
    return f,g
# ---------- small structured pieces. each returns P,N,UV,F
def grid(G,cu=False,cv=False,flip=False):
    G=np.asarray(G,float); nv,nu=G.shape[:2]; K=G
    if cu: K=np.concatenate([K,K[:,:1]],1)
    if cv: K=np.concatenate([K,K[:1]],0)
    m,n=K.shape[:2]
    def dif(X,ax,c):
        if c: Y=np.take(X,range(X.shape[ax]-1),ax); d=np.roll(Y,-1,ax)-np.roll(Y,1,ax); return np.concatenate([d,np.take(d,[0],ax)],ax)
        return np.gradient(X,axis=ax)
    du=dif(K,1,cu); dv=dif(K,0,cv); N=np.cross(du,dv); bad=ln(N)<1e-12; N=nrm(N)
    if bad.any():
        av=nrm(N.sum(1,keepdims=True)+1e-12); N=np.where(bad[...,None],np.broadcast_to(av,N.shape),N)
    if flip: N=-N
    uu=np.concatenate([np.zeros((m,1)),np.cumsum(ln(np.diff(K,axis=1)),1)],1); uu=np.broadcast_to(uu[np.argmax(uu[:,-1])],uu.shape) ; vv=np.concatenate([np.zeros((1,n)),np.cumsum(ln(np.diff(K,axis=0)),0)],0).mean(1,keepdims=True)*np.ones((1,n))
    i=(np.arange(m-1)[:,None]*n+np.arange(n-1)).ravel(); F=np.concatenate([np.stack([i,i+1,i+n+1],1),np.stack([i,i+n+1,i+n],1)]); F=F[:,::-1] if flip else F
    P=K.reshape(-1,3); a=ln(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])); return P,N.reshape(-1,3),np.stack([uu,vv],-1).reshape(-1,2),F[a>1e-11]
def tube(path,r,seg=6,closed=False,flat=1.,up=None,tw=0.):
    p=np.asarray(path,float); n=len(p); t=nrm(np.roll(p,-1,0)-np.roll(p,1,0)) if closed else nrm(np.gradient(p,axis=0)); r=np.array([r(i/(n-1)) for i in range(n)]) if callable(r) else np.broadcast_to(np.asarray(r,float),(n,))
    th=np.arange(seg)*2*np.pi/seg; G=[]; u=None
    for i in range(n):
        ref=(up[i] if up is not None and np.ndim(up)==2 else up) if up is not None else (u if u is not None else (A(0,1,0) if abs(t[i][1])<.9 else A(1,0,0))); u=np.asarray(ref,float)-t[i]*(np.asarray(ref,float)@t[i]); u=nrm(u); v=np.cross(t[i],u); q=th+tw*i
        G.append(p[i]+r[i]*(flat*np.cos(q)[:,None]*u+np.sin(q)[:,None]*v))
    P,N,UV,F=grid(np.array(G),cu=True,cv=closed)
    c=np.repeat(p,seg+1,0); c=np.concatenate([c,c[:seg+1]]) if closed else c
    if ((P-c)*N).sum()<0: N=-N
    fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); 
    if (fn*N[F[:,0]]).sum()<0: F=F[:,::-1]
    return P,N,UV,F
def lathe(prof,seg=12,R=np.eye(3),c=(0,0,0),sharp=True):
    pr=np.asarray(prof,float); d=np.diff(pr,axis=0); nn=nrm(np.stack([d[:,1],-d[:,0]],1)); rows=[]
    for i in range(len(pr)):
        a=nn[i-1] if i else None; b=nn[i] if i<len(nn) else None
        if a is None or b is None: rows.append((pr[i],b if a is None else a,0))
        elif a@b>.6: rows.append((pr[i],nrm(a+b),0))
        else: rows+= [(pr[i],a,1),(pr[i],b,0)]
    th=np.linspace(0,2*np.pi,seg+1); P=[];N=[];UV=[];F=[]; w=seg+1
    for (r,y),(nr,ny),_ in rows: P.append(np.stack([r*np.sin(th),0*th+y,r*np.cos(th)],1)); N.append(np.stack([nr*np.sin(th),0*th+ny,nr*np.cos(th)],1)); UV.append(np.stack([th*max(r,.004),0*th+y],1))
    for i in range(len(rows)-1):
        if rows[i][2]: continue
        for j in range(seg):
            a=i*w+j
            if rows[i][0][0]>1e-6: F.append((a,a+1,a+w))
            if rows[i+1][0][0]>1e-6: F.append((a+1,a+w+1,a+w))
    return np.concatenate(P)@R.T+np.asarray(c,float),np.concatenate(N)@R.T,np.concatenate(UV),np.array(F)
def frame(n,up=(0,1,0)):
    """columns x,y,z with y = n (so a lathe stands on n)"""
    y=nrm(np.asarray(n,float)); z=np.asarray(up,float)-y*(np.asarray(up,float)@y); z=nrm(z) if np.linalg.norm(z)>1e-3 else nrm(np.cross(y,(1,0,0))); return np.stack([np.cross(y,z),y,z],1)
def sheet(G,th,N=None):
    """thick closed cloth panel from a (rows,cols,3) grid; +normal side is the outside"""
    G=np.asarray(G,float); du=np.gradient(G,axis=1); dv=np.gradient(G,axis=0); n=nrm(np.cross(dv,du)) if N is None else N
    f=G+n*th/2; b=G-n*th/2; a=grid(f); 
    if (a[1]*n.reshape(-1,3)).sum()<0: a=grid(f,flip=True)
    c=grid(b,flip=False)
    if (c[1]*n.reshape(-1,3)).sum()>0: c=grid(b,flip=True)
    loop=lambda X:np.concatenate([X[0,:-1],X[:-1,-1],X[-1,:0:-1],X[:0:-1,0]]); lf,lb,lnm=loop(f),loop(b),loop(n); mid=loop(G); out=mid-G.reshape(-1,3).mean(0); out=nrm(out-lnm*(out*lnm).sum(1,keepdims=True))
    e=grid(np.stack([lf,mid+out*th*.5,lb]),cu=True); s=(e[1]*np.concatenate([np.concatenate([out,out[:1]])]*3)).sum()
    if s<0: e=grid(np.stack([lf,mid+out*th*.5,lb]),cu=True,flip=True)
    return merge(a,c,e)
def merge(*m):
    P=[];N=[];U=[];F=[];k=0
    for p,n,u,f in m: P.append(p);N.append(n);U.append(u);F.append(f+k);k+=len(p)
    return np.concatenate(P),np.concatenate(N),np.concatenate(U),np.concatenate(F)
def cutmesh(P,F,fn,levels):
    """insert the iso-lines fn=level so colours can change exactly there"""
    for L in levels:
        v=fn(P)-L; v=np.where(np.abs(v)<1e-5,1e-5,v); s=v>0; m=s[F].sum(1); keep=F[(m==0)|(m==3)]; E={}; new=[]; P=list(P); 
        def mid(a,b):
            k=(min(a,b),max(a,b))
            if k not in E: t=v[a]/(v[a]-v[b]); P.append(P[a]*(1-t)+P[b]*t); E[k]=len(P)-1
            return E[k]
        for tri in F[(m==1)|(m==2)]:
            q=s[tri]; i=int(np.argmax(q==(q.sum()==1))); a,b,c=tri[i],tri[(i+1)%3],tri[(i+2)%3]; x,y=mid(a,b),mid(a,c); new+=[(a,x,y),(x,b,c),(x,c,y)]
        P=np.array(P); F=np.concatenate([keep,np.array(new,int).reshape(-1,3)])
    return P,F
# ---------- the character
class Ch:
    def __init__(s,name,H,k,sw,**o):
        s.name=name;s.H=H;s.hh=H/k;s.sw=sw;s.o=o;s.parts=[]; hh=s.hh; s.chin=H-hh; s.hz=o.get('hz',.0); s.hO=A(0,s.chin,s.hz)
        shY=s.chin-o.get('neck',.045)*H; hipY=o.get('hipY',.47)*H; s.shY=shY; s.hipY=hipY; T=shY-hipY; q=math.radians(35); s.dU=A(math.sin(q),-math.cos(q),0); s.dF=nrm(A(.50,-.84,.17)); s.Lu=.160*H*o.get('arm',1);s.Lf=.145*H*o.get('arm',1); s.lx=o.get('lx',.052*H)
        sh=A(sw,shY,0); el=sh+s.dU*s.Lu; wr=el+s.dF*s.Lf; B={'hips':A(0,hipY,0),'spine':A(0,hipY+.24*T,0),'chest':A(0,hipY+.56*T,0),'neck':A(0,shY+.012*H,-.012*H),'head':s.hO+A(0,.10,-.07)*hh,'armL':sh,'foreL':el,'handL':wr,'legL':A(s.lx,hipY-.02*H,0),'shinL':A(s.lx*1.08,.262*H,.006*H),'footL':A(s.lx*1.12,.055*H,-.008*H)}
        for b in 'arm fore hand leg shin foot'.split(): B[b+'R']=B[b+'L']*A(-1,1,1)
        s.B=B
    # skin weights --------------------------------------------------
    def wt(s,P,kind):
        B=s.B; n=len(P); W=np.zeros((n,17)); y=P[:,1]; H=s.H
        if kind in BI: W[:,BI[kind]]=1; return W
        if kind=='cape': return s.wt(P,'body')*.55+s.wt(P,'chestneck')*.45
        def chain(names,ts):
            r=np.ones(n)
            for nm,t in zip(names[::-1],ts[::-1]): W[:,BI[nm]]+=r*t; r=r*(1-t)
            return r
        a1=ss(y,B['spine'][1]-.05*H,B['spine'][1]+.05*H); a2=ss(y,B['chest'][1]-.05*H,B['chest'][1]+.05*H); a3=ss(y,B['neck'][1]-.012*H,B['neck'][1]+.03*H); a4=ss(y,B['head'][1]-.035*H,B['head'][1]+.02*H)
        if kind=='chestneck': a3*=.5; a4*=0
        W[:,0]=1; 
        def over(nm,t): W[:]*=(1-t)[:,None]; W[:,BI[nm]]+=t
        over('spine',a1);over('chest',a2)
        if kind in('necksk','chestneck'): over('neck',a3);over('head',a4)
        if kind in('body','coat','arm','skirt'):
            for sd,sg in(('L',1),('R',-1)):
                q=P*A(sg,1,1); sh,el,wr=B['armL'],B['foreL'],B['handL']; t=(q-sh)@s.dU; dd=np.minimum(cap(q,sh,el,0),cap(q,el,wr+s.dF*.1,0)); m=(1-ss(dd,.045*H,.085*H)) if kind!='arm' else (q[:,0]>0)*1.; over('arm'+sd,ss(t,-.028*H,.06*H)*m)
                over('fore'+sd,ss((q-el)@s.dF,-.03*H,.03*H)*m*(q[:,0]>s.sw*.8)); over('hand'+sd,ss((q-wr)@s.dF,-.008*H,.012*H)*m*(q[:,0]>s.sw*.8)*(0 if kind!='arm' else 1))
        if kind in('leg','coat','skirt'):
            am={'leg':1.,'coat':.72,'skirt':.72}[kind]; wd=.012*H if kind=='leg' else .075*H; hy=B['legL'][1]; tl=ss(hy-y,-.03*H,.10*H)*am; sL=ss(P[:,0],-wd,wd)
            tk=ss(B['shinL'][1]-y,-.035*H,.035*H)*(1 if kind=='leg' else .55); tf=ss(B['footL'][1]-y,-.02*H,.012*H)*(1 if kind=='leg' else 0)
            base=W.copy(); armw=W[:,5:11].sum(1); lo=1-np.clip(armw*1.0,0,1); W*=(1-tl*lo)[:,None]
            for sd,q in(('L',sL),('R',1-sL)):
                a=tl*lo*q; W[:,BI['leg'+sd]]+=a*(1-tk); W[:,BI['shin'+sd]]+=a*tk*(1-tf); W[:,BI['foot'+sd]]+=a*tk*tf
        return W
    def add(s,m,col,mat,wt,sway=0,ph=0,blink=None,smile=None):
        P,N,UV,F=m; n=len(P); col=np.broadcast_to(np.asarray(col,float),(n,3)); W=s.wt(P,wt) if isinstance(wt,str) else wt
        s.parts.append(dict(P=P.astype(float),N=nrm(N),UV=UV,C=np.column_stack([col,np.full(n,float(mat))]),X=np.column_stack([np.broadcast_to(sway,(n,)),np.broadcast_to(ph,(n,)),np.zeros((n,2))]),W=W,B=np.zeros((n,3)) if blink is None else blink,S=np.zeros((n,3)) if smile is None else smile,F=np.asarray(F,int)))
    def addh(s,m,col,mat,blink=None,smile=True,extra=None,wt='head',**k):
        """piece given in head units (chin y=0, crown y=1)"""
        P,N,UV,F=m; S=s.smf(P)*s.hh if smile is True else (None if smile is None or smile is False else smile*s.hh)
        s.add((P*s.hh+s.hO,N,UV*s.hh,F),col,mat,wt,blink=None if blink is None else blink*s.hh,smile=S,**k)
    def fuv(s,P,F,c=(0,0),rad=None):
        """cylindrical uv in metres with the seam (back) split; returns new index map"""
        a=np.arctan2(P[:,0]-c[0],P[:,2]-c[1]); r=np.median(np.hypot(P[:,0]-c[0],P[:,2]-c[1])) if rad is None else rad; u=a[F]; cr=(u.max(1)-u.min(1))>np.pi; idx=np.arange(len(P)); extra={}; F=F.copy()
        for i in np.where(cr)[0]:
            for j in range(3):
                v=F[i,j]
                if a[v]<0:
                    if v not in extra: extra[v]=len(P)+len(extra)
                    F[i,j]=extra[v]
        ex=np.array(list(extra.keys()),int); idx=np.concatenate([idx,ex]); A2=np.concatenate([a,a[ex]+2*np.pi]); return idx,np.stack([A2*r,P[idx,1]],1),F
    def addf(s,f,target,col,mat,wt,head=False,warp=None,colfn=None,cuts=None,c=(0,0),**k):
        """field -> mesh -> part. colfn(P)->rgb ; cuts=(fn,levels,colours by band)"""
        V,G,F=f.mesh(target,warp)
        if cuts is not None:
            fn,lv,cols=cuts; V,F=cutmesh(V,F,fn,lv); band=np.searchsorted(np.asarray(lv),fn(V[F].mean(1))); key=F*64+band[:,None]; uq,inv=np.unique(key,return_inverse=True); V=V[uq//64]; bn=uq%64; F=inv.reshape(F.shape); G=f.g(V); C=np.asarray(cols)[bn]
        else: C=np.broadcast_to(col,(len(V),3)) if colfn is None else colfn(V)
        idx,uv,F=s.fuv(V,F,c); m=(V[idx],G[idx],uv,F); (s.addh if head else s.add)(m,C[idx],mat,wt=wt,**k) if not head else s.addh(m,C[idx],mat,wt=wt,**k)
    # ---- head ------------------------------------------------------
    def smf(s,p):
        f=s.f; x=np.abs(p[:,0]); sg=np.sign(p[:,0]); fr=ss(p[:,2],.02,.16); g=np.exp(-((x-f['mw'])**2+(p[:,1]-f['my']-.01)**2)/.070**2)*fr; g2=np.exp(-((x-.20)**2+(p[:,1]-.355)**2)/.085**2)*fr; return np.stack([sg*(.026*g+.006*g2),.050*g+.030*g2,-.014*g+.014*g2],1)
    def head(s,skin,target=2500,**f):
        F0=dict(w=1.,jw=1.,jh=1.,ch=(.10,.085),cz=0.,cheek=.105,cy=0.,nl=.0,nr=.055,nb=.028,nz=0.,ny=0.,brow=.032,browy=0.,R=.100,ex=.150,ey=.50,ez=.232,Eu=26,El=30,am=66,tilt=4,mw=.115,my=.235,ear=1.,old=0.,neckr=.155,lipr=1.,iris='#5a3a22',lash=.02,lashc='#1a1210',muz=.0,smile0=.018,lipc=None,blush=.5,dbl=0.,shade=.16,sock=0.,lipm=.68)
        F0.update(f); f=F0; s.f=f; E=A(f['ex'],f['ey'],f['ez']); R=f['R']; ny=f['ny']; tip=A(0,.405+ny,.415+f['nz']); s.E=E
        def sd(p):
            q=p.copy(); q[:,0]=np.abs(q[:,0]); w=f['w']
            d=ell(q,(0,.615,-.05),(.365*w,.385,.405)); d=smin(d,ell(q,(0,.335,.065),(.275*w*f['jw'],.325*f['jh'],.285)),.14)
            d=smin(d,ell(q,(.185*w,.335+f['cy'],.20),(f['cheek'],f['cheek']*.95,f['cheek']*.95)),.10)
            d=smin(d,ell(q,(0,.095,.225+f['cz']),(f['ch'][0],f['ch'][1],.085)),.08); d=smin(d,ell(q,(0,.245,.262+f['muz']),(.125,.095,.085)),.07)
            if f['dbl']: d=smin(d,ell(q,(0,.03,.10),(.20*w,.09,.17)),.08)
            d=smin(d,cap(q,(.05,.632+f['browy'],.338),(.225,.625+f['browy'],.268),f['brow'],f['brow']*.7),.06)
            so=f['sock']; d=smax(d,-ell(q,E+A(.005,-.004+.014*so,.075),(R*(1.10-.10*so),R*(.92-.16*so),R*1.15)),.055)
            d=smin(d,cap(q,(0,.575+ny*.5,.335),tip-A(0,-.01,.022),f['nb'],f['nr']*.72),.045); d=smin(d,ell(q,tip,(f['nr'],f['nr']*.92,f['nr'])),.03); d=smin(d,ell(q,tip+A(f['nr']*.86,-.012,-.040),(f['nr']*.52,f['nr']*.55,f['nr']*.70)),.022)
            d=smax(d,-ell(q,tip+A(f['nr']*.45,-f['nr']*.92,-.028),(.014,.018,.018)),.016)
            # mouth line
            yy=f['my']+f['smile0']*(q[:,0]/f['mw'])**2*1.6; d=smax(d,-(np.hypot(q[:,1]-yy,np.maximum(q[:,0]-f['mw'],0)*1.)-.010+np.where(q[:,2]>.15,0,1)),.018)
            d=smax(d,-(ell(q,(f['mw']+.016,f['my']+f['smile0']*1.6+.002,.30),(.009,.013,.055))),.04)
            if f['old']:
                o=f['old']; d=smax(d,-(cap(q,tip+A(f['nr']+.030,.0,-.075),(f['mw']+.045,f['my']+.012,.30),.007*o)),.03)
                for yq in(.725,.765): d=smax(d,-(np.hypot(q[:,1]-yq+.10*q[:,0]**2,np.maximum(q[:,0]-.15,0))-.0035*o+np.where(q[:,2]>.1,0,1)),.018)
                d=smax(d,-cap(q,E+A(-.05,-R*1.18,.10),E+A(.075,-R*1.02,.05),.005*o),.02)
            # ears
            e=A(.362*w,.465,-.045); er=f['ear']; RE=np.array([[.35,0,.94],[0,1,0],[-.94,0,.35]]).T
            q2=(q-e.astype(q.dtype))@np.array([[.90,0,-.44],[0,1,0],[.44,0,.90]],q.dtype)
            c0=ell(q2,(.020,0,-.02),(.030,.098*er,.068*er)); c0=smax(c0,-ell(q2,(.050,.008,-.012),(.030,.066*er,.042*er)),.015); c0=smin(c0,ell(q2,(.026,-.005,-.012),(.012,.034,.016)),.012); d=smin(d,c0,.022)
            nk=cap(q,(0,-.30,-.10),(0,.18,-.075),f['neckr']*1.06,f['neckr']); return smin(d,nk,.06)
        h=.0115 if not f['old'] else .0100; f1=Fld(sd,(-.50,-.26,-.50),(.50,1.04,.52),h*.9); s.F=f1
        sk=lin(skin); red=sk*A(1.10,.62,.55)
        def cf(P):
            x=np.abs(P[:,0]); b=np.exp(-((x-.21)**2+(P[:,1]-.345)**2+(P[:,2]-.26)**2)/.105**2)*f['blush']; n=np.exp(-ln(P-tip)**2/.075**2)*.45*f['blush']*1.5; e=ss(x,.35*f['w'],.42*f['w'])*.35; eye=np.exp(-(ln(P-A(E[0],E[1],P[:,2].mean()*0+E[2]+.09)*A(1,1,1) if False else np.stack([x-E[0],P[:,1]-E[1],P[:,2]*0],1))/(R*1.25))**2)*f['shade']*(P[:,2]>.05); t=np.clip(b+n+e,0,.85)[:,None]; c=sk*(1-t)+red*t; return c*(1-eye[:,None]*A(.55,.9,.9))
        s.addf(f1,target,None,SKIN,'necksk',head=True,warp=magnify((0,.40,.34),1.1,.30),colfn=cf)
        for sg in(1,-1): s.eye(sg,sk,f)
        s.lips(sk,f)
    def eye(s,sg,sk,f):
        R=f['R']; E=s.E*A(sg,1,1); yw=math.radians(13)*sg; Rm=np.array([[math.cos(yw),0,math.sin(yw)],[0,1,0],[-math.sin(yw),0,math.cos(yw)]])
        # eyeball: denser toward the gaze
        r=np.array([0,.42,.72,.90,.985]); th=np.arange(16)*2*np.pi/16; G=np.stack([np.stack([q*np.cos(th),q*np.sin(th),0*th+np.sqrt(max(1-q*q,0))],1) for q in r]); P,N,UV,F=grid(G,cu=True); N=P.copy(); fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); F=F if (fn*N[F[:,0]]).sum()>0 else F[:,::-1]; P=P@Rm.T
        s.addh((P*R+E,P,P[:,:2]/s.hh,F),lin(f['iris']),EYE,smile=None)
        na=13; a=np.linspace(-84,84,na)*sg; am=f['am']; t=np.clip(a*sg/am,-1,1); fo=np.clip(1-np.abs(t)**2.2,0,1)**.62; ti=f['tilt']*t; eu=ti+f['Eu']*fo*(1+.12*t*(1 if f['Eu']>20 else 0)); el=ti-f['El']*fo; ec=el+ (eu-el)*.10
        def sph(a,e,rr): a,e=np.radians(a),np.radians(e); d=np.stack([np.sin(a),np.cos(a)*np.sin(e),np.cos(a)*np.cos(e)],-1); return (d@Rm.T)*(rr*R)[...,None] if np.ndim(rr) else (d@Rm.T)*rr*R
        def lid(m0,m1,top,ms,fr,rr):
            X=[];Y=[];Z=[]
            for q,k in zip(fr,rr): X.append(sph(a,m0+(top-m0)*q,k)); Y.append(sph(a,m1+(top-m1)*q,k)); Z.append(sph(a,ms+(top-ms)*q,k))
            X,Y,Z=map(np.array,(X,Y,Z)); m=grid(X); 
            if (m[1]*nrm(X.reshape(-1,3)))[na:].sum()<0: m=grid(X,flip=True)
            return (m[0]+E,m[1],m[2],m[3]),(Y-X).reshape(-1,3),(Z-X).reshape(-1,3)
        old=f['old']; cl=sk*(A(.92,.80,.78)*(1-f['sock']*.6)+f['sock']*.6*A(.96,.86,.84))
        m,b,sm=lid(eu,ec,96,eu-1.5*fo,[0,0,.10,.34,.72,1],[1.0,1.055,1.085,1.10,1.10,1.02]); s.addh(m,cl,SKIN,blink=b,smile=sm)
        m,b,sm=lid(el,el+3*fo,-92,el+7*fo,[0,0,.14,.45,1],[1.0,1.045,1.075,1.07,.98]); s.addh(m,sk*(A(.97,.88,.86)*(1-f['sock'])+A(.99,.95,.94)*f['sock']),SKIN,blink=b,smile=sm)
        # lash line: a small wedge that rides on the upper margin
        k=np.abs(t)<.999; k=np.where(k)[0]; k=np.arange(max(k[0]-1,0),min(k[-1]+2,na)); ta=np.clip(1-np.abs(t[k])**5,0,1); L=f['lash']*(.45+.55*ss(t[k],-1,.6))*ta/R
        def lash(e): e=e[k]; z=np.zeros(len(k)); return np.array([sph(a[k],e+7.5*ta+.5,1.085+z),sph(a[k],e+1-10*L,1.05+.03*ta+L*1.0),sph(a[k],e-2.5*ta,1.035+z),sph(a[k],e+7.5*ta+.5,1.085+z)])
        X=lash(eu);Y=lash(ec);m=grid(X)
        c0=X.mean(0)
        if (m[1]*(X-c0).reshape(-1,3)).sum()<0: m=grid(X,flip=True)
        s.addh((m[0]+E,m[1],m[2],m[3]),lin(f['lashc']),HAIR,blink=(Y-X).reshape(-1,3),smile=(lash(eu-1.5*fo)-X).reshape(-1,3))
    def lips(s,sk,f):
        nu=13; u=np.linspace(-1,1,nu); mw=f['mw']*1.04; w=np.clip(1-np.abs(u)**2.6,0,1)**.7; lr=f['lipr']; yc=f['my']+f['smile0']*u*u*1.6; bow=.010*np.exp(-(u/.16)**2)
        rows=[(yc+(.034*lr)*w-bow*w,-.006),(yc+(.020*lr)*w-bow*.5*w,.009*w*lr),(yc+.006*w,.008*w*lr),(yc,-.012),(yc-.008*w,.009*w*lr),(yc-.024*lr*w,.013*w*lr),(yc-.042*lr*w,-.006)]
        G=[]
        for y,o in rows:
            x=u*mw; q=s.F.ray(np.stack([x,y,0*x+.55],1),(0,0,-1),.5,200); G.append(q)
        G=np.array(G); base=np.minimum(G[0,:,2],G[-1,:,2]); zz=np.array([base*(1-q)+G[-1,:,2]*q for q in np.linspace(0,1,7)]); zz=np.maximum(zz,np.array([G[0,:,2]*(1-q)+G[-1,:,2]*q for q in np.linspace(0,1,7)])-.004)
        for i,(y,o) in enumerate(rows): G[i,:,2]=zz[i]+o
        G[:,0,2]-=.008;G[:,-1,2]-=.008
        m=grid(G); m=m if m[1][:,2].sum()>0 else grid(G,flip=True); lc=(sk*A(1.02,f['lipm'],f['lipm']*.92) if f['lipc'] is None else lin(f['lipc'])); C=np.tile(lc,(7*nu,1)).reshape(7,nu,3); C[3]*=.22; C[2]*=.8; C[4]*=.9; C[0]=C[0]*.5+sk*.5; C[-1]=C[-1]*.5+sk*.5; s.addh(m,C.reshape(-1,3),LIP)
    def hs(s,az,el,off=0.,f=None,c=(0,.56,-.04)):
        """points on the head (az 0 = front, + = her left ; el 90 = crown), degrees, head units"""
        az,el,off=np.broadcast_arrays(np.asarray(az,float),el,off); a,e=np.radians(az).ravel(),np.radians(el).ravel(); d=np.stack([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)],1); c=np.asarray(c,float); fl=f or s.F
        p=fl.ray(c+d*.80,-d,.80,160); return (p+d*off.ravel()[:,None]).reshape(az.shape+(3,))
    def brows(s,col,r=.020,y=.0,th=1.,arch=.02,x0=.055,x1=.245,n=4,wild=0.,ang=0.):
        rg=np.random.default_rng(len(s.name)*7)
        P=[]
        for sg in(1,-1):
            for i in range(n):
                t0=i/n-.05; t1=min(t0+1.55/n,1.05); t=np.linspace(max(t0,0),t1,4); x=x0+(x1-x0)*t; yy=.655+y+arch*1.5*np.sin(np.pi*(.24+.62*np.clip(t,0,1)))-arch*.6-ang*t+wild*(rg.random()-.3)*np.linspace(0,1,4)*.05; q=s.F.ray(np.stack([x*sg,yy,0*x+.6],1),(0,0,-1),.75,240); q[:,2]+=r*.42*th+wild*.012*np.linspace(0,1,4); P.append((q,(lambda rr:(lambda v:rr*(.55+.45*math.sin(min(v*2.2+.6,3.0)))*(1 if v<.95 else .5)))(r*(1.05-.45*max(t0,0)))))
        f=lockfield(P,(-.36,.50,.02),(.36,.86,.52),.0085,k=.010); s.addf(f,210,lin(col),HAIR,'head',head=True)
    def hand(s,skin,scale=1.,wr=.118,target=380):
        L=.108*s.H*scale; wrr=wr; wr=s.B['handL']; a=s.dF; b=nrm(A(0,0,1)-a*a[2]); n=np.cross(b,a); n=n if n[0]<0 else -n; Rm=np.stack([a,b,n],1); s.palm=wr+Rm@A(.42*L,0,.10*L); s.hR=Rm; s.hL=L
        def sd(p):
            d=rbox(p,(.27,0,0),(.27,.205,.082),.075); d=smin(d,cap(p,(-.18,0,0),(.12,0,0),wrr,.120),.09); d=smin(d,ell(p,(.16,.13,.045),(.16,.085,.08)),.05)
            fg=None
            for b0,l,sp in((.158,.40,.05),(.053,.45,.012),(-.053,.42,-.028),(-.154,.32,-.075)):
                r=.050 if b0>-.1 else .044; p0=A(.47,b0*.96,0); p1=p0+A(math.cos(.16),sp*1.1,math.sin(.16))*l*.42; p2=p1+A(math.cos(.42),sp*.9,math.sin(.42))*l*.30; p3=p2+A(math.cos(.75),sp*.5,math.sin(.75))*l*.24; e=np.minimum(np.minimum(cap(p,p0,p1,r*1.04,r),cap(p,p1,p2,r,r*.95)),cap(p,p2,p3,r*.95,r*.84)); fg=e if fg is None else np.minimum(fg,e)
            d=smin(d,fg,.035); t=smin(cap(p,(.13,.15,.03),(.34,.275,.075),.070,.058),cap(p,(.34,.275,.075),(.53,.315,.13),.058,.046),.02); return smin(d,t,.04)
        f=Fld(sd,(-.24,-.30,-.18),(1.06,.44,.44),.0155); V,G,F=f.mesh(target); sk=lin(skin); tipm=ss(V[:,0],.80,.97)*.35; C=sk*(1-tipm[:,None])+sk*A(1.08,.66,.60)*tipm[:,None]; uv=V[:,:2]*L
        for sg in(1,-1):
            P=(V*L)@Rm.T+wr; N=G@Rm.T; P=P*A(sg,1,1);N=N*A(sg,1,1); s.add((P,N,uv,F if sg>0 else F[:,::-1]),C,SKIN,'arm')
    # ---- clothes ----------------------------------------------------
    def torso(s,prof,n=2.25,pl=None):
        """stacked super-ellipses: prof rows (y, cz, rx, rz) in metres. pl(phi,y)->radial factor"""
        pr=np.array(sorted(prof)); y0,y1=pr[0,0],pr[-1,0]; f=[PchipInterpolator(pr[:,0],pr[:,i]) for i in(1,2,3)]; ty=np.linspace(y0,y1,300); T=[q(ty) for q in f]
        def sd(p):
            y=np.clip(p[:,1],y0,y1); cz,rx,rz=(np.interp(y,ty,t).astype(np.float32) for t in T); X,Z=np.abs(p[:,0]),np.abs(p[:,2]-cz); k=((X/rx)**n+(Z/rz)**n)**(1/n)
            if pl is not None: k=k/(1+pl(np.arctan2(p[:,0],p[:,2]-cz),y))
            d=(k-1)*np.minimum(rx,rz)*.93; dy=np.maximum(np.maximum(y0-p[:,1],p[:,1]-y1),0); return np.where(dy>0,np.sqrt(np.maximum(d,0)**2+dy**2),d)
        sd.at=lambda y:(np.interp(y,ty,T[0]),np.interp(y,ty,T[1]),np.interp(y,ty,T[2])); return sd
    def garment(s,prof,hem,ru,re,rw,cuff=.92,th=.010,pl=None,k=.05,neck=(.075,.03),fold=.004,sleeve=True,n=2.25,h=.0085,wav=0.,cuff_fl=0.,open_neck=True,elb=1.):
        """coat / shirt / dress with sleeves. hem = y of the lower edge, cuff = fraction of the forearm"""
        th=max(th,1.75*h); T=s.torso(prof,n,pl); sh,el,wr=s.B['armL'],s.B['foreL'],s.B['handL']; dU,dF=s.dU,s.dF; H=s.H; ce=el+dF*s.Lf*cuff if cuff>0 else sh+dU*s.Lu*(1+cuff); dC=dF if cuff>0 else dU; nk=A(0,s.chin-.02*H,s.B['neck'][2]*.5+neck[1]*0)
        def slv(q):
            a=cap(q,sh-A(.02*H,max(.004*H,(ru-.040*H)*1.15),0),el,ru,re); 
            if cuff>0: a=smin(a,cap(q,el,ce+dF*.05,re,rw),.03)
            t=(q-el)@dU.astype(q.dtype); cr=np.sin((q@nrm(dU+A(.3,0,.8)).astype(q.dtype))*2*np.pi/(.030*H)); a=a-fold*cr*np.exp(-(t/(.045*H))**2)*elb-fold*.6*np.sin(((q-sh)@dU.astype(q.dtype))*2*np.pi/(.045*H)+q[:,2]*25)*np.exp(-(((q-sh)@dU.astype(q.dtype)-.05*H)/(.05*H))**2)
            return a
        def sd(p):
            q=p.copy(); q[:,0]=np.abs(q[:,0]); body=T(p); y=p[:,1]
            hy=hem+wav*np.sin(np.arctan2(p[:,0],p[:,2])*5+1.)
            body=smax(smax(body,-smax(body+th,(y-hem-.075)*.9,.01),.005),hy-y,.006)
            if sleeve:
                a=slv(q); t=(q-ce)@dC.astype(q.dtype); a=smax(smax(a,-smax(a+th*.9,-.05-t,.01),.004),t,.006); body=smin(body,a,k)
            if open_neck: body=smax(body,-cap(p,nk+A(0,.10*H,-.012*H),nk+A(0,-.012*H,.012*H),neck[0]*1.35,neck[0]*.80),.02)
            return body
        wx=max(ce[0]+.09,max(r[2] for r in prof)*1.2+.02); hi=s.chin+.03; lo=min(hem,ce[1]-.10)-.03; wz=max(max(r[3]+abs(r[1]) for r in prof)*1.25,.12)+.02
        f=Fld(sd,(-wx,lo,-wz),(wx,hi,max(wz,el[2]+.14)),h); f.T=T; s.ce=ce; s.dC=dC; bx=max(r[2] for r in prof)*1.25+.03; f.body=Fld(T,(-bx,lo,-wz),(bx,hi,wz),h*1.5); return f
    def legs(s,rt,rk,ra,hem,th=.008,fold=.003,h=.0085,top=None,bell=0.,k=.03):
        th=max(th,1.75*h); a,b,c=s.B['legL'],s.B['shinL'],s.B['footL']; H=s.H; top=top or a[1]+.05*H
        def sd(p):
            q=p.copy(); q[:,0]=np.abs(q[:,0]); d=smin(cap(q,a+A(0,.01,0),b,rt,rk),cap(q,b,c+A(0,-.03*H,0),rk,ra),.03); y=q[:,1]
            d=d-fold*np.sin(y*2*np.pi/(.032*H)+q[:,0]*30)*np.exp(-((y-b[1])/(.05*H))**2)-fold*1.2*np.sin(y*2*np.pi/(.026*H)+q[:,2]*30+q[:,0]*20)*np.exp(-((y-hem-.03)/(.035*H))**2)
            if bell: d=d-bell*ss(b[1]-y,-.02,b[1]-hem)
            d=smin(d,ell(q,(0,a[1]+.02*H,0),(s.lx+rt*.95,.07*H,rt*1.12)),k); d=smax(smax(d,-smax(d+th,y-hem-.05,.01),.004),hem-y,.006); return smax(d,y-top,.01)
        w=s.lx*1.15+max(rt,ra)+bell+.03; return Fld(sd,(-w,hem-.02,-rt*1.3-.03-bell),(w,top+.03,rt*1.4+.03+bell),h)
    def shoes(s,shaft,rs,col,mat,sole='#1a1410',wd=.034,ln_=.082,toe=1.,target=300,cufft=.0,open_=False,heel=.012,h=.0065):
        c=s.B['footL']; H=s.H; W=wd*H; L=ln_*H
        def sd(p):
            q=p-np.asarray(c*A(1,0,1),p.dtype); d=ell(q,(0,.026*H,.045*H),(W*1.0,.030*H*toe,L*.86)); d=smin(d,ell(q,(0,.030*H,-.020*H),(W*.86,.034*H,.040*H)),.03)
            d=smin(d,cap(q,(0,.03*H,-.008*H),(0,shaft,-.008*H*0+(s.B['shinL'][2]-c[2])*(shaft/.26/H)),rs*.92,rs),.03); d=d-.0025*np.sin(q[:,1]*2*np.pi/(.022*H)+q[:,2]*20)*np.exp(-((q[:,1]-.065*H)/(.025*H))**2)
            sl=ell(q*A(1,0,1).astype(p.dtype),(0,0,.022*H),(W*1.10,1.,L*1.04)); sl=smax(sl,np.abs(q[:,1]-.009*H)-.009*H,.004); d=smax(d,.006*H-q[:,1],.004); d=np.minimum(d,sl)
            top=shaft; d=smax(d,q[:,1]-top,.006); 
            if shaft>.07*H: d=smin(d,smax(np.abs(np.hypot(q[:,0],q[:,2]-(s.B['shinL'][2]-c[2])*(shaft/.26/H))-rs)-.007,np.abs(q[:,1]-top+.008)-.010,.006),.006); d=smax(d,-cap(q,(0,top-.02,(s.B['shinL'][2]-c[2])*(shaft/.26/H)),(0,top+.05,0),rs*.86,rs*.86),.006)
            return d
        r=max(rs,W*1.15)+.02; f=Fld(sd,(c[0]-r,-.012,c[2]-.08*H-.02),(c[0]+r,shaft+.02,c[2]+L*1.1+.05*H),h); V,G,F=f.mesh(target); V,F=cutmesh(V,F,lambda P:P[:,1],[.0165*H]); bd=(V[F].mean(1)[:,1]>.0165*H).astype(int); uq,inv=np.unique(F*2+bd[:,None],return_inverse=True); V=V[uq//2]; F=inv.reshape(F.shape); C=np.stack([lin(sole),lin(col)])[uq%2]; G=f.g(V); idx,uv,F=s.fuv(V,F,(c[0],c[2]))
        for sg in(1,-1): S=A(sg,1,1); s.add((V[idx]*S,G[idx]*S,uv,F if sg>0 else F[:,::-1]),C[idx],mat,'leg')
    def around(s,f,y,phi,off=0.,cz=0.,r=.6):
        """points on field f around the body at height y (scalar/array), phi degrees from the front"""
        y,phi=np.broadcast_arrays(np.asarray(y,float),np.asarray(phi,float)); a=np.radians(phi).ravel(); f=getattr(f,'body',f); d=np.stack([np.sin(a),0*a,np.cos(a)],1); p=f.ray(np.stack([0*a,y.ravel(),0*a+cz],1)+d*r,-d,r,150); return (p+d*np.broadcast_to(off,phi.shape).ravel()[:,None]).reshape(phi.shape+(3,))
    def band(s,f,y,w,off,col,mat,wt,phi=None,n=26,th=.006,cz=0.,**k):
        """belt or ribbon hugging the field; y may be a function of phi (deg)"""
        cl=phi is None; ph=np.arange(n)*360/n if cl else np.linspace(phi[0],phi[1],n); yy=np.array([y(q) for q in ph]) if callable(y) else np.full(len(ph),float(y)); a=s.around(f,yy+w/2,ph,0,cz); b=s.around(f,yy-w/2,ph,0,cz); m=s.around(f,yy,ph,0,cz); d=nrm((m-A(0,0,cz))*A(1,0,1)); G=np.array([a-d*.004,a*.6+m*.4+d*(off+th),b*.6+m*.4+d*(off+th),b-d*.004]); G[1,:,1]=yy+w*.45; G[2,:,1]=yy-w*.45
        g=grid(G,cu=cl); g=g if (g[1]*np.concatenate([np.concatenate([d,d[:1]]) if cl else d]*4)).sum()>0 else grid(G,cu=cl,flip=True); s.add(g,col,mat,wt,**k); return m
    def button(s,p,n,r,col,mat,wt,seg=8,dome=.5): s.add(lathe([(r*.96,-.003),(r,r*.22),(r*.72,r*.42),(1e-7,r*dome)],seg,frame(n),p),col,mat,wt)
    def tie(s,p,n,col,mat,wt,r=.045,tail=.12,wd=.016,down=(0,-1,0),spread=.35):
        """bow: two loops, a knot and two tails"""
        n=nrm(np.asarray(n,float)); dn=nrm(np.asarray(down,float)-n*(np.asarray(down,float)@n)); sd=np.cross(dn,n)
        for sg in(1,-1):
            t=np.linspace(0,2*np.pi,9)[:-1]; loop=p+n*.006+ (sg*sd)*(r*(1-np.cos(t))*.55)[:,None]+dn*(r*.42*np.sin(t)+r*.12*(1-np.cos(t)))[:,None]+n*(.010*np.sin(t/2))[:,None]; s.add(tube(loop,wd*.42,4,closed=True,up=n,flat=.35),col,mat,wt,sway=.15)
            q=np.linspace(0,1,5); tl=p+n*.004+dn*(tail*q)[:,None]+sg*sd*(spread*tail*q*(1-.35*q))[:,None]+n*(.012*np.sin(q*3))[:,None]; s.add(tube(tl,lambda v:wd*.5*(.5+.5*min(1,v*3)),4,up=n,flat=.25),col,mat,wt,sway=.35)
        s.add(lathe([(1e-7,-.004),(wd*.62,.0),(wd*.62,.007),(1e-7,.012)],7,frame(n),p),col*.85,mat,wt)
    def repose(s,rot):
        """bend the rest pose with the skin weights: rot = {bone: (degX, degZ)}"""
        M={}
        for b,p in zip(BN,PAR):
            ax,az=rot.get(b,(0,0)); ax,az=math.radians(ax),math.radians(az); R=np.array([[1,0,0],[0,math.cos(ax),-math.sin(ax)],[0,math.sin(ax),math.cos(ax)]])@np.array([[math.cos(az),-math.sin(az),0],[math.sin(az),math.cos(az),0],[0,0,1]]); o=s.B[b]; L=(R,o-R@o); M[b]=L if p is None else (M[p][0]@R,M[p][0]@(o-R@o)+M[p][1])
        for q in s.parts:
            P=np.zeros_like(q['P']);N=np.zeros_like(P);B=np.zeros_like(P);S=np.zeros_like(P)
            for i,b in enumerate(BN): R,t=M[b]; w=q['W'][:,i:i+1]; P+=w*(q['P']@R.T+t);N+=w*(q['N']@R.T);B+=w*(q['B']@R.T);S+=w*(q['S']@R.T)
            q['P'],q['N'],q['B'],q['S']=P,nrm(N),B,S
        s.M=M; s.B={b:M[b][0]@s.B[b]+M[b][1] for b in BN}
    def pack(s):
        M=getattr(s,'M',None); tf=(lambda p:M['head'][0]@p+M['head'][1]) if M else (lambda p:p); cat=lambda k:np.concatenate([q[k] for q in s.parts]); pal=lambda b,g:[round(float(v),4) for v in ((M[b][0]@(s.palm*A(g,1,1))+M[b][1]) if M else s.palm*A(g,1,1))]; P=cat('P'); off=np.cumsum([0]+[len(q['P']) for q in s.parts]); F=np.concatenate([q['F']+o for q,o in zip(s.parts,off)]); W=cat('W'); i=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,i,1); w[w<.004]=0; w/=w.sum(1,keepdims=True)
        N=cat('N'); f32=np.float32; ex=dict(bones=[dict(name=b,parent=p,pos=[round(float(v),5) for v in s.B[b]]) for b,p in zip(BN,PAR)],height=round(float(P[:,1].max()),4),bodyHeight=s.H,headHeight=round(s.hh,4),headCenter=[round(float(v),4) for v in tf(s.hO+A(0,.52,0)*s.hh)],eyeL=[round(float(v),4) for v in tf(s.hO+s.E*s.hh)],eyeR=[round(float(v),4) for v in tf(s.hO+s.E*A(-1,1,1)*s.hh)],eyeRadius=round(s.f['R']*s.hh,4),iris=[round(float(v),4) for v in lin(s.f['iris'])],palmL=pal('handL',1),palmR=pal('handR',-1),tris=len(F))
        assert np.isfinite(P).all() and np.isfinite(N).all(),s.name
        return dict(name=s.name,attrs=dict(position=P.astype(f32),normal=N.astype(f32),uv=cat('UV').astype(f32),aCol=cat('C').astype(f32),aX=cat('X').astype(f32),skinIndex=i.astype(np.uint8),skinWeight=w.astype(f32),aBlink=cat('B').astype(f32),aSmile=cat('S').astype(f32)),index=F,extra=ex)
    # ---- reusable trims ----------------------------------------------
    def apron(s,f,yt,yb,wt_,wb,yclip,off,col,mat,rows=9,cols=9,th=.005,flare=.12,wave=.006,wm=None,ym=None,wt='coat',cz=0.,drape=0.):
        """thick hanging panel; half-angles (deg) at the top / waist / bottom"""
        v=np.linspace(0,1,rows); y=yt+(yb-yt)*v; ym=yt+(yb-yt)*.4 if ym is None else ym; wm=wb if wm is None else wm; hw=np.where(y>ym,wm+(wt_-wm)*ss(y,ym,yt)**1.5,wm+(wb-wm)*np.clip((ym-y)/max(ym-yb,1e-6),0,1)); u=np.linspace(-1,1,cols); PH=u[None]*hw[:,None]; Y=np.repeat(y[:,None],cols,1); R_=np.maximum(Y,yclip); G=s.around(f,R_,PH,off,cz); dr=np.clip(yclip-Y,0,None); a=np.radians(PH); G[...,1]=Y; G[...,0]+=np.sin(a)*dr*flare*1.2; G[...,2]+=np.cos(a)*dr*flare
        G+=np.stack([np.sin(a),0*a,np.cos(a)],-1)*(drape*ss((yt-Y)/(yt-yb),.35,.75))[...,None]; w=wave*np.sin(u[None]*7+1)*np.clip(dr/.25,0,1); G[...,2]+=w; G[0,:,1]-=0; G[-1,:,1]+=.012*u*u; s.add(sheet(G,th),col,mat,wt); return G
    def ribbon(s,path,up,w,th,col,mat,wt,**k): s.add(tube(path,w*.5*2**.5,4,up=up,flat=th/w,**{}),col,mat,wt,**k)
    def strap(s,f,pts,w,th,col,mat,wt='chestneck',n=12,off=.004,closed=False):
        """flat strap through rough points, pressed onto field f from outside (away from the torso axis)"""
        pts=np.asarray(pts,float); k=np.linspace(0,1,len(pts)); q=np.stack([PchipInterpolator(k,pts[:,i])(np.linspace(0,1,n)) for i in range(3)],1); g=f.g(q)
        for _ in range(3):
            for _ in range(6): d=f.d(q); q=q+f.g(q)*np.clip(off-d,-.03,.03)[:,None]
            q[1:-1]=q[1:-1]*.6+.2*(q[2:]+q[:-2])
        for _ in range(4): d=f.d(q); q=q+f.g(q)*np.clip(off-d,-.03,.03)[:,None]
        g=f.g(q); G=[]; t=nrm(np.gradient(q,axis=0)); b=nrm(np.cross(t,g)); s.add(sheet(np.stack([q-b*w/2,q+g*th*.4,q+b*w/2],1),th),col,mat,wt); return q
    def nring(s,rows,col,mat,wt='chestneck',n=22,cz=None,lean=0.,rib=0,sx=1.,**k):
        """closed ring(s) round the neck: rows (r, y) in metres"""
        cz=s.B['neck'][2] if cz is None else cz; ph=np.arange(n)*2*np.pi/n; G=np.array([np.stack([np.sin(ph)*r*sx*(1+rib*np.cos(ph*n/2)),0*ph+y+lean*np.cos(ph)*r,np.cos(ph)*r*(1+rib*np.cos(ph*n/2))+cz],1) for r,y in rows]); g=grid(G,cu=True); c=np.stack([0*ph,0*ph,0*ph+cz],1); rad=G-c[None]; 
        g=g if (g[1]*np.concatenate([rad,rad[:,:1]],1).reshape(-1,3))[:(n+1)*2].sum()>0 else grid(G,cu=True,flip=True); s.add(g,col,mat,wt,**k)
    def collar(s,r,yb,h,fall,out,col,mat,gap=14,pt=.02,n=19,th=.005,wt='chestneck',cz=None,sx=1.1,lean=-.25,cloth=None):
        """folded collar with points at the front"""
        cz=s.B['neck'][2] if cz is None else cz; ph=np.radians(np.linspace(gap,360-gap,n)); fr=np.clip((np.cos(ph)-.35)/.65,0,1)**2; fl=fall+pt*fr; e=np.stack([np.sin(ph)*sx,0*ph,np.cos(ph)],1); ye=yb+lean*np.cos(ph)*r
        def row(rr,y): q=e*np.reshape(rr,(-1,1)); q[:,1]=y; q[:,2]+=cz; return q
        ro=r+out*(1+.6*fr); G=np.array([row(r-th*.3+0*ph,ye-.012),row(r+0*ph,ye+h*.92),row(r+th*.9+0*ph,ye+h),row(r+th*1.8+out*.25,ye+h*.90),row(ro,ye+h-fl),row(ro-th,ye+h-fl-th*.5),row(r+th*1.1+out*.15,ye+h*.70),row(r+th+0*ph,ye-.010)])
        g=grid(G); m=G[4]-A(0,0,cz); 
        if (g[1].reshape(8,n,3)[3]*(m*A(1,0,1)+A(0,.03,0))).sum()<0: g=grid(G,flip=True)
        s.add(g,col,mat,wt)
    def hair(s,paths,col,k=.012,h=.0085,target=700,base=None,wt='head',sway=0,bb=((-.56,-.40,-.62),(.56,1.16,.56)),cfn=None,smile=True):
        f=lockfield(paths,bb[0],bb[1],h,k,base); c=lin(col)
        s.addf(f,target,None,HAIR,wt,head=True,sway=sway,smile=smile,colfn=cfn or (lambda P:c*(.86+.28*ss(P[:,1],.1,1.))[:,None])); return f
    def hat_shell(s,rows,col,mat,n=28,rib=0.,ribn=None,flip=None,c=(0,.56,-.04),field=None):
        """rows of (el(az)->deg or number, offset) from brim to crown, pressed onto the head"""
        az=np.arange(n)*360/n; G=[]
        for e,o in rows: el=e(az) if callable(e) else np.full(n,float(e)); G.append(s.hs(az,el,(o(az) if callable(o) else o)+rib*np.cos(np.radians(az)*(ribn or n/2)),f=field))
        G=np.array(G); g=grid(G,cu=True); m=G-np.asarray(c); g=g if (g[1]*np.concatenate([m,m[:,:1]],1).reshape(-1,3)).sum()>0 else grid(G,cu=True,flip=True); s.addh(g,col,mat,smile=None); return G
def layer(g,off,cut,k=.006,h=None,bump=None):
    """second garment worn over field g: solid offset, opened by cut(p) (>0 = removed)"""
    return Fld(lambda p:smax(g.d(p)-off-(bump(p) if bump else 0),cut(p),k).astype(np.float32),g.lo-.03,g.lo+(g.n-1)*g.h+.03,h or g.h)
def forearms(c,skin,ru,rw,t0=-.05,target=150):
    el,wr=c.B['foreL'],c.B['handL']; f=Fld(lambda p:smin(cap(p,el+c.dU*t0,el+c.dF*c.Lf*.35,ru,ru*1.02),cap(p,el+c.dF*c.Lf*.35,wr+c.dF*.002*c.H,ru*1.02,rw),.03),np.minimum(el,wr)-A(.10,.06,.09),np.maximum(el,wr)+A(.08,.12,.09),.008); V,G,F=f.mesh(target)
    for sg in(1,-1): c.add((V*A(sg,1,1),G*A(sg,1,1),V[:,:2],F if sg>0 else F[:,::-1]),lin(skin),SKIN,'arm')
def cuffs(c,t,r,h,col,mat,fore=True,bulge=.006,n=14):
    """rolled cuff / band round the arm. t = metres along the forearm (or upper arm)"""
    o,d=(c.B['foreL'],c.dF) if fore else (c.B['armL'],c.dU); m=lathe([(r*.90,0),(r+bulge*.5,.001),(r+bulge,h*.35),(r+bulge,h*.7),(r+bulge*.4,h),(r*.90,h*.98)],n,frame(d),o+d*t)
    for sg in(1,-1): c.add((m[0]*A(sg,1,1),m[1]*A(sg,1,1),m[2],m[3] if sg>0 else m[3][:,::-1]),lin(col),mat,'arm')
def visor(c,el,az,out,drop,col,mat,off=.03,lift=0.,n=11,f=None):
    a=np.linspace(-az,az,n); p=c.hs(a,el(a) if callable(el) else el,off,f=f); d=np.stack([np.sin(np.radians(a))*.8,0*a,np.cos(np.radians(a*.8))],1); w=np.clip(1-(np.abs(a)/az)**2.6,0,1)[:,None]**.7; G=np.array([p+d*out*q*w+A(0,-1,0)*drop*q**1.6*w-d*.012*(1-q)+A(0,lift,0) for q in(0,.35,.7,1.)]); c.addh(sheet(G,.014),lin(col),mat,smile=None)
def rows_y(H,*r): return [(y*H,cz*H,rx*H,rz*H) for y,cz,rx,rz in r]
def scalp(ch,hair_el,off=.014,back=None):
    """thin base under the locks: head field grown by off above a hairline el(az)"""
    F=ch.F
    def b(p):
        d=F.d(p)-off; q=p-np.array([0,.56,-.04],p.dtype); az=np.degrees(np.arctan2(q[:,0],q[:,2])); el=np.degrees(np.arctan2(q[:,1],np.hypot(q[:,0],q[:,2]))); return smax(d,(hair_el(np.abs(az))-el)*.0062,.03).astype(np.float32)
    return b
def beardbase(ch,up,off=.014,low=.02,also=None):
    F=ch.F
    def b(p):
        d=F.d(p)-off; q=p-np.array([0,.56,-.04],p.dtype); az=np.abs(np.degrees(np.arctan2(q[:,0],q[:,2]))); el=np.degrees(np.arctan2(q[:,1],np.hypot(q[:,0],q[:,2]))); lim=np.interp(az,*up); d=smax(smax(d,(el-lim)*.0062,.03),low-p[:,1]-.0*az,.03); d=smax(d,(az-104)*.006,.02)
        return (d if also is None else np.minimum(d,also(p))).astype(np.float32)
    return b
# ================================================================ the ten
def fisher():
    c=Ch('fisher',1.66,5.0,.150,neck=.04); H=c.H; W='#1d3047'
    c.head('#c98a66',w=1.02,jw=1.05,nl=0,nr=.074,nb=.036,nz=.035,ny=-.01,cheek=.115,cy=.01,brow=.040,R=.088,ex=.150,ey=.505,Eu=24,El=26,tilt=-5,old=1.,iris='#3f6f86',lash=.008,lashc='#6b5a4c',mw=.10,my=.215,smile0=.022,ear=1.12,blush=.75,target=2050)
    wh='#d9d4c8'; c.brows(wh,r=.030,y=.0,arch=.012,x0=.05,x1=.255,n=4,wild=1.2,ang=.02)
    P=[]; rg=np.random.default_rng(3)
    for i,az in enumerate(np.linspace(-84,84,13)):          # beard: locks from the jaw line down
        t=abs(az)/84; a=c.hs(az,-14-22*(1-t)**.8 if t>.25 else -39,-.005)[()]; a=a.reshape(3); L=.40*(1-.62*t**1.5)+.03*rg.random(); q=np.linspace(0,1,5); dx=math.sin(math.radians(az)); 
        pts=np.stack([a[0]*(1-.42*q**1.4)+.02*np.sin(q*5+i),a[1]-L*q,a[2]+.055*np.sin(q*2.6)*(1-t*.5)-.07*q**2],1); P.append((pts,lambda v,t=t:(.058+.012*(1-t))*(1-.10*v)*(1 if v<.7 else 1-(v-.7)*2.4)))
    for az in np.linspace(-62,62,9): a=c.hs(az,-46-8*math.cos(math.radians(az)),-.01).reshape(3); P.append((np.array([a,a+A(0,-.10,.0),a+A(0,-.20,-.05)]),(.075,.05)))
    for sg in(1,-1):                                        # moustache
        for j,(x1,y1,z0) in enumerate(((.10,.255,.375),(.165,.225,.345),(.215,.20,.29))): P.append((np.array([[.012*sg,.318-.010*j,.392+c.f['nz']*.2],[.07*sg,.300-.006*j,.385],[x1*sg,y1+.018,z0+.035],[(x1+.035)*sg,y1-.02,z0]]),lambda v:.034*(1-.55*v)))
    for sg in(1,-1):                                        # side hair in front of / behind the ear
        for az in(74,100,118,140,162,180): a=c.hs(az*sg,16,.004).reshape(3); b=c.hs(az*sg,-14 if az>95 else -10,.006).reshape(3); P.append((np.array([a,(a+b)/2+nrm((a+b)/2*A(1,0,1))*.015,b]),(.045,.030)))
    c.hair(P,wh,k=.014,target=1380,base=scalp(c,lambda a:np.interp(a,[0,60,72,92,104,140,180],[45,40,6,12,-8,-22,-24]),.012))
    cap_='#7a2f24'; az0=lambda o:(lambda a:o+6*np.cos(np.radians(a)))
    c.hat_shell([(az0(12),.020),(az0(14),.050),(az0(21),.062),(az0(28),.050),(az0(30),.030),(az0(36),.040),(50,.050),(66,.060),(80,.075),(89,.085)],lin(cap_),WOOL,n=36,rib=.0045,ribn=18)
    c.addh(tuple((lambda m:(m[0],m[1],m[2],m[3]))(lathe([(1e-6,-.02),(.05,.0),(.062,.035),(.045,.07),(1e-6,.085)],10,c=(0,1.045,-.05)))),lin('#c9b58c'),WOOL,smile=None)
    pr=rows_y(H,(.40,.0,.118,.098),(.47,.006,.122,.106),(.55,.014,.122,.114),(.62,.012,.120,.108),(.70,.0,.116,.090),(.75,-.006,.104,.074),(.785,-.010,.062,.052),(.815,-.012,.044,.046))
    g=c.garment(pr,.425*H,.050*H,.041*H,.036*H,cuff=.95,fold=.0045,k=.055,th=.012); c.addf(g,1250,lin(W),WOOL,'coat')
    yn=c.B['neck'][1]; c.nring([(.075,yn-.012),(.088,yn+.006),(.090,yn+.026),(.080,yn+.040),(.066,yn+.036),(.062,yn+.015)],lin(W)*1.25,WOOL,n=24,rib=.02)
    l=c.legs(.058*H,.043*H,.022*H,.18*H); c.addf(l,500,lin('#3a2f28'),CLOTH,'leg')
    c.shoes(.25*H,.052*H,'#20262b',LEATHER,sole='#5b4a35',wd=.037,ln_=.086,target=330)
    ap=lin('#b07a24'); G=c.apron(g,.700*H,.215*H,24,62,.44*H,.011,ap,LEATHER,rows=11,cols=9,ym=.585*H,wm=60,flare=.10)
    c.band(g,.578*H,.016,.004,ap*.6,LEATHER,'coat',phi=(58,302),n=14); c.tie(c.around(g,.578*H,180,.010).reshape(3),(0,0,-1),ap*.6,LEATHER,'coat',r=.045,tail=.13)
    for sg in(1,-1): c.strap(g,[G[0,0 if sg<0 else -1]+A(0,-.02,0),(sg*.082,.745*H,.07),(sg*.080,.795*H,.0),(sg*.050,.775*H,-.075),(-sg*.02,.69*H,-.13),(-sg*.07,.585*H,-.14)],.024,.005,ap*.7,LEATHER,'coat',n=11,off=.006)
    for sg in(1,-1): q=G[0,0 if sg<0 else -1]; c.button(q+A(-sg*.012,-.022,.004),(sg*.15,.1,1),.011,lin('#8c8f92'),METAL,'coat')
    c.hand('#c98a66',1.12); return c
def granny():
    c=Ch('granny',1.45,4.75,.122,neck=.035,arm=.98); H=c.H
    c.head('#e2ae8d',w=1.0,jw=1.04,jh=.94,ch=(.075,.07),cz=.01,nr=.054,nb=.024,nz=.0,ny=-.01,cheek=.125,cy=.005,brow=.026,R=.088,ex=.148,ey=.475,Eu=23,El=22,tilt=-6,old=.9,iris='#4b5a3c',lash=.010,lashc='#5b4a42',mw=.10,my=.205,smile0=.026,ear=1.05,blush=.9,neckr=.14,target=2050)
    wh='#dcd8d6'; c.brows(wh,r=.017,y=-.03,arch=.022,x0=.07,x1=.235,n=3)
    el=lambda a:np.interp(a,[0,30,60,80,100,130,180],[46,42,26,14,2,-24,-30]); P=[]
    for sg in(1,-1):                                        # combed back into the bun
        for a0,e0 in((5,50),(18,46),(32,42),(46,35),(60,26),(74,16)): 
            t=np.linspace(0,1,6); az=a0+(172-a0)*t**.9; ee=e0+(30-e0)*t+34*np.sin(np.pi*t)*(1-a0/110); P.append((c.hs(az*sg,ee,.022),lambda v:.040*(.75+.25*math.sin(v*3.1))))
        for a0,e0 in((104,2),(124,-18),(145,-26),(168,-29)): t=np.linspace(0,1,4); P.append((c.hs((a0+(176-a0)*t)*sg,e0+(24-e0)*t,.020),lambda v:.036))
    bc=c.hs(180,38,.10).reshape(3); t=np.linspace(0,1,15); 
    P.append((bc+np.stack([.075*np.cos(t*4*np.pi)*(1-.55*t),.075*np.sin(t*4*np.pi)*(1-.55*t),-.085*t-.0*t],1),lambda v:.052)); P.append((np.array([bc+A(0,0,.05),bc+A(0,0,-.06)]),(.10,.07)))
    c.hair(P,wh,k=.014,target=1250,base=scalp(c,el,.016))
    s0=c.hO; 
    for sg in(1,-1):                                        # round glasses
        ctr=c.E*A(sg,1,1)+A(.004*sg,-.015,.135); th=np.arange(20)*2*np.pi/20; R=.112; Q=ctr+np.stack([R*np.cos(th),R*np.sin(th),-.030*np.cos(th)*sg],1); c.addh(tube(Q,.0085,5,closed=True),lin('#c9a04a'),METAL,smile=None)
        a=ctr+A(R*sg,.03,-.03); b=c.hs(sg*96,2,.012).reshape(3)+A(0,.0,0); c.addh(tube(np.array([a,a+A(.02*sg,.004,-.05),(a+b)/2+A(.022*sg,.01,.0),b]),.007,5),lin('#c9a04a'),METAL,smile=None)
    a=c.E+A(-.105,-.0,.150); c.addh(tube(np.array([a,a*A(.5,1,1)+A(0,.016,.018),a*A(0,1,1)+A(0,.020,.022),a*A(-.5,1,1)+A(0,.016,.018),a*A(-1,1,1)]),.0085,5),lin('#c9a04a'),METAL,smile=None)
    pl=lambda ph,y:.045*np.cos(ph*11+.6)*ss(.52*H-y,0,.35*H)
    pr=rows_y(H,(.05,.0,.165,.150),(.25,.0,.145,.130),(.42,.0,.122,.108),(.52,.004,.108,.096),(.60,.012,.110,.100),(.68,.004,.106,.086),(.735,-.004,.094,.070),(.775,-.010,.055,.046),(.81,-.012,.040,.042))
    g=c.garment(pr,.085*H,.047*H,.040*H,.034*H,cuff=.95,pl=pl,fold=.004,h=.0095,th=.016); c.addf(g,1750,lin('#4a5a78'),CLOTH,'skirt')
    G=c.apron(g,.56*H,.20*H,40,46,.0,.008,lin('#cfc6b4'),CLOTH,rows=8,cols=9,wm=46,wt='skirt',th=.005,wave=0); c.band(g,.565*H,.022,.003,lin('#cfc6b4')*.9,CLOTH,'skirt',n=24)
    def sh(p):                                              # shawl: a shell over the shoulders that falls to points
        y=p[:,1]; a=np.degrees(np.arctan2(p[:,0],p[:,2])); lo=np.interp(np.abs(a),[0,12,40,95,140,180],[.60,.585,.60,.665,.60,.50])*H; d=g.d(p)-.017-.006*np.cos(np.radians(a)*14)*ss(.76*H-y,0,.1*H); d=smax(d,lo-y,.008); d=smax(d,y-.812*H,.006); d=smax(d,(.013*H-np.abs(p[:,0])+(y-.60*H)*.16)*np.where(p[:,2]>0,1.,-1.)-np.where(p[:,2]>0,0,1),.006); return d
    f=Fld(sh,(-.27,.46*H,-.22),(.27,.83*H,.24),.0068); c.addf(f,1150,lin('#8a3f55'),WOOL,'body')
    c.button(A(0,.655*H,0)+c.around(f,.665*H,3,.0).reshape(3)*A(0,0,1)+A(0,0,.002),(0,.1,1),.016,lin('#d9c7a0'),METAL,'body',seg=10)
    forelegs(c,'#6b6258',.034*H,.026*H,top=.2,target=90); c.shoes(.055*H,.030*H,'#5a3a2c',LEATHER,wd=.032,ln_=.076,target=220); c.hand('#e2ae8d',1.0)
    c.repose({'spine':(13,0),'chest':(15,0),'neck':(-4,0),'head':(-17,0),'armL':(-20,0),'armR':(-20,0)}); return c
def bridge():
    c=Ch('bridge',1.74,5.35,.176,neck=.044,lx=.058*1.74); H=c.H
    c.head('#c48460',w=1.03,jw=1.20,jh=.97,ch=(.135,.085),cz=.01,nr=.062,nb=.040,nz=.015,ny=-.005,cheek=.10,cy=-.01,brow=.044,browy=-.012,R=.084,ex=.150,ey=.50,Eu=26,El=24,tilt=-2,old=.55,iris='#5a4326',lash=.007,mw=.115,my=.205,smile0=.018,neckr=.20,blush=.55,ear=1.05,target=2050)
    hc='#2c1f18'; c.brows(hc,r=.032,y=-.01,arch=.006,x0=.045,x1=.25,n=4,ang=.01); P=[]
    for sg in(1,-1):
        for x0,x1,y1,z0,r in((.0,.10,.262,.372,.040),(.02,.165,.238,.34,.040),(.03,.20,.225,.30,.032)): P.append((np.array([[x0*sg,.316,.395],[x1*.55*sg,.300,.392],[x1*sg,y1+.012,z0+.03],[(x1+.045)*sg,y1+.020,z0-.015]]),lambda v,r=r:r*(1-.62*v**1.5)))
        for az in(70,80,96,114,134,156,176): a=c.hs(az*sg,20,.010).reshape(3); b=c.hs(az*sg,-20 if az>95 else(-16 if az<75 else -4),.008).reshape(3); P.append((np.array([a,(a+b)/2*1.0+nrm((a+b)/2*A(1,0,1))*.012,b]),(.042,.022 if az<90 else .030)))
    c.hair(P,hc,k=.013,target=950,base=scalp(c,lambda a:np.interp(a,[0,62,72,88,102,140,180],[45,40,10,14,-10,-24,-26]),.012))
    cc=lin('#1c2a3c'); t0=lambda a:20+5*np.cos(np.radians(a)); 
    G=c.hat_shell([(lambda a:t0(a)-1,.012),(t0,.040),(lambda a:t0(a)+11,.044),(lambda a:t0(a)+13,.050),(lambda a:t0(a)+19,.105),(lambda a:t0(a)+26,.110),(48,.085),(62,.050),(76,.034),(89,.030)],cc,CLOTH,n=28)
    c.hat_shell([(lambda a:t0(a)+1,.036),(lambda a:t0(a)+2,.050),(lambda a:t0(a)+8,.053),(lambda a:t0(a)+9.5,.038)],lin('#0d1016'),LEATHER,n=24); visor(c,lambda a:t0(a)+1.5,58,.15,.055,'#0b0c10',LEATHER,off=.035)
    m=lathe([(1e-6,.0),(.040,.0),(.040,.012),(.030,.020),(1e-6,.024)],12,frame(A(0,.12,1)),c.hs(0,30,.052).reshape(3)); c.addh(m,lin('#c79a3c'),METAL,smile=None)
    pl=lambda ph,y:(.030*np.cos(ph*7+.4))*ss(.50*H-y,0,.25*H)
    pr=rows_y(H,(.25,.0,.152,.128),(.38,.0,.136,.115),(.49,.002,.124,.104),(.56,.006,.126,.106),(.64,.006,.132,.104),(.70,.0,.130,.092),(.742,-.004,.108,.072),(.772,-.010,.064,.050),(.792,-.012,.046,.044))
    g=c.garment(pr,.285*H,.062*H,.053*H,.045*H,cuff=.93,pl=pl,fold=.0045,th=.014,k=.06,n=2.5,h=.0092); co='#2f3d35'; c.addf(g,1400,lin(co),CLOTH,'coat')
    cuffs(c,c.Lf*.62,.050*H,.036,co,CLOTH,bulge=.007)
    c.collar(.090,c.B['neck'][1]-.026,.062,.056,.050,lin(co)*.75,CLOTH,gap=16,pt=.045,n=19,th=.008)
    c.strap(g,[c.around(g,y*H,p).reshape(3) for y,p in((.745,-9),(.66,-13),(.57,-14),(.45,-14),(.30,-15))],.014,.008,lin(co)*.8,CLOTH,'coat',n=12,off=.002)
    for y in(.70,.645,.51,.455):
        for ph in(-24,14):
            p=c.around(g,y*H,ph,.001).reshape(3); c.button(p,g.g(p[None])[0],.0145,lin('#c79a3c'),METAL,'coat',seg=8)
    c.band(g,.578*H,.036,.004,lin('#2a1a10'),LEATHER,'coat',n=26,th=.006); q=c.around(g,.578*H,0,.013).reshape(3); t=.024; c.add(tube(np.array([q+A(-t,-t*.8,0),q+A(t,-t*.8,0),q+A(t,t*.8,0),q+A(-t,t*.8,0)]),.0045,5,closed=True),lin('#c79a3c'),METAL,'coat')
    k0=c.around(g,.555*H,52,.022).reshape(3); th=np.arange(14)*2*np.pi/14; nn=nrm(k0*A(1,0,1)); sd_=np.cross(nn,A(0,1,0)); ring=k0+A(0,-.034,0)+.036*(np.cos(th)[:,None]*sd_+np.sin(th)[:,None]*A(0,1,0)); c.add(tube(ring,.0036,5,closed=True),lin('#a9a49a'),METAL,'coat',sway=.2)
    for i,(da,L,cl) in enumerate(((-.42,.075,'#b08a3a'),(-.08,.092,'#8f8b84'),(.26,.070,'#a5733a'))):
        d=nrm(A(0,-1,0)+sd_*da); b0=k0+A(0,-.034,0)+d*.036+nn*(.006*(i-1)); s2=np.cross(d,nn); th=np.arange(9)*2*np.pi/9; c.add(tube(b0+d*.013+.012*(np.cos(th)[:,None]*d+np.sin(th)[:,None]*s2),.0035,4,closed=True),lin(cl),METAL,'coat',sway=.4); c.add(tube(np.array([b0+d*.024,b0+d*(L*.6),b0+d*L]),.0042,5),lin(cl),METAL,'coat',sway=.4)
        for e in(.80,.97): c.add(tube(np.array([b0+d*L*e,b0+d*L*e+s2*.010,b0+d*L*e+s2*.018]),.0040,4),lin(cl),METAL,'coat',sway=.4)
    l=c.legs(.060*H,.050*H,.024*H,.095*H,top=.36*H); c.addf(l,330,lin('#24262e'),CLOTH,'leg'); c.shoes(.13*H,.045*H,'#2a1c14',LEATHER,wd=.040,ln_=.088,target=300,toe=1.1)
    c.hand('#c48460',1.18); return c
def baker():
    c=Ch('baker',1.63,4.85,.172,neck=.028,lx=.060*1.63,hipY=.455); H=c.H; sk='#e8b394'
    c.head(sk,w=1.06,jw=1.18,jh=.98,ch=(.095,.075),nr=.056,nb=.022,nz=.0,ny=-.02,cheek=.140,cy=.010,brow=.028,R=.090,ex=.152,ey=.485,Eu=28,El=24,tilt=0,old=0,iris='#4a3018',lash=.010,mw=.125,my=.205,smile0=.030,neckr=.19,blush=1.05,shade=.06,sock=.7,dbl=1.,lipr=1.05,target=2050)
    hc='#7a3b1c'; c.brows(hc,r=.024,y=.012,arch=.030,x0=.065,x1=.235,n=3); P=[]; rg=np.random.default_rng(5)
    for sg in(1,-1):                                        # curls round the ears and the nape
        for az,el_ in((68,12),(74,-4),(82,20),(100,16),(116,4),(114,-14),(134,-4),(134,-24),(152,-12),(154,-32),(172,-22),(174,-38),(150,8),(170,0)):
            q=c.hs(az*sg,el_,.022).reshape(3); th=np.linspace(0,1.5*np.pi,6)+rg.random()*6; n=nrm(q-A(0,.56,-.04)); u=nrm(np.cross(n,A(0,1,0))); v=np.cross(n,u); P.append((q+.030*(np.cos(th)[:,None]*u+np.sin(th)[:,None]*v)+n*np.linspace(0,.02,6)[:,None],(.040,.026)))
    c.hair(P,hc,k=.012,target=950,base=scalp(c,lambda a:np.interp(a,[0,58,70,88,104,140,180],[45,40,8,10,-14,-28,-32]),.018))
    wc=lin('#e9e4d8'); b0=lambda a:26+7*np.cos(np.radians(a))
    c.hat_shell([(lambda a:b0(a)-1,.010),(b0,.030),(lambda a:b0(a)+9,.036),(lambda a:b0(a)+18,.034),(lambda a:b0(a)+20,.020)],wc,CLOTH,n=26)
    n=30; ph=np.arange(n)*2*np.pi/n; G=[]
    for r,y,pz in((.335,.835,0),(.405,.89,.4),(.47,.99,1.),(.475,1.07,1.),(.42,1.15,.8),(.30,1.20,.5),(.15,1.205,.3),(.01,1.19,0)): rr=r*(1+.045*pz*np.cos(ph*10+.3*y*20)); G.append(np.stack([np.sin(ph)*rr+(y-.9)*.12,0*ph+y+.05*np.cos(ph)*(1-pz*.5)+(-.10*np.cos(ph+1.9)*pz*(y-.9)*3),np.cos(ph)*rr*1.02-.055],1))
    G=np.array(G); g_=grid(G,cu=True); g_=g_ if (g_[1]*(g_[0]-A(0,1.02,-.05))).sum()>0 else grid(G,cu=True,flip=True); c.addh(g_,wc,CLOTH,smile=None)
    pr=rows_y(H,(.36,.0,.140,.125),(.44,.012,.148,.146),(.52,.022,.157,.166),(.60,.018,.151,.152),(.68,.006,.138,.116),(.735,-.004,.116,.084),(.770,-.008,.072,.056),(.795,-.012,.050,.046))
    g=c.garment(pr,.385*H,.056*H,.050*H,.044*H,cuff=-.16,fold=.004,th=.012,k=.06,h=.0092,elb=.3); c.addf(g,1250,lin('#9fb4c4'),CLOTH,'coat'); cuffs(c,c.Lu*.66,.0545*H,.040,'#b4c6d2',CLOTH,fore=False,bulge=.008,n=16); forearms(c,sk,.040*H,.0205*H,t0=-.075)
    G=c.apron(g,.665*H,.225*H,24,62,.43*H,.009,wc,CLOTH,rows=11,cols=9,ym=.57*H,wm=60,flare=.02,wave=.010); c.band(g,.575*H,.020,.004,wc*.92,CLOTH,'coat',phi=(56,304),n=16); c.tie(c.around(g,.575*H,180,.010).reshape(3),(0,0,-1),wc*.92,CLOTH,'coat',r=.055,tail=.17,wd=.022)
    e=[G[0,0],G[0,-1]]; c.strap(g,[e[0]+A(.012,-.015,0),(-.085,.735*H,.075),(-.075,.80*H,-.0),(0,.805*H,-.085),(.075,.80*H,-.0),(.085,.735*H,.075),e[1]+A(-.012,-.015,0)],.020,.005,wc*.92,CLOTH,'chestneck',n=17,off=.006)
    p1=c.around(g,.50*H,0,.013); PG=c.around(g,np.linspace(.505,.435,4)[:,None]*H*np.ones((1,6)),np.linspace(-24,24,6)[None]*np.ones((4,1)),.016); c.add(sheet(PG,.005),wc*.95,CLOTH,'coat')
    yn=c.B['neck'][1]; c.nring([(.080,yn-.030),(.103,yn-.014),(.103,yn+.006),(.086,yn+.020),(.070,yn+.006)],lin('#a8402c'),CLOTH,n=22,lean=-.22,rib=.02); c.tie(A(0,yn-.026,c.B['neck'][2]+.116),(0,.25,1),lin('#a8402c'),CLOTH,'chestneck',r=.03,tail=.055,wd=.026,spread=.5)
    l=c.legs(.066*H,.050*H,.038*H,.042*H,top=.44*H); c.addf(l,420,lin('#5a4636'),CLOTH,'leg'); c.shoes(.055*H,.036*H,'#3a2418',LEATHER,wd=.037,ln_=.080,target=240,toe=1.1); c.hand(sk,1.12,wr=.165); return c
def child():
    c=Ch('child',1.05,4.12,.090,neck=.026,hipY=.44,arm=.97,lx=.050*1.05); H=c.H; sk='#e3ab88'
    c.head(sk,shade=.0,sock=1.,w=1.04,jw=1.05,jh=.86,ch=(.070,.062),cz=-.015,nr=.043,nb=.012,nz=-.040,ny=-.035,cheek=.125,cy=-.01,brow=.016,R=.112,ex=.158,ey=.43,ez=.225,Eu=39,El=33,tilt=1,iris='#5a3516',lash=.018,mw=.088,my=.195,smile0=.020,neckr=.125,blush=1.0,ear=.95,muz=-.02,lipr=.9,target=2050)
    hc='#4a2b18'; c.brows(hc,r=.017,y=-.045,arch=.024,x0=.085,x1=.235,n=3); el=lambda a:np.interp(a,[0,35,65,85,105,140,180],[34,32,18,4,-12,-30,-34]); P=[]; rg=np.random.default_rng(11); cr=np.array([.05,1.02,-.16])
    for i,az in enumerate(np.concatenate([np.linspace(-178,178,23)])):   # locks fall from the crown whorl
        e1=el(abs(az))+rg.uniform(-7,3); t=np.linspace(0,1,6); az0=az*.55+20; e=np.interp(t,[0,.35,.7,1],[82,64,max(44,e1+18),e1]); a=az0+(az-az0)*ss(t,0,.6)+rg.uniform(-9,9)*t**2; P.append((c.hs(a,e,.022+.026*np.sin(t*3.0)),lambda v:.052*(.55+.45*math.sin(min(v*2.6+.35,2.9)))*(1 if v<.75 else 1-(v-.75)*2.2)))
    for az,e0,e1 in((-44,56,20),(-30,60,21),(-17,62,26),(-4,62,20),(9,62,25),(22,60,20),(34,58,24),(47,54,18)): t=np.linspace(0,1,5); P.append((c.hs(az-16+(16+rg.uniform(4,12))*t,e0+(e1-e0)*t,.030+.028*np.sin(t*2.8)),lambda v:.046*(1-.72*v**1.6)))
    for a,l in((150,.09),(-165,.08),(20,.07)): q=c.hs(a,80,.02).reshape(3); P.append((np.array([q,q+A(.01,.05,0),q+A(.035*np.sign(a),.05+l*.5,.02)]),(.032,.008)))
    c.hair(P,hc,k=.010,target=1500,base=scalp(c,el,.020))
    pl=lambda ph,y:.040*np.cos(ph*9+.5)*ss(.50*H-y,0,.25*H)
    pr=rows_y(H,(.12,.0,.155,.140),(.25,.0,.138,.122),(.40,.003,.118,.106),(.50,.010,.112,.104),(.60,.004,.102,.088),(.67,-.002,.090,.072),(.715,-.006,.062,.052),(.745,-.008,.042,.044))
    g=c.garment(pr,.165*H,.044*H,.040*H,.036*H,cuff=.98,pl=pl,fold=.0028,h=.0068,th=.008,k=.030,neck=(.048,.03)); ns=c.garment(pr,.165*H,.044*H,.040*H,.036*H,cuff=.98,pl=pl,sleeve=False,h=.0072,th=.008,neck=(.048,.03))
    lv=np.arange(.17*H,.74*H,.030); c.addf(ns,760,None,CLOTH,'skirt',cuts=(lambda P:P[:,1],[.165*H+.022,.165*H+.034],[lin('#d8dfe6'),lin('#6f8fb0'),lin('#d8dfe6')]))
    hem=.335*H
    def cut(p): y=p[:,1]; x=np.abs(p[:,0]); fr=np.minimum(.030+.10*np.clip(.60*H-y,0,1)*.35+.02*ss(y,.66*H,.72*H)-x,p[:,2]); q=p*A(1,1,1).astype(p.dtype); a=p.copy(); a[:,0]=x; onarm=(a-c.B['armL'].astype(p.dtype))@c.dU.astype(p.dtype)>.055; return np.maximum(np.where(onarm&(x>.13*H)&(y>.42*H),-1.,hem-y),np.maximum(fr,np.minimum(y-.700*H,.050-np.hypot(p[:,0],p[:,2]+.010))))
    f=layer(g,.0095,cut,k=.006,h=.0066); wo='#b9762c'; c.addf(f,1350,lin(wo),WOOL,'coat'); cuffs(c,c.Lf*.86,.0425*H,.024,'#a5662a',WOOL,bulge=.004,n=14)
    for y in(.60,.53,.46): p=c.around(f,y*H,24+ (.60-y)*30,.0).reshape(3); p=f.ray(A(.052+.10*(.60-y)*.35*H,y*H,.4)[None],(0,0,-1),.5)[0]; c.button(p,(.2,.05,1),.0095,lin('#5a3418'),LEATHER,'coat',seg=8)
    yn=c.B['neck'][1]; c.collar(.037,yn-.010,.022,.020,.020,lin('#d8dfe6'),CLOTH,gap=10,pt=.012,n=17,th=.004); q=f.ray(A(-.075,.42*H,.4)[None],(0,0,-1),.5)[0]
    c.legs_=forelegs(c,sk,.034*H,.026*H); c.shoes(.045*H,.031*H,'#8a3f3a',WOOL,wd=.036,ln_=.078,target=230,toe=1.2,sole='#6a5138'); c.hand(sk,1.05); return c
def forelegs(c,skin,rk,ra,top=.27,target=120):
    a,b=c.B['shinL'],c.B['footL']; f=Fld(lambda p:cap(p,a+A(0,.03,0),b+A(0,-.012,0),rk,ra),np.minimum(a,b)-A(.06,.04,.06),np.maximum(a,b)+A(.06,.10,.06),.008); V,G,F=f.mesh(target)
    for sg in(1,-1): c.add((V*A(sg,1,1),G*A(sg,1,1),V[:,:2],F if sg>0 else F[:,::-1]),lin(skin),SKIN,'leg')
def clock():
    c=Ch('clock',1.78,5.9,.142,neck=.045,lx=.044*1.78,hipY=.485); H=c.H; sk='#dba98a'
    c.head(sk,w=.93,jw=.86,jh=1.06,ch=(.075,.080),cz=.015,nr=.048,nb=.028,nz=.045,ny=.0,cheek=.082,cy=.03,brow=.030,browy=.012,R=.086,ex=.140,ey=.515,Eu=26,El=24,tilt=-3,old=.7,iris='#4d6a78',lash=.008,mw=.098,my=.225,smile0=.022,neckr=.135,blush=.5,ear=1.08,target=2050)
    hc='#8d8d92'; c.brows(hc,r=.019,y=.022,arch=.034,x0=.06,x1=.235,n=3); el=lambda a:np.interp(a,[0,25,50,75,95,135,180],[50,54,40,14,-4,-24,-28]); P=[]
    for i,az in enumerate(np.linspace(-172,172,25)):        # brushed back from a high side parting
        t=np.linspace(0,1,6); s0=np.sign(az+38) if abs(az)<100 else np.sign(az); a=-38+(az+38)*ss(t,-.1,.8) if abs(az)<120 else az; e1=el(abs(az)); e=np.interp(t,[0,.5,1],[74,62 if abs(az)<120 else 40,e1]); P.append((c.hs(a,e,.016+.012*np.sin(t*3)),lambda v:.040*(.7+.3*math.sin(min(v*3,3)))*(1 if v<.8 else 1-(v-.8)*2)))
    c.hair(P,hc,k=.008,target=950,base=scalp(c,el,.012))
    P=[(np.array([[x,.135-abs(x)*.6,.330-abs(x)*.3],[x*.7,.05,.345],[x*.25,-.055-.02*(x==0),.335]]),(.034,.008)) for x in(-.05,-.025,0,.025,.05)]; c.hair(P,hc,k=.010,target=160)
    for sg in(1,-1):                                        # pince-nez low on the nose
        ctr=A(.118*sg,.470,.420); th=np.arange(18)*2*np.pi/18; R=.078; c.addh(tube(ctr+np.stack([R*np.cos(th),R*.92*np.sin(th),-.030*np.cos(th)*sg],1),.0070,5,closed=True),lin('#d0a548'),METAL,smile=None)
    c.addh(tube(np.array([[-.045,.485,.438],[-.030,.515,.452],[0,.525,.458],[.030,.515,.452],[.045,.485,.438]]),.0075,5),lin('#d0a548'),METAL,smile=None)
    pr=rows_y(H,(.42,.0,.090,.076),(.50,.002,.092,.078),(.56,.004,.088,.076),(.63,.006,.094,.078),(.70,.002,.098,.072),(.755,-.004,.088,.060),(.79,-.010,.050,.044),(.83,-.012,.034,.038))
    g=c.garment(pr,.455*H,.036*H,.032*H,.027*H,cuff=.93,fold=.0045,k=.045,th=.008); c.addf(g,1300,lin('#d9d5cb'),CLOTH,'coat'); cuffs(c,c.Lf*.84,.0300*H,.030,'#e4e0d6',CLOTH,bulge=.004)
    vc='#5b2430'
    def cut(p):
        y=p[:,1]; x=np.abs(p[:,0]); v=(np.clip((y-.655*H)*.42,0,1)+.0)-x; v=np.where(p[:,2]>0,v,-1); arm=-(np.sqrt((x-c.sw*1.10)**2+((y-c.shY+.01)*.60)**2)-.056); hemf=.447*H-.026*np.exp(-(x/.045)**2)*(p[:,2]>0)-y; return np.maximum(np.maximum(v,arm),np.maximum(hemf,y-.806*H))
    f=layer(g.body,.0095,cut,k=.005,h=.0074); f.body=Fld(lambda p:g.body.d(p)-.0085,g.body.lo,g.body.lo+(g.body.n-1)*g.body.h,g.body.h); c.addf(f,740,lin(vc),VELVET,'body')
    for y in(.645,.605,.565,.525,.485): p=f.ray(A(0,y*H,.4)[None],(0,0,-1),.5)[0]; c.button(p,(0,.05,1),.0090,lin('#d0a548'),METAL,'body',seg=8)
    a=f.ray(A(.004,.565*H,.4)[None],(0,0,-1),.5)[0]+A(0,0,.008); b=f.ray(A(.068,.545*H,.4)[None],(0,0,-1),.5)[0]+A(0,0,.004); t=np.linspace(0,1,9); ch=a*(1-t)[:,None]+b*t[:,None]; ch[:,1]-=.045*4*t*(1-t)*.6; ch[:,2]+=.010*np.sin(t*np.pi); c.add(tube(ch,.0036,4),lin('#d0a548'),METAL,'body',sway=.1)
    wp=b+A(.004,-.070,.016); c.add(tube(np.array([b,(b+wp)/2+A(0,.0,.004),wp+A(0,.034,0)]),.0036,4),lin('#d0a548'),METAL,'body',sway=.3); R_=frame(A(.12,.12,1)); c.add(lathe([(1e-6,-.011),(.022,-.009),(.031,-.002),(.033,.004),(.029,.009),(.026,.009)],16,R_,wp),lin('#d0a548'),METAL,'body',sway=.3); c.add(lathe([(.0265,.0085),(1e-6,.0095)],16,R_,wp),lin('#efe9d8'),CLOTH,'body',sway=.3)
    Rx,Ry,Rz=R_[:,0],R_[:,2],R_[:,1]; 
    for an,L in((.6,.018),(2.4,.013)): dd=Rx*math.sin(an)+Ry*math.cos(an); c.add(tube(np.array([wp+Rz*.0105-dd*.003,wp+Rz*.0105+dd*L]),.0014,4),lin('#1a1614'),METAL,'body',sway=.3)
    yn=c.B['neck'][1]; c.collar(.050,yn-.004,.038,.026,.016,lin('#e4e0d6'),CLOTH,gap=10,pt=.016,n=17,th=.004,sx=1.0); q=A(0,yn+.010,c.B['neck'][2]+.074)
    for sg in(1,-1): t=np.linspace(0,1,5); c.add(tube(q+np.stack([sg*(.004+.046*t),.004*np.sin(t*3),-.010*t],1),lambda v:.007+.015*v if v<.9 else .016,6,up=A(0,0,1),flat=.38),lin('#24303f'),SILK,'chestneck')
    c.add(lathe([(1e-6,-.004),(.010,.0),(.010,.007),(1e-6,.010)],8,frame((0,0,1)),q+A(0,0,.002)),lin('#24303f')*.8,SILK,'chestneck')
    cuffs(c,c.Lu*.62,.0365*H,.012,'#2b2320',LEATHER,fore=False,bulge=.003)
    l=c.legs(.049*H,.036*H,.031*H,.045*H,top=.47*H,fold=.0025); c.addf(l,520,lin('#33343c'),CLOTH,'leg'); c.shoes(.045*H,.026*H,'#17110f',LEATHER,wd=.029,ln_=.082,target=230); c.hand(sk,1.04); return c
def flower():
    c=Ch('flower',1.61,5.25,.120,neck=.045,lx=.048*1.61,hipY=.475); H=c.H; sk='#ecbd9c'
    c.head(sk,w=.96,jw=.92,jh=.97,ch=(.070,.070),nr=.040,nb=.017,nz=-.015,ny=-.015,cheek=.108,cy=.005,brow=.018,R=.106,ex=.152,ey=.480,ez=.228,Eu=36,El=29,tilt=3,iris='#5b6b32',lash=.034,mw=.098,my=.215,smile0=.024,neckr=.115,blush=.95,ear=.92,lipr=1.15,lipc='#c2665a',shade=.02,sock=1.,target=2050)
    hc='#8a3d1a'; c.brows(hc,r=.015,y=.0,arch=.030,x0=.075,x1=.235,n=3); el=lambda a:np.interp(a,[0,20,50,75,95,135,180],[39,41,31,12,-6,-24,-26]); P=[]
    for sg in(1,-1):                                        # swept from a centre parting under the kerchief, tucked behind the ears
        for a0,e0,a1,e1 in((3,60,52,16),(3,51,64,8),(5,45,76,3),(8,42,84,0),(40,40,100,-10),(70,20,122,-18)): t=np.linspace(0,1,5); P.append((c.hs((a0+(a1-a0)*t**.85)*sg,e0+(e1-e0)*t**1.25,.020+.020*np.sin(t*3)),lambda v:.040*(.75+.25*math.sin(v*3))))
        q=c.hs(80*sg,8,.022).reshape(3); t=np.linspace(0,1,5); P.append((np.stack([q[0]+sg*(.012*np.sin(t*5)+.01*t),q[1]-.27*t,q[2]+.030*np.sin(t*4+1)],1),lambda v:.024*(1-.75*v)))
        for a0,e0 in((118,-4),(140,-16),(162,-24)): t=np.linspace(0,1,4); P.append((c.hs((a0+(150-a0)*t)*sg,e0+(-30-e0)*t,.020),(.040,.034)))
    c.hair(P,hc,k=.010,target=700,base=scalp(c,el,.014))
    # braid over her left shoulder
    sh=c.hO; w0=c.hs(150,-30,.03).reshape(3)*c.hh+c.hO; pts=np.array([w0,w0+A(.03,-.05,.01),(.088,c.shY+.036,-.035),(.108,c.shY+.030,.030),(.098,c.shY-.035,.092),(.086,c.shY-.115,.122),(.080,c.shY-.205,.124)]); k=np.linspace(0,1,len(pts)); tt=np.linspace(0,1,34); cen=np.stack([PchipInterpolator(k,pts[:,i])(tt) for i in range(3)],1); T_=nrm(np.gradient(cen,axis=0)); out=nrm(cen*A(1,0,1)+A(0,.0,.03)+A(0,1,0)*np.exp(-((tt-.45)/.15)**2)[:,None]*.3); sd_=nrm(np.cross(T_,out)); out=np.cross(sd_,T_); BR=[]
    for j in range(3): th=tt*2*np.pi*5.2+j*2*np.pi/3; BR.append((cen+.0150*np.sin(th)[:,None]*sd_+.0085*np.sin(2*th)[:,None]*out,lambda v:.0145*(1-.30*v)))
    BR.append((np.array([cen[-1],cen[-1]+A(.0,-.03,.003),cen[-1]+A(-.006,-.065,.004)]),lambda v:.015*(1.1-.8*v))); bf=lockfield(BR,cen.min(0)-A(.05,.10,.05),cen.max(0)+A(.05,.05,.05),.0058,k=.003); c.addf(bf,440,lin(hc),HAIR,'necksk',sway=0); c.add(tube(cen[-2]+.0165*np.stack([np.cos(np.arange(8)*np.pi/4),0*np.arange(8),np.sin(np.arange(8)*np.pi/4)],1),.006,5,closed=True),lin('#c94f3d'),SILK,'necksk')
    ke=lin('#c2503a'); f1=lambda a:np.interp(np.minimum(a,360-a),[0,40,75,100,130,180],[58,54,34,10,-12,-20])
    c.hat_shell([(lambda a:f1(a)-1,.024),(f1,.044),(lambda a:f1(a)+5,.050),(lambda a:f1(a)*.7+27+2,.052),(lambda a:f1(a)*.35+58,.048),(82,.044),(89.5,.044)],ke,CLOTH,n=26,rib=.0025,ribn=9)
    q=c.hs(180,-19,.050).reshape(3); hd=c.B['head']; kp=q*c.hh+c.hO; c.tie(kp,(0,-.1,-1),ke,CLOTH,'head',r=.034,tail=.085,wd=.030,spread=.45)
    pl=lambda ph,y:(.055*np.cos(ph*10+.7)+.02*np.cos(ph*17))*ss(.54*H-y,0,.32*H)
    pr=rows_y(H,(.175,.0,.185,.170),(.30,.0,.158,.142),(.42,.0,.120,.104),(.50,.0,.090,.078),(.555,.002,.074,.066),(.61,.008,.080,.076),(.66,.010,.090,.080),(.71,.002,.084,.062),(.75,-.006,.060,.046),(.785,-.010,.036,.036))
    dr='#2f6a63'; g=c.garment(pr,.215*H,.040*H,.033*H,.027*H,cuff=.42,pl=pl,fold=.004,h=.0090,k=.035,th=.008); c.addf(g,1400,lin(dr),CLOTH,'skirt'); cuffs(c,c.Lf*.33,.0360*H,.026,'#e6ddcc',CLOTH,bulge=.005); forearms(c,sk,.024*H,.0126*H,t0=.0,target=130)
    cr_=lin('#e8dfcd'); G=c.apron(g,.665*H,.245*H,26,44,.0,.009,cr_,CLOTH,rows=12,cols=9,ym=.555*H,wm=62,wt='skirt',wave=0,drape=.012); c.band(g,.555*H,.026,.003,lin('#c2503a'),CLOTH,'skirt',n=24); c.tie(c.around(g,.555*H,180,.010).reshape(3),(0,0,-1),lin('#c2503a'),CLOTH,'skirt',r=.05,tail=.20,wd=.024)
    for sg in(1,-1): e=G[0,0 if sg<0 else -1]; c.strap(g,[e+A(-sg*.012,-.012,0),(sg*.062,.735*H,.05),(sg*.058,.765*H,.0),(sg*.045,.70*H,-.09),(sg*.030,.57*H,-.12)],.020,.004,cr_*.95,CLOTH,'chestneck' if False else 'body',n=10,off=.005)
    N_=nrm(np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1))); N_=N_*np.sign(N_[...,2:3]); rg=np.random.default_rng(4); fl=[]
    for r,cs in((1.2,(3,5)),(3.0,(2.2,4,5.8)),(5.0,(1,2.7,4.4,6.4)),(6.6,(1.8,3.6,5.4,7.0)),(8.2,(1.,2.7,4.4,6.2)),(9.3,(1.8,3.6,5.3,7))):   # stitched flowers: five petals and a heart
        for cc in cs:
            i,j=int(r),int(cc); a,b=r-i,cc-j; bl=lambda X:(X[i,j]*(1-a)*(1-b)+X[i,j+1]*(1-a)*b+X[i+1,j]*a*(1-b)+X[i+1,j+1]*a*b); p=bl(G);nn=nrm(bl(N_)); B=frame(nn); R_=.0215*rg.uniform(.85,1.15); o=rg.random()*6; vs=[p+nn*.0062]; fs_=[]
            for m in range(5):
                t0=o+m*2*np.pi/5; f_=lambda t,q:p+nn*.0045+(B[:,0]*math.sin(t)+B[:,2]*math.cos(t))*R_*q; n0=len(vs); vs+=[f_(t0-.48,.72),f_(t0,1.05),f_(t0+.48,.72)]; fs_+=[(0,n0,n0+1),(0,n0+1,n0+2)]
            vs=np.array(vs); fs_=np.array(fs_); fn=np.cross(vs[fs_[:,1]]-vs[fs_[:,0]],vs[fs_[:,2]]-vs[fs_[:,0]]); fs_=np.where(((fn@nn)<0)[:,None],fs_[:,::-1],fs_); col=[lin('#c2503a'),lin('#4a78a8'),lin('#d9982f')][rg.integers(3)]; W_=c.wt(p[None],'skirt').repeat(len(vs),0); c.add((vs,np.tile(nn,(len(vs),1)),vs[:,:2],fs_),col,SILK,W_)
    yn=c.B['neck'][1]; c.collar(.056,yn-.012,.022,.030,.036,cr_,CLOTH,gap=8,pt=.012,n=17,th=.004)
    forelegs(c,'#d8cdbb',.036*H,.022*H); c.shoes(.060*H,.028*H,'#5b2f22',LEATHER,wd=.029,ln_=.076,target=220); c.hand(sk,.95,wr=.122); return c
def ferry():
    c=Ch('ferry',1.68,5.35,.146,neck=.042,lx=.050*1.68,hipY=.48); H=c.H; sk='#a5673f'
    c.head(sk,w=.99,jw=1.02,jh=.98,ch=(.090,.075),nr=.046,nb=.022,nz=-.005,ny=-.008,cheek=.108,cy=.02,brow=.024,R=.098,ex=.152,ey=.495,Eu=31,El=26,tilt=2,old=.35,iris='#3a2412',lash=.022,mw=.128,my=.215,smile0=.030,neckr=.135,blush=.7,lipr=1.15,lipc='#9c4a3c',shade=.05,sock=.8,target=2050)
    hc='#1d1512'; c.brows(hc,r=.021,y=-.002,arch=.024,x0=.06,x1=.245,n=3); el=lambda a:np.interp(a,[0,30,55,75,95,130,180],[44,40,28,6,-14,-30,-34]); P=[]; rg=np.random.default_rng(21)
    for i,az in enumerate(np.linspace(-176,176,27)):        # short, wind-tossed, parted on her right
        t=np.linspace(0,1,6); e1=el(abs(az))-3+rg.uniform(-6,3); a0=-30; f0=abs(az)<125; a=(a0+(az-a0)*ss(t,-.1,.75)) if f0 else np.full(6,az); a=a+(18+rg.uniform(-6,8))*t**2*np.sign(az+30); e=np.interp(t,[0,.45,1],[76,58 if f0 else 34,e1]); fl_=.030+.030*np.sin(t*2.7)+(.045*t**4); P.append((c.hs(a,e,fl_),lambda v:.050*(.6+.4*math.sin(min(v*2.6+.3,2.8)))*(1 if v<.7 else 1-(v-.7)*2.5)))
    c.hair(P,hc,k=.009,target=1050,base=scalp(c,el,.022))
    pr=rows_y(H,(.41,.0,.110,.092),(.47,.0,.112,.094),(.55,.002,.096,.082),(.62,.008,.100,.086),(.67,.010,.106,.086),(.72,.002,.102,.070),(.755,-.006,.080,.054),(.79,-.010,.044,.042))
    g=c.garment(pr,.435*H,.046*H,.040*H,.036*H,cuff=.88,fold=.004,k=.045,th=.012,h=.0088); sh=c.B['armL']; na,cr_='#20304c','#d8d2c2'
    def sc(P): x=np.abs(P[:,0]); t=(P*A(0,1,1)+np.stack([x,0*x,0*x],1)-sh)@c.dU; m=ss(x-(c.shY-P[:,1])*.42,c.sw*.80,c.sw*1.12); return P[:,1]*(1-m)+(c.shY-t)*m
    w=.040; lv=[]; y=c.shY-.058
    while y>.40*H: lv+=[y,y-w*.42]; y-=w*2.25
    lv=np.array(sorted(lv)); cols=[lin(na) if (i%2==0) else lin(cr_) for i in range(len(lv)+1)]; c.addf(g,620,None,CLOTH,'coat',cuts=(sc,list(lv),cols)); cuffs(c,c.Lf*.78,.0375*H,.026,na,CLOTH,bulge=.005)
    c.strap(g,[c.around(g,y*H,p).reshape(3) for y,p in((.755,0),(.68,0),(.60,0),(.52,0),(.445,0))],.022,.006,lin(na),CLOTH,'coat',n=10,off=.002)
    for y in(.70,.64,.58,.52,.465): p=g.ray(A(0,y*H,.4)[None],(0,0,-1),.5)[0]+A(0,0,.005); c.button(p,(0,.05,1),.0105,lin('#c9a469'),LEATHER,'coat')
    yn=c.B['neck'][1]; rd=lin('#d08a2a'); c.nring([(.064,yn-.028),(.084,yn-.012),(.084,yn+.008),(.068,yn+.022),(.054,yn+.008)],rd,CLOTH,n=22,lean=-.22,rib=.025); c.tie(A(0,yn-.030,c.B['neck'][2]+.094),(0,.25,1),rd,CLOTH,'chestneck',r=.024,tail=.06,wd=.026,spread=.5)
    c.band(g,.520*H,.020,.004,lin('#b59a6a'),CLOTH,'coat',n=24,th=.006); q=c.around(g,.52*H,-28,.012).reshape(3); c.tie(q,q*A(1,0,1),lin('#b59a6a'),CLOTH,'coat',r=.022,tail=.11,wd=.014,spread=.25)
    l=c.legs(.056*H,.043*H,.020*H,.15*H,fold=.0035); c.addf(l,360,lin('#4b5560'),CLOTH,'leg'); c.shoes(.215*H,.046*H,'#3c4a2e',LEATHER,sole='#7a6846',wd=.034,ln_=.082,target=260); c.hand(sk,1.06); return c
def light():
    c=Ch('light',1.71,5.15,.156,neck=.048,lx=.054*1.71); H=c.H; sk='#8a5638'
    c.head(sk,w=.98,jw=1.04,jh=1.02,ch=(.100,.08),nr=.064,nb=.034,nz=.020,ny=-.012,cheek=.100,cy=.0,brow=.038,browy=-.004,R=.088,ex=.148,ey=.495,Eu=24,El=24,tilt=-5,old=.95,iris='#2e2a22',lash=.007,mw=.11,my=.21,smile0=.022,neckr=.16,blush=.55,ear=1.08,shade=.08,target=2050)
    gc='#8b8d92'; c.brows(gc,r=.028,y=-.006,arch=.022,x0=.05,x1=.25,n=4,wild=.8); P=[]; rg=np.random.default_rng(8)
    for i,az in enumerate(np.linspace(-90,90,17)):          # short full beard, curling forward at the chin
        t=abs(az)/90; a=c.hs(az,-8-32*(1-t)**.7,-.004).reshape(3); L=.20*(1-.55*t)+.02*rg.random(); q=np.linspace(0,1,4); P.append((np.stack([a[0]*(1-.18*q),a[1]-L*q,a[2]-.05*q+.065*(1-t)*q**2],1),lambda v,t=t:(.046-.012*t)*(1 if v<.6 else 1-(v-.6)*1.3)))
        if t<.75: a=c.hs(az+5,-42,-.010).reshape(3); P.append((np.stack([a[0]*(1-.2*q),a[1]-L*.75*q,a[2]+.03*q**2-.03*q],1),(.050,.026)))
    for sg in(1,-1):
        for x1,y1,z0 in((.095,.270,.365),(.155,.232,.335)): P.append((np.array([[.010*sg,.312,.402],[.065*sg,.298,.392],[x1*sg,y1,z0+.02],[(x1+.02)*sg,y1-.05,z0]]),lambda v:.034*(1-.50*v)))
        for az in(72,84,98,112,128,146,166): a=c.hs(az*sg,20 if az<90 else 12,.004).reshape(3); b=c.hs(az*sg,-24 if az>100 else -8,.012).reshape(3); P.append((np.array([a,(a+b)/2+nrm((a+b)/2*A(1,0,1))*.016,b]),lambda v:.030+.016*math.sin(v*3.1)))
    c.hair(P,gc,k=.012,target=1500,base=beardbase(c,([0,18,34,60,88,100],[-41,-40,-27,-16,4,6]),.026,.0,scalp(c,lambda a:np.interp(a,[0,60,70,88,102,140,180],[45,40,6,10,-12,-26,-28]),.012)))
    na=lin('#172235'); t0=lambda a:22+6*np.cos(np.radians(a))       # soft fisherman's cap: slouching crown, small peak
    c.hat_shell([(lambda a:t0(a)-1,.012),(t0,.038),(lambda a:t0(a)+10,.042),(lambda a:t0(a)+13,.060),(lambda a:t0(a)+18,lambda a:.115+.02*np.cos(np.radians(a-160))),(lambda a:t0(a)+27,lambda a:.130+.03*np.cos(np.radians(a-160))),(56,.105),(70,.070),(82,.050),(89,.045)],na,WOOL,n=28,rib=.004,ribn=7)
    visor(c,lambda a:t0(a)+2,52,.125,.045,'#10182a',CLOTH,off=.034); c.addh(tube(np.array([c.hs(a,t0(a)+5+0,.046).reshape(3) for a in np.linspace(-62,62,11)]),.008,5),lin('#b8954a'),SILK,smile=None)
    pl=lambda ph,y:(.050*np.cos(ph*8+.4)+.018*np.cos(ph*13))*ss(.60*H-y,0,.35*H)
    pr=rows_y(H,(.12,.0,.178,.160),(.30,.0,.158,.142),(.45,.0,.142,.126),(.56,.004,.132,.114),(.655,.004,.124,.098),(.705,-.002,.108,.078),(.742,-.008,.070,.056),(.768,-.012,.047,.045))
    co='#4a4f63'; g=c.garment(pr,.155*H,.062*H,.060*H,.062*H,cuff=.90,pl=pl,fold=.005,th=.014,k=.06,h=.0098); c.addf(g,1450,lin(co),CLOTH,'skirt')
    def cut(p): y=p[:,1]; a=np.degrees(np.arctan2(p[:,0],p[:,2])); lo=np.interp(np.abs(a),[0,20,90,180],[.605,.61,.645,.585])*H; return np.maximum(np.maximum(lo-y,np.minimum(y-.745*H,.074-np.hypot(p[:,0],p[:,2]+.014))),np.minimum(.004+.10*np.clip(.72*H-y,0,1)-np.abs(p[:,0]),p[:,2]))
    f=layer(g,.017,cut,k=.008,h=.0082,bump=lambda p:.007*np.cos(np.arctan2(p[:,0],p[:,2])*12)*ss(.76*H-p[:,1],0,.12*H)); c.addf(f,800,lin(co)*.82,CLOTH,'cape')     # shoulder cape
    for y in(.57,.50,.43,.36): p=c.around(g,y*H,2,.0).reshape(3); c.button(p,(0,.05,1),.0145,lin('#8a6a3c'),LEATHER,'coat')
    yn=c.B['neck'][1]; sc=lin('#b88a35'); c.nring([(.098,yn-.022),(.132,yn-.002),(.134,yn+.026),(.108,yn+.046),(.074,yn+.026)],sc,WOOL,n=24,lean=-.20,rib=.02)
    p0=A(.045,yn-.020,c.B['neck'][2]+.125); t=np.linspace(0,1,6); pth=np.stack([p0[0]+.012*np.sin(t*3),p0[1]-.27*t,0*t],1); pth[:,2]=f.ray(np.stack([pth[:,0],pth[:,1],0*t+.45],1),(0,0,-1),.5)[:,2]+.014; pth[:,2]=np.maximum(pth[:,2],pth[:,2].max()-.05*t); pth[0,2]=max(pth[0,2],c.B['neck'][2]+.122); w=.034; G=np.stack([pth-A(w,0,.008),pth-A(w*.4,0,-.004),pth+A(w*.4,0,.004),pth+A(w,0,-.006)],1); c.add(sheet(G,.014),sc,WOOL,'body',sway=0)
    for i in range(6): x=-w+w*2*(i+.5)/6; b=pth[-1]+A(x,.004,0); c.add(tube(np.array([b,b+A(.002*(i%2),-.022,.002),b+A(0,-.040,0)]),(lambda v:.0052*(1-.4*v)),4),sc,WOOL,'body',sway=.3)
    l=c.legs(.050*H,.044*H,.026*H,.07*H,top=.27*H); c.addf(l,180,lin('#2b2a2e'),CLOTH,'leg'); c.shoes(.10*H,.042*H,'#241a16',LEATHER,wd=.037,ln_=.085,target=270,toe=1.05); c.hand(sk,1.10); return c
def sailor():
    c=Ch('sailor',1.76,5.6,.165,neck=.045,lx=.050*1.76,hipY=.485); H=c.H; sk='#c98f68'
    c.head(sk,w=.99,jw=1.10,jh=1.0,ch=(.105,.080),cz=.012,nr=.050,nb=.030,nz=.008,ny=.0,cheek=.092,cy=.015,brow=.032,R=.092,ex=.150,ey=.50,Eu=30,El=26,tilt=0,old=.2,iris='#5a3516',lash=.012,mw=.122,my=.215,smile0=.028,neckr=.155,blush=.6,shade=.06,sock=.7,target=2050)
    hc='#3a2114'; c.brows(hc,r=.025,y=-.002,arch=.018,x0=.055,x1=.248,n=3); P=[]; el=lambda a:np.interp(a,[0,30,55,72,88,104,140,180],[46,44,32,4,8,-10,-26,-30]); rg=np.random.default_rng(9)
    for az in np.linspace(-92,92,19):                       # close-cropped beard along the jaw
        t=abs(az)/92; a=c.hs(az,-2-49*(1-t)**.75,-.002).reshape(3); q=np.linspace(0,1,3); L=.115*(1-.35*t); P.append((np.stack([a[0]*(1-.10*q),a[1]-L*q,a[2]-.045*q],1),lambda v:.024*(1-.5*v)))
    for sg in(1,-1):
        P.append((np.array([[.008*sg,.300,.372],[.060*sg,.292,.362],[.120*sg,.262,.322],[.150*sg,.200,.285],[.150*sg,.145,.255]]),lambda v:.021))
        for a0,e0,a1,e1 in((4,50,26,40),(14,54,44,34),(24,54,58,20),(64,30,74,4),(80,26,90,6),(100,24,104,-10),(118,20,120,-20),(138,16,140,-26),(160,14,162,-30),(176,10,178,-32)): t=np.linspace(0,1,4); P.append((c.hs((a0+(a1-a0)*t)*sg,e0+(e1-e0)*t,.018+.020*np.sin(t*2.8)),lambda v:.040*(1-.45*v**2)))
    c.hair(P,hc,k=.012,target=1100,base=beardbase(c,([0,18,34,60,88,100],[-51,-49,-33,-20,2,4]),.017,.03,scalp(c,el,.014)))
    wh=lin('#dedacf'); na=lin('#1c2e52'); tl=lambda a:35+9*np.cos(np.radians(a-14))    # flat round cap set at a tilt
    c.hat_shell([(lambda a:tl(a)-1,.014),(tl,.036),(lambda a:tl(a)+8,.040),(lambda a:tl(a)+9,.030)],na,CLOTH,n=26); c.hat_shell([(lambda a:tl(a)+7,.030),(lambda a:tl(a)+9,.060),(lambda a:tl(a)+12,.118),(lambda a:tl(a)+16,.135),(lambda a:tl(a)+21,.125),(66,.085),(78,.060),(89,.050)],wh,CLOTH,n=26)
    q=c.hs(150,tl(150)-1,.042).reshape(3)
    for dx in(-.03,.03): t=np.linspace(0,1,5); c.addh(tube(q+np.stack([dx*(1+t*.6)*.9,-.17*t,-.05*np.sin(t*2)-.01],1),.020,4,up=A(.4,0,-1),flat=.22),na,SILK,smile=None,sway=.4)
    pr=rows_y(H,(.43,.0,.116,.104),(.50,.0,.107,.091),(.57,.004,.104,.088),(.64,.008,.114,.092),(.70,.002,.116,.082),(.745,-.004,.100,.066),(.78,-.010,.058,.046),(.80,-.012,.040,.040))
    g=c.garment(pr,.455*H,.048*H,.042*H,.036*H,cuff=.93,fold=.0045,k=.05,th=.012,h=.0090,neck=(.075,.03)); c.addf(g,1050,wh,CLOTH,'coat'); cuffs(c,c.Lf*.78,.0370*H,.040,'#1c2e52',CLOTH,bulge=.005)
    def cl(p): y=p[:,1]; x=np.abs(p[:,0]); back=np.maximum(x-.135,.690*H-y); front=np.maximum(np.clip((y-.655*H)*.36,0,1)*1.0-x,np.maximum(x-(.030+np.clip((y-.655*H)*.95,0,1)),.655*H-y)); return np.maximum(np.where(p[:,2]<-.005,back,np.maximum(front,x-.135)),np.minimum(y-.755*H,.064-np.hypot(p[:,0],p[:,2]+.012)))
    f=layer(g,.011,cl,k=.004,h=.0072); c.addf(f,420,None,CLOTH,'chestneck',colfn=lambda P:np.tile(na,(len(P),1)))
    fg=Fld(lambda p:np.minimum(f.d(p),g.d(p)),g.lo,g.lo+(g.n-1)*g.h,g.h)
    for w_ in(.012,.022):                                   # two pale lines round the square collar
        xs=.135-w_; yb=.690*H+w_; path=np.array([(xs,.775*H,-.03),(xs,.735*H,-.09),(xs,yb+.02,-.12),(xs-.015,yb,-.12),(0,yb,-.13),(-xs+.015,yb,-.12),(-xs,yb+.02,-.12),(-xs,.735*H,-.09),(-xs,.775*H,-.03)]); c.strap(f,path,.0045,.002,wh,CLOTH,'chestneck',n=19,off=.0012)
    nk=lin('#a83a30'); q=fg.ray(A(0,.662*H,.4)[None],(0,0,-1),.5)[0]
    for sg in(1,-1): e=[(sg*.066,.772*H,.045),(sg*.052,.735*H,.09),(sg*.026,.695*H,.12),(sg*.003,.664*H,.13)]; c.strap(fg,e,.024,.007,nk,SILK,'chestneck',n=8,off=.003)
    c.tie(q+A(0,.004,.006),(0,.1,1),nk,SILK,'chestneck',r=.022,tail=.105,wd=.028,spread=.25)
    l=c.legs(.056*H,.042*H,.046*H,.035*H,bell=.012,fold=.0025,top=.50*H,th=.007); c.addf(l,420,na*.8,CLOTH,'leg'); c.shoes(.05*H,.028*H,'#120e0d',LEATHER,wd=.033,ln_=.083,target=220)
    # duffel bag slung on his back, hanging from a rope over the right shoulder
    ax=nrm(A(.42,1,.0)); ctr=A(-.02,.600*H,-.245); R_=frame(ax,(0,0,1)); L=.52; m=lathe([(1e-6,-L/2),(.085,-L/2+.004),(.108,-L/2+.03),(.116,-L*.2),(.120,L*.05),(.112,L*.27),(.075,L*.40),(.034,L*.45),(.040,L*.475),(.066,L*.53),(.058,L*.535),(1e-6,L*.50)],18,R_,ctr); n=m[1]; P_=m[0]; loc=(P_-ctr)@R_; th=np.arctan2(loc[:,0],loc[:,2]); k=(.006*np.sin(th*5+loc[:,1]*30)+.005*np.sin(th*9))*np.clip(np.hypot(loc[:,0],loc[:,2])/.1,0,1); c.add((P_+n*k[:,None],n,m[2],m[3]),lin('#8f8464'),CLOTH,'chest')
    for y_,r_ in((L*.445,.040),(-L/2+.035,.114)): c.add(tube(ctr+(np.stack([np.sin(np.arange(14)*np.pi/7),0*np.arange(14),np.cos(np.arange(14)*np.pi/7)],1)*r_+A(0,y_,0))@R_.T,.0085,5,closed=True),lin('#c4a873'),CLOTH,'chest')
    tp=ctr+R_@A(0,L*.445,.036); bt=ctr+R_@A(0,-L/2+.035,.112); s1=np.array([tp,(.115,.795*H,-.05),(.098,.790*H,.03),(.060,.70*H,.115),(-.02,.60*H,.125),(-.11,.52*H,.10),(-.165,.485*H,.0),bt]); k=np.linspace(0,1,len(s1)); t=np.linspace(0,1,24); r=np.stack([PchipInterpolator(k,s1[:,i])(t) for i in range(3)],1)
    for _ in range(5): d=f.d(r); d2=g.d(r); d=np.minimum(d,d2); r[2:-2]+=((np.where((f.d(r)<g.d(r))[:,None],f.g(r),g.g(r)))*np.clip(.010-d,0,.03)[:,None])[2:-2]
    for _ in range(5): d=g.d(r); a=(t>.18)&(t<.86); r[a]+=(g.g(r)*np.clip(.012-d,-.02,.02)[:,None])[a]
    d=f.d(r); r+=f.g(r)*np.clip(.010-d,0,.02)[:,None]; c.add(tube(r,.0085,5),lin('#c4a873'),CLOTH,'body')
    c.hand(sk,1.14); return c
ORDER='fisher granny bridge baker child clock flower ferry light sailor'.split()
def run(n):
    t=time.time(); c=globals()[n](); m=c.pack(); print(n,'tris',m['extra']['tris'],'verts',len(m['attrs']['position']),[(BN and len(q['F'])) for q in c.parts],round(time.time()-t,1),'s',flush=True); return m
NORM=('normal','aX','skinWeight','aBlink','aSmile')
def compact(m):
    """normalised integers for everything that does not need float32 (the loader turns them back into 0..1 / -1..1)"""
    a=m['attrs']; q=np.round(a['skinWeight']*255).astype(int); q[np.arange(len(q)),q.argmax(1)]+=255-q.sum(1); a['skinWeight']=q.astype(np.uint8); a['normal']=np.round(a['normal']*127).astype(np.int8); a['aX']=np.round(a['aX'].clip(0,1)*255).astype(np.uint8)
    for k in('aBlink','aSmile'): a[k]=np.round(a[k]*32767).astype(np.int16)
    return m
if __name__=='__main__':
    out=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','residents.bin'); names=sys.argv[2].split(',') if len(sys.argv)>2 else [n for n in ORDER if n in globals()]
    from multiprocessing import Pool
    with Pool(2) as p: ms=[compact(m) for m in p.map(run,names,chunksize=1)]
    meshpack.save(out,ms,dict(bones=BN,parents=PAR,materials='skin hair cloth metal eye leather velvet wool silk lip'.split(),uv='metres',order=names),norm=NORM)
