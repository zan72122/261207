"""看板の文字・花綱・日除け・鎧戸・パンと売り子・灯りの束ね(street 専用)"""
import numpy as np
from core.mb import *
from core import out as O, grammar as G, native as nt, snow as S
PI=np.pi;LQ,LM,LS=O.Out.light_quad,O.Out.light_mesh,O.Out.light_sphere
_a=lambda cx,cy,rx,ry,a0,a1,n=7:[(cx+rx*np.cos(t),cy+ry*np.sin(t)) for t in np.radians(np.linspace(a0,a1,n))]
GL={'A':[[(0,0),(.32,1),(.64,0)],[(.13,.36),(.51,.36)]],'B':[[(0,0),(0,1)],[(0,1)]+_a(.27,.77,.25,.23,90,-90)+[(0,.54)],[(0,.54)]+_a(.29,.27,.29,.27,90,-90)+[(0,0)]],'E':[[(.52,1),(0,1),(0,0),(.52,0)],[(0,.52),(.42,.52)]],'I':[[(0,0),(0,1)]],'K':[[(0,0),(0,1)],[(.56,1),(0,.42)],[(.18,.60),(.58,0)]],
 'L':[[(0,1),(0,0),(.50,0)]],'M':[[(0,0),(0,1),(.36,.30),(.72,1),(.72,0)]],'N':[[(0,0),(0,1),(.60,0),(.60,1)]],'O':[_a(.36,.5,.36,.5,0,360,17)],'P':[[(0,0),(0,1)],[(0,1)]+_a(.28,.74,.27,.26,90,-90)+[(0,.48)]],'R':[[(0,0),(0,1)],[(0,1)]+_a(.28,.74,.27,.26,90,-90)+[(0,.48)],[(.25,.48),(.58,0)]],
 'S':[_a(.28,.75,.26,.25,40,270,8)+_a(.28,.25,.28,.25,90,-140,8)],'T':[[(0,1),(.64,1)],[(.32,1),(.32,0)]],'Y':[[(0,1),(.32,.50),(.64,1)],[(.32,.50),(.32,0)]],'H':[[(0,0),(0,1)],[(.58,0),(.58,1)],[(0,.52),(.58,.52)]]}
def text(m,M,s,h,mat='gold_paint',dep=.022,gap=.24,sw=.15):
    """中央揃えの立体文字。M: 面の中心、-Y が手前"""
    W=[max(x for st in GL[k] for x,_ in st) for k in s];L=(sum(W)+gap*(len(s)-1))*h;x=-L/2
    for k,w in zip(s,W):
        for st in GL[k]:
            for (a,b),(c,d) in zip(st[:-1],st[1:]): p=np.array([x+a*h,(b-.5)*h]);q=np.array([x+c*h,(d-.5)*h]);v=q-p;l=np.linalg.norm(v);m.box((0,0,0),(l+sw*h*.75,dep,sw*h),mat,M=M@trans((p[0]+q[0])/2,-dep/2,(p[1]+q[1])/2)@roty(-np.degrees(np.arctan2(v[1],v[0]))))
        x+=(w+gap)*h
    return L
def garland2(m,a,b,sag=.25,r=.062,dens=520,seed=1,L=None,bulb=.013,spd='tungsten',Lv=110,berry=True,dense=0,ends=(0,0)):
    """密な短い針葉の花綱: 芯は見えない。灯りは小さく、実は疎らに。dense=1m あたり足す葉、ends=すぼめる端(監査5回目 E1-402)"""
    n=22;P=catenary(a,b,sag,n);ln=np.linalg.norm(np.diff(P,axis=0),axis=1).sum();rng=np.random.default_rng(seed);TP=lambda t:np.clip(np.minimum((t if ends[0] else t*0+1)*ln,((1-t) if ends[1] else t*0+1)*ln)/.20,.04,1)**.75   # 自由な端は 20cm かけて枝先の細さへ
    m.tube(P,r*.50*(1+.10*np.sin(np.arange(n)*1.05+seed))*TP(np.linspace(0,1,n)) if dense else r*.62*(1+.16*np.sin(np.arange(n)*2.1+seed)),'street_wreathcore' if dense else 'fir',n=7);k=int(ln*dens);t=rng.random(k);p=np.stack([np.interp(t,np.linspace(0,1,n),P[:,j]) for j in range(3)],-1);ax=nrm(np.asarray(b,float)-np.asarray(a,float));u=nrm(np.cross(ax,[0,0,1.]));w=np.cross(u,ax);th=rng.uniform(0,2*PI,k);o=np.cos(th)[:,None]*u+np.sin(th)[:,None]*w
    d=nrm(o*.62+ax*rng.choice([-1,1],k)[:,None]*.75+rng.normal(0,.16,(k,3)))*(r*rng.uniform(.60,.92,k))[:,None];q=p+o*r*.45;e=nrm(np.cross(d,o))*.0042;r_=None
    if dense:
        g=np.random.default_rng(seed+900);k2=int(ln*dense);t2=np.concatenate([g.random(k2),g.uniform(0,.07,90) if ends[0] else [],1-g.uniform(0,.07,90) if ends[1] else []]);k2=len(t2);p2=np.stack([np.interp(t2,np.linspace(0,1,n),P[:,j]) for j in range(3)],-1);th=g.uniform(0,2*PI,k2);o2=np.cos(th)[:,None]*u+np.sin(th)[:,None]*w;T_=np.concatenate([t,t2]);O_=np.concatenate([o,o2]);P_=np.concatenate([p,p2]);k=len(T_);s_=np.sign(np.concatenate([(d*ax).sum(1),g.choice([-1.,1.],k2)]));s_=np.where((T_*ln<.16)&bool(ends[0]),-1,np.where(((1-T_)*ln<.16)&bool(ends[1]),1,s_))
        h_=TP(T_)[:,None];d=nrm(O_*(.25+.37*h_)+ax*s_[:,None]*.85+g.normal(0,.15,(k,3)))*(r*g.uniform(.62,.98,k))[:,None]*(.62+.38*h_);q=P_+O_*r*.44*h_;e=nrm(np.cross(d,O_))*.0052;r_=np.tile(np.clip(.25*m.rng.random()+.75*g.random(k),0,1),2)
    V=np.stack([q-e,q+e,q+d],1).reshape(-1,3);F=np.arange(3*k).reshape(-1,3);m.raw(V,np.concatenate([F,F[:,[0,2,1]]]),'street_wreath' if dense else 'fir',smooth=False,r=r_)
    if berry:
        for t in np.linspace(.08,.92,max(3,int(ln*3.5))):
            c=np.array([np.interp(t,np.linspace(0,1,n),P[:,j]) for j in range(3)]);[m.sphere(c+u*rng.uniform(-.045,.045)+w*rng.uniform(-.05,.0)+ax*rng.normal(0,.02),.013,'berry',7,5) for _ in range(3)]
    for t in np.linspace(.03,.97,max(3,int(ln*4.5))): c=np.array([np.interp(t,np.linspace(0,1,n),P[:,j]) for j in range(3)]);m.sphere(c+[0,0,r*(.62 if not dense else .56*float(TP(np.array(t))))],(.055,.036,.018) if not dense else (.050,.030,.015),'snow_fine',8,4)
    if L is not None:
        from parts import bulbs
        q=np.linspace(.04,.96,max(4,int(ln*4)));L.append(LM(bulbs(np.stack([np.interp(q,np.linspace(0,1,n),P[:,j]) for j in range(3)],-1)+u*r*.9*np.where(np.arange(len(q))%2,1,-1)[:,None]-[0,0,.012],bulb),spd=spd,L=Lv))
