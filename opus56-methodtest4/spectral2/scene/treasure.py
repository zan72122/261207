"""宝物: 宝箱と真珠の山、金貨、台座の大オパール、オパールの盆、貝"""
import os
from vault import *
def crown_coin(r=.0145,t=.0024):
    m=lathe([(.0002,-t/2),(r*.93,-t/2),(r,-t*.36),(r,t*.36),(r*.93,t/2),(.0002,t/2)],36).split(40);m.UV=np.stack([m.P[:,0]/r*.5+.5,m.P[:,2]/r*.5*np.where(m.N[:,1]>0,-1,1)+.5],1);return m
def chest(s):
    """樫と真鍮の宝箱。丸い蓋は開いて後ろへ倒れ、中は珠の山"""
    w,d,h=.43,.245,.40;P=lambda m:tr(m,CHY,CH);W=[];B=[];R=[];th=.022;n=4
    for sg in (-1,1):
        for k in range(n): y=.05+(h-.05)*(k+.5)/n;W.append(boxuv(rounded_box([0,y,sg*(d-th/2)],[w,(h-.05)/n/2-.0012,th/2],.004),.8))
        for k in range(n): y=.05+(h-.05)*(k+.5)/n;W.append(boxuv(rounded_box([sg*(w-th/2),y,0],[th/2,(h-.05)/n/2-.0012,d-th],.004),.8).xf())
    W.append(boxuv(rounded_box([0,.045,0],[w+.012,.022,d+.012],.006),.8))
    for x in (-w+.045,-.15,.15,w-.045):
        for sg in (-1,1): B.append(rounded_box([x,.225,sg*(d+.003)],[.020,.185,.0045],.003));R+=[[x,y,sg*(d+.008)] for y in np.linspace(.075,.375,6)]
    for sg in (-1,1):
        for z in (-d+.03,d-.03): B.append(rounded_box([sg*(w+.003),.225,z],[.0045,.185,.022],.003));R+=[[sg*(w+.008),y,z] for y in np.linspace(.075,.375,6)]
        for z in (-1,1): B.append(rounded_box([sg*(w-.004),.225,z*(d-.004)],[.012,.187,.012],.005))
        B.append(tube(np.array([[sg*(w+.010),.27,-.07],[sg*(w+.030),.262,-.055],[sg*(w+.040),.225,-.03],[sg*(w+.040),.215,.03],[sg*(w+.030),.262,.055],[sg*(w+.010),.27,.07]]),.0075,10));B+=[sphere([sg*(w+.010),.27,z],.015,16,10) for z in (-.07,.07)]
    for y in (.062,.388): B+=[rounded_box([0,y,sg*(d+.004)],[w+.008,.013,.0055],.003) for sg in (-1,1)]+[rounded_box([sg*(w+.004),y,0],[.0055,.013,d+.008],.003) for sg in (-1,1)]
    B.append(rounded_box([0,.345,d+.012],[.052,.062,.008],.006));B.append(sphere([0,.345,d+.021],[.016,.016,.006],24,14));R+=[[sg*.040,.345+z*.048,d+.019] for sg in (-1,1) for z in (-1,1)]
    for sx in (-1,1):
        for sz in (-1,1): B.append(sphere([sx*(w-.03),.020,sz*(d-.03)],[.032,.022,.032],24,14))
    # 蓋(かまぼこ形、板を並べる)。奥の縁を軸に 108 度開く
    LW=[];LB=[];LR=[];ns=9;H=lambda m:m.xf(t=[0,0,d]).xf(M=rotm([1,0,0],-106)).xf(t=[0,h+.012,-d]);rr=d;ys=.70
    for k in range(ns):
        a0,a1=np.pi*k/ns+.006,np.pi*(k+1)/ns-.006
        def pl(U,V): a=a0+(a1-a0)*U;q=np.where(V<.25,V*4,np.where(V<.5,1,np.where(V<.75,1-(V-.5)*4,0)));r=np.where((V>.125)&(V<.625),rr,rr-.020);return np.stack([(w)*(2*np.clip(q,0,1)-1),r*np.sin(a)*ys,r*np.cos(a)],-1)
        g=grid(5,1,lambda U,V:np.stack([w*(2*V-1),rr*ys*np.sin(a0+(a1-a0)*U),rr*np.cos(a0+(a1-a0)*U)],-1));g2=grid(5,1,lambda U,V:np.stack([w*(2*V-1),(rr-.020)*ys*np.sin(a0+(a1-a0)*U),(rr-.020)*np.cos(a0+(a1-a0)*U)],-1));g.UV=np.stack([g.UV[:,1]*2*w*.8,g.UV[:,0]*.07+k*.11],1);LW.append(g);
    li=grid(180,300,lambda U,V:np.stack([(w-.012)*(2*V-1),((rr-.025)+.0035*(np.abs(np.cos(U*np.pi*6)*np.cos((2*V-1)*np.pi*6))**.5))*ys*np.sin(np.pi*U),((rr-.025)+.0035*(np.abs(np.cos(U*np.pi*6)*np.cos((2*V-1)*np.pi*6))**.5))*np.cos(np.pi*U)],-1));li.UV=None;s.mesh('lid_li',P(H(li)),'lining')
    for sg in (-1,1): m=grid(24,1,lambda U,V:np.stack([0*U+sg*(w-.004),rr*ys*np.sin(np.pi*U)*V,rr*np.cos(np.pi*U)],-1));m.UV=m.P[:,[2,1]]*.8;LW.append(m);m=grid(24,1,lambda U,V:np.stack([0*U+sg*(w-.016),(rr-.02)*ys*np.sin(np.pi*U)*V,(rr-.02)*np.cos(np.pi*U)],-1));m.UV=m.P[:,[2,1]]*.8;LW.append(m)
    t=np.linspace(0,np.pi,41);arc=np.stack([0*t,rr*ys*np.sin(t),rr*np.cos(t)],1)
    for x in (-w+.045,-.15,.15,w-.045):
        g=grid(40,6,lambda U,V:arc[np.rint(U*40).astype(int)]*np.array([1,1.018,1.018])+np.stack([x+(V-.5)*.040,0*U+.002,0*U],-1));LB.append(g);LR+=[[x,(rr*ys)*np.sin(a)*1.02+.004,rr*np.cos(a)*1.02] for a in np.linspace(.15,np.pi-.15,9)]
    LB+=[tube(np.array([[-w-.006,.004,sg*(d-.004)],[w+.006,.004,sg*(d-.004)]]),.012,12) for sg in (-1,1)]+[tube(arc*[1,1.0,1.0]+[sg*(w+.001),0,0],.010,12) for sg in (-1,1)]
    s.mesh('cs_wood',P(join(W)),'oak');s.mesh('cs_lid',P(H(join(LW))),'oak');s.mesh('cs_brass',P(flatjoin(B+[sphere(p,.0068,14,9) for p in R])),'brass');s.mesh('cs_lidb',P(H(flatjoin(LB+[sphere(p,.0068,14,9) for p in LR]))),'brass')
    # 珠の山: 見える層だけを、丸く盛り上がった土台の上に積む
    q=np.random.default_rng(12);iw,idp=w-th-.004,d-th-.004;mound=lambda x,z:h-.075+.105*np.exp(-((x+.05)/.24)**2-((z+.02)/.17)**2)+.050*np.exp(-((x-.24)/.12)**2-((z-.03)/.13)**2)+.0045*np.sin(x*410)*np.sin(z*410)
    pl=Pile(mound,lambda x,z,r:abs(x)<iw-r and abs(z)<idp-r);kinds=[];it=0
    big=[(-.10,.085,.026,'egg0'),(.085,.110,.022,'egg1'),(.26,.055,.020,'egg2')]
    while it<(1300 if os.environ.get('FAST') else 6400): r=q.choice([.0052,.0066,.0082],p=[.34,.44,.22])*q.uniform(.95,1.05);pl.drop(q.uniform(-iw+.01,iw-.01),q.uniform(-idp+.01,idp-.01),r);it+=1
    A=np.array(pl.P);Rr=np.array(pl.R);top=np.array([pl.h(a[0],a[2],.004,pl.near(a[0],a[2]))-a[1] for a in A]);vis=top<.034;print('珠',len(A),'見える層',int(vis.sum()));k=q.choice(5,len(A),p=[.66,.17,.07,.06,.04])
    Rw=rotm([0,1,0],CHY);tow=lambda a:np.asarray(a)@Rw.T+CH
    for j,n_ in enumerate(('p_white','p_rose','p_green','p_gold','p_dark')): i=vis&(k==j);s.mesh('pile_'+n_,spheres(tow(A[i]),Rr[i],30,18,seed=j,dnm=DN[n_]),n_)
    s.mesh('mound',P(grid(200,120,lambda U,V:np.stack([(U*2-1)*iw,mound((U*2-1)*iw,(V*2-1)*idp)-.004,(V*2-1)*idp],-1))),'p_white')
    surf=lambda x,z,r=.004:pl.h(x,z,r,pl.near(x,z))-r
    # 金貨: 山に差し込まれたもの + 床にこぼれたもの
    c=crown_coin();CO=[]
    for i in range(46): x,z=q.uniform(-iw+.03,iw-.03),q.uniform(-idp+.03,idp-.03);y=surf(x,z);M=rotm([np.cos(q.uniform(0,6.28)),0,np.sin(q.uniform(0,6.28))],q.uniform(18,62))@rotm([0,1,0],q.uniform(0,360));CO.append(c.xf(M=M,t=[x,y+.001,z]).xf(M=Rw,t=CH))
    pos=[]
    for i in range(400):
        a=q.normal(.0,.30);rad=q.uniform(.30,.56);x,z=CH[0]+.22+rad*np.sin(a+.6)*.9,CH[2]+.12+rad*np.cos(a+.6)*.72
        if len(pos)>=34: break
        lv=0;ok=True
        for (u,v,l) in pos:
            dd=np.hypot(u-x,v-z)
            if dd<.0292: ok=False if dd>.012 else ok;lv=max(lv,l+1)
        if ok and lv<4: pos.append((x,z,lv));CO.append(c.xf(M=rotm([1,0,0],q.uniform(-1.2,1.2))@rotm([0,1,0],q.uniform(0,360)),t=[x,.0013+.00245*lv,z]))
    s.mesh('coins',join([Mesh(m.P,m.F,m.N,m.UV) for m in CO]),'coin')
    # 首飾りの連: 山から箱の縁を越えて床へ垂れる
    ST=[];wp=lambda L:tow(np.array(L,float))
    def hang(pts,r,n,mat,seed,fl=True):
        p=spline(pts,900);x=p.copy()
        for i in range(len(x)):
            if abs(x[i,0])<iw and abs(x[i,2])<idp: x[i,1]=max(x[i,1],surf(x[i,0],x[i,2],r)+r)
            x[i,1]=max(x[i,1],r+.0004)
        for _ in range(30): x[1:-1]=(x[:-2]+2*x[1:-1]+x[2:])/4
        x[:,1]=np.maximum(x[:,1],r+.0004);C_,Rs=strand(x,r,1.015,.02,seed);clasp(s,n+'_c',C_,r,tow);s.mesh(n,spheres(tow(C_),Rs,40,24,seed=seed,dnm=DN[mat]),mat)
    e=d+.016;hang([(-.26,.36,-.05),(-.22,.42,.06),(-.215,.43,.17),(-.21,h+.022,d),(-.205,.34,e+.004),(-.20,.18,e+.006),(-.19,.03,e+.014),(-.15,.0,e+.055),(-.06,.0,e+.085),(.03,.0,e+.06),(.10,.0,e+.10),(.20,.0,e+.115)],.0062,'str1','p_white',1)
    hang([(.02,.42,-.03),(.045,.43,.10),(.055,.425,.17),(.062,h+.022,d),(.066,.36,e+.004),(.074,.25,e+.007),(.092,.190,e+.010),(.118,.170,e+.010),(.146,.190,e+.010),(.162,.25,e+.007),(.170,.36,e+.004),(.174,h+.022,d),(.180,.42,.17),(.20,.41,.08),(.24,.39,-.02)],.0050,'str2','p_rose',2)
    hang([(.33,.36,-.10),(.34,.38,.04),(.345,.40,.17),(.35,h+.022,d),(.352,.33,e+.004),(.355,.16,e+.007),(.36,.02,e+.018),(.40,0,e+.07),(.48,0,e+.09),(.56,0,e+.075),(.64,0,e+.10)],.0072,'str3','p_dark',3)
    # 山の上の宝: 大粒のオパール、金の杯
    for i,(x,z,r,n_) in enumerate([(-.09,.080,.030,'o_harl'),(.115,.055,.026,'o_white'),(.275,.075,.024,'o_sea')]):
        g=cabochon(1,.78,.50);ty=[28,24,30][i];M=rotm([1,0,0],ty)@rotm([0,1,0],[20,-30,45][i]);y=surf(x,z)+r*.20;s.mesh(f'cs_op{i}',axisC(g,[0,1,0]).xf(scale=[r]*3) and axisC(g.xf(scale=[r]*3).xf(M=Rw@M,t=tow([x,y,z])),Rw@M@np.array([0,1,0])),n_)
    gb=goblet(.052,.125);x,z=-.27,-.045;s.mesh('cs_gob',gb.xf(M=Rw@rotm([0,0,1],34)@rotm([1,0,0],12),t=tow([x+.02,surf(x,z)-.010,z])),'goldp');return tow,surf
