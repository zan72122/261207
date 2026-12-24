"""帆船の生成規則: 船体→甲板構造→マスト(下/中/上)→帆桁×段→畳帆→静索(シュラウド+ラットライン,ステイ,バックステイ)→動索(リフト,ブレース,足場綱,シート,ハリヤード)→電飾→積雪"""
import numpy as np
from core.mb import *
from core import out as O, snow as S, grammar as G, native as nt
from hull import *
def line(c,a,b,r=.02,sag=None,mat='harbor_rig',n=None,sides=3):
    a=np.asarray(a,float);b=np.asarray(b,float);d=np.linalg.norm(b-a);sag=d*.008 if sag is None else sag;n=n or (2 if sag<=0 else max(4,int(d/3)));c.m.tube(catenary(a,b,sag,n),r,mat,n=sides,caps=False);c.nl=getattr(c,'nl',0)+1
def coil(m,p,R=.22,r=.028,k=3,mat='harbor_line'):
    t=np.linspace(0,2*np.pi*k,12*k);m.tube(np.stack([p[0]+R*np.cos(t)*(1-.03*np.sin(t*.7)),p[1]+R*np.sin(t),p[2]+r+t/(2*np.pi)*r*1.8],-1),r,mat,n=4)
def barrel(m,p,r=.30,h=.85,mat='wood_mid',M=None):
    M=trans(*p) if M is None else M;z=np.linspace(0,1,7);m.lathe(np.stack([r*(.84+.16*np.sin(z*np.pi)),z*h],-1),12,mat,M=M)
    for q in(.10,.30,.70,.90): rr=r*(.84+.16*np.sin(q*np.pi));m.lathe([(rr+.004,q*h-.03),(rr+.014,q*h-.025),(rr+.014,q*h+.025),(rr+.004,q*h+.03)],12,'iron',M=M,caps=False)
def crate(m,p,s,yaw=0.,mat='wood_light'):
    s=np.broadcast_to(np.asarray(s,float),(3,));M=trans(*p)@rotz(yaw);m.box((0,0,s[2]/2),s*.96,mat,M=M)
    for sx in(-1,1):
        for sy in(-1,1): m.box((sx*s[0]*.46,sy*s[1]*.46,s[2]/2),(s[0]*.11,s[1]*.11,s[2]),mat,M=M)
        m.box((sx*s[0]*.0,sx*s[1]*.485,s[2]*.5),(s[0]*.95,.03,s[2]*.13),mat,M=M@trans(0,0,0));m.box((sx*s[0]*.485,0,s[2]*.5),(.03,s[1]*.95,s[2]*.13),mat,M=M)
def cloth(c,Q,bd,belly,roach=0.,mat='harbor_sail',seed=1,nu=28,nv=18,reef=0):
    """張った帆布。Q: (下A,下B,上B,上A) の四隅(三角帆は上A=上B)。bd: 膨らむ向き、roach: 下縁の弧の高さ。表裏2枚と縁綱・縮帆紐"""
    Q=np.asarray(Q,float);bd=nrm(np.asarray(bd,float));U,V=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1),indexing='ij');P=((1-U)*(1-V))[...,None]*Q[0]+(U*(1-V))[...,None]*Q[1]+(U*V)[...,None]*Q[2]+((1-U)*V)[...,None]*Q[3];up=nrm((Q[2]+Q[3]-Q[0]-Q[1]))
    n=nt.fbm(np.stack([U*4+seed,V*3],-1),1.,3,seed=seed);b=belly*(np.sin(np.pi*np.clip(U,0,1))**.8*np.sin(np.pi*(.10+.82*V))**.9)+.09*n*np.sin(np.pi*U)+.045*np.sin(np.pi*U)**.5*(1-V)**1.5*np.sin(U*34+3*n+seed)+.05*np.exp(-((U-.06)/.10)**2)*np.sin(V*26+seed)+.05*np.exp(-((U-.94)/.10)**2)*np.sin(V*24+seed*2);P=P+bd*b[...,None]+up*(roach*np.sin(np.pi*U)*(1-V)**2.2)[...,None]
    r_=np.random.default_rng(int(seed*7)+3)
    for k in range(0,nu,4):   # 縦に継いだ帆布: 一枚ごとに濃さが少し違い、継ぎ目に畝が立つ
        for s in(-1,1): emit(c.m,(P+bd*s*.012)[k:k+5],mat,out=P.mean((0,1))-bd*s*60,r=float(r_.random()))
        if k: [c.m.tube(P[k]+bd*s*.016,.020,'harbor_line',n=3,caps=False) for s in(-1,1)]
    for e in(P[:,0],P[0],P[-1]): c.m.tube(e,.035,'harbor_line',n=5)
    for k in range(reef):   # 縮帆帯と結び紐
        j=nv-2-2*k;c.m.tube(P[:,j]+bd*.03,.016,'harbor_line',n=3,caps=False)
        for i in range(1,nu): [c.m.cyl(P[i,j]+bd*q,P[i,j]+bd*(q+.02)-[0,0,.45],.011,'harbor_line',n=3) for q in(-.04,.04)]
    return P