def hook(full,raw,p,ey,drop=.21):
    """花綱を壁へ留める金具(監査7回目 E2-601/E3-601)。花綱の芯から裏の壁まで、斜め下へ花綱に隠して渡す。色は当たった壁と同じ。壁向き ey"""
    p=np.asarray(p,float);o=p-[0,0,drop];T=raw['V'][raw['F']].astype(float);k=(np.abs(T.mean(1)-o)<4).all(1);id_=np.flatnonzero(k);T=T[k];e1=T[:,1]-T[:,0];e2=T[:,2]-T[:,0];h=np.cross(ey,e2);a=(e1*h).sum(1);a=np.where(np.abs(a)<1e-12,1e-12,a);s=o-T[:,0];u=(s*h).sum(1)/a;q=np.cross(s,e1);v=(q@ey)/a;t=(e2*q).sum(1)/a
    ok=(u>=0)&(v>=0)&(u+v<=1)&(t>.045)&(t<.5)
    if not ok.any(): return
    j=np.flatnonzero(ok)[t[ok].argmin()];f=id_[j];full.tube([p,o+np.asarray(ey)*(t[j]+.004)],.0035,raw['mats'][raw['M'][f]],n=5,r=float(raw['R'][f]))
def bow(m,p,s=.10,mat='cloth_red'):
    A=trans(*p)
    for e in(-1,1): m.sphere((e*s*.62,-.02,.01),(s*.62,s*.22,s*.36),mat,12,8,M=A@roty(e*14));m.box((e*s*.30,-.02,-s*1.0),(s*.34,.010,s*1.5),mat,M=A@roty(-e*9))
    m.sphere((0,-.035,0),s*.24,mat,9,6,M=A)
def awn2(c,M,w,mat,seed,snowf,wall=.14,d=.72):
    """縞の日除け。支え棒は壁(+wall 奥)の受け金具まで届く"""
    n=int(w/.22);X=np.linspace(-w/2,w/2,n+1)
    for i in range(n):
        q=mat if i%2 else 'sailcloth';P=[(X[i],-.02,0),(X[i],-d,-.34),(X[i+1],-d,-.34),(X[i+1],-.02,0)];P2=[(X[i],-d,-.34),(X[i],-d,-.49),((X[i]+X[i+1])/2,-d,-.545),(X[i+1],-d,-.49),(X[i+1],-d,-.34)]
        for Q in(P,P2): V=xf(np.array(Q,float),M);c.m.poly(V,q,r=.5);c.m.poly(V[::-1],q,r=.5)
    for s in(-1,1): c.m.cyl(xf(np.array([s*(w/2-.02),wall,-.80]),M),xf(np.array([s*(w/2-.02),-d,-.335]),M),.012,'iron',n=7);c.m.box((s*(w/2-.02),wall-.01,-.80),(.07,.035,.13),'iron',M=M,bevel=.006);c.m.sphere((s*(w/2-.02),-d-.01,-.335),.022,'brass',8,6,M=M)
    c.m.cyl(xf(np.array([-w/2,-d,-.335]),M),xf(np.array([w/2,-d,-.335]),M),.011,'iron',n=6);snowf(c.m,M@trans(0,0,.012),w,d,seed)
