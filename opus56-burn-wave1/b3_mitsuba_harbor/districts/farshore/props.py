"""遠岸の小物と付属部品(複製元)。どれも原点=足元、正面 -Y。"""
from common import *
P=G.pick
def woodpile(m,M,w=2.2,h=1.1,l=.5,rng=None,roof=True):
    rng=rng or np.random.default_rng(1);z=.10;k=0
    while z<h:
        for x in np.arange(-w/2+.09+(k%2)*.09,w/2-.05,.185): r=rng.uniform(.07,.095);m.cyl(xf(np.array([x,-l/2+rng.uniform(-.04,.04),z]),M),xf(np.array([x,l/2,z]),M),r,P(rng,['wood_light','wood_mid','wood_mid']),n=6)
        z+=.165;k+=1
    for s in(-1,1): m.box((s*(w/2+.05),0,h/2),(.08,l,h+.1),'wood_dark',M=M)
    if roof: m.box((0,-.05,h+.12),(w+.4,l+.4,.06),'wood_dark',M=M@rotx(-7))
def barrel(m,M,h=.85,r=.30):
    m.lathe([(r*.82,0),(r*.96,h*.25),(r,h*.5),(r*.96,h*.75),(r*.82,h)],10,'wood_mid',M=M)
    for z in(.14,.34,.66,.86): m.lathe([(r*(.90+.10*np.sin(np.pi*z)),h*z-.02),(r*(.92+.11*np.sin(np.pi*z)),h*z),(r*(.90+.10*np.sin(np.pi*z)),h*z+.02)],10,'iron',M=M,caps=False)
def crate(m,M,s=.7,rng=None):
    m.box((0,0,s*.4),(s,s*.8,s*.8),'wood_light',M=M)
    for x in(-1,1): m.box((x*s*.44,0,s*.4),(.06,s*.84,s*.84),'wood_mid',M=M)
def ladder(m,p0,p1,w=.42):
    p0=np.array(p0,float);p1=np.array(p1,float);d=p1-p0;x=nrm(np.cross(d,[0,0,1.]))*w/2
    for s in(-1,1): m.cyl(p0+s*x,p1+s*x,.028,'wood_mid',n=5)
    for t in np.linspace(.06,.95,int(np.linalg.norm(d)/.32)): m.cyl(p0+d*t-x,p0+d*t+x,.016,'wood_light',n=4,caps=False)
def fence(m,a,b,h=.95,mat='trim_white',step=.22,gate=None):
    a=np.array(a,float);b=np.array(b,float);L=np.linalg.norm(b-a);n=int(L/step);t=(b-a)/L;yaw=np.degrees(np.arctan2(t[1],t[0]))
    for z in(.28,.72): m.box((0,0,0),(L,.035,.07),mat,M=trans(*((a+b)/2+[0,0,h*z]))@rotz(yaw)@roty(-np.degrees(np.arcsin(t[2]))))
    for i in range(n+1):
        if gate and gate[0]<i/n<gate[1]: continue
        m.box((0,0,h/2),(.09 if i%8 else .13,.03 if i%8 else .13,h if i%8 else h*1.15),mat,M=trans(*(a+t*L*i/n))@rotz(yaw))
def balcony(c,x,z,w=2.4,d=1.0,mat=None):
    m=c.m;mat=mat or c_trim(c);m.box((x,-d/2,z),(w,d,.10),mat)
    for s in(-1,1): m.sweep([(x+s*w*.4,0,z-.75),(x+s*w*.4,-d*.45,z-.45),(x+s*w*.4,-d*.9,z-.05)],[(-.05,-.05),(.05,-.05),(.05,.05),(-.05,.05)],mat,smooth=False)
    m.box((x,-d+.04,z+.95),(w,.07,.07),mat);n=int(w/.16)
    for i in range(n+1): m.box((x-w/2+w*i/n,-d+.04,z+.5),(.035,.035,.9),mat)
    for s in(-1,1):
        m.box((x+s*w/2,-d/2,z+.95),(.07,d,.07),mat)
        for y in np.arange(.16,d,.16): m.box((x+s*w/2,-y,z+.5),(.035,.035,.9),mat)
