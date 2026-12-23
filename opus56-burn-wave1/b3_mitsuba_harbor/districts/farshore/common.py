"""遠岸区画の共有部品: 道の割り付け、低面数の灯り、小物の複製元。"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import json
import numpy as np
from core.mb import *
from core import out as O, terrain as T, grammar as G, snow as S, scatter as SC, trees as TR, sdf as D, native as nt
LQ=O.Out.light_quad;LM=O.Out.light_mesh;LS=O.Out.light_sphere
CASTLE=(50.,866.);PLAZA=(-62.,787.)
_HG=None
def H(x,y):
    """遠岸の地形高さ(1m格子の表を双一次補間。少数点の呼び出しが多いので表引きにする)"""
    global _HG
    x=np.asarray(x,float);y=np.asarray(y,float)
    if _HG is None:
        X,Y=np.meshgrid(np.arange(-470,371.),np.arange(630,1161.));_HG=T.height(X,Y)
    if x.size and (x.min()<-470 or x.max()>370 or y.min()<630 or y.max()>1160): return T.height(x,y)
    from scipy.ndimage import map_coordinates
    return map_coordinates(_HG,[np.atleast_1d(y-630),np.atleast_1d(x+470)],order=1,mode='nearest').reshape(np.broadcast(x,y).shape)
def h1(x,y): return float(H(x,y))
def normal1(x,y): return nrm(np.array([h1(x-1,y)-h1(x+1,y),h1(x,y-1)-h1(x,y+1),2.]))
def ball(c,r,n=6,k=4):
    m=MB();m.sphere(c,r,'x',n,k);return m
def snowed(m,depth=.18,res=.12,**k):
    """build 済み + 積雪"""
    b=m.build() if hasattr(m,'build') else m;c=S.cap(b,depth=depth,res=res,**k);f=MB();f.add(b);f.add(c);return f.build()
def fan(m,P,mat,**k): m.poly(np.asarray(P,float),mat,**k)
def lights_filter(L,back=.35,maxn=None):
    """遠岸では北向き(裏)の窓灯りの多くは見えない: 点灯確率を落として灯り数を節約"""
    o=[]
    for l in L:
        if l['kind']=='mesh':
            V,F=l['V'],l['F'];n=np.cross(V[F[0,1]]-V[F[0,0]],V[F[0,2]]-V[F[0,0]])
            if n[1]>.7*np.linalg.norm(n): l=dict(l,p=l['p']*back)
            if l['spd'] in('oil','tungsten') and l['L']<60: l=dict(l,spd='window' if l['spd']=='tungsten' else 'window_dim')
        o.append(l)
    return o
def road_lines(d,xr=(-420,330),yr=(655,1130)):
    """遠岸側の等距離線。向きは必ず『左=内陸』にそろえる"""
    o=[]
    for q in T.iso_road(d,step=3.,xr=xr,yr=yr):
        if len(q)<8: continue
        i=len(q)//2;t=nrm(q[i+1]-q[i-1]);n=np.array([-t[1],t[0]]);
        if T.coast_dist(*(q[i]+n*6))<T.coast_dist(*(q[i]-n*6)): q=q[::-1]
        # 角を丸める
        k=np.array([1,2,3,2,1.]);k/=k.sum();p=np.pad(q,((2,2),(0,0)),'edge');q=np.stack([np.convolve(p[:,j],k,'valid') for j in(0,1)],-1);o.append(q)
    return o
def resample(L,step):
    L=np.asarray(L,float);s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(L[:,:2],axis=0),axis=1))]);n=max(2,int(s[-1]/step)+1);t=np.linspace(0,s[-1],n);return np.stack([np.interp(t,s,L[:,j]) for j in range(L.shape[1])],-1),t
def tangents(P): t=nrm(np.gradient(P[:,:2],axis=0));return t,np.stack([-t[:,1],t[:,0]],-1)
class Raster:
    """占有格子(0.4m)。SC.Occupancy と同じ呼び方で、件数に依らず一定時間"""
    def __init__(s,x0=-460,x1=360,y0=640,y1=1150,r=.4): s.x0,s.y0,s.r=x0,y0,r;s.m=np.zeros((int((y1-y0)/r),int((x1-x0)/r)),bool)
    def _k(s,q,m=0.):
        q=np.asarray(q,float)
        if m: c=q.mean(0);d=q-c;q=c+d*(1+m/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),.1))
        g=(q-[s.x0,s.y0])/s.r;a=np.floor(g.min(0)).astype(int);b=np.ceil(g.max(0)).astype(int)+1
        if (a<0).any() or b[0]>s.m.shape[1] or b[1]>s.m.shape[0]: return None,None
        X,Y=np.meshgrid(np.arange(a[0],b[0])+.5,np.arange(a[1],b[1])+.5);k=np.ones(X.shape,bool);n=len(g);ar=np.sum(g[:,0]*np.roll(g[:,1],-1)-np.roll(g[:,0],-1)*g[:,1]);sg=1 if ar>0 else -1
        for i in range(n): e=g[(i+1)%n]-g[i];k&=sg*(e[0]*(Y-g[i,1])-e[1]*(X-g[i,0]))>=-.35*np.hypot(*e)
        return (slice(a[1],b[1]),slice(a[0],b[0])),k
    def free(s,q,m=0.):
        w,k=s._k(q,m);return False if w is None else not (s.m[w]&k).any()
    def add(s,q):
        w,k=s._k(q)
        if w is not None: s.m[w]|=k
def road_z(d,p):
    from scipy.ndimage import gaussian_filter1d
    return gaussian_filter1d(H(p[:,0],p[:,1]),3,mode='nearest')+.10
def on_road(x,d,off=0.):
    """道 d の、東西位置 x に最も近い点から山側へ off(m) の枠(局所 +Y=山側)と、その道の路面高さ"""
    best=None
    for q in road_lines(d):
        p,s=resample(q,2.2);t,n=tangents(p);z=road_z(d,p);i=int(np.argmin(np.abs(p[:,0]-x)))
        if best is None or abs(p[i,0]-x)<best[0]: best=(abs(p[i,0]-x),trans(p[i,0]+n[i,0]*off,p[i,1]+n[i,1]*off,z[i])@rotz(np.degrees(np.arctan2(n[i,1],n[i,0]))-90),z[i])
    return best[1],float(best[2])
def quad_at(M,w,d,m=.5): return xf(np.array([(-w/2-m,-m,0),(w/2+m,-m,0),(w/2+m,d+m,0),(-w/2-m,d+m,0)]),M)[:,:2]
CHURCH=dict(x=-138,d=82.,off=4.4,w=31,dp=12.5);CHAPEL=dict(x=-252,d=59.5,off=4.2,w=16,dp=9.);CHURCH2=dict(x=186,d=82.,off=4.4,w=24,dp=11.);RES=[CHURCH,CHAPEL,CHURCH2]
COURT=dict(x=-62,d=8.5,off=5.2,w=35,dp=21.)   # 岸に開いた下の広場(市庁舎への眺めを通す)
def res_quads(): return [quad_at(on_road(COURT['x'],COURT['d'],COURT['off'])[0],COURT['w'],COURT['dp'],0.)]+[quad_at(on_road(r['x'],r['d'],r['off'])[0],r['w'],r['dp'],1.) for r in RES]

class Clash:
    """建物どうしの厳密な重なり検査(分離軸)。壁の矩形は重なり0、付属物まで含む外接箱は相手の壁へ slack まで許す"""
    def __init__(s,lib):
        s.B={};s.W=[];s.X=[];s.C=[]
        fix=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/clash_boxes.json'))   # 当たり判定の箱は固定値: 屋根雪や小屋の小さな変更で町並みの配置が変わらないように
        if set(lib)<=set(fix): s.B={n:np.array(fix[n]) for n in lib};return
        for n,v in lib.items():
            V=(v[1][0] if isinstance(v[1],tuple) else v[1])['V'];k=(V[:,2]>1.)&(V[:,2]<2.5);s.B[n]=np.percentile(V[k][:,:2],[2,98],axis=0) if k.sum()>8 else np.array([[-1,-1],[1,1.]])
    @staticmethod
    def pen(A,B):
        m=1e9
        for P in(A,B):
            e=np.roll(P,-1,0)-P;n=np.stack([-e[:,1],e[:,0]],-1);n/=np.linalg.norm(n,axis=1,keepdims=True);a=A@n.T;b=B@n.T;m=min(m,(np.minimum(a.max(0),b.max(0))-np.maximum(a.min(0),b.min(0))).min())
            if m<=0: return 0.
        return m
    def quads(s,n,x,y,yaw,w,dp,sc=1.):
        a=np.radians(yaw);R=np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])*sc;(x0,y0),(x1,y1)=s.B[n];X=np.array([[x0,y0],[x1,y0],[x1,y1],[x0,y1]])   # 原点は正面中央、奥行きは +Y
        W=np.array([[-w/2,0],[w/2,0],[w/2,dp],[-w/2,dp]]);return W@R+[x,y],X@R+[x,y]
    def hit(s,n,x,y,yaw,w,dp,sc=1.,slack=.45):
        W,X=s.quads(n,x,y,yaw,w,dp,sc)
        if len(s.C):
            for i in np.nonzero(np.hypot(*(np.array(s.C)-W.mean(0)).T)<34)[0]:
                if s.pen(W,s.W[i])>0 or s.pen(X,s.X[i])>min(slack,.30): return True
        return False
    def add(s,n,x,y,yaw,w,dp,sc=1.): s.raw(*s.quads(n,x,y,yaw,w,dp,sc))
    def raw(s,W,X): s.W.append(W);s.X.append(X);s.C.append(np.mean(W,0))
    def inside(s,x,y,m=.5):
        """点が建物(付属物込み)の中か"""
        p=np.array([x,y]);C=np.array(s.C)
        for i in np.nonzero(np.hypot(*(C-p).T)<20)[0]:
            Q=s.X[i];e=np.roll(Q,-1,0)-Q;o=p-Q;c=(e[:,0]*o[:,1]-e[:,1]*o[:,0])/np.linalg.norm(e,axis=1)
            if (c>-m).all() or (c<m).all(): return True
        return False

def cliffs(P,Z,mask,seed,cells=((9.,1.),(3.6,.6)),crack=(2.2,.8),tilt=.10,warp=.9,jump=.42):
    """高さ場の急な所を、縦の割れ目で区切られた岩柱の集まり(2段のボロノイ)へ置き換える。
    柱ごとに頂が平らなので、壁は垂直の大きな面、頂は雪の棚になる。mask=0 の所は元のまま"""
    from scipy.spatial import cKDTree
    from scipy.ndimage import map_coordinates
    rg=np.random.default_rng(seed);x0,y0=P[0,0];dx=P[0,1,0]-P[0,0,0];dy=P[1,0,1]-P[0,0,1];at=lambda G,q:map_coordinates(G,[(q[:,1]-y0)/dy,(q[:,0]-x0)/dx],order=1,mode='nearest')
    W=np.stack([nt.fbm(P,1/7.,3,seed=seed+1),nt.fbm(P,1/7.,3,seed=seed+2)],-1)*warp+P;q=W.reshape(-1,2);base=Z
    for lv,((c,k),cr) in enumerate(zip(cells,crack)):
        x1,y1=P[-1,-1];gx,gy=np.meshgrid(np.arange(x0-c,x1+c,c),np.arange(y0-c,y1+c,c*.86));gx=gx+(np.arange(gx.shape[0])%2)[:,None]*c/2;S_=np.stack([gx.ravel(),gy.ravel()],-1)+rg.uniform(-.40,.40,(gx.size,2))*c
        hs=at(base,S_)*k+at(Z,S_)*(1-k)+rg.uniform(-.5,.5,len(S_))*jump*c;t=rg.normal(0,tilt,(len(S_),2));d,i=cKDTree(S_).query(q,k=2);h=hs[i[:,0]]+((q-S_[i[:,0]])*t[i[:,0]]).sum(1)-cr*np.exp(-((d[:,1]-d[:,0])/(.055*c+.12))**2);base=h.reshape(Z.shape)
    return Z*(1-mask)+base*mask

def firm(rng,h=9.,snow=.16):
    """遠景用の樅: 枝先がぎざぎざの円錐を重ねて枝の間を葉で埋め、上面に雪"""
    m=MB(int(rng.integers(1<<30)));R=h*.25;m.cyl((0,0,-.4),(0,0,h*.3),h*.018,'bark',n=5);k=max(6,int(h*.95))
    for i in range(k):
        t=i/k;z0=h*(.07+.90*t);r=R*(1-t)**.85+.10;hh=h*1.9/k*(1-.35*t);n=22;a=np.linspace(0,2*np.pi,n,endpoint=False)+rng.uniform(0,6);j=np.where(np.arange(n)%2==0,1.,.62)*rng.uniform(.82,1.14,n);V=[np.stack([r*j*np.cos(a),r*j*np.sin(a),z0-.10*r*j*1.6+rng.normal(0,.03,n)*r],-1),np.stack([r*.5*np.cos(a),r*.5*np.sin(a),np.full(n,z0+hh*.42)],-1),np.stack([.03*np.cos(a),.03*np.sin(a),np.full(n,z0+hh)],-1)]
        V=np.stack(V,1);V=np.concatenate([V,V[:1]]);m.grid(V,'fir',smooth=False);u=V.copy();u[:,0]=u[:,0]*.93+u[:,1]*.07;u=u+np.array([0,0,snow*.55]);w=(np.arange(n+1)%4<2)
        for q in range(n):
            if w[q]: m.grid(u[q:q+2,:2],'snow_fine')
    return m.build()
def ss(a,b,x): t=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)

def bands(P,Z,mask,seed,S=8.5,cells=((5.2,.30),(2.1,.11)),wave=.55,ledge=.32,r0=.68,r1=.86,crack=.9):
    """高さ場を、等高線に沿って続く大きな崖の帯(高さSの立ち面)と雪の棚へ置き換える。
    ボロノイの柱ごとに立ち面の位置をずらすので、崖面に縦の割れ目と控え壁の凹凸が出る"""
    from scipy.spatial import cKDTree
    rg=np.random.default_rng(seed);W=(P+np.stack([nt.fbm(P,1/6.,3,seed=seed+1),nt.fbm(P,1/6.,3,seed=seed+2)],-1)*.8);q=W.reshape(-1,2);lo,hi=q.min(0),q.max(0);cl=np.zeros(Z.shape);cr=np.zeros(Z.shape)
    for c,a in cells:
        gx,gy=np.meshgrid(np.arange(lo[0]-c,hi[0]+c,c),np.arange(lo[1]-c,hi[1]+c,c*.86));gx=gx+(np.arange(gx.shape[0])%2)[:,None]*c/2;X=np.stack([gx.ravel(),gy.ravel()],-1)+rg.uniform(-.4,.4,(gx.size,2))*c;d,i=cKDTree(X).query(q,k=2)
        cl+=(rg.uniform(-.5,.5,len(X))[i[:,0]]*a*2).reshape(Z.shape);cr=np.maximum(cr,np.exp(-((d[:,1]-d[:,0])/(.05*c+.14))**2).reshape(Z.shape))
    w=wave*nt.fbm(P,1/30.,3,seed=seed+5)*S;k=(Z+w+cl*S)/S;fl=np.floor(k);fr=k-fl;t=np.clip((fr-r0)/(r1-r0),0,1);face=((fr>r0)&(fr<=1.)).astype(float)
    B=S*(fl+ledge*np.minimum(fr/r0,1.)+(1-ledge)*t*t*(3-2*t))-w-cl*S*.30-S*.42-crack*cr*face
    return Z*(1-mask)+B*mask

def trail(m,path,zf,w=.55,mat='farshore_rut',seed=0,berm=.13,lift=.05,fade=2.5,ruts=False):
    """踏み跡の帯: 幅が揺らぐ踏み固めた中央と、両脇へ押しのけた雪の縁。zf(P)=雪面の高さ。端は雪面へ潜る"""
    p,s=resample(np.asarray(path,float),.65);t,n=tangents(p);N=nt.fbm(np.stack([s,np.full(len(s),seed*7.3)],-1),1/2.2,3,seed=seed+3);W=w*(1+.55*N);p=p+n*(.25*w*nt.fbm(np.stack([s,np.full(len(s),seed*3.1+50)],-1),1/5.,2,seed=seed+4))[:,None];e=np.clip(np.minimum(s,s[-1]-s)/fade,0,1);z=zf(p)
    prof=[(-1,-.62,-.12),(-1,-.30,berm),(-1,-.04,.03),(0,0,-.01),(1,.04,.03),(1,.30,berm*.85),(1,.62,-.12)]
    if ruts: prof=[(-1,-.62,-.12),(-1,-.30,berm),(-1,0,.04),(-.78,0,.03),(-.63,0,-.03),(-.48,0,.04),(.48,0,.04),(.63,0,-.03),(.78,0,.03),(1,0,.04),(1,.30,berm*.85),(1,.62,-.12)]
    V=np.stack([np.concatenate([p+n*(a*W+b)[:,None],(z+lift*e-.22*(1-e)+c*e*(1+.5*N))[:,None]],1) for a,b,c in prof],1)[:,::-1]
    if ruts: [m.grid(V[:,i:j],q) for i,j,q in((0,3,'snow_fine'),(2,4,'farshore_road'),(3,6,mat),(5,7,'farshore_road'),(6,9,mat),(8,10,'farshore_road'),(9,12,'snow_fine'))]
    else: m.grid(V[:,:3],'snow_fine');m.grid(V[:,2:5],mat);m.grid(V[:,4:],'snow_fine')

def cols(P,seed,cells=((4.4,.55),(1.9,.28))):
    """岩柱: ボロノイの柱ごとの乱数(-1..1)と、柱の境の割れ目(0..1)"""
    from scipy.spatial import cKDTree
    rg=np.random.default_rng(seed);q=(P+np.stack([nt.fbm(P,1/6.,3,seed=seed+1),nt.fbm(P,1/6.,3,seed=seed+2)],-1)*.8).reshape(-1,2);lo,hi=q.min(0),q.max(0);cl=np.zeros(P.shape[:-1]);cr=np.zeros(P.shape[:-1])
    for c,a in cells:
        gx,gy=np.meshgrid(np.arange(lo[0]-c,hi[0]+c,c),np.arange(lo[1]-c,hi[1]+c,c*.86));X=np.stack([gx.ravel(),gy.ravel()],-1)+rg.uniform(-.45,.45,(gx.size,2))*c;d,i=cKDTree(X).query(q,k=2);cl+=(rg.uniform(-1,1,len(X))[i[:,0]]*a).reshape(cl.shape);cr=np.maximum(cr,np.exp(-((d[:,1]-d[:,0])/(.05*c+.14))**2).reshape(cl.shape))
    return cl,cr

def floe(seed,hh=.26):
    """流氷1枚: 角ばった不規則な板。縁は所々低く欠け、上面は風下へ流れる雪の筋と氷の地肌がまだらに出る(監査E2-111)"""
    rg=np.random.default_rng(seed+4000);k=int(rg.integers(5,9));a=np.sort((np.arange(k)+rg.uniform(-.38,.38,k))*2*np.pi/k);r=rg.uniform(.58,1.22,k);P=np.stack([r*np.cos(a),r*np.sin(a)],-1);sx=rg.uniform(1.,1.75);P=P*[sx,1/sx**.5];n=32;Q=np.concatenate([P,P[:1]]);s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]);u=np.linspace(0,s[-1],n,endpoint=False);O=np.stack([np.interp(u,s,Q[:,j]) for j in(0,1)],-1);O=O*(1+.05*rg.normal(size=(n,1)));ce=O.mean(0)
    ch=np.interp(np.arange(n),np.arange(-1,n+2,3)[:12],rg.choice([.18,.45,.8,1.,1.15],12));rings=[(1.0,-.30,0),(1.03,-.03,0),(.985,.62,1),(.90,.92,1),(.68,1.,0),(.45,1.06,0),(.22,1.1,0),(.0,1.1,0)];V=[]
    for f,z,c in rings:
        p=ce+(O-ce)*f*(1+(.03*rg.normal(size=(n,1)) if .3<f<.95 else 0));zz=np.full(n,z*hh) if z<=0 else z*hh*(ch if c else .72+.28*ch)
        if z>.9: w=.55*p[:,0]+.84*p[:,1];zz=zz+.075*np.clip(np.sin(w*7.5+1.7*nt.fbm(p,1.1,2,seed=seed)+seed),0,1)**1.5+.03*nt.fbm(p,2.4,3,seed=seed+9)
        V.append(np.concatenate([p,zz[:,None]],1))
    V=np.stack(V,1);V=np.concatenate([V,V[:1]]);m=MB(seed);I=np.arange((n+1)*len(rings)).reshape(n+1,len(rings));q=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,4);F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);v=V.reshape(-1,3);c=v[F].mean(1);ring=np.tile(np.tile(np.arange(len(rings)-1),n),2);w=-.84*c[:,0]+.55*c[:,1];sn=(ring>2)&(nt.fbm(np.stack([w*2.6,(.55*c[:,0]+.84*c[:,1])*.9],-1),1.,3,seed=seed+30)>-.16)
    for k_,mt in((~sn,'farshore_ice'),(sn,'snow_fine')):
        if k_.any(): uq,iv=np.unique(F[k_],return_inverse=True);m.raw(v[uq],iv.reshape(-1,3),mt,uv=v[uq][:,:2],r=rg.random())
    return m.build()
def put_floe(o,rng,name,n,M,s,tilt=3.):
    """1枚置く。4枚に1枚は、小さい板が乗り上げて重なる"""
    o.place(f'{name}{rng.integers(n)}',M@rotz(rng.uniform(0,360))@rotx(rng.normal(0,tilt))@roty(rng.normal(0,tilt*.7))@scale(s,s,min(s,1.6)*rng.uniform(.75,1.35)))
    if rng.random()<.26: a=rng.uniform(0,360);o.place(f'{name}{rng.integers(n)}',M@rotz(a)@trans(.75*s,0,.20*min(s,1.6))@roty(rng.uniform(7,17)*rng.choice([-1,1]))@rotz(rng.uniform(0,360))@scale(.55*s,.55*s,min(s,1.6)*.8))
GL=dict(A=[(0,0,2,6),(2,6,4,0),(.8,2.2,3.2,2.2)],S=[(4,5,3,6),(3,6,1,6),(1,6,0,5),(0,5,0,4),(0,4,4,2),(4,2,4,1),(4,1,3,0),(3,0,1,0),(1,0,0,1)],T=[(0,6,4,6),(2,6,2,0)],R=[(0,0,0,6),(0,6,3,6),(3,6,4,5),(4,5,4,4),(4,4,3,3),(3,3,0,3),(1.8,3,4,0)],I=[(2,0,2,6)],D=[(0,0,0,6),(0,6,2.6,6),(2.6,6,4,4.4),(4,4.4,4,1.6),(4,1.6,2.6,0),(2.6,0,0,0)],N=[(0,0,0,6),(0,6,4,0),(4,0,4,6)],O=[(1,0,3,0),(3,0,4,1.4),(4,1.4,4,4.6),(4,4.6,3,6),(3,6,1,6),(1,6,0,4.6),(0,4.6,0,1.4),(0,1.4,1,0)],L=[(0,6,0,0),(0,0,4,0)],Y=[(0,6,2,3),(4,6,2,3),(2,3,2,0)],H=[(0,0,0,6),(4,0,4,6),(0,3,4,3)],E=[(0,0,0,6),(0,6,4,6),(0,3,3.2,3),(0,0,4,0)],F=[(0,0,0,6),(0,6,4,6),(0,3,3.2,3)],V=[(0,6,2,0),(2,0,4,6)],G=[(4,5,3,6),(3,6,1,6),(1,6,0,4.6),(0,4.6,0,1.4),(0,1.4,1,0),(1,0,3,0),(3,0,4,1.4),(4,1.4,4,2.8),(4,2.8,2.4,2.8)])
def lettering(m,M,text,h,mat='gold_paint',t=.03):
    """立体の切り文字(線分)。M の XZ 面、-Y 向き、中央揃え"""
    k=h/6;w=len(text)*5.6-1.6
    for i,ch in enumerate(text):
        for x0,z0,x1,z1 in GL[ch]:
            a=np.array([x0,z0]);b=np.array([x1,z1]);c=(a+b)/2;d=b-a;L=np.hypot(*d)+.8;m.box((0,0,0),(L*k,t,.95*k),mat,M=M@trans((i*5.6+c[0]-w/2)*k,-t/2,(c[1]-3)*k)@roty(-np.degrees(np.arctan2(d[1],d[0]))))
def stern(m,Ls,V,name,win=0,keel=1.2,mats=('wood_mid','wood_light'),bul=.7):
    """船尾: 横張りの板・船名・窓・舵・縁の雪(監査E2-115: 黒い板に見える船尾をなくす)"""
    x,y0,z=V[0,:,0],V[0,0,1],V[0,:,2];top=z[-1];hw=lambda q:float(np.interp(q,z,x));h=top/8 if top<2.4 else top/11;q=.12*top;i=0
    while q<top-.06: b=min(h*.92,top-.04-q);w=2*min(hw(q),hw(q+b))-.10;(m.box((0,y0-.03,q+b/2),(w,.08,b),mats[i%2]) if w>.3 else None);q+=h;i+=1
    m.box((0,y0-.10,.80*top),(2*hw(.80*top)*.80,.08,.20*top),'trim_dark');lettering(m,trans(0,y0-.15,.80*top),name,min(.135*top,2*hw(.8*top)*.70/len(name)*1.05))
    for i in range(win): xx=(i-(win-1)/2)*2*hw(.5*top)*.74/win;ww=min(.62,1.2*hw(.5*top)/win*.8);m.box((xx,y0-.09,.52*top),(ww+.18,.08,.20*top+.16),'trim_cream');Ls.append(LQ((xx-ww/2,y0-.15,.42*top),(xx+ww/2,y0-.15,.42*top),(xx+ww/2,y0-.15,.62*top),(xx-ww/2,y0-.15,.62*top),spd='window',L=11.*(1. if i%2 else .55),group=960+i));m.box((xx,y0-.17,.52*top),(.05,.03,.20*top),'trim_cream');m.box((xx,y0-.17,.53*top),(ww,.03,.04),'trim_cream')
    m.box((0,y0-.32,.10*top-keel/2),(.14,.62,.75*top+keel),'wood_dark',bevel=.03);[m.box((0,y0-.22,c),(.22,.5,.10),'iron') for c in(-.1,.34*top)];m.box((0,y0-.02,top+.05),(2*hw(top)+.06,.34,.13),'snow_fine',bevel=.05)
def rocksolid(x,y,Hh,keepz,sc,res,seed,flat=.95,depth=1.3,site=()):
    """岩の島・崖を立体として網目化(castle.solid と同じ考え方、尺度 sc)。戻り (岩 MB, 雪 MB)"""
    from scipy.ndimage import gaussian_filter,map_coordinates,minimum_filter,maximum_filter
    from scipy.spatial import cKDTree
    from skimage.measure import marching_cubes
    r=x[1]-x[0];X,Y=np.meshgrid(x,y);rg=np.random.default_rng(seed);Hs=gaussian_filter(Hh,1.2*sc/r);gy,gx=np.gradient(Hs,r);g=np.hypot(gx,gy);nx,ny=[-gaussian_filter(q/np.maximum(g,1e-3),.9*sc/r) for q in(gx,gy)];q=np.maximum(np.hypot(nx,ny),.3);nx/=q;ny/=q
    mk=gaussian_filter(ss(.70,1.5,g),.6*sc/r)
    for u,v,_ in site: mk*=ss(6.,10.,np.hypot(X-u,Y-v))
    S=lambda G,a,b:map_coordinates(G,[(b-y[0])/r,(a-x[0])/r],order=1,mode='nearest');th=rg.choice([1.3,2.4,3.6,5.2,7.0],70,p=[.16,.22,.28,.22,.12])*sc;gr=rg.uniform(-.25,.95,71).clip(0,1);zb=np.cumsum(th)-14*sc;KD=[]
    for i in range(70): c=float(np.clip(th[i]*rg.uniform(.9,1.9),2.6*sc,8.*sc));qx,qy=np.meshgrid(np.arange(x[0],x[-1]+c,c),np.arange(y[0],y[-1]+c,c));P=np.stack([qx.ravel(),qy.ravel()],-1)+rg.uniform(-.48,.48,(qx.size,2))*c;KD.append((cKDTree(P),sc*(rg.normal(0,.85,len(P)).clip(-1.5,1.6)*min(1.,.35+.15*c/sc)+rg.uniform(-.5,.6))))
    def f(P):
        a,b,z_=P.T;m=S(mk,a,b);o=np.zeros(len(P));k=np.flatnonzero(m>.02)
        if len(k):
            Q=P[k];wz=Q[:,2]+.16*Q[:,0]+.08*Q[:,1]+4.6*sc*nt.fbm(Q[:,:2],1/(26.*sc),3,seed=seed+1)+.8*sc*nt.fbm(Q,1/(5.*sc),3,seed=seed+2);L=np.clip(np.searchsorted(zb,wz),1,len(zb)-1);u_=zb[L]-wz<wz-zb[L-1];dz=np.where(u_,zb[L]-wz,wz-zb[L-1]);W2=Q[:,:2]+.7*sc*np.stack([nt.fbm(Q,1/(3.*sc),2,seed=seed+3),nt.fbm(Q,1/(3.*sc),2,seed=seed+4)],-1);v=np.zeros(len(k))
            for l in np.unique(L): j=L==l;D_,I_=KD[l][0].query(W2[j],k=2);v[j]=KD[l][1][I_[:,0]]-.6*sc*np.exp(-((D_[:,1]-D_[:,0])/(.42*sc))**2)
            o[k]=m[k]*(v-.85*sc*gr[np.where(u_,L,L-1).clip(0,70)]*np.exp(-(dz/(.34*sc))**2)+.55*sc*nt.fbm(Q,1/(2.2*sc),4,seed=seed+5))
        return z_-S(Hh,a-S(nx,a,b)*o,b-S(ny,a,b)*o)
    lo=np.array([x[0],y[0],keepz-.6]);hi=np.array([x[-1],y[-1],Hh.max()+3.]);n=np.ceil((hi-lo)/res).astype(int)+1;ax=[lo[i]+res*np.arange(n[i]) for i in range(3)];GX,GY=np.meshgrid(ax[0],ax[1],indexing='ij');sz=int(2*round(3.2*sc/r)+1);e=lambda G:S(G,GX.ravel(),GY.ravel()).reshape(GX.shape);mn,mx,h0=e(minimum_filter(Hh,sz)),e(maximum_filter(Hh,sz)),e(Hh);Z3=np.broadcast_to(ax[2],(*GX.shape,n[2]));G=(Z3-h0[...,None]).astype(np.float32);w=(Z3>mn[...,None]-res*2)&(Z3<mx[...,None]+res*2);i,j,k=np.nonzero(w);G[w]=f(np.stack([ax[0][i],ax[1][j],ax[2][k]],-1));G=np.clip(G,-2.6*res,2.6*res)
    V,F,_,_=marching_cubes(G,0.,spacing=(res,)*3);V=V+lo;fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);F=F[:,::-1] if fn[:,2].sum()<0 else F;F=F[V[F][:,:,2].max(1)>keepz];u,iv=np.unique(F,return_inverse=True);V=V[u];m=MB(seed);m.raw(V,iv.reshape(-1,3),'farshore_isle',uv=np.stack([V[:,0]+.35*V[:,1],V[:,2]+.45*V[:,1]],-1),r=.5)
    c=res*.95;A,B=np.meshgrid(np.arange(x[0]+c,x[-1]-c,c),np.arange(y[0]+c,y[-1]-c,c));up=G<0;ix=np.clip(np.round((A-lo[0])/res).astype(int),0,n[0]-1);iy=np.clip(np.round((B-lo[1])/res).astype(int),0,n[1]-1);col=G[ix,iy];kt=np.where((col<0).any(-1),n[2]-1-np.argmax((col<0)[...,::-1],-1),0);k1=np.minimum(kt+1,n[2]-1);ga=np.take_along_axis(col,kt[...,None],-1)[...,0];gb=np.take_along_axis(col,k1[...,None],-1)[...,0];ZT=ax[2][kt]+res*np.clip(-ga/np.maximum(gb-ga,1e-3),0,1)
    sl=np.minimum(np.hypot(*np.gradient(ZT,c)),1.15*np.hypot(*np.gradient(gaussian_filter(ZT,.9*sc/c),c)));fl=((sl<flat)&(ZT>.9+.5*nt.fbm(np.stack([A,B],-1),1/7.,3,seed=seed+7))).astype(float);sg=max(.62*sc/c,.8);Mw=gaussian_filter(fl,sg);ZF=gaussian_filter(ZT*fl,sg*1.15)/np.maximum(gaussian_filter(fl,sg*1.15),1e-4);T_=depth*(1+.35*nt.fbm(np.stack([A,B],-1),1/(6.*sc),3,seed=seed+8))*np.clip((Mw-.36)/.60,-.56,1.);ZS=ZF+T_
    for u,v,zf in site: k=1-ss(5.,8.5,np.hypot(A-u,B-v));ZS=ZS*(1-k)+np.minimum(ZS,zf+.10)*k
    kp=Mw>.40;T1=depth*(1+.35*nt.fbm(np.stack([A,B],-1),1/(6.*sc),3,seed=seed+8))
    for u,v,zf in site: k=1-ss(5.,8.5,np.hypot(A-u,B-v));T1=T1*(1-k)+.12*k;ZF=ZF*(1-k)+np.minimum(ZF,zf-.02)*k
    sw,ns=drift(A,B,ZF,T1,Mw,c,seed+1,lip=.5*sc+.2);ZS=ZF+T1*np.sqrt(np.clip((Mw-.3)/.42,0,1))
    zg=np.where(kp,np.maximum(ZT,ZS),ZT);nb=lambda a,b:zg[np.clip(int((b-B[0,0])/c),0,zg.shape[0]-2):,np.clip(int((a-A[0,0])/c),0,zg.shape[1]-2):][:2,:2]
    return m,sw,(len(F),ns),lambda a,b:float(nb(a,b).min())
def split_cap(cap,axis,w,d,depth,seed):
    """屋根雪を 本体・軒側の2片・棟側の2片 に切り分ける。普段は全部置き、家ごとに軒側か棟側の1片か2片を置かなければ、そこだけ瓦の面が1つ見える。
    同じ型の家でも6通りに分かれ、三角形はほとんど増えない(監査E1-203 E2-204 E3-204)。抜けの縁は丸い弓形、切り口には雪の厚みの壁。戻り (本体, 軒1, 軒2, 棟1, 棟2)"""
    c=cap.build() if hasattr(cap,'build') else cap;rg=np.random.default_rng(seed+7100);V=np.asarray(c['V'],float);F=np.asarray(c['F']);yc=V[:,1]-d/2;t,u,ln,hf=(yc,V[:,0],d,w/2) if axis=='y' else (V[:,0],yc,w,d/2);au=np.abs(u)
    bn=np.clip((au/hf*14).astype(int),0,17);pl=np.array([np.percentile(V[bn==q,2],45) if (bn==q).sum()>5 else 1e3 for q in range(18)]);on=np.abs(V[:,2]-np.interp(au/hf*14,np.arange(18)+.5,pl))<.42   # 屋根窓・煙突の上の雪は動かさない
    e=-1 if axis=='x' else rg.choice([-1,1]);e2=e if axis=='x' else -e;q=rg.choice([-1,1]);n=[nt.fbm(np.stack([t,u],-1),1/f_,2,seed=seed+k) for k,f_ in((41,2.2),(42,2.2),(43,1.7),(44,1.7))]
    w1=rg.uniform(.20,.33)*ln;w2=rg.uniform(.17,.29)*ln;c1=q*(ln/2-w1*rg.uniform(.95,1.35));c2=-q*(ln/2-w2*rg.uniform(1.,1.5));h1=rg.uniform(.50,.68)*hf;h2=rg.uniform(.50,.66)*hf
    A=(1-np.abs((t-c1)/w1)**2.6-np.maximum(hf-e*u,0)**2.6/h1**2.6+.45*n[0]>0)&(e*u>.12*hf)&on;B=(1-np.abs((t-c2)/w2)**2.6-np.abs(e2*u/h2)**2.6+.45*n[1]>0)&(e2*u>.05*hf)&on&~A
    L=np.zeros(len(V),int);L[A]=1+(t-c1-w1*rg.uniform(-.25,.25)+rg.choice([-1,1])*.5*(e*u-.6*hf)+.9*n[2]>0)[A];L[B]=3+(t-c2-w2*rg.uniform(-.25,.25)+rg.choice([-1,1])*.5*(e2*u-.3*hf)+.9*n[3]>0)[B]
    f_=L[F];K=np.where((f_==f_[:,:1]).all(1),f_[:,0],np.where((f_>0).all(1),f_.max(1),0))
    edg=lambda G:np.concatenate([G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]]);ky=lambda E:np.minimum(E[:,0],E[:,1])*len(V)+np.maximum(E[:,0],E[:,1]);out=[]
    for k in range(5):
        a=K==k;m=MB(seed)
        if a.any(): m.add({g:(v[a] if g in('F','M','R') and len(v)==len(F) else v) for g,v in c.items()})
        nb=(K>0) if k==0 else (K>0)&(K!=k)
        if a.any() and nb.any():   # 切り口の壁(隣の片が無くなった時に見える)
            E=edg(F[a]);E=E[np.isin(ky(E),ky(edg(F[nb])))]
            if len(E): lo=np.array([0,0,-(depth*1.05+.10)]);P=np.stack([V[E[:,1]],V[E[:,0]],V[E[:,0]]+lo,V[E[:,1]]+lo],1).reshape(-1,3);I=np.arange(len(E))*4;m.raw(P,np.concatenate([np.stack([I,I+1,I+2],-1),np.stack([I,I+2,I+3],-1)]),'snow_fine',uv=P[:,:2]+P[:,2:]*.4,r=.5)
        if not a.any(): out.append(None);continue
        b=m.build();u_,iv=np.unique(b['F'],return_inverse=True);b['F']=iv.reshape(-1,3).astype(b['F'].dtype);b['V'],b['N'],b['UV']=b['V'][u_],b['N'][u_],b['UV'][u_];out.append(b)
    return out
def cap_protos(o,n,P):
    """切り分けた片を複製元に登録"""
    for q,m in zip('abcd',P):
        if m is not None: o.proto(f'{n}_s{q}',m)
def plain_roof(b):
    """遠岸の屋根瓦: 雪まぶしの斑が黒い走り書きに見えるので、斑の少ない瓦に替える(監査E3-204)"""
    b['mats']=[dict(slate='farshore_slate',shingle='farshore_shingle',rooftile='farshore_tile').get(q,q) for q in b['mats']];return b
FULL=('barn2',)   # 屋根雪を欠かさない型: 広い無地の屋根に抜けが1つだと黒い窓形の穴に見える(監査E1-305)
def caps(o,n,M,rs,p=.24):
    """屋根雪の片を置く。p の家だけ軒側か棟側の1片か2片を欠く(6通り)。乱数は配置と別の列(家の並びを変えない)"""
    r,k=rs.random(),int(rs.integers(6));cut=('a','b','ab','c','d','cd')[k] if r<p and n not in FULL else ''
    for q in 'abcd':
        if q not in cut and f'{n}_s{q}' in o.d['protos']: o.place(f'{n}_s{q}',M,seed=1)
def drift(A,B,ZF,T0,Mw,c,seed,lo=.30,lip=.42,valid=None):
    """棚の吹きだまり: 滑らかな場 φ の等値線で三角形を切り、縁は丸い断面と下へ巻き込む裏面で閉じる(監査E3-28: 縁の鋸歯をなくす)。戻り (MB, 三角形数)"""
    from scipy.ndimage import gaussian_filter,label
    gy,gx=np.gradient(gaussian_filter(ZF,.55/c),c);ph=np.minimum(Mw-lo,.32*(1.75-np.hypot(gx,gy)));ph=np.where(valid,ph,-1.) if valid is not None else ph;ph=gaussian_filter(ph,.8);ph=np.minimum(ph,.7*(gaussian_filter((ph>0).astype(float),.62/c)-.40));lb,nl=label(ph>0);sz=np.bincount(lb.ravel());ph=np.where((lb>0)&(sz[lb]*c*c<7.),-.05,ph);ph=np.where(np.abs(ph)<1e-4,1e-4,ph);T=T0   # 細い筋と小さな切れ端は積もらせない
    T=T0*np.sqrt(np.clip(ph/.42,0,1));Z=ZF+T
    fy,fx=np.gradient(ph,c);q=np.maximum(np.hypot(fx,fy),1e-5);ind=np.stack([fx/q,fy/q],-1).reshape(-1,2);hy,hx=np.gradient(Z,c);N=np.stack([-hx,-hy,np.ones_like(hx)],-1).reshape(-1,3);N/=np.linalg.norm(N,axis=1,keepdims=True);P=np.stack([A,B,Z],-1).reshape(-1,3);PF=np.stack([A,B,ZF],-1).reshape(-1,3);f=ph.ravel()
    I=np.arange(A.size).reshape(A.shape);qd=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);F=np.concatenate([qd[:,[0,1,2]],qd[:,[0,2,3]]]);ins=f[F]>0;n=ins.sum(1);full=F[n==3];m=MB(seed)
    if not len(full): return m,0
    def cut(a,b): lo_,hi=np.minimum(a,b),np.maximum(a,b);return lo_*A.size+hi
    F1=F[n==1];k=ins[n==1].argmax(1);r=np.arange(len(F1));a,b,d=[F1[r,(k+j)%3] for j in range(3)];ab,ad=cut(a,b),cut(a,d)
    F2=F[n==2];k=(~ins[n==2]).argmax(1);r=np.arange(len(F2));e,g,h=[F2[r,(k+j)%3] for j in range(3)];eg,eh=cut(e,g),cut(e,h)
    ke=np.unique(np.concatenate([ab,ad,eg,eh]));i0,i1=ke//A.size,ke%A.size;t=(f[i0]/(f[i0]-f[i1]))[:,None];E=PF[i0]*(1-t)+PF[i1]*t;di=ind[i0]*(1-t)+ind[i1]*t;di/=np.maximum(np.linalg.norm(di,axis=1,keepdims=True),1e-6);Ne=np.concatenate([-di*.92,np.full((len(ke),1),.30)],1);w=lambda x:A.size+np.searchsorted(ke,x)
    Ft=np.concatenate([full,np.stack([a,w(ab),w(ad)],-1),np.stack([w(eg),g,h],-1),np.stack([w(eg),h,w(eh)],-1)]);V=np.concatenate([P,E]);NN=np.concatenate([N,Ne]);u,iv=np.unique(Ft,return_inverse=True);m.raw(V[u],iv.reshape(-1,3),'snow_fine',N=NN[u],uv=V[u][:,:2],r=.5)
    # 裏へ巻き込む縁
    s0,s1=np.concatenate([w(ab),w(eh)])-A.size,np.concatenate([w(ad),w(eg)])-A.size;k=len(ke);R=[(0.,0.,.0),(.10,-.7*lip,-.5),(1.3,-lip*1.2,-1.)];Vs=np.concatenate([E+np.concatenate([di*x,np.full((k,1),z)],1) for x,z,_ in R]);Ns=np.concatenate([np.concatenate([-di*(1-abs(zn)*.8),np.full((k,1),zn if zn else .30)],1) for _,_,zn in R]);Ns/=np.linalg.norm(Ns,axis=1,keepdims=True)
    Fs=np.concatenate([np.concatenate([np.stack([s0+j*k,s0+(j+1)*k,s1+(j+1)*k],-1),np.stack([s0+j*k,s1+(j+1)*k,s1+j*k],-1)]) for j in range(2)]);fn=np.cross(Vs[Fs[:,1]]-Vs[Fs[:,0]],Vs[Fs[:,2]]-Vs[Fs[:,0]]);fl=(fn*Ns[Fs].mean(1)).sum(1)<0;Fs[fl]=Fs[fl][:,::-1];m.raw(Vs,Fs,'snow_fine',N=Ns,uv=Vs[:,:2]+Vs[:,2:]*.3,r=.5);return m,len(Ft)+len(Fs)