def shutters2(m,M,w,h,sw,mat,rng):
    """羽根板の鎧戸を左右一対。壁から3cm離し、蝶番と止め金を付ける"""
    t=.055
    for sx in(-1,1):
        A=M@trans(sx*(w/2+t*1.6+.012),-.045,0)@rotz(-sx*rng.uniform(5,13))@trans(sx*sw/2,-.012,0);H=h+t
        for e in(-1,1): m.box((e*(sw/2-.035),0,0),(.07,.042,H),mat,M=A,bevel=.004)
        for z in(-H/2+.045,0,H/2-.045): m.box((0,0,z),(sw-.13,.040,.085),mat,M=A)
        for k in(0,1):
            z0,z1=((-H/2+.09,-.045),(.045,H/2-.09))[k];pt=.040 if LOD>.5 else .085;n=max(3,int((z1-z0)/pt))
            for i in range(n): m.box((0,.002,0),(sw-.135,.007,pt*1.16),mat,M=A@trans(0,0,z0+(z1-z0)*(i+.5)/n)@rotx(-32),skip='-x+x')
        for z in(-H*.36,H*.36): m.box((-sx*(sw/2-.05),-.026,z),(.14,.010,.028),'iron',M=A)
def bracket2(m,M,emblem,L,old):
    """吊り看板。本・杯は絵柄を彫った板、ほかは従来の輪"""
    old(m,M,emblem if emblem not in('book','cup') else '',L);B=M@trans(0,-L+.28,-.42);g='gold_paint'   # 絵柄は板の面(±.020)へ付ける(監査6回目)
    for e in(-1,1):
        C=B@rotz(90*e)@trans(0,-.0215,0)
        if emblem=='book':
            for s in(-1,1): m.poly(xf(np.array([(0,0,-.13),(s*.185,-.0,-.165),(s*.185,0,.115),(0,0,.15)][::s]),C),'door_red');V=xf(np.array([(0,-.008,-.10),(s*.165,-.004,-.135),(s*.165,-.004,.105),(0,-.008,.14)][::s]),C);m.poly(V,'cloth_cream');[m.box((s*.085,-.013,.085-.040*i-s*0),(.115,.005,.012),'trim_dark',M=C@roty(s*9)) for i in range(5)]
            m.box((0,-.012,.01),(.012,.012,.27),g,M=C);m.box((.03,-.016,-.16),(.022,.006,.10),'cloth_red',M=C)
        elif emblem=='cup':
            m.poly(xf(np.array([(-.13,-.004,.06),(-.085,-.004,-.13),(.085,-.004,-.13),(.13,-.004,.06)]),C),g);m.tube(xf(np.array([(.115+.055*np.cos(t),-.006,-.02+.055*np.sin(t)) for t in np.linspace(-1.9,1.7,9)]),C),.011,g,n=6);m.box((0,-.006,-.155),(.24,.010,.022),g,M=C)
            for x in(-.05,.0,.05): m.tube(xf(np.array([(x+.012*np.sin(t*4),-.006,.09+.11*t) for t in np.linspace(0,1,7)]),C),.006,'cloth_cream',n=5)
def wreath2(m,A,R=.17,n=640,seed=1,k=1.,twigs=0,dark=0,soft=0,ribbon=0):
    """密な針葉の輪飾り(手前左の街灯と同じ作り)。A の原点が輪の中心、-Y が表。赤い実・蝶結び・上の雪つき"""
    rng=np.random.default_rng(seed);F0=lambda q:xf(np.asarray(q,float).reshape(-1,3),A).reshape(np.shape(q));t=np.linspace(0,2*PI,37 if dark else 25)[:-1];fm='street_wreath' if dark else 'fir'   # dark=足す葉の本数。0 なら従来の作り(監査5回目 E1-401)
    m.tube(F0(np.stack([R*np.cos(t),0*t,R*np.sin(t)],-1)),.031*k*(1+.07*np.sin(t*5+seed)+.05*np.sin(t*11)) if dark else .021*k,'street_wreathcore' if dark else 'fir',n=9 if dark else 7,closed=True);n=int(n*1.25)
    a=rng.uniform(0,2*PI,n);b=rng.uniform(0,2*PI,n);c0=np.stack([R*np.cos(a),0*a,R*np.sin(a)],-1);nn=np.stack([np.cos(b)*np.cos(a),np.sin(b),np.cos(b)*np.sin(a)],-1);tg=np.stack([-np.sin(a),0*a,np.cos(a)],-1);tg=tg*rng.choice([-1,1],(n,1),p=[.35,.65]);d=nrm(nn*1.05+tg*.75+rng.normal(0,.22,(n,3)))*rng.uniform(.040,.062,(n,1))*k;q=c0+nn*.022*k;e=nrm(np.cross(d,nn+rng.normal(0,.3,(n,3))))*.0030*k;r_=None
    if dark:   # 乱数 rng の並びは変えず、足す葉は別の乱数で。穴の側(cos b<0)の葉は短くして丸い穴を空ける
        g=np.random.default_rng(seed+900);a2=g.uniform(0,2*PI,dark);b2=g.uniform(0,2*PI,dark);rd2=np.stack([np.cos(a2),0*a2,np.sin(a2)],-1);nn2=np.cos(b2)[:,None]*rd2+np.sin(b2)[:,None]*np.array([0,1.,0]);tg2=np.stack([-np.sin(a2),0*a2,np.cos(a2)],-1)*g.choice([-1,1],(dark,1));d2=nrm(nn2*.80+tg2*1.0+g.normal(0,.20,(dark,3)))*g.uniform(.034,.052,(dark,1))*k;e2=nrm(np.cross(d2,nn2))*.0030*k
        n0=n;n=n+dark;b=np.concatenate([b,b2]);d=np.concatenate([d,d2])*(1-.58*np.clip(-np.cos(b),0,1)**.7)[:,None];e=np.concatenate([e,e2])*1.45;q=np.concatenate([q+nn*.004*k,R*rd2+nn2*.027*k]);r_=np.tile(np.clip(.25*m.rng.random()+.75*g.random(n),0,1),2)
    m.raw(F0(np.stack([q-e,q+e,q+d],1).reshape(-1,3)),np.concatenate([np.arange(3*n).reshape(-1,3),np.arange(3*n).reshape(-1,3)[:,[0,2,1]]]),fm,smooth=False,r=r_)
    for j in range(twigs):   # 小枝の束: 輪から斜めに出る短い枝に、葉を両側へ付ける
        a=2*PI*(j+rng.uniform(-.3,.3))/twigs;rd=np.array([np.cos(a),0,np.sin(a)]);tg=np.array([-np.sin(a),0,np.cos(a)]);b=rng.uniform(0,2*PI);cb=np.cos(b)*(.25 if dark and np.cos(b)<0 else 1);o=nrm(cb*rd+np.sin(b)*np.array([0,1.,0]));d=nrm(tg*1.0+o*rng.uniform(.35,.75));p=R*rd+o*.012*k-tg*.02*k;L_=rng.uniform(.060,.090)*k;m.cyl(F0(p[None])[0],F0((p+d*L_)[None])[0],.0030*k,'street_wreathcore' if dark else 'bark',r1=.0016*k,n=4);u=nrm(np.cross(d,o));nd=20;tt=np.linspace(.15,1.,nd);sg=np.where(np.arange(nd)%2,1.,-1.);dd=nrm(d*.85+(u*sg[:,None])*.75+o*rng.normal(.1,.3,(nd,1)))*(.034*k*(1.15-.5*tt))[:,None];q=p+d*(tt*L_)[:,None];e=nrm(np.cross(dd,o))*(.0038 if dark else .0028)*k;m.raw(F0(np.stack([q-e,q+e,q+dd],1).reshape(-1,3)),np.concatenate([np.arange(3*nd).reshape(-1,3),np.arange(3*nd).reshape(-1,3)[:,[0,2,1]]]),fm,smooth=False)
    for a in np.linspace(.2,6.48,9)[:-1]: [m.sphere((R*np.cos(a)+dx,-(.052 if dark else .042)*k,R*np.sin(a)+dz),(.0140 if dark else .0125)*k,'berry',8,6,M=A) for dx,dz in((0,0),(.022,.010),(.004,.024))]
    if ribbon: bow3(m,A@trans(0,-.052*k,-R+.004),k)
    for s in(-1,1) if not ribbon else (): m.sphere((s*.050*k,-.048*k,-R+.004),(.046*k,.017*k,.028*k),'cloth_red',10,6,M=A);m.box((0,0,-.080*k),(.030*k,.006,.16*k),'cloth_red',M=A@trans(s*.025*k,-.046*k,-R)@roty(-s*12))
    if not ribbon: m.sphere((0,-.054*k,-R+.003),.019*k,'cloth_red',9,6,M=A)
    for a0,a1,w_,h_,sg in((.09,.91,.033,.020,1),(1.07,1.30,.018,.008,-1),(1.70,1.93,.018,.008,-1)): ringsnow(m,A,R,k,a0*PI,a1*PI,w_*(.88 if dark else 1),h_*(.55 if dark else 1),sg,seed,n>300,.024 if dark else .016,soft)
