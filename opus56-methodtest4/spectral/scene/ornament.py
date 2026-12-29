"""装飾文様: 壁布(オジー格子のダマスク)・絨毯・寄木・放射貼りの天板。すべて手続き生成、色は OKLCH 宣言"""
import numpy as np,cv2
from geolib import *
def noise(h,w,beta=1.6,seed=0,ax=1,ay=1):
    r=np.random.default_rng(seed);f=np.hypot(np.fft.fftfreq(h)[:,None]*h*ay,np.fft.fftfreq(w)[None]*w*ax);f[0,0]=1;s=np.fft.ifft2(np.fft.fft2(r.normal(size=(h,w)))/f**beta*(f>0)).real;s=(s-s.mean())/s.std();return np.clip(0.5+s*0.2,0,1)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def petal(c,ang,l,w,n=28,tip=0.62,bend=0.0):
    t=np.linspace(0,1,n);h=w*0.5*np.sin(np.pi*t**tip)**0.9;a=np.radians(ang)+bend*t;dx=np.cumsum(np.cos(a))/n*l;dy=np.cumsum(np.sin(a))/n*l;P=np.stack([dx-dx[0],dy-dy[0]],1);nn=np.stack([-np.sin(a),np.cos(a)],1);return np.asarray(c)+np.vstack([P+nn*h[:,None],(P-nn*h[:,None])[::-1]])
def stroke(p,w0,w1=None):
    """幅の変わる帯を多角形で"""
    p=np.asarray(p,float);w=np.linspace(w0,w0 if w1 is None else w1,len(p));t=nrm(np.gradient(p,axis=0));n=np.stack([-t[:,1],t[:,0]],1);return np.vstack([p+n*w[:,None]/2,(p-n*w[:,None]/2)[::-1]])
def spiral(c,r,a0,turn,n=60,end=0.12):
    t=np.linspace(0,1,n);a=np.radians(a0+turn*t);q=r*(1-(1-end)*t**0.85);return np.stack([c[0]+q*np.cos(a),c[1]+q*np.sin(a)],1)
def cr(p,n=60): p=np.asarray(p,float);return spline(np.column_stack([p,np.zeros(len(p))]),n)[:,:2]
class Canvas:
    def __init__(s,w,h,W,H,ss_=3): s.w,s.h,s.W,s.H,s.k=w,h,W,H,ss_;s.a=np.zeros((h*ss_,w*ss_),np.float32)
    def poly(s,P,v=1.0,sym=True,drop=False):
        for sx in ((1,-1) if sym else (1,)):
            for ox in (-1,0,1):
                for oy in (-1,0,1):
                    for d in ((0,1) if drop else (0,)):
                        Q=np.asarray(P)*[sx,1]+[s.W/2+ox*s.W+d*s.W/2,oy*s.H+d*s.H/2];cv2.fillPoly(s.a,[np.round(Q*[s.w*s.k/s.W,s.h*s.k/s.H]*16).astype(np.int32)],float(v),cv2.LINE_AA,4)
    def out(s): return cv2.resize(s.a,(s.w,s.h),interpolation=cv2.INTER_AREA)[::-1]
