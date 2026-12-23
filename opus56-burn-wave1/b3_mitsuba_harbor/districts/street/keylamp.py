"""主光の街灯(寄り用)と、手前右の雪堤の細部(切り塊・煤・松葉・灰)。柱は原点、+X に腕、(arm,0,hz) が火屋の中心"""
import numpy as np
from core.mb import *
from core import out as O, snow as S, native as nt, sdf as D
LS=O.Out.light_sphere;LM=O.Out.light_mesh;PI=np.pi
def rev(m,z,r,mat,n=72,flute=None,nf=12,p=1.):
    """回転体に縦溝: r(z)*(1-flute(z)*|cos|^p)"""
    z=np.asarray(z,float);r=np.asarray(r,float);f=np.zeros_like(z) if flute is None else np.asarray(flute,float);a=np.linspace(0,2*PI,n+1);c=np.abs(np.cos(a*nf/2))**p;R=r[None]*(1-f[None]*c[:,None]);m.grid(np.stack([R*np.cos(a)[:,None],R*np.sin(a)[:,None],np.broadcast_to(z,R.shape)],-1),mat)
def mound(m,path,rad,mat='snow_fine',n=9,seed=1,flat=.62):
    """細い物の上に載った雪の畝: 上半分だけの不揃いな管"""
    P=np.asarray(path,float);k=len(P);r=np.asarray(rad)*(1+.45*nt.fbm(np.stack([np.arange(k)*.21,0*np.arange(k)+seed],-1),1.,3,seed=seed));e=np.clip(np.minimum(np.arange(k),k-1-np.arange(k))/2.5,0,1)**.5;r=r*e+.0005
    a=np.linspace(0,2*PI,n+1)[:-1];s=np.stack([np.cos(a),np.where(np.sin(a)>0,np.sin(a)*1.25,np.sin(a)*flat)],-1);m.sweep(P+np.stack([0*r,0*r,r*.35],-1),s,mat,scl=r)
def spiral(c,R0,R1,a0,turns,n=46): t=np.linspace(0,1,n);R=R0*(R1/R0)**t;A=a0+turns*2*PI*t;return np.stack([c[0]+R*np.cos(A),0*t,c[1]+R*np.sin(A)],-1)
def leaf(m,p,d,L,w,mat='iron',cup=.25):
    """唐草の葉: 中肋で折れた笹形の厚みのある葉。d=向き(xz)"""
    d=np.array([d[0],0,d[1]],float);d/=np.linalg.norm(d);s=np.array([-d[2],0,d[0]]);t=np.linspace(0,1,8);W=w*np.sin(PI*t**.75)**.9+.0006;c=np.asarray(p,float)+t[:,None]*L*d+(.18*L*t**2)[:,None]*s
    for q in(-1,1):
        y=np.array([0,q,0.])*.0045;P=np.stack([c-W[:,None]*s+y*.3,c-W[:,None]*.5*s+y*1.2,c+y*2.,c+W[:,None]*.5*s+y*1.2,c+W[:,None]*s+y*.3],1);m.grid(P if q<0 else P[:,::-1],mat)
