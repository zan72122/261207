import sys, os, numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
from sdf import Model, rot, pack, hexc, F
S = np.sin; C = np.cos

def surf(m, x, y, z0=6., dirz=-1.):
    p=np.array([[x,y,z0]],F)
    for _ in range(200):
        d=float(m.dist(p)[0]); p[0,2]+=dirz*max(d*.8,.0005)
        if d<.001: break
    return float(p[0,2])
def smile(m, w, y, dep, r, col='#5a2433', bone='root', cx=0, n=9, z0=6.):
    P=[]
    for i in range(n):
        u=-1+2*i/(n-1); x=cx+u*w; yy=y+dep*(u*u-.5); P.append((x,yy,surf(m,x,yy,z0)))
    m.tube(P, lambda t:r*(1-.35*abs(2*t-1)**3), col, bone, k=.004, kc=.006, n=22, kb=.02)
def cheek(m, x, y, r, col, bone='root', z0=6.):
    z=surf(m,x,y,z0); m.ell((x,y,z),(r,r*.72,r),col,bone,op='p',kc=.03,mx=False); m.ell((-x,y,z),(r,r*.72,r),col,bone,op='p',kc=.03)

def noise3(p, seed=0):
    i=np.floor(p).astype(np.int64); f=(p-i).astype(F); f=f*f*(3-2*f); r=0
    for dx in (0,1):
        for dy in (0,1):
            for dz in (0,1):
                h=(i[:,0]+dx)*374761393+(i[:,1]+dy)*668265263+(i[:,2]+dz)*2147483647+seed*1274126177
                h=(h^(h>>13))*1274126177; h=h^(h>>16); v=(h&0xffff)/65535.
                r=r+v*(f[:,0] if dx else 1-f[:,0])*(f[:,1] if dy else 1-f[:,1])*(f[:,2] if dz else 1-f[:,2])
    return r.astype(F)
def fbm(p, o=4, seed=0):
    a=.5; r=0
    for k in range(o): r=r+a*noise3(p*(2.03**k)+k*7.1,seed+k); a*=.5
    return r
def mix(a,b,t): return a+(b-a)*t[:,None]
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

# ------------------------------------------------------------------ カニ
def crab():
    m=Model('crab'); R='#f4593f'
    for s,x in (('L',-1),('R',1)):
        m.bone('eye'+s,(x*.17,.68,.17)); m.bone('arm'+s,(x*.44,.40,.16)); m.bone('claw'+s,(x*.74,.58,.27),'arm'+s)
        for i in range(3): m.bone(f'leg{s}{i}',(x*.36,.30,.18-.2*i))
    m.ell((0,.42,0),(.52,.345,.41),R)
    m.ell((0,.50,-.04),(.46,.30,.36),'#ff6f4b',k=.12,kc=.12)
    m.ell((0,.20,.20),(.40,.19,.30),'#ffdcb8',op='p',kc=.03)
    for (x,y,z,r) in ((.18,.80,-.1,.05),(-.10,.83,-.14,.038),(.32,.70,-.06,.036),(-.28,.74,-.10,.055),(.03,.82,.02,.026),(-.38,.62,-.12,.034)): m.ell((x,y,z),(r,r,r),'#ffd2ab',op='p',kc=.012)
    for s,x in (('L',-1),('R',1)):
        m.cone((x*.155,.66,.17),(x*.185,.93,.22),.062,.075,'#ff7a55','eye'+s,k=.06,kb=.05)
        m.tube([(x*.42,.38,.16),(x*.64,.40,.27),(x*.76,.60,.27)],lambda t:.085+.01*t,R,'arm'+s,k=.05,kb=.08)
        m.ell((x*.82,.70,.27),(.165,.165,.135),'#ff6f4b','claw'+s,k=.05,kb=.06)
        m.tube([(x*.90,.72,.27),(x*1.03,.88,.28),(x*.98,1.05,.29),(x*.89,1.12,.30)],lambda t:.105*(1-t)**.7+.022,'#ff6f4b','claw'+s,k=.05,kb=.06,n=18)
        m.tube([(x*.76,.74,.27),(x*.70,.88,.28),(x*.74,1.00,.29)],lambda t:.082*(1-t)**.7+.020,'#ff6f4b','claw'+s,k=.05,kb=.06,n=16)
        m.ell((x*.88,1.13,.30),(.07,.07,.07),'#ffd2ab','claw'+s,op='p',kc=.03); m.ell((x*.745,1.01,.29),(.06,.06,.06),'#ffd2ab','claw'+s,op='p',kc=.03)
        for i in range(3):
            z=.18-.2*i; m.tube([(x*.34,.30,z),(x*.60,.40,z*1.5),(x*.76,.24,z*2.0),(x*.84,.02,z*2.25)],lambda t:.068-.036*t,'#f0573f',f'leg{s}{i}',k=.03,kb=.06)
            m.ell((x*.84,.02,z*2.25),(.06,.06,.06),'#ffc39d',f'leg{s}{i}',op='p',kc=.04)
    smile(m,.10,.40,.055,.016); cheek(m,.27,.42,.075,'#ff9a86')
    m.marks={'eyes':[['eyeL',-.19,.985,.235,.118],['eyeR',.19,.985,.235,.118]]}
    return m.mesh((-1.25,-.06,-.75),(1.25,1.25,.85),200,18000,floor=-.02)

