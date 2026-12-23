"""町の目玉: 市庁舎と時計塔・広場の市と樅の木(F2)、教会(F2西)、岬の礼拝堂と灯標(F3)、東の教会(F4)、道の足跡と町の人。"""
from common import *
from props import *
from castle import C,lit_arch,cone
from core.folk import folk
import time
def slab2(m,M,hw,zl,zr,y0,y1,t,mat,over=.5):
    for s in(-1,1): e=(zr-zl)/hw*over;P_=[(-hw-over,y0,zl-e),(0,y0,zr),(0,y1,zr),(-hw-over,y1,zl-e)] if s<0 else [(0,y0,zr),(hw+over,y0,zl-e),(hw+over,y1,zl-e),(0,y1,zr)];G.slab(m,xf(np.array(P_,float),M),t,mat,'trim_dark')
def clock(c,M,r):
    m=c.m;m.lathe([(r*1.02,-.02),(r*1.18,-.02),(r*1.18,.14),(r*1.02,.14),(r*1.02,-.02)],32,'gold_paint',M=M@rotx(90),caps=False,smooth=False);k=np.linspace(0,2*np.pi,33)[:-1];c.g+=1;c.L.append(LM(MB().poly(xf(np.stack([r*np.cos(k),np.full(32,-.03),r*np.sin(k)],-1),M),'x'),spd='window',L=5.,group=c.g))
    for i in range(12): m.box((0,-.06,r*(.80 if i%3==0 else .86)),((.15 if i%3==0 else .09)*r,.05,(.30 if i%3==0 else .18)*r),'trim_dark',M=M@roty(i*30))
    m.box((0,-.09,r*.34),(.12*r,.05,r*.86),'trim_dark',M=M@roty(228));m.box((0,-.09,r*.20),(.18*r,.05,r*.56),'trim_dark',M=M@roty(139));m.cyl(xf(np.array([0,-.05,0]),M),xf(np.array([0,-.14,0]),M),.13*r,'trim_dark',n=10)   # 4時38分(町の教会と同じ)
def spire_tower(c,x,y,z,w,h,rh,wall,roof,clocky=None,bell=True,trim='ashlar',flag=None,rows=4):
    """角塔: 胴(隅石・帯・尖頭窓)→鐘室(開口と鐘)→時計→八角の尖塔+四隅の小尖塔"""
    m=c.m;A=trans(x,y,z);m.box((0,0,h/2-2.5),(w,w,h+5),wall,M=A,r=.4);m.box((0,0,.3),(w+.7,w+.7,1.6),'stone',M=A,bevel=.15)
    for sx in(-1,1):
        for sy in(-1,1): m.box((sx*w/2,sy*w/2,h/2),(.7,.7,h),trim,M=A)
    for q in(.24,.48,.72,1.): m.box((0,0,h*q),(w+.5,w+.5,.30),trim,M=A)
    for f in(0,90,-90,180):
        B=A@rotz(f)@trans(0,-w/2-.02,0)
        for i in range(rows-1):
            if clocky and abs(.13+.24*i-clocky)*h<w*.36+h*.075: continue   # 文字盤と重なる窓は作らない(鍵穴に見える: 監査E3-105)
            lit_arch(c,B@trans(0,0,h*(.13+.24*i)),w*.17,h*.13,p=.75,L=17,mull=1)
        if clocky: clock(c,B@trans(0,0,h*clocky),w*.30)
        for s in(-1,1): lit_arch(c,B@trans(s*w*.21,0,h*.86),w*.22,h*.17,spd='window_dim',p=1.,L=13,mull=1)
        m.poly(xf(np.array([(-w*.36,-.1,h+.15),(w*.36,-.1,h+.15),(0,-.1,h+2.4)]),B),wall)
    a=np.arange(9)*np.pi/4+np.pi/8;r0=w/2/np.cos(np.pi/8);m.lathe([(r0*1.13,h+.05),(r0*1.02,h+.6),(r0*.72,h+rh*.22),(r0*.36,h+rh*.62),(.07,h+rh)],8,roof,M=A@rotz(22.5),smooth=False,caps=False);m.lathe([(.10,h+rh-.4),(.24,h+rh),(.24,h+rh+.3),(.05,h+rh+.6),(.03,h+rh+2.2),(0,h+rh+2.3)],10,'gold_paint',M=A);m.box((0,0,h+rh+1.7),(.75,.06,.09),'gold_paint',M=A)
    for sx in(-1,1):
        for sy in(-1,1): m.lathe([(.62,h),(.62,h+1.4),(.78,h+1.5),(.05,h+4.6),(0,h+5.)],8,roof,M=A@trans(sx*w*.46,sy*w*.46,0),smooth=False)
