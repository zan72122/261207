"""F2 町中央 / F3 西の岬 / F4 東: 家の複製元、等距離線の道、段々の家並み、石段、広場、木立。"""
from common import *
from props import *
import time,pickle,hashlib
W0=['plank_red','plank_ochre','plank_white','plank_blue','plank_green','plank_teal','plank_rose','plank_cream','plank_brown','plank_violet']
# (名前, 種別, 引数, 付属)  種別: h=中央の町家 s=小屋 w=倉庫 b=納屋 l=長屋 g=大きな館
def specs():
    S=[];a=lambda n,k,ex=(),**kw:S.append((n,k,kw,ex))
    a('han1','h',('sign','garland'),wall='brick',wall0='ashlar',axis='y',stepped=True,trim='trim_cream',floors=3,w=6.4,d=10,ground='shop',pitch=54)
    a('han2','h',('sign','barrels'),wall='stucco_ochre',axis='y',stepped=True,trim='trim_white',floors=4,w=6.8,d=10.5,ground='shop',pitch=56,roof='rooftile',shutters='trim_blue')
    a('han3','h',('garland','heap'),wall='stucco_pink',axis='y',stepped=True,trim='trim_white',floors=3,w=5.6,d=10,ground='door',pitch=58,shutters='trim_green',dormers=2)
    a('han4','h',('crates',),wall='stucco_cream',axis='y',stepped=True,trim='trim_red',floors=4,w=7.4,d=11,ground='shop',pitch=52,shutters='trim_red',dormers=3)
    a('gab1','h',('balcony','wood'),wall='plank_ochre',axis='y',floors=3,w=6.2,d=9.5,pitch=56,shutters='trim_green',dormers=2)
    a('gab2','h',('ladder','sled'),wall='plank_red',axis='y',floors=2,w=6.6,d=9,pitch=58)
    a('gab3','h',('balcony','bench'),wall='plank_white',axis='y',floors=3,w=6.0,d=9,pitch=60,shutters='trim_blue',trim='trim_blue',dormers=2)
    a('gab4','h',('stair','wood_front'),wall='plank_teal',axis='y',floors=2,w=7.0,d=9.5,pitch=52,roof='shingle',dormers=3)
    a('gab5','h',('sign','heap'),wall='plank_rose',axis='y',floors=3,w=5.4,d=9,pitch=62,ground='shop')
    a('gab6','h',('leanto','barrels'),wall='plank_blue',axis='y',floors=2,w=6.4,d=8.5,pitch=55,dormers=2)
    a('flat1','h',('fence','wood'),wall='plank_red',axis='x',floors=2,w=8.6,d=7.6,pitch=48,dormers=2)
    a('flat2','h',('garland','bench'),wall='plank_cream',axis='x',floors=2,w=9.2,d=8,pitch=46,dormers=3,shutters='trim_red')
    a('flat3','h',('porch',),wall='plank_green',axis='x',floors=2,w=8.4,d=8,pitch=50,dormers=1)
    a('flat4','h',('stair','crates'),wall='plank_ochre',axis='x',floors=2,w=8.0,d=7.4,pitch=52,dormers=2,roof='rooftile')
    a('flat5','h',('sign','sled'),wall='stucco_cream',axis='x',floors=3,w=9.4,d=8.4,pitch=45,dormers=3,ground='shop',roof='rooftile',shutters='trim_blue')
    a('flat6','h',('leanto','heap'),wall='plank_rose',axis='x',floors=2,w=7.8,d=7.8,pitch=54,dormers=1,shutters='trim_white')
    a('hip1','g',('garland','bench'),wall='plank_cream',hip=1.,axis='x',floors=2,w=11,d=9.5,pitch=42,dormers=3,trim='trim_white',chim=2)
    a('hip2','g',('porch',),wall='stucco_ochre',hip=.5,axis='x',floors=3,w=12,d=10,pitch=48,dormers=4,chim=3,roof='rooftile',trim='trim_cream')
    a('mans','g',('balcony','garland'),wall='brick',wall0='ashlar',axis='x',floors=3,w=13,d=10,pitch=50,dormers=5,chim=3,trim='trim_cream')
    a('row1','l',('garland',),wall='plank_red',axis='x',floors=2,w=15,d=7.4,pitch=48,dormers=4,chim=4)
    a('row2','l',('fence',),wall='stucco_cream',axis='x',floors=2,w=17,d=7.6,pitch=50,dormers=5,chim=5,roof='rooftile',shutters='trim_green')
    a('row3','l',('wood','barrels'),wall='plank_brown',axis='x',floors=2,w=14,d=7.2,pitch=52,dormers=3,chim=3,roof='shingle')
    a('cot1','s',('fence','wood'),wall='plank_red',axis='x',floors=1,w=6.4,d=6,pitch=52,dormers=1,chim=1)
    a('cot2','s',('nets','barrels'),wall='plank_white',axis='y',floors=1,w=5.4,d=7,pitch=56,chim=1)
    a('cot3','s',('leanto','sled'),wall='plank_ochre',axis='y',floors=1,w=5.8,d=6.6,pitch=58,chim=1,roof='shingle',dormers=1)
    a('cot4','s',('nets','wood_front'),wall='vplank_tar',axis='x',floors=1,w=6.8,d=6,pitch=50,dormers=2,chim=1,trim='trim_red')
    a('cot5','s',('fence','heap'),wall='plank_teal',axis='x',floors=1,w=6.0,d=6.4,pitch=60,dormers=1,chim=1)
    a('cot6','s',('ladder','bench'),wall='rubble',wall0='rubble',axis='y',floors=1,w=6.2,d=7.4,pitch=57,chim=1,roof='shingle',dormers=1)
    a('ware1','w',('hoist','crates'),wall='vplank_red',axis='y',floors=4,w=9.6,d=14.5,pitch=50,ground='door',blank=.35,dormers=2)
    a('ware2','w',('hoist','barrels'),wall='brick',axis='y',floors=4,w=8.6,d=14,pitch=54,ground='door',stepped=True,trim='trim_cream',blank=.25)
    a('ware3','w',('hoist','crates','ladder'),wall='vplank_ochre',axis='y',floors=3,w=10.4,d=14,pitch=48,blank=.3,dormers=2)
    a('ware4','w',('hoist','leanto'),wall='vplank_tar',axis='y',floors=3,w=8.8,d=15,pitch=56,blank=.4,roof='shingle',trim='trim_red')
    a('barn1','b',('ladder','wood'),wall='vplank_red',axis='y',floors=2,w=8.4,d=12,pitch=50,blank=.7,chim=0,trim='trim_white',dormers=1)
    a('barn2','b',('leanto',),wall='vplank_grey',axis='x',floors=1,w=11,d=8,pitch=55,blank=.7,chim=0,dormers=0,roof='shingle')
    a('mill','b',('wheel','wood_front'),wall='rubble',wall0='rubble',axis='x',floors=2,w=8.,d=8,pitch=54,dormers=2,chim=1,roof='shingle')
    a('tall1','h',('garland','heap'),wall='plank_white',axis='y',floors=4,w=5.4,d=9,pitch=62,trim='trim_green',dormers=1)
    a('tall2','h',('bellcote','sign'),wall='stucco_pink',axis='x',floors=3,w=7.2,d=9,pitch=56,dormers=2,roof='rooftile')
    return S