def keylamp(L=600.,arm=.826,hz=3.20):
    m=MB(71);I='iron';sn=MB(72)
    # ---- 台座: 八角の礎石、裾の繰形、縦溝の壺、葉の帯
    m.lathe([(.205,-.40),(.205,.055),(.195,.075),(.0,.075)],8,'granite',smooth=False)
    m.lathe([(.172,.06),(.176,.075),(.176,.105),(.168,.118),(.158,.122),(.158,.140),(.166,.150),(.166,.166),(.152,.180)],48,I,caps=False)
    z=np.linspace(0,1,16);rev(m,.178+.27*z,.150-.028*z+.012*np.sin(PI*z),I,64,.085*np.sin(PI*np.clip(z*1.02,0,1))**.5,16,1.4)
    m.lathe([(.120,.440),(.136,.452),(.140,.466),(.136,.480),(.118,.490),(.106,.500)],48,I,caps=False)
    z=np.linspace(0,1,18);rev(m,.498+.24*z,.108-.036*z**.7+.020*np.sin(PI*z)**2,I,72,.10*np.sin(PI*z)**.5,12,1.4)
    m.lathe([(.070,.730),(.084,.742),(.088,.756),(.084,.770),(.066,.782),(.056,.80)],40,I,caps=False)
    for k in range(8):    # 裾の葉飾り
        a=k*PI/4+PI/8;A=rotz(np.degrees(a));t=np.linspace(0,1,9);w=.036*np.sin(PI*(.12+.86*t))**.8;r=.160-.020*t+.012*np.sin(PI*t)+.018*t**4;v=np.linspace(-1,1,5);P=np.stack([r[:,None]+.006*(1-v[None]**2),w[:,None]*v[None],np.broadcast_to((.185+.17*t)[:,None],(9,5))],-1);m.grid(P,I,M=A)
    # ---- 柱: 12条の溝、2つの節、梯子受け
    z=np.array([.79,1.0,1.4,1.52]);rev(m,z,.0535-.0045*(z-.79),I,72,[.0,.13,.13,.0],12,1.2);z=np.array([1.62,1.72,2.3,2.60,2.68]);rev(m,z,.0500-.0045*(z-1.6),I,72,[.0,.13,.13,.13,0],12,1.2)
    for zz,q in((1.57,.058),(2.72,.050)): m.lathe([(q*.84,zz-.06),(q*1.0,zz-.05),(q*1.0,zz-.04),(q*1.18,zz-.028),(q*1.34,zz-.008),(q*1.34,zz+.008),(q*1.18,zz+.028),(q,zz+.04),(q,zz+.05),(q*.8,zz+.06)],40,I,caps=False)
    m.cyl((0,-.25,2.80),(0,.25,2.80),.011,I,n=12);[m.sphere((0,s*.262,2.80),.020,I,14,10) for s in(-1,1)];[m.tube([(0,s*.17,2.80),(0,s*.10,2.77),(0,s*.04,2.70)],.006,I,n=8) for s in(-1,1)]
    m.lathe([(.040,2.77),(.043,2.86),(.058,2.89),(.058,2.905),(.040,2.93),(.034,3.0),(.032,3.62),(.046,3.645),(.050,3.665),(.046,3.685),(.026,3.70),(.020,3.73),(.030,3.76),(.034,3.785),(.026,3.82),(.012,3.86),(.004,3.94),(0,3.95)],36,I)
    # ---- 腕の唐草: 二重の主桁、渦巻3つ、葉と実
    top=hz+.50;P=spline([(.02,0,2.98),(.05,0,3.34),(.18,0,top+.02),(.46,0,top+.135),(arm-.09,0,top+.085),(arm,0,top)],54);m.tube(P,np.linspace(.0205,.0145,54),I,n=14)
    Q=spline([(.03,0,2.93),(.16,0,3.10),(.27,0,3.33),(.40,0,3.50),tuple(P[37]-[0,0,.008])],36);m.tube(Q,np.linspace(.013,.009,36),I,n=12)
    def scroll(p0,d,R0,sense,turns,r0=.0105,R1=.009,lv=(5,13,21,29),ll=.058):
        """梁の上の点 p0 から向き d に離れ、巻き込んで実で終わる蔓。sense=+1 は左巻き"""
        d=np.array(d,float);d/=np.hypot(*d);nn=np.array([-d[1],d[0]])*sense;c=np.array(p0)+nn*R0;A0=np.arctan2(p0[1]-c[1],p0[0]-c[0]);S_=spiral(c,R0,R1,A0,sense*turns,54);m.tube(S_,np.linspace(r0,.0052,54),I,n=12);m.sphere(S_[-1],.0135,I,14,10);arcs.append((c,R0,S_))
        for j in lv:
            q=S_[j+1]-S_[j];o_=S_[j]-np.array([c[0],0,c[1]]);q=q/np.linalg.norm(q);o_=o_/np.linalg.norm(o_);leaf(m,S_[j],(q[0]+.75*o_[0],q[2]+.75*o_[2]),ll*(1-.012*j),.0125)
    arcs=[];pt=lambda C_,t:(np.interp(t,np.linspace(0,1,len(C_)),C_[:,0]),np.interp(t,np.linspace(0,1,len(C_)),C_[:,2]));tg=lambda C_,t:np.subtract(pt(C_,t+.02),pt(C_,t-.02))
    scroll(pt(P,.30),tg(P,.30)*[1,1],.118,-1,1.75);scroll(pt(Q,.52),-tg(Q,.52),.080,-1,1.5);scroll(pt(Q,.30),tg(Q,.30),.092,-1,1.6);scroll(pt(P,.70),tg(P,.70),.062,-1,1.45,lv=(5,14,23));scroll(pt(Q,.80),tg(Q,.80),.070,-1,1.45,lv=(5,14,23))
    for j in(20,30,40): d=P[j+1]-P[j];leaf(m,P[j],(d[0]-.8*d[2],d[2]+.8*abs(d[0])),.062,.013)
    for x,z in(pt(P,.30),pt(Q,.30),pt(Q,.52),pt(Q,.80)): m.lathe([(.0,-.016),(.018,-.012),(.021,0),(.018,.012),(0,.016)],16,I,M=trans(x,0,z)@rotx(90))
    # ---- 火屋: 六角の籠。底の受け皿、飾り縁、煙出しつきの傘
    B=trans(arm,0,hz);h6=[k*PI/3 for k in range(6)];m.cyl((arm,0,top+.01),(arm,0,hz+.44),.012,I,n=12);m.lathe([(.012,.47),(.022,.475),(.022,.492),(.012,.50)],20,I,M=B,caps=False)
    m.lathe([(.134,-.196),(.134,-.184),(.128,-.176),(.105,-.176),(.105,-.188)],6,I,M=B,smooth=False,caps=False);m.lathe([(.040,-.282),(.052,-.272),(.080,-.250),(.122,-.215),(.134,-.196),(.118,-.186),(.0,-.186)],6,I,M=B,smooth=False,caps=False)
    m.lathe([(0,-.392),(.012,-.376),(.010,-.362),(.024,-.350),(.030,-.332),(.024,-.315),(.040,-.304),(.046,-.290),(.040,-.278)],24,I,M=B)
    m.lathe([(.206,.166),(.222,.170),(.240,.178),(.244,.190),(.236,.200)],6,I,M=B,smooth=False,caps=False);t=np.linspace(0,1,9);m.lathe(np.stack([.236-.160*t**.72,.200+.135*t**1.35],-1),6,I,M=B,smooth=False,caps=False)
    m.lathe([(.0,.268),(.070,.262),(.150,.215),(.204,.168)],6,'cloth_cream',M=B,smooth=False,caps=False)   # 白い内張り(反射板)
    m.lathe([(.078,.330),(.078,.342),(.062,.346)],24,I,M=B,caps=False);[m.cyl(xf(np.array([.064*np.cos(a),.064*np.sin(a),.342]),B),xf(np.array([.064*np.cos(a),.064*np.sin(a),.388]),B),.0045,I,n=6) for a in np.linspace(0,2*PI,13)[:-1]];m.lathe([(.050,.342),(.050,.390)],16,'street_soot',M=B,caps=False)
    m.lathe([(.082,.384),(.084,.392),(.060,.412),(.030,.432),(.014,.446)],24,I,M=B,caps=False)
    for a in h6:
        c,s=np.cos(a),np.sin(a);m.cyl(xf(np.array([.127*c,.127*s,-.184]),B),xf(np.array([.212*c,.212*s,.172]),B),.0068,I,n=8);c2,s2=np.cos(a+PI/3),np.sin(a+PI/3)
        m.lathe([(0,-.006),(.012,.0),(.017,.014),(.010,.030),(.004,.042),(0,.046)],12,I,M=B@trans(.238*c,.238*s,.196));e0,e1=np.array([.238*c,.238*s,.186]),np.array([.238*c2,.238*s2,.186])
        for f in(1/6,1/3,.5,2/3,5/6): p=e0+(e1-e0)*f;m.lathe([(.007,.0),(.0085,.010),(.0035,.018 if f!=.5 else .026),(0,.021 if f!=.5 else .034)],8,I,M=B@trans(*p))   # 傘の縁の小さな冠
        for z_,q in((-.085,.150),): m.cyl(xf(np.array([q*c,q*s,z_]),B),xf(np.array([q*c2,q*s2,z_]),B),.0036,I,n=6)
    # ---- 火屋の芯: 真鍮の立ち管・コック・枝管、三つのマントル
    m.cyl((arm,0,hz-.186),(arm,0,hz-.100),.0095,'brass',n=14);m.lathe([(.030,-.186),(.030,-.178),(.016,-.168),(.010,-.160)],20,'brass',M=B,caps=False);m.sphere((arm,0,hz-.135),.016,'brass',14,10);m.cyl((arm,-.045,hz-.135),(arm,.030,hz-.135),.0042,'brass',n=8);m.sphere((arm,-.048,hz-.135),(.010,.005,.012),'brass',10,8)
    g=[];rb,rm=.074,.0625;zc=.018
    for k in range(3):
        a=PI/2+k*2*PI/3;c,s=np.cos(a),np.sin(a);m.tube(xf(spline([(0,0,-.100),(.030*c,.030*s,-.108),(.062*c,.062*s,-.098),(rb*c,rb*s,-.070)],14),B),.0065,'brass',n=10);A=B@trans(rb*c,rb*s,zc)
        m.lathe([(.010,-.092),(.020,-.082),(.034,-.070),(.040,-.056),(.041,-.050),(.036,-.050),(.030,-.062)],24,'brass',M=A,caps=False);[m.tube(xf(np.array([(.039*np.cos(b),.039*np.sin(b),-.054),(.058*np.cos(b),.058*np.sin(b),-.030),(.0655*np.cos(b),.0655*np.sin(b),.002)]),A),.0020,'brass',n=5) for b in np.linspace(0,2*PI,6)[:-1]]
        P_=np.array([(.010,-.078),(.027,-.066),(.040,-.046),(.0445,-.022),(.0415,.004),(.033,.032),(.021,.062),(.009,.092),(.002,.112)]);q=MB(1);q.lathe(P_[2:6],16,'x',M=A,caps=False);w=MB(1);w.lathe(P_[:3],16,'x',M=A,caps=False);w.lathe(P_[5:],16,'x',M=A,caps=False)   # 炎の形のマントル(監査3回目: 丸い玉をやめた)。腹は明るいガス色、根元と先は弱い暖色。明るさの合計は元の玉(半径 rm)と同じ
        ar=lambda P:float((PI*(P[1:,0]+P[:-1,0])*np.hypot(P[1:,0]-P[:-1,0],P[1:,1]-P[:-1,1])).sum());a1,a2=ar(P_[2:6]),ar(P_[:3])+ar(P_[5:]);Lg=L*4*PI*rm*rm/(a1+.12*a2);g+=[LM(q,spd='gas',L=Lg),LM(w,spd='oil',L=Lg*.12)]
    # ---- 雪: 傘の帽子(片側がずり落ちて縁から垂れる)、煙出しの帽子、腕・梯子受け・台座の縁
    def hat(p):
        q=p-np.array([0,0,0.]);r=np.sqrt(q[...,0]**2+q[...,1]**2);a=np.arctan2(q[...,1],q[...,0]);hexr=np.cos((a+PI/6)%(PI/3)-PI/6);rr=r*hexr/np.cos(PI/6)*1.02;n=nt.fbm((q*[1,1,1.4]).reshape(-1,3),7.,3,seed=11).reshape(r.shape);sl=.5+.5*np.cos(a-2.2)   # 風下へずれる
        roof=.198+.135*np.clip((.236-rr)/.160,0,1)**(1.35/.72);thick=.078*(1+.55*n)*np.clip((.262+.020*sl+.012*n-rr)/.075,0,1)**.5+.026*sl;return np.maximum(np.maximum(q[...,2]-(roof+thick),(roof-.022-.030*sl*np.clip((rr-.20)/.05,0,1))-q[...,2])*.75,np.maximum(rr-(.250+.022*sl+.010*n),.070-r))
    V,F,N=D.mesh(hat,(-.33,-.33,.12),(.33,.33,.46),.0105);sn.raw(xf(V,B),F,'snow_fine',N=N)
    cap=lambda p:D.ellipsoid(p,(0,.0,.418),(.078,.078,.052))+.007*nt.fbm(p.reshape(-1,3).astype(float),16.,2,seed=3).reshape(p.shape[:-1]);V,F,N=D.mesh(cap,(-.1,-.1,.35),(.1,.1,.49),.008);sn.raw(xf(V,B),F,'snow_fine',N=N)
    mound(sn,P[17:47]+[0,0,.014],.021,seed=2);mound(sn,np.stack([np.zeros(24),np.linspace(-.235,-.02,24),np.full(24,2.812)],-1),.015,seed=5);mound(sn,np.stack([np.zeros(24),np.linspace(.03,.235,24),np.full(24,2.812)],-1),.015,seed=6)
    for c,R0,S_ in arcs:
        k=[i for i in range(4,30) if S_[i,2]>c[1]+.45*R0]
        if len(k)>5: k=[i for j,i in enumerate(k) if i-j==k[0]];mound(sn,S_[k]+[0,0,.007],.0095,n=7,seed=int(c[0]*100))
    sn.sphere((0,0,3.70),(.052,.052,.030),'snow_fine',18,10);a=np.linspace(0,2*PI,44);r=.128+.012*np.sin(a*3+1)
    for z,q,w in((.488,.122,.020),(.172,.168,.018)): b=a[3:36] if z<.3 else a[8:41];mound(sn,np.stack([q*np.cos(b),q*np.sin(b),0*b+z],-1),w*(1+.3*np.sin(b*4)),seed=int(z*100))
    # ---- 冬の輪飾り(針葉を密に)と房
    rng=np.random.default_rng(5);y0=-.075;zc_=2.36;R=.19
    for sd in(-1,1):
        W=lambda q:np.asarray(q,float)*[1,sd,1];t=np.linspace(0,2*PI,33)[:-1];m.tube(W(np.stack([R*np.cos(t),0*t+y0,zc_+R*np.sin(t)],-1)),.030,'fir',n=8,closed=True);n=900;a=rng.uniform(0,2*PI,n);b=rng.uniform(0,2*PI,n);c0=np.stack([R*np.cos(a),0*a+y0,zc_+R*np.sin(a)],-1);nn=np.stack([np.cos(b)*np.cos(a),np.sin(b),np.cos(b)*np.sin(a)],-1);tg=np.stack([-np.sin(a),0*a,np.cos(a)],-1)
        d=nrm(nn*.75+tg*.8+rng.normal(0,.18,(n,3)))*rng.uniform(.040,.062,(n,1));q=c0+nn*.022;e=nrm(np.cross(d,nn+rng.normal(0,.3,(n,3))))*.0024;f=nrm(np.cross(d,e))*.0024;VV=np.stack([q-e,q+e,q+f,q+d],1).reshape(-1,3);FF=(np.array([[0,1,3],[1,2,3],[2,0,3]])[None]+4*np.arange(n)[:,None,None]).reshape(-1,3);m.raw(W(VV),FF if sd>0 else FF[:,::-1],'fir',smooth=False)
        for a in np.linspace(.2,6.48,10)[:-1]: [m.sphere(W((R*np.cos(a)+dx,y0-.040,zc_+R*np.sin(a)+dz)),.0125,'berry',12,8) for dx,dz in((0,0),(.022,.010),(.004,.024))]
        for s in(-1,1): m.sphere(W((s*.055,y0-.045,zc_-R+.005)),(.052,.018,.030),'cloth_red',14,8,M=None);m.box((0,0,-.095),(.034,.007,.19),'cloth_red',M=trans(*W((s*.028,y0-.045,zc_-R)))@roty(-s*11))
        m.sphere(W((0,y0-.052,zc_-R+.004)),.021,'cloth_red',12,8)
        a=np.linspace(.15*PI,.85*PI,26);mound(sn,W(np.stack([R*np.cos(a),0*a+y0,zc_+R*np.sin(a)+.022],-1)),.026,seed=8+sd)
    ice=MB(9);r=np.random.default_rng(4);p6=[xf(np.array([.240*np.cos(a),.240*np.sin(a),.176]),B) for a in h6]
    for i in range(6): S.icicles(r,p6[i],p6[(i+1)%6],step=.032,lmax=.11,rmax=.0065,mb=ice,skip=.38)
    m.add(sn);return m.build(),g,{'icicle':ice}
