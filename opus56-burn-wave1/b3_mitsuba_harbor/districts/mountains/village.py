"""冬村の建物・道・柵・人(監査1回目の対応)。敷地は sites.py が切った平場。建物は局所座標: 正面 -Y、床 z=0。"""
import numpy as np
from core.mb import *
from core import out as O,native as nt
import relief as RL,sites as ST
import works as W
Q=O.Out
def lum(rng,p=1.,med=3.):
    """窓の輝度: 中央値 med、1〜8 に散らす。確率 1-p で消灯か薄暗い"""
    return float(np.clip(rng.lognormal(np.log(med),.5),1.,8.)) if rng.random()<p else (0. if rng.random()<.7 else .4)
def win(o,m,M,x,y,z,w,h,n,L,rng,frame_mat='trim_white',spd='window',sill=True):
    """法線 n の窓: 左右の硝子で明るさを変え、下1/3を薄暗く(棚・人の影)、カーテン・桟・雪の載る窓台"""
    n=np.asarray(n,float);u=np.array([-n[1],n[0],0.]);c=np.array([x,y,z]);b=c+n*.05;q=lambda a0,a1,h0,h1,e=0.:[b+u*a0*w+n*e+[0,0,h0*h],b+u*a1*w+n*e+[0,0,h0*h],b+u*a1*w+n*e+[0,0,h1*h],b+u*a0*w+n*e+[0,0,h1*h]]
    if L<=0: m.quad(*xf(np.array(q(-.5,.5,0,1)),M),'pane_dark')
    else:
        k=rng.uniform(.72,1.28,2)
        for a0,a1,f in((-.5,0,k[0]),(0,.5,k[1])):
            o.light(Q.light_quad(*xf(np.array(q(a0,a1,.32,1)),M),spd=spd,L=L*f));o.light(Q.light_quad(*xf(np.array(q(a0,a1,0,.32)),M),spd=spd,L=L*f*.45))
        for a0,a1 in((-.5,-.34),(.34,.5)): m.quad(*xf(np.array(q(a0,a1,.05,1,.03)),M),'curtain_red' if rng.random()<.4 else 'curtain')
    F=M@frame(c+n*.09,u,np.array([0,0,1.]),np.cross(u,[0,0,1.]))
    for cx,cy,sx,sy in((0,h+.06,w+.40,.18),(-w/2-.09,h/2,.18,h),(w/2+.09,h/2,.18,h),(0,h/2,.08,h),(0,h*.62,w,.07)): m.box((cx,cy,0),(sx,sy,.14),frame_mat,F)
    if sill: m.box((0,-.08,.06),(w+.44,.15,.26),frame_mat,F);m.box((0,.03,.07),(w+.36,.10,.24),'snow_far',F)
def door(o,m,M,x,y,z=0.,w=1.15,h=2.15,mat='door_red',lamp=True,frame_mat='trim_white'):
    m.box((x,y-.05,z+h/2),(w,.14,h),mat,M);m.box((x,y-.09,z+h+.1),(w+.44,.2,.2),frame_mat,M);[m.box((x+s*(w/2+.1),y-.09,z+h/2),(.18,.2,h),frame_mat,M) for s in(-1,1)];m.box((x,y-.75,z+.09),(w+.9,1.35,.34),'stone',M);m.box((x,y-1.55,z-.03),(w+.6,.5,.26),'stone',M)
    m.box((x,y-.55,z+h+.62),(w+1.1,1.25,.12),'shingle',M);m.box((x,y-.55,z+h+.80),(w+1.0,1.15,.26),'snow_far',M,bevel=.06);[m.cyl(xf(np.array([[x+s*(w/2+.4),y-1.05,z]]),M)[0],xf(np.array([[x+s*(w/2+.4),y-1.05,z+h+.6]]),M)[0],.07,frame_mat,n=5) for s in(-1,1)]
    if lamp: p=xf(np.array([[x+w/2+.62,y-.42,z+1.95]]),M)[0];m.box(tuple(p+[0,0,.26]),(.26,.26,.07),'iron');o.light(W.lamp_box(p,.13,'oil',110))
def drift(m,M,w,d,rng,doorx=0.,hh=.75):
    """根元の吹きだまり: 壁際で高く外へ消える。戸口の前は掃いてある"""
    n=64;t=np.arange(n)/n*2*np.pi;c,s=np.cos(t),np.sin(t);k=1/np.maximum(np.abs(c)/(w/2),np.abs(s)/(d/2));P=np.stack([c*k,s*k],-1);N=np.stack([np.sign(c)*(np.abs(c)/(w/2)>=np.abs(s)/(d/2)-.12),np.sign(s)*(np.abs(s)/(d/2)>=np.abs(c)/(w/2)-.12)],-1);N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1)
    e=hh*(.55+.9*np.clip(nt.fbm(np.stack([P[:,0]+rng.uniform(0,99),P[:,1]],-1),1/3.5,3,seed=7)+.25,0,1));e=np.where((N[:,1]<-.5)&(np.abs(P[:,0]-doorx)<1.7),.02,e)
    R=[]
    for a,f in((-.25,1.),(.35,.86),(1.1,.36),(2.1,.05),(3.4,None)):   # 外側の輪ほど実際の地面に沿わせる(平場の縁で浮かない)
        Pw=xf(np.column_stack([P+N*a,np.zeros(n)]),M);g=RL.height(Pw[:,0],Pw[:,1],False)-Pw[:,2];g=np.minimum(g,.5) if a<1 else g;R.append(np.column_stack([P+N*a,(g*min(1,max(a,0))+e*f+.03) if f is not None else g-.45]))
    R=[np.concatenate([r,r[:1]]) for r in map(np.asarray,R)];m.grid(xf(np.stack(R,1)[:,::-1],M),'snow_far',wrapu=True)