def church(o,name,R,wall,roof,seed,big=True):
    c=C();m=c.m;w=R['w'];d=R['dp'];tw=6.2 if big else 4.6;hn=9.5 if big else 6.6;x0=-w/2+tw;x1=w/2-4.;N=trans((x0+x1)/2,d/2,0)@rotz(90);ln=x1-x0;m.box(((x0+x1)/2,d/2,hn/2-1.5),(ln,d,hn+3),wall,r=.4);rz=hn+d/2*1.35;slab2(m,N,d/2,hn,rz,-ln/2-.3,ln/2+.3,.18,roof)
    for s in(-1,1): m.poly(xf(np.array([(-d/2,s*ln/2,hn),(d/2,s*ln/2,hn),(0,s*ln/2,rz-.2)])[::-s],N),wall)
    k=5 if big else 3
    for i in range(k):
        x=x0+ln*(i+.5)/k
        for s,y in((0,0.),(180,d)): lit_arch(c,trans(x,y,0)@rotz(s)@trans(0,-.03,hn*.52),1.5 if big else 1.1,hn*.60,spd=['window','stained_gold','stained_blue'][(i+seed)%3],L=19,p=.95,mull=2)
        for s in(-1,1): m.box((x0+ln*i/k,d/2+s*(d/2+.45),hn*.36),(.7,1.1,hn*.95),'ashlar');G.slab(m,np.array([(x0+ln*i/k-.45,d/2+s*(d/2+1.1),hn*.82),(x0+ln*i/k+.45,d/2+s*(d/2+1.1),hn*.82),(x0+ln*i/k+.45,d/2+s*(d/2-.05),hn*.95),(x0+ln*i/k-.45,d/2+s*(d/2-.05),hn*.95)][::s*-1]),.1,'ashlar')
    m.lathe([(d*.34,-3),(d*.34,hn*.86),(d*.38,hn*.88),(d*.38,hn*.95),(.1,hn*.95+4.2)],10,[wall],M=trans(x1,d/2,0)@rotz(18),smooth=False) if False else (m.lathe([(d*.36,-3),(d*.36,hn*.86),(d*.39,hn*.88)],10,wall,M=trans(x1,d/2,0),smooth=False,caps=False),m.lathe([(d*.42,hn*.86),(d*.22,hn*.86+3.),(.08,hn*.86+5.)],10,roof,M=trans(x1,d/2,0),smooth=False,caps=False))
    for a in(-60,-15,30,75): lit_arch(c,trans(x1,d/2,0)@rotz(a)@trans(0,-d*.345,hn*.45),.8,hn*.45,spd='stained_blue',L=17,p=1.,mull=1)
    spire_tower(c,-w/2+tw/2,d*.42,0,tw,24. if big else 13.,21. if big else 10.,wall,roof,clocky=.62 if big else None);A=trans(-w/2+tw/2,d*.42-tw/2,0);m.box((0,-.05,1.5),(1.7,.2,3.),'door_red',M=A);m.box((0,-.1,3.3),(2.4,.4,.5),'ashlar',M=A);[m.box((0,-.5-i*.35,.1-.16*i),(2.8+.3*i,.45,.4),'granite',M=A) for i in range(4)];G.lamp(c,A@trans(1.3,0,2.6),L=460)
    # 墓地: 石と小さな灯
    rg=np.random.default_rng(seed)
    for i in range(16 if big else 8): x,y=rg.uniform(x0,w/2),rg.uniform(-2.6,-1.4);m.box((x,y,.25),(.5,.14,1.0),'granite',M=I4(),bevel=.05);(c.L.append(LM(ball((x,y-.25,.18),.06),spd='candle',L=300,p=.7,group=700+i)))
    M,z=on_road(R['x'],R['d'],R['off']);f=snowed(m,.34,.16,seed=seed,min_nz=.35,tan_rep=2.4,exclude=('gold_paint','iron'));o.proto(name,f,c.L);o.place(name,M@trans(0,0,.35),seed=seed);return M,z