# ------------------------------------------------------------------ タコ
def octo():
    m=Model('octo'); A='#dd7fc0'; B='#f3a9d4'
    m.bone('head',(0,.55,0))
    m.ell((0,1.06,-.10),(.50,.56,.49),A,'head',R=rot(-10,0,0))
    m.ell((0,.62,.02),(.47,.35,.44),A,'head',k=.22,kb=.2)
    for (x,y,z,r) in ((.22,1.42,.22,.075),(-.12,1.52,.10,.05),(-.33,1.28,.20,.06),(.38,1.18,.16,.045),(.02,1.36,.36,.035)): m.ell((x,y,z),(r,r,r),B,'head',op='p',kc=.014)
    m.ell((0,.55,.40),(.12,.09,.12),B,'head',k=.06,kc=.05)      # くち（ふっくら）
    m.ell((0,.55,.55),(.045,.035,.09),'#7a2f63','head',k=.02,op='s')
    for i in range(8):
        a=np.radians(22.5+45*i); ca,sa=C(a),S(a); L=.96 if i in (1,2) else 1.08
        def P(r,y,t=0.): b=a+t; return (C(b)*r,y,S(b)*r)
        tw=(-1 if i%2 else 1)*.24
        b0=m.bone(f't{i}a',P(.25,.32)); b1=m.bone(f't{i}b',P(.62*L,.13,tw*.35),b0); b2=m.bone(f't{i}c',P(.92*L,.09,tw*.8),b1)
        pts=[P(.18,.42),P(.40,.24,tw*.1),P(.66*L,.11,tw*.4),P(.92*L,.09,tw*.8),P(1.10*L,.20,tw*1.15),P(1.05*L,.36,tw*1.4),P(.93*L,.36,tw*1.42)]
        m.tube(pts,lambda t:.165*(1-t)**.75+.042,A,b0,k=.09,n=22,kb=.12,bones=[b0,b1,b2])
        for j,(r,y,t,q) in enumerate(((.98,.245,.95,.036),(.985,.32,1.16,.030),(.90,.20,.72,.040),(.79,.185,.55,.044))):
            m.ell(P(r*L,y,tw*t),(q,q,q),'#ffd3e6',b2 if j<3 else b1,k=.012,kc=.01,kb=.03)
    cheek(m,.30,.66,.085,'#f58fb4','head')
    m.marks={'eyes':[['head',-.205,.80,.40,.105],['head',.205,.80,.40,.105]]}
    def paint(v,n,c):
        t=ss(-.1,-.75,n[:,1])*ss(.5,.1,v[:,1]); return mix(c,hexc('#f3b5d8'),t*.9)
    m.paint=paint
    return m.mesh((-1.3,-.08,-1.3),(1.3,1.72,1.3),180,18000,floor=-.02)

