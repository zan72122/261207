"""屋根・軒・雪冠(street 専用)。core/grammar の屋根は持送りが水平な箱で、急勾配だと屋根板を突き抜けて雪を裂くため作り直した。
雪は煙突と屋根窓を除いた形に積もらせてから差し込む(根元に穴が開かない)。滑落跡・棟の吹きさらし・畝を厚みの場で作る"""
import numpy as np
from scipy.ndimage import gaussian_filter, label
from core.mb import *
from core import snow as S, grammar as G, native as nt
PI=np.pi;ST=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def frame_of(axis,w,d): return (trans(0,d/2,0),d,w) if axis=='x' else (trans(0,d/2,0)@rotz(90),w,d)
def roof(c,w,d,z,pitch,st,axis='x',over=.38,rake=.28,stepped=False,wall=None,hip=0.):
    m,rng=c.m,c.rng;R,sp,ln=frame_of(axis,w,d);a=np.radians(pitch);h=sp/2*np.tan(a);mt=st['roof'];tr=st['trim'];t=.16;wall=wall or st['wall'];P=lambda *q:xf(np.array(q,float),R);ov=over;zb=z-ov*np.tan(a);rk=.02 if stepped else rake;X=ln/2+rk;hh=min(hip*h,h*.9);hx=hh/np.tan(a) if hip else 0
    if hip>=.99: hx=min(sp/2,ln/2-.3);G.slab(m,P((-X,-sp/2-ov,zb),(X,-sp/2-ov,zb),(ln/2-hx,0,z+h),(-ln/2+hx,0,z+h)),t,mt,tr);G.slab(m,P((X,sp/2+ov,zb),(-X,sp/2+ov,zb),(-ln/2+hx,0,z+h),(ln/2-hx,0,z+h)),t,mt,tr);[G.slab(m,P((s*X,-s*(sp/2+ov),zb),(s*X,s*(sp/2+ov),zb),(s*(ln/2-hx),0,z+h)),t,mt,tr) for s in(1,-1)]
    else:
        for s in(-1,1): G.slab(m,P((-s*-X,s*(sp/2+ov),zb),(s*-X,s*(sp/2+ov),zb),(s*-X,0,z+h),(-s*-X,0,z+h)),t,mt,tr)
        for s in(-1,1):
            F_=lambda zz:R@trans(s*ln/2,0,zz)@rotz(90 if s>0 else -90);WN=([(z+h*.34,.74,min(1.10,h*.36),.70)] if h>1.7 else [])+([(z+h*.70,.42,.5,.4)] if h>3.4 else [])
            if stepped: WN=[]
            q=P((s*ln/2,-s*sp/2,z),(s*ln/2,s*sp/2,z),(s*ln/2,0,z+h-.05));H_=[xf(np.array([(-w_/2,0,-h_/2),(w_/2,0,-h_/2),(w_/2,0,h_/2),(-w_/2,0,h_/2)]),F_(zz)) for zz,w_,h_,_ in WN];m.poly(q,st.get('gwall') or wall,holes=H_ or None,r=st['r'])   # 破風の窓は壁に穴を開ける(core 版は壁が窓を塞いでいた)
            for e in(-1,1): m.sweep(P((s*(X+.02),e*(sp/2+ov),zb-.02),(s*(X+.02),0,z+h)),[(-.02,-.17),(.03,-.17),(.03,.06),(-.02,.06)],tr,smooth=False)
            for zz,w_,h_,lt in WN: G.window(c,F_(zz),w_,h_,st,lit=lt,mull=(2,2),item=False)
    m.sweep(P((-ln/2+hx-(0 if hip else rk),0,z+h+.02),(ln/2-hx+(0 if hip else rk),0,z+h+.02)),[(-.10,-.05),(.10,-.05),(.05,.06),(-.05,.06)],mt,smooth=False)
    if stepped:
        n=max(3,int(h/.8))
        for s in(-1,1):
            for i in range(n): ww=sp*(1-i/n)+.25;m.box((s*ln/2,0,z+h*(i+.5)/n+.18),(.34,ww,h/n+.02),wall,M=R,r=st['r']);[m.box((s*ln/2,e*(ww/2-.18),z+h*(i+1)/n+.24),(.44,.44,.10),tr,M=R) for e in(-1,1)]
            for zz,w_,h_ in(((z+h*.30,.78,1.05),) if h>1.7 else ())+(((z+h*.68,.44,.55),) if h>3.0 else ()):   # 段破風は壁が厚いので、窓は壁の外面に付ける
                F=R@trans(s*(ln/2+.172),0,zz)@rotz(90 if s>0 else -90);[m.box((e*(w_/2+.04),-.03,0),(.09,.08,h_+.12),tr,M=F) for e in(-1,1)];m.box((0,-.04,h_/2+.05),(w_+.24,.10,.11),tr,M=F);m.box((0,-.07,-h_/2-.05),(w_+.26,.17,.08),tr,M=F);m.box((0,-.025,0),(.045,.03,h_),tr,M=F);m.box((0,-.025,h_*.12),(w_,.03,.035),tr,M=F);q=[(-w_/2,-.006,-h_/2),(w_/2,-.006,-h_/2),(w_/2,-.006,h_/2),(-w_/2,-.006,h_/2)];m.poly(xf(np.array(q),F),'pane_dark');c.g+=1;c.L.append(LQ_(*xf(np.array(q)-[0,.006,0],F),spd='window',L=6.,p=.6,group=c.g))
            m.box((s*ln/2,0,z+h+.45),(.40,.55,.75),wall,M=R,r=st['r']);m.box((s*ln/2,0,z+h+.87),(.5,.7,.1),tr,M=R)
    # 軒裏の持送り(屋根板の下面に沿わせる)、上の開いた半円の樋と受け金具、縦樋
    n=max(2,int(ln/.75));th=np.linspace(PI,2*PI,9);sec=np.concatenate([np.stack([.066*np.cos(th),.066*np.sin(th)],-1),np.stack([.054*np.cos(th[::-1]),.054*np.sin(th[::-1])],-1)]);yg=sp/2+ov+.030;zg=zb-.085
    for e in(-1,1):
        for i in((0,n) if st.get('near') else range(n+1)): x=-ln/2+.1+(ln-.2)*i/n;m.box((0,0,0),(.055,ov*.62/np.cos(a),.065),tr,M=R@trans(x,e*(sp/2+ov*.34),z-ov*.34*np.tan(a)-(t+.036)/np.cos(a))@rotx(-e*pitch))
        q=np.array([(-X+.03,e*yg,zg),(X-.03,e*yg,zg)]);m.sweep(xf(q,R),sec,'iron')
        for x in np.arange(-X+.35,X-.2,.85): m.tube(P(*[(x,e*yg+.070*np.cos(b),zg+.070*np.sin(b)) for b in np.linspace(PI,2*PI,6)]),.006,'iron',n=4)
        if axis=='y' or e<0:
            x=-ln/2+.14;ys=e*(sp/2+.075);m.tube(P((x,e*yg,zg-.05),(x,e*yg,zg-.13),(x,ys+e*.02,zg-.13-max(.1,(yg-sp/2)*.8)),(x,ys,zg-.22-max(.1,(yg-sp/2)*.8)),(x,ys,.25)),.036,'iron',n=7)
        if st.get('icicles',True):
            A,B=P((-X,e*(yg+.05),zg-.045),(X,e*(yg+.05),zg-.045));ici(rng,A,B,st.get('ice_len',.45),c.ice,st.get('near',False))
    c.eave=(z,h,a)
