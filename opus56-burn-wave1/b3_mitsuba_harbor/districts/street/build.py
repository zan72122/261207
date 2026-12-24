"""street 区画: 坂の主街路と両側の家並み。python districts/street/build.py → build/street.pkl"""
import sys,os,time;_d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(os.path.dirname(_d)));sys.path.insert(0,_d)
import numpy as np, pickle, hashlib
from core.mb import *
from core import out as O, terrain as T, grammar as G, snow as S, trees as TR, native as nt, streetsurf as SS, cameras as C
O.BUILD=os.environ.get('STREET_BUILD',O.BUILD)   # 試し書きの置き場
import parts as P, houses as H, road as RD, keylamp as KL
from spec import *
t0=time.time();log=lambda *a:print(f'[{time.time()-t0:5.1f}s]',*a,flush=True)
o=O.Out('street');rng=np.random.default_rng(20261223);SX=lambda y:float(T.street_x(y));ZS=lambda y:float(T.street_z(y))
def cached(key,fn,files=('houses.py','parts.py','roof.py','deco.py')):
    h=hashlib.md5((key+''.join(open(f'{_d}/{f}').read() for f in files)).encode()).hexdigest()[:12];f=f'{O.BUILD}/street_c_{h}.pkl'
    if os.path.exists(f): os.utime(f);return pickle.load(open(f,'rb'))
    v=fn();pickle.dump(v,open(f+'.tmp','wb'),4);os.replace(f+'.tmp',f);return v
NEAR=('bakery','tailor','books','lampshop')
def tone(L,f):
    """窓面の輝度だけを f 倍(近い窓が白飛びして色を失うのを防ぐ)。電球・火屋・天井灯は変えない"""
    return [dict(l,L=l['L']*f) if l['kind']=='mesh' and l['L']<25 else l for l in L]
def dimshop(L):
    """灯り屋の店内灯だけ .45 倍(赤い壁紙が飽和するため)"""
    return [dict(l,L=l['L']*.45) if l['kind']=='mesh' and l['spd']=='tungsten' and l['L']>100 else l for l in L]
def simplify(L):
    """窓明かりを2段階の輝度・2種の色温度へ量子化し、束ね後の灯り数を抑える(近景の専用棟は除く)"""
    q=[]
    for l in L:
        l=dict(l)
        if l['kind']=='mesh' and l['L']<40: l['spd']={'oil':'window_dim','tungsten':'window'}.get(l['spd'],l['spd']);l['L']=3.2 if l['L']<5 else 7.6 if l['L']<10.5 else 13.
        q.append(l)
    return q
def house(name,seed,**k):
    h=cached(f'{name}|{seed}|{k}'+('|rod'+str(P.SIGN_ROD) if k.get('sign') and k['sign'][0] in P.SIGN_ROD else ''),lambda:_b(H.rowhouse(np.random.default_rng(seed),**k)),('houses.py','roof.py','deco.py'));o.proto('h_'+name,h['mesh'],dimshop(h['lights']) if name=='lampshop' else h['lights'],h['special']);HI[name]=dict(h['info'],oh=((.24 if k.get('stepped') else .34) if k.get('axis','y')=='x' and not k.get('hip') else k.get('over',.36)+.13));return h
def _b(h): h['special']={k:(v.build() if hasattr(v,'build') else v) for k,v in h['special'].items()};return h
HI={}
def part(name,fn,files=('parts.py','stone.py')):
    def f():
        r=fn();r=r if isinstance(r,tuple) else (r,);b=lambda x:x.build() if hasattr(x,'build') else x;return b(r[0]),list(r[1]) if len(r)>1 else [],{k:b(v) for k,v in (r[2] if len(r)>2 else {}).items()}
    o.proto(name,*cached('p|'+name+'|'+fn.__name__+str(fn.__code__.co_consts)+str(fn.__defaults__),f,files))