# ------------------------------------------------------------------ ウミガメ
def turtle():
    m=Model('turtle'); G='#79b84e'
    m.bone('head',(0,.34,.78)); m.bone('fL',(-.52,.24,.52)); m.bone('fR',(.52,.24,.52)); m.bone('bL',(-.42,.2,-.62)); m.bone('bR',(.42,.2,-.62))
    seeds=np.array([(0,.52),(0,.18),(0,-.18),(0,-.52),(.36,.40),(.42,.02),(.36,-.38),(-.36,.40),(-.42,.02),(-.36,-.38),(.0,.95),(.0,-.95),(.62,.62),(-.62,.62),(.80,.22),(-.80,.22),(.80,-.22),(-.80,-.22),(.62,-.66),(-.62,-.66),(.3,.86),(-.3,.86),(.3,-.86),(-.3,-.86)],F)
    def vor(p):
        q=p[:,[0,2]]; d=np.sort(np.linalg.norm(q[:,None]-seeds[None],axis=2),axis=1); return d[:,1]-d[:,0]
    sh=lambda p: np.where((p[:,1]>.30),1,0)
    m.ell((0,.22,0),(.60,.15,.72),'#f6e2ae')
    m.ell((0,.30,0),(.655,.40,.785),'#c9803a',k=.02,kc=.01)
    m.ell((0,.265,0),(.735,.085,.875),'#eab765',k=.03,kc=.012)
    m.cone((0,.30,.70),(0,.40,.98),.15,.15,G,'head',k=.05,kb=.14)
    m.ell((0,.44,1.08),(.245,.235,.265),G,'head',k=.06); m.ell((0,.36,1.26),(.15,.12,.14),'#93cb62','head',k=.08,kc=.08)
    for s,x in (('L',-1),('R',1)):
        m.tube([(x*.45,.25,.55),(x*.78,.25,.66),(x*1.10,.22,.46),(x*1.32,.18,.10)],lambda t:.052*(1-.35*t)*(1 if t<.8 else 1-.6*(t-.8)/.2),G,'f'+s,k=.05,sq=(.30,1,.30),kb=.12)
        m.tube([(x*.36,.2,-.60),(x*.58,.18,-.84),(x*.68,.16,-1.04)],lambda t:.05*(1-.3*t),G,'b'+s,k=.05,sq=(.34,1,.34),kb=.1)
    m.cone((0,.2,-.75),(0,.16,-1.0),.09,.03,G,k=.05)
    smile(m,.10,.375,.05,.013,'#3b5a2a','head'); cheek(m,.175,.40,.055,'#f2a07a','head')
    def paint(v,n,c):
        top=(v[:,1]>.33)&(np.abs(v[:,0])<.7)&(np.abs(v[:,2])<.80); g=vor(v); t=ss(.055,.015,g)*top
        in_=ss(.10,.26,g)*top; c=mix(c,hexc('#e39a4a'),in_*.75); c=mix(c,hexc('#8a4f24'),t*.9)
        fl=(~top)&((np.abs(v[:,0])>.62)|(v[:,2]<-.86))&(v[:,1]<.36)
        d=noise3(np.column_stack([v[:,0],v[:,1]*.1,v[:,2]])*11,3); return mix(c,hexc('#4f8f3b'),ss(.62,.72,d)*fl*(n[:,1]>0)*.8)
    m.paint=paint; m.disp=lambda p: -.014*ss(.05,.0,vor(p))*ss(.34,.42,p[:,1])*(np.abs(p[:,2])<.80)
    m.marks={'eyes':[['head',-.165,.50,1.245,.078],['head',.165,.50,1.245,.078]],'seat':[0,.70,-.05]}
    return m.mesh((-1.75,.02,-1.35),(1.75,.85,1.5),230,21000)