def side_area(rb=.074,rm=.0625,el=-31.,az=0.):
    """三つのマントルを仰角 el から見た合併投影面積(球1個の強さへ合わせるため)"""
    d=np.array([np.cos(np.radians(el))*np.cos(az),np.cos(np.radians(el))*np.sin(az),np.sin(np.radians(el))]);u=nrm(np.cross(d,[0,0,1.]));v=np.cross(u,d);g=np.linspace(-.2,.2,801);X,Y=np.meshgrid(g,g);k=np.zeros_like(X,bool)
    for i in range(3): a=PI/2+i*2*PI/3;c=np.array([rb*np.cos(a),rb*np.sin(a),0]);k|=(X-c@u)**2+(Y-c@v)**2<rm**2
    return k.sum()*(g[1]-g[0])**2
# ---------------------------------------------------------------- 雪堤の細部
def clods(seed,n=7,big=.13):
    """スコップで切り出された雪の塊: 角の立った不整形の六面体の寄せ集め"""
    m=MB(seed);r=np.random.default_rng(seed)
    for i in range(n):
        s=big*(.25+.75*r.random()**1.8);V=np.array([(x,y,z) for z in(-.5,.5) for y in(-.5,.5) for x in(-.5,.5)])*[1.,.8,.62]*s;V+=r.normal(0,.15*s,V.shape);c=np.array([r.normal(0,.20),r.normal(0,.12),s*.22]);A=trans(*c)@rot(nrm(r.normal(0,1,3)),r.uniform(0,34))@rotz(r.uniform(0,360))
        # 面を4x4に割り、縁を丸め、欠けの凹凸を付ける
        for q in((0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)):
            k=5;t=np.linspace(0,1,k);a,b=np.meshgrid(t,t,indexing='ij');P=((1-a)*(1-b))[...,None]*V[q[0]]+(a*(1-b))[...,None]*V[q[1]]+(a*b)[...,None]*V[q[2]]+((1-a)*b)[...,None]*V[q[3]];L=np.linalg.norm(P/([.5*s,.4*s,.31*s]),axis=-1,keepdims=True);P=P*(1-.16*np.clip(L-1.15,0,1));P=P*(1+.05*nt.fbm((P/s).reshape(-1,3)*1.+i,3.,2,seed=seed).reshape(k,k)[...,None]);m.grid(P,'snow_packed' if (i+q[1])%3 else 'snow_fine',M=A)
    return m.build()
