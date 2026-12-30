"""12 tileable material layers -> assets/alb.jpg, assets/nrm.jpg (4x3 grid of 1024px tiles).
alb = sRGB albedo, nrm = (normal.x, normal.y, roughness)."""
import numpy as np, sys, os
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
from PIL import Image
N=1024
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
yy,xx=np.mgrid[0:N,0:N]; U=(xx+.5)/N; V=(yy+.5)/N
def spec(seed,beta,lo=1,hi=400,ax=1,ay=1):
    r=np.random.default_rng(seed); f=np.fft.fftn(r.standard_normal((N,N)))
    k=np.fft.fftfreq(N)*N; kx,ky=np.meshgrid(k,k); kk=np.sqrt((kx*ax)**2+(ky*ay)**2)
    a=np.where((kk>=lo)&(kk<=hi),np.maximum(kk,1e-6)**(-beta),0); a[0,0]=0
    n=np.fft.ifftn(f*a).real; return n/n.std()
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mix(a,b,t): t=np.asarray(t); return a+(b-a)*t[...,None]
def C(*c): return np.array(c,float)
def normal(h,scale):   # h in metres, scale = metres per tile
    d=scale/N; gx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*d); gy=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*d)
    n=np.stack([-gx,gy,np.ones_like(h)],-1); return n/np.linalg.norm(n,axis=-1,keepdims=True)
def voro(pts,ids,wx=0,wy=0,sx=1,sy=1):
    P=[];I=[]
    for dx in(-1,0,1):
        for dy in(-1,0,1): P.append((pts+[dx,dy])*[sx,sy]); I.append(ids)
    t=cKDTree(np.concatenate(P)); I=np.concatenate(I)
    q=np.stack([(U+wx)*sx,(V+wy)*sy],-1).reshape(-1,2)
    d,i=t.query(q,k=2,workers=-1); return d[:,0].reshape(N,N),d[:,1].reshape(N,N),I[i[:,0]].reshape(N,N),
def rnd(ids,seed): r=np.random.default_rng(seed).random(ids.max()+1); return r[ids]
def bond(rows,cols,seed,jit=.25,gap=.006,stag=.5,scale=1):
    """running bond blocks: returns edge distance (tile units), id"""
    r=np.random.default_rng(seed); ro=np.floor(V*rows).astype(int); e=np.full((N,N),9.); ID=np.zeros((N,N),int)
    fy=(V*rows-ro)/rows
    for k in range(rows):
        cuts=(np.arange(cols)+stag*(k%2)+jit*(r.random(cols)-.5))/cols; cuts=np.sort(cuts%1)
        m=ro==k; u=U[m]; j=np.searchsorted(cuts,u)-1; a=cuts[j]; b=cuts[(j+1)%cols]; a=np.where(j<0,a-1,a); b=np.where(b<=a,b+1,b)
        du=np.minimum(u-a,b-u); dv=np.minimum(fy[m],1/rows-fy[m]); 
        R=.35/rows; qx=np.maximum(R-du,0); qy=np.maximum(R-dv,0)
        e[m]=np.where((du<R)&(dv<R),R-np.hypot(qx,qy),np.minimum(du,dv)); ID[m]=k*cols+(j%cols)
    return e,ID
L=[]
def add(name,alb,h,scale,rough):
    n=normal(h,scale); L.append((name,np.clip(alb,0,1),n,np.clip(rough,0.02,1))); print(name,flush=True)

# 0 cobble (setts, 2.4 m tile)
wx=spec(1,1.6,1,12)*.0035; wy=spec(2,1.6,1,12)*.0035
r=np.random.default_rng(3); rows=16; cols=13; p=[]
for k in range(rows):
    for j in range(cols): p.append([(j+.5*(k%2)+.42*(r.random()-.5))/cols,(k+.5+.28*(r.random()-.5))/rows])