class FL(list):
    def put(s,a,A): s.append((a,A))
FK={'child':(4,10),'carry':(2,8),'stand':(1,7),'walk':(0,3,5,6,9,11),'skate':(0,3)}
def put_folk(o,fk,M):
    """(folk の引数, 局所行列) の列を町の人の複製元へ割り当てて置く"""
    for i,(a,A) in enumerate(fk): k=FK[a[1]];o.d['inst'].setdefault(f'folk{k[i%len(k)]}',[]).append(((M@A@rotz(0)).astype(np.float32),1,1.))
def hall(o):
    """市庁舎と広場"""
    M,z=on_road(PLAZA[0],59.5,4.3);c=C();m=c.m;h=G.house(np.random.default_rng(611),w=23,d=11.5,floors=3,fh=(4.2,3.5),wall='stucco_ochre',wall0='ashlar',roof='rooftile',trim='trim_cream',axis='x',stepped=True,pitch=54,dormers=7,chim=4,lit=.92,ground='window',win_w=1.25,win_h=2.1,snow=0,shutters=None,ice_step=.3);m.add(h['mesh']);c.L+=[dict(l,group=l['group']+5000) for l in lights_filter(h['lights'])]
    spire_tower(c,0,-.2,0,6.0,27.,15.,'stucco_ochre','copper_green',clocky=.66,trim='trim_cream');A=trans(0,-3.25,0);m.box((0,0,1.9),(2.3,.2,3.4),'door_green',M=A);m.box((0,-.1,3.8),(3.2,.5,.5),'trim_cream',M=A)
    for s in(-1,1): G.lamp(c,A@trans(s*1.8,0,3.0),L=300)
    for i in range(8): m.box((0,-3.9-i*.42,.15-.19*i),(5.+.35*i,.55,.5),'granite',bevel=.02)
    f=snowed(m,.32,.15,seed=9,min_nz=.35,tan_rep=2.3,exclude=('gold_paint','iron'));o.proto('hall',f,c.L);o.place('hall',M@trans(0,0,.45),seed=9)
    # 広場(道 d=37.5 と 59.5 の間の台地)
    B,zb=on_road(PLAZA[0],37.5,2.9);w,d=44.,13.2;c=C();m=c.m;fk=FL();zt=1.15;rg=np.random.default_rng(12);X,Y=np.meshgrid(np.linspace(-w/2,w/2,150),np.linspace(0,d,46),indexing='ij');P_=np.stack([X,Y],-1);n=nt.fbm(P_,1/3.,4,seed=3);tr=nt.fbm(P_,1/1.1,3,seed=6);m.grid(np.stack([X,Y,zt+.05*n+.03*np.where(tr>.1,1,0)],-1),'farshore_road')
    m.box((0,-.25,zt/2-1.4),(w+.5,.55,zt+3.9),'rubble');m.box((0,-.25,zt+.62),(w+.6,.62,.12),'snow_fine');[m.box((s*w/2,d/2,zt/2-1.4),(.5,d,zt+3.9),'rubble') for s in(-1,1)];m.box((0,d+.2,zt+.9),(w+.5,.6,4.),'rubble')
    for i in range(8): m.box((-13.,-.6-.36*i,zt-.16-.17*i),(4.6,.44,.7),'granite');m.box((13.,-.6-.36*i,zt-.16-.17*i),(4.6,.44,.7),'granite')
    fir=TR.conifer(np.random.default_rng(5),13.,2,snow=.12,slim=.27);A=trans(-7.5,7.2,zt);m.add(fir,A);g=MB()
    for i in range(230): u=(i+.5)/230;a=i*2.39996;r=13*.27*(1-u)**.8+.06;g.sphere(xf(np.array([r*np.cos(a),r*np.sin(a),1.1+u*11.6]),A),.05,'x',5,3)
    c.L.append(LM(g,spd='candle',L=1450,group=1));a=np.linspace(0,2*np.pi,11)[:-1]+np.pi/2;r=np.where(np.arange(10)%2==0,.62,.26);st=MB();q=np.stack([r*np.cos(a),np.zeros(10),r*np.sin(a)+13.3],-1);st.poly(xf(q-[0,.05,0],A),'x');st.poly(xf(q[::-1]+[0,.05,0],A),'x');c.L.append(LM(st,spd='gas',L=420,group=1))
    for i,(x,y) in enumerate([(-19,9.8),(-15,10.4),(-1.,10.6),(3.2,10.4),(7.4,10.6),(11.6,10.4),(15.8,10.),(19.4,8.4),(-20,3.2),(19.6,3.4),(1.5,3.),(6.,2.6)]):   # 市の屋台
        A=trans(x,y,zt)@rotz([0,0,0,0,0,0,0,-60,70,-80,180,175][i]);w_=3.;[m.box((sx*1.4,sy*.9,1.2),(.09,.09,2.4+.4*(sy>0)),'wood_mid',M=A) for sx in(-1,1) for sy in(-1,1)];m.box((0,-.75,.5),(2.9,.6,1.),'wood_light',M=A)
        nn=10;xx=np.linspace(-1.65,1.65,nn+1);mt=['canvas_red','canvas_green','cloth_blue'][i%3]
        for k in range(nn): m.poly(xf(np.array([(xx[k],-1.35,2.15),(xx[k+1],-1.35,2.15),(xx[k+1],1.05,2.85),(xx[k],1.05,2.85)]),A),mt if k%2 else 'sailcloth');m.poly(xf(np.array([(xx[k],-1.35,1.92),(xx[k+1],-1.35,1.92),(xx[k+1],-1.35,2.15),(xx[k],-1.35,2.15)]),A),mt if k%2 else 'sailcloth')
        for k in range(9): m.sphere(xf(np.array([-1.2+.3*k,-.8+.1*(k%2),1.1]),A),.11,P(rg,['berry','stucco_ochre','gold_paint','cloth_cream','door_blue']),6,4)
        for s in((-.6,) if i%2 else ()): c.g+=1;c.L.append(LM(ball(xf(np.array([s,-.5,1.95]),A),.09),spd='oil',L=170,group=c.g));m.lathe([(.12,.08),(.02,.2)],6,'iron',M=A@trans(s,-.5,1.95))
        for s in range(rg.integers(1,4)): fk.put((np.random.default_rng(600+i*5+s),P(rg,['stand','carry','walk']),rg.uniform(1.5,1.75)),A@trans(rg.uniform(-1.6,1.6),-1.7-rg.uniform(0,1.1),0)@rotz(180+rg.normal(0,40)))
        fk.put((np.random.default_rng(660+i),'stand'),A@trans(rg.uniform(-.5,.5),.1,0))
    # 凍った泉のまわりで滑る子ども
    A=trans(11.5,6.4,zt);m.lathe([(3.6,-.1),(3.6,.45),(3.3,.5),(3.3,.2)],28,'granite',M=A,caps=False,smooth=False);k=np.arange(28)*2*np.pi/28;m.poly(xf(np.stack([3.35*np.cos(k),3.35*np.sin(k),np.full(28,.24)],-1),A),'farshore_ice');m.lathe([(.5,.2),(.35,.8),(.3,1.6),(1.2,1.9),(1.25,2.05),(.25,2.0),(.2,2.9),(.6,3.1),(.12,3.15),(.10,3.7),(0,3.75)],16,'granite',M=A)
    for i in range(6): fk.put((np.random.default_rng(680+i),'child' if i<4 else 'skate'),A@rotz(i*60+rg.uniform(-15,15))@trans(2.35,0,.24)@rotz(rg.choice([0,180])))
    for i in range(16): fk.put((np.random.default_rng(700+i),P(rg,['walk','stand','carry','child'])),trans(rg.uniform(-19,18),rg.uniform(1.,9.),zt+.03)@rotz(rg.uniform(0,360)))
    lm,ll=lamp_post(4.2,True,L=320);b=lm.build()
    for x,y in((-21,.8),(-10,.7),(0,.7),(10,.7),(21,.8),(-21,12),(21,12)): A=trans(x,y,zt);m.add(b,A);c.g+=1;c.L+=[dict(l,V=xf(l['V'],A),group=c.g,L=l['L']*.6) for l in ll] if x in(-21,10) else []
    f=snowed(m,.12,.13,seed=2,exclude=('iron','farshore_road','snow_fine','farshore_ice','fir','berry'));o.proto('plaza',f,c.L);o.place('plaza',B,seed=3);put_folk(o,fk,B)