def litter(zf,rng):
    """松葉・小枝・煤の粒。(u,y,数,広がり) の塊で撒き、実際の雪面に置く"""
    V=[];F=[];M=[];k=0;mats=['fir','bark','timber_tar'];hf=lambda x,y:zf(x,y)
    for x0,y0,n,sx,sy,kind in((4.35,3.05,150,.35,.40,0),(4.45,5.35,170,.35,.45,0),(3.85,-.60,90,.40,.35,0),(4.6,-.75,90,.25,.3,0),(4.15,1.10,60,.7,1.2,0),(4.1,6.8,60,.6,1.0,0),(4.35,.62,520,.17,.20,2),(3.95,.75,150,.25,.30,2),(4.3,2.2,60,.5,1.0,2),(4.3,6.6,60,.5,1.0,2),(4.2,3.4,14,.5,2.2,1)):
        for _ in range(n):
            x,y=x0+rng.normal(0,sx),y0+rng.normal(0,sy)
            if x<3.0 or x>5.6: continue
            z=hf(x,y);a=rng.uniform(0,6.28);L=(rng.uniform(.018,.034),rng.uniform(.05,.13),rng.uniform(.004,.011))[kind];w=(.0011,.0028,L*.45)[kind];d=np.array([np.cos(a),np.sin(a),0]);s=np.array([-d[1],d[0],0]);c=np.array([x,y,z+w*.6]);z1=hf(*(c+d*L)[:2]) if L>.03 else z;e=d*L;e[2]=z1-z
            V+=[c-e*0-s*w,c+s*w,c+[0,0,w*1.7],c+e-s*w*.5,c+e+s*w*.5,c+e+[0,0,w]];F+=[[k,k+2,k+1],[k+3,k+4,k+5],[k,k+3,k+5],[k,k+5,k+2],[k+1,k+2,k+5],[k+1,k+5,k+4]];M+=[kind]*6;k+=6
    m=MB(1);V=np.array(V);F=np.array(F);M=np.array(M)
    for i,q in enumerate(mats):
        if (M==i).any(): m.raw(V,F[M==i],q,smooth=False)
    return m.build()