p=np.array(p)%1; d1,d2,id_=voro(p,np.arange(len(p)),wx,wy,1,1.12)
e=(d2-d1); dome=sm(0,.036,e)**.6; t=rnd(id_,4); fine=spec(5,1.1,8,300)
h=dome*.021+(t-.5)*.007+fine*.0006*dome-.004*spec(6,2,1,6)*.4
base=mix(C(.40,.41,.44),C(.56,.53,.50),rnd(id_,7)); base*= (.78+.42*rnd(id_,8))[...,None]; base*=(1+.07*fine)[...,None]
mort=mix(C(.17,.165,.16),C(.20,.23,.15),sm(-.2,1.2,spec(9,1.5,2,40)))
g=sm(.10,.42,dome); alb=mort+(base-mort)*g[...,None]
add('cobble',alb,h,2.4,.62-.18*g+.05*fine)
# 1 ashlar wall (3 m)
e,ID=bond(7,5,11,.4); fine=spec(12,1.0,6,400); chis=spec(13,1.5,3,90)
f=sm(.001,.011,e+.0012*fine); h=f*.022+chis*.0028*f+fine*.0007+(rnd(ID,14)-.5)*.008
base=mix(C(.62,.60,.56),C(.50,.50,.51),rnd(ID,15))*(.80+.32*rnd(ID,16))[...,None]*(1+.06*chis+.04*fine)[...,None]
alb=C(.30,.29,.27)+(base-C(.30,.29,.27))*f[...,None]; st=sm(.6,2.2,spec(17,1.9,1,24,.4,1.4)); alb*=(1-.28*st)[...,None]
add('ashlar',alb,h,3,.86-.08*f)
# 2 plaster (4 m)
a=spec(21,1.7,1,60); fine=spec(22,.8,20,500); tro=spec(23,1.6,4,60,.5,1.6)
cr=np.abs(spec(24,1.5,2,60)); crack=sm(.035,.0,cr)*sm(.5,1.4,spec(25,2,1,8))
pt=sm(1.9,2.1,spec(26,1.5,2,50)+.15*fine)
h=tro*.0016+fine*.00025-crack*.004-pt*.006
base=C(.90,.885,.85)*(1+.035*a+.02*fine)[...,None]; base=mix(base,C(.62,.55,.47),pt*.85); base=mix(base,C(.42,.38,.34),crack*.8)
stn=sm(.4,2.4,spec(27,1.8,1,30,.35,2.4)); base*=(1-.22*stn)[...,None]
add('plaster',base,h,4,.88+.03*fine)
# 3 weathered wood, grain along U (2 m)
g1=spec(31,1.15,4,420,.05*4,1)*1.; g2=spec(32,1.6,1,40,.12*4,1)
warp=spec(33,2.2,1,6)*.018
def samp(im,u,v): return im[(np.floor(v*N).astype(int))%N,(np.floor(u*N).astype(int))%N]
g1w=samp(g1,U,V+warp); g2w=samp(g2,U,V+warp); lines=np.sin((V+warp+g2w*.006)*2*np.pi*46)*.5+.5
h=-(sm(.3,2.0,g1w)*.0022)+lines*.0007; k=np.zeros((N,N)); r=np.random.default_rng(34)
for _ in range(5):
    cx,cy=r.random(2); dx=(U-cx+.5)%1-.5; dy=(V-cy+.5)%1-.5; k=np.maximum(k,np.exp(-((dx/.022)**2+(dy/.012)**2)))
base=mix(C(.60,.52,.43),C(.42,.35,.28),lines*.6+.25*sm(-1,1.5,g2w)); base*=(1-.25*sm(.2,2,g1w))[...,None]; base=mix(base,C(.20,.14,.10),k*.8)
add('wood',base,h-k*.002,2,.80-.10*lines)
# 4 roof tiles: overlapping round-ended tiles, U across, V up the slope (2 m, 10 rows x 12)
ro=10; co=11; H=np.full((N,N),-9.); ID=np.zeros((N,N),int)
r=np.random.default_rng(41); ang=r.normal(0,.03,(ro*2,co)); lift=r.random((ro*2,co))
vs=(1-V)*ro   # row coordinate rising up the slope
for k in range(-1,ro+1):
    for off in (0,):
        kk=k%ro; uu=(U*co+.5*(kk%2)); j=np.floor(uu).astype(int); fu=uu-j-.5; j%=co
        t=vs-k; t=t+ang[kk,j]*fu*1.2
        endv=.0+.42*(np.abs(fu)*2)**2.6*.5   # rounded lower end
        inside=(t>endv)&(t<2.05)&(np.abs(fu)<.475)
        hh=.030-(t)*.0135+.007*np.sqrt(np.clip(1-(fu*2.05)**2,0,1))+(lift[kk,j]-.5)*.006
        ed=sm(0,.10,t-endv); hh=hh-.006*(1-ed)
        hh=np.where(inside,hh,-9); m=hh>H; H=np.where(m,hh,H); ID=np.where(m,kk*co+j,ID)