def court(o):
    """下の広場: かがり火を囲む人、魚市の屋台、引き上げた舟、橇、雪合戦の子ども"""
    M,_=on_road(COURT['x'],COURT['d'],COURT['off']);w,d=COURT['w'],COURT['dp'];c=C();m=c.m;fk=FL();rg=np.random.default_rng(31);X,Y=np.meshgrid(np.linspace(-w/2-1,w/2+1,90),np.linspace(-1.5,d+1,60),indexing='ij');W=xf(np.stack([X.ravel(),Y.ravel(),0*X.ravel()],-1),M);gz=np.maximum(H(W[:,0],W[:,1]),2.3).reshape(X.shape);P_=np.stack([X,Y],-1);M=M.copy();M[2,3]=0
    zg=lambda x,y:float(np.maximum(h1(*xf(np.array([x,y,0.]),M)[:2]),2.3))+.10
    m.grid(np.stack([X,Y,gz+.09+.05*nt.fbm(P_,1/2.,4,seed=5)],-1),'farshore_road');F_=(1.5,8.5)
    A=trans(F_[0],F_[1],zg(*F_));[m.cyl(xf(np.array([.85*np.cos(a),.85*np.sin(a),.05]),A),xf(np.array([-.12*np.cos(a),-.12*np.sin(a),1.25]),A),.09,'timber_tar',n=6) for a in np.arange(9)*.698];g=MB()
    for i in range(7): a=i*.9;r=.32*(i>0);g.lathe([(0,.25),(.22,.45),(.20,.8),(.09,1.35+.25*(i%3)),(0,1.75+.35*(i%3))],7,'x',M=A@trans(r*np.cos(a),r*np.sin(a),0)@rotx(rg.normal(0,7)))
    c.L.append(LM(g,spd='hearth',L=150,group=1));m.lathe([(1.25,-.1),(1.3,.22),(1.05,.28),(1.0,.05)],14,'rubble',M=A,caps=False,smooth=False)
    for i in range(15): a=i*2*np.pi/15+rg.normal(0,.12);r=rg.uniform(2.3,3.4);x,y=F_[0]+r*np.cos(a),F_[1]+r*np.sin(a);fk.put((np.random.default_rng(1300+i),'stand' if i%4 else 'child',1.55+.03*(i%6)),trans(x,y,zg(x,y))@rotz(np.degrees(a)-90+rg.normal(0,15)))
    for i,(x,y,yaw) in enumerate(((-14,4,75),(-14.2,9,85),(-13.6,14,80),(14,5,-80),(14.4,10,-85),(-6,17.5,0),(9,17.5,0))):
        A=trans(x,y,zg(x,y))@rotz(yaw);[m.box((sx*1.4,sy*.9,1.2),(.09,.09,2.4+.4*(sy>0)),'wood_mid',M=A) for sx in(-1,1) for sy in(-1,1)];m.box((0,-.75,.5),(2.9,.6,1.),'wood_light',M=A);xx=np.linspace(-1.65,1.65,11);mt=['canvas_green','canvas_red','cloth_blue'][i%3]
        for k in range(10): m.poly(xf(np.array([(xx[k],-1.35,2.15),(xx[k+1],-1.35,2.15),(xx[k+1],1.05,2.85),(xx[k],1.05,2.85)]),A),mt if k%2 else 'sailcloth');m.poly(xf(np.array([(xx[k],-1.35,1.92),(xx[k+1],-1.35,1.92),(xx[k+1],-1.35,2.15),(xx[k],-1.35,2.15)]),A),mt if k%2 else 'sailcloth')
        for k in range(12): m.lathe([(0,-.2),(.06,-.1),(.05,.12),(0,.2)],5,'farshore_fish',M=A@trans(-1.25+.22*k,-.8,1.06)@rotx(90))
        c.g+=1;c.L.append(LM(ball(xf(np.array([0,-.5,1.95]),A),.12),spd='oil',L=430,group=c.g+20));fk.put((np.random.default_rng(1340+i),'stand'),A@trans(.3,.1,0));fk.put((np.random.default_rng(1350+i),'carry'),A@trans(rg.uniform(-1.,1.),-1.9,0)@rotz(180+rg.normal(0,30)))
    for x,y,yaw,mt in((9,3,20,'hull_blue'),(12,14.5,-35,'hull_white'),(-9,2.6,-15,'hull_green')): boat(m,trans(x,y,zg(x,y)+.05)@rotz(yaw)@roty(9),L=5.,mat=mt)
    for i in range(9): x,y=rg.uniform(-9,9),rg.uniform(12,18);fk.put((np.random.default_rng(1360+i),['child','walk','child','carry'][i%4]),trans(x,y,zg(x,y))@rotz(rg.uniform(0,360)))
    for x,y in((-3.5,14.5),(-1,13.),(6.5,12.6)): [m.sphere((x,y,zg(x,y)+z),r,'snow_fine',10,7) for z,r in((.35,.45),(.98,.32),(1.45,.22))]
    lm,ll=lamp_post(4.0,True,L=300);b=lm.build()
    for x in(-16.5,-5.5,5.5,16.5):
        for y in(.6,19.5): A=trans(x,y,zg(x,y));m.add(b,A);c.g+=1;c.L+=[dict(l,V=xf(l['V'],A),group=c.g+40) for l in ll] if (x in(-16.5,16.5)) and y<1 else []
    for x0,x1 in((-16.5,-5.5),(-5.5,5.5),(5.5,16.5)): garland(c,(x0,19.5,zg(x0,19.5)+3.9),(x1,19.5,zg(x1,19.5)+3.9),.6,9,L=160)
    f=snowed(m,.12,.13,seed=2,exclude=('iron','farshore_road','snow_fine','fir','berry','farshore_fish'));o.proto('court',f,c.L);o.place('court',M,seed=3);put_folk(o,fk,M)