def mast(c,hl,mk,sp):
    """1本のマストと帆桁・畳帆・静索。戻り: 各高さの点"""
    m=c.m;rng=c.rng;u=mk['u'];H=mk['H'];x0=hl.L*(u-.5);zd=mk['zd'];rk=mk.get('rake',.035);sc=mk.get('sc',1.);P=lambda z,dx=0,y=0:np.array([x0-rk*(z-zd)+dx,y,z]);z1=zd+.44*(H-zd);z2=zd+.74*(H-zd);zt=z1-1.9*sc
    spar=sp.get('spar','harbor_spar');wh='harbor_spar_white'
    def pole(a,b,r0,r1,dx,mat): m.cyl(P(a,dx),P(b,dx),r0,mat,r1=r1,n=12)
    pole(zd-.4,z1,.33*sc,.27*sc,0,spar);pole(zt-.2,z2,.21*sc,.16*sc,.42*sc,spar);pole(z2-1.4*sc,H,.13*sc,.055*sc,.62*sc,spar);m.sphere(P(H+.06,.62*sc),(.14*sc,.14*sc,.07*sc),'harbor_gilt',8,5)
    for k in range(5): zz=zd+1.2+k*(zt-zd-2)/5;m.lathe([(.35*sc,-.10),(.36*sc,-.09),(.36*sc,.09),(.35*sc,.10)],12,'iron',M=trans(*P(zz)),caps=False)
    # トップ(檣楼)
    a=np.linspace(-np.pi/2,np.pi/2,9);tp=np.concatenate([np.stack([.35+.95*np.cos(a),1.75*np.sin(a)],-1),[(-.95,1.75),(-.95,-1.75)]])*sc;m.extrude(tp,.10,wh,M=trans(*P(zt)))
    for s in(-1,1): m.box(P(zt-.14*sc,.1*sc,s*.34*sc),(2.2*sc,.16*sc,.24*sc),wh);m.box(P(zt-.10,(s*.6)*sc),(.14*sc,3.2*sc,.14*sc),wh)
    for q in range(5): y=(-1.6+.8*q)*sc;m.cyl(P(zt+.1,-.9*sc,y),P(zt+1.0*sc,-.9*sc,y),.03,'iron',n=4)
    m.tube([P(zt+1.0*sc,-.9*sc,-1.65*sc),P(zt+1.0*sc,-.9*sc,1.65*sc)],.035,wh,n=5)
    m.box(P(z1,.22*sc),(1.05*sc,.62*sc,.26*sc),wh);m.box(P(z2,.52*sc),(.62*sc,.38*sc,.18*sc),wh)
    zx=z2-1.35*sc
    for s in(-1,0,1): m.box(P(zx,.5*sc+s*.42*sc),(.09*sc,2.1*sc,.10*sc),wh)
    for s in(-1,1): m.box(P(zx-.10,.5*sc,s*.2*sc),(1.3*sc,.09*sc,.12*sc),wh)
    # 帆桁
    yards=[];b=np.radians(mk.get('brace',10.));
    if mk.get('square',True):
        for nm,z,hl_,r in(('course',zt-1.15*sc,8.6,.20),('topsail',z1+.62*(z2-z1),7.0,.165),('tgallant',z2+.42*(H-z2),5.0,.12),('royal',z2+.78*(H-z2),3.5,.085)):
            if nm in mk.get('omit',()): continue
            l=hl_*sc;dx={'course':.55,'topsail':.78,'tgallant':.85,'royal':.80}[nm]*sc;o=P(z,dx);tl=np.radians(mk.get('tilt',0.)+rng.normal(0,.5));d=np.array([np.sin(b),np.cos(b)*np.cos(tl),np.sin(tl)]);t=np.linspace(-1,1,15);rr=r*sc*(1-.55*np.abs(t)**1.7)
            Y=MB(3);Y.sweep(o+np.outer(t*l,d),[(np.cos(q),np.sin(q)) for q in np.linspace(0,2*np.pi,9)[:-1]],spar,scl=rr);Y.box(o-np.array([dx*.45,0,0]),(dx*.7,.18*sc,.16*sc),'iron')
            # 畳んだ帆: 中央が太いこぶ状の束と括り索
            # 帆桁の上面に細く巻き締め、縛り綱でくびれる。中央だけわずかに膨らみ、所々で布の端が垂れる
            k=int(l*9);t=np.linspace(-.93,.93,k);n=nt.fbm(np.stack([t*l*1.6+z,np.zeros(k)],-1),1.,3,seed=int(z));sr=(.165*sc+r*.12+.065*np.exp(-(t/.16)**2)*sc)*(.5 if nm in mk.get('set',()) else 1.)*(1+.30*n)*(1-.30*np.abs(t)**2.5);ph=(t*l/1.05)%1-.5;gk=np.abs(ph)<.10;sr=sr*(.62+.38*np.clip(np.abs(ph)/.22,0,1)**.7);f=np.array([np.cos(b),-np.sin(b),0]);C=o+np.outer(t*l,d)+f*(r*.35*sc)+np.array([0,0,1.])*(rr.max()*.86*(1-.55*np.abs(t)**1.7)+sr*.62)[:,None]
            q=np.linspace(0,2*np.pi,11)[:-1];Y.sweep(C,np.stack([np.cos(q),.80*np.sin(q)+.12*np.cos(3*q)],-1),sp.get('sail','harbor_sail'),scl=sr)
            for i in np.flatnonzero(np.diff(gk.astype(int))==1): j=min(i+1,k-1);ry=r*sc*(1-.55*np.abs(t[j])**1.7);cc=o+d*(t[j]*l);h_=C[j][2]+sr[j]*.8-cc[2]+.02;c.m.tube(cc+np.outer(np.cos(q)*(max(ry,sr[j])+.025),f)+np.outer((h_-ry-.03)/2+np.sin(q)*(h_+ry+.03)/2,[0,0,1.]),.022,'harbor_rig',n=4,closed=True)
            for i in range(2,k-3,max(3,int(k/(l*1.4)))):   # 垂れた布端
                if gk[i] or rng.random()<.45: continue
                w_=.16+.16*rng.random();h_=(.10+.20*rng.random())*sc;e0=C[i]+f*sr[i]*.75-[0,0,sr[i]*.3];Y.poly([e0-d*w_,e0-d*w_*.7-[0,0,h_*.7]+f*.03,e0-[0,0,h_]+f*.05,e0+d*w_*.8-[0,0,h_*.6]+f*.03,e0+d*w_][::-1],sp.get('sail','harbor_sail'))
            c.m.add(S_cap(Y,.060*sc,.060,int(z)));yards.append(dict(nm=nm,o=o,l=l,d=d,f=f,r=r*sc,z=z))
            if nm in mk.get('set',()): lo=yards[-2];w=lambda y,q,h:y['o']+y['d']*(q*y['l'])+f*y['r']*1.1+[0,0,h];cloth(c,[w(lo,-.88,.55*sc),w(lo,.88,.55*sc),w(yards[-1],.90,-.10),w(yards[-1],-.90,-.10)],f,1.05*sc,1.25*sc,sp.get('sail','harbor_sail'),seed=int(z),reef=2 if nm=='topsail' else 0)
            e=lambda s,q=1.:o+d*(s*l*q)
            for s in(-1,1):   # 足場綱と吊り
                fr=catenary(e(s,.12)-[0,0,.15],e(s,.96)-[0,0,.10],.55*sc,9);m.tube(fr-f*.12,.014,'harbor_rig',n=3,caps=False);c.nl+=1
                for i in(2,4,6): m.cyl(fr[i]-f*.12,(fr[i][0],fr[i][1],e(s,.12)[2]),.010,'harbor_rig',n=3,caps=False)
                line(c,e(s,.97),P({'course':z1+.1,'topsail':z2+.05,'tgallant':z+.55*(H-z)+.4,'royal':H-.15}[nm],.5*sc),.017,sag=.05)
    # 静索
    n1=mk.get('nsh',6);yb=lambda u_:hl.P(u_,hl.zs(u_)-.25)[1];ch=[]
    for s in(-1,1):
        dn=[];up=[]
        for i in range(n1):
            uu=u-(.012+i*.60*sc/hl.L);p=hl.P(uu,hl.zs(uu)-.20,s);p[1]+=s*.42*sc;q=P(zt-.25*sc,-.05,s*.18*sc);dn.append(p);up.append(q);w=p+(q-p)*.07;line(c,p+(q-p)*.045,q,.024*max(sc,.7),0);m.cyl(p,w,.03,'harbor_rig',n=4);m.sphere(p+(q-p)*.02,(.09,.06,.10),'wood_dark',6,4);m.sphere(w,(.09,.06,.10),'wood_dark',6,4);ch.append(p);z0=hl.zs(uu)-1.0;m.cyl(p,hl.P(uu,z0,s)+[0,s*.03,0],.022,'iron',n=4)
        ce=(dn[0]+dn[-1])/2;m.box(ce-[0,s*.12,.03],(abs(dn[0][0]-dn[-1][0])+.7,.62*sc,.09),spar);dn=np.array(dn);up=np.array(up);h=dn[0][2]+.5
        while h<zt-1.0*sc: t_=(h-dn[:,2])/(up[:,2]-dn[:,2]);R=dn+(up-dn)*t_[:,None];R[:,2]-=.012;m.tube(R,.0135,'harbor_line',n=3,caps=False);h+=.40;c.nl+=1
        nt_=mk.get('nts',4);dn=np.array([P(zt+.1,(.55-i*.42)*sc,s*1.68*sc) for i in range(nt_)]);up=np.array([P(zx-.05,.40*sc,s*.12*sc)]*nt_)
        for p,q in zip(dn,up): line(c,p,q,.019*max(sc,.7),0);line(c,p,P(zt-1.5*sc,0,s*.25*sc),.018,0)
        h=dn[0][2]+.4
        while h<zx-.7: t_=(h-dn[:,2])/(up[:,2]-dn[:,2]);m.tube(dn+(up-dn)*t_[:,None],.012,'harbor_line',n=3,caps=False);h+=.38;c.nl+=1
        for i in(-1,1): line(c,P(zx,(.5+i*.42)*sc,s*1.0*sc),P(z2+.62*(H-z2),.62*sc,s*.05),.014,0)
        for i,zz in enumerate((z2-.3,z2+.55*(H-z2),H-.6)):   # バックステイ
            uu=u-(n1*.60*sc+1.0+i*.75)/hl.L;p=hl.P(uu,hl.zs(uu)-.1,s)+[0,s*.12,0];line(c,p,P(zz,.5*sc),.020,.06)
    return dict(P=P,z1=z1,z2=z2,zt=zt,zx=zx,H=H,yards=yards,sc=sc,x0=x0,zd=zd)
