"""街路網と家の割り付け。等高線の横道(iso_road)×縦の石段 → 街区 → 両側に家(文法の複製元) → 敷地を切土。"""
from field import *
from core import scatter as SC
from core.mb import *
from skimage.draw import polygon as skpoly
from scipy.ndimage import gaussian_filter1d
ROADS=(30,56,84,113,143,175,208,250,300)
HALF=2.4
PLAZA=np.array([(-14.6,123.7),(-14.6,147.2),(-52.6,147.2),(-52.6,123.7)],float);CHURCH=np.array([(-16.6,145),(-16.6,181),(-37.2,181),(-37.2,145)],float)
HERO0=[('townhall',-79.,126.6,1.),('mansion',96.,47.,0.),('windmill',-212.,92.,150.),('windmill_b',-318.,52.,165.),('chapel',322.,628.,-60.),('windmill',262.,96.,20.)]   # 名前,x,y,yaw
HERO=[];PENS=[]
def reserve(F,occ,HE):
    '''目玉の敷地を先に押さえ、道の高さに合わせて地面を整える'''
    HERO.clear()
    for n,x,y,yaw in HERO0:
        b=HE[n]['bbox'];f=fbox(x,y,yaw,b,1.2);z=float(np.max(F.H(f[:,0],f[:,1]))-.35 if n!='townhall' else F.H(x,121.5)+.0);
        if n=='chapel': a=np.radians(yaw);z=float(F.H(x+np.sin(a)*2.2,y-np.cos(a)*2.2))+.95
        HERO.append((n,x,y,yaw,z));occ.add(f,8)
    PENS.clear()
    for x,y0,y1,d in((-262,0,120,128.5),(-335,-60,90,144),(-395,-80,60,144),(-60,-140,-20,276),(110,-140,-20,276)):   # 囲い場: 指定した海岸距離の所
        ys=np.arange(y0,y1,.5);y=float(ys[np.argmin(np.abs(T.coast_dist(np.full(len(ys),x),ys)-d))]);g=np.array([T.coast_dist(x+3,y)-T.coast_dist(x-3,y),T.coast_dist(x,y+3)-T.coast_dist(x,y-3)]);PENS.append((x,y,float(np.degrees(np.arctan2(g[1],g[0])))+90))
    for y,x0,x1,d in((480,330,410,148),(560,360,418,150)):
        xs=np.arange(x0,x1,.5);x=float(xs[np.argmin(np.abs(T.coast_dist(xs,np.full(len(xs),y))-d))]);PENS.append((x,float(y),-72.))
    for x,y,a in PENS: occ.add(fbox(x,y,a,(-7.4,7.4,-5.8,5.8)),8)
    occ.add(np.array([(83,33.6),(110,33.6),(110,46),(83,46)],float),8)   # 館の前庭
def manual(o,F,occ,B,PP,cell):
    '''丘の館の前庭(幾何学式の庭)と、画面左手前の段の庭'''
    def put(n,x,y,a,s=1.):
        M=trans(x,y,float(F.H(x,y))-.04)@rotz(a)@scale(s);o.place(n,M);c,v=cell(x,y);B.add(n,PP[n]['lights'],M,int(x*7+y),1.,c,v);b=PP[n]['box'];occ.add(fbox(x,y,a,b),16)
    zc=float(F.H(96,40));F.pad(np.array([(83.5,34.2),(109.5,34.2),(109.5,45),(83.5,45)],float),zc,1.8,.0,'both')
    put('gate',96,34.6,0)
    for k in range(4): [put('hedge',96+s*(2.7+3.05*k),34.7,0) for s in(-1,1)]
    for k in range(3): [put('hedge',96+s*(2.3 if k<2 else 2.3),37.2+3.05*k,90) for s in(-1,1)]
    for s in(-1,1): put('xtree_1',96+s*5.2,38.6,0);put('xtree_2',96+s*9.6,40.6,30);put('bench',96+s*7.6,37.2,0);put('snowman_a' if s>0 else 'dove',96+s*4.6,42.6,0);put('bare_0',96+s*11.6,37.2,s*40)
    put('sleigh_a',96.,38.8,180)