def damask(name,a=(0.40,0.050,262),b=(0.485,0.058,256),w=1024,h=1536):
    """横1 x 縦1.5 の半歩落ち文様。UV は 1単位=1柄"""
    c=Canvas(w,h,1.0,1.5);y=np.linspace(-0.75,0.75,160);og=np.stack([0.25+0.215*np.cos(2*np.pi*y/1.5),y],1)
    D=lambda P,v=1.0:c.poly(P,v,True,True)
    og1=np.stack([0.25*(1+0.90*np.cos(2*np.pi*y/1.5)),y],1)
    D(stroke(og1+[0.004,0],0.020));D(stroke(og1+[0.026,0],0.006))
    for t in np.linspace(0.06,0.94,15):            # 格子に沿う小葉
        i=int(t*159);tg=nrm(og1[min(159,i+2)]-og1[max(0,i-2)]);a_=np.degrees(np.arctan2(tg[1],tg[0]));D(petal(og1[i],a_-52,0.062,0.026));D(petal(og1[i],a_+52,0.050,0.022))
    # 中央の棕櫚文
    B=np.array([0,-0.03])
    for a_,l,wd in ((90,0.36,0.105),(68,0.335,0.080),(47,0.30,0.076),(26,0.25,0.070),(4,0.195,0.060),(-20,0.145,0.048)): D(petal(B+[0.012*np.cos(np.radians(a_)),0.0],a_,l,wd,bend=-0.25 if a_<90 else 0));
    for a_,l,wd in ((90,0.25,0.050),(68,0.23,0.034),(47,0.20,0.032),(26,0.16,0.030),(4,0.12,0.024)): D(petal(B+[0.014*np.cos(np.radians(a_)),0.03*np.sin(np.radians(a_))],a_,l,wd,bend=-0.25 if a_<90 else 0),0.35)
    D(petal(B+[0,-0.055],90,0.075,0.075),1.0);D(petal(B+[0,-0.045],90,0.05,0.036),0.3)
    # 下の渦と垂れ
    s1=spiral((0.115,-0.165),0.075,120,-560);D(stroke(np.vstack([cr([(0.008,-0.075),(0.03,-0.10),(0.075,-0.098)],20),s1[2:]]),0.020,0.008));D(petal((0.045,-0.10),35,0.10,0.040,bend=-.5));D(petal((0.175,-0.14),70,0.085,0.036,bend=.4));D(petal((0.165,-0.215),-40,0.085,0.034,bend=.6))
    s2=spiral((0.060,-0.300),0.046,100,-520);D(stroke(np.vstack([cr([(0.004,-0.18),(0.012,-0.22),(0.045,-0.252)],20),s2[2:]]),0.015,0.006))
    D(petal((0,-0.12),-90,0.17,0.050));D(petal((0,-0.33),-90,0.12,0.062));D(petal((0,-0.115),-90,0.10,0.016),0.3)
    s3=spiral((0.075,0.375),0.048,250,520);D(stroke(np.vstack([cr([(0.0,0.31),(0.02,0.325),(0.05,0.332)],16),s3[2:]]),0.013,0.005));D(petal((0,0.35),90,0.15,0.060));D(petal((0.012,0.37),58,0.10,0.032,bend=-.4))
    m=np.clip(c.out(),0,1);m=cv2.GaussianBlur(m,(0,0),0.8);nn=noise(h,w,1.1,4);yy,xx=np.mgrid[0:h,0:w];we=0.5+0.5*np.sin(yy*np.pi*0.5);wf=0.5+0.5*np.sin((xx+yy)*np.pi*0.5);L=a[0]+(b[0]-a[0])*m+0.018*(nn-.5)+0.006*(we*m+wf*(1-m))
    write_img(oklch(L,a[1]+(b[1]-a[1])*m,a[2]+(b[2]-a[2])*m),name);write_img(np.clip(0.30+0.40*cv2.GaussianBlur(m,(0,0),2.2)+0.10*np.where(m>.5,we,wf),0,1),name+'_b');write_img(np.clip(0.62-0.24*m,0,1),name+'_r');return f'data/{name}.tex',f'data/{name}_b.tex'