# ================================================================ 家
for n,s,k in HERO+GENERIC+FLAT: house(n,s,**({'res':.098}|k if len(n)==2 and n[0] in 'tf' else k))   # y>100 の家は屋根雪の格子を少し粗く
log('家',len(HI),sum(len(o.d['protos'][k]['mesh']['F']) for k in o.d['protos']))
part('doorwreath',lambda:P.doorwreath(),files=('parts.py','deco.py'))
doors=[];placed=[]
def yawof(y,sd): d=(SX(y+.5)-SX(y-.5));return np.degrees(np.arctan2(-1.,-d)) if sd>0 else np.degrees(np.arctan2(1.,d))
def put_house(name,sd,y0,seed,lit=1.,u=5.9):
    """坂上側の端 y0 から坂下へ 1棟。鏡映で反対側にも使う"""
    i=HI[name];w=i['w'];yc=y0+w/2;M=trans(SX(yc)+sd*u,yc,ZS(y0)+.085)@rotz(yawof(yc,sd))
    if (i['s']>=0)!=(sd>0): M=M@scale(-1,1,1)
    o.place('h_'+name,M,seed=seed,lit=lit);[o.place('doorwreath',M@q) for q in i['wreaths']];x,HH,yy=i['door'] if i['door'] else (0,0,0)
    dw=xf(np.array([[x-w/2,-.5,0]]),M)[0];doors.append((sd,dw[1]));q=xf(np.array([[-w/2,i['d'],0],[w/2,i['d'],0]]),M);zmin=min(float(T.height(a[0],a[1])) for a in q);placed.append((name,sd,y0,y0+w,M,i,dw))
    if zmin<M[2,3]-3.7: EXB.box((0,i['d']/2,-6.),(w+.10,i['d']+.10,6.),'rubble',M=M,skip='-z+z')
    return y0+w
EXB=MB(9);USE={}
for name,y in HERO_AT: put_house(name,1,y,int(y*7)+200)
def fill(sd,y0,y1,pool,seed,gap=(.10,.45),lit=1.):
    """家並みの割り付け: 直前2棟と違う型を選び、端まで詰める"""
    r=np.random.default_rng(seed);y=y0;last=[]
    while True:
        c=[p for p in pool if p not in last and y+HI[p]['w']<=y1+.05]
        if not c: break
        mn=min(USE.get(p,0) for p in c);c=[p for p in c if USE.get(p,0)==mn];p=c[int(r.integers(len(c)))];USE[p]=USE.get(p,0)+1;g_=r.uniform(*gap)
        if last: y+=max(0.,HI[last[-1]]['oh']+HI[p]['oh']+.05-g0)   # 軒とけらばの出を足した分だけ離し、屋根どうしを突き抜けさせない
        if y+HI[p]['w']>y1+.40: y-=min(.6,y+HI[p]['w']-y1-.40)
        g0=g_;y=put_house(p,sd,y,int(r.integers(9999)),lit)+g_;last=(last+[p])[-3:]
    return y
