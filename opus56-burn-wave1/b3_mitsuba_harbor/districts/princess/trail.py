"""坂下への続き(y 17〜76 m): 荷車の轍と、その間を登ってきた姫・子ぎつね・荷車の人の足跡。
路面は街路区画のもの。build/street.pkl の路面の高さを測り、その上へ 1〜3cm 載る帯として作る(街路の網目は変えない)。帯の両端は路面の下へ沈める。
足跡は 踏み固めた雪の縁の盛り上がり + くぼみ、轍は 街路の轍と同じ線の上に、底を踏み固めた雪で埋めた浅い溝(丸石は見せない)"""
import numpy as np, os, pickle
from core import terrain as T, native as nt, streetsurf as SS
from core.mb import *
import tracks as TR
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import gaussian_filter1d
Y0,Y1=16.90,76.;ST=T._sstep;PKL=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'build','street.pkl')
def center(y):
    """轍の中心(街路の中心線からの距離 u)。街路区画の左の轍(street/road.py の ruts)と同じ式。前は別の線で、轍が二重に交わりジグザグに見えた"""
    y=np.asarray(y,float);k=ST(17,48,y);return -1.0-.035*(np.clip(y,0,24)-17)*(1-k)+(-.10+.25*np.sin(y/9.))*ST(26,60,y)
def bed(v,y,S,sd):
    """轍 sd の両脇の踏み固めた面の高さ(溝の深さの基準)。列ごとの中央値を道の向きにならす"""
    a=np.abs(v);k=lambda lo,hi,q:np.median(S[:,(a>lo)&(a<hi)&(np.sign(v)==q)],1);h=.5*(k(.22,.42,sd)+k(.84,1.,sd));z=T.street_z(y);return (gaussian_filter1d(h-z,.45/(y[1]-y[0]),mode='nearest')+z)[:,None]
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
    while y<Y1-1: E.append((float(T.street_x(y)+center(y)+.10+.05*np.sin(y*.55)*ST(17,20,y)+s*.055),y,s*4.,.205,.085,.024));y+=.42*rng.uniform(.92,1.08);s=-s
    y=17.;s=1
    while y<Y1-1: E.append((float(T.street_x(y)+center(y)-.30+.10*np.sin(y*1.3)+s*.03),y,0.,.045,.04,.012));y+=.115*2*rng.uniform(.9,1.1);s=-s
    return np.array(E)
