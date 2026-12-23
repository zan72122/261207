"""薄明の空 → build/sky.npy (H,W,3) 線形sRGB放射輝度。使い方: sky.py [W=4096] [--clear-only]。式と係数は NOTES.md。"""
import sys,os;os.environ.setdefault("OMP_WAIT_POLICY","passive");os.environ.setdefault("OMP_NUM_THREADS","4");R_=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));sys.path.insert(0,R_)
import numpy as np,ctypes as C,subprocess,time,hashlib
from scipy.interpolate import RectBivariateSpline,PchipInterpolator
from core import native as nt
D_=os.path.dirname(os.path.abspath(__file__));SO=R_+'/build/mountains_sky.so'
if not os.path.exists(SO) or os.path.getmtime(SO)<os.path.getmtime(D_+'/sky.cpp'): subprocess.check_call(['g++','-O3','-march=native','-ffast-math','-fopenmp','-shared','-fPIC','-std=c++17','-o',SO,D_+'/sky.cpp'])
L=C.CDLL(SO);NL=28;LAM=np.linspace(380,720,NL)
f64=lambda a:a.ctypes.data_as(C.POINTER(C.c_double));f32=lambda a:a.ctypes.data_as(C.POINTER(C.c_float));d=C.c_double;f=C.c_float
P=dict(sun_el=-5.8,sun_az=307.,aod=.055,saod=.010,du=360.,alb=.75)
def cmf(l):
    g=lambda x,m,a,b:np.exp(-.5*((x-m)*np.where(x<m,a,b))**2)   # Wyman 2013
    return np.stack([1.056*g(l,599.8,.0264,.0323)+.362*g(l,442.,.0624,.0374)-.065*g(l,501.1,.0490,.0382),.821*g(l,568.8,.0213,.0247)+.286*g(l,530.9,.0613,.0322),1.217*g(l,437.,.0845,.0278)+.681*g(l,459.,.0385,.0725)],-1)
M=np.array([[3.2404542,-1.5371385,-.4985314],[-.9692660,1.8760108,.0415560],[.0556434,-.2040259,1.0572252]])
CM=cmf(LAM)@M.T*(LAM[1]-LAM[0])/106.9
def rgb(sp): return sp@CM   # 分光放射輝度→線形sRGB(D65白へ相対。負値は後で彩度圧縮)
def gamut(x,mn=.02):
    """sRGB色域外(負)を輝度保存で彩度圧縮"""
    Y=np.maximum((x*[.2126,.7152,.0722]).sum(-1,keepdims=True),1e-9);lo=x.min(-1,keepdims=True);t=np.where(lo<mn*Y,(Y-mn*Y)/np.maximum(Y-lo,1e-9),1.);return Y+(x-Y)*t
def clear(p,ne=150,na=73):
    c=R_+'/build/mountains_clear_%s.npz'%hashlib.md5(repr((sorted(p.items()),ne,na)).encode()).hexdigest()[:10]
    if os.path.exists(c): z=np.load(c);return z['el'],z['az'],z['o'],z['tr']
    u=np.linspace(0,1,ne);el=np.pi/2*u**2.2;az=np.pi*np.linspace(0,1,na)**1.25;o=np.zeros((ne,na,NL));tr=np.zeros((ne,NL))
    L.clear_sky(d(np.radians(p['sun_el'])),d(p['aod']),d(p['saod']),d(p['du']),d(p['alb']),f64(el),ne,f64(az),na,f64(o),f64(tr));np.savez(c,el=el,az=az,o=o,tr=tr);return el,az,o,tr
def sample(el,az,G,E,A):
    """el>=0, A: 太陽方位からの差(絶対値)"""
    u=(np.maximum(E,0)/(np.pi/2))**(1/2.2);v=(np.abs(A)/np.pi)**(1/1.25);iu=np.linspace(0,1,len(el));iv=np.linspace(0,1,len(az));return np.stack([RectBivariateSpline(iu,iv,G[...,k],kx=3,ky=3).ev(u,v) for k in range(3)],-1)
