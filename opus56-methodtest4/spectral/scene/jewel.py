"""装身具と刺繍: ティアラ・首飾り・耳飾り・帯とブローチ・金糸刺繍。石はすべて実カットの分散媒質"""
import numpy as np
from scipy.spatial import cKDTree
from geolib import *
import gems
def fr(n,up=(0,1,0)):
    """石の座標系: 局所 +y を法線 n へ、局所 +z を下向きへ"""
    n=nrm(n);x=nrm(np.cross(np.asarray(up,float),n));z=np.cross(x,n);return np.stack([x,n,z],1)
class Surf:
    """静止姿勢の (方位角, 高さ) -> ポーズ後の位置・法線"""
    def __init__(s,P,N,R,zc=0.0,ka=0.10): s.P,s.N,s.zc,s.ka=P,N,zc,ka;s.t=cKDTree(s.key(np.arctan2(R[:,0],R[:,2]-zc),R[:,1]))
    def key(s,a,y): return np.column_stack([np.sin(a)*s.ka,np.cos(a)*s.ka,np.broadcast_to(y,np.shape(a))])
    def __call__(s,a,y,off=0.0,k=6):
        a=np.atleast_1d(np.asarray(a,float));d,i=s.t.query(s.key(a,np.asarray(y,float)),k=k);w=1/(d+3e-4)**2;w/=w.sum(1,keepdims=True);P=(s.P[i]*w[...,None]).sum(1);N=nrm((s.N[i]*w[...,None]).sum(1));return P+N*np.reshape(off,(-1,1)) if np.ndim(off) else P+N*off,N
class Kit:
    def __init__(s): s.gold=[];s.stones={}
    def stone(s,mat,geo,c,n,r,up=(0,1,0),prong=4,collar=True,lift=0.55):
        n=nrm(n);M=fr(n,up);c=np.asarray(c,float)+n*r*lift;s.stones.setdefault(mat,[]).append(geo.flat().xf(M=M,scale=[r]*3,t=c))
        if collar:
            ext=np.abs(geo.P[:,[0,2]]).max(0)*r;t=np.linspace(0,2*np.pi,33);ring=c-n*r*0.16+np.outer(np.cos(t)*ext[0]*1.04,M[:,0])+np.outer(np.sin(t)*ext[1]*1.04,M[:,2]);s.gold.append(tube(ring,r*0.13,6,cap=False))
            for k in range(prong): a=2*np.pi*(k+.5)/prong;e=M[:,0]*np.cos(a)*ext[0]*1.02+M[:,2]*np.sin(a)*ext[1]*1.02;s.gold.append(tube(np.array([c+e-n*r*0.55,c+e-n*r*0.1,c+e+n*r*0.14,c+e*0.90+n*r*0.22]),r*0.10,5))
    def flush(s,sc,put,pre):
        if s.gold: sc.mesh(pre+'_au',put(join([Mesh(m.P,m.F,m.N) for m in s.gold])),'goldj')
        for k,v in s.stones.items(): sc.mesh(pre+'_'+k,put(join([Mesh(m.P,m.F) for m in v])),k,flat=True)
def spiral(c,r,a0,turn,n=40,k=1.0,sq=1.0):
    t=np.linspace(0,1,n);a=np.radians(a0)+np.radians(turn)*t;q=r*(1-0.88*t**k);return np.stack([c[0]+q*np.cos(a),c[1]+q*np.sin(a)*sq],1)
def bez(p,n=24):
    p=np.asarray(p,float);return spline(p,n)
def leaf(c,ang,l,w,n=11):
    """葉形の輪郭(閉曲線)と中脈"""
    t=np.linspace(0,1,n);h=w*np.sin(np.pi*t**0.8)*0.5;u=np.array([np.cos(np.radians(ang)),np.sin(np.radians(ang))]);v=np.array([-u[1],u[0]]);A=np.outer(t*l,u)+np.outer(h,v);B=np.outer(t*l,u)-np.outer(h,v);return np.asarray(c)+np.vstack([A,B[::-1][1:]])