def chimney(m,M,x,y,z0,z1,mat='brick'): m.box((x,y,(z0+z1)/2),(.95,.95,z1-z0),mat,M);m.box((x,y,z1+.08),(1.2,1.2,.18),'stone',M);m.box((x,y,z1+.28),(1.1,1.1,.26),'snow_far',M,bevel=.06)
def corners(m,M,w,d,h,mat='trim_white'): [m.box((sx*w/2,sy*d/2,h/2),(.24,.24,h),mat,M) for sx in(-1,1) for sy in(-1,1)]
def foot(m,M,w,d): m.box((0,0,-.55),(w+.3,d+.3,1.5),'stone',M)
def roofed(m,M,w,d,h,rh,wall,sn=.42,roof='shingle',eave=.55): W.gable(m,M,w,d,h,rh,wall,roof,sn,eave)
def gable(o,m,M,w,d,wall,p,rng):
    h=2.9;rh=w*.52;foot(m,M,w,d);roofed(m,M,w,d,h,rh,wall);corners(m,M,w,d,h);door(o,m,M,0,-d/2);[win(o,m,M,sx*w*.32,-d/2,1.05,1.05,1.25,(0,-1,0),lum(rng,p),rng) for sx in(-1,1)];win(o,m,M,0,-d/2,h+.55,.85,.95,(0,-1,0),lum(rng,p*.6),rng);[win(o,m,M,sx*w/2,Y,1.05,1.05,1.2,(sx,0,0),lum(rng,p),rng) for sx in(-1,1) for Y in(-d*.27,d*.2)];[win(o,m,M,sx*w*.25,d/2,1.05,1.05,1.2,(0,1,0),lum(rng,p),rng) for sx in(-1,1)]
    chimney(m,M,w*.16,d*.18,h,h+rh+1.1);S=M@trans(-w/2-1.25,d*.16,0);m.box((0,0,.7),(2.5,d*.5,2.8),'vplank_tar',S);m.raw(xf(np.array([[-1.55,-d*.29,1.9],[-1.55,d*.29,1.9],[1.3,d*.29,3.0],[1.3,-d*.29,3.0],[-1.55,-d*.29,2.35],[-1.55,d*.29,2.35],[1.3,d*.29,3.45],[1.3,-d*.29,3.45]]),S),[[4,7,6],[4,6,5],[0,4,5],[0,5,1],[0,3,7],[0,7,4],[1,5,6],[1,6,2],[0,1,2],[0,2,3]],'snow_far',smooth=False);drift(m,M,w,d,rng);return 0.
def long(o,m,M,w,d,wall,p,rng):
    """平入りの母屋: 棟が横に通り、中央に小破風と玄関、煙突2本"""
    h=2.8;rh=d*.50;foot(m,M,w,d);roofed(m,M@rotz(90),d,w,h,rh,wall);corners(m,M,w,d,h);C=M@trans(0,-d/2+1.1,0);roofed(m,C,3.4,2.9,h+1.6,1.7,wall,.32,eave=.35);door(o,m,M,0,-d/2-.36,mat='door_green');win(o,m,M,0,-d/2-.36,h+.65,1.0,1.1,(0,-1,0),lum(rng,p),rng)
    [win(o,m,M,X,-d/2,1.0,1.1,1.3,(0,-1,0),lum(rng,p),rng) for X in(-w*.40,-w*.22,w*.22,w*.40)];[win(o,m,M,X,d/2,1.0,1.1,1.3,(0,1,0),lum(rng,p),rng) for X in(-w*.36,-w*.12,w*.12,w*.36)];[win(o,m,M,sx*w/2,0,h+.3,.9,1.0,(sx,0,0),lum(rng,p*.6),rng) for sx in(-1,1)];[chimney(m,M,X,.4,h,h+rh+1.0) for X in(-w*.27,w*.31)];drift(m,M,w,d,rng);return 0.
def ell(o,m,M,w,d,wall,p,rng):
    """鍵形: 母屋に前へ出る翼と縁側"""
    h=3.3;rh=d*.56;foot(m,M,w,d);roofed(m,M@rotz(90),d,w,h,rh,wall);corners(m,M,w,d,h,'trim_dark');C=M@trans(-w*.27,-d/2-1.5,0);foot(m,C,5.2,6.2);roofed(m,C,5.2,6.2,2.9,3.0,wall);corners(m,C,5.2,6.2,2.9,'trim_dark');win(o,m,C,0,-3.1,.95,1.9,1.45,(0,-1,0),lum(rng,p,4.),rng,'trim_dark');win(o,m,C,0,-3.1,3.5,.8,.9,(0,-1,0),lum(rng,.3),rng,'trim_dark');win(o,m,C,2.6,-.6,1.,1.,1.2,(1,0,0),lum(rng,p),rng,'trim_dark')
    x0=w*.16;door(o,m,M,x0,-d/2,mat='door_blue',frame_mat='trim_dark');[win(o,m,M,X,-d/2,1.05,1.1,1.3,(0,-1,0),lum(rng,p),rng,'trim_dark') for X in(w*.02,w*.36)];[win(o,m,M,sx*w/2,0,1.05,1.0,1.2,(sx,0,0),lum(rng,p),rng,'trim_dark') for sx in(-1,1)];[win(o,m,M,X,d/2,1.05,1.0,1.2,(0,1,0),lum(rng,p),rng,'trim_dark') for X in(-w*.3,0,w*.3)];chimney(m,M,w*.2,.3,h,h+rh+1.2);chimney(m,C,1.0,1.4,2.9,6.6,'stone');drift(m,M,w,d,rng,x0);drift(m,C,5.2,6.2,rng,9.);return x0