def S_cap(Y,d,res,seed):
    me=Y.build();c=S.cap(me,depth=d,res=res,seed=seed,edge=.09,min_nz=.35,tan_rep=2.2);o=MB();o.add(me);o.add(c);return o
def swan(m,M,s=1.,mat='harbor_gilt'):
    """船首像: 翼をたたんだ白鳥(SDF)"""
    from core import sdf as D
    def f(P):
        a=D.polycapsule(P,[(-.55,0,.0),(0,0,.12),(.34,0,.42),(.40,0,.82),(.60,0,1.08),(.82,0,1.05)],[.20,.27,.17,.11,.10,.085],.06);b=D.smin(a,D.capsule(P,(.86,0,1.03),(1.10,0,.95),.06,.02),.03)
        q=P.copy();q[...,1]=np.abs(q[...,1]);w=D.ellipsoid(q,(-.25,.24,.16),(.62,.10,.26));w2=D.ellipsoid(q,(-.62,.20,.30),(.42,.06,.13),roty(25));return D.smin(D.smin(b,w,.05),w2,.05)+.006*np.sin(q[...,0]*38+q[...,2]*14)*(q[...,1]>.12)
    V,F,N=D.mesh(f,(-1.2,-.5,-.35),(1.25,.5,1.35),.035);V=xf(V*s,M);m.raw(V,F,mat,N=nrm(N@M[:3,:3].T))