def materials(s):
    s.mat('goldj',type='cond',n='n_au',k='k_au',rough=0.13);s.mat('diaj',type='diel',n='diamond',clear=1);s.mat('sapj',type='diel',n='corundum',abs='a_sapphire',absscale=1.5,clear=1);s.mat('pearl',type='princ',lch=(0.92,0.018,70),rough=0.22,f0=0.06,sheen=0.1,sheenlch=(0.9,0.03,330))
    s.mat('thread',type='cond',n='n_au',k='k_au',rough=0.34);s.mat('sash',type='princ',lch=(0.52,0.115,300),rough=0.42,ry=0.26,f0=0.055,spec=(0.92,0.03,300),sheen=0.15,sheenlch=(0.8,0.08,300))
def build(s,info,put,bo,Rb,sk,skn):
    """bo: 身頃メッシュ, Rb: 静止座標, sk: スカート格子メッシュ, skn=(nu,nv)"""
    materials(s);rng=np.random.default_rng(21);b=info['b'];br=gems.brilliant(ng=32);ov=gems.brilliant(sx=0.80,sy=1.0,ng=32);dr=gems.rose_drop(8)
    # ---------- ティアラ(髪の上に載る) ----------
    K=Kit();Hm=b.M['head'];Rh=Hm[:3,:3];hc=Rh@np.array([0,1.600,0.012])+Hm[:3,3];S=info['skinP'];Rk=info['skinR'];use=(Rk[:,1]>1.60);D=nrm(S[use]-hc);Rr=np.linalg.norm(S[use]-hc,axis=1);T=cKDTree(D);F0=nrm(np.array([0,0.80,0.52]));ex=np.array([1.,0,0])
    H=info.get('hair')
    def base(ph,off=0.0135):
        ph=np.atleast_1d(np.radians(ph));d=nrm(np.cos(ph)[:,None]*F0+np.sin(ph)[:,None]*ex-np.array([0,0,0.22])*(np.sin(ph)**2)[:,None])@Rh.T;q,i=T.query(d,k=6);r=Rr[i].mean(1);return hc+d*(r+off)[:,None],d
    ph=np.linspace(-78,78,181);P,Dn=base(ph)
    for _ in range(60): P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
    upv=nrm(Rh@np.array([0,0.93,0.05]));tan=nrm(np.gradient(P,axis=0));U=nrm(upv-tan*(tan@upv)[:,None]);O=nrm(np.cross(tan,U));O*=np.sign((O*(P-hc)).sum(1))[:,None]
    at=lambda p,h=0,o=0:np.array([np.interp(p,ph,(P+U*h+O*o)[:,k]) for k in range(3)]);vec=lambda A,p:nrm(np.array([np.interp(p,ph,A[:,k]) for k in range(3)]))
    env=lambda p:0.012+0.036*np.exp(-(p/27.0)**2)+0.006*np.exp(-((abs(p)-44)/9)**2)
    K.gold+=[tube(P,0.00115,8),tube(P+U*0.0060,0.00095,8)]
    for p in np.arange(-72,72.1,4.0): K.stone('diaj',br,at(p,0.0030),vec(O,p),0.0021,up=vec(U,p),lift=0.35,collar=False)
    cs=np.arange(-60,60.1,12.0)      # 主アーチの中心
    path=lambda q:np.array([at(p,h,0.0004) for p,h in q])
    for p in cs:
        h=env(p);w=6.0;c='sapj' if abs(p)<1 else 'diaj'
        for sg in (-1,1):
            t=np.linspace(0,1,22);x=p+sg*w*(1-t)**0.8*(1+0.25*np.sin(np.pi*t));y=0.006+(h-0.006)*(t**1.35);K.gold.append(tube(path(zip(x,y)),np.linspace(0.00105,0.0006,22),7))
            q=spiral((0,0),1,90 if sg>0 else 90,sg*430,30);K.gold.append(tube(path([(p+sg*2.9+a*2.3,0.006+h*0.23+b_*h*0.16) for a,b_ in q]),np.linspace(0.0008,0.00045,30),6))
        r=0.0068 if abs(p)<1 else 0.0024+0.0026*h/0.048;K.stone(c,ov if abs(p)<1 else br,at(p,h*0.60 if abs(p)<1 else h*0.55),vec(O,p),r,up=vec(U,p),lift=0.3)
        K.gold.append(sphere(at(p,h+0.0012),0.0015,12,8));
        if abs(p)<1: K.stone('diaj',br,at(p,h+0.0052),vec(O,p),0.0036,up=vec(U,p),lift=0.2)
    for p in cs[:-1]+6.0: h=env(p)*0.55;K.gold.append(tube(path([(p,0.006),(p,h)]),0.0007,6));K.stones.setdefault('pearl',[]).append(sphere(at(p,h+0.0022),0.0024,16,10))
    pe=K.stones.pop('pearl');s.mesh('j_tpearl',put(join(pe)),'pearl');K.flush(s,put,'j_tiara')
    # ---------- 首飾り ----------
    K=Kit();m=Rk[:,1]>1.24;arm=np.abs(Rk[:,0])<0.15;m&=arm;Nn=Mesh(S,info['skinF']).smooth().N;ok=np.linalg.norm(Nn,axis=1)>0.5;m&=ok;zc=-0.012;sf=Surf(S[m],Nn[m],Rk[m],zc,0.07);a=np.linspace(-np.pi,np.pi,721)
    yn=lambda a,f,bk:bk+(f-bk)*(0.5+0.5*np.cos(a))**2.6;Q,N=sf(a,yn(a,1.322,1.396),0.0016);Q=np.stack([np.convolve(np.r_[Q[-12:-1,k],Q[:,k],Q[1:12,k]],np.ones(23)/23,'valid') for k in range(3)],1);K.gold.append(tube(Q,0.0007,6,cap=False));L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];c0=np.interp(0,a,L)
    P_=lambda l:np.array([np.interp(c0+l,L,Q[:,k]) for k in range(3)]);N_=lambda l:nrm(np.array([np.interp(c0+l,L,N[:,k]) for k in range(3)]));gz=np.array([0,1.,0])
    for k in range(-13,14):
        if k==0: continue
        l=k*0.0088;r=0.0034-0.0011*abs(k)/13;K.stone('diaj',br,P_(l),N_(l),r,lift=0.55)
        if abs(k) in (3,6): q=P_(l)+N_(l)*0.001-gz*0.0085;K.gold.append(tube([P_(l),q],0.0005,5));K.stone('sapj',dr if False else ov,q-gz*0.0035,N_(l),0.0044,lift=0.45)
    c=P_(0)+N_(0)*0.0012;K.stone('diaj',br,c,N_(0),0.0046);K.gold.append(tube([c,c-gz*0.008+N_(0)*0.0015],0.0006,5));pq,pn=sf([0.0],1.322-0.0170,0.0022);N0=pn[0];pc=pq[0]+N0*0.002;K.stone('sapj',ov,pq[0],N0,0.0100,lift=0.42,prong=6)
    M=fr(N0)
    for k in range(16): t=2*np.pi*k/16;K.stone('diaj',br,pc+M[:,0]*np.cos(t)*0.0106+M[:,2]*np.sin(t)*0.0126-N0*0.0005,N0,0.0016,collar=False,lift=0.3)
    t=np.linspace(0,2*np.pi,49);K.gold.append(tube(pc+np.outer(np.cos(t)*0.0106,M[:,0])+np.outer(np.sin(t)*0.0126,M[:,2])-N0*0.0008,0.0012,7,cap=False));info['pendant']=info['w'](pc);K.flush(s,put,'j_neck')
    # ---------- 耳飾り ----------
    K=Kit()
    for sg in (-1,):      # 左耳は前へ流した髪の内側に隠れるため右耳のみ
        e=(np.sign(Rk[:,0])==sg)&(np.abs(Rk[:,0])>0.062)&(Rk[:,1]<1.525)&(Rk[:,1]>1.49)&(Rk[:,2]>-0.02)&(Rk[:,2]<0.03);q=S[e]
        if len(q)==0: print('耳たぶ無し');continue
        lo=q[q[:,1].argsort()[:12]].mean(0)+np.array([sg*0.001,0.0025,0.001]);n=nrm(np.array([sg*0.75,0,0.66]));K.stone('diaj',br,lo+n*0.003,n,0.0030);K.gold.append(tube([lo+n*0.003,lo+n*0.003-gz*0.013],0.0005,5));K.stones.setdefault('sapj',[]).append(dr.flat().xf(scale=[0.0042]*3,t=lo+n*0.003-gz*0.0215));K.stone('diaj',br,lo+n*0.0035-gz*0.0085,n,0.0019);info['ear%+d'%sg]=info['w'](lo)
    K.flush(s,put,'j_ear')
    # ---------- 身頃の刺繍・帯・ブローチ ----------
    zb=0.02;sb=Surf(bo.P,bo.N,Rb,zb,0.12);K=Kit();TH=[];PE=[];CF=[]
    def onb(q,off=0.0009): q=np.asarray(q);return sb(q[:,0]/0.118,q[:,1],off)[0]      # q=(弧長, 静止高さ)
    y0=1.088
    for sg in (-1,1):
        f=lambda q:np.asarray(q)*[sg,1]
        st=[bez([(0.004,y0),(0.010,1.125),(0.030,1.150),(0.040,1.185),(0.030,1.215)],50),bez([(0.004,y0),(0.030,1.105),(0.060,1.112),(0.078,1.140),(0.074,1.175)],50),bez([(0.030,1.150),(0.055,1.160),(0.066,1.185),(0.058,1.212)],36)]
        st+=[spiral((0.022,1.215),0.0080,0,430),spiral((0.064,1.178),0.0100,0,450),spiral((0.050,1.212),0.0080,0,430),spiral((0.021,1.128),0.0085,200,-400),spiral((0.050,1.126),0.0090,250,-410)]
        for c,a_,l in [((0.010,1.120),60,.020),((0.026,1.146),120,.022),((0.038,1.176),20,.020),((0.038,1.168),150,.016),((0.040,1.108),-20,.018),((0.066,1.118),10,.020),((0.078,1.145),60,.022),((0.060,1.172),40,.016),((0.030,1.106),70,.014),((0.079,1.168),110,.018)]: st.append(leaf(c,a_,l,l*0.46))
        TH+=[tube(onb(f(q)),0.00062,6) for q in st]
        for c in [(0.022,1.215),(0.064,1.178),(0.050,1.212),(0.021,1.128),(0.050,1.126),(0.086,1.170),(0.047,1.186)]: PE.append(sphere(onb([np.array(c)*[sg,1]],0.0016)[0],0.0017,12,8))
    for y in np.linspace(1.100,1.215,9): PE.append(sphere(onb([(0,y)],0.0018)[0],0.0021,14,9))
    a=np.linspace(-np.pi,np.pi,361)
    def band(Ux,V):
        th=(Ux.ravel()*2-1)*np.pi;v=V.ravel();y=1.030+0.062*v+0.010*np.cos(th)*(v-0.3);q,_=sb(th,np.clip(y,1.0245,1.3),0.0045+0.0012*np.cos(v*2*np.pi*3.5+0.6*np.sin(3*th))+0.0015*np.sin(np.pi*v));dn=np.clip(0.18-v,0,1)/0.18;q=q-np.outer(dn,[0,0.016,0])+nrm((q-bo.P.mean(0))*[1,0,1])*(dn*0.0085)[:,None];return q.reshape(Ux.shape+(3,))
    m_=grid(360,40,band);m_.N=None;P2=m_.P.reshape(361,41,3);
    for _ in range(3): P2[1:-1]=(P2[:-2]+2*P2[1:-1]+P2[2:])/4
    m_=grid(360,40,lambda A,B_:P2);m_.N*=np.sign((m_.N*(m_.P-m_.P.mean(0))*[1,0,1]).sum(1).mean());s.mesh('j_sash',put(m_),'sash')
    for v in (0.0,1.0): e=P2[:,0 if v==0 else -1];TH.append(tube(e,0.0013,7,cap=False))
    bc,bn=sb([0.0],1.064,0.0075);bc,bn=bc[0],bn[0];K.stone('sapj',ov,bc,bn,0.0125,prong=8,lift=0.35);M=fr(bn);t=np.linspace(0,2*np.pi,49);K.gold.append(tube(bc+np.outer(np.cos(t)*0.0135,M[:,0])+np.outer(np.sin(t)*0.0163,M[:,2]),0.0018,8,cap=False))
    for k in range(14): t=2*np.pi*k/14;K.stone('diaj',br,bc+M[:,0]*np.cos(t)*0.0150+M[:,2]*np.sin(t)*0.0178,bn,0.0025,collar=False,lift=0.35)
    for sg in (-1,1):
        for k in range(3): c=bc+M[:,0]*sg*(0.0215+0.0085*k)-bn*0.0006*k;K.stone('diaj',br,c,bn,0.0036-0.0007*k)
    K.flush(s,put,'j_waist')
    for a0,a1,r in info.get('cuffs',[]):
        z=nrm(a1);x=nrm(np.cross(z,[0,0,1.]));y=np.cross(z,x);t=np.linspace(0,2*np.pi,97);TH+=[tube(a0+z*h+(np.outer(np.cos(t),x)+np.outer(np.sin(t),y))*r,q,8,cap=False) for h,q in ((-0.007,0.0013),(0.007,0.0013))];CF.append(grid(96,8,lambda U,V:a0+z*(V[...,None]-0.5)*0.014+(np.cos(2*np.pi*U)[...,None]*x+np.sin(2*np.pi*U)[...,None]*y)*(r+0.0012*np.sin(np.pi*V))[...,None]))
    if CF: s.mesh('j_cuff',put(join(CF)),'sash')
    # ---------- スカート裾の金糸刺繍 ----------
    nu,nv=skn;G=sk.P.reshape(nv+1,nu+1,3);GN=sk.N.reshape(nv+1,nu+1,3);from scipy.ndimage import map_coordinates
    def ons(u,h,off=0.0012):
        """u: 周(0..1), h: 裾からの高さ[m]"""
        v=(1-np.asarray(h)/1.13)*nv;U=np.mod(np.asarray(u),1)*nu;f=lambda A:np.stack([map_coordinates(A[...,k],[v,U],order=1,mode='nearest') for k in range(3)],-1);n=nrm(f(GN));return f(G)+n*off
    rep=22;wd=5.3/rep;WT=[]
    for i in range(rep):
        X=lambda q:ons((i+np.asarray(q)[:,0]/wd)/rep,np.asarray(q)[:,1]);w2=wd/2
        q=[bez([(0,0.052),(0.035,0.090),(0.085,0.108),(w2,0.078),(w2+0.035,0.052),(w2+0.085,0.062),(wd,0.052)],90),spiral((0.050,0.062),0.026,130,-520,60),spiral((w2+0.060,0.100),0.030,230,520,60),spiral((w2-0.012,0.128),0.018,-60,430,44),bez([(0.085,0.108),(0.100,0.135),(0.104,0.165),(0.092,0.190)],24),spiral((0.080,0.190),0.012,0,420,36)]
        for c,a_,l in [((0.020,0.078),110,.034),((0.055,0.100),75,.040),((0.080,0.107),20,.034),((0.100,0.150),30,.034),((0.102,0.165),150,.030),((w2+0.020,0.058),-30,.026),((w2+0.030,0.056),40,.030),((w2+0.072,0.062),-35,.024),((w2+0.095,0.060),70,.036),((0.093,0.190),95,.034)]: q.append(leaf(c,a_,l,l*0.44))
        WT+=[tube(X(np.clip(c,[-9,0.004],[9,0.5])),0.00115,5) for c in q]
        for c,r in [((0.050,0.062),.0032),((w2+0.060,0.100),.0036),((w2-0.012,0.128),.0028),((0.080,0.190),.0024),((0.0,0.036),.0026),((w2,0.040),.0026)]: PE.append(sphere(X([c])[0],r,12,8))
    for h,r in ((0.018,0.0018),(0.026,0.0012)): WT.append(tube(ons(np.linspace(0,1,2400),np.full(2400,h)),r,6,cap=False))
    # 散らし: 上へ行くほど疎になる小粒の石と金のビーズ
    n=900;u=rng.random(n);h=0.21+0.80*rng.beta(1.0,2.6,n);X=ons(u,h,0.0016);n2=ons(u,h,1.0016)-X;K=Kit()
    for k in range(n):
        if k%3==0: K.stone('diaj',br,X[k],n2[k],0.0030,collar=False,lift=0.2);K.gold.append(tube(X[k]+0.0033*(np.outer(np.cos(np.linspace(0,2*np.pi,13)),fr(n2[k])[:,0])+np.outer(np.sin(np.linspace(0,2*np.pi,13)),fr(n2[k])[:,2])),0.0006,5,cap=False))
        else: WT.append(sphere(X[k],0.0014,8,6))
    K.flush(s,put,'j_skirt');s.mesh('j_thread',put(join([Mesh(m.P,m.F,m.N) for m in TH+WT])),'thread');s.mesh('j_pearl',put(join(PE)),'pearl')