def add(mb,log,zf=None):
    """雪面と同じ部品 snow に足す(姫を消した全景でも残すため)"""
    f=surface();rng=np.random.default_rng(55);E=prints(rng);nt_=0;G=[];zs=lambda x,y:SS.base(x,y)-.035
    for y0,y1,dx,dy in((Y0,30.,.030,.050),(30.,50.,.045,.090),(50.,Y1,.066,.16)):
        v=np.linspace(-1.06,1.06,int(2.12/dx)+1);y=np.linspace(y0,y1,int((y1-y0)/dy)+1);W,Y=np.meshgrid(v,y);X=T.street_x(Y)+center(Y)+W;S=f(X,Y) if f else zs(X,Y);S=np.where(np.isfinite(S),S,zs(X,Y))
        P=np.stack([X,Y],-1);n1=nt.fbm(P,1/.5,3,seed=57);n2=nt.fbm(P,1/.12,2,seed=58);r=np.abs(np.abs(W)-TR.CW)
        trough=ST(.135,.060,r+.012*n1);rim=np.exp(-((r-.175)/.050)**2)*(.7+.5*n1);Z=.009+.005*n1+.003*n2;DP=.042;kb=ST(.34,.22,r);Bd=np.where(W<0,bed(v,y,S,-1),bed(v,y,S,1));Zb=np.maximum(.004+.002*n2,Bd-S+Z-DP*trough+.016*rim);Z=Z*(1-kb)+Zb*kb;comp=(.42*trough+.10+.18*n1)*ST(1.02,.62,np.abs(W)-.10*n1)
        for px,py,yaw,L,wf,dep in E[(E[:,1]>y0-.3)&(E[:,1]<y1+.3)]:
            j=slice(*np.searchsorted(y,(py-L,py+L)));a=np.radians(yaw);dxx=X[j]-px;dyy=Y[j]-py;u=dxx*np.cos(a)+dyy*np.sin(a);q=dxx*np.sin(a)-dyy*np.cos(a);e=np.sqrt((u/(wf*.5+dx*.3))**2+(q/(L*.5+dy*.3))**2);k=np.clip((1.25-e)/.5,0,1);Z[j]+=-dep*k+(.017 if L>.1 else .006)*np.exp(-((e-1.50)/.30)**2)*(1+.5*np.tanh(-q/(.35*L)));comp[j]=np.maximum(comp[j],(.45-.17*ST(17.,24.,Y[j]))*np.clip((1.75-e)/.5,0,1))   # 踏み跡の底は暗くしすぎない: 奥で重なって黒いジグザグの帯に見えた
        ed=ST(1.06,.80,np.abs(W)+.12*n1)*ST(Y0,Y0+.16,Y)*ST(Y1,Y1-3.,Y);lo=-.022;Z=lo+(Z-lo)*ed;Z=S+np.where((ed>.98),np.maximum(Z,.0025),Z);comp=np.clip(comp,0,1)
        if y0==Y0 and zf is not None: Z[0]=np.minimum(Z[0],zf(X[0],Y[0])-.010)   # 始まりの縁は足跡パッチの雪(轍の底も)の下へ
        G.append((v,y,X,Y,Z,comp))
    pre=None
    for v,y,X,Y,Z,comp in G:
        gy,gx=np.gradient(Z,y,v);N=nrm(np.stack([-gx,-gy+gx*np.gradient(T.street_x(y)+center(y),y)[:,None],np.ones_like(gx)],-1));m=mb;n0=sum(map(len,m.F));ny,nx=Z.shape;I=np.arange(ny*nx).reshape(ny,nx);q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);c=comp.reshape(-1)[F].mean(1);lv=np.floor(c*8+rng.random(len(c))*.8).astype(int).clip(0,8);V=np.stack([X,Y,Z],-1).reshape(-1,3);N=N.reshape(-1,3);cp=comp.reshape(-1);last=(v,V[-nx:],N[-nx:],cp[-nx:])
        if pre is not None:   # 刻みの違う区間の継ぎ目: 1列目を捨て、前の区間の最後の縁の頂点をそのまま使って2列目へ編む(両側の縁の頂点が同じ位置になり、すき間が出ない)
            va,Va,Na,ca=pre;kp=np.r_[np.arange(len(q)),np.arange(len(q))]>=nx-1;g0,h0,T_,p_,q_=len(V),nx,[],0,0
            while p_<len(va)-1 or q_<nx-1:
                if q_==nx-1 or (p_<len(va)-1 and va[p_+1]<=v[q_+1]): T_.append((g0+p_,g0+p_+1,h0+q_));p_+=1
                else: T_.append((g0+p_,h0+q_+1,h0+q_));q_+=1
            T_=np.array(T_);V=np.concatenate([V,Va]);N=np.concatenate([N,Na]);cp=np.concatenate([cp,ca]);F=np.concatenate([F[kp],T_]);lv=np.concatenate([lv[kp],np.floor(cp[T_].mean(1)*8+.4).astype(int).clip(0,8)])
        pre=last;m.raw(V,F,'snow_fine',uv=V[:,:2],N=N,r=.5)
        for i in range(8): m.M[-1][lv==i+1]=m._mat(f'princess_firn{i}')
        nt_+=sum(map(len,m.F))-n0
    log('坂下への続き 三角',nt_,'足跡',len(E),'路面の高さ','street.pkl から' if f else '基準面')
