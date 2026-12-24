"""家以外のすべて: 横道の雪面(轍・除雪の土手)、石段、街灯、祭りの吊り灯り、庭(ノルマの増幅器)、樹木、人、目玉の配置。"""
from field import *
from core.mb import *
from core.out import Out as LO
from core import trees as TR, snow as S, native as nt, scatter as SC
import fields as FL, layout as LY, houses as HS, props as PR, heroes as HR, plaza as PZ
from scipy.spatial import cKDTree
from collections import Counter
def cell(x,y): r=np.hypot(x,y);v=LY.in_view(x,y);return ((20. if r<150 else 26. if r<260 else 40.) if v else 64.),v
def roads_mesh(o,F,R,LN,rng):
    E=cKDTree(np.concatenate([np.stack([l[0,:2],l[-1,:2]]) for l in LN]));m=MB(8)
    for d,q in R:
        c=q[len(q)//2];near=LY.in_view(*c[:2]) or np.hypot(c[0],c[1]-80)<230
        for a in range(0,len(q)-1,400):
            p=q[a:a+401];st=1 if d in(56,84,113,143) and -140<c[0]<130 and c[1]<205 else (2 if near else 4);p=p[::st] if len(p[::st])>3 else p;t=nrm(np.gradient(p[:,:2],axis=0));n=np.stack([-t[:,1],t[:,0]],-1);u=np.array([-3.0,-2.75,-2.5,-2.2,-1.9,-1.6,-1.3,-1.08,-.9,-.72,-.5,-.2,.2,.5,.72,.9,1.08,1.3,1.6,1.9,2.2,2.5,2.75,3.0]);s=np.arange(len(p))*.4*st+a*.4
            wob=.35*nt.fbm(np.stack([s,s*0+d],-1),1/14.,2,seed=3);P=p[:,None,:2]+n[:,None]*u[None,:,None];Q=P.reshape(-1,2);N=nt.fbm(Q,1/1.3,3,seed=41).reshape(P.shape[:2]);N2=nt.fbm(Q,1/6.,2,seed=43).reshape(P.shape[:2]);gap=np.repeat(E.query(p[:,:2])[0][:,None],len(u),1);bm=np.clip((gap-1.6)/1.2,0,1)
            au=np.abs(u);z=.03*N+bm*.34*np.exp(-((au-2.45)/.33)**2)*(1+.7*N);w=u[None]-wob[:,None];rut=np.exp(-((np.abs(w)-.72)/.20)**2);foot=np.exp(-(w/.42)**2)*(.5+.5*N);z=z-.085*rut-.04*foot+.05;z=np.where(au>=2.95,-.55,z);V=np.concatenate([P,(p[:,None,2]+z)[...,None]],-1)
            k=rut+.55*foot+.35*N2+.25*N;kk=.25*(k[:-1,:-1]+k[1:,:-1]+k[:-1,1:]+k[1:,1:]);ua=.5*(au[:-1]+au[1:]);mt=np.where(ua>2.15,'snow_fine',np.where(kk>.60,'town_rut','town_road'));mt=np.where((ua>1.75)&(kk<.25),'snow_fine',mt)
            na,nb=V.shape[:2];I=np.arange(na*nb).reshape(na,nb);g=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,4)[:,::-1];FF=np.concatenate([g[:,[0,1,2]],g[:,[0,2,3]]]);VV=V.reshape(-1,3);nn=np.cross(VV[FF[0,1]]-VV[FF[0,0]],VV[FF[0,2]]-VV[FF[0,0]])
            if nn[2]<0: FF=FF[:,::-1]
            ids=np.zeros(mt.shape,np.int32);[np.putmask(ids,mt==q_,m._mat(q_)) for q_ in('snow_fine','town_rut','town_road')];m.raw(VV,FF,'snow_fine',uv=VV[:,:2],r=rng.random(len(FF)));m.M[-1]=np.concatenate([ids.ravel()]*2)
        F.dent(q,2.55,.30,.5)
    o.mesh('roads',m)