def clasp(s,n,C,r,T=lambda p:p):
    """連の両端の金の留め金"""
    G=[]
    for i,j in ((0,1),(-1,-2)): d=nrm(C[i]-C[j]);d=nrm(d*[1,.0,1]) if abs(d[1])<.6 else d;p=C[i]+d*r*1.55;G+=[sphere(p,r*.62,20,12),tube(np.array([C[i]+d*r*.8,p]),r*.36,12),tube(np.array([p+d*r*.55+r*.62*(np.cos(a)*d+np.sin(a)*nrm(np.cross(d,[0,1,0]))) for a in np.linspace(0,2*np.pi,25)])+d*r*.55,r*.16,8,cap=False)]
    s.mesh(n,flatjoin([Mesh(T(m.P),m.F,None).smooth() for m in G]),'goldp')
def goblet(r,h): return lathe(spline([(.0005,0),(r*.80,0),(r*.82,h*.03),(r*.50,h*.07),(r*.16,h*.14),(r*.13,h*.24),(r*.28,h*.30),(r*.13,h*.36),(r*.20,h*.42),(r*.72,h*.52),(r*.98,h*.70),(r*1.0,h*.88),(r*1.06,h),(r*1.02,h*1.004),(r*.95,h*.88),(r*.92,h*.70),(r*.66,h*.55),(.0005,h*.49)],150),72)
def vase(r,h,k=0): P=[[(.0005,0),(r*.55,0),(r*.58,h*.04),(r*.34,h*.10),(r*.60,h*.22),(r,h*.45),(r*.86,h*.66),(r*.36,h*.82),(r*.34,h*.90),(r*.52,h),(r*.48,h*1.002),(r*.30,h*.90),(.0005,h*.86)],[(.0005,0),(r*.6,0),(r*.9,h*.12),(r,h*.35),(r*.95,h*.62),(r*.6,h*.70),(r*.62,h*.74),(r*.40,h*.86),(r*.10,h*.92),(r*.12,h*.97),(.0005,h)]][k];return lathe(spline(P,160),64)
def shelves(s):
    q=np.random.default_rng(5);G=[];S_=[];PW=[]
    for i,(x,w) in enumerate(AL):
        for j,y in enumerate((.62,1.04,1.42)):
            L=[(-.17,0),(0,1),(.17,2)] if j<2 else [(-.10,1),(.12,0)]
            for dx,k in L:
                c=[x+dx+q.uniform(-.01,.01),y,ZB-.13+q.uniform(-.03,.02)];t=(i+j+k)%3
                m=goblet(q.uniform(.050,.062),q.uniform(.16,.21)) if t==0 else vase(q.uniform(.060,.075),q.uniform(.20,.27),t-1);(G if q.random()<.78 else S_).append(m.xf(t=c))
                if t==0: # 杯に盛った真珠
                    pp=Pile(lambda a,b:.90*m.P[:,1].max()-.4*(a*a+b*b)/.04,lambda a,b,r:np.hypot(a,b)<.043-r);[pp.drop(q.uniform(-.03,.03),q.uniform(-.03,.03),.0072) for _ in range(26)];PW+=[(np.array(p)+c,r) for p,r in zip(pp.P,pp.R)]
    s.mesh('sv_gold',flatjoin(G),'goldp');s.mesh('sv_silver',flatjoin(S_),'silver');s.mesh('sv_pearl',spheres([p for p,_ in PW],[r for _,r in PW],20,12,dnm=DN['p_white']),'p_white')