def horizon(sky):
    """仰角0.36°未満は雲の光線追跡が打ち切られて段差が出るので、0.36°の色を水面の端(-0.23°)まで赤みへ緩く落としながら延ばし、以下は暗い青へ"""
    H=len(sky);E=np.degrees(np.pi/2-(np.arange(H)+.5)/H*np.pi);hi=int(np.argmax(E<.36));h0=sky[hi-2:hi].mean(0);h0=(np.roll(h0,1,0)+h0+np.roll(h0,-1,0))/3;e=E[hi:];g=np.clip((.36-e)/.66,0,1)[:,None,None];h=h0[None]*(1-g*np.array([.16,.30,.26]))
    b=-e;t=np.clip((b-.25)/3.,0,1);t=(t*t*(3-2*t))[:,None,None];deep=np.array([.030,.044,.095]);k=np.clip((b-3)/40,0,1)[:,None,None];hd=h0[None]*np.array([.045,.045,.055]);sky[hi:]=(h*(1-t)+t*(hd+deep)*(1-.45*k)).astype(np.float32);return sky
def west(sky):
    """残照を画面の外(方位 316°より西)へ広げる手合わせの係数: 主峰の南西斜面へ届く暖かい照度を増やし、遠近の段を付ける。
    WEST=(中心方位, 幅σ°, 仰角の減衰°, 倍率)。計算値(太陽方位307°)では西の残照は 1/4 の明るさで、これは絵のための誇張"""
    H,W=sky.shape[:2];E=90-(np.arange(H)+.5)/H*180;A=(np.arange(W)+.5)/W*360;c,w,e1,g=WEST;k=np.exp(-.5*(((A-c+180)%360-180)/w)**2)*np.clip((316-A)/14,0,1)*(A>150);v=np.exp(-np.maximum(E,0)/e1)*(E>-.4);return sky*(1+(g-1)*(v[:,None]*k[None])[...,None]*np.array([1.,.85,.55],np.float32)).astype(np.float32)