def make_house(i,sp):
    n,k,kw,ex=sp;rng=np.random.default_rng(500+i*17);kw=dict(kw);w=kw['w'];snow=float(rng.choice([.10,.18,.26,.34]))
    h=G.house(np.random.default_rng(900+i),snow=0,ice_step=.56,ice_len=float(rng.uniform(.35,.8)),lit=.66 if k in 'hgl' else .58 if k=='s' else .38,extra=extras(ex,rng),**kw)
    cap=S.cap(h['mesh'],depth=snow,res=.15,seed=i,min_z=-1.,exclude=('fir','berry','iron','rope'),wind=(.5,-.3));cap,ca,cb=split_cap(cap,h['size']['axis'],w,kw['d'],snow,i);f=MB();f.add(h['mesh']);f.add(cap);return (plain_roof(f.build()),ca,cb),lights_filter(h['lights']),h['special'],(w,kw['d'],h['size']['ridge'])
def protos(cache):
    src=open(os.path.dirname(os.path.abspath(__file__))+'/props.py').read()+repr(specs())+'split3';key=hashlib.md5(src.encode()).hexdigest()
    if os.path.exists(cache):
        d=pickle.load(open(cache,'rb'))
        if d['key']==key: return d
    d=dict(key=key,h={},t={},c=[])
    for i,s in enumerate(specs()): d['h'][s[0]]=(s[1],)+make_house(i,s)
    for i in range(5): d['t'][f'fir{i}']=TR.conifer(np.random.default_rng(40+i),(7,9.5,12,14.5,17)[i],2,snow=.16,slim=(.30,.27,.25,.22,.21)[i])
    for i in range(4): d['t'][f'bare{i}']=TR.bare(np.random.default_rng(60+i),(5.5,7,8.5,6.5)[i],5,snow=.08)
    d['c']=[clutter(np.random.default_rng(80+i)) for i in range(10)]
    pickle.dump(d,open(cache,'wb'),4);return d