def bow3(m,A,k=1.):
    """布の蝶結び(赤い扉でも読めるよう、生成りの布に赤い縁): 幅のあるリボンの輪2つ・結び目・先を斜めに切った垂れ2本。厚みと縁つき(監査6回目 E1-601/E2-502)"""
    def strip(P,w,edge=True,cut=0.):   # P: 中心線 (n,3)。幅は手前向き(-Y)と垂直の面内
        n=len(P);T=nrm(np.gradient(P,axis=0));W=nrm(np.cross(T,np.array([0,1.,0])))*w[:,None]/2;s=np.array([-1.,-.5,0,.5,1.]);V=P[:,None]+W[:,None]*s[None,:,None]+np.array([0,-.004*k,0])*(1-s**2)[None,:,None];V[-1]+=T[-1]*(cut*np.abs(s))[:,None];U=V+np.array([0,.0035*k,0])
        m.grid(xf(V.reshape(-1,3),A).reshape(V.shape),'cloth_cream',r=.55);m.grid(xf(U[::-1].reshape(-1,3),A).reshape(V.shape),'cloth_cream',r=.35)
        if edge: [m.tube(xf(V[:,j]+[0,.0015*k,0],A),.0028*k,'cloth_red',n=5,r=.6) for j in(0,4)]
    t=np.linspace(0,1,15)
    for e in(-1,1):
        q=np.pi*2*t;L=np.stack([e*(.052*(1-np.cos(q))+.004),-.012*np.sin(q)-.006-.010*np.sin(np.pi*t),.026*np.sin(np.pi*t)*np.sin(q*1.)*1.0+.012*np.sin(np.pi*t)],-1)*k;strip(L,(.020+.022*np.sin(np.pi*t)**.7)*k)
        P=np.stack([e*(.010+.050*t+.012*np.sin(t*5)),-.004-.006*np.sin(t*4.2),-.010-.150*t],-1)*k;strip(P,(.030+.018*t)*k,cut=.014*k)
    m.sphere((0,-.014*k,.004*k),(.016*k,.012*k,.019*k),'cloth_red',10,7,M=A,rr=.5)