def ici(rng,a,b,lmax,mb,near):
    """長短の混じる氷柱。樋の継ぎ目や雪解けの筋に群れ、間に抜けと短い列がある。遠い家は5角3段"""
    a,b=np.asarray(a,float),np.asarray(b,float);L=np.linalg.norm(b-a);x=0.;ph=rng.uniform(0,99);k,ns=(7,6) if near else (5,3);sec=[(np.cos(q),np.sin(q)) for q in np.linspace(0,2*PI,ns+(1 if near else 2),endpoint=False)]
    while x<L:
        g=.5+.75*nt.fbm(np.array([[x*.9+ph,0]]),1.,3,seed=5)[0];l=lmax*np.clip(g,.06,1.)*rng.beta(1.3,2.0)*1.7;x+=rng.uniform(.05,.13)*(1.7 if not near else 1.)+(rng.uniform(.25,.7) if rng.random()<.10 else 0)
        if l<.025 or x>L: continue
        p=a+(b-a)*x/L;r=np.clip(.0065+.026*l,.007,.024)*rng.uniform(.8,1.2)*(1.15 if not near else 1.);z=np.linspace(0,1,k if near else 3);rr=r*np.clip((1-z)**.8,.05,1)*(1+(.14*np.sin(z*l*70+ph) if near else 0));dx,dy=rng.normal(0,.014,2)*l;mb.sweep(np.stack([p[0]+dx*z**2,p[1]+dy*z**2,p[2]-z*l],-1),sec,'snow',up=(1,0,0),scl=rr)