def barn(o,m,M,w,d,wall,p,rng):
    """納屋: 急な大屋根・筋交いの大扉・荷上げ口・差掛け。灯りなし(戸の隙間だけ淡い)"""
    h=3.7;rh=w*.60;foot(m,M,w,d);roofed(m,M,w,d,h,rh,wall,.5,eave=.7);corners(m,M,w,d,h);m.box((0,-d/2-.06,1.5),(3.6,.14,3.),'wood_dark',M)
    for s in(-1,1):
        for a,b in(((s*.05,0.1),(s*1.75,2.9)),((s*1.75,.1),(s*.05,2.9))): p0,p1=[xf(np.array([[q[0],-d/2-.16,q[1]]]),M)[0] for q in(a,b)];m.cyl(p0,p1,.07,'trim_white',n=4)
        m.box((s*.92,-d/2-.15,2.95),(1.8,.1,.14),'trim_white',M);m.box((s*1.85,-d/2-.12,1.5),(.18,.16,3.1),'trim_white',M)
    m.box((0,-d/2-.08,h+1.1),(1.5,.14,1.5),'wood_dark',M);m.box((0,-d/2-.9,h+rh*.78),(.2,1.9,.2),'wood_dark',M);S=M@trans(w/2+1.6,.8,0);m.box((0,0,.8),(3.2,d*.62,3.0),'vplank_tar',S);m.raw(xf(np.array([[1.95,-d*.34,2.0],[1.95,d*.34,2.0],[-1.6,d*.34,3.4],[-1.6,-d*.34,3.4],[1.95,-d*.34,2.5],[1.95,d*.34,2.5],[-1.6,d*.34,3.9],[-1.6,-d*.34,3.9]]),S),[[4,6,7],[4,5,6],[0,5,4],[0,1,5],[0,7,3],[0,4,7],[1,6,5],[1,2,6],[0,2,1],[0,3,2]],'snow_far',smooth=False);drift(m,M,w,d,rng,hh=.9);return 0.
def stab(o,m,M,w,d,wall,p,rng):
    """高床の穀倉: 小さな下階に、張り出した上階と急な屋根。無人"""
    m.box((0,0,.45),(w-1.2,d-1.2,2.3),wall,M);m.box((0,0,1.75),(w+.5,d+.5,.35),'wood_dark',M);roofed(m,M@trans(0,0,4.5),w,d,.0,w*.62,wall,.40,eave=.6);m.box((0,-d/2+.55,.75),(1.,.14,1.6),'wood_dark',M);m.box((0,-d/2-.05,2.7),(.9,.12,1.3),'wood_dark',M);corners(m,M@trans(0,0,1.9),w,d,2.6,'wood_dark');drift(m,M,w-1.2,d-1.2,rng,hh=.6);return 0.
def chapel(o,m,M,w,d,wall,p,rng):
    """小さな礼拝堂: 急勾配の身廊、正面に鐘楼と尖り屋根"""
    h=3.6;rh=w*.85;foot(m,M,w,d);roofed(m,M,w,d,h,rh,wall,.36,'slate');corners(m,M,w,d,h);T=M@trans(0,-d/2-.9,0);foot(m,T,2.7,2.7);m.box((0,0,4.2),(2.5,2.5,8.4),wall,T);m.box((0,0,8.5),(2.9,2.9,.25),'trim_white',T);[m.box((sx*1.05,sy*1.05,9.4),(.28,.28,1.7),'trim_white',T) for sx in(-1,1) for sy in(-1,1)];m.lathe([(.55,8.75),(.5,9.4),(.2,9.75),(.05,9.8)],8,'brass',T);m.lathe([(2.05,10.2),(1.1,11.6),(.45,13.8),(.03,16.0)],4,'copper_green',T@rotz(45),smooth=False);m.lathe([(1.2,11.55),(.55,13.7),(.10,15.7)],4,'snow_far',T@rotz(45)@trans(.05,.05,.12),smooth=False)
    p0=xf(np.array([[0,0,16.4]]),T)[0];m.cyl(p0-[0,0,.6],p0+[0,0,.9],.05,'gold_paint',n=5);m.box((0,0,16.8),(.6,.09,.09),'gold_paint',T);door(o,m,T,0,-1.25,mat='door_red');win(o,m,T,0,-1.25,4.4,.8,1.7,(0,-1,0),3.2,rng);[win(o,m,M,sx*w/2,Y,1.2,.9,2.1,(sx,0,0),lum(rng,.9,3.4),rng) for sx in(-1,1) for Y in(-d*.28,0,d*.28)];win(o,m,M,0,d/2,1.6,1.3,2.4,(0,1,0),2.6,rng);drift(m,M,w,d,rng,9.);return 0.