def rowboat(m,L=4.2,B=1.5,mats='harbor_hull_white',inner='wood_mid',M=None,oars=True,upturned=False,cover=False,rng=None,hi='harbor_hull_red'):
    """手漕ぎ舟(床は z=.10)。戻り Hull"""
    h=Hull(L=L,B=B,T=.22,D=.46,sf=.26,sa=.16,um=.48,pb=2.2,ps=2.0,tw=.55,Rb=.35,Rs=.18,eb=1.1,es=1.2);b=MB(5);h.shell(b,[(.8,mats),(1.,hi)],zw=.10,nu=22,nl=3,nt=5,boot=hi);h.rail(b,'wood_light',w=.07,h=.045,n=22)
    if not upturned:
        u=np.linspace(.03,.965,22);zf=.10;R=[]
        for sd in(1,-1):
            zt=h.zs(u);R=np.stack([h.P(u,np.maximum(zf+(zt-zf)*q,h.zk(u)+.05),sd)*[1,1,1] for q in(0,.33,.66,1)],1);y=np.maximum(np.abs(R[...,1])-.05,.01);R[...,1]=sd*y;emit(b,R,inner,out=np.array([0,sd*30.,0]))
        F=np.stack([h.P(u,np.full(22,zf),s) for s in(1,-1)],1);F[...,1]*=.96;emit(b,F,'wood_wet',out=(0,0,-30))
        A=h.P(np.zeros(2)+.03,np.array([zf,h.zs(.03)]),1);b.poly([(A[0,0],-A[0,1],zf),(A[0,0],A[0,1],zf),(A[1,0],A[1,1],A[1,2]),(A[1,0],-A[1,1],A[1,2])],inner)
        for uu in(.22,.44,.66): p=h.P(uu,h.zs(uu)-.13);b.box((p[0],0,p[2]),(.22,2*p[1]-.06,.035),'wood_light')
        if oars:
            for s in(-1,1): p=h.P(.40,h.zs(.40),s);b.cyl(p+[0,-s*.25,.03],p+[-.9,s*.95,-.36 if oars=='out' else .05],.022,'wood_light',n=5);b.box(p+np.array([-1.15,s*1.25,-.44 if oars=='out' else .06]),(.5,.14,.02),'wood_light',M=I4()) if oars=='out' else None
        if cover: b.lathe([(.5,0),(.3,.25),(.02,.34)],8,'sailcloth',M=trans(.2,0,.4)@scale(2.2,.9,1.),caps=False)
    if M is None: m.add(b)
    else: m.add(b,M)
    return h