def c_trim(c): return getattr(c,'trim','trim_white')
def garland(c,p,q,sag=.25,n=9,spd='candle',L=150.):
    """小さな灯りの連なり"""
    pts=catenary(p,q,sag,n*2+1);c.m.tube(pts,.012,'iron',n=3,caps=False);g=MB()
    for a in pts[1::2]: g.sphere(a-[0,0,.07],(.05,.05,.07),'x',5,3)
    c.g+=1;c.L.append(LM(g,spd=spd,L=L,p=.85,group=c.g))
def hoist(c,info,x=0.):
    """倉庫の破風の荷揚げ滑車"""
    m=c.m;z=info['ridge']-.9;m.box((x,-.75,z),(.20,1.9,.24),'wood_dark');m.cyl((x-.05,-1.5,z-.28),(x+.05,-1.5,z-.28),.16,'iron',n=10);m.cyl((x,-1.52,z-.3),(x,-1.52,1.9),.018,'rope',n=4);m.cyl((x,-1.52,1.9),(x,-1.52,1.62),.05,'iron',n=5)
    m.box((x,-1.52,1.22),(.8,.7,.62),'sailcloth',bevel=.14);m.box((x,-1.52,1.22),(.82,.05,.64),'rope')
    zz=info['H']
    for k in range(1,int(info['H']//2.8)): m.box((x,-.05,.35+2.8*k+1.1),(1.5,.08,2.0),'door_green');[m.box((x+s*.36,-.11,.35+2.8*k+1.1),(.62,.05,1.8),'vplank_tar') for s in(-1,1)]
def outside_stair(c,info,side=1):
    m=c.m;w=info['w'];n=14;x=side*(w/2+.55)
    for i in range(n): m.box((x,1.+i*.27,.35+.20*(i+1)-.03),(1.0,.30,.06),'wood_dark')
    for s in(-.48,.48): m.sweep([(x+s,.9,.2),(x+s,1.+n*.27,.35+n*.20)],[(-.03,-.1),(.03,-.1),(.03,.1),(-.03,.1)],'wood_dark',smooth=False)
    zt=.35+n*.2;y=1.+n*.27;m.box((x,y+.6,zt-.03),(1.0,1.3,.08),'wood_dark');[m.cyl((x+side*.45,yy,-1.),(x+side*.45,yy,zt+1.),.05,'wood_dark',n=5) for yy in(y+.05,y+1.2)];m.box((x+side*.45,y+.62,zt+.95),(.06,1.3,.07),'wood_dark');m.sweep([(x+side*.45,1.,1.25),(x+side*.45,y,zt+.95)],[(-.03,-.03),(.03,-.03),(.03,.03),(-.03,.03)],'wood_dark',smooth=False)
def leanto(c,info,side=1,mat='farshore_shed'):
    m=c.m;w=info['w'];d=info['d'];x0=side*w/2;W=2.4;D=min(4.5,d*.6);y0=d-D-.4;q=[(x0,y0),(x0+side*W,y0),(x0+side*W,y0+D),(x0,y0+D)];m.box((x0+side*W/2,y0+D/2,.2),(W,D,4.),mat);G.slab(m,np.array([(x0,y0-.25,3.4),(x0+side*(W+.35),y0-.25,2.25),(x0+side*(W+.35),y0+D+.25,2.25),(x0,y0+D+.25,3.4)][::side]),.10,'shingle','wood_dark');xd=x0+side*W/2;m.box((xd,y0-.03,1.12),(1.30,.06,2.04),'wood_light');m.box((xd,y0-.07,1.08),(1.06,.05,1.86),'plank_brown');[m.box((xd,y0-.11,z),(1.02,.04,.12),'wood_light') for z in(.42,1.74)];m.box((0,0,0),(1.62,.04,.11),'wood_light',M=trans(xd,y0-.11,1.08)@roty(52));woodpile(m,trans(xd-side*.90,y0-.30,0),w=.62,h=1.05,rng=np.random.default_rng(5))   # 焦げ茶の板目・筋交いの戸・薪(監査E2-209: 黒い穴に見えた)
def sign(c,x,z,rng):
    m=c.m;m.cyl((x,0,z),(x,-1.0,z),.025,'iron',n=5);m.cyl((x,0,z+.4),(x,-.8,z),.015,'iron',n=4);k=rng.integers(3);mt=P(rng,['gold_paint','door_red','door_blue','door_green']);
    if k==0: m.box((x,-.62,z-.36),(.05,.62,.5),mt,bevel=.02)
    elif k==1: m.lathe([(.0,-.03),(.3,-.03),(.3,.03),(0,.03)],14,mt,M=trans(x,-.62,z-.38)@roty(90))
    else: m.box((x,-.62,z-.34),(.05,.55,.36),mt);m.box((x,-.62,z-.6),(.05,.3,.2),'gold_paint')
def nets_on_wall(c,x,y0,y1,z):
    m=c.m;Y=np.linspace(y0,y1,9);V=np.stack([np.stack([np.full(9,x+.08*np.sign(x)),Y,z-.25*np.sin(np.linspace(0,np.pi*2,9))**2],-1),np.stack([np.full(9,x+.2*np.sign(x)),Y,z-1.1-.35*np.sin(np.linspace(0,np.pi*3,9))**2],-1)],0);V=V if x<0 else V[::-1];m.grid(V,'farshore_net',smooth=False)
    for y in Y[::2]: m.sphere((x+.2*np.sign(x),y,z-1.2),.09,'berry',6,4)
def extras(kinds,rng):
    def f(c,info):
        c.trim=info['st']['trim'];w,d,Hh=info['w'],info['d'],info['H'];m=c.m
        for k in kinds:
            s=1 if rng.random()<.5 else -1
            if k=='wood': woodpile(m,trans(s*(w/2+.36),d*.55,0)@rotz(90*s),w=min(3.2,d*.4),h=1.3,rng=rng)
            elif k=='wood_front': woodpile(m,trans(s*(w/2-1.0),-.35,0),w=1.5,h=.9,rng=rng)
            elif k=='barrels':
                for i in range(rng.integers(2,5)): barrel(m,trans(s*(w/2-.4-i*.62),-.5-.25*(i%2),0)@scale(rng.uniform(.85,1.1)))
            elif k=='crates':
                for i in range(rng.integers(3,6)): crate(m,trans(-s*(w/2-.5-.72*(i%3)),-.6,.56*(i//3))@rotz(rng.normal(0,8)),s=.68)
            elif k=='ladder': ladder(m,(s*(w/2+1.),d*.35,0),(s*(w/2+.12),d*.35,min(Hh,4.8)))
            elif k=='balcony': balcony(c,0,.35+2.9+.05,w=min(w*.6,3.4))
            elif k=='stair': outside_stair(c,info,s)
            elif k=='leanto': leanto(c,info,s)
            elif k=='sign': sign(c,s*w*.36,3.0,rng)
            elif k=='hoist': hoist(c,info)
            elif k=='nets': nets_on_wall(c,s*(w/2),d*.15,d*.75,2.3)
            elif k=='garland': garland(c,(-w/2,-.45,Hh-.35),(w/2,-.45,Hh-.35),.22,max(6,int(w)))
            elif k=='fence':
                fence(m,(-w/2-1.2,-1.6,0),(w/2+1.2,-1.6,0),gate=(.42,.58));fence(m,(-w/2-1.2,-1.6,0),(-w/2-1.2,d*.4,0));fence(m,(w/2+1.2,-1.6,0),(w/2+1.2,d*.4,0))
            elif k=='heap':   # 掻き寄せた雪の山
                for i in range(3): m.sphere((s*(w/2-.6)-s*i*.8,-1.1,-.05),(rng.uniform(.5,.8),rng.uniform(.4,.6),rng.uniform(.35,.7)),'snow_fine',9,6)
            elif k=='sled':
                A=trans(-s*(w/2-.8),-.75,0)@rotz(rng.uniform(-30,30));[m.sweep(xf(np.array([(sx*.22,-.6,.22),(sx*.22,-.5,.05),(sx*.22,0,.03),(sx*.22,.55,.03)]),A),[(-.02,-.02),(.02,-.02),(.02,.02),(-.02,.02)],'iron',smooth=False) for sx in(-1,1)];[m.box((0,y,.24),(.52,.10,.03),'door_red',M=A) for y in(-.4,-.2,0,.2,.4)]
            elif k=='bench': m.box((-s*w*.22,-.32,.42),(1.4,.36,.06),'wood_mid');[m.box((-s*w*.22+t*.55,-.32,.2),(.08,.32,.42),'wood_dark') for t in(-1,1)]
            elif k=='porch':
                for x in np.linspace(-w*.42,w*.42,4): m.box((x,-1.5,1.45),(.14,.14,2.9),c.trim)
                G.slab(m,np.array([(-w*.46,-1.85,2.75),(w*.46,-1.85,2.75),(w*.46,.05,3.35),(-w*.46,.05,3.35)]),.10,info['st']['roof'],c.trim);m.box((0,-.85,-.05),(w*.92,1.8,.5),'wood_mid')
            elif k=='wheel':   # 水車
                A=trans(w/2+.75,d*.5,1.1)@roty(90);R=2.1
                for z in(-.45,.45): m.lathe([(R-.16,z-.04),(R,z-.04),(R,z+.04),(R-.16,z+.04),(R-.16,z-.04)],24,'wood_wet',M=A,caps=False,smooth=False)
                for i in range(12): t=i*np.pi/6;m.box((0,0,0),(.05,.5,.95),'wood_wet',M=A@rotz(np.degrees(t))@trans(R-.1,0,0));[m.box((R/2,0,z),(R,.09,.09),'wood_dark',M=A@rotz(np.degrees(t))) for z in(-.4,.4)]
                m.cyl((w/2,d*.5,1.1),(w/2+1.4,d*.5,1.1),.14,'wood_dark',n=8);m.box((w/2+.75,d*.5+2.2,3.25),(1.0,5.,.12),'wood_wet');[m.box((w/2+.75+e*.5,d*.5+2.2,3.45),(.08,5.,.45),'wood_wet') for e in(-1,1)];[m.box((w/2+.75,d*.5+yy,1.),(.9,.14,4.4),'wood_dark') for yy in(2.6,4.4)]
            elif k=='bellcote':
                y=d*.5;z=info['ridge'];m.box((0,y,z+.35),(1.3,1.3,1.4),c.trim);[m.box((sx*.52,y+sy*.52,z+1.7),(.14,.14,1.5),c.trim) for sx in(-1,1) for sy in(-1,1)];m.lathe([(.05,z+1.9),(.20,z+1.8),(.26,z+1.45),(.34,z+1.3)],10,'brass',M=trans(0,y,0));m.lathe([(1.15,z+2.4),(.75,z+2.9),(.25,z+3.7),(.05,z+4.8),(.0,z+5.2)],4,info['st']['roof'],M=trans(0,y,0)@rotz(45),smooth=False)
    return f
LAMP_L=360.
def lamp_post(h=3.6,double=False,spd='gas',L=LAMP_L,r=.11,base=.6):
    m=MB(3);m.lathe([(.22,-base),(.22,.1),(.14,.18),(.10,.55),(.07,.62),(.06,h-.5),(.09,h-.45),(.05,h-.38)],8,'iron');li=[]
    arms=[(-.45,0),(.45,0)] if double else [(0,0)]
    if double: m.tube([(-.45,0,h-.1),(-.35,0,h+.12),(0,0,h-.35),(.35,0,h+.12),(.45,0,h-.1)],.03,'iron',n=5)
    for x,y in arms:
        A=trans(x,y,h-.4 if not double else h-.55);m.lathe([(.05,0),(.13,.05),(.13,.09)],6,'iron',M=A);m.lathe([(.20,.50),(.21,.54),(.08,.70),(.03,.74),(.03,.84),(0,.86)],6,'iron',M=A);[m.cyl(xf(np.array([.12*np.cos(a),.12*np.sin(a),.08]),A),xf(np.array([.185*np.cos(a),.185*np.sin(a),.51]),A),.012,'iron',n=3) for a in np.arange(6)*np.pi/3]
        g=MB();g.lathe([(r*.75,.12),(r*1.25,.45)],6,'x',M=A,smooth=False);li.append(LM(g,spd=spd,L=L,group=1))
        m.lathe([(.20,.545),(.17,.62),(.06,.74),(0,.79)],8,'snow_fine',M=A)
    return m,li
def clutter(rng):
    """裏庭の小物のひとまとまり(3〜5m 四方)"""
    m=MB(int(rng.integers(1e9)));ks=rng.permutation(9)[:rng.integers(3,6)]
    for i,k in enumerate(ks):
        a=i*2*np.pi/len(ks)+rng.uniform(-.3,.3);x,y=1.7*np.cos(a),1.5*np.sin(a);A=trans(x,y,-.05)@rotz(rng.uniform(0,360))
        if k==0: woodpile(m,A,w=rng.uniform(1.6,3),h=rng.uniform(.8,1.4),rng=rng)
        elif k==1: [barrel(m,A@trans(.65*j,.2*(j%2),0)) for j in range(3)]
        elif k==2: [crate(m,A@trans(.75*(j%2),.0,.56*(j//2))@rotz(rng.normal(0,9))) for j in range(3)]
        elif k==3: m.lathe([(1.0,0),(1.15,.5),(.95,1.2),(.45,1.9),(.05,2.3)],12,'hay',M=A);m.cyl(xf(np.zeros(3),A),xf(np.array([0,0,2.7]),A),.04,'wood_dark',n=5)
        elif k==4:   # 物干し
            for s in(-1,1): m.box((s*1.6,0,1.),(.09,.09,2.1),'wood_dark',M=A)
            m.cyl(xf(np.array([-1.6,0,1.9]),A),xf(np.array([1.6,0,1.9]),A),.012,'rope',n=3)
            for j,xx in enumerate(np.arange(-1.3,1.4,.5)):
                w=.19;V=np.array([[(xx-w,.0,1.9),(xx-w,.04,1.45),(xx-w,.10,1.05)],[(xx,.03,1.9),(xx,-.03,1.45),(xx,.02,1.0)],[(xx+w,0,1.9),(xx+w,.05,1.45),(xx+w,.0,1.05)]]);mt=P(rng,['cloth_red','cloth_blue','cloth_cream','cloth_cream']);m.grid(V,mt,M=A,smooth=False);m.grid(V[::-1]+[0,.012,0],mt,M=A,smooth=False)
        elif k==5:   # 伏せた小舟
            boat(m,A@trans(0,0,.72)@rotx(180),L=3.4,flip=True)
        elif k==6: [m.sphere((0,0,z),r,'snow_fine',9,7,M=A) for z,r in((.35,.42),(.95,.30),(1.40,.21))];m.cyl(xf(np.array([0,0,1.55]),A),xf(np.array([0,0,1.85]),A),.14,'timber_tar',n=8);m.cyl(xf(np.array([0,-.2,1.4]),A),xf(np.array([0,-.42,1.38]),A),.03,'canvas_red',r1=.005,n=5);[m.cyl(xf(np.array([s*.28,0,1.0]),A),xf(np.array([s*.75,-.1,1.35]),A),.018,'bark',n=4) for s in(-1,1)]
        elif k==7: m.box((0,0,.8),(1.8,1.5,1.9),'vplank_red',M=A);G.slab(m,xf(np.array([(-1.1,-1.0,1.65),(1.1,-1.0,1.65),(1.1,.95,2.4),(-1.1,.95,2.4)]),A),.07,'shingle','wood_dark');m.box((.3,-.77,.75),(.7,.05,1.5),'wood_mid',M=A)
        else:        # 荷車
            m.box((0,0,.75),(1.2,2.2,.08),'wood_mid',M=A);[m.box((s*.6,0,.98),(.05,2.2,.4),'wood_mid',M=A) for s in(-1,1)]
            for s in(-1,1): m.lathe([(.42,-.04),(.5,-.04),(.5,.04),(.42,.04),(.42,-.04)],14,'wood_dark',M=A@trans(s*.72,.1,.48)@roty(90),caps=False,smooth=False);[m.box((0,0,0),(.05,.86,.05),'wood_dark',M=A@trans(s*.72,.1,.48)@roty(90)@rotz(t)) for t in(0,45,90,135)]
            m.sweep(xf(np.array([(.35,-1.1,.7),(.35,-2.6,.35)]),A),[(-.04,-.04),(.04,-.04),(.04,.04),(-.04,.04)],'wood_mid',smooth=False);m.sweep(xf(np.array([(-.35,-1.1,.7),(-.35,-2.6,.35)]),A),[(-.04,-.04),(.04,-.04),(.04,.04),(-.04,.04)],'wood_mid',smooth=False)
    return snowed(m,.14,.11,exclude=('rope',))
def hull_grid(L=4.,B=1.4,Hh=.6,sheer=.25,n=15,k=7,transom=.55,keel=0.,flare=.25,bow_rake=.12):
    """舟形の外板格子 (n(長さ), k(左舷→竜骨→右舷 の半分))。+Y が船首。戻り 右舷側の点列 V[i,j]: j=0 竜骨 → k-1 舷縁"""
    t=np.linspace(0,1,n);y=(t-.5)*L;b=B/2*np.clip(np.where(t<.45,transom+(1-transom)*np.sin(np.clip(t/.45,0,1)*np.pi/2),np.cos(np.clip((t-.45)/.55,0,1)*np.pi/2)**.72),.0,1);top=Hh+sheer*((t-.40)*1.6)**2;s=np.linspace(0,1,k);V=np.zeros((n,k,3))
    for j in range(k): f=np.sin(s[j]*np.pi/2)**(.62+.35*t);V[:,j,0]=b*f*(1-flare*(1-s[j])*.0);V[:,j,1]=y+bow_rake*L*np.clip((t-.6)/.4,0,1)**2*(s[j]);V[:,j,2]=-keel+(top+keel)*(1-np.cos(s[j]*np.pi/2))**.9+Hh*.55*np.clip((t-.86)/.14,0,1)**2*(1-s[j])
    return V
def boat(m,M,L=4.,mat='hull_white',flip=False,inner=True,oars=True,B=None):
    B=B or L*.36;V=hull_grid(L,B,L*.15,L*.05);n,k=V.shape[:2];R=V;Lf=V*[-1,1,1];full=np.concatenate([Lf[:,::-1],R[:,1:]],1);m.grid(full[:,::-1],mat,M=M);inn=full*[.94,.97,1]+[0,0,.03];m.grid(inn,'wood_mid',M=M)
    m.poly(xf(np.concatenate([full[0][::-1]]),M),mat);rim=np.concatenate([full[:,0],full[::-1,-1]]);m.tube(xf(rim,M),.035,'wood_light',n=5)
    if not flip:
        for t in(-.22,.02,.24): b=min(np.interp(y_,V[:,-1,1],[np.interp(L*.09-.02,V[i,:,2],V[i,:,0]) for i in range(n)]) for y_ in(t*L-.11,t*L+.11));m.box((0,t*L,L*.09),(2*b*.965,.22,.04),'wood_light',M=M)   # 座板は外板の内側に収める
        if oars: [m.cyl(xf(np.array([s*.15,-L*.32,L*.09+.038]),M),xf(np.array([s*.22,L*.34,L*.09+.038]),M),.022,'wood_light',n=5) for s in(-1,1)]