def chimney(cm,c,w,d,z,h,a,axis,x,y,H,seed,mat='brick',near=False):
    """煙突(鉛の水切り・頭の雪つき)。cm に入れ、屋根の雪は下を通す。返り値=根元(屋根枠の x,y,半幅)"""
    R,sp,ln=frame_of(axis,w,d);yy=y*sp/2;zc=z+h-abs(yy)*np.tan(a);top=z+h+H;sx=.54;e=1 if yy>0 else -1;dz=.23*np.tan(a);k=MB(3);X=x*ln
    k.box((X,yy,(zc-.8+top)/2),(sx,.46,top-zc+.8),mat,M=R,bevel=.006 if near else 0);k.box((X,yy,top-.12),(sx+.08,.54,.07),mat,M=R);k.box((X,yy,top),(sx+.13,.59,.09),'street_kerb',M=R)
    q=[(sx/2+.022,.252),(sx/2+.022,-.252),(-sx/2-.022,-.252),(-sx/2-.022,.252)]   # 水切り: 勾配に沿う帯
    for i in range(4):
        (x0,y0),(x1,y1)=q[i],q[(i+1)%4];f=lambda u,v,o:(X+u,yy+v,zc-e*v*np.tan(a)+o);V=np.array([f(x0,y0,-.05),f(x1,y1,-.05),f(x1,y1,.40),f(x0,y0,.40)]);n=np.cross(V[1]-V[0],V[2]-V[0]);out=np.array([(x0+x1)/2,(y0+y1)/2,0]);k.poly(xf(V if n@out>0 else V[::-1],R),'street_lead')
    for o in(-.13,.13): k.lathe([(.10,0),(.085,.05),(.075,.26),(.095,.30),(.095,.33),(.07,.33),(.065,.05)],10,'rooftile',M=R@trans(X+o,yy,top+.05),caps=False)
    b=k.build();cm.add(b);cm.add(S.cap(b,depth=.11,res=.055,edge=.08,seed=seed,min_z=top-.02,max_z=top+.15));p=xf(np.array([[X,yy,top]]),R)[0];c.soot.append(p);return (X,yy,sx/2,.23)
def snowguard(cm,w,d,z,h,a,axis,over,vg,sides=(-1,1)):
    """雪止め: 軒から vg の高さに金具と丸棒"""
    R,sp,ln=frame_of(axis,w,d);r=sp/2+over-vg;zz=z+h-r*np.tan(a)
    for e in sides:
        n=np.array([0,e*np.sin(a),np.cos(a)]);p=np.array([0,e*r,zz])+n*.235;cm.tube(xf(np.array([p+[-ln/2+.1,0,0],p+[ln/2-.1,0,0]]),R),.020,'iron',n=5)
        for x in np.arange(-ln/2+.25,ln/2-.1,1.15): cm.cyl(xf(p+[x,0,0]-n*.26,R),xf(p+[x,0,0]+n*.05,R),.014,'iron',n=4)