def tallship(seed,sp):
    rng=np.random.default_rng(seed);c=G.Ctx(rng);c.nl=0;m=c.m;hl=Hull(**sp['hull']);L,B=hl.L,hl.B;col=sp['cols'];hl.shell(m,col,nu=72,nl=5,nt=20,boot=sp.get('boot','harbor_hull_boot'));st=dict(trim=sp.get('trim','harbor_gilt'),r=.5)
    main=col[0][1]
    for fr,w,h in((.30,.09,.18),(.52,.07,.14),(.80,.07,.14)): hl.wale(m,main if fr<.5 else sp.get('trim2','harbor_hull_ochre'),fr,w,h,n=60)
    hl.rail(m,sp.get('rail','wood_dark'),w=.34,h=.11,n=60)
    bul=sp['bul'];up,uf=sp['poop'],sp['fcsl'];zm=lambda u:hl.zs(.45)-bul+.35*(np.abs(np.asarray(u)-.45)/.5)**2;zp=float(hl.zs(up))-.35;zf=float(hl.zs(uf))-.35
    dk=MB(9);hl.deck(dk,'harbor_deck',zm,up-.01,uf+.01,n=36,inset=.16,inner=sp.get('inner','harbor_hull_cream'));zpf=lambda u:zp+np.maximum(hl.zs(u)-hl.zs(up),0)*.62;zff=lambda u:zf+np.maximum(hl.zs(u)-hl.zs(uf),0)*.55
    hl.deck(dk,'harbor_deck',zpf,.004,up,n=14,inset=.14,inner=main);hl.deck(dk,'harbor_deck',zff,uf,.985,n=14,inset=.14,inner=main);X=lambda u:L*(u-.5)
    # 船尾楼/船首楼の前後壁
    for uu,zt,n in((up,zp,1),(uf,zf,-1)):
        y=float(hl.P(uu,zt)[1])-.10;zb=float(zm(uu))-.1;M=wallM(np.array([X(uu),0,zb]),(n,0,0));zg=np.linspace(zb-.03,zt+.07,12);uh=np.linspace(0,1,800);hw=np.array([min(y,*(float(np.interp(X(uu)+e,*hl.P(uh,np.minimum(q,hl.zs(uh)))[:,:2].T))-.08 for e in(-.06,.06))) for q in zg]);dk.extrude(np.concatenate([np.stack([hw,zg],-1),np.stack([-hw,zg],-1)[::-1]]),.12,'harbor_hull_cream',M=frame((X(uu)-.06,0,0),(0,1,0),(0,0,1),(1,0,0)));dk.box((X(uu)+n*.10,0,zt+.02),(.34,2*y+.1,.14),'wood_dark');W=wallM(np.array([X(uu)+n*.07,0,zb+.1]),(n,0,0))
        hh=min(1.75,zt-zb-.25)
        for s in(-1,1): G.door(c,W@trans(s*y*.38,0,0),.72,hh,dict(trim='wood_dark',r=.5),mat='door_red')
        yw=min(.72*y,float(np.interp(zb+.1+hh*.375-.08,zg,hw))-.30)
        for q,q0 in((-yw,-.72),(0,0),(yw,.72)): c.wref=W@trans(q0*y,0,hh*.6);G.window(c,W@trans(q,0,hh*.6),.5,hh*.45,dict(trim='wood_dark',r=.5),lit=1.,L=20,spd='window',mull=(2,2),item=False,depth=.05)
        c.wref=None
        for q in np.linspace(-1,1,13): dk.lathe([(.05,0),(.03,.1),(.055,.3),(.03,.55),(.05,.7)],6,'harbor_hull_white',M=trans(X(uu)+n*.06,q*(y-.1),zt+.08))
        dk.box((X(uu)+n*.06,0,zt+.83),(.16,2*y,.09),'wood_dark')
        yl=min(y*.80,*(float(np.interp(X(uu)+n*q,*hl.P(uh,np.full(800,zb+.05))[:,:2].T))-.53 for q in(.15,1.75)))
        for s in(-1,1):   # 梯子段
            for k in range(6): dk.box((X(uu)+n*(.25+k*.24),s*yl,zt-(k+1)*(zt-zb-.1)/6.5),(.26,.75,.05),'wood_mid')
            for e in(-.4,.4): dk.sweep([(X(uu)+n*.15,s*yl+e,zt),(X(uu)+n*1.75,s*yl+e,zb+.05)],[(-.03,-.1),(.03,-.1),(.03,.1),(-.03,.1)],'wood_dark',smooth=False)
    # 船尾の窓(2段)と鏡板飾り
    if sp.get('stern_windows',True):
        zs0=float(hl.zs(0));
        for zc,k,wh_ in((zs0-1.55,5,(.82,1.0)),(zs0-3.25,4,(.70,.85))):
            if zc<1.0: continue
            p=hl.P(0.,zc);yw=float(p[1])*.90;pt=hl.P(0.,zc+.4);nn=nrm(np.array([-(pt[2]-p[2]),0,(pt[0]-p[0])]));nn=nn if nn[0]<0 else -nn
            for i in range(k): y=(-1+2*(i+.5)/k)*yw;M=wallM(p*[1,0,1]+np.array([-.16,y,0]),nn);G.window(c,M,min(wh_[0],2*yw/k*.68),wh_[1],st,lit=1.,L=26,spd='window',mull=(2,3),item=False,depth=.04)
            for dz in(-.75,.75): q=hl.P(0.,zc+dz*wh_[1]);dk.box((q[0]-.14,0,zc+dz*wh_[1]),(.22,2*float(q[1])*.98,.12),sp.get('trim','harbor_gilt'))
        q=hl.P(0.,zs0);t=np.linspace(-1,1,21);dk.sweep(np.stack([np.full(21,q[0]-.10),t*q[1],zs0+.12+.55*np.cos(t*np.pi/2)],-1),[(-.12,-.12),(.12,-.12),(.12,.12),(-.12,.12)],'harbor_gilt',up=(1,0,0),smooth=False)
        for t0 in np.linspace(-1,1,20): dk.box((q[0]-.02,t0*q[1],zs0+.05+.25*np.cos(t0*np.pi/2)),(.10,2*q[1]/19,.12+.5*np.cos(t0*np.pi/2)),main)
        for y in(-1,0,1): lantern(c,(q[0]-.45,y*float(q[1])*.72,zs0+1.45+.25*(y==0)),r=.24,L=300.,spd='oil');dk.tube([(q[0],y*float(q[1])*.72,zs0+.4),(q[0]-.42,y*float(q[1])*.72,zs0+.75),(q[0]-.45,y*float(q[1])*.72,zs0+1.08+.25*(y==0))],.045,'harbor_gilt',n=6)
    # 舵
    p0,p1=hl.P(0.,.9),hl.P(0.,-hl.T*.7);dk.poly([(p0[0]-.1,.09,p0[2]),(p0[0]-1.0,.09,p0[2]-.1),(p1[0]-1.2,.09,p1[2]),(p1[0]-.1,.09,p1[2])],'wood_wet');dk.poly([(p0[0]-.1,-.09,p0[2]),(p0[0]-1.0,-.09,p0[2]-.1),(p1[0]-1.2,-.09,p1[2]),(p1[0]-.1,-.09,p1[2])],'wood_wet',flip=True);dk.poly([(p0[0]-1.0,-.09,p0[2]-.1),(p0[0]-1.0,.09,p0[2]-.1),(p1[0]-1.2,.09,p1[2]),(p1[0]-1.2,-.09,p1[2])],'wood_wet',flip=True);dk.poly([(p0[0]-.1,-.09,p0[2]),(p0[0]-.1,.09,p0[2]),(p0[0]-1.,.09,p0[2]-.1),(p0[0]-1.,-.09,p0[2]-.1)],'wood_wet')
    # 舷側の砲門(蓋)・舷窓
    fz=sp.get('port_frac',.66);z=lambda u:.32+(hl.zs(u)-.32)*fz
    for s in(1,-1):
        for i,(p,n) in enumerate(hl.ports(np.linspace(*sp.get('ports',(.14,.84,12))),z,s)):
            M=wallM(p,n);dk.box((0,-.03,0),(.86,.10,.78),main,M=M,bevel=.02);dk.box((0,-.07,0),(.66,.06,.58),'harbor_hull_red',M=M,bevel=.02)
            for e in(-.2,.2): dk.box((e,-.11,.14),(.05,.03,.40),'iron',M=M)
        for p,n in hl.ports(np.linspace(.12,.86,sp.get('nport',14)),lambda u:.32+(hl.zs(u)-.32)*.40,s): porthole(c,p+n*.02,n,.15,20.,lit=.75)
    # 甲板上: 甲板室・艙口・天窓・車地・舟・樽
    def house(u,w,l,h,wall='harbor_hull_white',z=None):
        zb=(float(zm(u)) if z is None else z);x=X(u);M=trans(x,0,zb);dk.box((0,0,h/2),(l,w,h),wall,M=M);dk.box((0,0,h+.05),(l+.4,w+.4,.12),'wood_dark',M=M)
        for s in(-1,1):
            for q in np.linspace(-.5,.5,max(2,int(l/1.3)))*(l-1.0): G.window(c,wallM(np.array([x+q,s*(w/2+.012),zb+h*.58]),(0,s,0)),.55,.6,dict(trim='wood_dark',r=.5),lit=1.,L=22,spd='window',mull=(2,2),item=False,depth=.03)
        G.door(c,wallM(np.array([x+l/2+.01,0,zb+.05]),(1,0,0)),.7,min(1.8,h-.2),dict(trim='wood_dark',r=.5),mat='door_green')
        return x,zb+h+.11
    for u_,w,l,h in sp.get('houses',()):
        x,zt=house(u_,w,l,h);dk.cyl((x-l*.3,w*.2,zt),(x-l*.3,w*.2,zt+1.0),.09,'iron',n=8);dk.lathe([(.16,0),(.16,.12),(.02,.2)],8,'iron',M=trans(x-l*.3,w*.2,zt+1.0))
        for s in(-1,1): rowboat(dk,4.6,1.5,'harbor_hull_white',M=trans(x,s*w*.27,zt+.62)@rotx(180),upturned=True)
    for u_,l,w in sp.get('hatches',()): zb=float(zm(u_));dk.box((X(u_),0,zb+.25),(l+.2,w+.2,.55),'wood_dark');dk.box((X(u_),0,zb+.56),(l,w,.12),'sailcloth',bevel=.05);[dk.box((X(u_)+q*l,0,zb+.63),(.07,w+.1,.04),'wood_light') for q in(-.3,0,.3)]
    zq=float(zpf(up*.5));xq=X(up*.45)   # 天窓(灯り)・舵輪・羅針箱
    dk.box((xq+1.6,0,zq+.35),(1.8,1.2,.7),'wood_dark')
    for s in(-1,1):
        q=[(xq+.75,s*.62,zq+.70),(xq+2.45,s*.62,zq+.70),(xq+2.45,s*.05,zq+1.08),(xq+.75,s*.05,zq+1.08)];q=q if s<0 else q[::-1];c.m.poly(q,'pane_dark');c.g+=1;c.L.append(O.Out.light_quad(*[np.array(a)+[0,s*.01,.012] for a in q],spd='window',L=4.,p=1.,group=c.g))
    dk.box((xq+1.6,0,zq+1.08),(1.9,.12,.07),'wood_dark');t=np.linspace(0,2*np.pi,17)[:-1];dk.tube(np.stack([np.full(16,xq-1.),.55*np.cos(t),zq+.95+.55*np.sin(t)],-1),.035,'wood_mid',n=5,closed=True);[dk.cyl((xq-1.,0,zq+.95),(xq-1.,.75*np.cos(a),zq+.95+.75*np.sin(a)),.02,'wood_mid',n=4) for a in np.arange(8)*np.pi/4];dk.box((xq-1.15,0,zq+.45),(.3,.35,.9),'wood_dark')
    for u_ in sp.get('capstans',()): z=float(zff(u_)) if u_>uf else float(zm(u_));dk.lathe([(.42,0),(.30,.15),(.26,.5),(.42,.75),(.46,.95),(.1,1.0)],12,'wood_dark',M=trans(X(u_),0,z))
    for k in range(sp.get('barrels',10)): u_=rng.uniform(up+.04,uf-.05);y=float(hl.P(u_,zm(u_))[1])-.65;s=pick(rng,[-1,1]);barrel(dk,(X(u_),s*y,float(zm(u_))),.28,.8) if rng.random()<.55 else crate(dk,(X(u_),s*y,float(zm(u_))),rng.uniform(.5,.8),rng.uniform(0,40))
    for k in range(14): u_=rng.uniform(up+.02,uf-.02);s=pick(rng,[-1,1]);coil(dk,(X(u_),s*(float(hl.P(u_,zm(u_))[1])-.4),float(zm(u_))+.02),.2)
    # マスト
    MS=[];zdk=lambda u:float(zff(u)) if u>uf else float(zpf(u)) if u<up else float(zm(u))
    for mk in sp['masts']: mk=dict(mk);mk['zd']=zdk(mk['u']);MS.append(mast(c,hl,mk,sp));x=MS[-1]['x0'];[dk.box((x-.3+s*.9*0,s*.8,mk['zd']+.55),(.9,.1,.09),'wood_dark') for s in(-1,1)];[dk.cyl((x-.3+e*.4,s*.8,mk['zd']),(x-.3+e*.4,s*.8,mk['zd']+.6),.05,'wood_dark',n=5) for s in(-1,1) for e in(-1,1)]
    # 第一斜檣
    a=np.radians(sp.get('steeve',24));bl=sp.get('bowsprit',11.);p0=hl.P(1.,hl.zs(1.))*[1,0,1]+[-2.4,0,.05];d=np.array([np.cos(a),0,np.sin(a)]);p1=p0+d*(bl*.62+2.4);p2=p0+d*(bl+2.4);m.cyl(p0,p1,.27,sp.get('spar','harbor_spar'),r1=.20,n=12);m.cyl(p1-d*1.6+[0,0,.30],p2+[0,0,.30],.13,sp.get('spar','harbor_spar'),r1=.06,n=9);m.box(p1+[0,0,.14],(.18,.34,.62),'harbor_spar_white',M=I4());dol=p1+[.0,0,-2.0*sp.get('dol',1.)];m.cyl(p1,dol,.07,'harbor_spar_white',r1=.04,n=6);tip=p2+[0,0,.30];stem=hl.P(1.,.6)*[1,0,1]
    line(c,tip,dol,.022,0);line(c,dol,stem,.026,0);line(c,p1,stem,.03,0)
    for s in(-1,1): line(c,p1,hl.P(.955,hl.zs(.955)-.6,s),.024,0);line(c,tip,hl.P(.95,hl.zs(.95)-.4,s),.018,.05);J=MB(4)
    t=np.linspace(0,1,24);n=nt.fbm(np.stack([t*7,t*0],-1),1.,3,seed=8);J.sweep(p1+(tip-p1)*(t*.92)[:,None]+np.array([0,0,1.])*.20,[(np.cos(q),np.sin(q)) for q in np.linspace(0,2*np.pi,9)[:-1]],sp.get('sail','harbor_sail'),scl=.095*(1+.4*n)*(1-.5*t)+.02);m.add(S_cap(J,.035,.05,5))
    # ステイ・動索
    f=MS[0];tg=lambda a,z,dx=.5:a['P'](z,dx*a['sc'])
    for z,q,r in((f['zt']-.3,p0+d*1.6,.034),(f['z1'],p1,.030),(f['z2']-.4,p1+(tip-p1)*.45,.024),(f['z2']+.5*(f['H']-f['z2']),tip,.018),(f['H']-.5,tip,.016)): line(c,tg(f,z),q,r,.10)
    for (z,q),(cx,cz),bl_ in sp.get('jibs',()): h_=tg(f,f['z1']+z*(f['H']-f['z1']));q=p0+(tip-p0)*q;cl=np.array([f['x0']+cx,.9,f['zd']+cz]);hd=h_+(q-h_)*.10;tk=h_+(q-h_)*.95;cloth(c,[tk,cl,hd+[-.12,.03,-.1],hd],(0,1,0),bl_,.35,sp.get('sail','harbor_sail'),seed=int(cz*9),nu=14,nv=18);line(c,cl,(f['x0']-1.,2.6,f['zd']+1.1),.02,.1)
    for a_,b_ in zip(MS[1:],MS[:-1]):
        for z,zz,r in((a_['zt']-.3,b_['zd']+.9,.032),(a_['z1'],b_['zt'],.028),(a_['z2']-.4,b_['z1'],.022),(a_['z2']+.5*(a_['H']-a_['z2']),b_['z2'],.017),(a_['H']-.5,b_['z2']+.55*(b_['H']-b_['z2']),.015)): line(c,tg(a_,z),tg(b_,zz,.2),r,.12)
    for i,a_ in enumerate(MS):
        nx=MS[i+1] if i+1<len(MS) else None
        for j,y in enumerate(a_['yards']):
            for s in(-1,1):
                e=y['o']+y['d']*(s*y['l']*.98)
                if nx is not None: line(c,e,tg(nx,min(y['z']*.98+.3,nx['z2']+1) if j else nx['zt']-.8,0)+[0,s*.2,0],.015,.35)
                else: uu=max(.01,a_['x0']/L+.5-.16);line(c,e,hl.P(uu,hl.zs(uu),s),.015,.45)
                if j: lo=a_['yards'][j-1];line(c,e-y['d']*s*.2,lo['o']+lo['d']*(s*lo['l']*.95),.016,.10)
                for q in(.22,.55): b0=y['o']+y['d']*(s*y['l']*q);line(c,b0,a_['P'](a_['zd']+1.,-.4,s*(.25+.4*q)),.011,.2)
            line(c,y['o'],a_['P'](a_['zd']+.9,-.45,.5-.25*j),.018,.1)
        if a_ is not None and sp.get('gaff',{}).get(i):   # 縦帆のガフとブーム
            gl,bl_=sp['gaff'][i];g0=a_['P'](a_['zt']-.8*a_['sc'],-.35);b0=a_['P'](a_['zd']+2.1,-.35);g1=g0+np.array([-gl*.80,0,gl*.55]);b1=b0+np.array([-bl_,0,.35]);Y=MB(5);spm=sp.get('spar','harbor_spar');Y.cyl(g0,g1,.12,spm,r1=.06,n=8);Y.cyl(b0,b1,.14,spm,r1=.08,n=8);t=np.linspace(.04,.93,40);n=nt.fbm(np.stack([t*9+i,t*0],-1),1.,3,seed=9);gk=np.abs((t*bl_/1.1)%1-.5)<.14
            if sp.get('spanker'): cloth(c,[b0+[0,0,.25]+(b1-b0)*.03,b0+[0,0,.25]+(b1-b0)*.95,g0+(g1-g0)*.95-[0,0,.12],g0+(g1-g0)*.04-[0,0,.12]],(0,1,0),.75,.15,sp.get('sail','harbor_sail'),seed=31,reef=2)
            else:
                Y.sweep(b0+(b1-b0)*t[:,None]+np.array([0,0,.22]),[(np.cos(q),1.25*np.sin(q)) for q in np.linspace(0,2*np.pi,11)[:-1]],sp.get('sail','harbor_sail'),scl=np.where(gk,.66,1)*(.135*(1+.35*n)*(1-.35*t)));Y.sweep(g0+(g1-g0)*t[:,None]+np.array([.05,0,-.20]),[(np.cos(q),np.sin(q)) for q in np.linspace(0,2*np.pi,9)[:-1]],sp.get('sail','harbor_sail'),scl=.085*(1+.4*n)*(1-.4*t))
            m.add(S_cap(Y,.045,.055,7));line(c,g1,tg(a_,a_['z1'],0),.02,.05);line(c,b1,tg(a_,a_['z1'],0),.018,.1)
            for s in(-1,1): line(c,g1,hl.P(.02,hl.zs(.02),s),.014,.2);line(c,b1,(X(.02),s*1.2,float(zpf(.02))+.2),.016,.05)
            a_['gaff']=g1
    # 船首像・錨・錨鎖
    q=hl.P(1.,hl.zs(1.)-.9)*[1,0,1]
    if sp.get('figure',True):
        swan(dk,trans(q[0]+.35,0,q[2]-.35)@roty(-14),1.15);dk.sweep(spline([(q[0]-.2,0,q[2]-1.6),(q[0]+.25,0,q[2]-1.0),(q[0]+.55,0,q[2]-.45)],10),[(-.12,-.2),(.12,-.2),(.12,.2),(-.12,.2)],main,up=(0,1,0),smooth=False)
        for s in(-1,1): e=hl.P(.955,hl.zs(.955)-.55,s);[dk.tube(spline([e-[0,0,k*.5],e+[1.1,-s*.35,-.15-k*.55],(q[0]+.25,s*.10,q[2]-.35-k*.55)],14),.075,'harbor_gilt',n=6) for k in(0,1)]
    for s in(-1,1):
        p=hl.P(.93,hl.zs(.93)-1.3,s)+[0,s*.28,0];dk.cyl(p+[0,0,.7],p+[0,0,-1.1],.07,'iron',n=7);dk.box(p+[0,0,.6],(1.7,.13,.16),'wood_dark');t=np.linspace(-1,1,11);dk.tube(np.stack([p[0]+t*.85,np.full(11,p[1]),p[2]-1.1+.45*t**2],-1),.07*(1-.5*np.abs(t)),'iron',n=6);dk.cyl(hl.P(.93,hl.zs(.93),s)*[1,.6,1]+[0,0,.1],p+[.25,s*.35,1.25],.10,'wood_dark',n=6);line(c,p+[0,0,.7],p+[.25,s*.35,1.2],.03,0)
    for s in(1,-1): h0=hl.P(.965,hl.zs(.965)-2.1,s)+[0,s*.03,0];chain(dk,catenary(h0,h0+[7.5,s*1.6,-h0[2]-.5],.9,24),.045)
    # 旗と灯り
    for i,a_ in enumerate(MS): tp=a_['P'](a_['H'],.62*a_['sc']);m.cyl(tp,tp+[0,0,.9],.02,'iron',n=5);flag(m,tp+[0,0,.85],3.2 if i==1 else 2.0,.95 if i==1 else .55,(nordic('harbor_flag_r','harbor_flag_w') if i==1 else (lambda i_,j:'harbor_flag_b' if (i_<9) else 'harbor_flag_y') if i==0 else (lambda i_,j:'harbor_flag_y' if j%4<2 else 'harbor_flag_r')),wind=sp.get('wind',(-.8,-.55)),seed=i*2.1,droop=.18)
    e0=hl.P(0.,hl.zs(0.))*[1,0,1]+[-.3,0,.4];es=e0+[-1.3,0,3.6];m.cyl(e0,es,.055,sp.get('spar','harbor_spar'),r1=.035,n=7);flag(m,es-[0,0,.1],3.4,2.0,nordic('harbor_flag_r','harbor_flag_w'),wind=sp.get('wind',(-.8,-.55)),seed=5.,droop=.42)
    LL=sp.get('Lbulb',95.);tr=[a_['P'](a_['H']-.1,.62*a_['sc']) for a_ in MS];pts=[tip]+tr+[es]
    for a_,b_ in zip(pts[:-1],pts[1:]): lit_string(c,a_,b_,.06*np.linalg.norm(b_-a_),step=sp.get('bstep',.95),r=.062,L=LL)
    for i,a_ in enumerate(MS):
        if a_['yards'] and sp.get('ylit',True): y=a_['yards'][0];lit_string(c,y['o']-y['d']*y['l']*.98+[0,0,-.2],y['o']+y['d']*y['l']*.98+[0,0,-.2],.75,step=.95,r=.06,L=LL)
        if i in sp.get('tents',(1,)):
            for s in(-1,1): uu=a_['x0']/L+.5+.13;lit_string(c,a_['P'](a_['zt']-.4,0),hl.P(uu,hl.zs(uu)+.1,s),.8,step=.95,r=.06,L=LL)
    # 舷灯(左赤/右緑)・錨泊灯・甲板の吊り灯
    for s,spn in((1,'lantern_red'),(-1,'lantern_green')): u_=MS[0]['x0']/L+.5-.05;p=hl.P(u_,hl.zs(u_),s)+[0,s*.38,1.5];lantern(c,p,.085,20.,spn);dk.box(p+[0,-s*.17,.27],(.62,.50,.03),'iron');dk.box(p-[.27,s*.10,0],(.03,.36,.5),'iron');dk.box(p-[0,s*.24,0],(.8,.04,.5),'harbor_hull_tar');dk.cyl(p-[0,s*.24,.2],hl.P(u_,hl.zs(u_),s),.04,'wood_dark',n=5)
    lantern(c,f['P'](f['zt']-2.6*f['sc'],1.0),.14,380.,'gas',hang=.5)
    for u_,y in sp.get('deck_lamps',()): z=zdk(u_)+2.3;lantern(c,(X(u_),y,z),.12,260.,'oil',hang=.0);m.cyl((X(u_)-.22,y,zdk(u_)),(X(u_)-.22,y,z+.45),.04,'wood_dark',n=5);m.cyl((X(u_)-.22,y,z+.42),(X(u_)+.05,y,z+.42),.03,'wood_dark',n=4)
    c.m.add(snowcap(dk,.13,.085,seed,exclude=('harbor_gilt','iron',*hl.skin)));S.icicles(rng,hl.P(.86,hl.zs(.86)-.1,1),hl.P(.70,hl.zs(.70)-.1,1),lmax=.5,mb=c.ice,step=.2);S.icicles(rng,p1+[0,0,-.2],p0+d*2.6+[0,0,-.25],lmax=.55,mb=c.ice,step=.16)
    c.hl=hl;c.MS=MS;c.zm=zm;return c