def ringsnow(m,A,R,k,a0,a1,w,h,sg,seed,fine=True,lift=.016,soft=0):
    """輪の上側に続けて載る薄い雪: 幅も厚みも不ぞろいで、葉の間へ落ちて途切れる所がある"""
    n=int(6+(44 if fine else 14)*(a1-a0)/2.6);t=np.linspace(0,1,n);a=a0+(a1-a0)*t;nf=8 if fine else 5;f=np.linspace(-1,1,nf);c=np.stack([R*np.cos(a),0*a,R*np.sin(a)],-1);rd=np.stack([np.cos(a),0*a,np.sin(a)],-1);up=nrm(rd*(.55*sg)+np.array([0,0,1.]));en=np.clip(np.minimum(t,1-t)*7,0,1)**.5
    q=np.stack([a*R*1.0,0*a+seed*1.7],-1);n1=nt.fbm(q,1/.055,3,seed=seed+4);n2=nt.fbm(q,1/.020,2,seed=seed+5);W=k*w*(1+.75*n1)*(.35+.65*en);G=np.clip((n1*.8+n2*.5+.42)/.30,0,1)*en;T=np.clip(k*h*(1+.8*n2+.4*n1),.003*k,None)*G
    if soft: en=np.clip(1-(2*t-1)**4,0,1)**.5;n1=nt.fbm(q,1/.095,2,seed=seed+4)*.55;n2=n1*0;G=en;W=k*w*(1.02+.45*n1)*(.25+.75*en);T=np.clip(k*h*(1.15+.9*n1),.004*k,None)*en   # とがりと紙切れを無くし、なだらかに載せる(監査6回目 E1-602)
    pr=np.sqrt(np.clip(1-f**2,0,1));nn=(.25 if soft else 1.)*nt.fbm(np.stack([np.repeat(q[:,0],nf),np.tile(f,n)*w],-1),1/.018,2,seed=seed+6).reshape(n,nf);top=c[:,None]+up[:,None]*(((lift*k*(en**1.5 if soft else 0*en+1))[:,None]*pr[None]+(T[:,None]*pr[None]*(1+.55*nn)))-.004*k+.012*k*G[:,None])[...,None];top=top+np.array([0,1.,0])*(W[:,None]*f[None])[...,None]
    bot=np.concatenate([top[:,-1:],top[:,:1]],1)-np.array([0,0,.001*k])
    for V in(top,bot): V=V[::-1] if sg>0 else V;m.grid(xf(V.reshape(-1,3),A).reshape(V.shape),'snow_fine')   # 上と底を別の面にして法線を混ぜない
def flame(B,L,s=1.,spd='gas',g=0):
    """灯りの芯: 縦長の炎。中ほどだけ明るく、根元と先は暗い暖色"""
    f=lambda q,P:q.lathe([(r*s,z*s) for r,z in P],12,'x',M=B,caps=False);a,b=MB(1),MB(1);f(a,[(.004,-.075),(.022,-.062),(.033,-.038),(.036,-.026)]);f(a,[(.031,.022),(.026,.036),(.014,.066),(.003,.100)]);f(b,[(.036,-.026),(.038,-.012),(.034,.012),(.031,.022)]);return [LM(a,spd='oil',L=L*.09,group=g),LM(b,spd=spd,L=L*1.45,group=g)]
def halo(B,z,r0,r1,L,spd='gas',g=0):
    """傘の裏の反射板が下へ返す光(下向きの輪。目の高さの画角からは直接見えない)"""
    a=np.linspace(0,2*PI,13);q=MB(1);V=np.stack([np.stack([r*np.cos(a),r*np.sin(a),0*a+z],-1) for r in(r0,r1)],1);q.grid(V,'x',M=B);b=q.build();n=np.cross(b['V'][b['F'][0,1]]-b['V'][b['F'][0,0]],b['V'][b['F'][0,2]]-b['V'][b['F'][0,0]])
    if n[2]>0: b['F']=b['F'][:,::-1].copy();b['N']=-b['N']
    return LM(b,spd=spd,L=L,group=g)
def walllamp(c,M,L=300.,arm=.32):
    """壁付け灯。硝子板を光らせず、籠の中の炎と傘裏の反射板で照らす"""
    m=c.m;m.tube(xf(np.array([(0,.01,-.02),(0,-.045,.10),(0,-.07,.22),(0,-arm*.55,.325),(0,-arm*.88,.315),(0,-arm,.232)]),M),.012,'iron',n=6);m.box((0,-.005,.02),(.07,.03,.20),'iron',M=M);b=M@trans(0,-arm,-.14);m.lathe([(0,-.055),(.010,-.045),(.012,-.03),(.035,0),(.05,.02),(.05,.04),(.0,.04)],6,'iron',M=b);m.lathe([(.112,.245),(.112,.258),(.05,.31),(.030,.325),(.030,.345),(.010,.36),(0,.385)],6,'iron',M=b);m.lathe([(0,.290),(.045,.285),(.100,.252)],6,'cloth_cream',M=b,caps=False)
    for k in range(6): a=k*PI/3;b2=a+PI/3;m.cyl(xf(np.array([.05*np.cos(a),.05*np.sin(a),.03]),b),xf(np.array([.090*np.cos(a),.090*np.sin(a),.25]),b),.0055,'iron',n=5);m.cyl(xf(np.array([.068*np.cos(a),.068*np.sin(a),.13]),b),xf(np.array([.068*np.cos(b2),.068*np.sin(b2),.13]),b),.0035,'iron',n=4)
    m.lathe([(.020,.04),(.022,.055),(.010,.065),(.010,.085)],10,'brass',M=b,caps=False);c.g+=1;c.L+=flame(b@trans(0,0,.140),L*3.0,.78,g=c.g)+[halo(b,.249,.030,.085,L*1.35,g=c.g)]