class Occ:
    def __init__(s,F): s.F=F;s.g=np.zeros((F.ny,F.nx),np.uint8)
    def _rc(s,q): return skpoly((q[:,1]-s.F.y0)/s.F.res,(q[:,0]-s.F.x0)/s.F.res,s.g.shape)
    def free(s,q,bits=255): r,c=s._rc(q);return len(r)>0 and not (s.g[r,c]&bits).any()
    def add(s,q,bit=1): r,c=s._rc(np.asarray(q));s.g[r,c]|=bit
    def pt(s,x,y,bits=255): return bool(s.g[min(max(int((y-s.F.y0)/s.F.res+.5),0),s.F.ny-1),min(max(int((x-s.F.x0)/s.F.res+.5),0),s.F.nx-1)]&bits)
# bit: 1=道 2=石段 4=家 8=予約(広場など) 16=庭の物
def fbox(x,y,yaw,b,m=0.):
    a=np.radians(yaw);c,s=np.cos(a),np.sin(a);q=np.array([[b[0]-m,b[2]-m],[b[1]+m,b[2]-m],[b[1]+m,b[3]+m],[b[0]-m,b[3]+m]]);return np.stack([x+q[:,0]*c-q[:,1]*s,y+q[:,0]*s+q[:,1]*c],-1)
def sector(x,y):
    if y<-10: return 'T6'
    if x<-140: return 'T4'
    if y>200 or x>170: return 'T5'
    if x<T.street_x(y): return 'T3' if (-54<x and 117<y) else 'T1'
    return 'T2'
def in_view(x,y): return -39<np.degrees(np.arctan2(x-CAMO[0],y-CAMO[1]))<29 and y>5
def zlimit(x,y,sec):
    """屋根の上端の標高の上限"""
    if sec in('T1','T3') and y>5:
        a=np.degrees(np.arctan2(x-CAMO[0],y-CAMO[1]));D=np.hypot(x-CAMO[0],y-CAMO[1]);k=ss(-44,-39.5,a);return 34.-(34-(35.95-np.tan(np.radians(4.75-.8*float(nt.fbm(np.array([[x,y]]),1/30.,2,seed=55)[0]))*1.)*D))*k if D<230 else 34.
    if sec=='T2' and in_view(x,y): return 35.95-np.tan(np.radians(2.6))*np.hypot(x,y+5.3)
    return 1e9
def smooth(p,s=5.):
    if len(p)<8: return p
    q=np.stack([gaussian_filter1d(p[:,k],s/4.,mode='nearest') for k in(0,1)],-1);q[0],q[-1]=p[0],p[-1];return q
def split(p,ok):
    i=np.flatnonzero(np.diff(np.concatenate([[0],ok.astype(int),[0]])));return [p[a:b] for a,b in zip(i[::2],i[1::2]) if b-a>4]
def exits():
    """主街路(W2)が開けた抜け道の裏口。[(側, x, y, z)]"""
    import json
    p=O.ROOT+'/districts/street/lanes.json'
    return [(-1 if l['side']=='W' else 1,float(l['x']),float(l['y']),float(l['z'])) for l in json.load(open(p))] if os.path.exists(p) else []
def shift(d,l):
    """横道を海岸の等距離線からずらす量(m, 陸側が正)。主街路の近くでは0。遠くでは隣の道へ合流させて本数を減らす"""
    x,y=l[:,0],l[:,1];w=ss(26,70,np.abs(x-T.street_x(y)));w=np.where(y>206,1.,w);o=7.5*nt.fbm(l,1/85.,2,seed=int(d)*3)*w;E=x>140;W=x<-120
    if d==143: o=np.where(E,o*(1-ss(180,300,y))-29*ss(215,320,y),o);o=np.where(W,o*(1-ss(130,210,-x))-29*ss(215,290,-x),o)
    if d==175: o=np.where(E,o*(1-ss(140,185,x))-31*ss(40,140,y),o);o=np.where(W,o*(1-ss(120,150,-x))-31*ss(122,187,-x),o)
    if d==113: o=np.where(E,o*(1-ss(400,520,y))-28*ss(470,580,y),o)
    if d==84: o=np.where(W,o*(1-ss(180,250,-x))-27*ss(225,300,-x),o)
    return o