from core.grammar import pick
SHIP1=dict(hull=dict(L=40.,B=9.8,T=2.6,D=4.3,sf=1.5,sa=2.5,um=.52,pb=2.9,ps=2.4,tw=.66,Rb=3.2,Rs=2.4,eb=1.35,es=2.3,tumble=.13,mb=1.9),cols=[(.55,'harbor_hull_tar'),(.78,'harbor_hull_cream'),(1.,'harbor_hull_tar')],bul=1.25,poop=.24,fcsl=.83,masts=[dict(u=.80,H=32.,sc=.95,brace=9,set=('topsail','tgallant')),dict(u=.525,H=35.5,sc=1.04,brace=9,nsh=7,set=('topsail','tgallant')),dict(u=.225,H=27.5,sc=.76,brace=9,nsh=5,rake=.05,set=('topsail',))],spanker=True,jibs=(((0.,.66),(3.4,3.2),.6),((.55,.98),(5.4,4.6),.6)),gaff={2:(6.5,8.5)},houses=((.665,3.6,4.6,2.0),),hatches=((.42,2.6,2.4),(.33,1.8,1.8)),capstans=(.88,.36),deck_lamps=((.30,2.2),(.30,-2.2),(.48,-2.8),(.59,2.8),(.86,1.2),(.10,-1.4)),bowsprit=11.5)
SHIP2=dict(hull=dict(L=27.,B=6.9,T=2.2,D=2.7,sf=1.35,sa=.8,um=.50,pb=2.3,ps=2.2,tw=.50,Rb=3.0,Rs=1.9,eb=1.5,es=2.0,tumble=.05,mb=1.5),cols=[(.72,'harbor_hull_green'),(.84,'harbor_hull_cream'),(1.,'harbor_hull_green')],bul=.85,poop=.20,fcsl=.86,masts=[dict(u=.70,H=25.5,sc=.76,brace=-14,nsh=5),dict(u=.36,H=26.5,sc=.72,square=False,nsh=5,rake=.055)],gaff={1:(7.,10.)},houses=((.53,2.6,3.0,1.8),),hatches=((.44,1.8,1.6),),capstans=(.90,),ports=(.2,.8,0),nport=9,stern_windows=False,deck_lamps=((.25,1.5),(.62,-2.),),bowsprit=10.,sail='harbor_sail_tan',trim2='harbor_hull_ochre',tents=(),ylit=False,bstep=2.3,Lbulb=60.,steeve=17,figure=False,barrels=6,wind=(.75,-.6))
if __name__=='__main__':
    pass