def rug(name,n=2048):
    """円形絨毯: 中央メダイヨン + 唐草の地 + 棕櫚の縁"""
    k=1;c=lambda *q:oklch(*q);A=c(0.315,0.098,8);A2=c(0.36,0.10,14);B=c(0.285,0.060,268);G=c(0.70,0.085,82);I=c(0.83,0.035,82);R=c(0.52,0.115,30);T=c(0.47,0.055,215)
    img=np.zeros((n,n,3),np.float32);img[:]=A;C=n/2
    def P(q,col,m=1,ph=0.0,mir=False):
        q=np.asarray(q)
        for sg in ((1,-1) if mir else (1,)):
            for i in range(m):
                a=2*np.pi*(i+ph)/m;x=q[:,0]*np.cos(a)-sg*q[:,1]*np.sin(a);y=q[:,0]*np.sin(a)+sg*q[:,1]*np.cos(a);cv2.fillPoly(img,[np.round((np.stack([x,y],1)*C+C)*16).astype(np.int32)],[float(v) for v in col],cv2.LINE_AA,4)
    def ring(r0,r1,col): a=np.linspace(0,2*np.pi,721);P(np.vstack([np.stack([r1*np.cos(a),r1*np.sin(a)],1),np.stack([r0*np.cos(a[::-1]),r0*np.sin(a[::-1])],1)]),col)
    S=lambda q,w0,w1=None:stroke(q,w0,w1)
    # 地の唐草
    for j,(r,m) in enumerate(((0.47,16),(0.62,16))):
        for mir in (False,True):
            P(S(spiral((r,0.052),0.050,-90,(1 if j==0 else -1)*500),0.0065,0.003),G,m,0.0,mir);P(petal((r+0.045,0.03),20,0.055,0.022),T,m,0.0,mir);P(petal((r-0.03,0.085),120,0.050,0.020),R,m,0.0,mir)
        for a_ in range(0,360,60): P(petal((r,0.0),a_,0.030,0.020),I if a_%120 else R,m,0.5)
        P(petal((r-0.006,0),0,0.012,0.012),G,m,0.5)
    # メダイヨン
    def lobe(r0,r1,m,col): 
        a=np.linspace(0,2*np.pi,2400);f=np.abs(np.cos(a*m/2));r=r0+(r1-r0)*(1-(1-f)**1.6);P(np.stack([r*np.cos(a),r*np.sin(a)],1),col)
    lobe(0.330,0.415,16,G);lobe(0.322,0.405,16,B);lobe(0.300,0.375,16,T);lobe(0.292,0.366,16,B)
    for a_,l,w,cc in ((0,0.115,0.044,I),(28,0.085,0.028,R),(-28,0.085,0.028,R)): P(petal((0.215,0),a_,l,w),cc,16)
    P(petal((0.225,0),0,0.075,0.022),A,16);lobe(0.180,0.215,16,G);lobe(0.172,0.206,16,A2)
    for mir in (False,True): P(S(spiral((0.128,0.022),0.022,-90,430),0.004,0.002),G,8,0.5,mir)
    for a_ in (0,): P(petal((0.05,0),0,0.125,0.050),I,8);P(petal((0.055,0),0,0.085,0.026),B,8)
    ring(0,0.052,G);ring(0,0.044,R);P(petal((0,0),0,0.040,0.020),I,8)
    # 縁
    ring(0.735,0.747,G);ring(0.747,0.935,B);ring(0.935,0.947,G);ring(0.947,0.985,A2);ring(0.985,1.0,G)
    m=28;a=np.linspace(0,1,40);wv=np.stack([(0.842+0.040*np.sin(2*np.pi*a))*np.cos(2*np.pi*a/m*1.0),(0.842+0.040*np.sin(2*np.pi*a))*np.sin(2*np.pi*a/m)],1);P(S(wv,0.007),G,m)
    for a_,l,w,cc in ((90,.0,0,I),(0,0.062,0.030,I),(40,0.050,0.022,R),(-40,0.050,0.022,R),(180,0.030,0.020,G)): 
        if l: P(petal((0.835,0.0),a_,l,w),cc,m,0.25);P(petal((0.850,0.0),180-a_,l,w),cc,m,0.75)
    for i in range(1): P(petal((0.952,0),35,0.036,0.014),G,72);P(petal((0.952,0),-35,0.036,0.014),I,72)
    y,x=np.mgrid[0:n,0:n];nn=noise(n,n,0.5,9);kn=0.5+0.5*np.sin(x*np.pi/2)*np.sin(y*np.pi/2);im=np.clip(img*(0.74+0.38*nn+0.10*kn)[...,None],0,1);write_img(im,name);write_img(np.clip(0.35+0.4*noise(n,n,0.25,10)+0.25*kn,0,1),name+'_b');return f'data/{name}.tex',f'data/{name}_b.tex'