ROADS=[8.5,37.5,59.5,82.,106.,132.,159.,188.,219.,252.]
STAIRX=[-318,-262,-205,-158,-108,-72,-30,4,140,178,226,272]
def stair_path(x0,d1=212.):
    """海岸から等高線に直交して登る石段の道筋"""
    y=np.arange(700,900,1.);y0=y[np.argmax(T.coast_dist(np.full(200,float(x0)),y)>13)] if x0<240 else 660;p=np.array([x0,y0],float);o=[p.copy()];ph=x0*.7
    for i in range(400):
        d=float(T.coast_dist(p[0],p[1]))
        if d>d1 or p[0]>322 or p[1]>1000: break
        g=np.array([float(T.coast_dist(p[0]+3,p[1])-T.coast_dist(p[0]-3,p[1])),float(T.coast_dist(p[0],p[1]+3)-T.coast_dist(p[0],p[1]-3))]);g=nrm(g);t=np.array([-g[1],g[0]]);p=p+nrm(g+t*.38*np.sin(i*.06+ph))*1.5;o.append(p.copy())
    return np.array(o)
def dens(x,y,d):
    if x<-90: return np.interp(d,[0,40,90,140,200,250],[.97,.96,.88,.66,.36,.12])
    if x<130: return np.interp(d,[0,130,180,220,260],[1,.98,.78,.45,.18])
    return np.interp(d,[0,60,110,160,220,260],[.96,.93,.80,.56,.28,.10])
def glow(x,y,rng):
    """灯りの粗密: 岸と広場・教会・石段口は明るく、上の段と町外れは疎ら。大きな斑で暗い一角も作る"""
    d=float(T.coast_dist(x,y));g=lambda c,r:np.exp(-((x-c[0])**2+(y-c[1])**2)/r**2);n=float(nt.fbm(np.array([[x,y]]),1/55.,3,seed=91)[0]);return float(np.clip((.46+.42*np.exp(-(d/42)**2)+.55*g(PLAZA,42)+.30*g((-138,842),30)+.30*g((186,780),28)+.75*n)*rng.normal(1,.16),.10,1.4))