put_house('end',-1,46.45,77)
LOW=[n for n,_,_ in GENERIC if n[0]=='l'];MID=[n for n,_,_ in GENERIC if n[0]=='m'];TALL=[n for n,_,_ in GENERIC if n[0]=='t'];FL=[n for n,_,_ in FLAT]
for sd,a,b,pool,seed,*lt in ((1,-25.8,-9.7,MID+TALL,1,.45),(-1,-25.8,-9.3,MID,2,.45),(1,26.2,60.2,LOW,3),(1,63.1,91.3,LOW[2:]+MID,4),(1,94.3,103.6,LOW[2:]+MID,4),(1,106.4,121.,MID+TALL,5,.85),(1,124.,149.8,MID+TALL,5,.85),(1,152.8,174.1,MID+TALL,6),(1,177.1,201.,FL,7),(-1,54.2,60.7,LOW,18),(-1,63.7,90.6,LOW[::2]+MID[:5],9),(-1,106.,121.,MID,10),(-1,124.,130.4,LOW+MID,10),(-1,177.5,200.5,FL,11)): fill(sd,a,b,pool,seed,lit=lt[0] if lt else 1.)
log('配置',len(placed),[p[0] for p in placed])
# ================================================================ 街灯
KX,KY,KH=C.KEY_LAMP;KP=(KX-.80,KY+.10)   # 主光の街灯: 火屋の中心は core/cameras.py の KEY_LAMP、柱はその左後ろ
LAMPS=[(-1,KP[1]),(1,9.3),(-1,29.6),(1,45.),(-1,64.4),(1,77.),(-1,92.),(1,108.),(-1,125.2),(1,140.),(-1,156.),(1,172.),(-1,188.),(1,-18.5)]
part('lamp',lambda:P.lamp(600.,.13,1.05,3.15,1),files=('parts.py','deco.py'));part('lampb',lambda:P.lamp(560.,.13,1.05,3.15,2),files=('parts.py','deco.py'));lamps=[]
KA=float(np.hypot(KX-KP[0],KY-KP[1]))
part('keylamp',lambda:KL.keylamp(1900.,.80623,3.20),files=('keylamp.py','deco.py'));assert abs(KA-.80623)<1e-4 and KH==3.20,'KEY_LAMP が変わったら keylamp(arm,hz) も直す'
for i,(sd,y) in enumerate(LAMPS):
    if i==0: o.place('keylamp',trans(KP[0],KP[1],ZS(KY))@rotz(np.degrees(np.arctan2(KY-KP[1],KX-KP[0]))),seed=26);lamps.append(KP);continue
    a=yawof(y,sd)-90*sd+(180 if sd>0 else 0);a=np.degrees(np.arctan2(0,-sd))-np.degrees(np.arctan(SX(y+.5)-SX(y-.5)));M=trans(SX(y)+sd*4.60,y,ZS(y))@rotz(a);o.place('lampb' if i%3==1 else 'lamp',M,seed=i);lamps.append((SX(y)+sd*4.60,y))
# ================================================================ 路面
import lanes as LN
PR=[]
for pth,st in TRAILS: PR+=RD.trail([(SX(y)+u,y) for u,y in pth],rng,**st)
F=RD.Field(doors=doors,lamps=lamps,prints=PR,key=KP);p=SS.PATCH;hole=(p[0]+.03,p[1]-.03,p[2]+.03,p[3]-.03);W0=-5.1
rg=[('a0',W0,6.35,-8.6,-3.6,.085,.085,None),('a1',W0,-1.87,-3.6,8.,.026,.031,None),('a2',2.57,6.35,-3.6,8.,(.046,.029,2.6,3.7),.032,None),('a3',W0,-1.87,8.,17.,.036,.040,None),('a4',2.57,6.35,8.,17.,.040,.042,None),('a5',W0,6.35,17.,24.6,.056,.066,None),('a6',W0,6.35,24.6,34.,.068,.080,None),('a7',W0,6.35,34.,44.,.075,.095,None),('b0',-6.35,6.35,44.,60.,.095,.12,None),*[(f'b{i}{q}',a_,b_,y0,y1,rx,ry,None) for i,(y0,y1) in enumerate(((60.,100.),(100.,140.)),1) for q,a_,b_,rx,ry in(('w',-6.35,-2.5,(.16,.080,2.4,5.0),.13),('c',-2.62,2.62,.08,.17),('e',2.5,6.35,(.16,.080,2.4,5.0),.13))],*[(f'b3{q}',a_,b_,140.,204.4,rx,ry,None) for q,a_,b_,rx,ry in(('w',-6.35,-2.5,(.18,.12,2.4,5.0),.18),('c',-2.62,2.62,.08,.30),('e',2.5,6.35,(.18,.12,2.4,5.0),.18))],('s6',-6.35,6.35,-27.,-8.6,.13,.14,None)]
KEY=repr((doors,lamps,PR))
for n,u0,u1,y0,y1,rx,ry,h in rg: o.mesh('road_'+n,cached('road'+repr((n,u0,u1,y0,y1,rx,ry,h))+KEY,lambda:RD.grid(F,u0,u1,y0,y1,rx,ry,h,rim=.35 if max(abs(u0),abs(u1))>6 else 0,coarse_tex=y0>=34 or y0<-20),('road.py',)))
import joint as JT;log('路面の継ぎ目合わせ: 直す前の段差(mm)',JT.roads({r_[0]:o.d['meshes']['road_'+r_[0]] for r_ in rg}))
# パッチの上下(y<-3.6 は a0、y=17 は a5 が受ける)。x -1.87..2.57 の帯は princess 担当で空ける
nc=0
for u0,u1,y0,y1,l in((-4.5,-1.9,-8.,24.4,5),(2.4,4.4,-8.,24.4,5),(-4.5,4.5,24.4,34.,3)):
    g,n=cached('cob'+repr((u0,u1,y0,y1,l))+KEY,lambda:RD.cobbles(F,np.random.default_rng(int(y0*3+99)),u0,u1,y0,y1,skip=p,lod=l),('road.py',));nc+=n;o.mesh(f'cob{len(o.d["meshes"])}',g)