def ladder(cm,w,d,z,h,a,axis,over,x,e):
    """煙突掃除の梯子: 軒から棟まで雪の上に伏せ、棟に鉤で掛ける"""
    R,sp,ln=frame_of(axis,w,d);n=np.array([0,e*np.sin(a),np.cos(a)]);p=lambda dx,r:np.array([x+dx,e*r,z+h-r*np.tan(a)])+n*.36;r0,r1=.05,sp/2+over*.4
    for dx in(-.19,.19): cm.tube(xf(np.array([p(dx,r1),p(dx,r0)]),R),.030,'wood_dark',n=5)
    L=(r1-r0)/np.cos(a)
    for r in np.linspace(r1-.12,r0+.12,max(3,int(L/.34))): cm.cyl(xf(p(-.19,r),R),xf(p(.19,r),R),.020,'wood_dark',n=5)
def bough(cm,w,d,z,h,a,axis,x,y,seed,L=1.2):
    """風で落ちて雪に半分埋まった樅の枝"""
    r=np.random.default_rng(seed);R,sp,ln=frame_of(axis,w,d);yy=y*sp/2;e=1 if yy>0 else -1;A=R@trans(x,yy,z+h-abs(yy)*np.tan(a))@(rotz(0) if e<0 else rotz(180))@rotx(np.degrees(a))@trans(0,0,.285)@rotz(r.uniform(-40,40));s=np.linspace(0,1,7);P=np.stack([(s-.5)*L,.10*np.sin(s*3+seed),.02+.05*s],-1);cm.tube(xf(P,A),.020*(1-.75*s)+.004,'bark',n=5)
    for i in range(11):
        t=.12+.80*i/10;p=np.array([np.interp(t,s,P[:,k]) for k in range(3)]);sd=1 if i%2 else -1;l=L*.36*(1-.62*t);q=p+np.array([l*.72,sd*l*.72,.03]);cm.tube(xf(np.array([p,(p+q)/2+[0,0,.025],q]),A),[.030,.036,.008],'fir',n=5)
def crow(cm,w,d,z,h,axis,x,seed):
    """棟に止まる烏"""
    r=np.random.default_rng(seed);R,sp,ln=frame_of(axis,w,d);A=R@trans(x,0,z+h+.20)@rotz(r.uniform(0,360));k='trim_dark';cm.sphere((0,0,.13),(.075,.150,.085),k,12,8,M=A@rotx(-24));cm.sphere((0,-.125,.235),(.052,.060,.052),k,10,7,M=A);cm.lathe([(.017,0),(.010,.035),(0,.065)],6,'iron',M=A@trans(0,-.175,.232)@rotx(100));cm.box((0,.20,.055),(.075,.17,.018),k,M=A@rotx(-20));[cm.cyl(xf(np.array([s*.025,0,-.03]),A),xf(np.array([s*.025,0,.08]),A),.007,'iron',n=4) for s in(-1,1)]
def vane(cm,w,d,z,h,axis,x):
    """風見: 矢と魚"""
    R,sp,ln=frame_of(axis,w,d);A=R@trans(x,0,z+h);cm.cyl(xf(np.array([0,0,-.1]),A),xf(np.array([0,0,1.05]),A),.016,'iron',n=6);B=A@trans(0,0,.95)@rotz(35);cm.box((0,0,0),(.80,.014,.020),'iron',M=B);cm.lathe([(.045,0),(0,.13)],6,'gold_paint',M=B@trans(.38,0,0)@roty(90));cm.sphere((-.02,0,.12),(.20,.012,.075),'gold_paint',12,8,M=B);cm.box((-.24,0,.12),(.10,.012,.13),'gold_paint',M=B@trans(0,0,0));cm.sphere((0,0,.13),.03,'iron',8,6,M=A@trans(0,0,.95))
    for q in(0,90): cm.box((0,0,.55),(.42,.012,.014),'iron',M=A@rotz(q))