def diag(P,n=60):
    """斜めの坂道: 端点を(沿岸方向の座標, 海岸距離)で与える。axis x: y を解く / y: x を解く"""
    ax,(a0,d0),(a1,d1),(lo,hi)=P;out=[]
    for t in np.linspace(0,1,n):
        a=a0+(a1-a0)*t;d=d0+(d1-d0)*(t+.06*np.sin(6.28*t));s=np.linspace(lo,hi,400);c=T.coast_dist(np.full(400,a),s) if ax=='x' else T.coast_dist(s,np.full(400,a));k=int(np.argmin(abs(c-d)));out.append((a,s[k]) if ax=='x' else (s[k],a))
    return smooth(np.array(out),9.)
DIAG=[('x',(-46.,145.),(-128.,58.),(10,190)),('x',(-176.,111.),(-262.,56.),(20,200)),('x',(46.,143.),(80.,176.),(0,190)),('x',(118.,57.),(64.,112.),(30,190)),('y',(236.,58.),(338.,113.),(170,420)),('y',(470.,86.),(396.,32.),(200,420))]
def roads(F,occ):
    out=[];EX=exits();cut=Path(np.array([(-13.6,123.6),(-13.6,181.5),(-37.6,181.5),(-37.6,146.),(-52,146.),(-53,123.6)]))
    def ok_(l): return allowed(l[:,0],l[:,1],.05)&~cut.contains_points(l)
    for d in ROADS:
        for l in T.iso_road(d,step=2.,xr=(-480,420),yr=(-300,656)):
            l=smooth(l,10.);g=nrm(np.stack([T.coast_dist(l[:,0]+3,l[:,1])-T.coast_dist(l[:,0]-3,l[:,1]),T.coast_dist(l[:,0],l[:,1]+3)-T.coast_dist(l[:,0],l[:,1]-3)],-1));l=smooth(l+g*(1.2*nt.fbm(l,1/40.,2,seed=d)+shift(d,l))[:,None],6.)
            ok=ok_(l);x,y=l[:,0],l[:,1]
            if d==30: ok&=x>-440
            if d==56: ok&=x>-390
            if d==84: ok&=x>-303
            if d==113: ok&=(x>-420)&(y<582)
            if d==143: ok&=(y<322)&(x>-292)
            if d==175: ok&=(x>-187)&~((x>140)&(y>163))
            if d>=208: ok&=(y<140)&(x>-230)&(x<235)
            if d>=250: ok&=(x>-270)&(x<270)&(y<0)
            for q in split(l,ok):
                for e in(0,-1):   # 主街路の抜け道の裏口へ端を合わせる
                    if not EX: break
                    D=[np.hypot(q[e][0]-ex[1],q[e][1]-ex[2]) for ex in EX];k=int(np.argmin(D))
                    if D[k]<7: p=np.array([[EX[k][1]-EX[k][0]*.35,EX[k][2]]]);q=np.concatenate([p,q[2:]] if e==0 else [q[:-2],p]);USED.add(k)
                out.append((d,smooth(q,3.)))
    for P in DIAG:
        l=diag(P);ok=ok_(l);[out.append((70+.5*len(out)/100,q)) for q in split(l,ok)]
    Q=[(d,F.road(q,HALF+.5,2.4)) for d,q in out]
    Q=[(d,F.road(q[:,:2],HALF+.5,1.6,smooth=4.)) for d,q in Q]   # 交差点どうしの高さをそろえる2巡目
    for d,q in Q: z=gaussian_filter1d(F.H(q[:,0],q[:,1]),5.,mode='nearest');q[:,2]=z
    for d,q in Q:
        for a in range(0,len(q)-1,10): b=min(a+11,len(q)-1);occ.add(quad_along(q[a],q[b],HALF+.15),1)
    return Q