def star3(B,q0,q1,th,L,LMg=0):
    """面に折れのある立体の星: 稜線の片側ずつ明るさを変え、縁に金の枠"""
    A_=np.linspace(0,2*PI,11)[:-1]+PI/2;q=np.where(np.arange(10)%2==0,q0,q1);R_=np.stack([q*np.cos(A_),0*q,q*np.sin(A_)],-1);out=[];ms=[MB(1),MB(1)]
    for i in range(10): ms[i%2].raw(xf(np.array([[0,-th,0],R_[i],R_[(i+1)%10]]),B),[[0,1,2]],'x',smooth=False)
    for k,mm in enumerate(ms): b=mm.build();out.append(LM(b,spd='gas',L=L*(1.,.78)[k],group=LMg))
    return out,R_
# ------------------------------------------------ パンと売り子
LOD=1.
class _Q:
    def __init__(s,m): s.m=m;s.box=m.box;s.tube=m.tube;s.sweep=m.sweep
    def sphere(s,c,r,mat,nu,nv,M=None): s.m.sphere(c,r,mat,max(6,int(nu*LOD+.5)),max(4,int(nv*LOD+.5)),M=M)
    def lathe(s,p,n,mat,M=None,**k): s.m.lathe(p,max(8,int(n*LOD+.5)),mat,M=M,**k)
def bread(m,A,k,s,rng):
    """k: 0 山形食パン 1 切れ目の丸パン 2 バゲット 3 三日月 4 小丸の山 5 編みパン 6 タルト 7 苺の菓子。s=半幅"""
    b,cr,fl='street_bread','street_crumb','street_flour';m=_Q(m)
    if k==0:
        m.box((0,0,s*.52),(s*2.,s*1.1,s*1.0),b,M=A,bevel=s*.16);[m.sphere((dx*s,0,s*1.05),(s*.40,s*.56,s*.42),'street_crust',12,8,M=A) for dx in(-.62,0,.62)]
    elif k==1:
        m.sphere((0,0,s*.52),(s,s*.96,s*.62),b,18,11,M=A);m.sphere((0,0,s*.60),(s*.80,s*.78,s*.60),'street_crust',16,9,M=A)
        for a in(35,125): m.sphere((0,0,s*.62),(s*.70,s*.085,s*.62),cr,12,8,M=A@rotz(a))
        m.sphere((s*.1,s*.05,s*.66),(s*.42,s*.4,s*.57),fl,12,7,M=A)
    elif k==2:
        t=np.linspace(-1,1,15);m.tube(xf(np.stack([t*s*2.35,0*t,s*.34-s*.10*t*t],-1),A),s*.42*(1-.93*np.abs(t)**3.2)**.75+.001,'street_crust',n=9);[m.sphere((0,0,0),(s*.36,s*.085,s*.07),cr,8,5,M=A@trans(dx*s,0,s*.70)@rotz(38)) for dx in(-1.25,-.62,0,.62,1.25)]   # 両端の細い棒パンに斜めの切れ目
    elif k==3:
        t=np.linspace(-1.25,1.25,15);P=np.stack([s*.95*np.sin(t),s*.75*(1-np.cos(t)),0*t+s*.36],-1);m.sweep(xf(P,A),circ_(10),'street_crust',scl=s*.40*np.cos(t*.98)**.8*(1+.16*np.abs(np.sin(t*5.2)))+.002)
    elif k==4: [(m.sphere((dx*s,dy*s,s*.32+dz*s),(s*.40,s*.38,s*.31),b if j%3 else 'street_crust',10,6,M=A),[m.box((0,0,0),(s*.44,s*.05,s*.03),cr,M=A@trans(dx*s,dy*s-s*.10,s*.60+dz*s)@rotx(20)@rotz(q)) for q in(40+j*13,130+j*13)]) for j,(dx,dy,dz) in enumerate(((-.62,-.4,0),(0,-.45,0),(.62,-.4,0),(-.35,.25,0),(.35,.25,0),(-.3,-.15,.5),(.3,-.18,.5),(0,.05,.92)))]
    elif k==5:
        t=np.linspace(0,1,26)
        for ph in(0,2.09,4.19): m.tube(xf(np.stack([(t-.5)*s*3.4,s*.30*np.sin(t*15+ph),s*.34+s*.17*np.cos(t*15+ph)],-1),A),s*.27*np.sin(PI*np.clip(t,.06,.94))**.5,'street_crust' if ph else b,n=8)
    elif k==6: m.lathe([(s*.82,0),(s*1.02,s*.38),(s*.94,s*.40),(s*.90,s*.28),(0,s*.30)],18,'street_crust',M=A);[m.sphere((s*q*np.cos(a),s*q*np.sin(a),s*.36),s*.15,'berry',8,5,M=A) for q,nn in((.70,9),(.36,5),(0,1)) for a in np.linspace(0,2*PI,nn+1)[:-1]]
    else: m.lathe([(s*.9,0),(s*.92,s*1.0),(s*.85,s*1.08),(0,s*1.10)],18,'street_icing',M=A);m.lathe([(s*.93,s*.34),(s*.935,s*.52),(s*.93,s*.54)],18,'berry',M=A,caps=False);[m.sphere((s*.62*np.cos(a),s*.62*np.sin(a),s*1.16),s*.13,'berry',8,5,M=A) for a in np.linspace(0,2*PI,8)[:-1]]