def stairs_mesh(o,F,LN,rng):
    m=MB(9)
    for c in LN:
        L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(c[:,:2],axis=0),axis=1))]);n=max(3,int(L[-1]/.95));e=np.linspace(0,L[-1],n+1);A=np.stack([np.interp(e,L,c[:,k]) for k in range(3)],-1);side=rng.choice([-1,1]);rail=[];gz=np.maximum(F.H(A[:,0],A[:,1]),A[:,2]-.3)
        for i in range(n):
            a,b=A[i],A[i+1];mid=(a+b)/2;yaw=np.degrees(np.arctan2(b[1]-a[1],b[0]-a[0]));l=np.linalg.norm(b[:2]-a[:2]);M=trans(mid[0],mid[1],mid[2]+.04)@rotz(yaw);m.box((0,0,-.35),(l+.02,2.2,.7),'ashlar',M=M,r=rng.random());h=rng.uniform(.07,.13);[m.box((0,s*.80,h/2),(l*.96,.52+.08*rng.random(),h),'snow_fine',M=M) for s in(-1,1)];m.box((.02,rng.normal(0,.03),.02),(l*.88,.95,.045),'town_road',M=M,r=rng.random())
            if i%2==0: p=xf(np.array([0,side*1.02,0]),M);m.cyl(p-[0,0,.2],p+[0,0,.95],.024,'iron',n=5);rail.append(p+[0,0,.95])
        if len(rail)>1: m.tube(np.array(rail),.028,'iron',n=5);m.tube(np.array(rail)-[0,0,.45],.014,'iron',n=4)
        F.dent(c,1.15,.35,.4)
    o.mesh('stairs',m)
def heroes(o,F,occ,B,HE,log):
    for n,x,y,yaw,z in LY.HERO:
        h=HE[n];b=h['bbox']
        if n not in o.d['protos']: o.proto(n,h['mesh'],[],h['special'])
        M=trans(x,y,z)@rotz(yaw);o.place(n,M);c,v=cell(x,y);B.add(n,h['lights'],M,5,1.15,14.,True);F.pad(LY.fbox(x,y,yaw,b),z,2.,.5,'cut')
