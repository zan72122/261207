"""横道の受け口: 主街路の家の間を抜けて裏の端(|u|=18)へ出る道の中心線。lanes.json はここから書き出す"""
import os,json,numpy as np
from core import terrain as T
SX=lambda y:float(T.street_x(y));ZS=lambda y:float(T.street_z(y))
W=2.6   # 踏み固めた道の幅
# (側, 街路側の y, 裏の端の y, 街路側の u)
DEF=[('E',24.75,30.7,6.2),('E',61.6,62.6,6.2),('E',92.8,93.2,6.2),('E',122.5,122.6,6.2),('E',151.3,150.8,6.2),('E',175.6,175.4,6.2),
     ('W',31.2,31.1,4.9),('W',62.2,62.6,6.2),('W',92.9,93.2,15.2),('W',122.5,122.4,6.2),('W',152.4,150.4,6.2),('W',175.8,175.6,6.2)]
def path(d,n=60):
    """中心線 (x,y,z)。家の奥行き(|u|<15)は直進し、裏庭で曲がって端へ"""
    sd=1 if d[0]=='E' else -1;y0,y1,u0=d[1:];ub=15. if u0<15 else u0;u=np.linspace(u0,18.,n);t=np.clip((u-ub)/(18.-ub+1e-6),0,1);t=t*t*(3-2*t) if abs(y1-y0)<3 else np.clip((u-14.6)/3.4,0,1);y=y0+(y1-y0)*t
    x=np.array([SX(b) for b in y])+sd*u;x=SX(y0)+sd*u if abs(y1-y0)>=3 else x;z0=ZS(y0)+.02;z1=float(T.height(x[-1],y[-1]));s=(u-u0)/(18.-u0);return np.stack([x,y,z0+(z1-z0)*s*s*(3-2*s) if abs(z1-z0)<1.2 else z0+(z1-z0)*s],-1)
def write():
    o=[]
    for d in DEF:
        P=path(d);o.append(dict(side=d[0],y=round(float(P[-1,1]),2),x=round(float(P[-1,0]),2),z=round(float(P[-1,2]),2),width=W,street=[round(float(v),2) for v in P[0]],path=[[round(float(v),2) for v in P[i]] for i in(0,20,40,59)]))
    f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'lanes.json');json.dump(o,open(f,'w'),indent=0,ensure_ascii=False);return o
def near(x,y,r=2.2,only=None):
    """(x,y) が横道の中心線から r m 以内か"""
    for d,P in PATHS:
        if only and d[0]!=only: continue
        if np.hypot(P[:,0]-x,P[:,1]-y).min()<r: return True
    return False
PATHS=[(d,path(d,90)) for d in DEF]
def dist(P,X,Y):
    """点群から折れ線までの符号つき横距離 v と、弧長方向の添字比 s・路面高 z"""
    i=np.argmin((X[...,None]-P[:,0])**2+(Y[...,None]-P[:,1])**2,-1);i=np.clip(i,0,len(P)-2);a=P[i];d=P[i+1]-a;l=np.hypot(d[...,0],d[...,1])+1e-9;tx,ty=d[...,0]/l,d[...,1]/l;dx,dy=X-a[...,0],Y-a[...,1];return dx*-ty+dy*tx,i/(len(P)-1),a[...,2]+(dx*tx+dy*ty)*d[...,2]/l
def carve(X,Y,Zt,d0):
    """地面を横道の下へ合わせる: 道幅の内は路面の 0.3m 下、外へ 1m で元へ戻す"""
    D_=d0.copy()
    for d,P in PATHS:
        if d[0]=='W' and d[1]==31.2: continue   # テラスを渡る土手道は石垣で支える
        k=(np.abs(X-P[:,0].mean())<12)&(np.abs(Y-P[:,1].mean())<9)
        if not k.any(): continue
        v,s_,z=dist(P,X[k],Y[k]);sd=1 if d[0]=='E' else -1;u=np.abs(X[k]-np.array(T.street_x(Y[k])));w=np.clip((2.35-np.abs(v))/.95,0,1)*(u>5.9)*np.clip((18.6-u)/.6,0,1);D_[k]=D_[k]*(1-w)+(z-.30-Zt[k])*w
    return D_
def surf(j,seed,res):
    """踏み固めた雪の道: 中央が低く両脇に掻いた雪、往復2筋の足跡、そりの筋"""
    import road as RD
    from core import native as nt
    from core.mb import MB
    d,P0=PATHS[j];sd=1 if d[0]=='E' else -1;rng=np.random.default_rng(seed);P=np.concatenate([P0[:1]-(P0[1]-P0[0])/np.hypot(*(P0[1]-P0[0])[:2])*.55,P0]);l=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(P[:,:2],axis=0).T))]);n=int(l[-1]/res)+1;t=np.linspace(0,l[-1],n);C=np.stack([np.interp(t,l,P[:,i]) for i in range(3)],-1);g=np.gradient(C[:,:2],axis=0);g/=np.linalg.norm(g,axis=1)[:,None];N=np.stack([-g[:,1],g[:,0]],-1);v=np.concatenate([[-1.62],np.linspace(-1.55,1.55,int(3.1/res)+1),[1.62]])
    X=C[:,:1]+N[:,:1]*v;Y=C[:,1:2]+N[:,1:2]*v;q=np.stack([X,Y],-1);n1=nt.fbm(q,.9,3,seed=seed);n2=nt.fbm(q,3.5,3,seed=seed+1);u=np.abs(X-np.asarray(T.street_x(Y)));a=np.abs(v)+.10*n1;st=lambda a_,b_,x:(lambda t_:t_*t_*(3-2*t_))(np.clip((x-a_)/(b_-a_),0,1));k=1-st(6.5,9.5,u);bank=st(.78,1.12,a)*st(5.95,7.2,u)*(.24+.10*n1)
    Z=C[:,2:3]+k*(np.asarray(T.street_z(Y))-np.asarray(T.street_z(C[:,1:2])))+.03+.035*n1+.012*n2+bank;tr=[]
    for off,o in((-.32,1),(.30,-1)): c=np.stack([C[:,0]+N[:,0]*(off+.12*np.sin(t*.8+seed)),C[:,1]+N[:,1]*(off+.12*np.sin(t*.8+seed))],-1)[::max(1,n//14)][::o];tr+=RD.trail(c,rng,dep=.060,L=.30)
    Z=RD.stamp(Z,X,Y,tr,1.)
    if j%2==0:
        for e in(-.17,.17): Z-=.035*np.exp(-((v-.02-e-.10*np.sin(t*.55+seed)[:,None])/.045)**2)
    Z[:,0]-=.75;Z[:,-1]-=.75;Z[0]-=.10;m=MB(seed);V=np.stack([X,Y,Z],-1);m.grid(V,'snow');b=m.build()
    if b['N'][:,2].mean()<0: m=MB(seed);m.grid(V[:,::-1],'snow');b=m.build()
    return b
if __name__=='__main__': [print(q) for q in write()]