def cape(o):
    """岬の先の小さな灯標"""
    c=C();m=c.m;m.lathe([(2.3,-4),(2.2,.9),(1.75,1.2),(1.25,7.6),(1.8,8.0),(1.8,8.35),(.9,8.4)],28,'farshore_lh_red');m.lathe([(1.62,3.2),(1.45,5.4)],28,'farshore_lh_white',M=scale(1.02,1.02,1),caps=False);m.lathe([(1.05,10.),(1.12,10.2),(.55,11.0),(.05,11.4),(.03,12.4),(0,12.5)],18,'copper_green');k=np.arange(16)*np.pi/8
    for a in k: m.cyl((1.72*np.cos(a),1.72*np.sin(a),8.35),(1.72*np.cos(a),1.72*np.sin(a),9.25),.025,'iron',n=4)
    m.tube(np.stack([1.72*np.cos(k),1.72*np.sin(k),np.full(16,9.25)],-1),.035,'iron',n=5,closed=True);[m.cyl((.95*np.cos(a),.95*np.sin(a),8.4),(.95*np.cos(a),.95*np.sin(a),10.),.03,'iron',n=4) for a in k[::2]];g=MB();g.lathe([(.28,8.7),(.38,9.2),(.28,9.75)],12,'x');c.L.append(LM(g,spd='lantern_red',L=62,group=1))
    for z,a in((2.6,-10),(5.4,40)): lit_arch(c,rotz(a)@trans(0,-(2.05-.06*z)*1.0+.12,z),.5,1.1,p=1.,mull=1)
    o.proto('capelight',snowed(m,.18,.10,exclude=('iron',)),c.L);y=np.arange(700,1000,.5);x=-338.;yy=float(y[np.argmax(T.coast_dist(np.full(len(y),x),y)>7)]);o.place('capelight',trans(x,yy,h1(x,yy)),seed=1)