H=np.maximum(H,-.004); fine=spec(42,1.2,8,400); h=gaussian_filter(H,1.0,mode='wrap')+fine*.0004
base=mix(C(.62,.36,.26),C(.42,.30,.27),rnd(ID,43))*(.72+.5*rnd(ID,44))[...,None]*(1+.05*fine)[...,None]
mo=sm(.7,2.2,spec(45,1.6,2,60)); base=mix(base,C(.36,.38,.24),mo*.55); low=sm(.012,-.003,H); base*=(1-.65*low)[...,None]
add('tile',base,h,2,.74+.1*mo)
# 5 rock (4 m)
rg=1-np.abs(spec(51,1.5,1,60))*.8; a=spec(52,1.8,1,30); fine=spec(53,1.0,10,500)
h=rg*.05+a*.03+fine*.0015; base=mix(C(.34,.35,.37),C(.55,.53,.50),sm(-1.2,1.4,a+.5*fine))*(1+.12*np.clip(rg,-1,1))[...,None]
add('rock',base,h,4,.90)
# 6 iron (1 m)
a=spec(61,1.3,3,80); fine=spec(62,.9,20,500); ru=sm(.8,2.4,spec(63,1.6,2,60)+.3*fine)
base=mix(C(.24,.25,.28),C(.36,.22,.14),ru); add('iron',base*(1+.06*fine)[...,None],a*.0010+fine*.0002,1,.46+.35*ru)
# 7 rope/weave (0.25 m)
s1=np.sin(2*np.pi*(U*8+V*8)); s2=np.sin(2*np.pi*(U*8-V*8)); w=np.where(((np.floor(U*8+V*8)+np.floor(U*8-V*8))%2)==0,s1,s2); fi=spec(71,.6,60,500)
hh=np.abs(s1)**.6; base=C(.72,.62,.46)*(.55+.45*hh+.05*fi)[...,None]; add('rope',base,hh*.004+fi*.0001,.5,.95+0*U)
# 8 painted wood (2 m) white paint that has flaked a little; tint gives the colour
ch=sm(1.25,1.45,spec(81,1.2,3,120,.35,1)+.25*g1w); fine=spec(82,1,20,400)
h=-(sm(.5,2.2,g1w)*.0009)-ch*.0011; base=C(.88,.88,.87)*(1+.02*fine-.06*sm(.2,2,g1w))[...,None]; base=mix(base,C(.50,.43,.36),ch*.9)
add('paint',base,h,2,.52+.35*ch)
# 9 grass and earth (3 m)
a=spec(91,1.4,2,80); bl=spec(92,.5,60,500,2.2,.6); gm=sm(-.9,.5,a)
base=mix(C(.33,.29,.23),C(.27,.32,.19),gm)*(1+.22*bl)[...,None]; add('grass',base,bl*.006*gm+a*.012,3,.97+0*U)
# 10 flagstones (3.2 m) irregular slabs
r=np.random.default_rng(101); p=[]
for k in range(7):
    for j in range(5): p.append([(j+.5*(k%2)+.5*(r.random()-.5))/5,(k+.5+.45*(r.random()-.5))/7])
p=np.array(p)%1; d1,d2,id_=voro(p,np.arange(len(p)),spec(102,1.6,1,20)*.004,spec(103,1.6,1,20)*.004)
e=d2-d1; f=sm(.004,.026,e); fine=spec(104,1.0,8,400); a=spec(105,1.8,1,24)
h=f*.013+(rnd(id_,106)-.5)*.006+a*.0025+fine*.0005
base=mix(C(.60,.57,.52),C(.48,.49,.52),rnd(id_,107))*(.80+.34*rnd(id_,108))[...,None]*(1+.05*fine+.03*a)[...,None]
mort=mix(C(.20,.19,.17),C(.22,.27,.15),sm(0,1.4,spec(109,1.5,2,40))); alb=mort+(base-mort)*f[...,None]
add('flag',alb,h,3.2,.70-.16*f+.04*fine)
# 11 wicker basket (0.4 m)
cu=U*14; cv=V*22; par=(np.floor(cu)%2)*np.pi; wv=np.sin(np.pi*cv)**2; ov=.5+.5*np.sin(np.pi*cu*1+np.floor(cv)*np.pi)
hh=(np.abs(np.sin(np.pi*cv))**.5)*(.35+.65*ov); base=C(.66,.49,.29)*(.35+.75*hh)[...,None]*(1+.05*spec(111,1,8,300))[...,None]
add('wicker',base,hh*.006,.4,.82+0*U)

W=4;R=3
A=np.zeros((R*N,W*N,3),np.uint8); B=A.copy()
for i,(nm,al,n,ro_) in enumerate(L):
    y,x=divmod(i,W); s=(slice(y*N,y*N+N),slice(x*N,x*N+N))
    A[s]=(al*255+.5).astype(np.uint8); B[s]=np.stack([(n[...,0]*.5+.5)*255+.5,(n[...,1]*.5+.5)*255+.5,np.broadcast_to(ro_,(N,N))*255],-1).clip(0,255).astype(np.uint8)
os.makedirs(OUT,exist_ok=True)
Image.fromarray(A).save(OUT+'/alb.jpg',quality=84,subsampling=0); Image.fromarray(B).save(OUT+'/nrm.jpg',quality=74,subsampling=0)
print([round(float(a.mean()),3) for _,a,_,_ in L])