def urns(s):
    """姫と机のあいだの奥に置く、真珠層を貼った大きな壺"""
    for n,c,r,h,k,mt in (('u1',[1.50,0,-1.80],.150,.74,0,'shell'),):
        m=vase(r,h,k);m.UV=None;s.mesh(n,m.xf(t=c),mt);y=[.10,.82,.985][:3] if k==0 else [.12,.70]
        P=m.P;s.mesh(n+'_au',flatjoin([tube([[c[0]+q*np.cos(a),h*v,c[2]+q*np.sin(a)] for a in np.linspace(0,2*np.pi,73)],.0065,10,cap=False) for v in y for q in [np.hypot(P[:,0],P[:,2])[np.abs(P[:,1]-h*v)<h*.012].max()+.001]]),'goldp' if k==0 else 'silver')
def egg_mesh(r,h,nu=180,nv=120): return grid(nu,nv,lambda U,V:np.stack([r*np.sin(np.pi*V)*(1+.10*np.cos(np.pi*V))*np.cos(2*np.pi*U),-h*np.cos(np.pi*V),-r*np.sin(np.pi*V)*(1+.10*np.cos(np.pi*V))*np.sin(2*np.pi*U)],-1))
def pedestal(s,I):
    """大理石の台座、金の台、卵形の大オパール"""
    pr=[(.0005,0),(.225,0),(.225,.055),(.215,.065),(.190,.070),(.186,.085),(.196,.105),(.184,.125),(.150,.135),(.140,.15),(.136,.50),(.140,.78),(.150,.795),(.178,.815),(.190,.840),(.186,.860),(.205,.866),(.212,.880),(.212,.905),(.0005,.905)]
    DY=.13;pr=[(r_,y_+DY*ss(.15,.78,np.float64(y_))) for r_,y_ in pr];m=lathe_uv(pr,96);a=np.arctan2(m.P[:,2],m.P[:,0]);f=np.where((m.P[:,1]>.149)&(m.P[:,1]<.781+DY),1-.060*np.abs(np.sin(9*a))**.7,1);m.P[:,0]*=f;m.P[:,2]*=f;m=m.split(38);s.mesh('ped',m.xf(t=PED),'marble')
    G=[lathe(spline([(.0005,.905),(.115,.905),(.120,.912),(.104,.924),(.060,.934),(.034,.952),(.030,.972),(.050,.985),(.040,1.000),(.066,1.016),(.078,1.030),(.070,1.034),(.0005,1.020)],120),72)];r,h=.118,.156;y0=1.030+h-.014;c=PED+[0,y0+DY,0]
    for k in range(6):       # 花弁の爪が卵を支える
        a=2*np.pi*(k+.5+.25)/6;u=np.array([np.cos(a),0,np.sin(a)]);v=np.array([-u[2],0,u[0]]);t=np.linspace(0,1,24);th=np.pi*(.10+.36*t);R=r*np.sin(th)*(1+.10*np.cos(th))+.0045+.012*t**6;Y=y0-h*np.cos(th);wd=.022*np.sin(np.pi*np.clip(.18+.80*t,0,1))**.8+.0015
        G.append(grid(8,23,lambda U,V:(lambda i:u*(R[i]+.0030*(1-(2*U-1)**2))[...,None]+v*((U-.5)*2*wd[i])[...,None]+np.array([0,1,0])*Y[i][...,None])(np.rint(V*23).astype(int))));G.append(sphere(u*(R[-1]+.002)+[0,Y[-1]+.004,0],.0062,18,12))
        b=a+np.pi/6;u=np.array([np.cos(b),0,np.sin(b)]);G.append(tube(spline([u*.110+[0,.918,0],u*.128+[0,.935,0],u*.120+[0,.965,0],u*.095+[0,.972,0],u*.080+[0,.955,0]],30),np.linspace(.0045,.0025,30),10))
    s.mesh('ped_au',flatjoin(G).xf(t=PED+[0,DY,0]),'goldp');s.mesh('ped_pearl',spheres([PED+[.150*np.cos(a),.905+.0085+DY,.150*np.sin(a)] for a in np.linspace(0,2*np.pi,54,endpoint=False)],[.0083]*54,36,22,dnm=DN['p_white']),'p_white')
    m=egg_mesh(r,h);m.N=m.N*np.sign((m.N*m.P).sum(1).mean());m.C=m.N.copy();s.mesh('egg',m.xf(t=c),'egg');I['egg']=c;I['eggr']=(r,h)