circ_=lambda n:np.stack([np.cos(np.linspace(0,2*PI,n,endpoint=False)),np.sin(np.linspace(0,2*PI,n,endpoint=False))],-1)
def basket(m,A,r,h,rng,kind=None):
    """編み籠にパンの山"""
    n=20;z=np.linspace(0,h,6);a=np.linspace(0,2*PI,n+1);R=r*(.78+.24*z/h);V=np.stack([np.stack([R*(1+.035*np.where((np.arange(n+1)[i]+np.arange(6))%2,1,-1))*np.cos(a[i]),R*(1+.035*np.where((i+np.arange(6))%2,1,-1))*np.sin(a[i]),z],-1) for i in range(n+1)]);V[-1]=V[0];m.grid(V,'hay',M=A,smooth=False);m.tube(xf(np.stack([r*1.03*np.cos(a[:-1]),r*1.03*np.sin(a[:-1]),0*a[:-1]+h],-1),A),.012,'rope',n=6,closed=True);m.lathe([(0,h*.72),(r*.98,h*.70)],14,'cloth_cream',M=A,caps=False);m.lathe([(r*.98,h*.70),(0,h*.72)],14,'cloth_cream',M=A,caps=False)
    k=int(rng.integers(3)) if kind is None else kind
    if k==0:
        for i in range(7): b=rng.uniform(0,2*PI);B=A@trans(r*.35*np.cos(b),r*.35*np.sin(b),h*.45)@rotz(rng.uniform(0,360))@roty(-rng.uniform(58,80));u_=np.linspace(0,5,11);m.tube(xf(np.stack([r*(-.2+.56*u_),0*u_,r*.05*np.sin(u_)],-1),B),r*(.205*(1-.94*np.abs(u_/2.5-1)**3.4)**.8+.002),'street_bread' if i%2 else 'street_crust',n=8);[m.sphere((r*(.75+.42*u),-r*.02,r*.150),(r*.15,r*.045,r*.060),'street_crumb',7,4,M=B@rotx(20)@rotz(24)) for u in range(4)]
    else:
        for i in range(12): b=i*2.4;q=r*.68*np.sqrt((i%7)/7);m.sphere((q*np.cos(b),q*np.sin(b),h*.86+(.0 if i<7 else r*.42)),(r*.33,r*.31,r*.25),'street_bread' if i%3 else 'street_crust',11,7,M=A)
def seller(m,A,h=1.62):
    """売り子: 胴・肩・袖を1枚の滑らかな形で作り、籠を両腕で抱える。-Y を向く。腰から下は帳場に隠れる"""
    from core import sdf as Q
    B=A@scale(h/1.62);X=lambda P:np.stack([np.abs(P[...,0]),P[...,1],P[...,2]],-1)
    def body(P):
        q=X(P);f=Q.ellipsoid(P,(0,.005,1.17),(.142,.098,.175));f=Q.smin(f,Q.ellipsoid(P,(0,-.030,1.215),(.118,.082,.075)),.05);f=Q.smin(f,Q.capsule(P,(0,.005,1.03),(0,.02,.84),.112,.185),.07);f=Q.smin(f,Q.capsule(q,(0,.008,1.362),(.096,.008,1.322),.046,.050),.05)   # なで肩
        f=Q.smin(f,Q.capsule(q,(.108,.005,1.308),(.170,-.030,1.105),.050,.043),.045);f=Q.smin(f,Q.capsule(q,(.170,-.030,1.105),(.118,-.235,1.050),.043,.034),.028);return Q.smax(f,-(P[...,2]-.80),.01)-.003*np.sin(P[...,2]*38+q[...,0]*22)*np.clip(q[...,0]/.12-.6,0,1)
    V,F,N=Q.mesh(body,(-.27,-.33,.78),(.27,.24,1.46),.020);m.raw(xf(V,B),F,'cloth_blue',N=N@B[:3,:3].T/(h/1.62))
    apr=lambda P:Q.smax(body(P)-.010,Q.box(P,(0,-.16,1.02),(.102,.17,.235),.02),.012);V,F,N=Q.mesh(apr,(-.15,-.30,.78),(.15,.02,1.27),.020);k=V[F].mean(1);F=F[(k[:,1]<-.02)];m.raw(xf(V,B),F,'cloth_cream',N=N@B[:3,:3].T/(h/1.62))
    for s in(-1,1): m.tube(xf(spline(np.array([(s*.088,-.108,1.235),(s*.084,-.102,1.285),(s*.076,-.078,1.330),(s*.068,-.030,1.368),(s*.062,.02,1.372)]),9),B),.0115,'cloth_cream',n=6)   # 前掛けの肩ひも
    for s in(-1,1): m.lathe([(.040,-.012),(.043,0),(.040,.014)],12,'cloth_cream',M=B@trans(s*.122,-.224,1.052)@rot(nrm(np.array([-s*.30,-.95,-.25])),0)@rotz(s*17)@rotx(82),caps=False);m.tube(xf(spline(np.array([(s*.112,-.255,1.045),(s*.085,-.300,1.030),(s*.052,-.335,1.020)]),7),B),np.array([.024,.026,.027,.026,.023,.019,.013]),'street_skin',n=9)   # 袖口と、籠の下へ添えた手
    B0=B;B=B@trans(0,0,-.058)@trans(0,0,1.40)@scale(1.07)@trans(0,0,-1.40);h=h*1.07
    head=lambda P:Q.smin(Q.smin(Q.smin(Q.ellipsoid(P,(0,.005,1.592),(.076,.088,.092)),Q.ellipsoid(P,(0,-.024,1.540),(.056,.062,.054)),.035),Q.smin(Q.ellipsoid(P,(0,-.094,1.562),(.0095,.016,.012)),Q.capsule(P,(0,-.078,1.592),(0,-.092,1.566),.007,.008),.01),.012),Q.smin(Q.capsule(P,(0,.016,1.42),(0,.014,1.52),.043,.034),Q.capsule(X(P),(.024,-.074,1.552),(.034,-.066,1.550),.016,.014),.02),.013)+Q.bump(X(P),(.030,-.088,1.590),(.018,.02,.012),.006)+Q.bump(P,(0,-.088,1.5335),(.020,.02,.0045),.0035)
    V,F,N=Q.mesh(head,(-.095,-.125,1.40),(.095,.11,1.70),.0085);m.raw(xf(V,B),F,'street_skin',N=N@B[:3,:3].T/(h/1.62))
    yf=lambda x,z:np.array([(lambda y:y[np.flatnonzero(head(np.stack([y*0+a_,y,y*0+b_],-1))<0)[0]])(np.linspace(-.13,-.03,2001)) for a_,b_ in zip(x,z)])   # 顔の面の y
    for s in(-1,1): m.sphere((s*.030,-.0755,1.5885),(.0120,.0075,.0068),'cloth_cream',10,7,M=B);m.sphere((s*.0295,-.0815,1.5880),(.0058,.0030,.0062),'wood_dark',9,6,M=B);m.tube(xf(np.array([(s*.0175,-.0815,1.5925),(s*.030,-.0850,1.5965),(s*.0425,-.0770,1.5915)]),B),[.0012,.0022,.0012],'wood_dark',n=5);x_=np.linspace(.0170,.0450,7);z_=np.interp(x_,[.0170,.0240,.0320,.0390,.0450],[1.6158,1.6172,1.6165,1.6138,1.6100]);m.tube(xf(np.stack([s*x_,yf(x_,z_)-.0003,z_],-1),B),np.array([.0007,.0011,.0013,.0013,.0012,.0009,.0005]),'wood_light',n=5)   # 眉: 顔の面に沿わせ、鼻側を上げて細く淡く(監査7回目 E1-701)
    x_=np.linspace(-.0185,.0185,9);z_=1.5318+.0072*(np.abs(x_)/.0185)**1.8;m.tube(xf(np.stack([x_,yf(x_,z_)-.0006,z_],-1),B),np.interp(np.abs(x_),[0,.010,.0185],[.0026,.0022,.0009]),'rooftile',n=6)   # 口: 端まで顔の面に出し、口角を上げる
    hair=lambda P:Q.smax(Q.smin(Q.ellipsoid(P,(0,.022,1.606),(.090,.094,.096)),Q.ellipsoid(P,(0,.105,1.575),(.042,.036,.044)),.02),-Q.ellipsoid(P,(0,-.105,1.565),(.070,.088,.070)),.012)+.0022*np.sin(P[...,0]*150+P[...,2]*40);V,F,N=Q.mesh(hair,(-.11,-.09,1.49),(.11,.155,1.72),.013);m.raw(xf(V,B),F,'wood_mid',N=N@B[:3,:3].T/(h/1.62))
    cap_=lambda P:Q.smax(Q.ellipsoid(P,(0,.026,1.640),(.100,.103,.078)),-(P[...,2]-1.632+.10*(P[...,1]-.03)),.008)+.0025*np.sin(np.arctan2(P[...,1]-.026,P[...,0])*14);V,F,N=Q.mesh(cap_,(-.12,-.10,1.60),(.12,.15,1.74),.013);m.raw(xf(V,B),F,'cloth_cream',N=N@B[:3,:3].T/(h/1.62));a=np.linspace(0,2*PI,25)[:-1];m.tube(xf(np.stack([.099*np.cos(a),.026+.102*np.sin(a),1.634-.10*(.102*np.sin(a)-.004)],-1),B),.0075,'cloth_cream',n=6,closed=True)
    B=B0
    basket(m,B@trans(0,-.345,1.022),.150,.10,np.random.default_rng(3),1)