def grain(h,w,seed,stretch=26,warp=0.055):
    """板目: 年輪の断面を斜めに切った縞 + 導管"""
    r=np.random.default_rng(seed);y,x=np.mgrid[0:h,0:w]/max(h,w);lo=noise(h,w,2.4,seed,3.0,0.6)-0.5;d=np.hypot((x-r.uniform(.3,.7))*1.0+lo*warp*6,0.16+0.10*(y-0.5)+lo*warp);ring=np.mod(d*stretch+0.9*(noise(h,w,2.0,seed+5,2,.5)-.5),1);ring=ss(0,0.75,ring)*(1-ss(0.88,1.0,ring));po=noise(h,w,0.55,seed+1,1.0,70);po2=noise(h,w,0.9,seed+2,2.0,90);return ring,po,po2
def wood(name,base,n=1024,planks=4,seed=1,seam=0.55,stretch=20):
    y,x=np.mgrid[0:n,0:n]/n;L0,C0,H0=base;L=np.zeros((n,n));C=np.zeros((n,n));Hh=np.zeros((n,n));bp=np.zeros((n,n));r=np.random.default_rng(seed);w=n//planks
    for i in range(planks):
        g,po,p2=grain(n,w,seed*17+i,stretch);t=r.uniform(-1,1);sl=slice(i*w,(i+1)*w if i<planks-1 else n);k=(sl.stop-sl.start);g,po,p2=[cv2.resize(q,(k,n)) for q in (g,po,p2)]
        L[:,sl]=L0*(1+0.07*t)*(1-0.11*g)*(0.90+0.20*po)*(0.95+0.10*p2);C[:,sl]=C0*(1+0.10*g);Hh[:,sl]=H0+3*t-4*g;bp[:,sl]=0.6+0.25*(po-.5)-0.05*g
    e=np.minimum(np.mod(x*planks,1),1-np.mod(x*planks,1));q=np.exp(-(e/0.010)**2);write_img(oklch(L*(1-seam*q),C,Hh),name);write_img(np.clip(bp-0.45*q,0,1),name+'_b');return f'data/{name}.tex',f'data/{name}_b.tex'
def velvet(name,base,n=2048):
    """ビロード: 毛足の向きのむら(指でなでた跡)と細かな毛羽。色と起伏の2枚"""
    nap=noise(n,n,1.9,31,1.0,2.2);f=np.random.default_rng(32).normal(size=(n,n)).astype(np.float32);f=cv2.GaussianBlur(f,(0,0),0.9,sigmaY=1.8);f/=f.std();L=base[0]*(1+0.55*(nap-0.5))*(1+0.13*f);img=oklch(np.clip(L,0.03,0.9),np.full_like(L,base[1])*(1+0.25*(nap-0.5)),np.full_like(L,base[2]));write_img(img,name);write_img(np.clip(0.5+0.16*f+0.5*(nap-0.5),0,1),name+'_b');return f'data/{name}.tex',f'data/{name}_b.tex'