def cushion_tray(s,I):
    """石の台、ビロードの座布団、オパール7石、指輪"""
    y=.80;pr=[(.0005,0),(.200,0),(.200,.05),(.180,.065),(.150,.085),(.120,.105),(.115,.13),(.112,.62),(.125,.66),(.165,.70),(.235,.735),(.290,.755),(.300,.765),(.300,y-.006),(.294,y),(.0005,y)];m=lathe_uv(pr,96).split(35);s.mesh('plinth',m.xf(t=PL),'marble');s.mesh('pl_au',flatjoin([tube([[.301*np.cos(a),.782,.301*np.sin(a)] for a in np.linspace(0,2*np.pi,121)],.006,10,cap=False)]).xf(t=PL),'goldp')
    c=PL+[-.045,y,.070];yaw=-14;M0=rotm([0,1,0],yaw);w,d=.118,.088;ST=[('o_black',(-.055,.034),.0215,30,(1,.74)),('o_white',(.004,.000),.0235,-15,(1,.78)),('o_harl',(.060,.036),.0190,-35,(1,.86)),('o_sea',(-.060,-.026),.0170,10,(1,.80)),('o_pin',(.062,-.022),.0160,60,(1,.72)),('o_black',(.003,.058),.0130,80,(1,.70)),('o_harl',(.010,-.052),.0130,5,(1,.75))]
    def H(X,Z):
        h=.030*(1-np.abs(X/w)**4)*(1-np.abs(Z/d)**4)+.0010*np.sin(28*X+9*Z)
        for n,p,r,_,_2 in ST: e=np.hypot(X-p[0],Z-p[1]);h=h-r*.20*np.exp(-(e/(r*.95))**2)+r*.05*np.exp(-((e-r*1.6)/(r*.6))**2)
        return h
    
    def cu(U,V): a,b=U*2-1,V*2-1;k=(np.abs(a)**7+np.abs(b)**7)**(1/7);k=np.where(k>0,np.maximum(np.abs(a),np.abs(b))/np.maximum(k,1e-9),1);x,z=a*k*w,b*k*d;return np.stack([x,.012+H(x,z),z],-1)
    m=grid(420,320,cu)
    if m.N[:,1].mean()<0: m.F=m.F[:,::-1];m.N=-m.N
    s.mesh('cush',m.xf(M=M0,t=c),'velvet');P=[];
    for t in np.linspace(0,2*np.pi,201): x,z=np.cos(t),np.sin(t);k=(abs(x)**7+abs(z)**7)**(-1/7);P.append([x*k*w,.012,z*k*d])
    P=np.array(P);G=[tube(P,.0052,12,cap=False)];tw=[tube(P+np.stack([.0045*np.cos(np.linspace(0,2*np.pi*70,201*1)+f),.0045*np.sin(np.linspace(0,2*np.pi*70,201)+f),0*P[:,0]],1),.0022,6,cap=False) for f in (0,)];s.mesh('tr_rim',flatjoin(G).xf(M=M0,t=c),'goldp');s.mesh('tr_base',rounded_box([0,.006,0],[w*.97,.006,d*.97],.004).xf(M=M0,t=c),'goldp');I['tray']=c;I['trayM']=M0
    for i,(n,p,r,rt,(a,b)) in enumerate(ST):
        g=cabochon(a,b,.46);q=np.random.default_rng(40+i);tl=rotm([1,0,0],q.uniform(6,14))@rotm([0,0,1],q.uniform(-5,5))@rotm([0,1,0],rt);v=g.P*r@tl.T;lo=v[v[:,1]<0];y=np.max(H(lo[:,0]+p[0],lo[:,2]+p[1])-lo[:,1])-.0006*1;y=min(y,H(np.array(p[0]),np.array(p[1]))+r*.26)   # 座布団に少し沈める
        s.mesh(f'tr_op{i}',axisC(g.xf(scale=[r]*3).xf(M=M0@tl,t=c+M0@np.array([p[0],.012+y,p[1]])),M0@tl@np.array([0,1,0])),n)
    pth=spline([(-.104,0,.076),(-.099,0,.046),(-.096,0,.010),(-.097,0,-.026),(-.086,0,-.057),(-.052,0,-.074),(.0,0,-.079),(.050,0,-.075),(.086,0,-.058),(.099,0,-.026),(.097,0,.010),(.100,0,.042),(.088,0,.068),(.060,0,.076),(.034,0,.068)],1200);r=.0036;pth[:,1]=.012+H(pth[:,0],pth[:,2])+r*.72;C_,Rs=strand(pth,r,1.02,.02,9);clasp(s,'tr_cl',C_,r,lambda p:p@M0.T+c);s.mesh('tr_str',spheres(C_@M0.T+c,Rs,40,24,seed=9,dnm=DN['p_white']),'p_white')