def hip(o,m,M,w,d,wall,p,rng):
    """寄棟の二階家"""
    h=5.2;rh=2.9;foot(m,M,w,d);m.box((0,0,h/2),(w,d,h),wall,M);corners(m,M,w,d,h);m.box((0,0,2.75),(w+.16,d+.16,.2),'trim_white',M)
    for e,z0,mt in((.6,h-.12,'slate'),(.5,h+.16,'snow_far')):
        a,b=w/2+e,d/2+e;V=np.array([(-a,-b,z0),(a,-b,z0),(a,b,z0),(-a,b,z0),(-.9,0,z0+rh),(.9,0,z0+rh),(-a,-b,z0-.3),(a,-b,z0-.3),(a,b,z0-.3),(-a,b,z0-.3)],float);m.raw(xf(V,M),[[0,1,5],[0,5,4],[1,2,5],[2,3,4],[2,4,5],[3,0,4],[6,1,0],[6,7,1],[7,2,1],[7,8,2],[8,3,2],[8,9,3],[9,0,3],[9,6,0]],mt,smooth=False)
    door(o,m,M,0,-d/2,mat='door_green')
    for n,L_ in(((0,-1,0),w),((0,1,0),w),((1,0,0),d),((-1,0,0),d)):
        for X in(-.3,0,.3):
            for z in(1.0,3.55):
                if n==(0,-1,0) and X==0 and z<2: continue
                win(o,m,M,*((X*L_,n[1]*d/2) if n[0]==0 else (n[0]*w/2,X*L_)),z,.95,1.25,n,lum(rng,p),rng)
    chimney(m,M,1.9,.4,h+1.,h+rh+1.2);drift(m,M,w,d,rng);return 0.
KIND=dict(gable=gable,long=long,ell=ell,barn=barn,stab=stab,chapel=chapel,hip=hip)
def house(o,m,k,x,y,yaw,w,d,wall,p,rng,z=None):
    z=W.H(x,y) if z is None else z;M=trans(x,y,z)@rotz(yaw);dx=KIND[k](o,m,M,w,d,wall,p,rng);return M,dx
def walled(m,C,hw,seed=0,wall=1.05):
    """斜面を横切る道: 踏み面を谷側へ約15°傾けて下からも見せる。山側は雪の切り土で、石垣は所々だけ顔を出す。両端はなだらかに雪へ消える"""
    from scipy.ndimage import gaussian_filter1d
    P=C[:,:2];t=nrm(np.gradient(P,axis=0));u=np.stack([-t[:,1],t[:,0]],-1);z=C[:,2];nb=nt.fbm(P,1/5.,3,seed=seed);nw=gaussian_filter1d(nt.fbm(P,1/26.,3,seed=seed+8),2);G=lambda a,l:RL.height(P[:,0]+u[:,0]*a,P[:,1]+u[:,1]*a,False,l);dz=gaussian_filter1d(G(hw+3,0)-G(-hw-3,0),5);sg=np.clip(dz/1.4,-1,1);i_=np.arange(len(C));fd=np.clip(np.minimum(i_/22.,(len(C)-1-i_)/6.),0,1)   # 端の消え際
    lift=.55*fd-.25;q=lambda a,h:np.column_stack([P+u*np.reshape(a,(-1,1)),h]);bed=[]
    for a in(-hw,-hw*.4,hw*.4,hw): bed.append(q(a,z+lift+.26*a*sg*fd+.05*nb))   # 横断勾配 26%
    m.grid(np.stack(bed,1),'mountains_track')
    for sd in(-1,1):
        up=np.clip(sd*sg,0,1);e0=z+lift+.26*sd*hw*sg*fd;wh=(.10+up*(.45+.30*nb))*fd;show=(up>.45)&(nw>.20)&(nb>-.12);wh=np.where(show,np.maximum(wh,wall*np.clip((nw-.17)/.12,.45,1)*(.72+.5*nb)),wh)
        g=np.stack([q(sd*hw,e0),q(sd*(hw+.30+.35*(1-up)),e0+wh)],1);cp=np.stack([q(sd*(hw+.30+.35*(1-up)),e0+wh-.02*show),q(sd*(hw+.30-.04*show+.35*(1-up)),e0+wh+.20*show),q(sd*(hw+1.2),np.maximum(e0+wh+.12*show,G(sd*(hw+1.2),1)-.1)),q(sd*(hw+3.6),G(sd*(hw+3.6),1)-.4)],1);fl=sd<0
        for k in np.split(np.arange(len(C)),np.flatnonzero(np.diff(show.astype(int)))+1):
            k=np.arange(k[0],min(k[-1]+2,len(C)));h=g[k];m.grid(h[:,::-1] if fl else h,'mountains_block' if show[k[0]] else 'snow_far')
        m.grid(cp[:,::-1] if fl else cp,'snow_far')
    # 吹きだまり: 山側から踏み面へ雪が張り出し、所々では道幅をすっかり覆って線を途切れさせる(踏み跡のくぼみだけ残る)
    S_=np.where(sg>=0,1,-1);cov=np.maximum(np.clip(.14+2.6*gaussian_filter1d(nt.fbm(P,1/19.,3,seed=seed+21),1.5),0,1),1-fd);on=cov>.02
    for k in np.split(np.arange(len(C)),np.flatnonzero((np.diff(on.astype(int))!=0)|(np.diff(S_)!=0))+1):
        if not on[k[0]] or len(k)<4: continue
        c=cov[k];b=lambda a:z[k]+lift[k]+.26*a*sg[k]*fd[k];Q=lambda a,h:np.column_stack([P[k]+u[k]*a[:,None],b(a)+h]);s0=S_[k]*hw;f=lambda v:s0*(1-2*np.clip(c*v,0,1));g=np.stack([Q(s0*1.02,.10+.45*c),Q(f(.45),.06+.30*c),Q(f(.8),.04+.14*c),Q(f(1.),0*c-.05+.10*(c>.98))],1);m.grid(g[:,::-1] if S_[k[0]]<0 else g,'snow_far')
    return u