# ------------------------------------------------------------------ イルカ
def dolphin():
    m=Model('dolphin'); D='#6f8fbf'
    b1=m.bone('t1',(0,.05,-.35)); b2=m.bone('t2',(0,.02,-.80),b1); b3=m.bone('t3',(0,0,-1.20),b2); m.bone('head',(0,.04,.45)); m.bone('pL',(-.2,-.12,.35)); m.bone('pR',(.2,-.12,.35))
    from scipy.interpolate import PchipInterpolator as PI
    zz=[-1.45,-1.30,-.95,-.50,0,.42,.74,.93,1.0]; rr_=PI(zz,[.035,.05,.12,.235,.315,.315,.235,.12,.02]); cy=PI(zz,[0,0,.03,.07,.08,.06,.04,.03,.03])
    def body(lo,hi):
        def f(p):
            z=np.clip(p[:,2],max(lo,-1.45),min(hi,1.0)); r=rr_(z); d=np.hypot(p[:,0]*1.06,p[:,1]-cy(z))-r; e=p[:,2]-z
            return np.where(e==0,d*.86,np.sqrt(np.maximum(d,0)**2+e*e)*.86+np.minimum(d,0)*0).astype(F)
        return f
    for lo,hi,b in ((-1.45,-1.12,b3),(-1.12,-.62,b2),(-.62,-.22,b1),(-.22,.45,'root'),(.45,1.0,'head')): m.fn(body(lo,hi),D,b,k=.002,kb=.22)
    m.ell((0,.10,.80),(.20,.19,.20),D,'head',k=.1); m.tube([(0,-.03,.90),(0,-.055,1.10),(0,-.05,1.24)],lambda t:.092-.022*t,'#7d9bc8','head',k=.05,kb=.1)
    m.tube([(0,.30,.10),(0,.48,-.10),(0,.60,-.30)],lambda t:.05*(1-.55*t),'#5f7fb0','root',k=.05,sq=(1,.34,.34))
    for s,x in (('L',-1),('R',1)):
        m.tube([(x*.20,-.12,.36),(x*.40,-.26,.20),(x*.52,-.36,-.04)],lambda t:.036*(1-.4*t),'#5f7fb0','p'+s,k=.04,sq=(.42,.8,.36),kb=.08)
        m.tube([(0,0,-1.28),(x*.24,.0,-1.38),(x*.46,.0,-1.60)],lambda t:.04*(1-.5*t),'#5f7fb0',b3,k=.05,sq=(.36,1,.36),kb=.1)
    for x in (-1,1):   # ほほえみの線
        P=[]
        for u in np.linspace(0,1,8):
            z=1.24-.44*u; y=-.055+.055*u**2.4+.0; q=np.array([[x*.6,y,z]],F)
            for _ in range(90):
                d=float(m.dist(q)[0]); q[0,0]-=x*max(d*.8,.0005)
                if d<.001: break
            P.append(tuple(float(a) for a in q[0]))
        m.tube(P,.009,'#33445f','head',k=.003,kc=.005,n=16,kb=.02)
    def paint(v,n,c):
        z=v[:,2]; edge=-.055+.05*S(z*3.0+.6)-.10*ss(.0,-1.2,z)+.02*ss(.9,1.2,z); t=ss(edge+.02,edge-.02,v[:,1])*(np.abs(v[:,0])<.33)*(z>-1.22)
        c=mix(c,hexc('#f3f1ec'),t); return mix(c,hexc('#f3a6a0'),ss(.07,.03,np.sqrt((np.abs(v[:,0])-.255)**2+(v[:,1]+.045)**2+(z-.66)**2))*.75)
    m.paint=paint; m.marks={'eyes':[['head',-.205,.085,.76,.066],['head',.205,.085,.76,.066]],'nose':[0,.02,1.3]}
    return m.mesh((-.75,-.55,-1.85),(.75,.8,1.4),230,13000)

# ------------------------------------------------------------------ クジラ
def whale():
    m=Model('whale'); W='#3f7fc4'
    b1=m.bone('t1',(0,0,-1.1)); b2=m.bone('t2',(0,.3,-2.2),b1); b3=m.bone('t3',(0,.95,-2.95),b2); m.bone('pL',(-1.05,-.45,.75)); m.bone('pR',(1.05,-.45,.75)); m.bone('jaw',(0,-.2,.6))
    m.ell((0,0,.45),(1.32,1.12,1.95),W); m.ell((0,-.18,.95),(1.18,.90,1.45),W,k=.3)
    m.tube([(0,-.05,-.9),(0,.0,-1.7),(0,.38,-2.45),(0,.98,-2.95)],lambda t:.88*(1-t)**1.05+.16,W,b1,k=.35,n=60,bones=[b1,b2],kb=.45)
    for s,x in (('L',-1),('R',1)):
        def leaf(p,x=x):                       # 尾びれ：尾の向きに沿った平たい葉の形。正面からも尾びれと分かる
            q=p-np.array([0,1.0,-2.95],F); up=q@np.array([0,.80,-.60],F); nn=q@np.array([0,.60,.80],F); u=q[:,0]*x
            t=np.clip(u/1.42,0,1); mid=.10+.62*t**1.25-.10*t**4; half=.36*(1-t**2.2)**.8*(.62+.38*ss(0,.35,t))+.015
            e=np.maximum(np.abs(u-.71)-.71,0); d=np.abs(up-mid)-half; th=.075*np.sqrt(np.clip(1-((up-mid)/(half+1e-3))**2,0,1))*(1-.55*t)+.012
            return (np.where(d>0,np.sqrt(np.maximum(d,0)**2+np.maximum(np.abs(nn)-.012,0)**2+e*e),np.sqrt(np.maximum(np.abs(nn)-th,0)**2+e*e)+np.minimum(np.abs(nn)-th,0))*.6).astype(F)
        m.fn(leaf,W,b3,k=.10,kb=.25)
        m.tube([(x*1.02,-.45,.85),(x*1.55,-.72,.62),(x*1.95,-.80,.12)],lambda t:.12*(1-.45*t),'#3873b6','p'+s,k=.1,sq=(.42,.9,.36),kb=.2)
    m.ell((0,1.16,.55),(.17,.10,.20),'#4c8bd0',k=.08); m.ell((0,1.24,.55),(.075,.10,.10),'#27527f',op='s',k=.03)
    edge=lambda z:-.30+.20*ss(.2,2.2,z)-.20*ss(-.2,-1.6,z)
    def paint(v,n,c):
        z=v[:,2]; t=ss(edge(z)+.05,edge(z)-.05,v[:,1])*(np.abs(v[:,0])<1.34); c2=c   # 腹の白と口の線は src/gfx.js のシェーダーで描く
        s=noise3(v*2.6,5); c2=mix(c2,hexc('#6fa8e0'),ss(.70,.76,s)*ss(.25,.7,v[:,1])*(1-t)*.8)
        c2=mix(c2,hexc('#5f9ddb'),(1-t)*ss(.2,1.2,v[:,1])*.28)
        for x in (-1,1):
            q=np.sqrt((v[:,0]-x*1.02)**2+((v[:,1]-.02)*1.3)**2+(z-1.72)**2); c2=mix(c2,hexc('#f59f9f'),ss(.25,.12,q)*.85)
        return c2
    m.paint=paint
    m.marks={'eyes':[['root',-1.02,.30,1.50,.19],['root',1.02,.30,1.50,.19]],'blow':[0,1.22,.55]}
    return m.mesh((-2.4,-1.25,-4.1),(2.4,2.35,2.6),250,22000,aoR=1.4)