kb=RD.kerbs(np.random.default_rng(4),1,-26,60);kb.add(RD.kerbs(np.random.default_rng(5),-1,44.,60));o.mesh('kerb',kb)
log('路面 丸石',nc,'三角',sum(len(m['F']) for m in o.d['meshes'].values()))
# 地面: 自前の路面の下を下げ、欄干の外は一段低い庭のテラスにする
def delta(x0,x1,y0,y1,r):
    X,Y=np.meshgrid(np.arange(x0,x1+r/2,r),np.arange(y0,y1+r/2,r));u=X-T.street_x(Y);Zh=T.height(X,Y);z0=T.street_z(Y);d=np.zeros_like(X);ter=(Y>-8.6)&(Y<44.1);lo=np.where(ter,-5.0,-5.95);k=(u>lo)&(u<5.95);d[k]=-.6
    g=ter&(u<=-5.0)&(u>-11.);tz=z0-1.95+.16*nt.fbm(np.stack([X,Y],-1),.4,3,seed=8);d[g]=np.minimum(0,tz-Zh)[g]
    n=Y>202.;d[n]=0
    pz=(u<-6.2)&(u>-14.8)&(Y>91.2)&(Y<104.6);d[pz]-=.35
    # 家の前後の吹きだまり
    e=(np.abs(u)>14.8)&(np.abs(u)<18.);d[e]+=.12*np.abs(nt.fbm(np.stack([X,Y],-1),.35,3,seed=9))[e];return LN.carve(X,Y,Zh,d)