def tabletop(name,n=2048,m=16):
    """放射状に杢を合わせた天板 + 淡色の象嵌線。UV 中心 0.5、半径 0.5 で縁"""
    y,x=(np.mgrid[0:n,0:n]+.5)/n*2-1;r=np.hypot(x,y);a=np.mod(np.arctan2(y,x)/(2*np.pi)*m,m);i=np.floor(a).astype(int);f=a-i;f=np.where(i%2==0,f,1-f);g,po,p2=grain(1024,512,77,9.0);U=(np.clip(f,0,1)*511).astype(np.float32);V=(np.clip(1-r,0,1)*1023).astype(np.float32);S=lambda q:cv2.remap(q.astype(np.float32),U,V,cv2.INTER_LINEAR);g,po,p2=S(g),S(po),S(p2)
    L=0.330*(1-0.12*g)*(0.86+0.28*po)*(0.95+0.10*p2);C=0.066*(1+0.1*g);H=48-5*g;e=np.minimum(f,1-f)*r*2*np.pi/m;L=L*(1-0.30*np.exp(-(e/0.0016)**2))
    # 外周の帯: 濃色の縁 + 象嵌2本
    th=np.arctan2(y,x);bd=(r>0.845);gb=noise(n,n,0.7,31,1,1);L=np.where(bd,0.235*(0.85+0.3*gb),L);C=np.where(bd,0.040,C);H=np.where(bd,38,H)
    ln=np.exp(-((r-0.845)/0.0042)**4)+np.exp(-((r-0.925)/0.0030)**4)+np.exp(-((r-0.300)/0.0030)**4);dz=(np.abs(r-0.885)/0.018+np.abs(np.mod(th/(2*np.pi)*96,1)-.5)*2/0.62<1);ln=np.clip(ln+dz,0,1);rr=r/0.30;st=(rr<0.95)&(np.abs(np.mod(th/(2*np.pi)*16,1)-.5)*2<(1-np.abs(rr*2-0.95)));
    ic=oklch(0.68,0.070,78);dk=oklch(0.225,0.035,40);col=oklch(L,C,H);stc=np.where((np.mod(np.floor(th/(2*np.pi)*32),2)==0)[...,None],ic,oklch(0.50,0.085,60));col=np.where((r<0.30)[...,None],dk*(0.85+0.3*gb[...,None]),col);col=np.where(st[...,None],stc*(0.85+0.3*gb[...,None]),col);col=col*(1-ln[...,None])+ic*ln[...,None]
    write_img(cv2.GaussianBlur(col.astype(np.float32),(0,0),0.7),name);write_img(np.clip(0.5+0.12*(po-.5),0,1),name+'_b');return f'data/{name}.tex',f'data/{name}_b.tex'
def herring(name,n=2048,N=4,cells=16):
    """ヘリンボーン張り(板の長さ:幅=N)。周期的"""
    y,x=np.mgrid[0:n,0:n]/n*cells;i=np.floor(x);j=np.floor(y);fx=x-i;fy=y-j;k=np.mod(i-j,2*N);h=k<N;al=np.where(h,(k+fx)/N,(2*N-1-k+fy)/N);ac=np.where(h,fy,fx);bi=np.where(h,np.mod(i-k,cells),np.mod(i,cells)).astype(int);bj=np.where(h,np.mod(j,cells),np.mod(j-(2*N-1-k),cells)).astype(int);r=np.random.default_rng(3).uniform(size=(cells,cells,2,4));q=r[bi,bj,h.astype(int)]
    g,po,p2=grain(1024,1024,55,16.0);U=np.mod(q[...,0]+ac*0.22,1)*1023;V=np.mod(q[...,1]+al*0.8,1)*1023;S=lambda a:cv2.remap(a.astype(np.float32),U.astype(np.float32),V.astype(np.float32),cv2.INTER_LINEAR);g,po,p2=S(g),S(po),S(p2);e=np.minimum(np.minimum(ac,1-ac),np.minimum(al,1-al)*N);gap=np.exp(-(e/0.022)**2);L=0.385*(0.80+0.34*q[...,2])*(1-0.20*g)*(0.90+0.20*po);C=0.058+0.014*q[...,3];write_img(oklch(L*(1-0.62*gap),C,56+8*q[...,3]-4*g),name);write_img(np.clip(0.6+0.10*(po-.5)-0.5*gap,0,1),name+'_b');return f'data/{name}.tex',f'data/{name}_b.tex'