def ribbon(m,C,hw,seed=0,bank=.42,track='mountains_path'):
    """踏み固めた道: 沈んだ路面と、除けた雪の縁。横断面は水平、外側は斜面へ潜る"""
    P=C[:,:2];t=nrm(np.gradient(P,axis=0));u=np.stack([-t[:,1],t[:,0]],-1);z=C[:,2];nb=[nt.fbm(P+q,1/4.,3,seed=seed+3) for q in(0,50)];col=[]
    G=lambda a,l:RL.height(P[:,0]+u[:,0]*a,P[:,1]+u[:,1]*a,False,l)
    for a,kind in((-hw-3.2,0),(-hw-1.0,1),(-hw-.35,1.2),(-hw,2),(-hw*.35,3),(hw*.35,3),(hw,2),(hw+.35,1.2),(hw+1.0,1),(hw+3.2,0)):
        b=bank*(1+.8*nb[int(a>0)]);zz=G(a,1)-.35 if kind==0 else np.maximum(z+b*(1 if kind==1 else .8),G(a,2)+.12) if kind in(1,1.2) else z-.04 if kind==2 else z-.12+.05*nb[0];col.append(np.column_stack([P+u*a,zz]))
    V=np.stack(col,1);m.grid(V[:,:4],'snow_far');m.grid(V[:,3:7],track);m.grid(V[:,6:],'snow_far');return u
def fence(m,P,step=2.6):
    c,_=W.resample(np.column_stack([np.asarray(P,float),np.zeros(len(P))]),step);z=RL.height(c[:,0],c[:,1],False);c[:,2]=z
    for i,p in enumerate(c):
        m.cyl(p-[0,0,.5],p+[0,0,1.35],.10,'wood_dark',n=5);m.box(tuple(p+[0,0,1.42]),(.26,.26,.14),'snow_far')
        if i<len(c)-1: [m.cyl(p+[0,0,h],c[i+1]+[0,0,h],.06,'wood_mid',n=4,caps=False) for h in(.6,1.12)]
def woodpile(m,M,n=9,rows=5,L=1.1):
    for j in range(rows):
        for i in range(n-(j%2)): m.cyl(xf(np.array([[(i+.5*(j%2))*.30,0,.15+j*.26]]),M)[0],xf(np.array([[(i+.5*(j%2))*.30,L,.15+j*.26]]),M)[0],.145,'wood_light' if (i*7+j*3)%4 else 'wood_mid',n=6)
    m.box((n*.15-.15,L/2,rows*.26+.22),(n*.30+.2,L+.2,.32),'snow_far',M,bevel=.1)
def people(o):
    from core.folk import folk;from core import trees as TR
    o.proto('grove_single',TR.conifer(np.random.default_rng(70),16,2,snow=.14,slim=.25))
    for i in range(4): o.proto(f'mv_walk{i}',folk(np.random.default_rng(60+i),'walk'))
    for i in range(4): o.proto(f'mv_carry{i}',folk(np.random.default_rng(70+i),'carry'),[W.lamp_box((.16,-.42,.92),.085,'candle',150)])   # 提灯を手に歩く
    for i in range(4): o.proto(f'mv_warm{i}',folk(np.random.default_rng(80+i),'carry'))   # 火へ両手をかざす
    for i in range(2): o.proto(f'mv_child{i}',folk(np.random.default_rng(90+i),'child'))
    for i in range(3):
        m=MB(95+i);m.add(folk(np.random.default_rng(95+i),'skate'),rotx(9)@trans(0,0,.06));[m.box((s*.13,-.15,.04),(.11,1.85,.05),'wood_light') for s in(-1,1)];m.cyl((.50,-.02,1.0),(.62,-.18,1.95),.03,'wood_dark',n=5);o.proto(f'mv_ski{i}',m,[W.lamp_box((.63,-.2,2.12),.15,'candle',420)])
def ways(o,m,n,step,seed,p=1.):
    """道の上を行く人。向きは進行方向"""
    C,hw=ST.line(n);rng=np.random.default_rng(seed)
    return C,hw,rng