def skylight(cm,c,w,d,z,h,a,axis,x,y,L=4.,lit=.85):
    """天窓: 勾配に沿う箱枠と桟、灯った硝子"""
    R,sp,ln=frame_of(axis,w,d);yy=y*sp/2;e=1 if yy>0 else -1;A=R@trans(x*ln,yy,z+h-abs(yy)*np.tan(a))@(rotz(0) if e<0 else rotz(180))@rotx(np.degrees(a));W,Hh=.70,.95
    for s in(-1,1): cm.box((s*W/2,0,.13),(.07,Hh+.07,.44),'street_lead',M=A);cm.box((0,s*Hh/2,.13),(W+.07,.07,.44),'street_lead',M=A)
    cm.box((0,0,.335),(.03,Hh,.03),'street_lead',M=A);cm.box((0,0,.335),(W,.03,.03),'street_lead',M=A)
    # 監査3回目: 硝子を一色に光らせない。灯りは枠の口から 11cm 奥(深いと俯瞰から縁に隠れる)、下の 3/4 だけ、上は暗い小屋裏の板、垂木2本と横木・筋交いが手前を横切る
    for s in(-1,1): cm.box((s*(W/2-.045),0,.13),(.02,Hh-.07,.36),'vplank_grey',M=A);cm.box((0,s*(Hh/2-.045),.13),(W-.07,.02,.36),'vplank_grey',M=A)
    q=xf(np.array([(-W/2,-Hh/2,-.05),(W/2,-Hh/2,-.05),(W/2,Hh/2,-.05),(-W/2,Hh/2,-.05)]),A);cm.poly(q,'vplank_grey');[cm.box((dx,0,.272),(.045,Hh-.09,.05),'wood_mid',M=A) for dx in(-.17,.17)];cm.box((0,.10,.282),(W-.09,.055,.04),'wood_mid',M=A);cm.box((.02,-.02,.262),(.038,Hh*.95,.03),'wood_mid',M=A@rotz(33))
    zl=.225;yt=.26;k=xf(np.array([(-W/2+.06,-Hh/2+.06,zl),(W/2-.06,-Hh/2+.06,zl),(W/2-.06,yt,zl),(-W/2+.06,yt,zl)]),A);cm.box((0,(yt+Hh/2-.06)/2,zl+.02),(W-.08,Hh/2-.06-yt,.02),'vplank_grey',M=A);c.g+=1;c.L.append(dict(LQ_(*k,spd='window',L=L,p=lit,group=c.g),sky=1));return (x*ln,yy,W/2+.05,Hh/2*np.cos(a)+.05)
