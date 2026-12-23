"""坂下への続き(y 17〜76 m): 荷車の轍と、その間を登ってきた姫・子ぎつね・荷車の人の足跡。
路面は街路区画のもの。build/street.pkl の路面の高さを測り、その上へ 1〜3cm 載る帯として作る(街路の網目は変えない)。帯の両端は路面の下へ沈める。
足跡は 踏み固めた雪の縁の盛り上がり + くぼみ、轍は 両脇の押し退けた雪 + 底の丸石"""
import numpy as np, os, pickle
from core import terrain as T, native as nt, streetsurf as SS
from core.mb import *
import tracks as TR
from scipy.interpolate import LinearNDInterpolator
Y0,Y1=16.90,76.;ST=T._sstep;PKL=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'build','street.pkl')
def center(y):
    """轍の中心(街路の中心線からの距離 u)。y=17 で足跡パッチの荷車の線、y=28 からは街路の左の轍に重なる"""
    k=ST(17,30,y);a=-3.05*(1-k)+(-1.35+.25*np.sin(y/9.))*k+.10*np.sin(y/5.3)*(1-k)*.5;w=ST(17.,28.,y);c0=float(TR.cart_x(17.2))-T.street_x(17.);return c0*(1-w)+a*w
def surface():
    """街路の路面の頂点を集めて高さの補間器を作る(帯の幅のまわりだけ)。無ければ基準面"""
    try: M=pickle.load(open(PKL,'rb'))['meshes']
    except Exception: return None
    P=[]
    for n,m in M.items():
        if not n.startswith('road_'): continue
        V=m['V'];u=V[:,0]-T.street_x(V[:,1])-center(V[:,1]);k=(V[:,1]>Y0-1.5)&(V[:,1]<Y1+1.5)&(np.abs(u)<1.6);P.append(V[k])
    P=np.concatenate(P).astype(float) if P else np.zeros((0,3))
    if len(P)<100: return None
    S=1/np.array([1.,1.]);f=LinearNDInterpolator(P[:,:2]*S,P[:,2]);return lambda x,y:f(np.stack([x,y],-1))
def prints(rng):
    """(x,y,向き,足長,幅,深さ)。姫は轍の間をゆるく蛇行、きつねは左、荷車の人は左の轍の中"""
    E=[];y=17.1;s=1
    while y<Y1-1: E.append((float(T.street_x(y)+center(y)+.10+.16*np.sin(y*.55)*ST(17,20,y)+s*.055),y,s*4.,.205,.085,.024));y+=.42*rng.uniform(.92,1.08);s=-s
    y=17.;s=1
    while y<Y1-1: E.append((float(T.street_x(y)+center(y)-.30+.10*np.sin(y*1.3)+s*.03),y,0.,.045,.04,.012));y+=.115*2*rng.uniform(.9,1.1);s=-s
    return np.array(E)