def village(o,log,keep):
    m=MB(181);rng=np.random.default_rng(311);C,hw=ST.line('lane');ribbon(m,C,hw,1);D,h2=ST.line('down');ribbon(m,D,h2,2);lit=0
    for i,((k,a,r,yaw,w,d,wall,p),pd) in enumerate(zip(ST.VILLAGE,ST.pads_())):
        x,y,z=pd[0],pd[1],pd[5];M,dx=house(o,m,k,x,y,yaw,w,d,wall,p,rng,z);keep.append((x,y))
        # 戸口から道への踏み跡
        q=xf(np.array([[dx,-d/2-(4.6 if k=='ell' else 3.6 if k=='chapel' else 1.6),0]]),M)[0,:2];L=np.concatenate([C[:,:2],D[:60,:2]]);j=np.linalg.norm(L-q,axis=1).argmin();e=L[j]
        if np.hypot(*(e-q))>58: continue
        s=np.linspace(0,1,max(8,int(np.hypot(*(e-q))/1.1)));b=np.stack([q+(e-q)*v+np.array([-(e-q)[1],(e-q)[0]])*.10*np.sin(v*6.3+i) for v in s]);bz=RL.height(b[:,0],b[:,1],False);from scipy.ndimage import gaussian_filter1d;ribbon(m,np.column_stack([b,gaussian_filter1d(bz,2)+.12]),.42,20+i,.24)
        if k in('gable','long','ell'): woodpile(m,M@trans(-w*.45,d/2+.35,0) if k!='long' else M@trans(w*.05,d/2+.35,0),10,5)
    # 広場の焚き火: 井桁の薪・雪を掃いた輪・手をかざす人・腰掛けの丸太
    x,y,z=ST.pads_()[len(ST.VILLAGE)+1][0:2]+(ST.pads_()[len(ST.VILLAGE)+1][5],);keep.append((x,y));t=np.linspace(0,2*np.pi,41);rr=np.array([0,3.2,5.6,6.4,7.4]);m.grid(np.stack([np.stack([x+R*np.cos(t),y+R*np.sin(t),np.full(41,z+q)],-1) for R,q in zip(rr[::-1],(-.1,.40,.34,.05,.05))],1)[:, :3],'snow_far');m.grid(np.stack([np.stack([x+R*np.cos(t),y+R*np.sin(t),np.full(41,z+.05)],-1) for R in(5.6,3.,.01)],1),'mountains_path')
    for j in range(4):
        for s in(-1,1): d_=np.array([1.,0,0]) if j%2 else np.array([0,1.,0]);e_=np.array([0,1.,0]) if j%2 else np.array([1.,0,0]);c=np.array([x,y,z+.18+j*.26])+e_*s*.62;m.cyl(c-d_*.95,c+d_*.95,.13,'wood_dark',n=6)
    for a,h_,sz in((0,1.4,.42),(2.1,1.1,.30),(4.2,1.2,.33)): o.light(W.lamp_box((x+.35*np.cos(a),y+.35*np.sin(a),z+h_),sz,'candle',24))
    for k in range(13):
        if k in(3,9): continue
        a=k*2*np.pi/13+rng.normal(0,.13);R=rng.uniform(3.0,4.3);px,py=x+R*np.cos(a),y+R*np.sin(a);o.place(('mv_warm%d'%(k%4)) if k%5 else 'mv_child%d'%(k%2),trans(px,py,z+.05)@rotz(np.degrees(a)-90+rng.normal(0,14)),seed=k)
    for a in(.6,2.6,4.9): c=np.array([x+5.0*np.cos(a),y+5.0*np.sin(a),z+.32]);d_=np.array([-np.sin(a),np.cos(a),0]);m.cyl(c-d_*1.3,c+d_*1.3,.24,'bark',n=8);m.box(tuple(c+[0,0,.27]),(.4,.4,.1),'snow_far')
    # 飾り木
    x,y,_,_,_,z=ST.pads_()[len(ST.VILLAGE)+2][:6];keep.append((x,y))
    for k in range(26): t_=k/26.;an=k*2.4;rr_=2.9*(1-t_)**.85;o.light(W.lamp_box((x+rr_*np.cos(an),y+rr_*np.sin(an),z+1.6+11.2*t_),.09,('oil','stained_gold')[k%2],62))   # 弱い金色だけ(主灯台の灯と競わせない)
    o.place('grove_single',trans(x,y,z-.2)@scale(.80,.80,.80))
    # 風車: 円筒の石積みの基礎を平場へ埋める
    x,y,yaw,_,_,z=ST.pads_()[len(ST.VILLAGE)][:6];keep.append((x,y));M=trans(x,y,z)@rotz(yaw);m.lathe([(4.7,-1.6),(4.6,1.6),(4.3,1.85),(4.05,1.9)],20,'rubble',M,smooth=False,caps=False);m.lathe([(4.05,1.8),(3.7,5),(2.95,12.5)],20,'stucco_cream',M,smooth=False,caps=False);m.lathe([(3.4,12.4),(3.2,13.6),(2.3,15.2),(1.2,16.4),(.05,17.0)],16,'shingle',M,caps=False);m.lathe([(3.0,13.9),(2.2,15.4),(1.1,16.65),(.05,17.25)],16,'snow_far',M,caps=False);m.lathe([(4.9,5.4),(4.95,5.65),(3.7,5.7)],20,'wood_dark',M,smooth=False,caps=False);m.lathe([(4.85,5.68),(4.7,5.85),(3.75,5.95)],20,'snow_far',M,smooth=False,caps=False)
    tt=np.linspace(0,2*np.pi,25);m.tube(xf(np.stack([4.85*np.cos(tt),4.85*np.sin(tt),np.full(25,6.75)],-1),M),.05,'wood_dark',n=4,caps=False);[m.cyl(xf(np.array([[4.85*np.cos(a),4.85*np.sin(a),5.6]]),M)[0],xf(np.array([[4.85*np.cos(a),4.85*np.sin(a),6.75]]),M)[0],.05,'wood_dark',n=4) for a in tt[:-1]];[m.cyl(xf(np.array([[4.6*np.cos(a),4.6*np.sin(a),5.4]]),M)[0],xf(np.array([[3.75*np.cos(a),3.75*np.sin(a),3.6]]),M)[0],.09,'wood_dark',n=4) for a in tt[:-1:2]]
    door(o,m,M,0,-4.25,.35,1.2,2.2,'door_red');drift(m,M,8.6,8.6,rng,hh=.6);[win(o,m,M,0,-(4.0-.1*(zz-2)),zz,.9,1.3,(0,-1,0),L,rng) for zz,L in((6.9,2.4),(10.,0.))];win(o,m,M@rotz(90),0,-3.75,6.9,.9,1.3,(0,-1,0),3.,rng)
    m.cyl(xf(np.array([[0,-2,14.]]),M)[0],xf(np.array([[0,-4.7,14.4]]),M)[0],.28,'wood_dark',n=8)
    for k in range(4):
        F=M@trans(0,-4.5,14.4)@roty(k*90+33);m.box((0,0,4.7),(.26,.26,9.8),'wood_dark',F)
        for j in range(9): m.box((.85,0,1.4+j*.94),(1.8,.08,.10),'wood_mid',F)
        for xx in(.05,.85,1.72): m.box((xx,.02,5.1),(.09,.08,8.0),'wood_mid',F)
        m.box((.9,.05,3.6 if k%2 else 4.8),(1.65,.05,4.4 if k%2 else 6.6),'sailcloth',F)
    slope_life(o,m,keep)
    # 柵: 道の谷側と家庭の囲い
    t=nrm(np.gradient(C[:,:2],axis=0));u=np.stack([-t[:,1],t[:,0]],-1)
    for a,b,s in((8,38,-3.6),(56,76,-3.4),(84,116,-3.4),(96,122,3.6)): fence(m,(C[a:b,:2]+u[a:b]*s)[::4])
    t=nrm(np.gradient(D[:,:2],axis=0));u2=np.stack([-t[:,1],t[:,0]],-1)
    for a,b,s in((14,44,2.9),(70,104,-2.9),(136,158,2.9)): fence(m,(D[a:b,:2]+u2[a:b]*s)[::4])
    # 干し草小屋の列・橇・薪置き場(見える大きさで)
    for j in range(5): px,py=ST.P_(-20.55+j*.21,1489-3*j);pz=W.H(px,py);m.lathe([(1.2,-.6),(1.5,.9),(1.0,2.3),(.12,3.3)],9,'hay',trans(px,py,pz));m.lathe([(1.18,2.0),(.7,2.95),(.03,3.6)],9,'snow_far',trans(px,py,pz));keep.append((px,py))
    # 道の灯り: 角と戸口に寄せ、間隔をそろえない
    for i,s in((10,1),(33,-1),(47,1),(71,1),(99,-1),(118,1)): p=np.array([*(C[i,:2]+u[i]*2.5*s),0]);p[2]=W.H(p[0],p[1]);post(o,m,p,2.9,150)
    for i,s in((22,1),(58,-1),(66,-1),(112,1),(148,-1),(158,-1)): p=np.array([*(D[i,:2]+u2[i]*2.3*s),0]);p[2]=W.H(p[0],p[1]);post(o,m,p,2.7,130)
    for i,k,f in((28,'mv_carry0',1),(30,'mv_child0',1),(63,'mv_walk1',-1),(88,'mv_carry2',-1),(90,'mv_walk2',-1),(109,'mv_walk0',1)): d_=t_dir(C,i)*f;o.place(k,trans(*C[i])@rotz(np.degrees(np.arctan2(d_[0],-d_[1]))),seed=i)
    for i,k in((40,'mv_carry1'),(43,'mv_walk3'),(95,'mv_carry3'),(98,'mv_child1'),(99,'mv_walk0'),(150,'mv_carry0'),(154,'mv_walk2')): d_=-t_dir(D,i);o.place(k,trans(*D[i])@rotz(np.degrees(np.arctan2(d_[0],-d_[1]))),seed=i)
    for i in range(0,len(C),6): keep.append(tuple(C[i,:2]))
    o.mesh('hamlet',m);log('冬村',len(ST.VILLAGE),'棟')