def trails(o):
    """足跡と橇の轍: 雪の細帯(複製元4種)を道の肩・庭先・石段脇へ"""
    rg=np.random.default_rng(5)
    for k in range(4):
        L=7.;u=np.arange(0,L+.01,.07);v=np.arange(-.55,.56,.055);U,W=np.meshgrid(u,v,indexing='ij');e=np.clip((.55-np.abs(W))/.2,0,1)*np.clip(np.minimum(U,L-U)/.3,0,1);Z=.055*e+.012*nt.fbm(np.stack([U+k*9,W],-1),2.,3,seed=k);wob=.10*np.sin(U*.9+k)
        if k<3: i=np.round(U/.68);du=U-i*.68;lat=W-wob-np.where(i%2==0,.12,-.12);dd=np.hypot(du/.16,lat/.07);Z-=.07*np.exp(-dd**4)-.015*np.exp(-((dd-1.45)/.35)**2)
        else:
            for s in(-.25,.25): Z-=.06*np.exp(-((W-wob-s)/.045)**4)
        m=MB(k);m.grid(np.stack([U,W,Z],-1),'snow_fine');o.proto(f'trail{k}',m)
    n=0
    for di,d in enumerate((8.5,37.5,59.5,82.,106.,132.)):
        for q in road_lines(d):
            p,s=resample(q,7.);t,nn=tangents(p);z=road_z(d,p) if d>9 else np.full(len(p),2.32)
            for i in range(len(p)-1):
                if np.hypot(*(p[i]-CASTLE))<57: continue
                for e in((-1.9,1.75) if d>9 else (-3,-1.8,1.6,2.6)):
                    if rg.random()<.48: x=trans(*(p[i]+nn[i]*e),z[i]+.03)@rotz(np.degrees(np.arctan2(*(p[i+1]-p[i])[::-1])))@roty(-np.degrees(np.arctan2(z[i+1]-z[i],7.)));o.place(f'trail{rg.integers(4)}',x);n+=1
    # 町の人: 道と石段口
    for i in range(12): keep=o.d['inst'].get(f'folk{i}',[]);o.d['inst'][f'folk{i}']=keep;o.proto(f'folk{i}',folk(np.random.default_rng(1200+i),['walk','stand','carry','walk','child','walk'][i%6],1.52+.05*(i%5)))
    lay=np.load(O.BUILD+'/farshore_town_layout.npz')['houses'];nf=0
    for di,d in enumerate((37.5,59.5,82.,106.,132.,159.)):
        for q in road_lines(d):
            p,s=resample(q,2.2);t,nn=tangents(p);z=road_z(d,p);u=rg.uniform(0,12)
            while u<s[-1]-2:
                i=int(u/2.2)
                if np.hypot(*(p[i]-CASTLE))>57:
                    for k in range(rg.integers(1,4)): a=p[i]+nn[i]*rg.uniform(-2,2)+t[i]*rg.uniform(-1.2,1.2);o.place(f'folk{rg.integers(12)}',trans(*a,z[i]+.02)@rotz(np.degrees(np.arctan2(t[i,1],t[i,0]))+rg.choice([90,-90])+rg.normal(0,25)));nf+=1
                u+=rg.exponential(16+di*7)+3
    print('足跡',n,'人',nf,flush=True)
def build(o):
    t=time.time();church(o,'church',CHURCH,'brick','copper_green',0);church(o,'chapel',CHAPEL,'plank_white','slate',1,False);church(o,'church2',CHURCH2,'stucco_cream','slate',2);hall(o);court(o);cape(o);trails(o);print('目玉',round(time.time()-t,1),flush=True)