def planck_rgb(T): l=LAM*1e-9;s=1/(l**5*(np.exp(1.4387769e-2/(l*T))-1));c=gamut(rgb(s[None]))[0];return c/(c@[.2126,.7152,.0722])
def main(W=4096,only_clear=False,t0=time.time()):
    H=W//2;p=P;el,az,sp,tr=clear(p);G=rgb(sp)
    hor=G[4,0]@[.2126,.7152,.0722];mxY=(G@[.2126,.7152,.0722]).max();zen=G[-1].mean(0)@[.2126,.7152,.0722]
    print(f'[空] 単位系の比: 残照最大/天頂={mxY/zen:.1f}  {time.time()-t0:.1f}s')
    SCL=3.7/mxY;G=G*SCL;G=gamut(G)
    E=np.pi/2-(np.arange(H)+.5)/H*np.pi;A=(np.arange(W)+.5)/W*2*np.pi;saz=np.radians(p['sun_az']);dA=np.angle(np.exp(1j*(A-saz)))
    # 晴天: 方位・仰角の双3次補間
    EE,AA=np.meshgrid(E,dA,indexing='ij');sky=np.zeros((H,W,3),np.float32);up=E>-.02
    sky[up]=np.maximum(sample(el,az,G,EE[up],AA[up]),1e-4)
    if not only_clear:
        nu=int((E>0).sum())
        # 雲を照らす空の求積: 残照側の水平線を密に
        qd=[];ql=[]
        for ea,eb,nz in((0,4,14),(4,10,12),(10,25,8),(25,55,6),(55,90,3)):
            for j in range(nz):
                a0=2*np.pi*(j+.5)/nz;e=np.linspace(np.radians(ea),np.radians(eb),7);e=(e[1:]+e[:-1])/2;aa=np.linspace(-.5,.5,7)*2*np.pi/nz+a0;eg,ag=np.meshgrid(e,aa,indexing='ij');c=sample(el,az,G,eg.ravel(),np.angle(np.exp(1j*(ag.ravel())))).reshape(6,7,3);w=np.cos(e);c=(c.mean(1)*w[:,None]).sum(0)/w.sum();om=2*np.pi/nz*(np.sin(np.radians(eb))-np.sin(np.radians(ea)));em=np.radians((ea+eb)/2);qd.append([np.cos(em)*np.sin(a0+saz),np.cos(em)*np.cos(a0+saz),np.sin(em)]);ql.append(c*om)
        for j in range(4): a0=np.pi/2*j;qd.append([np.sin(a0)*.6,np.cos(a0)*.6,-.8]);ql.append(np.array([.10,.13,.22])*.8*np.pi/2)   # 雪と海からの照り返し
        qd=np.array(qd,np.float32);ql=np.array(ql,np.float32)
        # 太陽へ 100km 進んだ地点の残照の増え方(実計算)
        q=dict(p,sun_el=p['sun_el']+.9);_,_,s2,_=clear(q,40,19);Y=lambda g:float((np.maximum(rgb(g),0)@[.2126,.7152,.0722])[2:14,:6].mean());grow=np.log(Y(s2)/Y(clear(p,40,19)[2]))/100
        nsh,nss,ds=24,40,12.;hh=np.repeat(np.linspace(3,12,nsh),nss);ss=np.tile(np.arange(nss)*ds,nsh);so=np.zeros((nsh*nss,NL));L.sun_at(d(np.radians(p['sun_el'])),d(p['aod']),d(p['saod']),d(p['du']),f64(hh),f64(ss),nsh*nss,f64(so));sr=np.maximum(gamut(rgb(so)*SCL),0).astype(np.float32);sr=np.ascontiguousarray(sr)
        def win(fn,ch):
            """上半球を1024幅で粗く、主カメラの窓(方位-46..44°, 仰角<26°)を原寸で計算して継ぐ"""
            w2=min(W,1024);h2=int(w2/2);E2=np.pi/2-(np.arange(h2//2)+.5)/h2*np.pi;A2=(np.arange(w2)+.5)/w2*2*np.pi;mk=lambda e,a:np.ascontiguousarray(np.stack(np.broadcast_arrays(np.cos(e)[:,None]*np.sin(a)[None],np.cos(e)[:,None]*np.cos(a)[None],np.sin(e)[:,None]),-1).reshape(-1,3).astype(np.float32))
            import cv2;o=fn(mk(E2,A2),(h2//2,w2),ch);o=np.concatenate([o[:,-8:],o,o[:,:8]],1);k=W/w2;xx,yy=np.meshgrid((np.arange(W)+.5)/k-.5+8,(np.arange(nu)+.5)/k-.5);o=cv2.remap(o,xx.astype(np.float32),yy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
            if W>w2:
                r0=int((np.pi/2-np.radians(26))/np.pi*H);c=np.arange(-int(46/360*W),int(44/360*W));q=fn(mk(E[r0:nu],A[c%W]),(nu-r0,len(c)),ch);wy=np.clip((np.arange(nu-r0))/(.03*H),0,1)[:,None];wx=np.clip(np.minimum(np.arange(len(c)),np.arange(len(c))[::-1])/(.012*W),0,1)[None];m=(wy*wx)[...,None];o[r0:nu,c%W]=o[r0:nu,c%W]*(1-m)+q*m
            return o
        def fcl(q,sh,ch):
            n=len(q);cl=np.zeros((n,3),np.float32);ct=np.ones(n,np.float32);L.clouds(f32(q),C.c_int64(n),f32(qd),f32(ql),len(qd),f(saz),f32(sr),nsh,nss,f(ds),f(CLOUD_GAIN),f(GLOW_GAIN),f(grow),f32(cl),f32(ct));return np.concatenate([cl,ct[:,None]],1).reshape(sh+(4,))
        import hashlib;ck=R_+'/build/mountains_cloud_'+hashlib.md5((repr((W,p,CLOUD_GAIN,GLOW_GAIN))+open(os.path.dirname(os.path.abspath(__file__))+'/sky.cpp').read()).encode()).hexdigest()[:10]+'.npy'
        if os.path.exists(ck): o=np.load(ck).astype(np.float32)
        else: o=win(fcl,4);np.save(ck,o.astype(np.float16))
        cl=np.maximum(o[...,:3],0);ct=np.clip(o[...,3],0,1);print(f'[空] 雲 {time.time()-t0:.1f}s grow/100km={np.exp(grow*100):.2f} T平均={ct.mean():.3f}')
        # 遠い雲は手前の大気で空の色へ馴染む(消散は550nmの透過で代表)
        dist=np.minimum(6./np.maximum(np.sin(E[:nu]),.012),300);aer=np.exp(-dist/190.)[:,None,None]
        S=sky[:nu];T=1-(1-ct)[...,None]*aer
        # 星(等級分布 logN∝0.5m)
        rng=np.random.default_rng(1221);N=5200;st=np.zeros((nu,W,3),np.float32);z=rng.uniform(.03,1,N);a=rng.uniform(0,2*np.pi,N);mw=rng.random(N)<.38;g=rng.normal(0,.13,N);t=rng.uniform(0,2*np.pi,N);pol=np.array([.55,-.25,.80]);pol/=np.linalg.norm(pol);x1=np.cross(pol,[0,0,1.]);x1/=np.linalg.norm(x1);y1=np.cross(pol,x1);v=(np.cos(t)[:,None]*x1+np.sin(t)[:,None]*y1)+g[:,None]*pol;v/=np.linalg.norm(v,axis=1,keepdims=True);z=np.where(mw,np.abs(v[:,2]),z);a=np.where(mw,np.arctan2(v[:,0],v[:,1])%(2*np.pi),a)
        u=rng.random(N);m=np.clip(6.0+np.log10(u)/.5,-.6,6.);Tc=np.clip(rng.lognormal(np.log(6800),.38,N),2900,16000);X=1/(z+.50572*(np.degrees(np.arcsin(z))+6.07995)**-1.6364);fl=10**(-.4*(m-6))*10**(-.4*.28*(X-1))
        k=0;pe=np.arcsin(z);z[0]=np.sin(np.radians(10.6));pe[0]=np.radians(10.6);a[0]=np.radians(338.);Tc[0]=5600   # 0番は宵の明星
        for i in range(N):
            r=(np.pi/2-pe[i])/np.pi*H-.5;cc=a[i]/(2*np.pi)*W-.5;bg=float(S[min(nu-1,int(r)),int(cc)%W].mean());amp=.040*fl[i]**.78*np.clip(.30/(bg+.05),0,1.6)*np.clip((np.degrees(pe[i])-3.5)/7,0,1)
            if i==0: amp=3.6
            if amp<.012: continue
            k+=1;sg=(.50 if i else .85)*(W/4096)**.5;sx=sg/np.cos(pe[i]);r0,r1=int(np.floor(r-2)),int(np.floor(r+3));w=int(np.ceil(3*sx))+1;c0=int(np.floor(cc))-w;rr=np.arange(max(r0,0),min(r1+1,nu));ccc=np.arange(c0,c0+2*w+2);kn=np.exp(-.5*((rr[:,None]-r)/sg)**2-.5*((ccc[None]-cc)/sx)**2);st[rr[:,None],ccc[None]%W]+=(kn*min(amp,2.6 if i else 7.))[...,None]*(planck_rgb(Tc[i])**.8).astype(np.float32)
        # 宵の明星のにじみ(大気の小角散乱)と、まわりの淡い星: 残照の空でも数点だけ読める明るさ(手合わせ)
        for (sa,se,am,sg,tc) in((338.,10.6,.42,2.6,5600),(338.,10.6,.10,7.,5200),(341.9,13.0,.85,.55,8200),(334.3,13.7,.62,.55,6500),(345.6,11.2,.50,.5,7400),(331.2,12.3,.36,.5,5000),(349.4,13.9,.62,.5,9000),(354.6,12.1,.42,.5,6000)):
            r=(90-se)/180*H-.5;cc=sa/360*W-.5;w=int(4*sg)+3;rr=np.arange(int(r)-w,int(r)+w+1);ccc=np.arange(int(cc)-w,int(cc)+w+1);kn=np.exp(-.5*((rr[:,None]-r)/sg)**2-.5*((ccc[None]-cc)*np.cos(np.radians(se))/sg)**2);st[rr[:,None],ccc[None]%W]+=(kn*am)[...,None]*(planck_rgb(tc)**.8).astype(np.float32)
        print(f'[空] 星 {k} 個 {time.time()-t0:.1f}s')
        # オーロラ(3Dの幕3枚)
        au=np.zeros((nu,W,3),np.float32);res=2.;x0,y0,gx,gy=-1300.,100.,1300,900;from scipy.spatial import cKDTree
        for (ox,oy,amp,wd,sd) in((-60,560,1.,3.0,1),(120,760,.65,4.5,2),(330,470,.45,2.6,3)):
            r2=np.random.default_rng(sd);t=np.linspace(-900,1000,2600);y=oy+60*np.sin(t/210+r2.uniform(0,6))+34*np.sin(t/83+r2.uniform(0,6))+13*np.sin(t/29+r2.uniform(0,6))+.00012*t*t;x=ox+t*.75+30*np.sin(t/64+r2.uniform(0,6));c=np.stack([x,y],-1);s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]);X_,Y_=np.meshgrid(x0+np.arange(gx)*res,y0+np.arange(gy)*res);dd,ii=cKDTree(c).query(np.stack([X_.ravel(),Y_.ravel()],-1),workers=3);Dg=np.ascontiguousarray(dd.reshape(gy,gx),np.float32);Sg=np.ascontiguousarray(s[ii].reshape(gy,gx)+sd*777,np.float32)
            def fau(q,sh,ch):
                g_,r_,v_=[np.zeros(len(q),np.float32) for _ in range(3)];L.aurora(f32(q),C.c_int64(len(q)),f32(Dg),f32(Sg),gx,gy,f(x0),f(y0),f(res),f(wd),f32(g_),f32(r_),f32(v_));lim=lambda x,m:x/(1+x/m);return np.stack([lim(g_,7.),lim(r_,8.),lim(v_,8.)],-1).reshape(sh+(3,))
            o=np.maximum(win(fau,3),0);line=lambda nm:np.maximum(gamut((cmf(np.array([float(nm)]))@M.T))[0],0);CG=line(557.7);CG=CG/CG.max();CR=np.array([1.,.16,.20]);CV=np.array([.42,.16,1.])
            au+=amp*(o[...,:1]*CG*.0150+o[...,1:2]*CR*.0070+o[...,2:]*CV*.0120).astype(np.float32)
        au*=AURORA*np.clip((np.degrees(E[:nu])-4)/7,0,1)[:,None,None];print(f'[空] オーロラ最大 {au.max():.3f} {time.time()-t0:.1f}s')
        au*=np.clip(.75/(S@np.array([.2126,.7152,.0722],np.float32)+.12),0,1)[...,None]   # 明るい残照の前では見えにくい
        azd=(np.degrees(A)[None]+180)%360-180+.32*(np.degrees(E[:nu])[:,None]-10);au*=(1+AUR_ONE*sum(k*np.exp(-.5*((azd-c)/w)**2) for c,w,k in((-3.4,.8,.45),(-.6,1.0,1.),(1.9,.7,.6),(4.3,.6,.35)))*np.clip((np.degrees(E[:nu])[:,None]-5.5)/5,0,1)**1.5).astype(np.float32)[...,None]   # 主峰の左上に1筋だけ読める明るさ(手合わせ)
        sky[:nu]=(S+st+au)*T+cl*aer
    sky=west(horizon(sky))
    sky=np.maximum(sky,1e-4);w=np.cos(E)[:,None]*np.maximum(np.sin(E),0)[:,None]*(np.pi/H)*(2*np.pi/W);Eh=(sky*w[...,None]).sum((0,1));Yl=lambda c:float(np.dot(c,[.2126,.7152,.0722]))
    print(f'[空] 雪面照度 E={Eh.round(3)} Y={Yl(Eh):.3f} 雪輝度≒{Yl(Eh)*.93/np.pi:.3f} 天頂={sky[:8].mean((0,1)).round(3)} Ymax={(sky@[.2126,.7152,.0722]).max():.2f}')
    for a in(-38,-20,-5,12,28): print('az',a,[tuple(sky[int((90-e)/180*H),int((a%360)/360*W)].round(3).tolist()) for e in(.5,3,7,12,20,45)])
    out=R_+'/build/sky.npy';np.save(out+'.tmp.npy',sky.astype(np.float32));os.replace(out+'.tmp.npy',out);print(out,sky.shape,f'{time.time()-t0:.1f}s');return sky
CLOUD_GAIN=1.3;GLOW_GAIN=4.6;AURORA=2.4;AUR_ONE=3.;WEST=(272.,26.,11.,4.)
def preview(sky):
    import cv2;from render import post;H,W=sky.shape[:2];o=R_+'/wip/mountains/'
    x=cv2.resize(np.roll(sky,W//2,1),(2048,1024),interpolation=cv2.INTER_AREA);cv2.imwrite(o+'sky_all.png',post.grade(x*.7)[...,::-1])
    # 主カメラ相当の透視窓
    from core import cameras
    c=cameras.CAM['full'];o_=np.array(c['o']);fw=np.array(c['t'])-o_;fw/=np.linalg.norm(fw);r=np.cross(fw,[0,0,1]);r/=np.linalg.norm(r);u=np.cross(r,fw);w,h=1920,1080;k=np.tan(np.radians(33));X,Y=np.meshgrid((np.arange(w)+.5)/w*2-1,(1-(np.arange(h)+.5)/h*2)*h/w);v=fw+k*(X[...,None]*r+Y[...,None]*u);v/=np.linalg.norm(v,axis=-1,keepdims=True);az=np.arctan2(v[...,0],v[...,1])%(2*np.pi);e=np.arcsin(v[...,2]);im=cv2.remap(sky,(az/2/np.pi*W-.5).astype(np.float32),((np.pi/2-e)/np.pi*H-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP);cv2.imwrite(o+'sky_cam.png',post.grade(im*.7)[:560,:,::-1])
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if not x.startswith('-')];s=main(int(a[0]) if a else 4096,'--clear-only' in sys.argv);preview(s)