def slope_life(o,m,keep):
    """村の上の雪原: 見張り塔へ登るかんじきの道、滑り降りた跡、橇の坂、防雪柵の列"""
    from core.mb import spline
    from scipy.ndimage import gaussian_filter1d
    def path(q,step=1.4): c=spline(np.array([ST.P_(*v) for v in q],float),600);return W.resample(np.column_stack([c,np.zeros(len(c))]),step)[0]
    C=path([(-15.35,1486),(-15.9,1512),(-16.9,1540),(-16.1,1576),(-17.2,1606),(-16.3,1640),(-17.5,1676),(-16.6,1716),(-17.7,1756),(-16.9,1802),(-17.8,1850),(-17.2,1900)]);C[:,2]=gaussian_filter1d(RL.height(C[:,0],C[:,1],False),3)+.10;ribbon(m,C,.75,31,.30);keep+= [tuple(q) for q in C[::9,:2]]
    for i,k in((52,'mv_carry1'),(55,'mv_walk2'),(120,'mv_carry3')): d=t_dir(C,i);o.place(k,trans(*C[i])@rotz(np.degrees(np.arctan2(d[0],-d[1]))),seed=i)
    cot=ST.pads_()[len(ST.VILLAGE)-1]
    for (tx,ty),am,wv,ph0,who in((ST.P_(-19.02,1500.5),3.0,21.,0.,'mv_walk1'),(ST.P_(-18.02,1500),3.4,25.,1.2,'mv_walk3')):   # 夏小屋の前から村の戸口へ滑り降りた細い二条。終点に人が立つ
        a_=np.array(cot[:2])+(0,-5.4);b_=np.array([tx,ty]);t=np.linspace(0,1,120);d=b_-a_;pe=np.array([-d[1],d[0]])/np.hypot(*d);l=np.hypot(*d);P=a_+d*t[:,None]+pe*(am*np.sin(t*l/wv*2*np.pi+ph0)*np.sin(np.pi*t)**.7)[:,None]
        for sd in(-.34,.34): tt_=nrm(np.gradient(P,axis=0));ski_line(m,P+np.stack([-tt_[:,1],tt_[:,0]],-1)*sd)
        keep+=[tuple(q) for q in P[::12]];e=P[-1]+(P[-1]-P[-4])*.4;o.place(who,trans(e[0],e[1],W.H(*e)+.02)@rotz(150),seed=int(wv))
    rf=np.random.default_rng(77)
    for a,rr,n in((-17.05,1537,5),(-20.05,1541,3),(-16.3,1531,4)):   # 防雪柵: 丸太の支柱と筋交いに板。雪に半ば埋もれ、傾きも間隔もそろわない
        x0,y0=ST.P_(a,rr);dx,dy=.985,.17;q=0.
        for j in range(n):
            q+=rf.uniform(3.9,7.5);x_,y_=x0+dx*q,y0+dy*q+rf.uniform(-.8,.8);z=W.H(x_,y_);bur=rf.uniform(.25,1.15);F=trans(x_,y_,z-bur)@rotz(10+rf.normal(0,7))@roty(rf.normal(0,4.5))@rotx(-16+rf.normal(0,5))
            for b_ in range(5):
                if rf.random()>.10: m.box((rf.normal(0,.05),0,.55+b_*.46),(3.5+rf.uniform(-.2,.2),.07,.26),'wood_mid' if rf.random()<.4 else 'wood_dark',F)
            for s_ in(-1.45,0,1.45): p0=xf(np.array([[s_,.10,-.6],[s_,.10,3.15],[s_,1.7,-.4],[s_,.10,1.9]]),F);m.cyl(p0[0],p0[1],.10,'wood_dark',n=5);m.cyl(p0[2],p0[3],.08,'wood_dark',n=4)
            m.box((0,.03,2.60),(3.6,.24,.15),'snow_far',F,bevel=.04);zc=np.linspace(-3.2,3.2,9);R_=[]   # 風下の吹きだまり
            for v_,h_ in((-1.6,-.5),(-.5,bur*.5+.10),(.4,bur*.9+.25),(1.6,.55),(3.6,-.5)): xx=x_+zc*dx-v_*dy;yy=y_+zc*dy+v_*dx;R_.append(np.column_stack([xx,yy,RL.height(xx,yy,False)+np.where(np.abs(zc)>2.6,-.4,h_*(1-.5*(zc/3.2)**2) if h_>0 else h_)]))
            m.grid(np.stack(R_,1),'snow_far');keep.append((x_,y_))