USED=set()
def lanes(F,occ,rds,rng):
    """横道と横道を結ぶ縦の石段。海岸距離の勾配に沿って登る"""
    out=[];by={}
    for d,q in rds:
        if d in ROADS: by.setdefault(d,[]).append(q)
    # 主街路の家並みの裏を通る路地(横道の端どうしをつなぐ)
    for sg,y0,y1 in((-1,27.,118.),(1,20.,178.)):
        y=np.arange(y1,y0,-.8);x=T.street_x(y)+sg*20.3;P=np.stack([x,y],-1);ok=np.array([not occ.pt(a,b,1|8) for a,b in P])
        for q in split(P,ok):
            if len(q)<10: continue
            c=F.road(smooth(q,8.),1.25,1.6,smooth=2.5)
            for a in range(0,len(c)-1,10): b=min(a+11,len(c)-1);occ.add(quad_along(c[a],c[b],1.35),2)
            out.append(c)
    ds=sorted(by)
    for d0,d1 in zip(ds[:-1],ds[1:]):
        for q in by[d0]:
            s=rng.uniform(6,20);L=.4*len(q)
            while s<L-3:
                p=q[int(s/.4)][:2].copy();far=np.hypot(p[0],p[1]-60);s+=rng.uniform(30,46)*(1. if far<170 else 1.8)
                P=[p.copy()];ok=True
                for i in range(90):
                    g=np.array([T.coast_dist(p[0]+4,p[1])-T.coast_dist(p[0]-4,p[1]),T.coast_dist(p[0],p[1]+4)-T.coast_dist(p[0],p[1]-4)],float);p=p+nrm(g)*.8;P.append(p.copy())
                    if not allowed(p[0],p[1],1.6): ok=False;break
                    if occ.pt(p[0],p[1],8): ok=False;break
                    if i>14 and occ.pt(p[0],p[1],1): break
                    if T.coast_dist(*p)>d1+13: ok=False;break
                if not ok or len(P)<14: continue
                P=np.array(P);P=P[np.linalg.norm(P-P[0],axis=1)>HALF+.35]
                if len(P)<10: continue
                P=smooth(P,8.);c=F.road(P,1.25,1.6,smooth=2.5)
                for a in range(0,len(c)-1,10): b=min(a+11,len(c)-1);occ.add(quad_along(c[a],c[b],1.35),2)
                out.append(c)
    return out
TALL=['thr_a','thr_b','thr_c','thr_d','thr_e','thr_f'];TWO=['two_'+c for c in 'abcdefghijkl'];COT=['cot_'+c for c in 'abcdef'];SMALL=[c+'_s' for c in COT]
def pool(sec,d,rng):
    if sec in('T1','T3'):
        if d<45: return TALL*2+['fou_a','fou_b','ware_a','ware_b','ware_c','row_c','inn']+TWO
        if d<100: return TALL+TWO*2+['row_a','row_b','court','inn','fou_a','court_b']
        return TWO*2+COT*2+['row_a','row_b','court_b']+TALL[:2]
    if sec=='T2':
        if d<60: return TALL*2+['fou_a','fou_b','ware_b','row_c']+TWO
        return TALL+TWO*3+COT+['row_a','row_b','court','court_b','inn']
    if sec=='T5': return (TALL*2+TWO+['row_b','row_c','ware_a','ware_c','fou_a','inn'] if d<60 else TWO*2+COT*2+['row_a','court','barn_a','barn_b'])
    if sec=='T4': return (TWO*2+COT+['row_a','ware_c'] if d<60 else COT*2+TWO+['barn_a','barn_b'])
    return TWO+COT*2+['barn_a','barn_b','court_b']
def dens(x,y,sec,d):
    if sec=='T4': return float(np.clip(1-(-150-x)/300.,.22,.95))*(1. if d<120 else .55)
    if sec=='T5': return max(float(np.clip(1.-(d-45)/95.,.12,1))*(.8 if in_view(x,y) or d<40 else .62),float((1-ss(172,285,x))*(1-ss(195,250,y)))*(.86 if d<120 else .62))
    if sec=='T6': return .22 if d<240 else .17
    if sec=='T2': return (.8 if d>150 else 1.)*(1-.22*float(ss(105,172,x)))
    return 1.