def valve(R,H,seed,o=0.,v0=0.,v1=1.,nu=360,nv=110,rag=0.):
    """二枚貝の殻1枚(黒蝶貝の形): まっすぐな蝶番の線、その両端の耳、片側のくびれ、丸い腹。殻頂から縁へ広がる成長線にそった曲面。C に真珠層の板厚(nm)"""
    q=np.random.default_rng(seed);ph=q.uniform(0,6.28,6);cir=lambda n,k:np.convolve(np.tile(np.interp(np.linspace(0,1,2401),np.linspace(0,1,n+1),np.r_[(z:=q.normal(size=n)),z[:1]])[:-1],3),np.ones(k)/k,'same')[2400:4801];st=cir(240,41);rg=(np.abs(cir(70,45))*.9+np.abs(cir(26,121))*1.6+.25*np.abs(cir(260,7)))*rag;off=o if callable(o) else (lambda V:o)
    def f(U,V):
        V=v0+(v1-v0)*V;a=2*np.pi*U;w=np.angle(np.exp(1j*a));g=lambda c,s:np.exp(-((w-c)/s)**2);s,k=np.interp(U%1,np.linspace(0,1,2401),st),np.interp(U%1,np.linspace(0,1,2401),rg)
        e=1+.085*(g(.70,.15)+g(-.70,.15))-.050*g(1.14,.17)-.022*g(-1.20,.20)+.035*np.cos(a-np.pi)**8*(np.cos(a)<0)+.010*np.sin(3*a+ph[0])+.007*np.sin(7*a+ph[1])+.004*np.sin(17*a+ph[2])*V**4+.003*np.sin(31*a+ph[3])*V**6+k*V**8
        x=R*V*np.sin(a)*e;z=.70*R*V-R*V*np.cos(a)*e;z0=-.10*R;z=z0+np.logaddexp(0,(z-z0)/(.012*R))*(.012*R);b=ss(z0,z0+.60*R,z)**.75
        y=-H*(1-V**2.3)*b+(.00045*s*V+.0016*np.sin(9*a+ph[4]+3*V)*V**7+.0012*np.sin(3*a+ph[5])*V**3)*ss(z0,z0+.25*R,z);return np.stack([x,y-off(V),z],-1)
    m=grid(nu,nv,f);U,V=m.UV[:,0],v0+(v1-v0)*m.UV[:,1];s=np.interp(U,np.linspace(0,1,2401),st);d=372*(1+.034*s*V+.050*np.sin(5.2*V+1.3*np.sin(2*np.pi*U)+seed)+.085*V**5);m.C=np.repeat(d[:,None],3,1);return m