# ------------------------------------------------------------------ カモメ / 小魚
def gull():
    m=Model('gull'); w='#f6f3ee'
    m.bone('head',(0,.52,.12)); m.bone('wL',(-.17,.44,.02)); m.bone('wR',(.17,.44,.02))
    m.ell((0,.34,0),(.21,.20,.32),w,R=rot(12,0,0)); m.ell((0,.60,.17),(.155,.155,.16),w,'head',k=.12,kb=.12)
    m.cone((0,.575,.30),(0,.555,.45),.042,.018,'#f5a623','head',k=.01)
    m.cone((0,.33,-.22),(0,.31,-.50),.10,.05,'#8f9db3',k=.05)
    for s,x in (('L',-1),('R',1)):
        m.tube([(x*.17,.42,.12),(x*.225,.38,-.10),(x*.17,.33,-.36)],lambda t:.045*(1-.5*t),'#8f9db3','w'+s,k=.02,sq=(1,.42,.42),kb=.04)
        m.cone((x*.085,.20,.02),(x*.085,.02,.03),.020,.018,'#f0932b',k=.02); m.ell((x*.085,.012,.07),(.05,.016,.075),'#f0932b',k=.02)
    cheek(m,.085,.575,.032,'#f7b3a5','head')
    m.marks={'eyes':[['head',-.088,.635,.272,.030],['head',.088,.635,.272,.030]]}
    return m.mesh((-.4,-.03,-.65),(.4,.85,.55),130,6500)
def fish():
    m=Model('fish'); m.bone('tail',(0,0,-.12))
    m.ell((0,0,.04),(.085,.125,.20),'#ffb02e'); m.tube([(0,0,-.13),(0,.09,-.27)],lambda t:.022,'#ff8a3c','tail',k=.02,sq=(1,.42,.42),kb=.04); m.tube([(0,0,-.13),(0,-.09,-.27)],lambda t:.022,'#ff8a3c','tail',k=.02,sq=(1,.42,.42),kb=.04)
    m.tube([(0,.10,.05),(0,.17,-.05)],lambda t:.018,'#ff8a3c',k=.02,sq=(1,.4,.4))
    m.paint=lambda v,n,c: mix(c,hexc('#fff3e0'),ss(.022,.014,np.abs(v[:,2]-.055))+ss(.022,.014,np.abs(v[:,2]+.05))*(np.abs(v[:,1])<.11))
    m.marks={'eyes':[['root',-.066,.03,.15,.024],['root',.066,.03,.15,.024]]}
    return m.mesh((-.16,-.24,-.36),(.16,.24,.3),100,4000)

# ------------------------------------------------------------------ 浜辺のたからもの
def star():
    m=Model('star')
    for i in range(5):
        a=np.radians(90+72*i); m.cone((0,.05,0),(C(a)*.30,.035,S(a)*.30),.085,.035,'#ff9a4a',k=.045)
    def paint(v,n,c):
        r=np.hypot(v[:,0],v[:,2]); a=np.arctan2(v[:,2],v[:,0]); d=np.abs(((a-np.pi/2)/(2*np.pi/5)+.5)%1-.5)*(2*np.pi/5)*r
        dots=ss(.017,.010,np.hypot(d,((r+.02)%.055)-.0275))*(n[:,1]>.3); return mix(c,hexc('#ffe2b5'),dots)
    m.paint=paint; return m.mesh((-.42,-.03,-.42),(.42,.18,.42),110,3000)
