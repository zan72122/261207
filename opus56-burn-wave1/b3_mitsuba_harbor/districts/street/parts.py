"""street の小道具(複製元)。原点=足元、単位m"""
import numpy as np
from core.mb import *
from core import out as O, snow as S, native as nt, grammar as G
LQ,LM,LS=O.Out.light_quad,O.Out.light_mesh,O.Out.light_sphere
def circ(n,r=1.,a0=0.): a=np.linspace(0,2*np.pi,n+1)[:-1]+a0;return np.stack([r*np.cos(a),r*np.sin(a)],-1)
def flip(m):
    m=m.build() if hasattr(m,'build') else m;m=dict(m);m['F']=m['F'][:,::-1].copy();m['N']=-m['N'];return m
def snowed(m,depth=.10,res=.03,seed=1,**k):
    b=m.build();c=S.cap(b,depth=depth,res=res,seed=seed,**k);f=MB();f.add(b);f.add(c);return f.build()
def ico(c,r):
    t=(1+5**.5)/2;V=nrm(np.array([(-1,t,0),(1,t,0),(-1,-t,0),(1,-t,0),(0,-1,t),(0,1,t),(0,-1,-t),(0,1,-t),(t,0,-1),(t,0,1),(-t,0,-1),(-t,0,1)],float))
    F=np.array([(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]);return V*r+np.asarray(c),F
def bulbs(P,r=.028):
    m=MB(1)
    for p in P: V,F=ico(p,r);m.raw(V,F,'x')
    return m.build()
# ---------------------------------------------------------------- 街灯
def lamp(L=600.,r=.13,arm=1.05,hz=3.15,seed=1,wreath=True):
    """鋳鉄の装飾街灯。柱は原点、+X へ腕を伸ばし (arm,0,hz) に火屋の中心"""
    m=MB(seed);I='iron'
    m.lathe([(.19,-.35),(.19,.10),(.175,.14),(.175,.20),(.15,.23),(.135,.42),(.15,.45),(.15,.49),(.10,.56),(.075,.66),(.082,.70),(.082,.74),(.06,.80)],16,I)
    # 縦溝つきの柱
    a=np.linspace(0,2*np.pi,33)[:-1];rr=.052*(1+.10*np.cos(a*8));sec=np.stack([rr*np.cos(a),rr*np.sin(a)],-1);z=np.array([.78,1.6,2.6,3.05]);m.sweep(np.stack([0*z,0*z,z],-1),sec,I,scl=np.array([1.,.92,.80,.74]),caps=False)
    for zz,q in((1.55,.066),(3.02,.062)): m.lathe([(q*.7,zz-.05),(q,zz-.03),(q*1.25,zz),(q,zz+.03),(q*.7,zz+.05)],16,I,caps=False)
    m.lathe([(.045,3.04),(.05,3.12),(.032,3.5),(.045,3.53),(.045,3.57),(.02,3.60),(.03,3.66),(.012,3.74),(0,3.80)],12,I)
    # 腕: S字の主桁と渦巻
    top=hz+.52;P=spline([(0,0,3.25),(.10,0,3.62),(.42,0,top+.10),(.82,0,top+.13),(arm,0,top)],26);m.tube(P,np.linspace(.024,.017,26),I,n=8)
    t=np.linspace(0,1,34);R=.17*(1-t)**.8+.02;A=np.pi*.9-t*3.4*np.pi;m.tube(np.stack([.27+R*np.cos(A),0*t,3.32+R*np.sin(A)],-1),np.linspace(.013,.007,34),I,n=6)
    R=.11*(1-t)**.8+.015;A=-.2*np.pi+t*3.1*np.pi;m.tube(np.stack([.62+R*np.cos(A),0*t,top-.06+R*np.sin(A)],-1),np.linspace(.011,.006,34),I,n=6);m.tube([(.03,0,3.10),(.18,0,3.18),(.34,0,3.42),(.52,0,top-.02),(.70,0,top+.10)],.011,I,n=6)
    # 火屋: 六角の籠
    B=trans(arm,0,hz);m.cyl((arm,0,top),(arm,0,hz+.36),.012,I,n=6);m.lathe([(.045,-.285),(.06,-.27),(.115,-.215),(.128,-.20),(.128,-.18)],6,I,M=B,smooth=False);m.lathe([(.012,-.36),(.022,-.33),(.03,-.30),(.045,-.285)],8,I,M=B);m.sphere((0,0,-.37),.018,I,8,5,M=B)
    m.lathe([(.222,.17),(.232,.19),(.225,.21),(.13,.29),(.075,.325),(.075,.35),(.03,.39),(.012,.42)],6,I,M=B,smooth=False,caps=False);0
    for k in range(6):
        c,s=np.cos(k*np.pi/3),np.sin(k*np.pi/3);m.cyl(xf(np.array([.122*c,.122*s,-.19]),B),xf(np.array([.205*c,.205*s,.175]),B),.0085,I,n=5);m.sphere((.228*c,.228*s,.215),.016,I,6,4,M=B)
        c2,s2=np.cos((k+1)*np.pi/3),np.sin((k+1)*np.pi/3);m.cyl(xf(np.array([.16*c,.16*s,-.02]),B),xf(np.array([.16*c2,.16*s2,-.02]),B),.0045,I,n=4)
    m.cyl((arm,0,hz-.20),(arm,0,hz-.10),.018,'brass',n=8)
    import deco as DC
    if wreath:
        for sd in(-1,1): DC.wreath2(m,trans(0,sd*.080,2.40)@rotz(0 if sd<0 else 180),.185,620,seed+sd,dark=900,soft=1)   # 冬の輪飾り: 坂上・坂下の両面(葉の作りは deco.wreath2。監査3回目で左右とも同じ密度に)
    m.lathe([(.0,.262),(.070,.256),(.140,.210),(.196,.172)],6,'cloth_cream',M=B,smooth=False,caps=False);m.lathe([(.034,-.105),(.036,-.095),(.020,-.082),(.012,-.074)],14,'brass',M=B,caps=False)
    g=DC.flame(B@trans(0,0,-.010),L*3.4,1.15)+[DC.halo(B,.166,.050,.190,L*1.15)]
    ice=MB(seed);S.icicles(np.random.default_rng(seed+3),(arm-.19,-.11,hz+.172),(arm+.19,-.11,hz+.172),step=.04,lmax=.14,rmax=.008,mb=ice)
    import stone as T
    def eave(C): a=np.arctan2(C[:,1],C[:,0]-arm);q=.2235*np.cos(np.pi/6)/np.cos(np.mod(a,np.pi/3)-np.pi/6);return np.stack([arm+q*np.cos(a),q*np.sin(a),C[:,2]],-1)
    ice=T.root(ice,eave)   # 軒の六角の縁へ寄せる(前は軒の外と内の空中に下がっていた)
    return snowed(m,.085,.022,seed,edge=.05,exclude=('fir','berry','street_wreath','street_wreathcore','cloth_red')),g,{'icicle':ice}
def doorwreath():
    """扉の輪飾り: 街灯の輪と同じ芯・密な針葉・雪に、布の蝶結び。原点が輪の中心、-Y が表"""
    import deco as DC
    m=MB(61);DC.wreath2(m,I4(),.17,560,23,1.,dark=900,soft=1,ribbon=1);return m
# ---------------------------------------------------------------- 欄干
BAY=2.75
def balus_pier(h=1.18,ball=False):
    """欄干の柱。外寸は幅 .60・高さ h。胴の四面はくぼんだ枠と中板(縁に薄い雪)。石の作りは stone.py"""
    import stone as T
    m=MB(5);s='street_stone';R=m.rng.random
    m.box((0,0,-.55),(.62,.62,1.5),'ashlar',bevel=.02);r=R();T.shaft(m,.22,.19,1.05,.016,r)
    for _ in range(4): R()
    T.rbox(m,(0,0,.27),(.52,.52,.14),.026,4,r=R());T.rbox(m,(0,0,h-.11),(.50,.50,.07),.030,4,r=R());T.rbox(m,(0,0,h-.03),(.60,.60,.10),.022,4,r=R())
    if ball: m.lathe([(.10,h+.02),(.07,h+.06),(.06,h+.10)],16,s,caps=False);m.sphere((0,0,h+.25),.17,s,20,14)
    return snowed(m,.11,.022,3,edge=.09)
def balus_bay(L=BAY-.44):
    """長さ L の欄干。Y 方向。傾斜はせん断で付ける。手すり子10本のうち2本に小さな欠け"""
    import stone as T
    m=MB(6);R=m.rng.random;m.box((0,0,-.55),(.50,L+.02,1.34),'ashlar');T.beam(m,T.slab_sec(),L+.02,R(),21,16);R();T.beam(m,T.rail_sec(),L+.02,R(),22,34,chips=(((.2,.62,1.04),.045,.010,(1,0,-.3)),((.2,-.31,1.05),.035,.008,(1,0,-.2)),((-.2,.15,1.04),.045,.010,(-1,0,-.3))))
    n=10;pr=T.baluster()
    for i in range(n):
        y=-L/2+(i+.5)*L/n;r=R();c=((( .0625,-.012,.897),.024,.010,(1,-.2,.5)),((.066,.022,.310),.022,.009,(1,.3,.6))) if i==7 else (((.062,.014,.898),.022,.009,(1,.2,.6)),) if i==2 else ();T.turned(m,pr,52 if c else 40,trans(0,y,0),r,30+i,c)
        T.rbox(m,(0,y,.2715),(.14,.14,.045),.006,2,r=r,caps='+');T.rbox(m,(0,y,.9285),(.14,.14,.052),.006,2,r=r)
    T.drift(m,L,[-L/2+(i+.5)*L/n for i in range(n)],12,.5)
    m=snowed(m,.13,.024,4,edge=.10);ice=MB(7);wh=MB(8);tip=MB(9)
    T.drip(np.random.default_rng(11),m,1,L,.20,wh,tip)                      # 道の側: 後ろがいつも石なので、気泡で白く濁った氷(不透明な面)。長いものの先の約1/3だけ透ける氷
    T.drip(np.random.default_rng(9),m,-1,L,.22,ice,webs=0,mat='snow',gap=(.06,.26),y0=.12)   # 海の側: 全体が透ける氷。端の 15cm は、坂の下の石垣に当たる所があるので空ける
    f=MB();f.add(m);f.add(wh);return f.build(),{'icicle':ice,'street_ice':tip}
# ---------------------------------------------------------------- 氷の灯籠
def wax_glow(r,h,z,n=24,x=0,y=0):
    """蝋の透け: 炎に近い上の段ほど明るい。[(光る帯, 輝度)] 上 13.2、中 3.5。下の段は光らない"""
    w=[]
    for z0,z1,top in((z+h*.755,z+h+.001,1),(z+h*.45,z+h*.755,0)):
        c=MB(1);t=np.linspace(0,2*np.pi,n+1);wv=lambda q,k:q+h*.035*np.sin(t*3+k)+h*.02*np.sin(t*5+2*k);lo=wv(z0,z0*90);hi=t*0+z1 if top else wv(z1,z1*90);rw=[(1.012,lo),(1.012,hi)]+([(.6,t*0+z+h+.003)] if top else [])
        c.grid(np.stack([np.stack([x+r*q*np.cos(t),y+r*q*np.sin(t),e],-1) for q,e in rw],1),'x',wrapu=True);w.append((c.build(),13.2 if top else 3.5))
    return w
def _candle(m,r=.030,h=.085,z=.05,L=800.,x=0,y=0,n=12):
    """蝋・芯・炎。中の段の光る帯は、灯りの数を抑えるため build.py が近い物どうしを1つの灯りにまとめて置く"""
    m.lathe([(r,z),(r,z+h),(r*.8,z+h+.004),(.004,z+h-.006)],n,'street_wax',M=trans(x,y,0));m.cyl((x,y,z+h-.008),(x,y,z+h+.012),.0014,'timber_tar',n=4)
    f=MB(1);f.lathe([(.001,0),(.008,.008),(.0125,.022),(.0115,.034),(.006,.052),(.0005,.070)],10,'x',M=trans(x,y,z+h+.006),caps=False);
    return [LM(f,spd='candle',L=L)]+[LM(c,spd='candle',L=q) for c,q in wax_glow(r,h,z,24,x,y)[:1]]
def _inside(body,blobs):
    """氷の中に完全に入る泡だけを残す(面から 1mm 以上内側。立体角で内外を判定)"""
    b=body.build();T=b['V'][b['F']].astype(float);o=MB(4);k=0
    for q in blobs:
        P=np.unique(q['V'].astype(float).round(6),axis=0);R=T[None]-P[::3][:,None,None];l=np.linalg.norm(R,axis=-1);a,c,d=R[:,:,0],R[:,:,1],R[:,:,2];w=2*np.arctan2(np.einsum('ijk,ijk->ij',a,np.cross(c,d)),l.prod(-1)+np.einsum('ijk,ijk->ij',a,c)*l[...,2]+np.einsum('ijk,ijk->ij',c,d)*l[...,0]+np.einsum('ijk,ijk->ij',d,a)*l[...,1]).sum(1)/(4*np.pi)
        import tie as TI
        if w.min()>.9 and TI.near(q['V'][q['F']],T,1.)[0]>.001: o.add(q);k+=1
    return o,k
def _flaws(rng,R0,R1,z0,z1,nb=46,nc=6,sq=False,keep=None):
    """気泡(内向き法線の球)と、ひび(薄い空隙)"""
    b=MB(2)
    for i in range(nb):
        a=rng.uniform(0,6.28);r=rng.uniform(R0+.004,R1-.004);z=z0+(z1-z0)*rng.random()**1.3;q=.0011+.0036*rng.random()**3;p=(r*np.cos(a),r*np.sin(a),z);e=rng.uniform(1,2.6);i%3 or keep.append(MB(2).sphere(p,(q*.45,q*.45,min(q*.55*(1.6+e),.0042)),'x',7,6).build())   # 監査 E1-1005: 数を 1/3、小さく細長く
    for i in range(nc):
        a=rng.uniform(0,6.28);r=(R0+R1)/2;p=trans(r*np.cos(a),r*np.sin(a),rng.uniform(z0+.02,z1-.02))@rotz(np.degrees(a)+rng.uniform(-30,30))@rotx(rng.uniform(-60,60));k=9;t=np.linspace(0,2*np.pi,k+1)[:-1];w=(R1-R0)*.42*rng.uniform(.6,1.,k);h=rng.uniform(.015,.05)
        V=np.concatenate([np.stack([w*np.cos(t),0*t+.0004,h*np.sin(t)*rng.uniform(.7,1,k)],-1),[[0,.0008,0],[0,-.0008,0]]]);F=[[j,(j+1)%k,k] for j in range(k)]+[[(j+1)%k,j,k+1] for j in range(k)]
        m=MB(3);m.raw(xf(V,p),F,'x');q=m.build();c=q['V'].mean(0);n=np.cross(q['V'][q['F'][:,1]]-q['V'][q['F'][:,0]],q['V'][q['F'][:,2]]-q['V'][q['F'][:,0]]);b.add(q if (np.einsum('ij,ij->i',n,q['V'][q['F']].mean(1)-c)).sum()>0 else flip(q))
    return flip(b)
def ice_lantern(kind=0,seed=1,L=800.,flaws=True):
    rng=np.random.default_rng(seed);g=MB(1);m=MB(2);n=56
    if kind==0:   # 桶型
        g.lathe([(0,0),(.128,0),(.138,.008),(.142,.03),(.158,.27),(.156,.29),(.148,.30),(.128,.30),(.120,.292),(.117,.27),(.106,.065),(.09,.05),(0,.046)],n,'x',caps=False);fl=(.112,.145,.02,.28);z=.046
    elif kind==1:   # 八角の面取り
        g.lathe([(0,0),(.125,0),(.150,.035),(.158,.19),(.135,.31),(.112,.325),(.098,.31),(.104,.19),(.100,.07),(0,.05)],8,'x',caps=False,smooth=False);fl=(.106,.140,.04,.27);z=.05
    elif kind==2:   # 風船で凍らせた球
        a=np.linspace(-1.25,1.02,17);o=[(.155*np.cos(q),.150+.155*np.sin(q)) for q in a];i=[(.128*np.cos(q),.150+.128*np.sin(q)) for q in a[::-1]];g.lathe([(0,o[0][1]+.0)]+o+[(.075,.284),(.070,.280)]+i+[(0,i[-1][1])],n,'x',caps=False);fl=(.131,.151,.07,.21);z=.03
    elif kind==3:   # 切り氷の井桁積み
        h=.075
        for k in range(4):
            for s in(-1,1): g.box((s*.105,0,h*(k+.5)),(.055,.265-.055*2*(k%2)-.002,h-.0015),'x',bevel=.006);g.box((0,s*.105,h*(k+.5)),(.265-.055*2*((k+1)%2)-.002,.055,h-.0015),'x',bevel=.006)
        fl=None;z=.0
    elif kind==4:   # 六花の星型
        t=np.linspace(0,2*np.pi,25)[:-1];r=np.where(np.arange(24)%4==0,.185,np.where(np.arange(24)%4==2,.118,.138));P=np.stack([r*np.cos(t),r*np.sin(t)],-1);g.extrude(P,.27,'x',holes=[circ(28,.085)]);m.box((0,0,.003),(.2,.2,.006),'snow_fine');fl=(.09,.115,.03,.24);z=.006
    else:   # 円錐の高台
        g.lathe([(0,0),(.118,0),(.125,.01),(.098,.05),(.095,.08),(.125,.13),(.168,.36),(.172,.385),(.160,.395),(.142,.385),(.137,.36),(.098,.15),(.07,.125),(0,.115)],n,'x',caps=False);fl=(.12,.145,.2,.36);z=.115
    keep=[];body=MB(1);body.add(g.build())
    if flaws and fl: g.add(_flaws(rng,*fl,keep=keep))
    # 微細気泡の群れ: 不透明な白い粒は光が届かず黒い点に見えたので、数を 1/3 にし、細長い空隙(内向き法線)に替えた
    for i in range(190):
        if fl: a=rng.normal((i%5)*1.257+.4,.30);q0=(fl[0]+fl[1])/2+rng.normal(0,(fl[1]-fl[0])*.13);q0=np.clip(q0,fl[0]+.004,fl[1]-.005);zz=np.clip(fl[2]+(fl[3]-fl[2])*(.10+.55*rng.random()**1.6),fl[2]+.004,fl[3]-.004);p=(q0*np.cos(a),q0*np.sin(a),zz)
        else: k=i%4;e=rng.choice([-1,1]);t=rng.normal(0,.045);zz=.075*(rng.integers(4)+.5)+rng.normal(0,.012);p=(e*.105+rng.normal(0,.007),t,zz) if k<2 else (t,e*.105+rng.normal(0,.007),zz)
        if kind==4 and np.hypot(p[0],p[1])>.112: continue
        rb=.0008+.0021*rng.random()**2.5;e=rng.uniform(1,2.2);rr=m.rng.random();i%3 or keep.append(MB(4).sphere(p,(rb*.5,rb*.5,rb*.6*(1.6+e)),'x',6,5).build())
    g.add(flip(_inside(body,keep)[0]))
    if kind in(0,1,5):   # 口縁に付いた霜
        R_={0:.138,1:.105,5:.151}[kind];zr={0:.300,1:.325,5:.394}[kind]
        for i in range(46): a=rng.uniform(0,6.28);w=rng.uniform(.004,.011);m.sphere(((R_+rng.normal(0,.004))*np.cos(a),(R_+rng.normal(0,.004))*np.sin(a),zr),(w,w,w*.45),'snow_fine',7,4)
    lt=_candle(m,z=z,L=L)
    return m.build(),lt,{'street_ice':g}
def ice_lantern_far(L=800.):
    """遠い側の灯籠。蝋・芯・炎は近い灯籠と同じ _candle(周の分割だけ少ない)。蝋の光る帯は build.py がまとめて置き、その分だけ炎を弱めて光の総量を保つ"""
    g=MB(1);g.lathe([(0,0),(.135,0),(.158,.28),(.148,.30),(.120,.292),(.106,.065),(0,.046)],18,'x',caps=False);m=MB(2);f=_candle(m,z=.046,L=1.,n=10)[0];ar=lambda q:float(np.linalg.norm(np.cross(q['V'][q['F'][:,1]]-q['V'][q['F'][:,0]],q['V'][q['F'][:,2]]-q['V'][q['F'][:,0]]),axis=1).sum()/2)
    f['L']=L*1.15-sum(ar(c)*q for c,q in wax_glow(.030,.085,.046,12))/ar(f);return m.build(),[f],{'street_ice':g}
def snowflake(R=.17,th=.018,g=None):
    """鉛ガラス級の分散を持つ六花。面取りした六角棒の組合せ。XZ 平面"""
    g=g or MB(4)
    def bar(a,b,w):
        a=np.asarray(a,float);b=np.asarray(b,float);d=nrm(b-a);n=np.array([0,1.,0]);s=np.cross(d,n);sec=[(w,0),(w*.45,th*.5),(-w*.45,th*.5),(-w,0),(-w*.45,-th*.5),(w*.45,-th*.5)];V=[]
        for p,k in((a,.6),(a+d*w,1.),(b-d*w*1.4,1.),(b,.12)): V.append([p+s*x*k+n*y*k for x,y in sec])
        V=np.array(V);V=np.concatenate([V,V[:,:1]],1);g.grid(V,'x',smooth=False);g.poly(V[0,:-1][::-1],'x');g.poly(V[-1,:-1],'x')
    for k in range(6):
        a=k*np.pi/3+np.pi/6;u=np.array([np.cos(a),0,np.sin(a)]);bar(u*.029,u*R,.0125)
        for r,l in((.42,.30),(.66,.24),(.84,.12)):
            for s in(-1,1): v=np.array([np.cos(a+s*np.pi/3),0,np.sin(a+s*np.pi/3)]);p=u*R*r+v*.012;bar(p,p+v*R*l,.0085)
    h=[(.036*np.cos(q),.036*np.sin(q)) for q in np.arange(6)*np.pi/3];g.extrude(h,th*1.5,'x',M=rotx(90)@trans(0,0,-th*.75));return g
def crystal_spires(seed=3,n=9,s=1.):
    """氷柱石の群晶(六角柱+錐)"""
    rng=np.random.default_rng(seed);g=MB(5)
    for i in range(n):
        a=i*2.4;r=.012*i**.75*s*1.3;h=s*(.30-.022*i)*rng.uniform(.85,1.1);w=s*rng.uniform(.018,.030);M=trans(r*np.cos(a),r*np.sin(a),0)@rotz(np.degrees(a))@roty(rng.uniform(3,9)+i*2.6)@rotz(rng.uniform(0,60));g.lathe([(w,0),(w*.94,h*.72),(0.0002,h)],6,'x',M=M,smooth=False)
    return g
# ---------------------------------------------------------------- 雑貨
def barrel(h=.86,r=.29,open_=False,seed=1,fill=None):
    m=MB(seed);z=np.linspace(0,h,9);R=r*(.80+.20*np.sin(np.pi*z/h));n=18
    for i in range(n):
        a0,a1=2*np.pi*i/n,2*np.pi*(i+.94)/n;V=np.array([[(q*np.cos(a),q*np.sin(a),zz) for zz,q in zip(z,R)] for a in(a0,(a0+a1)/2,a1)]);V[1,:,:2]*=1.015;m.grid(V,'wood_dark' if i%3 else 'wood_mid')
    for zz in(.07,.24,.62,.79): q=np.interp(zz*h/.86,z,R)+.006;m.lathe([(q,zz*h/.86-.022),(q+.004,zz*h/.86),(q,zz*h/.86+.022)],24,'iron',caps=False)
    top=h-.035;m.lathe([(0,top),(r*.79,top)],18,'wood_mid',caps=False)
    if fill:
        rng=np.random.default_rng(seed)
        for i in range(34): a=rng.uniform(0,6.28);q=r*.70*rng.random()**.5;m.sphere((q*np.cos(a),q*np.sin(a),top+.03+.05*(1-q/r)+rng.uniform(0,.03)),.042,fill,9,6)
        return m.build()
    return snowed(m,.10,.03,seed)
def crate(w=.62,d=.42,h=.32,fill=None,seed=1):
    m=MB(seed);rng=np.random.default_rng(seed)
    for i in range(3):
        z=.02+(h-.02)*(i+.5)/3
        for s in(-1,1): m.box((0,s*d/2,z),(w,.018,h/3-.018),'wood_light',bevel=.003);m.box((s*w/2,0,z),(.018,d,h/3-.018),'wood_light',bevel=.003)
    for sx in(-1,1):
        for sy in(-1,1): m.box((sx*(w/2-.03),sy*(d/2-.03),h/2),(.035,.035,h),'wood_mid')
    m.box((0,0,.012),(w,d,.02),'wood_mid')
    if fill:
        for i in range(int(w*d/.0060)): m.sphere((rng.uniform(-w/2+.06,w/2-.06),rng.uniform(-d/2+.06,d/2-.06),h-.02+rng.uniform(0,.05)),.040*rng.uniform(.85,1.15),fill,9,6)
        return m.build()
    return snowed(m,.09,.03,seed)
def sled(L=1.05,w=.40,seed=1,load=False):
    m=MB(seed)
    for s in(-1,1):
        P=spline([(s*w/2,-L*.44,.02),(s*w/2,L*.25,.015),(s*w/2,L*.46,.07),(s*w/2,L*.56,.22),(s*w/2,L*.47,.33),(s*w/2,L*.38,.30)],24);m.sweep(P,[(-.012,-.016),(.012,-.016),(.012,.016),(-.012,.016)],'wood_mid',smooth=False);Q=P.copy();Q[:,2]-=.018;m.sweep(Q[:18],[(-.009,-.003),(.009,-.003),(.009,.003),(-.009,.003)],'steel',smooth=False)
        for y in(-.36,-.05,.22): m.box((s*w/2,y*L,.125),(.028,.035,.21),'wood_mid')
    for y in(-.36,-.05,.22): m.box((0,y*L,.225),(w,.035,.028),'wood_mid')
    for i in range(6): m.box((-w/2+.035+i*(w-.07)/5,-.06*L,.25),(.052,L*.80,.018),('wood_light','door_red')[i%2],bevel=.004)
    m.tube(catenary((-w/2,L*.5,.32),(w/2,L*.5,.32),-.0,8)+np.array([0,.18,0])*np.sin(np.linspace(0,np.pi,8))[:,None],.007,'rope',n=5)
    if load:
        rng=np.random.default_rng(seed)
        for i in range(9): m.cyl((-.16+.08*(i%5),-L*.40,.29+.075*(i//5)),(-.16+.08*(i%5)+rng.normal(0,.01),L*.22,.29+.075*(i//5)),.036,'bark',n=8)
        m.tube([(-.2,0,.27),(-.18,0,.40),(0,0,.44),(.18,0,.40),(.2,0,.27)],.008,'rope',n=5)
    return snowed(m,.05,.02,seed,edge=.04) if load else m.build()
def shovel():
    m=MB(1);m.cyl((0,0,.30),(0,.02,1.36),.016,'wood_light',n=8);m.cyl((-.07,.02,1.36),(.07,.02,1.36),.014,'wood_mid',n=8);x=np.linspace(-.17,.17,7);z=np.linspace(0,.36,5);V=np.array([[(a,.04*(1-(a/.17)**2)-.05*(1-b/.36)**2,b) for b in z] for a in x]);m.grid(V,'wood_mid');m.grid(V[::-1]+[0,.012,0],'wood_mid');m.box((0,-.04,.012),(.345,.018,.03),'steel');return m.build()
def broom():
    m=MB(1);rng=np.random.default_rng(2);m.cyl((0,0,.40),(0,0,1.42),.013,'wood_mid',n=7)
    for i in range(46): a=rng.uniform(0,6.28);r=.05*rng.random()**.5;m.cyl((r*.4*np.cos(a),r*.4*np.sin(a),.46),(r*2.*np.cos(a),r*2*np.sin(a),.02+.04*rng.random()),.004,'hay',n=3,caps=False)
    m.lathe([(.028,.36),(.034,.40),(.028,.45)],9,'rope');return m.build()
def woodstack(w=1.5,h=.95,d=.42,seed=1):
    m=MB(seed);rng=np.random.default_rng(seed)
    for s in(-1,1): m.box((s*(w/2+.03),0,h/2),(.06,.07,h+.12),'wood_dark')
    z=.05;j=0
    while z<h:
        x=-w/2+.06*(j%2)
        while x<w/2-.05:
            r=rng.uniform(.045,.07);y=rng.normal(0,.02);m.cyl((x+r,-d/2+y,z+r*.6),(x+r,d/2+y,z+r*.6),r,'bark',n=8,caps=False);n=8;c=circ(n,r*.99);V=np.stack([x+r+c[:,0],np.full(n,-d/2+y-.001),z+r*.6+c[:,1]],-1);m.poly(V,'wood_light');V=V.copy();V[:,1]=d/2+y+.001;m.poly(V[::-1],'wood_light');x+=2*r+.004
        z+=.098;j+=1
    m.box((0,.02,h+.12),(w+.25,d+.18,.035),'wood_dark',M=rotx(0));return snowed(m,.16,.04,seed)
def snowman(seed=1,h=1.25,hat=True):
    m=MB(seed);rng=np.random.default_rng(seed);k=h/1.25
    def ball(c,r):
        a=np.linspace(-np.pi/2,np.pi/2,17);t=np.linspace(0,2*np.pi,25);V=np.stack([np.outer(np.cos(t),np.cos(a)),np.outer(np.sin(t),np.cos(a)),np.broadcast_to(np.sin(a),(25,17))],-1);n=nt.fbm(V*1.0+c[2]*7+seed,2.2,3,seed=seed);m.grid(np.asarray(c)+V*r*(1+.05*n)[...,None],'snow_fine',wrapu=True)
    ball((0,0,.26*k),.34*k);ball((0.01,0,.70*k),.245*k);ball((0,-.01,1.04*k),.17*k)
    m.lathe([(.024*k,0),(.018*k,.07*k),(.002,.17*k)],8,'street_orange',M=trans(0,-.16*k,1.045*k)@rotx(96))
    for s in(-1,1): m.sphere((s*.058*k,-.155*k,1.09*k),.016*k,'timber_tar',8,6);m.tube(np.array([(s*.22,0,.76),(s*.36,-.04,.86),(s*.50,-.06,1.0)])*k,[.012,.010,.006],'bark',n=5);m.tube(np.array([(s*.42,-.05,.92),(s*.50,-.10,.93)])*k,[.007,.004],'bark',n=4)
    for i in range(5): a=(i-2)*.32;m.sphere((.085*k*np.sin(a),-.155*k+.02*abs(i-2)*.4,(.985-.02*np.cos(a))*k),.009*k,'timber_tar',6,4)
    for i in range(3): m.sphere((0,-(.24-.012*i)*k,(.62+.085*i)*k),.017*k,'timber_tar',7,5)
    t=np.linspace(0,2*np.pi,17)[:-1];m.tube(np.stack([.145*np.cos(t),.14*np.sin(t),.905+.012*np.sin(3*t)],-1)*k,.036*k,'cloth_red',n=8,closed=True);m.sweep(spline(np.array([(.06,-.15,.90),(.09,-.235,.80),(.10,-.262,.62)])*k,8),[(-.045,-.010),(.045,-.010),(.045,.010),(-.045,.010)],'cloth_red',smooth=False,scl=np.full(8,k),up=(0,1,0))
    if hat: m.lathe(np.array([(.20,0),(.205,.012),(.125,.022),(.118,.20),(.10,.215),(0,.217)])*k,18,'trim_dark',M=trans(0,0,1.16*k)@rotx(-7));m.lathe(np.array([(.127,.025),(.126,.065)])*k,18,'cloth_red',M=trans(0,0,1.16*k)@rotx(-7),caps=False)
    return m.build()
def bench():
    m=MB(1)
    for s in(-1,1):
        m.tube(spline([(s*.62,-.24,0),(s*.62,-.20,.22),(s*.62,-.24,.40),(s*.62,.0,.43),(s*.62,.18,.42),(s*.62,.27,.62),(s*.62,.31,.88)],20),.018,'iron',n=6);m.tube(spline([(s*.62,.26,0),(s*.62,.20,.24),(s*.62,.18,.42)],8),.018,'iron',n=6)
    for i in range(5): m.box((0,-.20+.085*i,.455),(1.5,.07,.03),'wood_mid',bevel=.006)
    for i in range(3): m.box((0,.255+.02*i,.60+.11*i),(1.5,.028,.085),'wood_mid',bevel=.006,M=I4())
    return snowed(m,.12,.03,2)
def milkcan(seed=1): m=MB(seed);m.lathe([(.14,0),(.15,.02),(.15,.32),(.13,.38),(.075,.45),(.075,.50),(.09,.51),(.09,.55),(.03,.57),(0,.575)],18,'steel');[m.tube([(s*.15,0,.26),(s*.21,0,.30),(s*.15,0,.36)],.008,'iron',n=5) for s in(-1,1)];return snowed(m,.05,.02,seed,edge=.04)
def sack(seed=1):
    m=MB(seed);rng=np.random.default_rng(seed);a=np.linspace(0,2*np.pi,21);z=np.array([0,.05,.16,.33,.46,.505,.56]);r=np.array([.20,.262,.268,.215,.115,.045,.092]);V=np.stack([np.outer(np.cos(a),r),np.outer(np.sin(a),r)*.8,np.broadcast_to(z,(21,7))],-1);n=nt.fbm(V,5.,3,seed=seed);V[...,:2]*=(1+.12*n)[...,None];V[:,-1,:2]*=(1+.22*np.cos(a*5))[:,None];V[-1]=V[0];m.grid(V,'street_burlap',wrapu=True);m.tube(np.stack([.056*np.cos(a[:-1]),.047*np.sin(a[:-1]),.505+0*a[:-1]],-1),.013,'rope',n=5,closed=True);return snowed(m,.06,.03,seed,edge=.06)
def handcart(seed=1):
    m=MB(seed)
    for s in(-1,1):
        t=np.linspace(0,2*np.pi,25)[:-1];P=np.stack([np.full(24,s*.50),.42*np.cos(t),.42+.42*np.sin(t)],-1);m.sweep(P,[(-.02,-.03),(.02,-.03),(.02,.03),(-.02,.03)],'wood_dark',closed=True,smooth=False);[m.cyl((s*.5,0,.42),(s*.5,.40*np.cos(q),.42+.40*np.sin(q)),.014,'wood_mid',n=5) for q in t[::3]];m.cyl((s*.44,0,.42),(s*.56,0,.42),.05,'iron',n=10)
        m.box((s*.36,.25,.60),(.05,2.1,.06),'wood_mid')
        for z in(.72,.86,1.0): m.box((s*.40,-.05,z),(.022,1.35,.115),'plank_green',bevel=.004)
    m.cyl((-.55,0,.42),(.55,0,.42),.022,'iron',n=8);m.box((0,-.05,.64),(.80,1.35,.025),'wood_mid');m.cyl((-.38,1.28,.60),(.38,1.28,.60),.02,'wood_mid',n=7);m.box((0,-.72,.86),(.80,.022,.40),'plank_green');m.box((0,.62,.86),(.80,.022,.40),'plank_green');m.box((.0,1.05,.30),(.05,.05,.6),'wood_dark')
    rng=np.random.default_rng(seed)
    for i in range(16): m.sphere((rng.uniform(-.28,.28),rng.uniform(-.55,.45),.80+rng.uniform(0,.12)),rng.uniform(.09,.13),'hay',9,6)
    return snowed(m,.10,.04,seed)
def well():
    m=MB(1);n=22
    for k in range(4):
        for i in range(n): a=2*np.pi*(i+.5*(k%2))/n;M=trans(.70*np.cos(a),.70*np.sin(a),.12+.235*k)@rotz(np.degrees(a));m.box((0,0,0),(.24,.195,.225),'granite',M=M,bevel=.03)
    m.lathe([(.60,.9),(.60,-1)],24,'rubble',caps=False)
    for s in(-1,1): m.box((s*.78,0,1.25),(.11,.13,2.5),'street_timber',bevel=.01);m.sweep([(s*.76,0,1.75),(s*.40,0,2.35)],[(-.04,-.03),(.04,-.03),(.04,.03),(-.04,.03)],'street_timber',smooth=False)
    m.cyl((-.95,0,1.62),(.95,0,1.62),.055,'wood_mid',n=10);m.tube([(.95,0,1.62),(1.03,0,1.62),(1.03,.22,1.50),(1.16,.22,1.50)],.014,'iron',n=6);m.tube([(np.interp(t,[0,1],[-.2,.2]),.07*np.cos(t*50),1.62+.07*np.sin(t*50)) for t in np.linspace(0,1,70)],.011,'rope',n=5);m.cyl((.21,-.06,1.6),(.21,-.06,1.12),.010,'rope',n=5);m.lathe([(.11,.86),(.145,1.10)],14,'wood_mid',M=trans(.21,-.06,0));m.box((0,0,2.48),(1.9,.12,.12),'street_timber')
    for s in(-1,1): G.slab(m,np.array([(-1.1*s,-.95*s,2.25),(1.1*s,-.95*s,2.25),(1.1*s,0,3.15),(-1.1*s,0,3.15)]),.06,'shingle','street_timber')
    for s in(-1,1): m.poly([(s*.9,-.75,2.4),(s*.9,.75,2.4),(s*.9,0,3.08)][::s],'vplank_red')
    return snowed(m,.22,.05,1)
def pottedfir(h=1.0,seed=1,lights=True):
    from core import trees as TR
    m=MB(seed);m.lathe([(.13,0),(.17,.05),(.20,.28),(.22,.30),(.22,.35),(.19,.35),(.18,.31),(0,.31)],16,'rooftile');t=TR.conifer(np.random.default_rng(seed),h,1,snow=0,slim=.34);sn=S.cap(t,depth=.030,res=.020,edge=.028,min_nz=.52,min_area=.0030,seed=seed).build();V=sn['V'];c=V[sn['F']];k=(c[...,2].max(1)-c[...,2].min(1))<.045;m.add(t,trans(0,0,.28));m.raw(V[:]+[0,0,.28],sn['F'][k],'snow_fine',N=sn['N']) if k.any() else None;L=[]
    if lights:
        a=np.linspace(.1,.92,18);R=h*.34*(1-a)**.8*.92;P=np.stack([R*np.cos(a*24),R*np.sin(a*24),.28+a*h-.04],-1);L=[LM(bulbs(P,.012),spd='tungsten',L=120)]
    return m.build(),L
SIGN_ROD=dict(pretzel=.055,scissors=-.005,lantern=.150,key=.195,fish=.0,boot=.150)   # 絵柄の中の留め位置(輪の中心からの高さ)
def sign_bracket(m,M,emblem,L=.85):
    """壁(-Y が外)から突き出す鍛鉄の看板。板は道に直交"""
    P=lambda q:xf(np.array(q,float),M);I='iron';m.tube(P([(0,0,.0),(0,-L,.0)]),.016,I,n=6);m.sphere((0,-L-.02,0),.03,'gold_paint',8,6,M=M);m.box((0,-.01,-.05),(.07,.02,.55),I,M=M,bevel=.004)
    t=np.linspace(0,1,40);R=.20*(1-t)**.75+.015;A=np.pi*.5+t*3.0*np.pi;m.tube(P(np.stack([0*t,-.23+R*np.cos(A)*.9,-.215+R*np.sin(A)],-1)),np.linspace(.012,.006,40),I,n=5);R=.13*(1-t)**.75+.012;A=-np.pi*.5-t*2.8*np.pi;m.tube(P(np.stack([0*t,-.55+R*np.cos(A),.14+R*np.sin(A)],-1)),np.linspace(.010,.005,40),I,n=5);R=.10*(1-t)**.75+.012;A=-np.pi*.5+t*2.8*np.pi;m.tube(P(np.stack([0*t,-.28+R*np.cos(A),.11+R*np.sin(A)],-1)),np.linspace(.010,.005,40),I,n=5)
    y0=-L+.28
    rg_=emblem in('pretzel','key','scissors','lantern','fish','boot')
    for d in(-.19,.19):   # 輪の看板は、輪の肩(z=-.42+√(.30²-d²))まで棒を延ばし、小さな環で留める
        z_=-.42+np.sqrt(.30**2-d*d);m.cyl(P((0,y0+d,0)),P((0,y0+d,z_+(.012 if rg_ else 0))),.006,I,n=5)
        st_=m.rng.bit_generator.state   # 板の看板(本・杯・馬)は監査6回目に追加。色の乱数の並びは動かさない
        q_=np.linspace(0,2*np.pi,11)[:-1];m.tube(P(np.stack([.0*q_,y0+d+.021*np.cos(q_),z_+.021*np.sin(q_)],-1)),.0045,I,n=5,closed=True);m.sphere((0,y0+d,0),.013,I,8,6,M=M)
        if not rg_: m.rng.bit_generator.state=st_
    B=M@trans(0,y0,-.42);h=.30
    if emblem in('pretzel','key','scissors','lantern','fish','boot'):
        m.tube(xf(np.stack([0*t,.30*np.cos(t*6.283),.30*np.sin(t*6.283)],-1)[:-1],B),.013,'gold_paint',n=6,closed=True)
    else: m.sweep(P([(-.02,y0,-.42),(.02,y0,-.42)]),.0+circ(20,.30)*[1,1],'trim_dark',smooth=False);m.tube(xf(np.stack([0*t,.30*np.cos(t*6.283),.30*np.sin(t*6.283)],-1)[:-1],B),.018,'gold_paint',n=6,closed=True)
    g='gold_paint';W=lambda q:xf(np.stack([0*np.asarray(q)[:,0],np.asarray(q)[:,0],np.asarray(q)[:,1]],-1).astype(float),B)
    if emblem=='pretzel': m.tube(W(spline([(-.09,-.17),(.05,-.02),(.17,.09),(.10,.18),(0,.06),(-.10,.18),(-.17,.09),(-.05,-.02),(.09,-.17)],50)),np.interp(np.linspace(0,1,50),[0,.5,1],[.022,.036,.022]),'street_bread',n=9)
    elif emblem=='key': m.tube(W(circ(18,.075)+[0,.12]),.016,g,n=6,closed=True);m.tube(W([(0,.05),(0,-.20)]),.018,g,n=6);m.box((0,.045,-.17),(.025,.08,.03),g,M=B);m.box((0,.04,-.11),(.025,.06,.03),g,M=B)
    elif emblem=='scissors':
        for s in(-1,1): m.tube(W(circ(14,.05)*[1,1.3]+[s*.07,-.15]),.013,g,n=6,closed=True);m.tube(W([(s*.05,-.09),(-s*.015,.02),(-s*.05,.21)]),[.014,.018,.004],g,n=6)
    elif emblem=='lantern': m.lathe([(.05,-.16),(.06,-.15),(.10,.05),(.12,.07),(.03,.16),(.01,.2)],6,g,M=B,smooth=False)
    elif emblem=='fish': m.sweep(W([(-.2,0),(-.12,.0),(0,.0),(.12,0),(.17,0),(.24,0)]),circ(12)*[1,.35],'silver',scl=[.01,.07,.095,.045,.03,.085],up=(1,0,0))
    elif emblem=='boot': m.sweep(W([(-.03,.19),(-.03,.02),(-.02,-.10),(.05,-.15),(.14,-.16)]),circ(12)*[.7,1],'street_choc',scl=[.075,.065,.07,.055,.035],up=(1,0,0))
    elif emblem=='book':
        for s in(-1,1):
            q=np.array([(0,-.12),(.17,-.15),(.17,.09),(0,.13)])*[s,1]
            for e in(-1,1): V=W(q);V=V+(np.array(M)[:3,0]*e*.034);m.poly(V if s*e>0 else V[::-1],'cloth_cream')
    elif emblem=='cup':
        for e in(-1,1): V=W([(-.11,.10),(-.08,-.12),(.08,-.12),(.11,.10)]);V=V+np.array(M)[:3,0]*e*.034;m.poly(V if e>0 else V[::-1],g)
    elif emblem=='horse':
        q=np.array([(-.16,-.16),(-.10,-.16),(-.08,-.04),(.06,-.04),(.08,-.16),(.14,-.16),(.13,.02),(.15,.12),(.22,.13),(.20,.19),(.12,.21),(.05,.08),(-.12,.07),(-.18,.0),(-.15,-.02)])
        for e in(-1,1): V=W(q)+np.array(M)[:3,0]*e*.034;m.poly(V if e>0 else V[::-1],'door_red')
    if emblem in SIGN_ROD:   # 輪の上端から絵柄まで径16mmの鉄棒を下ろし、中へ食い込ませる(監査5回目 E3-401)。後の部品の色が変わらないよう乱数の状態は戻す
        z1=SIGN_ROD[emblem];st_=m.rng.bit_generator.state;m.cyl(xf(np.array([0,0,.300]),B),xf(np.array([0,0,z1]),B),.008,I,n=6);m.sphere((0,0,.294),(.020,.020,.017),I,7,4,M=B)
        if emblem=='scissors': m.sphere((0,0,z1),(.022,.019,.019),I,8,5,M=B)   # 要の鋲
        m.rng.bit_generator.state=st_
def garland(m,a,b,sag=.25,r=.05,n=20,berry=True,seed=1,L=None,bulb=.013,spd='tungsten',Lv=110):
    """樅の綱飾り(小枝の針つき)。L にリストを渡すと豆電球を付ける"""
    P=catenary(a,b,sag,n);m.tube(P,r*.55,'fir',n=5);rng=np.random.default_rng(seed);k=int(np.linalg.norm(np.asarray(b)-np.asarray(a))*46)
    for i in range(k):
        t=rng.random();p=np.array([np.interp(t,np.linspace(0,1,n),P[:,j]) for j in range(3)]);d=nrm(rng.normal(size=3))*r*rng.uniform(1.2,2.);e=nrm(np.cross(d,rng.normal(size=3)))*r*.18;m.raw([p-e,p+e,p+d],[[0,1,2],[0,2,1]],'fir',smooth=False)
    if berry:
        for t in np.linspace(.06,.94,max(3,k//22)): p=np.array([np.interp(t,np.linspace(0,1,n),P[:,j]) for j in range(3)]);m.sphere(p+rng.normal(0,.02,3)-[0,0,.03],.022,'berry',7,5)
    if L is not None:
        q=np.linspace(.03,.97,max(4,k//12));L.append(LM(bulbs(np.stack([np.interp(q,np.linspace(0,1,n),P[:,j]) for j in range(3)],-1)+rng.normal(0,.025,(len(q),3)),bulb),spd=spd,L=Lv))
def cat(seed=1,col='street_cat'):
    from core import sdf as D
    f=lambda P:D.smin(D.smin(D.smin(D.ellipsoid(P,(0,.05,.12),(.075,.10,.115)),D.ellipsoid(P,(0,-.02,.17),(.055,.06,.115)),.05),D.smin(D.ellipsoid(P,(0,-.066,.290),(.058,.055,.050)),D.ellipsoid(P,(0,-.108,.276),(.026,.022,.019)),.012),.025),D.smin(D.polycapsule(P,[(.035,-.06,.16),(.032,-.085,.06),(.032,-.10,.015)],[.022,.018,.02]),D.polycapsule(P,[(-.035,-.06,.16),(-.032,-.085,.06),(-.032,-.10,.015)],[.022,.018,.02]),.01),.02)
    g=lambda P:np.minimum(D.smin(f(P),np.minimum(D.capsule(P,(.034,-.058,.322),(.044,-.052,.368),.019,.004),D.capsule(P,(-.034,-.058,.322),(-.044,-.052,.368),.019,.004)),.01),D.smin(f(P),D.polycapsule(P,[(0,.13,.05),(.08,.17,.03),(.13,.10,.025),(.12,.0,.025)],[.022,.02,.018,.014]),.02))
    V,F,N=D.mesh(g,(-.2,-.2,-.02),(.2,.25,.42),.012);m=MB(seed);c=V[F].mean(1);x,y,z=c[:,0],c[:,1],c[:,2]   # 白黒: 胸・口元・足先・尾の先が白い
    w=((y<-.045)&(z<.262)&(np.abs(x)<.052+.02*np.sin(z*40)))|((y<-.088)&(np.abs(x)<.020+.25*np.clip(.315-z,0,.05))&(z<.345))|(z<.036)&(y<0)|((x>.09)&(y<.05)&(y>-.02))|((np.hypot(y-.11,z-.17)<.050)&(x>0))
    for q,ma in((w,'street_catw'),(~w,'street_catb')): m.raw(V,F[q],ma,N=N)
    for s in(-1,1): m.sphere((s*.025,-.1135,.300),(.0125,.0060,.0110),'gold_paint',10,7);m.sphere((s*.0255,-.1190,.300),(.0045,.0030,.0085),'timber_tar',7,5);[m.cyl((s*.018,-.127,.274+.004*k),(s*.075,-.128,.268+.013*k),.0011,'cloth_cream',n=3) for k in range(3)]
    m.sphere((0,-.1310,.2815),(.0060,.0040,.0045),'street_blush',7,5)
    return m.build()
def swan():
    """氷の白鳥(彫刻)。胴・首・折り重ねた翼をSDFで融合し、羽の溝を刻む"""
    from core import sdf as D
    nk=spline([(0,-.135,.10),(0,-.195,.17),(0,-.175,.27),(0,-.105,.345),(0,-.085,.415),(0,-.135,.462),(0,-.195,.452)],14);nr=np.interp(np.linspace(0,1,14),[0,.25,.75,.9,1],[.052,.036,.026,.031,.022])
    def f(P):
        q=P.copy();q[...,0]=np.abs(q[...,0]);b=D.ellipsoid(P,(0,.01,.085),(.098,.185,.080));b=D.smin(b,D.capsule(P,(0,.14,.11),(0,.245,.165),.045,.008),.05);b=D.smin(b,D.polycapsule(P,nk,nr),.028);b=D.smin(b,D.capsule(P,(0,-.20,.448),(0,-.252,.432),.013,.006),.010)
        w=9.
        for k in range(4): w=D.smin(w,D.ellipsoid(q,(.088-.012*k,.055+.040*k,.135+.036*k),(.020,.145-.012*k,.040),None),.010)
        w=w+.0011*np.sin((q[...,1]*1.0+q[...,2]*1.2)*70.);b=D.smin(b,w,.018);return np.maximum(b,.012-P[...,2])
    V,F,N=D.mesh(f,(-.14,-.28,-.01),(.14,.27,.50),.0076);m=MB(1);m.raw(V,F,'x',N=N);b=MB(2);rng=np.random.default_rng(5)   # 監査4回目 E1-207: 羽の溝を浅くならす。材質は硝子の氷のまま(乳白の芯は真ちゅうに見えたので取りやめ)
    # 気泡: 胴の芯に白く濁った群れだけ。背・翼・頭の霜の殻と粒、首の気泡は、氷ごしに裏の暗い面が見えて金茶と黒のまだらになったので載せない
    for i in range(150): p=np.array([rng.normal(0,.030),rng.normal(.01,.075),.080+rng.normal(0,.020)]);r=.0011+.0034*rng.random()**2.5;b.sphere(p,(r,r,r*1.7),'snow_fine',5,3)
    b.lathe([(.16,0),(.165,.008),(.15,.014),(0,.014)],24,'snow_fine',M=scale(.9,1.45,1),caps=False);return b.build(),[],{'street_icemilk':m}
def telescope():
    m=MB(1)
    for k in range(3): a=k*2.094+.5;m.cyl((.36*np.cos(a),.36*np.sin(a),0),(.04*np.cos(a),.04*np.sin(a),1.12),.016,'street_timber',r1=.022,n=8);m.cyl((.20*np.cos(a),.20*np.sin(a),.50),(0,0,.62),.006,'brass',n=5)
    m.lathe([(.05,1.08),(.06,1.12),(.03,1.17),(.03,1.225),(.045,1.235),(.045,1.250),(0,1.252)],14,'brass');A=trans(0,0,1.30)@rotx(-4);[m.box((s*.049,.10,1.272),(.012,.060,.090),'brass') for s in(-1,1)];m.box((0,.10,1.240),(.110,.075,.024),'brass');m.cyl((-.066,.10,1.293),(.066,.10,1.293),.010,'gold',n=10)   # 三脚の頭に U 字の受け金具と軸で筒を抱える
    for a,b,r in((-.42,-.05,.032),(-.06,.34,.040),(.33,.62,.049)): m.cyl(xf(np.array([0,a,0.]),A),xf(np.array([0,b,0.]),A),r,'brass',n=20);m.lathe([(r+.001,-.02),(r+.007,-.012),(r+.007,.012),(r+.001,.02)],20,'gold',M=A@trans(0,b-.02,0)@rotx(-90),caps=False)
    m.cyl(xf(np.array([0,-.50,0.]),A),xf(np.array([0,-.42,0.]),A),.020,'timber_tar',r1=.026,n=14);return snowed(m,.035,.014,1,edge=.03)
def easel():
    m=MB(1)
    for s in(-1,1):
        M=trans(0,s*.16,0)@rotx(s*12);m.box((0,0,.46),(.56,.03,.86),'wood_mid',M=M);m.box((0,-s*(-.018),.50),(.46,.008,.66),'trim_dark',M=M)
        for i in range(5): m.box((0,s*.024,.72-.10*i),(.30-.04*(i%3),.003,.022),'street_wax',M=M)
    return snowed(m,.04,.02,1,edge=.03)
def lantern_small(L=260.,spd='oil',col='iron'):
    """手提げ・軒下のガラス灯(高さ .34)。ガラスの火屋つき"""
    m=MB(1);m.lathe([(.075,0),(.08,.012),(.08,.03),(.055,.045)],12,col);m.lathe([(.062,.235),(.082,.245),(.055,.285),(.03,.30),(.03,.315),(.012,.325)],12,col);[m.cyl((.066*np.cos(a),.066*np.sin(a),.03),(.066*np.cos(a),.066*np.sin(a),.245),.0035,col,n=5) for a in np.arange(4)*np.pi/2+.4];t=np.linspace(0,np.pi,12);m.tube(np.stack([.075*np.cos(t),0*t,.27+.14*np.sin(t)],-1),.004,col,n=5)
    g=MB(1);g.lathe([(.046,.045),(.057,.08),(.060,.13),(.052,.19),(.040,.235),(.0375,.235),(.0495,.19),(.0575,.13),(.0545,.08),(.0435,.045)],28,'x',caps=False)
    f=MB(1);f.lathe([(.001,0),(.011,.010),(.015,.026),(.012,.045),(.004,.075),(.0005,.085)],10,'x',M=trans(0,0,.075),caps=False);m.cyl((0,0,.03),(0,0,.078),.012,'brass',n=8);return m.build(),[LM(f,spd=spd,L=L*3)],{'street_pane':g}
def person_things(): return None
def bare2(seed,h=3.4,depth=6,snow=.05,mat='bark',spread=33.):
    """裸木: 枝先ほど細く尖らせ、末端に2〜3本の小枝を分ける。雪は太い枝の上面だけ"""
    rng=np.random.default_rng(seed);m=MB(seed);C=lambda n:[(np.cos(a),np.sin(a)) for a in np.linspace(0,2*np.pi,n+1)[:-1]]
    def br(p,d,l,r,k):
        q=[p];e=d.copy()
        for i in range(3): e=nrm(e+rng.normal(0,.13,3)+[0,0,.06]);q.append(q[-1]+e*l/3)
        m.sweep(q,C(6 if k>4 else 4 if k>2 else 3),mat,scl=np.linspace(r,r*(.66 if k>0 else .10),4),caps=False)
        if snow>0 and k>2 and abs(e[2])<.93: Q=np.array(q);Q[:,2]+=r*.55;m.sweep(Q,[(-1,0),(0,.2),(1,0),(.55,1.1),(-.55,1.1)][::-1],'snow_fine',scl=np.linspace(r,r*.7,4)*.95+snow*.10,caps=False,up=(0,0,1))
        if k==0: return
        c=2 if rng.random()<.75 else 3;a0=rng.uniform(0,6.28);x=nrm(np.cross(e,[.3,.1,1.]));y=np.cross(e,x)
        for i in range(c): t=np.radians(spread*rng.uniform(.55,1.25));a=a0+i*2*np.pi/c+rng.normal(0,.4);br(q[-1],nrm(e*np.cos(t)+(x*np.cos(a)+y*np.sin(a))*np.sin(t)),l*rng.uniform(.70,.88),r*(.64 if k>2 else .50),k-1)
    br(np.zeros(3),nrm(np.array([rng.normal(0,.05),rng.normal(0,.05),1.])),h*.27,h*.022,depth);return m