def houses(F,occ,rds,H,rng):
    out=[];rec=[]
    order=sorted(range(len(rds)),key=lambda i:(rds[i][0]))
    for ri in order:
        d,q=rds[ri];L=.4*len(q);xy=q[:,:2];rng=np.random.default_rng([int(d*100),int(q[0][0])+5000,int(q[0][1])+5000])   # 道ごとの乱数: 一本の変更が他の道の並びに波及しない
        for side in(1,-1):
            s=rng.uniform(.3,2.)
            while s<L-3:
                i=int(s/.4);x,y=xy[i];sec=sector(x,y)
                if rng.random()>dens(x,y,sec,d): s+=rng.uniform(5,12);continue
                P=pool(sec,d,rng);done=False;q0=xy[i]+np.array([-(xy[min(i+5,len(q)-1)]-xy[i])[1],(xy[min(i+5,len(q)-1)]-xy[i])[0]])*side*1.5;zl0=zlimit(q0[0],q0[1],sec);near=[r[0] for r in rec if (r[1]-x)**2+(r[2]-y)**2<38**2]
                av=zl0-float(q[i][2]);P=[n for n in P if H[n]['top']<av]+([n for n in SMALL if H[n]['top']<av] if av<9 and sec=='T1' else []);C=list(dict.fromkeys(rng.permutation(P).tolist()));C.sort(key=lambda n:near.count(n));C=C[:14]
                for n in C:
                    h=H[n];b=h['bbox'];w=b[1]-b[0]
                    if s+w>L-.2: continue
                    j=min(int((s+w)/.4),len(q)-1);m=min(int((s-b[0])/.4),len(q)-1);t=nrm(xy[j]-xy[i]);nn=np.array([-t[1],t[0]])*side
                    # 局所 -Y が道を向く。side=+1 では局所+X は道の進行と逆向きになるので間口の偏りも裏返す
                    yaw=np.degrees(np.arctan2(nn[1],nn[0]))-90;ex=np.array([np.cos(np.radians(yaw)),np.sin(np.radians(yaw))]);c0=xy[i]+t*(s-i*.4)+t*w/2;c=c0-ex*(b[0]+b[1])/2
                    sb=HALF+max(.35,-b[2]-.35)+(rng.uniform(0,.8) if rng.random()<.7 else rng.uniform(1,2.4));dyaw=rng.normal(0,1.5) if rng.random()<.55 else rng.uniform(-9,9);p=c+nn*sb;yaw+=dyaw
                    f=fbox(p[0],p[1],yaw,b,.12)
                    if not allowed(f[:,0],f[:,1],.5).all() or not occ.free(f): continue
                    z=float(q[m][2])-.06
                    zl=zl0
                    if z+h['top']>zl or z-float(F.H(f[:,0],f[:,1]).min())>3.55*h.get('sc',1.): continue
                    occ.add(fbox(p[0],p[1],yaw,b,.35),4);k=rng.uniform(.96,1.05);lit=float(np.clip(.86+.55*nt.fbm(np.array([[p[0],p[1]]]),1/70.,2,seed=77)[0],.62,1.12))
                    rec.append((n,p[0],p[1],yaw,z,lit,sec,d,side));s+=w+(rng.uniform(.25,1.3) if rng.random()<.72 else rng.uniform(2.5,7.));done=True;break
                if not done: s+=1.6
    for n,x,y,yaw,z,lit,sec,d,side in rec:
        b=H[n]['bbox'];F.pad(fbox(x,y,yaw,b),z,1.6,.35,'cut')
    for n,x,y,yaw,z,lit,sec,d,side in rec:   # 隣の切土で基礎が足りなくなった敷地は盛り直す
        f=fbox(x,y,yaw,H[n]['bbox'],.1);k=H[n].get('sc',1.)
        if float(F.H(f[:,0],f[:,1]).min())<z-3.6*k: F.pad(f,z-3.1*k,1.2,.2,'fill')
    ok=[]
    for t in rec:   # 切土できない縁(大通りの受け持ち内)で山側が埋まる敷地は建てない
        f=fbox(*t[1:4],H[t[0]]['bbox'])
        if float(F.H(f[:,0],f[:,1]).max())<=t[4]+1.35 and all(np.hypot(t[1]-u[1],t[2]-u[2])>26 or sep(f,fbox(*u[1:4],H[u[0]]['bbox'])) for u in ok): ok.append(t)
    return ok
def sep(p,q):
    """凸四角形どうしが離れているか(分離軸)。占有格子の粗さで見逃した角の触れ合いを落とす"""
    for A in(p,q):
        for i in range(4):
            e=A[(i+1)%4]-A[i];k=np.array([-e[1],e[0]])/np.linalg.norm(e);a=p@k;b=q@k
            if a.max()<=b.min()+.02 or b.max()<=a.min()+.02: return True
    return False