def lamps(o,F,occ,R,B,PP,rng):
    k=0
    for d,q in R:
        c=q[len(q)//2];s=rng.uniform(3,9);L=.4*len(q);side=1
        while s<L-2:
            i=int(s/.4);p=q[i];t=nrm(q[min(i+2,len(q)-1)][:2]-q[max(i-2,0)][:2]);v=LY.in_view(*p[:2]);sec=LY.sector(*p[:2])
            for sd in(side,-side):
                a=p[:2]+np.array([-t[1],t[0]])*2.62*sd
                if not occ.pt(*a,4|2|8): break
            else: s+=2.;continue
            side=-side;n=['lamp_a','lamp_c','lamp_b'][int(rng.choice(3,p=[.5,.35,.15]))];hz=float(F.H(*a))
            if abs(hz-p[2])>.42: s+=2.;continue
            M=trans(a[0],a[1],hz-.04)@rotz(np.degrees(np.arctan2(t[1],t[0])));o.place(n,M);ce,_=cell(*a);B.add(n,PP[n]['lights'],M,int(k),1.,ce,v);k+=1;s+=rng.uniform(17,25)*(1. if sec in('T1','T2','T3') else 1.5 if sec!='T6' else 2.6)
    return k
def festoons(o,F,occ,R,B,rng):
    """横道を跨ぐ祭りの吊り灯り(町の中心だけ)"""
    m=MB(21);k=0;pl=MB(22)   # pl: 綱の両端を受ける木の柱(乱数を引かない)
    for d,q in R:
        if d not in(56,84,113,143): continue
        s=rng.uniform(5,14);L=.4*len(q)
        while s<L-4:
            i=int(s/.4);p=q[i];s+=rng.uniform(13,22)
            if not(-140<p[0]<110 and 20<p[1]<200): continue
            t=nrm(q[min(i+2,len(q)-1)][:2]-q[max(i-2,0)][:2]);n=np.array([-t[1],t[0]]);e=[p[:2]+n*3.35*sd+t*rng.uniform(-1.5,1.5) for sd in(-1,1)]
            if not all(occ.pt(*x,4) for x in e): continue
            P=catenary((*e[0],p[2]+rng.uniform(4.0,4.6)),(*e[1],p[2]+rng.uniform(4.0,4.6)),.55,16);m.tube(P,.012,'iron',n=3);[pl.cyl((*Z_[:2],float(np.ravel(F.H(Z_[0],Z_[1]))[0])-.5),(*Z_[:2],Z_[2]+.10),.060,'wood_dark',r1=.042,n=7) for Z_ in(P[0],P[-1])];c,v=cell(*p[:2]);sp=['tungsten','window','lantern_red','lantern_blue','oil','lantern_green'][int(rng.choice(6,p=[.46,.22,.05,.05,.18,.04]))];B.add(f'fest{k}',[LO.light_mesh(HS.beads(P-[0,0,.09],.065,.48),spd=sp,L=130. if 'lantern' not in sp else 100.)],I4(),k,1.,18.,v) if False else B.addw(HS.beads(P-[0,0,.09],.065,.48),sp,68. if 'lantern' not in sp else 60.,p[0],p[1],c,v);k+=1
    m.add(pl.build());o.mesh('festoon',m);return k
YARD=dict(T1=(('fence_w',0),('laundry_a',2),('shed_a',2),('shed_b',1),('shed_c',2),('wood_a',3),('wood_b',3),('snowman_a',2),('snowman_b',1),('barrels_a',2),('barrels_b',2),('boat_a',2),('boat_b',2),('boat_c',1),('sled_a',1),('sled_b',1),('well',1),('bench',2),('xtree_0',3),('xtree_1',2),('green',1),('dove',1),('hives',1),('bare_3',3),('bare_0',2),('fir_0',2),('laundry_b',2)),)
YARD['T3']=YARD['T1'];YARD['T2']=YARD['T1']+(('fir_1',3),('fir_2',2),('bare_1',3),('xtree_2',1));YARD['T5']=YARD['T2'];YARD['T6']=YARD['T4']=tuple((a,b) for a,b in YARD['T2'] if a not in('xtree_2','green'))+(('hay',5),('hives',2),('goat',3))
def yards(o,F,occ,HH,H,B,PP,rng,R):
    """家ごとに庭を割り、垣根→大物→小物の順に空きへ置く"""
    cnt=Counter()
    def put(n,x,y,a,m=.08,s=1.,bit=16,bits=255):
        b=PP[n]['box'];f=LY.fbox(x,y,a,[v*s for v in b],m)
        if not allowed(f[:,0],f[:,1],.3).all() or not occ.free(f,bits): return False
        zz=F.H(f[:,0],f[:,1]);z=float(F.H(x,y))
        if zz.max()-zz.min()>1.5 and n[:4] not in('fenc','lowh','hedg','lamp','bare','fir_','pine','xtre'): return False
        if LY.in_view(x,y):
            top=z+float(PP[n]['top'])*s
            if top>LY.zlimit(x,y,LY.sector(x,y))+.3: return False
        occ.add(f,bit);M=trans(x,y,z-.05)@rotz(a)@scale(s);o.place(n,M);c,v=cell(x,y);B.add(n,PP[n]['lights'],M,int(abs(x*13+y*7)),1.,c,v) if PP[n]['lights'] else None;cnt[LY.sector(x,y)]+=1;cnt[n]+=1;return True
    for j,(n,x,y,yaw,z,lit,sec,d,side) in enumerate(HH):
        b=H[n]['bbox'];a=np.radians(yaw);R2=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]);W=lambda u,v:np.array([x,y])+R2@np.array([u,v]);dep=rng.uniform(3.6,6.2)
        fk=['fence_w','fence_g','fence_r','hedge'][int(rng.choice(4,p=[.30,.14,.28,.28]))];w=b[1]-b[0];nseg=max(1,int(round(w/3.1)))
        if rng.random()<.8:
            for k in range(nseg): put(fk,*W(b[0]+(k+.5)*w/nseg,b[3]+dep),yaw+rng.normal(0,1.5),-.12)
            for s in(0,1):
                for k in range(int(dep/3.1+.3)): put(fk,*W(b[s]+(.25 if s else -.25),b[3]+1.7+3.05*k),yaw+90,-.12)
        T=YARD[sec];ns,ws=zip(*T);ws=np.array(ws,float);ws/=ws.sum()
        for t in range(int(rng.integers(5,11))):
            q=ns[int(rng.choice(len(ns),p=ws))];r=rng.random()
            if r<.62: u,v=rng.uniform(b[0],b[1]),b[3]+rng.uniform(.8,dep-.4)
            elif r<.9: u=(b[0]-rng.uniform(.6,3.) if rng.random()<.5 else b[1]+rng.uniform(.6,3.));v=rng.uniform(b[2]+.5,b[3])
            else: u,v=rng.uniform(b[0],b[1]),b[2]-rng.uniform(.2,.5)
            put(q,*W(u,v),yaw+90*int(rng.integers(4))+rng.normal(0,6))
    return cnt,put
def groves(o,F,occ,put,PP,rng):
    """街区の隙間と町外れの木立: ポアソン散布"""
    def mask(P):
        x,y=P[:,0],P[:,1];d=T.coast_dist(x,y);n=nt.fbm(P,1/38.,3,seed=91);ok=allowed(x,y,1.);far=np.hypot(x,y-90);dens=np.clip(.35+.9*n,0.02,1);edge=ss(150,420,d)+ss(170,420,np.abs(x))+ss(-20,-140,y);return ok*np.clip(dens*(.55+.8*np.clip(edge,0,1)),0,1)*(y<640)*np.where(y<-70,.45,1.)
    P=SC.poisson(rng,-478,418,-300,640,lambda P:np.where((np.abs(P[:,0])<180)&(P[:,1]>-20)&(P[:,1]<200),4.6,10.5+5*nt.fbm(P,1/50.,2,seed=17)),mask,k=1.8);k=0;sm=['bare_0','bare_3','bare_1','fir_0','bare_2','fir_1'];bg=['fir_1','fir_2','fir_3','pine_0','pine_1','pine_2','pine_1','bare_1','bare_2']
    for x,y in P:
        town=abs(x)<180 and -20<y<200;c=sm if town else bg;q=c[int(rng.integers(len(c)))]
        if put(q,x,y,rng.uniform(0,360),0.,rng.uniform(.75,1.2)): k+=1
    return k