from core.out import Out
LQ_=Out.light_quad
from core.mb import smooth_normals_fast
def surf2(out,GX,GY,x0,y0,res,ok,B,T,lev,mat,J):
    ny,nx=B.shape;I=np.full((ny,nx),-1,np.int64);k=ok&(T>lev);
    # セル対角線で三角化し、隣接高さの段差をまたぐ面は張らない。縁の頂点は下地へ落として厚みの側面を作る
    q=k[:-1,:-1]&k[:-1,1:]&k[1:,1:]&k[1:,:-1];z=np.where(k,B,np.nan);h=np.fmax.reduce([z[:-1,:-1],z[:-1,1:],z[1:,1:],z[1:,:-1]])-np.fmin.reduce([z[:-1,:-1],z[:-1,1:],z[1:,1:],z[1:,:-1]]);q&=np.nan_to_num(h,nan=9)<res*3.6
    if not q.any(): return out
    u=np.zeros_like(k);u[:-1,:-1]|=q;u[:-1,1:]|=q;u[1:,1:]|=q;u[1:,:-1]|=q;I[u]=np.arange(u.sum());ys,xs=np.nonzero(u);V=np.stack([x0+(xs+.5)*res,y0+(ys+.5)*res,B[u]+T[u]],-1)
    # 外周の頂点: 面が4枚未満
    c=np.zeros((ny,nx),int);c[:-1,:-1]+=q;c[:-1,1:]+=q;c[1:,1:]+=q;c[1:,:-1]+=q;bd=u&(c<4)
    # 外周を平均化して階段を消す
    W=V.copy();bi=I[bd];pos=np.full((ny+2,nx+2,2),0.);w=np.zeros((ny+2,nx+2));pos[1:-1,1:-1][bd]=V[bi][:,:2];w[1:-1,1:-1][bd]=1;ys,xs=np.nonzero(bd);acc=np.zeros((len(ys),2));ww=np.zeros(len(ys))
    for dy in range(-2,3):
        for dx in range(-2,3):
            Y,X=np.clip(ys+1+dy,0,ny+1),np.clip(xs+1+dx,0,nx+1);g=np.exp(-(dx*dx+dy*dy)/3.)*w[Y,X];acc+=pos[Y,X]*g[:,None];ww+=g
    W[bi,:2]=acc/ww[:,None];dz=np.zeros(len(V));dz[bi]=(W[bi,0]-V[bi,0])*GX[bd]+(W[bi,1]-V[bi,1])*GY[bd];W[:,2]+=dz;V=W   # 斜面では横へずらした分だけ高さも合わせる(鋸歯を消す)
    a,b,c_,d=[I[:-1,:-1][q],I[:-1,1:][q],I[1:,1:][q],I[1:,:-1][q]];F=np.concatenate([np.stack([a,b,c_],-1),np.stack([a,c_,d],-1)])
    # 側面スカート: 外周辺を下地の少し下へ
    ed={};
    E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);key=E.min(1)*(len(V)+1)+E.max(1);u2,ix,ct=np.unique(key,return_index=True,return_counts=True);be=E[ix[ct==1]]
    m=np.zeros(len(V),bool);m[be.ravel()]=True;bv=np.flatnonzero(m);mp=np.full(len(V),-1);mp[bv]=np.arange(len(bv))+len(V);iy,ix_=np.nonzero(u);base=B[iy[bv],ix_[bv]]+dz[bv]-.015;cen=V[bv].copy();cen[:,2]=np.minimum(base,V[bv,2]-.01);V2=np.concatenate([V,cen]);F2=np.concatenate([F,np.stack([be[:,1],be[:,0],mp[be[:,0]]],-1),np.stack([be[:,1],mp[be[:,0]],mp[be[:,1]]],-1)])
    N=smooth_normals_fast(V2,F2);out.raw(V2,F2,mat,uv=V2[:,:2],N=N,r=.5);return out