from scipy.ndimage import map_coordinates
def build(o):
    rng=np.random.default_rng(20261);t0=time.time();lib=protos(O.BUILD+'/farshore_cache_town.pkl');print('複製元',round(time.time()-t0,1),flush=True)
    for n,(k,m,l,sp,sz) in lib['h'].items(): o.proto(n,m[0],l,sp);o.proto(n+'_sa',m[1]);o.proto(n+'_sb',m[2])
    rs=np.random.default_rng(777)
    def put(n,M,**k): o.place(n,M,**k);caps(o,n,M,rs)
    for n,m in lib['t'].items(): o.proto(n,m)
    for i,m in enumerate(lib['c']): o.proto(f'clutter{i}',m)
    m,l=lamp_post(3.7);o.proto('lamp',m,l);m,l=lamp_post(4.6,True,L=420.);o.proto('lamp2',m,l)
    import castle as CS;_,(cgx,cgy,cgz)=CS.crag(CS.path()[0],taper=False)
    def oncrag(f):
        """敷地が城の岩山(地面より高い岩)に掛かるか"""
        q=np.concatenate([f,(f+np.roll(f,-1,0))/2,f.mean(0)[None]]);u=(q[:,0]-CASTLE[0]-cgx[0])/(cgx[1]-cgx[0]);v=(q[:,1]-CASTLE[1]-cgy[0])/(cgy[1]-cgy[0]);k=(u>1)&(v>1)&(u<len(cgx)-2)&(v<len(cgy)-2)
        return bool(k.any()) and bool((map_coordinates(cgz,[v[k],u[k]],order=1)-H(q[k,0],q[k,1])).max()>.45)
    occ=Raster();circ=lambda c,r,n=12:np.stack([c[0]+r*np.cos(np.arange(n)*2*np.pi/n),c[1]+r*np.sin(np.arange(n)*2*np.pi/n)],-1)
    occ.add(circ(CASTLE,57));[occ.add(q) for q in res_quads()];px,py=PLAZA;plz=np.array([(px-23,py-13),(px+23,py-13),(px+23,py+30),(px-23,py+30)]);occ.add(plz)
    roads=[]
    for di,d in enumerate(ROADS):
        for q in road_lines(d):
            keep=np.array([np.hypot(*(p-CASTLE))>55 for p in q]);idx=np.flatnonzero(np.diff(np.concatenate([[0],keep.astype(int),[0]])));[roads.append((di,d,q[a:b])) for a,b in zip(idx[::2],idx[1::2]) if b-a>8]
    stairs=[stair_path(x) for x in STAIRX]
    stairs=[s[:max(2,next((i for i,p in enumerate(s) if np.hypot(*(p-CASTLE))<58),len(s)))] for s in stairs]
    for s in stairs:
        t,n=tangents(s)
        for i in range(0,len(s)-4,4): a,b=s[i],s[min(i+4,len(s)-1)];occ.add(np.stack([a+n[i]*2.1,a-n[i]*2.1,b-n[i]*2.1,b+n[i]*2.1]))
    # 道(路面・山側の法面・谷側の石垣)
    rm=MB(5);RZ=[]
    from scipy.ndimage import gaussian_filter1d
    for di,d,q in roads:
        p,s=resample(q,3.0);t,n=tangents(p);z=H(p[:,0],p[:,1]);z=gaussian_filter1d(z,3,mode='nearest')+.10;wd=3.0 if di else 4.6
        if di==0: z=np.full(len(p),2.32)
        RZ.append((d,p,z));N=nt.fbm(np.stack([s,np.full(len(s),d)],-1),1/7.,3,seed=4)
        off=np.array([-wd,-wd+.45,-1.25,-1.0,-.62,-.42,.42,.62,1.0,1.25,wd-.55,wd,wd+1.5]);dz=np.array([.30,.10,.03,-.07,-.07,.02,.02,-.07,-.07,.03,.10,.34,.0]);Q=p[:,None]+n[:,None]*(off+0*.1)[None,:,None];Q[:,2:-3]+=n[:,None]*(N*.35)[:,None,None];Z=z[:,None]+dz[None];Z[:,[0,1,-3,-2]]+=.08*nt.fbm(Q[:,[0,1,-3,-2]],1/2.3,3,seed=9)
        if di: Z[:,-1]=np.maximum(H(Q[:,-1,0],Q[:,-1,1])+.05,Z[:,-2]-.8);Z[:,-2]=np.maximum(Z[:,-2],Z[:,-1]*.55+Z[:,-3]*.45)
        tp=np.clip(np.minimum(s,s[-1]-s)/11.,0,1);tp=tp*tp*(3-2*tp) if di else np.ones(len(s));Z=Z-(1-tp)[:,None]*.75   # 端は雪の斜面へ潜らせる
        V=np.concatenate([Q,Z[...,None]],-1);rm.grid(V[:,:4],'farshore_road');rm.grid(V[:,3:5],'farshore_rut');rm.grid(V[:,4:8],'farshore_road');rm.grid(V[:,7:9],'farshore_rut');rm.grid(V[:,8:],'farshore_road')
        if di:   # 谷側の石垣 + 笠石の雪
            a=p-n*wd;ha=H(a[:,0],a[:,1]);lo=np.minimum(ha,z)-1.2;z0_=z;tq=np.clip(np.minimum(s,s[-1]-s)/26.,0,1);tq=tq*tq*(3-2*tq);z=z*tq+(np.minimum(ha,z)-1.0)*(1-tq)
            hh=np.clip(z+.44-ha,0,6);qb=np.clip(.50+1.25*nt.fbm(np.stack([s,np.full(len(s),di*9.1)],-1),1/17.,3,seed=41),0,1.05)*(1 if di>1 else .6);hb=hh*qb;ha_=ha+.02   # 石垣に寄せた吹きだまり: 所々で天端まで埋め、黒い直線を途切れさせる
            V=np.stack([np.concatenate([a-n*(.30+1.35*hb)[:,None],(ha_-.22)[:,None]],1),np.concatenate([a-n*(.24+.55*hb)[:,None],(ha_+.42*hb)[:,None]],1),np.concatenate([a-n*.08,(ha_+1.06*hb-.05)[:,None]],1)],1);rm.grid(V,'snow_fine')
            for i in range(3,len(p)-3,3):   # 石垣の裾の木と茂み: 長い直線を割る
                if di>=3 and rng.random()<.42: q=a[i]-n[i]*rng.uniform(1.3,2.6);occ.add(circ(q,1.6));o.place(f'fir{rng.integers(5)}' if rng.random()<.7 else f'bare{rng.integers(4)}',trans(*q,float(H(q[:1],q[1:])[0])-.25)@rotz(rng.uniform(0,360))@scale(rng.uniform(.38,.75)))
            V=np.stack([np.concatenate([a-n*.22,lo[:,None]],1),np.concatenate([a-n*.10,(z+.42)[:,None]],1),np.concatenate([a+n*.28,(z+.42)[:,None]],1),np.concatenate([a+n*.28,(z-.2)[:,None]],1)],1);rm.grid(V,'farshore_terrace',smooth=False)
            V=np.stack([np.concatenate([a-n*.16,(z+.41)[:,None]],1),np.concatenate([a-n*.10,(z+.54+.04*N)[:,None]],1),np.concatenate([a+n*.1,(z+.60+.05*N)[:,None]],1),np.concatenate([a+n*.27,(z+.53)[:,None]],1),np.concatenate([a+n*.33,(z+.41)[:,None]],1)],1);rm.grid(V,'snow_fine');z=z0_
            k=(p[:,1]<950);ii=np.flatnonzero(k)
            if len(ii)>4: L=np.concatenate([(p+n*(wd+1.2))[ii],(p-n*(wd-.2))[ii][::-1]]);o.cut(L,-.9)
        # 街灯
        gap=15. if di==0 else 21.+di*2.2;pp,ss=resample(np.concatenate([p,z[:,None]],1),gap);tt,nn=tangents(pp)
        for i,a in enumerate(pp):
            if di>6 and i%2: continue
            e=-(wd-.35) if di else -(wd-1.0);o.place('lamp2' if di==0 and i%2==0 else 'lamp',trans(a[0]+nn[i,0]*e,a[1]+nn[i,1]*e,a[2])@rotz(np.degrees(np.arctan2(tt[i,1],tt[i,0]))),seed=int(rng.integers(1e6)))
        for i in range(0,len(p)-3,3): occ.add(np.stack([p[i]+n[i]*(wd-.2),p[i]-n[i]*(wd-.2),p[min(i+3,len(p)-1)]-n[i]*(wd-.2),p[min(i+3,len(p)-1)]+n[i]*(wd-.2)]))
    # 石段
    for si,s in enumerate(stairs):
        p,ss=resample(s,.46);t,n=tangents(p);z=H(p[:,0],p[:,1]);z=gaussian_filter1d(z,14,mode='nearest')+.12;yaw=np.degrees(np.arctan2(t[:,1],t[:,0]));w=2.4
        for i in range(len(p)):
            hz=max(.12,z[min(i+1,len(p)-1)]-z[i]+.10);rm.box((0,0,-hz/2-.35),(.50,w,hz+.9),'farshore_step',M=trans(p[i,0],p[i,1],z[i])@rotz(yaw[i]),skip='-z');rm.box((.02,0,.13),(.36,w-.3,.07),'snow_packed',M=trans(p[i,0],p[i,1],z[i])@rotz(yaw[i]),skip='-z') if (i*7+si)%5 else None
        k=slice(None,None,4);pk,zk,nk=p[k],z[k],n[k]
        for e in(-1,1):
            a=pk+nk*e*(w/2+.12);V=np.stack([np.concatenate([a-nk*.17,(zk-1.6)[:,None]],1),np.concatenate([a-nk*.17,(zk+.75)[:,None]],1),np.concatenate([a+nk*.17,(zk+.75)[:,None]],1),np.concatenate([a+nk*.17,(zk-1.6)[:,None]],1)],1);rm.grid(V,'rubble',smooth=False)
            V=np.stack([np.concatenate([a-nk*.21,(zk+.74)[:,None]],1),np.concatenate([a-nk*.12,(zk+.88)[:,None]],1),np.concatenate([a+nk*.12,(zk+.89)[:,None]],1),np.concatenate([a+nk*.21,(zk+.74)[:,None]],1)],1);rm.grid(V,'snow_fine')
        for i in range(8,len(p)-6,30):
            e=1 if (i//30)%2 else -1;o.place('lamp',trans(p[i,0]+n[i,0]*e*(w/2+.55),p[i,1]+n[i,1]*e*(w/2+.55),z[i]),seed=int(rng.integers(1e6)))
    o.mesh('roads',rm)
    # 家並み
    names=list(lib['h']);kind={n:lib['h'][n][0] for n in names};size={n:lib['h'][n][4] for n in names};recent=[];cnt={n:0 for n in names};houses=[];cl=Clash(lib['h']);[cl.raw(np.asarray(q_)[:,:2],np.asarray(q_)[:,:2]) for q_ in res_quads()]
    def choose(r,x,di):
        if di==0: pool=[n for n in names if kind[n]=='w']*2+['han1','han2','han4','flat5','row1','tall1','gab5','han3'] if -110<x<210 else [n for n in names if kind[n] in 's']+['ware3','ware4','barn1','gab6']
        elif x<-90: pool=[n for n in names if kind[n]=='s']*3+['gab2','gab6','flat1','flat6','barn1','barn2','gab4','flat4']
        elif di<5: pool=[n for n in names if kind[n] in 'hhl']*2+[n for n in names if kind[n] in 'g']
        else: pool=[n for n in names if kind[n] in 's']*2+['gab2','gab4','flat1','flat3','flat4','flat6','barn1','barn2','row3','hip1','mill']
        c=[n for n in pool if n not in recent[-7:]] or pool;n=c[int(r.integers(len(c)))];recent.append(n);return n
    for di,d,q in roads:
        p,s=resample(q,3.);v=min((v for v in RZ if v[0]==d),key=lambda v:np.hypot(*(v[1][0]-q[0])));rz_=np.interp(s,np.linspace(0,s[-1],len(v[2])),v[2])
        wd=3.0 if di else 4.6;L=s[-1];tt,nn=tangents(p);c=rng.uniform(0,3)
        while c<L-3:
            i=min(np.searchsorted(s,c+4),len(s)-1);x0,y0=p[i];cd=float(T.coast_dist(x0+nn[i,0]*8,y0+nn[i,1]*8))
            if rng.random()>dens(x0,y0,cd): c+=rng.uniform(4,10);continue
            done=False
            for tr in range(6):
                n=choose(rng,x0,di) if tr<4 else str(rng.choice(['cot2','gab5','cot3','tall1','han3']));w,dp,_=size[n];sc=rng.uniform(.94,1.06);u=c+w*sc/2
                if u>L-w/2: continue
                q=np.array([np.interp(u,s,p[:,k]) for k in(0,1)]);ta=np.array([np.interp(max(u-w/2,0),s,p[:,k]) for k in(0,1)]);tb=np.array([np.interp(u+w/2,s,p[:,k]) for k in(0,1)]);tg=nrm(tb-ta);nr=np.array([-tg[1],tg[0]])
                yaw=np.degrees(np.arctan2(nr[1],nr[0]))-90+rng.normal(0,1.8)+(rng.choice([-1,1])*rng.uniform(3,12) if di>5 or x0<-130 else 0)
                x,y=q+nr*(wd+.75+(1.5 if di else 1.)+rng.uniform(0,1.2 if di else .5));f=SC.foot(x,y,yaw,(w+.7)*sc,(dp+.6)*sc)
                if not occ.free(f) or (T.coast_dist(f[:,0],f[:,1])<2).any() or oncrag(f) or cl.hit(n,x,y,yaw,w,dp,sc): continue
                hz=H(f[:,0],f[:,1]);rz=float(np.interp(u,s,rz_));zb=max(rz+.12,hz.max()-1.4)
                occ.add(f);cl.add(n,x,y,yaw,w,dp,sc);cnt[n]+=1;houses.append((x,y,zb,yaw,w,dp));put(n,trans(x,y,zb)@rotz(yaw)@scale(sc,sc,sc*rng.uniform(.96,1.06)),seed=int(rng.integers(1e6)),lit=glow(x,y,rng));c+=w*sc+rng.uniform(.15,1.5 if di<5 else 5.);done=True;break
            if not done: c+=1.5
    # 二列目: 道の谷側の空き地に背中合わせの離れ
    P=SC.poisson(rng,-330,330,700,1010,15.,mask=lambda q:(lambda d:np.where((d>14)&(d<232),.9,0.))(T.coast_dist(q[:,0],q[:,1])))
    for x,y in P:
        n=str(rng.choice(['cot1','cot2','cot3','cot4','cot5','cot6','barn2','gab2','flat6','gab6']));w,dp,_=size[n];d=float(T.coast_dist(x,y));g=np.array([float(T.coast_dist(x+3,y)-T.coast_dist(x-3,y)),float(T.coast_dist(x,y+3)-T.coast_dist(x,y-3))]);yaw=np.degrees(np.arctan2(g[1],g[0]))-90+rng.choice([0,0,90,-90,0])+rng.normal(0,7);f=SC.foot(x,y,yaw,w+.8,dp+.8)
        if rng.random()>dens(x,y,d) or not occ.free(f,.25) or oncrag(f) or cl.hit(n,x,y,yaw,w,dp,1.06): continue
        hz=H(f[:,0],f[:,1]);occ.add(f);cl.add(n,x,y,yaw,w,dp,1.06);cnt[n]+=1;houses.append((x,y,0,yaw,w,dp));put(n,trans(x,y,max(hz.min()+.35,hz.max()-1.5))@rotz(yaw)@scale(rng.uniform(.92,1.06)),seed=int(rng.integers(1e6)),lit=glow(x,y,rng))
    print('家',len(houses),cnt,round(time.time()-t0,1),flush=True)
    # 庭の小物と木
    nc=0
    for x,y in SC.poisson(rng,-335,330,700,1000,7.,mask=lambda q:(lambda d:np.where((d>14)&(d<225),.75,0.))(T.coast_dist(q[:,0],q[:,1]))):
        yaw=rng.uniform(0,360);f=SC.foot(x,y,yaw,4.4,4.4);f=f-f.mean(0)+[x,y]
        if rng.random()>dens(x,y,float(T.coast_dist(x,y)))+.15 or not occ.free(f): continue
        occ.add(f);nc+=1;u=normal1(x,y);xx=nrm(np.cross([0,1.,0],u));o.place(f'clutter{rng.integers(len(lib["c"]))}',frame((x,y,h1(x,y)),xx,np.cross(u,xx),u)@rotz(yaw),seed=1)
    tr=0;T_=SC.poisson(rng,-350,370,665,1110,lambda q:np.interp(T.coast_dist(q[:,0],q[:,1]),[0,150,240,330],[5.2,5.2,6.,9.]),mask=lambda q:(lambda d:np.where(d>9,np.interp(d,[9,60,150,230,330],[.35,.6,.8,.8,.45]),0.))(T.coast_dist(q[:,0],q[:,1])))
    for x,y in T_:
        f=SC.foot(x,y,0,2.2,2.2)-[0,1.1]
        if np.hypot(x-CASTLE[0],y-CASTLE[1])<60 or not occ.free(f) or cl.inside(x,y): continue
        d=float(T.coast_dist(x,y));n=f'fir{rng.integers(5)}' if rng.random()<np.interp(d,[0,60,160,240],[.35,.5,.75,.95]) else f'bare{rng.integers(4)}';s=rng.uniform(.6,1.1);o.place(n,trans(x,y,h1(x,y)-.15)@rotz(rng.uniform(0,360))@scale(s,s,s*rng.uniform(.9,1.15)));tr+=1
    # 岬の北の斜面(x<-400): 離れた農家・石垣の牧・木立で空白を埋める
    nh2=0;Hn=lambda q:T.height(q[:,0],q[:,1])
    for x,y in SC.poisson(rng,-650,-340,985,1245,27.,mask=lambda q:(lambda d:np.where((d>9)&(d<120),np.interp(d,[9,50,120],[.95,.8,.4]),0.))(T.coast_dist(q[:,0],q[:,1]))):
        if x>-405 and y<1010: continue
        n=str(rng.choice(['cot1','cot2','cot3','cot5','cot6','flat1','gab2','barn1','barn2','flat6']));w,dp,_=size[n];g=np.array([float(T.coast_dist(x+3,y)-T.coast_dist(x-3,y)),float(T.coast_dist(x,y+3)-T.coast_dist(x,y-3))]);yaw=np.degrees(np.arctan2(g[1],g[0]))-90+rng.normal(0,14);f=SC.foot(x,y,yaw,w+.8,dp+.8);hz=Hn(f)
        if hz.max()-hz.min()>4.5 or cl.hit(n,x,y,yaw,w,dp,1.06,slack=0.): continue
        cl.add(n,x,y,yaw,w,dp,1.06)
        if x>-455: occ.add(f)
        put(n,trans(x,y,max(hz.min()+.3,hz.max()-1.6))@rotz(yaw)@scale(rng.uniform(.92,1.06)),seed=int(rng.integers(1e6)),lit=float(rng.uniform(.6,1.4)));nh2+=1;c_=f.mean(0);houses.append((x,y,0,yaw,w,dp))
        q=np.array([[x+rng.uniform(-9,9),y-rng.uniform(5,8)]]);o.place('lamp',trans(*q[0],float(Hn(q)[0])),seed=1)
        for k in range(rng.integers(1,3)): q=c_+rng.normal(0,9,2);(o.place(f'clutter{rng.integers(len(lib["c"]))}',trans(*q,float(Hn(q[None])[0])-.1)@rotz(rng.uniform(0,360)),seed=1) if np.hypot(*(q-c_))>8.5 else None)
    hq=np.array([v[:2] for v in houses[-nh2:]]);P=SC.poisson(rng,-690,-340,985,1258,5.6,mask=lambda q:(lambda d:np.where(d>7,np.clip(nt.fbm(q,1/46.,3,seed=77)*1.7+np.interp(d,[7,60,200],[.10,.30,.62]),0,.92),0.))(T.coast_dist(q[:,0],q[:,1])));zz=Hn(P)
    for (x,y),z_ in zip(P,zz):
        if np.hypot(hq[:,0]-x,hq[:,1]-y).min()<8.5 or cl.inside(x,y) or (x>-455 and y<1150 and not occ.free(SC.foot(x,y,0,2.2,2.2)-[0,1.1])): continue
        s=rng.uniform(.55,1.1);o.place(f'fir{rng.integers(5)}' if rng.random()<.86 else f'bare{rng.integers(4)}',trans(x,y,z_-.25)@rotz(rng.uniform(0,360))@scale(s,s,s*rng.uniform(.9,1.15)));tr+=1
    print('北の斜面の家',nh2)
    print('小物',nc,'木',tr,round(time.time()-t0,1),flush=True)
    np.savez(O.BUILD+'/farshore_town_layout.npz',houses=np.array(houses))