def scallop():
    m=Model('scallop'); m.ell((0,.02,.02),(.22,.10,.20),'#ff9fae'); m.ell((0,-.06,0),(.4,.075,.4),'#ff9fae',op='s',k=.02); m.ell((0,.045,-.17),(.10,.035,.045),'#ffc2b8',k=.02)
    an=lambda p:np.arctan2(p[:,0],p[:,2]+.20)
    m.disp=lambda p:.010*C(an(p)*17)*ss(.0,.16,p[:,2]+.17)
    def paint(v,n,c):
        a=an(v); r=np.hypot(v[:,0],v[:,2]+.2); c=mix(c,hexc('#fff0e2'),ss(.2,.9,-C(a*17))*.55); return mix(c,hexc('#f2708f'),ss(.5,.95,S(r*46))*.32)
    m.paint=paint; return m.mesh((-.3,-.02,-.3),(.3,.18,.3),110,3600)
def spiral():
    m=Model('spiral'); n=46; P=[];Rr=[]
    for i in range(n):
        t=i/(n-1); a=t*4.2*2*np.pi; r=.115*(1-t)**1.1+.004; P.append((C(a)*r,.02+t*.36,S(a)*r)); Rr.append(.082*(1-t)**1.0+.010)
    for i in range(n-1): m.cone(P[i],P[i+1],Rr[i],Rr[i+1],'#ffe3bd',k=.012)
    m.ell((.15,.0,.10),(.07,.05,.05),'#e98b5f',op='s',k=.02)
    def paint(v,n,c): a=np.arctan2(v[:,2],v[:,0]); return mix(c,hexc('#d98a4f'),ss(.35,.8,S(a*1.0+v[:,1]*75))*.75)
    m.paint=paint; g=m.mesh((-.24,-.09,-.24),(.24,.42,.24),120,3600)
    q=rot(0,0,78); g['v']=(g['v']@q.T).astype(F); g['n']=(g['n']@q.T).astype(F); g['v'][:,1]-=g['v'][:,1].min()+.02; g['v'][:,0]+=.17; return g
def cowrie():
    m=Model('cowrie'); m.ell((0,.07,0),(.125,.10,.18),'#c98d5e'); m.ell((0,.0,0),(.13,.05,.19),'#fff0df',k=.02)
    m.paint=lambda v,n,c: mix(mix(c,hexc('#8a5233'),ss(.60,.70,noise3(v*22,9))*ss(.05,.09,v[:,1])),hexc('#f1c79b'),ss(.60,.68,noise3(v*26+5,2))*ss(.05,.09,v[:,1])*.8)
    return m.mesh((-.2,-.07,-.25),(.2,.22,.25),80,1800)

# ------------------------------------------------------------------ 手のカーソル
def hand():
    m=Model('hand'); w='#fff8ec'
    m.ell((0,.02,0),(.27,.29,.15),w); m.tube([(-.13,.18,.0),(-.145,.40,.01),(-.14,.60,.03)],lambda t:.104-.010*t,w,k=.05)
    for i,(x,y) in enumerate(((.02,.27),(.15,.23),(.255,.13))): m.tube([(x,.14,.03),(x,y,.11),(x-.01,y-.10,.19)],.085-.006*i,w,k=.028)
    m.tube([(-.20,-.08,.04),(-.30,.08,.13),(-.16,.17,.21)],lambda t:.088-.01*t,w,k=.04)
    m.ell((0,-.27,0),(.215,.10,.150),'#ffffff',k=.03); m.ell((0,-.43,0),(.265,.20,.185),'#6fb7ea',k=.015); m.ell((0,-.66,0),(.5,.12,.5),'#6fb7ea',op='s',k=.03)   # 袖口
    return m.mesh((-.5,-.66,-.3),(.45,.9,.4),130,7000)