def ski_line(m,P,w=.15):
    """スキーの細い1条: 浅い溝の底と、谷側だけに盛れた低い縁。両端は細って消える"""
    t=nrm(np.gradient(P,axis=0));u=np.stack([-t[:,1],t[:,0]],-1);z=RL.height(P[:,0],P[:,1],False);k=np.minimum(1,np.minimum(np.arange(len(P)),np.arange(len(P))[::-1])/14.);q=lambda a,h:np.column_stack([P+u*(a*k)[:,None],z+h])
    m.grid(np.stack([q(-w,.07),q(w,.07)],1),'mountains_ski');m.grid(np.stack([q(w,.07),q(w*1.9,.16),q(w*3.6,-.05)],1),'snow_far')
def t_dir(C,i): d=C[min(i+2,len(C)-1),:2]-C[max(i-2,0),:2];return d/np.linalg.norm(d)
def post(o,m,p,h,L,s=.16,spd='oil'): m.cyl(p-[0,0,.8],p+[0,0,h],.07,'timber_tar',n=5);m.box(tuple(p+[0,0,h+.62]),(.5,.5,.09),'iron');m.box(tuple(p+[0,0,h+.74]),(.46,.46,.15),'snow_far');o.light(W.lamp_box(p+[0,0,h+.30],s,spd,L))
