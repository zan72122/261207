"""地形：稜線の丘・谷・川・畑・道。高さはどこでも式で引ける。出力は
   land.bin（姫を中心に外へ粗くなる極座標の網、1 m の高さ表、草と花と木の置き場所）と ground.webp（畑と川の色）"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from kit import *
from scipy.interpolate import CubicSpline;from scipy.spatial import cKDTree;from scipy.ndimage import gaussian_filter,map_coordinates
from PIL import Image
rng=np.random.default_rng(11)
_g=[rng.random((256,256)) for _ in range(8)]
def vn(x,z,k=0):# 値ノイズ（周期 256）
    x=np.asarray(x,float);z=np.asarray(z,float);i=np.floor(x);j=np.floor(z);a=x-i;b=z-j;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);i=i.astype(int)%256;j=j.astype(int)%256;g=_g[k];i1=(i+1)%256;j1=(j+1)%256;return (g[j,i]*(1-a)+g[j,i1]*a)*(1-b)+(g[j1,i]*(1-a)+g[j1,i1]*a)*b
def fbm(x,z,o=5,k=0,r=.5):
    s=0;a=1;t=0
    for q in range(o):s=s+a*vn(x+13.7*q,z-9.1*q,(k+q)%8);t+=a;a*=r;x,z=1.62*x+1.18*z,-1.18*x+1.62*z
    return s/t
def poly(pts,n=400):
    p=np.asarray(pts,float);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];c=CubicSpline(t,p);return c(np.linspace(0,t[-1],n))
RIDGE=poly([(-34,95),(-10,40),(1,4),(15,-24),(37,-62),(25,-118),(-22,-172),(-92,-216),(-190,-262)],700)
PATH=poly([(-22,70),(-7,30),(-.9,7.5),(2.6,-1.2),(8.5,-12),(21,-35),(33,-62),(24,-112),(-20,-168)],900)
RIVER=poly([(-420,520),(-260,300),(-150,150),(-172,20),(-128,-95),(-215,-230),(-330,-330),(-250,-520),(-330,-760),(-180,-1100),(-260,-1600)],900)
MILLS=[(18.5,-23.,1.00,.20),(41.,-64.,1.0,.9),(24.5,-121.,1.,2.2),(-26,-176.,1.,.6),(-175,-254.,1.,1.7)] # x,z,倍率,羽根の位相
_tr=cKDTree(RIDGE);_tp=cKDTree(PATH);_tv=cKDTree(RIVER);_c=lambda x,z:np.stack([np.ravel(x),np.ravel(z)],1)
def dist(t,x,z):x,z=np.broadcast_arrays(np.asarray(x,float),np.asarray(z,float));return t.query(_c(x,z),workers=4)[0].reshape(x.shape)
def H0(x,z):
    x=np.asarray(x,float);z=np.asarray(z,float);d=dist(_tr,x,z);dv=dist(_tv,x,z);r=np.hypot(x,z)
    h=-31*(1-np.exp(-(d/58)**1.8))                                   # 稜線から谷へ
    h=h+(fbm(x/85+3,z/85+7,4,0)-.5)*11*ss(6,70,d)+(fbm(x/26,z/26,3,2)-.5)*1.9*(.25+.75*ss(3,16,d))   # うねり
    for q,(mx,mz,s,_) in enumerate(MILLS):h=h+[1.6,2.4,3.4,4.,5.][q]*np.exp(-((x-mx)**2+(z-mz)**2)/(2*(13+q*2)**2))   # 風車の乗る小さな高まり
    far=ss(230,1500,r);h=h+far*((fbm(x/420+20,z/420+4,5,1)**1.25)*150-34)
    h=h+ss(1500,5200,r)*(np.abs(fbm(x/1500+5,z/1500+9,5,3,.48)-.5)*-1100+430)                                          # 遠い山なみ
    v=np.exp(-(dv/80)**2);h=h*(1-v)+(-32.+ .3*np.sin(x*.01))*v;w=ss(13.5,34,dv);h=h*w+(-33.6)*(1-w)   # 川
    return h
_o=float(H0(0.,0.))
def H(x,z):# 近くは道のくぼみと轍も
    x=np.asarray(x,float);z=np.asarray(z,float);h=H0(x,z)-_o;d=dist(_tp,x,z);w=ss(1.5,.55,d);h=h-w*.055-.035*np.exp(-((d-.62)/.17)**2)
    for mx,mz,s,_ in MILLS:q=np.hypot(x-mx,z-mz);t=ss(6.5,3.6,q);h=h*(1-t)+(float(H0(mx,mz))-_o)*t
    near=ss(60,15,np.hypot(x,z));return h+near*(fbm(x*1.3,z*1.3,3,5)-.5)*.10*(1-w)
# ---- 畑：種を散らして一番近い種の区画にする ----
sd=[];r_=np.random.default_rng(5)
for i in range(900):
    a=r_.uniform(0,6.283);q=60+r_.random()**.7*1350;p=(np.cos(a)*q,np.sin(a)*q)
    if all((p[0]-s[0])**2+((p[1]-s[1])*1.35)**2>(52+.06*q)**2 for s in sd):sd.append(p)
SEED=np.array(sd);TYPE=r_.choice(6,len(SEED),p=[.30,.20,.14,.15,.13,.08]);TANG=r_.uniform(-.35,.35,len(SEED))+np.where(r_.random(len(SEED))<.5,0,1.57);TV=r_.random(len(SEED));_ts=cKDTree(SEED*[1,1.35])
def field(x,z):
    wx=x+(fbm(x/60,z/60,3,4)-.5)*26;wz=z+(fbm(x/60+9,z/60,3,6)-.5)*26;d,i=_ts.query(np.stack([wx.ravel(),wz.ravel()*1.35],1),k=2,workers=4);return i[:,0].reshape(x.shape),(d[:,1]-d[:,0]).reshape(x.shape)
#        牧草        麦（熟れ）   若い麦      ラベンダー    刈り跡      菜の花
FCOL=np.array([lch(.545,.105,122),lch(.735,.105,88),lch(.600,.120,128),lch(.560,.120,303),lch(.690,.075,78),lch(.800,.150,100)])
def ground_color(x,z):
    i,e=field(x,z);c=FCOL[TYPE[i]]*(.86+.28*TV[i])[...,None];a=TANG[i];s=np.cos(a)*x+np.sin(a)*z;tp=TYPE[i]
    rowp=np.where(tp==3,2.6,np.where(tp==1,9.,np.where(tp==4,6.,5.)));rowa=np.where(tp==3,.62,np.where(tp==0,.04,.12));lx=.5+.5*np.sin(s*6.2831853/rowp);soil=lch(.52,.055,75)
    c=c*(1-(rowa*lx)[...,None])+np.where((tp==3)[...,None],lch(.50,.060,120),soil)*(rowa*lx)[...,None]
    n=fbm(x/17,z/17,4,2);c=c*(.80+.42*n)[...,None];hd=ss(2.6,.7,e)*.8;c=c*(1-hd[...,None])+lch(.36,.070,132)*hd[...,None]                      # 生け垣
    d=dist(_tr,x,z);dw=d+(fbm(x/30,z/30,3,1)-.5)*40;wild=ss(78,46,dw);lv=tp==3;wild=np.where(lv,ss(60.6,59.4,d+(fbm(x/45,z/45,2,1)-.5)*10),wild)   # 丘の上は野の草原。ラベンダーは畔できっぱり終わる
    bk=np.where(lv,ss(2.2,.6,np.abs(d+(fbm(x/45,z/45,2,1)-.5)*10-61)),0.);c=c*(1-bk[...,None]*.7)+lch(.40,.080,126)*(bk*.7)[...,None]
    m=fbm(x/9,z/9,4,3);w=lch(.545,.100,119)*(1-m[...,None])+lch(.705,.090,95)*m[...,None];g_=(ss(.50,.66,fbm(x/40+3,z/40+8,4,6))*.62)[...,None];w=w*(1-g_)+lch(.475,.100,128)*g_;tu=ss(.56,.72,fbm(x/2.7,z/2.7,3,7))[...,None];w=w*(1-.34*tu)*(1+.10*ss(.62,.75,fbm(x/6+5,z/6,3,2)))[...,None];c=c*(1-wild[...,None])+w*wild[...,None]
    r=np.hypot(x,z);fo=ss(.50,.60,fbm(x/210+2,z/210+8,4,5))*ss(330,900,r);c=c*(1-fo[...,None])+lch(.37,.062,135)*(.8+.4*n)[...,None]*fo[...,None]
    dp=dist(_tp,x,z);return c,dist(_tv,x,z),dp,wild,fo,e
if __name__=='__main__':
    # ---- 極座標の網 ----
    nr,na=300,640;t=np.linspace(0,1,nr);R=.02+np.where(t<.42,t/.42*24,24*np.exp((t-.42)/.58*np.log(7200/24)));a=np.arange(na)/na*2*np.pi;A,RR=np.meshgrid(a,R);X=np.sin(A)*RR;Z=-np.cos(A)*RR;Y=H(X,Z);e=.12+RR*.006
    N=nrm(np.stack([-(H(X+e,Z)-H(X-e,Z))/(2*e),np.ones_like(X),-(H(X,Z+e)-H(X,Z-e))/(2*e)],-1));P=np.stack([X,Y,Z],-1).reshape(-1,3);F=grid(na,nr,True);
    if normals(P[:],F)[:,1].mean()<0:F=F[:,::-1]
    # 周りの起伏によるかげり（高さ場の見上げ角の平均）
    ao=np.ones_like(X);
    for q in range(10):
        an=q/10*6.283;mxs=np.zeros_like(X)
        for s in(.4,1.5,5,14,40,110):s2=s*(1+RR/60);mxs=np.maximum(mxs,(H(X+np.cos(an)*s2,Z+np.sin(an)*s2)-Y-.02)/s2)
        ao-=np.sin(np.arctan(mxs))/10*.9
    pd=np.clip(dist(_tp,X,Z)/8,0,1);wd=np.clip(dist(_tv,X,Z)/60,0,1);wl=np.clip(ss(78,46,dist(_tr,X,Z)+(fbm(X/30,Z/30,3,1)-.5)*40),0,1)
    att=np.stack([ao,pd,wd,wl],-1).reshape(-1,4)
    # ---- 色の地図：±1200 m ----
    S=2048;q=(np.arange(S)+.5)/S*2400-1200;gx,gz=np.meshgrid(q,q);col,dv,dp,wild,fo,ed=ground_color(gx,gz);im=np.sqrt(np.clip(col,0,1));Image.fromarray(np.round(im*255).astype('u1')).save('work/ground.webp',quality=90,method=6)
    # ---- 高さの表：±256 m を 1 m で ----
    q=np.arange(513)-256.;hx,hz=np.meshgrid(q,q);HT=H(hx,hz)
    # ---- 木：生け垣・川辺・森。距離で段分けは描画側 ----
    T=[];n=0
    q=np.random.default_rng(3);cx=q.uniform(-1500,1500,90000);cz=q.uniform(-1900,900,90000);i,e=field(cx,cz);r=np.hypot(cx,cz);dv=dist(_tv,cx,cz);dr=dist(_tr,cx,cz);fo=fbm(cx/210+2,cz/210+8,4,5);u=q.random(90000)
    keep=(dr>66)&(dv>17)&(((e<3.2)&(u<.55))|((dv<34)&(u<.30))|((fo>.565)&(r>420)&(u<.42))|(u<.0025))
    cx,cz,r=cx[keep],cz[keep],r[keep];ok=np.ones(len(cx),bool);tr=cKDTree(np.stack([cx,cz],1))
    for k in range(len(cx)):
        if ok[k]:
            for j in tr.query_ball_point([cx[k],cz[k]],3.6+r[k]*.0035):
                if j>k:ok[j]=False
    cx,cz=cx[ok],cz[ok];s=q.uniform(.7,1.35,len(cx));kind=(q.random(len(cx))<np.where(dist(_tv,cx,cz)<34,.6,.12)).astype(float);T=np.stack([cx,H(cx,cz)-.3,cz,s,q.uniform(0,6.283,len(cx)),kind,q.random(len(cx)),0*cx],1)
    # ---- 生け垣：丘のふもとの畑の境に沿って低い茂み（木と同じ形を縮めて埋める） ----
    bx=q.uniform(-330,330,260000);bz=q.uniform(-330,330,260000);_,be=field(bx,bz);br=np.hypot(bx,bz);k=(be<.75)&(dist(_tr,bx,bz)>70)&(dist(_tv,bx,bz)>15)&(br<330)&(fbm(bx/38+4,bz/38+1,3,8)>.36);bx,bz=bx[k],bz[k];ok=np.ones(len(bx),bool);tr=cKDTree(np.stack([bx,bz],1))
    for i in range(len(bx)):
        if ok[i]:
            for j in tr.query_ball_point([bx[i],bz[i]],1.75):
                if j>i:ok[j]=False
    bx,bz=bx[ok],bz[ok];s=q.uniform(.30,.50,len(bx));B=np.stack([bx,H(bx,bz)-s*2.35,bz,s,q.uniform(0,6.283,len(bx)),0*bx,q.random(len(bx)),0*bx+1],1);print('生け垣',len(B));T=np.r_[T,B]
    # ---- 丘の腹の茂みと、ぽつんと立つ木：谷筋に寄り集まって生える ----
    gx_=q.uniform(-260,200,60000);gz_=q.uniform(-330,160,60000);gd=dist(_tr,gx_,gz_);md=np.min([np.hypot(gx_-m_[0],gz_-m_[1]) for m_ in MILLS],0);cl=fbm(gx_/24+7,gz_/24+3,3,5);hol=H(gx_+9,gz_)+H(gx_-9,gz_)+H(gx_,gz_+9)+H(gx_,gz_-9)-4*H(gx_,gz_)
    k=(gd>24)&(gd<72)&(md>17)&(dist(_tp,gx_,gz_)>9)&(np.hypot(gx_,gz_)>34)&(dist(_tv,gx_,gz_)>18)&(cl+np.clip(hol,-1,1)*.05>.60);gx_,gz_=gx_[k],gz_[k];tr=cKDTree(np.stack([gx_,gz_],1)) if len(gx_) else None;ok=np.ones(len(gx_),bool)
    for i in range(len(gx_)):
        if ok[i]:
            for j in tr.query_ball_point([gx_[i],gz_[i]],2.1+2.2*((i*7919)%97)/97):
                if j>i:ok[j]=False
    gx_,gz_=gx_[ok],gz_[ok];big=q.random(len(gx_))<.07;s=np.where(big,q.uniform(.62,.95,len(gx_)),q.uniform(.16,.42,len(gx_)));T=np.r_[T,np.stack([gx_,H(gx_,gz_)-np.where(big,.3,s*2.3),gz_,s,q.uniform(0,6.283,len(gx_)),0*gx_,q.random(len(gx_)),(~big).astype(float)],1)];print('丘の茂み',len(gx_),'木',int(big.sum()))
    print('網',len(P),len(F),'木',len(T),'高さ',Y.min().round(1),Y.max().round(1),'かげり',ao.min().round(2))
    mill=[[x,float(H(x,z)),z,s,p] for x,z,s,p in MILLS]
    save('work/land.bin',dict(p=(P,'f4'),n=(np.round(np.c_[N.reshape(-1,3),np.zeros(len(P))]*127),'i1'),a=(np.round(np.clip(att,0,1)*255),'u1'),i=(F.reshape(-1),'u4'),h=(HT.ravel(),'f4'),tree=(T,'f4'),path=(PATH[::3],'f4')),dict(mills=mill))
    # ---- 畝の向き・作物・境までの距離（描画側が筋を描くための表。2 m 目、可逆） ----
    q=(np.arange(1200)+.5)*2-1200;gx,gz=np.meshgrid(q,q);i,e=field(gx,gz);from PIL import Image
    Image.fromarray(np.stack([np.round((TANG[i]+.4)/2.4*255),TYPE[i]*40+20,np.clip(e*12,0,255)],-1).astype(np.uint8)).save('work/fields.webp',lossless=True,quality=100,method=6)