def big_shell(s,I):
    """開いた黒蝶貝: まっすぐな蝶番でつながった2枚の殻。内側は銀白の真珠層、縁は暗い角質、その外に成長の層が重なってはみ出す"""
    from scipy.interpolate import LinearNDInterpolator as LI
    R=.071;H=.020;c=PL+[.055,.80,-.165];Y=rotm([0,1,0],-16);out=lambda V:.0030-.0014*V**6;b0=valve(R,H,3,out).xf(M=rotm([1,0,0],-5));yb=-b0.P[:,1].min()-.0004;m=s.mat;m('crust',type='princ',lch=(.30,.036,85),rough=.62,f0=.04);m('crust2',type='princ',lch=(.215,.026,200),rough=.26,f0=.055);m('crust3',type='princ',lch=(.43,.045,82),rough=.60,f0=.04)
    lo=lambda m:m.xf(M=rotm([1,0,0],-5)).xf(M=Y,t=c+[0,yb,0]);hz=-.10*R;up=lambda m:m.xf(t=[0,0,-hz]).xf(M=rotm([0,0,1],180)).xf(M=rotm([1,0,0],-80)).xf(t=[0,.0012,hz-.0006]).xf(M=rotm([1,0,0],-5)).xf(M=Y,t=c+[0,yb,0])
    for n,T,sd in (('lo',lo,3),('up',up,8)):
        def put(k,mt,mat,C=False): mt.C=mt.C if C else None;s.mesh(f'sh_{n}_{k}',T(mt),mat)
        put('in',valve(R,H,sd,0,0,.93),'shell_in',True);put('lip',valve(R,H,sd,0,.93,1.,360,12),'crust2');put('out',valve(R,H,sd,out),'crust');e=valve(R,H,sd,.0008,.999,1.,360,1).P[1::2];put('rim',tube(np.concatenate([e,e[1:3]]),.0009,10,cap=False),'crust2')
        for j,(k,mt) in enumerate(((1.004,'crust3'),(1.014,'crust'),(1.024,'crust3'))): put(f'fr{j}',valve(R*k,H,sd,.0014+.0010*j,.80,1.,900,10,rag=.040+.010*j),mt)
    t=np.linspace(-1,1,60);q=np.random.default_rng(4);s.mesh('sh_lig',lo(tube(np.stack([t*R*.60,.0004+0*t,hz-.0004+0*t],1),.0026*(1-.55*np.abs(t)**3)*(1+.06*np.convolve(q.normal(size=60),np.ones(5)/5,'same')),14)),'crust2')
    W=lo(valve(R,H,3)).P;F=LI(W[:,[0,2]],W[:,1]);G=lambda x,z:float(F(x,z)) if np.isfinite(F(x,z)) else 9.;pp=Pile(G,lambda a,b,r:G(a,b)<5,rmax=.010);q0=c+Y@np.array([0,0,.055]);[pp.drop(q0[0]+x,q0[2]+z,r) for x,z,r in ((.004,.000,.0092),(-.020,.004,.0068),(.024,.010,.0060),(-.006,.022,.0056),(.012,.024,.0050))];K=['p_dark','p_white','p_gold','p_rose','p_green']
    for i,(p,r) in enumerate(zip(pp.P,pp.R)): s.mesh(f'sh_p{i}',spheres([np.array(p)],[r],72,46,dnm=DN[K[i]]),K[i])
    I['shell']=c+[0,.03,0]
def build(s):
    materials(s);I={};shell_room(s);windows(s);shelves(s);urns(s);pedestal(s,I);cushion_tray(s,I);big_shell(s,I);I['ch']=chest(s)
    candelabra(s,'cbL',[NX-.50,.124,ZB+.02],5,.56,R=.125,cl=.11,dim=.55);candelabra(s,'cbR',[NX+.50,.124,ZB+.02],5,.56,R=.125,cl=.11,dim=.55);candelabra(s,'cbP',PL+[.180,.80,.060],3,.24,R=.085,cl=.085,wax=.0095)
    return I