# ------------------------------------------------------------------ 岩の水たまり（3段）
POOLS=[(6.35,2.05,-1.05,1.02,.78),(4.55,1.18,-.10,.92,.72),(2.95,.52,-1.25,.86,.68)]   # x, 縁の高さ, z, rx, rz
def rocks():
    m=Model('rocks'); K='#b89a8c'
    for c,r in (((6.9,.3,-1.3),(1.75,1.55,1.5)),((6.35,.9,-1.05),(1.42,1.42,1.18)),((8.3,.1,-.4),(1.4,1.2,1.3)),((4.6,.1,-.15),(1.38,1.20,1.12)),((5.62,.10,.80),(1.18,1.02,.72)),((2.95,-.25,-1.25),(1.28,.92,1.08)),((5.2,-.2,-1.9),(1.3,.9,.9)),((7.6,1.6,-2.1),(.95,1.25,.8)),((8.6,1.0,-1.8),(.9,1.1,.9))): m.ell(c,r,K,k=.35)
    m.fn(lambda p:(lambda q:np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0))(np.stack([np.abs(p[:,0]-5.72)-1.05,np.abs(p[:,1]-1.77)-.80,np.abs(p[:,2]-1.10)-.62],1)).astype(F),K,k=.16,op='s')   # カニが立つ平らな棚
    for (x,y,z,rx,rz) in POOLS:   # 平らな縁とくぼみ
        m.fn((lambda x,y,z,rx,rz:lambda p:(np.hypot((np.hypot((p[:,0]-x)/rx,(p[:,2]-z)/rz)-1.16)*min(rx,rz),(p[:,1]-(y-.12))*.75)-.17).astype(F))(x,y,z,rx,rz),K,k=.42)
        m.ell((x,y+1.02,z),(rx*1.28,.86,rz*1.30),K,op='s',k=.05)
        m.ell((x,y+.02,z),(rx,.50,rz),'#8fb6a8',op='s',k=.09,kc=.12)
    # 注ぎ口：1→2, 2→3, 3→海
    for a,b in (((5.62,2.02,-.72),(5.05,1.86,-.45)),((3.86,1.15,-.55),(3.45,.98,-.85)),((2.25,.50,-1.72),(1.75,.34,-2.15))): m.cone(a,b,.24,.24,K,op='s',k=.08)
    def disp(p): return (fbm(p*np.array([1.5,2.2,1.5],F),4,11)-.5)*.34*np.clip(1.15-pooldist(p),.18,1)
    def pooldist(p):
        t=np.zeros(len(p),F)
        for (x,y,z,rx,rz) in POOLS: t=np.maximum(t,np.exp(-(((p[:,0]-x)/(rx*1.25))**2+((p[:,2]-z)/(rz*1.25))**2)*1.2)*(p[:,1]>y-.7))
        return t
    m.disp=disp
    def paint(v,n,c):
        q=fbm(v*1.3,4,3); g=fbm(v*6,3,8); col=mix(np.tile(hexc('#a98d86'),(len(v),1)),hexc('#d9bfa6'),ss(.35,.62,q)); col=mix(col,hexc('#8d7690'),ss(.55,.30,q)*.55)
        col=mix(col,hexc('#ead6bd'),ss(.35,.9,n[:,1])*.38); col=col*(0.86+.28*g[:,None])
        lay=S(v[:,1]*13+q*9); col=mix(col,col*.86,ss(.55,.95,lay)*ss(.8,.3,np.abs(n[:,1])))
        y=v[:,1]; alg=ss(.55,.12,y+(g-.5)*.5)*ss(-.6,-.1,y); col=mix(col,hexc('#6f8f52'),alg*ss(.35,.6,g)*.75); col=mix(col,hexc('#6b5a63'),ss(.35,-.1,y+(q-.5)*.4)*.55)
        for (x,Y,z,rx,rz) in POOLS:
            r=np.sqrt(((v[:,0]-x)/rx)**2+((v[:,2]-z)/rz)**2+((y-Y)/.55)**2); col=mix(col,hexc('#cfe3cf'),ss(1.12,.9,r)*.62); col=mix(col,hexc('#5f9a8a'),ss(.05,.0,np.abs(r-1.05))*.35)
            for j in range(9):
                a=j*2.4+x; rr=.55+.35*((j*.37)%1); px,pz=x+C(a)*rx*rr,z+S(a)*rz*rr; d=np.hypot(v[:,0]-px,v[:,2]-pz); col=mix(col,hexc(['#f7b7a3','#f3d27a','#b7a6e0'][j%3]),ss(.085,.06,d)*(r<1.05)*.8)
        return col
    m.paint=paint
    return m.mesh((1.2,-1.3,-3.6),(9.9,3.1,1.9),250,34000,ao=48,aoR=1.5)