def add(mb,log):
    """雪面と同じ部品 snow に足す(姫を消した全景でも残すため)"""
    f=surface();rng=np.random.default_rng(55);E=prints(rng);nt_=0;n_c=0;zs=lambda x,y:SS.base(x,y)-.035
    for y0,y1,dx,dy in((Y0,30.,.038,.050),(30.,50.,.055,.090),(50.,Y1,.080,.16)):
        v=np.linspace(-1.06,1.06,int(2.12/dx)+1);y=np.linspace(y0,y1,int((y1-y0)/dy)+1);W,Y=np.meshgrid(v,y);X=T.street_x(Y)+center(Y)+W;S=f(X,Y) if f else zs(X,Y);S=np.where(np.isfinite(S),S,zs(X,Y))
        P=np.stack([X,Y],-1);n1=nt.fbm(P,1/.5,3,seed=57);n2=nt.fbm(P,1/.12,2,seed=58);wd=TR.CW+.02*n1;hw=.062+.045*np.clip(nt.fbm(np.stack([np.sign(W)*7+0*Y,Y],-1),1/1.6,2,seed=59)*1.6+.2,0,1);r=np.abs(np.abs(W)-wd)
        trough=ST(hw+.03,hw-.02,r);rim=np.exp(-((r-hw-.055)/.045)**2)*(.75+.6*n1);Z=.009+.005*n1+.003*n2+.028*rim;Z=Z*(1-trough)+(.003+.003*n2)*trough;comp=(.55*trough+.10+.18*n1)*ST(1.02,.62,np.abs(W)-.10*n1)
        for px,py,yaw,L,wf,dep in E[(E[:,1]>y0-.3)&(E[:,1]<y1+.3)]:
            j=slice(*np.searchsorted(y,(py-L,py+L)));a=np.radians(yaw);dxx=X[j]-px;dyy=Y[j]-py;u=dxx*np.cos(a)+dyy*np.sin(a);q=dxx*np.sin(a)-dyy*np.cos(a);e=np.sqrt((u/(wf*.5+dx*.3))**2+(q/(L*.5+dy*.3))**2);k=np.clip((1.25-e)/.5,0,1);Z[j]+=-dep*k+(.017 if L>.1 else .006)*np.exp(-((e-1.50)/.30)**2)*(1+.5*np.tanh(-q/(.35*L)));comp[j]=np.maximum(comp[j],1.05*np.clip((1.75-e)/.5,0,1))
        ed=ST(1.06,.80,np.abs(W)+.12*n1)*ST(Y0,Y0+.16,Y)*ST(Y1,Y1-3.,Y);lo=-.022;Z=lo+(Z-lo)*ed;Z=S+np.where((ed>.98),np.maximum(Z,.0025),Z);comp=np.clip(comp,0,1)
        gy,gx=np.gradient(Z,y,v);N=nrm(np.stack([-gx,-gy+gx*np.gradient(T.street_x(y)+center(y),y)[:,None],np.ones_like(gx)],-1));m=mb;n0=sum(map(len,m.F));ny,nx=Z.shape;I=np.arange(ny*nx).reshape(ny,nx);q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);m.raw(np.stack([X,Y,Z],-1),F,'snow_fine',uv=np.stack([X,Y],-1).reshape(-1,2),N=N.reshape(-1,3),r=.5)
        c=comp.reshape(-1)[F].mean(1);lv=np.floor(c*8+rng.random(len(c))*.8).astype(int).clip(0,8)
        for i in range(8): m.M[-1][lv==i+1]=m._mat(f'princess_firn{i}')
        # 轍の底の丸石: 1個ずつ立体で置く
        for sd in(-1,1):
            yy=np.arange(y0+.1,y1-.1,.158);k=rng.random(len(yy))<np.clip(.62+.9*nt.fbm(np.stack([0*yy+sd*7.,yy],-1),1/1.1,2,seed=60),.05,.95);yy=yy[k]
            for off in(-.052,.052):
                t=yy+rng.normal(0,.012,len(yy))+(off>0)*.079;w=sd*TR.CW+off+rng.normal(0,.008,len(yy));x=T.street_x(t)+center(t)+w;h=f(x,t) if f else zs(x,t);h=np.where(np.isfinite(h),h,zs(x,t));b=np.linspace(-1,1,4);A,B=np.meshgrid(b,b);H=(1-np.maximum(np.abs(A),np.abs(B))**2.);hx=.052*rng.uniform(.88,1.05,len(t));hy=.070*rng.uniform(.88,1.05,len(t));hh=.011+.004*rng.random(len(t))
                Vx=x[:,None]+A.ravel()[None]*hx[:,None]*(1-.10*np.abs(B.ravel())[None]);Vy=t[:,None]+B.ravel()[None]*hy[:,None]*(1-.10*np.abs(A.ravel())[None]);Vz=h[:,None]+T.street_z(Vy)-T.street_z(t)[:,None]-.020+(.020+hh[:,None])*np.minimum(H.ravel()[None]*1.7,1.)
                J=np.arange(16).reshape(4,4);qq=np.stack([J[:-1,:-1],J[:-1,1:],J[1:,1:],J[1:,:-1]],-1).reshape(-1,4);f0=np.concatenate([qq[:,[0,1,2]],qq[:,[0,2,3]]]);m.raw(np.stack([Vx,Vy,Vz],-1).reshape(-1,3),(f0[None]+np.arange(len(t))[:,None,None]*16).reshape(-1,3),'princess_cob',r=np.repeat(rng.random(len(t)),len(f0)));n_c+=len(t)
        nt_+=sum(map(len,m.F))-n0
    log('坂下への続き 三角',nt_,'足跡',len(E),'丸石',n_c,'路面の高さ','street.pkl から' if f else '基準面')