def cap2(mesh,depth,res,seed,geo,exclude=(),cover=1.,scars=(),feet=(),holes=(),guard=0.,sides=(-1,1),steps=(),mat='snow_fine',edge=.17,min_z=-1.,min_area=.05):
    """geo=(axis,w,d,z,h,a,over)。scars=[(面±1, 棟方向の中心, 幅, 軒からの高さ)] 雪が滑り落ちた跡。feet=煙突など(屋根枠 x,y,半幅2つ)の根元には雪を寄せる"""
    m=mesh.build() if hasattr(mesh,'build') else mesh;out=MB(seed);V,F=m['V'],m['F'];axis,w,d,z,h,a,over=geo;R,sp,ln=frame_of(axis,w,d);ta=np.tan(a)
    x0,y0=V[:,0].min()-4*res,V[:,1].min()-4*res;nx=int((V[:,0].max()-x0)/res)+5;ny=int((V[:,1].max()-y0)/res)+5
    Z,NZ,ID=nt.raster_top(V,F,x0,y0,res,nx,ny);hit=ID>=0;ok=hit&(NZ>=.45)&(Z>min_z);bad=np.isin(np.array(m['mats'],object)[m['M']],list(exclude));ok&=~(hit&bad[np.maximum(ID,0)])
    yy,xx=np.mgrid[0:ny,0:nx];px=(xx+.5)*res+x0;py=(yy+.5)*res+y0;t,q=(px,py-d/2) if axis=='x' else (py-d/2,-px);v=sp/2+over-np.abs(q);on=ok&(np.abs(Z-(z+h-np.abs(q)*ta))<.30);P=np.stack([px,py],-1);n1=nt.fbm(P,.9,3,seed=seed+3);n2=nt.fbm(P,3.2,3,seed=seed+9)
    rg_=hit&(np.abs(q)<.17)&(np.abs(Z-(z+h))<.30)&(np.abs(t)<ln/2+.4);Z=np.where(rg_,np.maximum(z+h+.055-np.abs(q)*ta*.92,-1e3),Z);ok|=rg_;on|=rg_   # 棟瓦の上にも雪を続ける(棟の両側に同じ幅のすき間が並び、腸詰めのように見えていた)
    cn=np.zeros(Z.shape,int)
    for dj in(-2,-1,0,1,2):
        for di in(-2,-1,0,1,2): cn+=(np.abs(np.roll(Z,(dj,di),(0,1))-Z)<.05+.10*np.hypot(dj,di)*res/.06*.5)&np.roll(ok,(dj,di),(0,1))
    ok&=on|(cn>=12)
    hz=np.where(hit,Z,Z[ok].min());sky=np.clip(1-.8*np.clip(gaussian_filter(np.maximum(hz,Z[ok].min()),6)-hz,0,1.5)/1.5,.25,1);sky=np.where(on,1.,sky)
    U=depth*sky*(1+.25*n1);wv=np.sin(2*PI*(v/1.05+.55*n1+t*.10));U=np.where(on,depth*(1+.34*n1+.07*wv+.10*n2)*(1+.22*ST(.9,.15,v)),U);rem=np.zeros_like(ok)
    # 滑り落ちの浅い筋(監査3回目: 雪の真ん中の穴はすべてやめた)。棟か煙突の根元から軒まで続き、縁は丸く、瓦は出さない。両脇に押し寄せた低い畝、軒側は厚く張り出す
    U=np.where(on,U*(1+.30*np.exp(-(v/.42)**2)),U)
    if guard: U=np.where(on&np.isin(np.sign(q),sides),U*(.66+.70*ST(guard-.07,guard+.05,v)-.22*ST(guard+.05,guard+1.3,v)),U)   # 雪止め: 上に溜まり、下は薄い
    if cover<.8: lim=(.8-cover)*1.6*np.clip(.22+1.25*n2+.25*n1,0,1.);rem|=on&(np.abs(q)<lim);U=np.where(on,U*ST(0.,.55,np.abs(q)-lim+.05),U)   # 棟は風で払われ、薄く瓦が出る
    for fx,fy,hx,hy in feet:
        dd=np.hypot(np.clip(np.abs(t-fx)-hx,0,9),np.clip(np.abs(q-fy)-hy,0,9));up=np.clip((np.abs(fy)-np.abs(q))/.3,-1,1);U=np.where(on,U*(1-.25*np.exp(-(dd/.30)**2))+.10*np.exp(-(dd/.16)**2)*(1.1+.7*up),U);rem&=~(dd<.28)
    hol=np.zeros_like(ok)
    for hx,e,hw,qf in holes: hol|=on&(np.sign(q)==e)&(np.abs(t-hx)<hw)&(np.abs(q)<qf)&(np.abs(q)>qf+.02-(1.30+.62*(1-np.abs(t-hx)/.80))/ta+.12);rem&=~((np.sign(q)==e)&(np.abs(t-hx)<hw+.35)&(np.abs(q)<qf+.5))
    for fx,fy,hx,hy in feet: hol|=on&(np.abs(t-fx)<hx-.05)&(np.abs(q-fy)<hy-.05)   # 煙突・天窓の枠の中には雪を置かない(天窓の中が雪で埋まり、灯りが隠れていた)
    ok&=~rem;ful=ok.copy();ok&=~hol;U=np.where(ok,U,0);B=np.where(ok,Z,np.where(hit,Z,-1e3)).astype(np.float32);U,_=nt.snow_relax(B,ok,U,res,1.9,20)
    # 均した後に刻む細部: 風の段(棟と平行に曲がる低い波。切れ切れ)、転がり落ちた雪玉の筋と止まった玉
    vm=sp/2+over;ph=(v+.30*n2+.12*n1+.10*np.sin(t*1.3+seed%7))/.62;fr=ph-np.floor(ph);U=np.where(on,U+.042*(ST(0,.72,fr)*ST(1.,.80,fr)-.45)*ST(-.35,.25,n1+.4*n2)*ST(.15,.6,v),U)
    for v0,am in steps: l_=v-v0-.22*n2-.09*n1-.13*np.sin(t*1.5+v0*3);U=np.where(on,U*(1+am*ST(.07,-.07,l_))+.05*np.exp(-((l_+.10)/.09)**2),U)   # 浅い段: 下の板がずれて止まり、上の縁が丸く盛り上がる(穴は開けない)
    for e,tc,wd,dp in scars:   # 均した後に刻む(均す前だと埋まって見えない)。下端には止まった雪の小さな畝
        top=[abs(fy) for fx,fy,hx,hy in feet if fy*e>0 and abs(fx-tc)<hx+.25];vt=(sp/2+over-max(top)) if top else 99.;s_=(t-tc-.16*n2-.10*np.sin(v*1.1+tc*5))/(wd/2*(1+.18*ST(1.5,0,v)));w=on&(np.sign(q)==e);g=ST(vt+.05,vt-.35,v)*(1-.65*ST(vm-.65,vm-.10,v))
        U=np.where(w,U*(1-dp*np.exp(-s_**4)*g*(1+.18*n1))+.105*np.exp(-((np.abs(s_)-1.22)/.20)**2)*g*(1+n1)+.10*np.exp(-s_**4)*np.exp(-((v-.30)/.16)**2)*g,U)
    rg=np.random.default_rng(seed+17)
    for e in(-1,1):
        for _ in range(int(ln/1.7)):
            t0=rg.uniform(-.46,.46)*ln;v1=vm*rg.uniform(.45,.88);v0=max(.35,v1-rg.uniform(.9,2.6));w=on&(np.sign(q)==e);c=t0+.05*np.sin(v*5+t0);g=max(.075,res*.95);U=np.where(w,U-np.minimum(U*.62,.14)*np.exp(-((t-c)/g)**2)*ST(v0-.05,v0+.1,v)*ST(v1+.05,v1-.3,v)+.17*np.exp(-(((t-c)/(g*1.5))**2+((v-v0)/(g*1.5))**2)),U)
    J=np.zeros_like(ok);th=max(ta*res*1.5+.06,.12)
    for ax in(0,1): dd=np.abs(np.diff(B,axis=ax))>th;s0=[slice(None)]*2;s1=[slice(None)]*2;s0[ax]=slice(0,-1);s1[ax]=slice(1,None);J[tuple(s0)]|=dd;J[tuple(s1)]|=dd
    lower=np.zeros_like(ok)
    for ax in(0,1):
        for sg in(1,-1): lower|=ok&(B<np.roll(B,sg,ax)-th)
    ex=np.where(on,edge*(1+1.3*np.clip(n1+.15,0,1)*ST(ln/2-.9,ln/2-.3,np.abs(t))),min(edge,.14));e=nt.edt(ful&~(ful&J&~lower&~hol))*res;f=np.sqrt(np.clip(1-(1-np.clip(e/ex,0,1))**2,0,1));T=np.where(ok,U*f,0);T=np.where(ok,gaussian_filter(T,1.)*.3+T*.7,0);lev=.012
    lb,nn=label(ok&(T>lev));sz=np.bincount(lb.ravel())*res*res;small=sz<min_area;small[0]=False;T[small[lb]]=0   # 小さな切れ端(柱状の雪)は置かない
    Tn=gaussian_filter(T,.6);Tn=np.where(ok&(T>0),Tn,0);gr=np.where(on,-np.sign(q)*ta,0.);return surf2(out,*((0*gr,gr) if axis=='x' else (-gr,0*gr)),x0,y0,res,ok,B,Tn,lev,mat,J)