# ------------------------------------------------------------------ 沖の小島＋灯台、流木の柱
def isle():
    m=Model('isle'); m.ell((0,-.15,0),(2.6,.75,1.5),'#c9ad97',k=.2); m.ell((1.0,.25,-.1),(1.2,.75,.95),'#b59a90',k=.3); m.ell((-1.2,.05,.1),(1.0,.5,.8),'#c9ad97',k=.3)
    m.ell((.9,.86,-.1),(1.05,.36,.80),'#7fb45a',k=.10,kc=.06); m.ell((-1.1,.40,.1),(.85,.26,.62),'#8cc063',k=.10,kc=.06)
    for x,z,r in ((-.6,.0,.24),(-.95,.25,.18),(-1.45,.0,.27),(.15,.2,.2),(1.75,.1,.2)): m.ell((x,.62+(.38 if x>0 else 0),z),(r,r*.95,r),'#5d9a4c',k=.05,kc=.02)
    m.disp=lambda p:(fbm(p*2.2,3,4)-.5)*.16*ss(1.1,.5,p[:,1])
    return m.mesh((-3.,-.9,-1.9),(3.,3.3,1.9),170,9000,aoR=1.)
def post():
    m=Model('post'); W='#b79c83'
    m.tube([(0,-.5,0),(.05,.6,.02),(-.03,1.5,0),(.04,2.25,-.02)],lambda t:.155-.045*t,W,k=.04); m.tube([(.0,1.55,0),(.22,1.85,.03),(.27,2.05,.02)],lambda t:.065-.03*t,W,k=.05)
    m.disp=lambda p:(noise3(p*np.array([16,1.6,16],F),2)-.5)*.045
    m.paint=lambda v,n,c: mix(mix(c,hexc('#7d6555'),ss(.42,.25,noise3(v*np.array([16,1.6,16],F),2))*.8),hexc('#d9c5ab'),ss(.6,.8,noise3(v*np.array([16,1.6,16],F),2))*.6)
    return m.mesh((-.35,-.55,-.35),(.5,2.45,.35),140,5000)

def _cloud(name,B,lo,hi):
    m=Model(name)
    for x,y,z,r in B: m.ell((x,y,z),(r,r*.86,r*.9),'#fffaf2',k=.30)
    m.ell((0,-.62,0),(4,.6,3),'#fffaf2',op='s',k=.22); m.disp=lambda p:(fbm(p*2.6,3,6)-.5)*.13; return m.mesh(lo,hi,130,5000,aoR=1.1)
def cloud1(): return _cloud('cloud1',[(-1.2,.2,0,.55),(-.5,.5,.1,.75),(.3,.72,-.1,.88),(1.0,.42,.1,.66),(1.6,.12,0,.46),(-1.8,.05,.1,.34),(.1,.25,.45,.6)],(-2.4,-.4,-1.2),(2.4,1.8,1.3))
def cloud2(): return _cloud('cloud2',[(-.8,.15,0,.45),(-.1,.36,.05,.62),(.6,.22,0,.50),(1.1,.02,.05,.34),(-1.3,.0,0,.3)],(-1.8,-.4,-.9),(1.7,1.2,.9))
# 小さく映る貝（バケツの中・干した手紙）用の粗い形
def _lo(f,n,t):
    import functools
    def g():
        src=Model.mesh
        def mesh(s,lo,hi,res,target,**k): s.name=n; return src(s,lo,hi,res,t,**k)
        Model.mesh=mesh
        try: return f()
        finally: Model.mesh=src
    return g
star_lo=_lo(star,'star_lo',640); scallop_lo=_lo(scallop,'scallop_lo',700); spiral_lo=_lo(spiral,'spiral_lo',560); cowrie_lo=_lo(cowrie,'cowrie_lo',420)
ALL=dict(star_lo=star_lo,scallop_lo=scallop_lo,spiral_lo=spiral_lo,cowrie_lo=cowrie_lo,cloud1=cloud1,cloud2=cloud2,crab=crab,octo=octo,turtle=turtle,dolphin=dolphin,whale=whale,gull=gull,fish=fish,star=star,scallop=scallop,spiral=spiral,cowrie=cowrie,hand=hand,rocks=rocks,isle=isle,post=post)
def run(n):
    import pickle; r=ALL[n](); pickle.dump(r,open(f'{CACHE}/{n}.pkl','wb')); return n
CACHE=os.environ.get('CACHE','/tmp/q05cache'); os.makedirs(CACHE,exist_ok=True)
if __name__=='__main__':
    import pickle
    names=sys.argv[1:] or list(ALL)
    with ProcessPoolExecutor(4) as ex:
        for n in ex.map(run,names): pass
    if all(os.path.exists(f'{CACHE}/{n}.pkl') for n in ALL):
        out=os.path.join(os.path.dirname(__file__),'..','src','assets','models'); os.makedirs(os.path.dirname(out),exist_ok=True)
        pack([pickle.load(open(f'{CACHE}/{n}.pkl','rb')) for n in ALL],out)