o.ground_delta(-22.,-27.2,.16,delta(-22.,20.,-27.2,60.,.16));o.ground_delta(-34.,60.16,.4,delta(-34.,26.,60.16,204.,.4))
F0={}
def zf(x,y):
    k=int(y//4)
    if k not in F0: F0[k]=RD.Field(doors=[d for d in doors if abs(d[1]-k*4-2)<6],lamps=[l for l in lamps if abs(l[1]-k*4-2)<6],key=KP)
    return float(F0[k].z(np.array([x]),np.array([y]))[0][0])
for j in range(len(LN.PATHS)): yj=LN.PATHS[j][0][1];o.mesh(f'lane{j}',cached(f'lane{j}{yj}{LN.DEF[j]}',lambda:LN.surf(j,j+3,.085 if yj<65 else .115),('lanes.py',)))
log('地面');exec(open(_d+'/dress.py').read());log('小道具')
# 監査6回目: 吊る・掛ける・留める物の総点検。部品ごとに留め先までのすき間を測り、2mm を超える所へ金具を足す(灯り・配置・乱数は不変)
import tie as TI
def tied(n):
    p=o.d['protos'][n];hk=hashlib.md5(p['mesh']['V'].tobytes()+p['mesh']['M'].tobytes()+p['mesh']['F'].tobytes()+'|'.join(p['mesh']['mats']).encode()).hexdigest();g=lambda:(lambda q:(q['mesh'],TI.STAT.get(n)))(TI.fix(n,p))
    m,s_=cached(f'tie|{n}|{hk}',g,('tie.py','gaptest.py','gap.cpp'));p['mesh']=m;return s_
TS={n:s_ for n in list(o.d['protos']) if len(o.d['protos'][n]['mesh']['F']) and (s_:=tied(n))};wr=TI.world(o.d);wp=MB(72)
for w_,k_,R_ in wr: TI.pins(wp,[r for r in R_ if TI.kind('world',r)=='留める' and r[0]<.45])
if wp.n: o.mesh('worldpins',wp);wr=[(a[0],a[1],a[2],b[2]) for a,b in zip(wr,TI.world(o.d))]
else: wr=[(*a,a[2]) for a in wr]
pickle.dump((TS,wr),open(f'{O.R if hasattr(O,"R") else _d+"/../.."}/wip/street/tie_stat.pkl','wb'));log('留め具',sum(s[0] for s in TS.values()),'部品','すき間',sum(s[1].get('留める',0) for s in TS.values()),'残り',sum(len(s[3]) for s in TS.values()),{n:[(round(r[0]*1000),r[1][:3],r[4]) for r in s[3]][:3] for n,s in TS.items() if s[3]},[(a,b,len(c),len(d)) for a,b,c,d in wr])

if EXB.n: o.mesh('exbase',EXB)
# 組立側は姫から7.5m以内の灯りを全部「主光」群に入れる。近い家(灯り屋・宿・パン屋)の室内灯が街灯の影を埋めるので、ここで .55 倍にし、その分を街灯へ回す
for k,p in o.d['protos'].items():
    I_=o.d['inst'].get(k,[])
    if k[:2]!='h_' or len(I_)!=1: continue
    M_=I_[0][0] if isinstance(I_[0],tuple) else I_[0];M_=np.asarray(M_['M'] if isinstance(M_,dict) else M_,float);nk=0
    for i,l in enumerate(p['lights']):
        c=xf(l['c'][None] if l['kind']=='sphere' else l['V'].mean(0)[None],M_)[0]
        if l['spd']!='gas' and np.hypot(c[0]-.6,c[1])<7.5: p['lights'][i]=dict(l,L=l['L']*.55);nk+=1
    if nk: log('主光群の室内灯を下げた',k,nk)
for k in [k for k in o.d['protos'] if not o.d['inst'].get(k)]: log('未使用の複製元を除く',k);o.d['protos'].pop(k);o.d['inst'].pop(k,None)
import stone as SO, topend as TE
for k_,p in o.d['protos'].items():   # 氷柱の根元: 平らな切り口を、上の面へ食い込む丸い付け根へ(欄干と街灯は parts.py で済)
    if 'icicle' in p['special'] and k_ not in('bay','lamp','lampb'): p['special']['icicle']=cached('root|'+k_+hashlib.md5(p['special']['icicle']['V'].tobytes()+p['mesh']['V'].tobytes()).hexdigest(),lambda:TE.seat(dict(p,special=dict(icicle=SO.root(p['special']['icicle'])))),('stone.py','topend.py'))
import orient as OR
for n_ in('crystals','drops','gemice'):   # 結晶の面を外向きにそろえ、開いた先端を閉じる
    gl_,g_=o.d['special'][n_];g_,a_,b_=OR.fix(g_);o.d['special'][n_]=(gl_,g_);log('結晶の面の向き',n_,'直した面',a_,'閉じた面',b_,OR.check(g_))
def glows():
    """蝋の光る帯を世界の灯りとして置く: 遠い灯籠(icef)の上・中の段と、近い灯籠の中の段。近い物どうしを1つの灯りにまとめる(主光の群 7.5m 以内は別)"""
    Z=dict(ice0=.046,ice1=.05,ice2=.03,ice3=.0,ice4=.006,ice5=.115,icef=.046);G={0:[],1:[],2:[]}
    for n,z in Z.items():
        for M,_,_ in o.d['inst'].get(n,[]):
            for i,(c,L) in enumerate(P.wax_glow(.030,.085,z,12 if n=='icef' else 24)):
                if n=='icef' or i==1: M=np.asarray(M,float);G[2 if n!='icef' else i].append((M[:3,3],xf(c['V'],M),c['F'],L))
    k=0
    for g,ns in((0,8),(1,5),(2,2)):
        A=G[g];near=[a for a in A if np.hypot(a[0][0]-.6,a[0][1])<7.5];far=sorted([a for a in A if np.hypot(a[0][0]-.6,a[0][1])>=7.5],key=lambda a:a[0][1])
        for S_ in [near]+[[far[i] for i in q] for q in np.array_split(np.arange(len(far)),ns-1)]:
            if not S_: continue
            f=np.cumsum([0]+[len(a[1]) for a in S_]);m=MB(1);[m.raw(a[1],a[2],'x') for a in S_];o.light(O.Out.light_mesh(m,spd='candle',L=S_[0][3]));k+=1
    return k,[len(q) for q in G.values()]
log('蝋の光る帯(灯りの数, 灯籠の数)',glows())
# ================================================================ 集計
nl=len(o.d['lights'])+sum(len(o.d['protos'][k]['lights'])*len(v) for k,v in o.d['inst'].items());tr=sum(len(m['F']) for m in o.d['meshes'].values())+sum(len(q['mesh']['F'])+sum(len(g['F']) for g in q['special'].values()) for q in o.d['protos'].values())+sum(len(m['F']) for _,m in o.d['special'].values())
tr0=sum(len(m['F']) for m in o.d['meshes'].values());import seam as SE;log('面の縁の下の雪(足した辺, 用意した辺)',SE.apply(o.d));import stand as SD;log('人の立ち直し(当てた数, 用意した数)',SD.apply(o.d));log('固有三角',sum(len(m['F']) for m in o.d['meshes'].values())+tr-tr0,'灯り(束ね前)',nl);o.save();log('完')
import glob
for f in glob.glob(f'{O.BUILD}/street_c_*.pkl'):   # 今回使わなかった自区画のキャッシュを消す
    if os.path.getmtime(f)<t0-5: os.remove(f)
if os.path.exists(f'{O.BUILD}/street_t.pkl'): os.remove(f'{O.BUILD}/street_t.pkl')
# 戸口の踏み段に掛かる小物の自己点検
for n,I in o.d['inst'].items():
    if n[:2]=='h_' or n[:4]in('door','folk','lamp','fenc','shov','broo','hois'): continue
    for M,_,_ in I:
        y=M[1,3];u=M[0,3]-SX(y)
        for sd,dy in doors:
            if u*sd>4.6 and u*sd<6.4 and abs(y-dy)<(1.55 if n=='bench' else 1.0): print('戸口と重なり?',n,round(u,2),round(y,2),'戸口',round(dy,2))
for sd_ in(1,-1):
    q=sorted([p for p in placed if p[1]==sd_],key=lambda p:p[2]);b_=[(round(b[2]-a[3],2),round(HI[a[0]]['oh']+HI[b[0]]['oh'],2),a[0],b[0],round(a[3],1)) for a,b in zip(q,q[1:]) if b[2]-a[3]<HI[a[0]]['oh']+HI[b[0]]['oh']-.02];log('隣の屋根と重なる組(間隔,必要)',sd_,b_)