def people(o,F,occ,R,LN,FO,rng,n=90):
    K=list(FO);C=[]
    for d,q in R:
        for i in range(0,len(q),25):
            x,y=q[i][:2];s=LY.sector(x,y);w=(3. if LY.in_view(x,y) else 1.)*(1.6 if s in('T1','T3') else 1. if s=='T2' else .45)
            C.append((x,y,q[i][2],np.degrees(np.arctan2(q[min(i+3,len(q)-1)][1]-q[max(i-3,0)][1],q[min(i+3,len(q)-1)][0]-q[max(i-3,0)][0])),w))
    C=np.array(C);p=C[:,4]/C[:,4].sum();k=0
    for i in rng.choice(len(C),n//2,replace=False,p=p):
        x,y,z,a,_=C[i];g=int(rng.choice([1,2,2,3,4]));dr=rng.choice([90,-90]);t=np.radians(a);off=rng.uniform(-1.2,1.2)
        for j in range(g): q=[k_ for k_ in K if 'skate' not in k_][int(rng.integers(len(K)-4))];u=off+(j-(g-1)/2)*.65;v=rng.normal(0,.35);o.place(q,trans(x-np.sin(t)*u+np.cos(t)*v,y+np.cos(t)*u+np.sin(t)*v,z+.0)@rotz(a+dr+rng.normal(0,14))@scale(rng.uniform(.95,1.05)));k+=1
    return k
def field_rows(o,F,occ,put,PP,rng):
    '''段の庭と畑: 横道に平行な石垣の段・果樹の列・菜園の囲い(T1上段 / T4 / T5 / T6)。空いた街区を規則で埋める'''
    k=0;bad=set();short=lambda run:bad.update(id(e) for _,e in run) if len(run)<5 else None   # 16m に満たない生け垣・柵の切れ端は残さない(俯瞰で黒い棒に見える)
    for d in range(36,330,7):
        for l in T.iso_road(d+.01,step=3.2,xr=(-440,410),yr=(-150,650)):
            if len(l)<6: continue
            t=nrm(np.gradient(l,axis=0));a=np.degrees(np.arctan2(t[:,1],t[:,0]));n=nt.fbm(l,1/42.,2,seed=300+d//21);run=[];last=-9
            for i in range(1,len(l)-1):
                x,y=l[i];s=LY.sector(x,y);up=s=='T1' and y<112
                if not up: continue
                if s=='T6' and rng.random()<.45: continue
                m=(d//7)%3
                q=['fence_g','bare_3','hedge'][m] if n[i]>-.10 else ['fence_w',('xtree_0' if i%4==0 else 'bare_3'),None][m]
                if q is None: continue
                ok=put(q,x,y,a[i]+rng.normal(0,1.2),-.15 if m!=1 else 0.);k+=ok
                if ok and q in('hedge','fence_g','fence_w'):
                    if i!=last+1: short(run);run=[]
                    run.append((q,o.d['inst'][q][-1]));last=i
            short(run)
    for q in('hedge','fence_g','fence_w'): o.d['inst'][q]=[e for e in o.d['inst'].get(q,[]) if id(e) not in bad]
    return k-len(bad)
def glass(o,F,occ,put,rng):
    '''左手前の段の庭に、灯りのともる温室と物置を散らす'''
    k=0
    for _ in range(400):
        x=rng.uniform(-105,-20);y=rng.uniform(22,112)
        if LY.sector(x,y)!='T1' or k>=11: continue
        k+=put(['green','shed_a','shed_c','green','well','hives'][int(rng.integers(6))],x,y,rng.choice([0,90,180])+rng.normal(0,5),.5)
    return k
def farm(o,F,occ,put,PP,rng):
    '''納屋の周りの囲い場: 柵の四角・干し草・山羊'''
    c=Counter()
    for x,y,a in LY.PENS:
        R=_r(a);W=lambda u,v:np.array([x,y])+R@np.array([u,v]);q=lambda n,u,v,da:put(n,*W(u,v),a+da,.25 if n=='fence_r' else -.12,1.,16,231 if n=='fence_r' else 247)
        for i in range(4): c['f']+=q('fence_r',-5.1+3.4*i,-5.2,0);c['f']+=q('fence_r',-5.1+3.4*i,5.2,0) if i!=1 else 0
        for i in range(3): [q('fence_r',s*6.9,-3.4+3.4*i,90) for s in(-1,1)]
        q('hay',3.9,2.6,0);q('shed_b',-4.2,1.6,0);q('barrels_a',.6,3.6,20);c['g']+=sum(q('goat',rng.uniform(-6,6),rng.uniform(-4.4,.2),rng.uniform(0,360)) for _ in range(9))
    return c
def _r(a): a=np.radians(a);return np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])
def stories(o,F,occ,HH,H,FO,B,PP,rng,log):
    '''小さな物語: 屋根の上の煙突掃除人と黒猫(T1) / 灯りを持って礼拝堂へ登る列(T5) / 裏の斜面の橇遊び(T6)'''
    # 屋根の物語: 掃除人は市庁舎の棟(背後が残照の海なので、横向きの輪郭だけが立つ)。猫は手前の家の棟から見上げる
    th=HR.load_all()['townhall']['size'];M=o.d['inst']['townhall'][0][0].astype(float);o.proto('sweep',sweep((th['ridge']-th['H'])/(th['d']/2)));o.place('sweep',M@trans(5.3,th['d']/2,th['ridge']+.05))
    C=[(np.hypot(x+32.4,y-58),n,x,y,yaw,z) for n,x,y,yaw,z,*_ in HH if H[n]['size']['axis']=='x'];r_,n,x,y,yaw,z=min(C)
    if r_<16: h=H[n]['size'];o.proto('cat',cat());a=np.radians(yaw);X=(((-33.15 if r_<4 else x-1.)-x)*np.cos(a));o.place('cat',trans(x,y,z)@rotz(yaw)@trans(float(np.clip(X,-h['w']/2+.5,h['w']/2-.5)),h['d']/2,h['ridge']+.17)@rotz(-yaw)@scale(1.25))
    log('屋根の物語 猫',n,round(x),round(y),round(r_,1))
    K=[k for k in FO if 'carry' in k];L=[]
    for i in range(16):   # 礼拝堂への列: 道沿い
        a=np.radians(-60);u=np.array([np.sin(a),-np.cos(a)]);v=np.array([np.cos(a),np.sin(a)]);p=np.array([322.,628.])+u*(3.6 if i else 3.0)-v*(2.0*i-.3);zz=float(F.H(*p));o.place(K[i%len(K)],trans(p[0],p[1],zz)@rotz(120 if i==0 else -60+90+180));q=MB();q.sphere((p[0]-.2,p[1]+.2,zz+1.25),(.075,.075,.13),'x',7,5);L.append(LO.light_mesh(q,spd='candle',L=300.))
    B.add('t5line',L,I4(),1,1.,40.)
    C=[k for k in FO if 'child' in k]
    i=0;SL=[]
    for _ in range(900):
        if i>=9: break
        x=rng.uniform(-64,6);y=-60-rng.uniform(0,26)
        if any(occ.pt(x+u,y+v,1|2|4|8|16) for u,v in((0,0),(1.6,0),(-1.6,0),(.8,-.6),(0,3),(0,-3),(2.5,9))): continue
        if any(occ.pt(x+u,y+v,1|2|4|8|16|32) for u in(-.8,.8) for v in range(-14,17)): continue   # 筋が柵や畝を横切らない所だけ
        z=float(F.H(x,y));SL.append(np.array([(x,y-14),(x+rng.normal(0,.5),y-1),(x+rng.normal(0,1.5),y+16)]));occ.add(LY.fbox(x,y,0,(-2,2,-3,3)),16)
        if i%3==0: o.place('snowman_b',trans(x+2.5,y+9,float(F.H(x+2.5,y+9)))@rotz(180));occ.add(LY.fbox(x+2.5,y+9,0,(-1,1,-1,1)),16)
        o.place(['sled_a','sled_b'][i%2],trans(x,y,z-.1)@rotz(180));o.place(C[i%len(C)],trans(x+.8,y-.6,float(F.H(x+.8,y-.6)))@rotz(170));i+=1
    FL.rutmesh(o,FL.Ground(F),SL);log('橇の子',i)
def cat():
    """棟に座って前足をそろえた白茶の猫(赤煉瓦を背にしても沈まない明るい体)(横顔が輪郭で読める)。正面は +X"""
    c=MB(4);t='cloth_cream';w='cloth_cream';g='town_cat';c.sphere((-.03,0,.16),(.145,.115,.165),t,12,9);c.sphere((.055,0,.25),(.085,.085,.135),t,10,8);c.sphere((.09,0,.24),(.062,.062,.10),w,8,6);c.sphere((.095,0,.425),(.082,.078,.072),t,12,8);c.sphere((.165,0,.405),(.034,.040,.028),w,7,5);c.sphere((.197,0,.415),(.010,.012,.008),'stucco_pink',5,4)
    for s in(-1,1):
        c.lathe([(.034,0),(.004,.075)],4,g,M=trans(.08,s*.047,.478)@rotx(-s*12));c.cyl((.085,s*.036,.22),(.115,s*.036,.01),.025,t,n=7);c.sphere((.128,s*.036,.015),(.040,.028,.022),w,7,5);c.sphere((-.055,s*.085,.09),(.10,.050,.09),g,9,6);c.sphere((.158,s*.036,.440),(.010,.012,.013),'timber_tar',5,4)
    c.tube([(-.15,.02,.05),(-.27,.05,.035),(-.38,.03,.05),(-.45,-.02,.12),(-.44,-.03,.20)],.026,g,n=7);c.sphere((.075,0,.462),(.070,.066,.045),g,10,6);return c
def drift(m,s,tn):
    """煙突の足元の雪: 壁ぎわだけ少し高く、縁は屋根の雪の下へ沈む一枚(円盤に見えない)"""
    u=np.linspace(-1.05,1.05,23)[:,None];d=np.linspace(.27,1.15,12)[None];x=u+0*d;y=d+0*u;e=np.clip(np.minimum((1.05-abs(u))/.45,(1.15-d)/.45),0,1);e=e*e*(3-2*e)
    z=.15-y*tn+.20*np.exp(-(np.maximum(abs(x)-.28,0)/.30)**2-(y-.27)/.26)-.16*(1-e)+.02*np.sin(3.1*x+s)*e;V=np.stack([x,s*y,z],-1);n=np.cross(V[12,5]-V[11,5],V[11,6]-V[11,5]);m.grid(V if n[2]>0 else V[:,::-1],'snow_fine')
def sweep(tn):
    """煙突掃除: 棟にまたがって煙突へ身を乗り出し、丸ブラシを口へ差し込む横向きの人。原点=棟、X=棟方向、煙突は x=0"""
    m=MB(5);el=lambda a,b:[(a*np.cos(t),b*np.sin(t)) for t in np.linspace(0,2*np.pi,11)[:-1]];ct='town_soot'
    m.box((0,0,-.12),(.66,.62,2.1),'brick');m.box((0,0,.93),(.80,.76,.11),'stone');m.box((0,0,.62),(.72,.68,.07),'stone');m.lathe([(.135,.96),(.115,1.18),(.15,1.23),(.15,1.29),(.11,1.30),(.10,1.10)],12,'rooftile');[drift(m,s,tn) for s in(-1,1)]
    # ブラシと竿
    rod=np.array([(.0,0,1.26),(-.05,0,1.6),(-.14,0,2.1),(-.27,0,2.75)]);m.tube(spline(rod,12),.016,'wood_light',n=6);m.lathe([(.02,1.29),(.15,1.33),(.185,1.38),(.15,1.43),(.02,1.47)],16,'timber_tar');m.lathe([(.03,1.47),(.03,1.53)],8,'brass')
    # 体: 腰→肩(前傾)、足は両側の斜面へ
    H0=np.array([-.98,0,.40]);SH=np.array([-.60,0,1.02]);m.sweep(spline([H0-[.06,0,.12],H0,(H0+SH)/2+[-.05,0,.02],SH,SH+[.05,0,.10]],10),el(1.,1.15),ct,scl=[.15,.19,.20,.195,.19,.19,.195,.19,.15,.07],up=(0,1,0.01))
    for s in(-1,1):
        yk=.40;zk=.40-.12;yf=.62;zf=.24-yf*tn*.98
        m.sweep(spline([H0+[0,s*.09,-.02],(-.70,s*yk,zk),(-.86,s*yf,zf+.10)],8),el(1,1),'wood_dark',scl=np.linspace(.115,.068,8),up=(1,0,.01));m.sphere((-.80,s*(yf+.02),zf+.04),(.15,.065,.06),'timber_tar',9,6)
        hd=np.array([-.075 if s<0 else -.125,s*.03,1.72 if s<0 else 2.00]);m.sweep(spline([SH+[-.02,s*.17,-.03],(-.30,s*.29,1.36 if s>0 else 1.18),hd],8),el(1,1),ct,scl=np.linspace(.080,.052,8),up=(0,1,.01));m.sphere(hd,.058,'cloth_cream',8,6)
    HD=np.array([-.45,0,1.34]);m.cyl(SH+[.06,0,.08],HD-[.0,0,.06],.055,'stucco_pink',n=8);m.sphere(HD,(.105,.090,.118),'stucco_pink',14,10);m.sphere(HD+[.105,0,-.008],(.030,.020,.022),'stucco_pink',7,5);m.sphere(HD+[.088,0,-.052],(.030,.062,.018),'cloth_cream',8,5);m.sphere(HD+[-.035,0,.015],(.095,.098,.115),'wood_mid',12,8)
    for s in(-1,1): m.sphere(HD+[.088,s*.036,.020],(.010,.011,.013),'timber_tar',6,4)
    A=trans(*(HD+[-.012,0,.065]))@roty(12);m.lathe([(.175,0),(.178,.012),(.108,.022),(.100,.05),(.104,.22),(.0,.225)],16,'timber_tar',M=A);m.lathe([(.111,.03),(.113,.065)],16,'cloth_red',M=A,caps=False);m.sphere(xf(np.array([-.02,0,.232]),A),(.085,.085,.022),'snow_fine',9,5)
    t=np.linspace(0,2*np.pi,13)[:-1];m.tube(np.stack([SH[0]+.075+.10*np.cos(t),.105*np.sin(t),SH[2]+.115+.03*np.cos(t)*-1],-1),.036,'cloth_red',n=7,closed=True);m.sweep(spline([SH+[-.03,-.05,.11],SH+[-.22,-.10,.02],SH+[-.36,-.10,-.16]],7),[(-.065,-.012),(.065,-.012),(.065,.012),(-.065,.012)],'cloth_red',up=(0,1,.01))   # 襟巻と後ろへ流れる端
    c0=(H0+SH)/2;t=np.linspace(0,2*np.pi,19)[:-1];d=nrm(SH-H0);[m.tube(np.stack([c0[0]+(.30+.02*k)*np.cos(t)*d[0]-.02,(.225+.012*k)*np.sin(t)+.03*k,c0[2]+(.34+.02*k)*np.cos(t)*d[2]+.05*np.sin(t)],-1),.018,'rope',n=5,closed=True) for k in range(3)]   # 肩に掛けた綱
    # 桶と煤、屋根梯子
    m.lathe([(.11,.20),(.15,.46),(.155,.47),(.13,.44),(.0,.36)],12,'steel',M=trans(.62,0,0));m.tube([(.62+.15*np.cos(a),0,.46+.17*np.sin(a)) for a in np.linspace(0,np.pi,9)],.008,'iron',n=4)
    r=np.random.default_rng(3);[m.sphere((.05+r.normal(0,.35),y,.255-abs(y)*tn),(r.uniform(.03,.09),r.uniform(.03,.07),.012),'timber_tar',7,4) for y in r.uniform(-.75,.75,14)]
    P=lambda x,y,e:np.array([x,-y,.02-y*tn+e]);L=3.4
    for o_ in(-.22,.22): m.cyl(P(-1.75+o_,0,.27),P(-1.75+o_,L,.25),.034,'wood_mid',n=6);m.tube([P(-1.75+o_,0,.27),np.array([-1.75+o_,.18,.20]),np.array([-1.75+o_,.42,.20-.42*tn+.12])],.024,'iron',n=5)
    [m.cyl(P(-1.75-.25,y,.29),P(-1.75+.25,y,.29),.025,'wood_mid',n=6) for y in np.arange(.2,L,.31)];return m
def fine_bare(seed,h=4.5):
    """手前から見える庭の裸木: 先ほど細くなる枝に小枝と冬芽。太い棒のY字に見えないよう、枝先を三段の細い小枝まで割る"""
    r=np.random.default_rng(seed);m=MB(seed);sec=lambda n:[(np.cos(a),np.sin(a)) for a in np.linspace(0,2*np.pi,n+1)[:-1]]
    def twig(p,d,l,rr,k):
        q=[p]
        for i in range(3): d=nrm(d+r.normal(0,.16,3)+[0,0,.10]);q.append(q[-1]+d*l/3)
        m.sweep(q,sec(3),'bark',scl=np.linspace(rr,rr*.30,4),caps=False)
        if k:
            for i in(1,2,3): b=np.array(q[i]);s_=nrm(np.cross(d,r.normal(0,1,3)));twig(b,nrm(d*.80+s_*.62),l*r.uniform(.42,.66)*(1.05-.12*i),rr*.52,k-1)
    def br(p,d,l,rr,k):
        q=[p];e=d.copy()
        for i in range(4): e=nrm(e+r.normal(0,.13,3)+[0,0,.05]);q.append(q[-1]+e*l/4)
        m.sweep(q,sec(7 if k>2 else 5),'bark',scl=np.linspace(rr,rr*.66,5),caps=False);x=nrm(np.cross(e,[.3,.1,1.]));y=np.cross(e,x)
        if abs(e[2])<.93: Q=np.array(q);Q[:,2]+=rr*.62;m.sweep(Q,[(-.55,1.0),(.55,1.0),(1,0),(0,.2),(-1,0)],'snow_fine',scl=np.linspace(rr,rr*.62,5)*.80+.003,caps=False,up=(0,0,1))
        for i in range(2 if k>2 else 3): a=r.uniform(0,6.28);b=q[1+i] if k>2 else q[1+i];twig(b,nrm(e*.45+(x*np.cos(a)+y*np.sin(a))*.85+[0,0,.12]),l*r.uniform(.42,.70),rr*.30,1)
        if k==0:
            for i in range(3): a=r.uniform(0,6.28);twig(q[-1],nrm(e+(x*np.cos(a)+y*np.sin(a))*r.uniform(.25,.65)),l*r.uniform(.6,.9),rr*.55,1)
            return
        c=2 if r.random()<.45 else 3;a0=r.uniform(0,6.28)
        for i in range(c): t=np.radians(r.uniform(20,46));a=a0+i*2*np.pi/c+r.normal(0,.4);br(q[-1],nrm(e*np.cos(t)+(x*np.cos(a)+y*np.sin(a))*np.sin(t)),l*r.uniform(.66,.86),rr*r.uniform(.56,.68),k-1)
    br(np.zeros(3)-[0,0,.05],np.array([.03,.02,1.]),h*.25,h*.0165,4);return m.build()
def _pj(p):
    from core.cameras import project
    return project([p])[0]
def build(o,F,occ,R,LN,HH,H,rng,log,B):
    PP=PR.load_all();HE=HR.load_all();FO=PZ.folks()
    for n,p in PP.items(): p['top']=float(p['mesh']['V'][:,2].max());o.proto(n,p['mesh'],[])
    for n,m in FO.items(): o.proto(n,m)
    F.pad(PZ.POLY,PZ.Z0-.45,1.0,-.2,'both')
    heroes(o,F,occ,B,HE,log);log('目玉')
    log('街灯',lamps(o,F,occ,R,B,PP,rng));log('吊り灯り',festoons(o,F,occ,R,B,rng))
    LY.manual(o,F,occ,B,PP,cell)
    log('石垣m',FL.walls(o,F,occ,R,rng));cnt,put=yards(o,F,occ,HH,H,B,PP,rng,R);log('庭',{k:v for k,v in cnt.items() if len(k)==2},sum(v for k,v in cnt.items() if len(k)>2))
    log('温室と物置',glass(o,F,occ,put,rng));log('囲い場',farm(o,F,occ,put,PP,rng));log('段の庭と果樹',field_rows(o,F,occ,put,PP,rng));import copy;oc=copy.copy(occ);oc.g=occ.g.copy();FL._plots_v1(F,oc,rng);pc,rows=FL.plots(o,F,occ,put,np.random.default_rng(631),R);log('畑と果樹園',dict(pc));PZ_X=[[(-14.0,150.4),(-14.1,152.3),(-14.9,153.4),(-15.9,152.6)],*FL.shore(R),[(-15.8,175.6),(-15.7,179.6),(-16.6,182.4),(-24,182.7),(-33,182.6),(-38.6,181.6),(-39.6,177.4)]];TD=FL.trods(F,occ,HH,H,R,LN,rng,PZ_X);[occ.add(quad_along(p[k],p[min(k+3,len(p)-1)],.6),64) for p in TD for k in range(0,len(p)-1,3) if np.linalg.norm(np.subtract(p[k][:2],p[min(k+3,len(p)-1)][:2]))>.01];log('踏み跡の小道',len(TD));log('木立',groves(o,F,occ,put,PP,rng))
    PZ.build(o,F,occ,rng,log,B,PP,FO);stories(o,F,occ,HH,H,FO,B,PP,rng,log);log('通りの人',people(o,F,occ,R,LN,FO,rng))
    for n in('lamp_a','lamp_b','lamp_c'):   # 後の切土で根元が出た街灯は盛り直す
        for M,_,_ in o.d['inst'].get(n,[]):
            x,y,z=map(float,M[:3,3])
            if z-float(F.H(x,y))>.3 and not(-53<x<-14 and 123<y<181): F.pad(LY.fbox(x,y,0,(-.35,.35,-.35,.35)),z-.02,.9,.1,'fill')
    fb=0
    for i,hh in enumerate((4.5,6.,7.5,3.6)):   # 手前の庭木だけ細い枝の木に差し替える(場所と大きさは同じ)
        I=o.d['inst'].get(f'bare_{i}',[]);near=[e for e in I if LY.in_view(float(e[0][0,3]),float(e[0][1,3])) and np.hypot(e[0][0,3],e[0][1,3]+5.3)<125]
        if not near: continue
        o.d['inst'][f'bare_{i}']=[e for e in I if not any(e is q for q in near)]
        for e in near:
            n=f'fbare_{fb%2}'
            if n not in o.d['protos']: o.proto(n,fine_bare(41+fb%2))
            o.place(n,e[0].astype(float)@scale(hh/4.5),e[1],e[2]);fb+=1
    log('細枝の庭木',fb,[len(o.d['protos'][n]['mesh']['F']) for n in('fbare_0','fbare_1') if n in o.d['protos']])
    roads_mesh(o,F,R,LN,rng);stairs_mesh(o,F,LN,rng);GR=FL.Ground(F);log('道と石段');log('畝',FL.rowmesh(o,GR,rows,rng),'踏み跡の点',FL.trodmesh(o,F,GR,TD))