# ------------------------------------------------ 窓明かりの束ね
def bake(L,rng,split=True,off=.30,scale_=1.):
    """窓明かり(L<40)を家ごとに焼き込む: 窓ごとに消灯か点灯を決め、上は明るく下は暗い2段に割り、正面/それ以外×3段の輝度の網目へ束ねる。値は中央値4前後"""
    out=[];B={};st={}
    for l in L:
        if l['kind']!='mesh' or l['L']>=40 or l['spd']=='gas': out.append(l);continue
        g=l['group'] or id(l);V=np.asarray(l['V'],float);F=np.asarray(l['F'])
        if g not in st: u=rng.random();st[g]=0 if u<off else 1 if u<off+.22 else 2 if u<off+.50 else 3
        k=st[g]
        if k==0 and not l.get('sky'): continue
        n=np.cross(V[F[0,1]]-V[F[0,0]],V[F[0,2]]-V[F[0,0]]);fr=n[1]<-.6*np.linalg.norm(n) if split else True;pane=len(V)==4 and len(F)==2
        def put(tag,V,F): b=B.setdefault((bool(fr),tag),[[],[],0]);b[0].append(V);b[1].append(np.asarray(F)+b[2]);b[2]+=len(V)
        if l.get('sky'): put('d',V,F);continue   # 天窓は消さず明るい段に(灯りが枠の奥へ入って俯瞰で半分隠れる分。監査4回目 E3-08)
        if not pane: put('c',V,F);continue
        hi,lo=(('c','c'),('b','a'),('d','b'))[k-1] if fr else (('a','a'),('b','b'),('d','b'))[k-1];t=rng.uniform(.38,.55);q0=V[0]+(V[3]-V[0])*t;q1=V[1]+(V[2]-V[1])*t
        if hi==lo: put(hi,V,F)
        else: put(lo,np.array([V[0],V[1],q1,q0]),F);put(hi,np.array([q0,q1,V[2],V[3]]),F)
    lv=dict(a=(2.2,'window_dim'),b=(4.3,'window'),c=(1.25,'window_dim'),d=(7.2,'window'))
    for (fr,t),(V,F,_) in B.items(): out.append(dict(kind='mesh',V=np.concatenate(V).astype(np.float32),F=np.concatenate(F).astype(np.uint32),spd=lv[t][1],L=lv[t][0]*scale_,p=1.,group=0))
    return out
