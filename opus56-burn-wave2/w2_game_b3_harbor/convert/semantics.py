"""semantics.json(全構造物の意味マップ)と、画面側が読む小さな data.json を作る。
座標は B3 と同じ: x=東 y=北 z=上, m。bounds は [幅(x), 高さ(z), 奥行(y)]"""
from common import *
import json, re, time, sys, collections, mats as MT
from groups import TG, TN, target
from core import okl
t0=time.time();OUT=sys.argv[1] if len(sys.argv)>1 else ROOT+'/dist';S=get('structs.pkl');I=json.load(open(f'{WORK}/obj_ids.json'))['ids'];ix={k:i for i,k in enumerate(I)};L=get('lights.pkl');Z=np.load(f'{WORK}/baked.npz')
V,F,cap,ob=Z['V'],Z['F'].astype(np.int64),Z['cap'],Z['obj'].astype(int);fo=ob[F[:,0]];ar=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1)/2;ca=np.zeros(len(S));k=(cap[F]>0).any(1)&(fo<len(S));np.add.at(ca,fo[k],ar[k]);snowmat=np.isin(Z['mat'][F[:,0]],[i for n,i in MT.IDS.items() if 'snow' in n and i<len(MT.NAMES)]);sa=np.zeros(len(S));k=snowmat&(fo<len(S));np.add.at(sa,fo[k],ar[k]);print('雪冠を持つ構造物',int((ca>0).sum()),round(time.time()-t0,1))
R=[('building',r'^st\.h_'),('character',r'^princess\.(head|hands|hair|dress|cape|props|brooch|tiara|lantern)'),('animal',r'(fox|\.cat|dove|goat|duck|gull|fly\d)'),('snowman',r'snowman'),('character',r'(folk|mv_|haul\d#)'),('ground',r'(princess\.snow|road|cob\d|kerb|\.lane\d+$|plots|trods|stairs|furrows|sledruts|plaza$|plaza_snow|pave|wsteps|bank|roads|front_snow|around_snow|west_snow|cornice|_trail\d|crumb|chunk|litter)'),
 ('church',r'(church|chapel|monastery)'),('lighthouse',r'(lighthouse_tower|capelight|minor_light)'),('ship',r'(ship\d|fish|tug|packet|barge|schooner|bark#|cutter|trawler|steamer#|sailing|yard|lampboat|haulboat)'),('boat',r'(boat_|upboat|row[012]#|row1#|row2#|slipship|harbor_row|weir)'),('ice',r'(floe|thinice|rink|quay_ice|icicle|trails)'),('water',r'\.sea$'),('buoy',r'buoy'),
 ('lamp',r'(lamp|ice\d#|icef#|lantern|snowlamp|candle|glamp|fire\d|lgate)'),('light_string',r'(festoon|strings|eavewire|lines)'),('tree',r'(fir|pine|bare|tree|bush|hedge|grove|firbr|wreath|drift)'),
 ('building',r'(town\.(cot|two|thr|fou|ware|inn|row|court|barn|shed|townhall|mansion|windmill|stall)|harbor\.(ware|bh|forge|stall|jetty)|town_(han|gab|flat|hip|mans|row|cot|ware|barn|mill|tall)|lighthouse_(keeper|oil|boat)|castle_castle|boathouse|sea_ih|landmarks_(hall|plaza|court)|hamlet|st\.shed|st\.stall|kama)'),
 ('rock',r'(rock|crag|boulder|skerry|isle|mound|breakwater|mole|root|island|summit)'),('fence',r'(fence|walls|cwall|retain|lanewall|coping|\.wall|pier#|pierball|bay#|gate|arch)'),('pier',r'(pier|piles|quay|dolphin)'),('crane',r'(crane|sheers|hoist)'),('snow_effect',r'(snowfall|steam)'),('vehicle',r'(cart|sled|sleigh|train|gondola|ropeway|viaduct)')]
R=[(a,re.compile(b)) for a,b in R]
def key(e): return e['id'].replace('street','st')   # 'street' の中の 'tree' に当たらないように
def typ(e):
    for a,b in R:
        if b.search(key(e)): return a
    return 'prop'
SPD={}
OPEN={'treadcrane','ironcrane','hoist','arch','anchor'};OB=lambda i:V[F[fo==i]]
def parts3(i,s=1.2):   # くぐれる骨組み(起重機・門)は、1.2m の立体の升ごとの箱
    t=OB(i).astype(float)
    if not len(t): return []
    n=int(np.clip(np.ceil(np.ptp(t,axis=1).max()/.6),1,16));u=(np.arange(n)+.5)/n;a,b=np.meshgrid(u,u);k=a+b<=1.0001;a,b=a[k],b[k];p=(t[:,None,0]*(1-a-b)[None,:,None]+t[:,None,1]*a[None,:,None]+t[:,None,2]*b[None,:,None]).reshape(-1,3);c=np.floor(p/s).astype(int);_,ix=np.unique(c,axis=0,return_inverse=True);ix=ix.ravel();o=np.argsort(ix,kind='stable');sp=np.split(p[o],np.flatnonzero(np.diff(ix[o]))+1)
    return [dict(center=((q.min(0)+q.max(0))/2).round(2).tolist(),size=[round(float(max(x,.08)),2) for x in(np.ptp(q[:,0]),np.ptp(q[:,2]),np.ptp(q[:,1]))]) for q in sp]
def parts(e):   # 長くて曲がった1枚物(塀・生け垣・岸壁など)は、1つの箱では道までふさぐので、4m の升ごとの箱に分ける
    from common import load
    V=np.asarray(load(e['dist'])['meshes'][e['name']]['V'],float) if e['kind']=='mesh' else np.zeros((0,3))
    F=np.asarray(load(e['dist'])['meshes'][e['name']]['F'],int) if e['kind']=='mesh' else np.zeros((0,3),int)
    if not len(F): return []
    t=V[F];n=np.clip(np.ceil(np.ptp(t[:,:,:2],axis=1).max(1)/1.5),1,24).astype(int);P=[]
    for k in np.unique(n):   # 大きい面は細かく点を打つ
        q=t[n==k];u=(np.arange(k)+.5)/k if k>1 else np.array([1/3]);a,b=np.meshgrid(u,u);ok=a+b<=1.0001;a,b=a[ok],b[ok];P.append((q[:,None,0]*(1-a-b)[None,:,None]+q[:,None,1]*a[None,:,None]+q[:,None,2]*b[None,:,None]).reshape(-1,3))
    P=np.concatenate(P+[V[np.unique(F)]]);c=np.floor(P[:,:2]/4).astype(int);u,ix=np.unique(c,axis=0,return_inverse=True);ix=ix.ravel();O=[]
    for k in range(len(u)):
        p=P[ix==k];lo,hi=p.min(0),p.max(0)
        if hi[2]-lo[2]<.25: continue
        O.append(dict(center=((lo+hi)/2).round(2).tolist(),size=[round(float(max(x,.1)),2) for x in(hi[0]-lo[0],hi[2]-lo[2],hi[1]-lo[1])]))
    return O

for s,o,y in zip(L['spd'],L['obj'],L['I']@[.2126,.7152,.0722]): SPD.setdefault(int(o),collections.Counter())[str(s)]+=float(y)
KN=dict(candle='ろうそくの橙',oil='油灯りの橙',window='窓明かりの琥珀',tungsten='電球の飴色',gas='ガス灯の淡い黄',lighthouse='灯台の金白',lantern_red='左舷灯の赤',lantern_green='右舷灯の緑')
CO=dict(candle=(.80,.13,62),oil=(.80,.135,66),window=(.83,.13,74),tungsten=(.85,.12,80),gas=(.89,.09,90),lighthouse=(.93,.07,88),lantern_red=(.62,.20,26),lantern_green=(.76,.17,155))
col=collections.defaultdict(lambda:np.zeros(3));wt=collections.Counter();ca_=np.array([t['a'] for t in MT.table()])
nz=~snowmat&(fo<len(S));np_=np.zeros((len(S),3));nw=np.zeros(len(S));[np.add.at(np_[:,j],fo[nz],ar[nz]*ca_[Z['mat'][F[nz,0]]][:,j]) for j in range(3)];np.add.at(nw,fo[nz],ar[nz])
def hexc(c): c=np.clip(np.asarray(c,float),0,1);v=np.where(c<=.0031308,12.92*c,1.055*np.maximum(c,1e-9)**(1/2.4)-.055);return '#'+''.join('%02x'%int(np.clip(round(x*255),3,252)) for x in v)
def obb(e):   # 向きつきの箱: 中心, 半分の大きさ, 向き(z まわり, rad)
    if e['M'] is None: lo,hi=np.asarray(e['lo'],float),np.asarray(e['hi'],float);return (lo+hi)/2,(hi-lo)/2,0.
    M=np.asarray(e['M'],float);a,b=np.asarray(e['a'],float),np.asarray(e['b'],float);s=np.linalg.norm(M[:3,:3],axis=0);c=xf((a+b)/2,M);return c,(b-a)/2*s,float(np.arctan2(M[1,0],M[0,0]))
SOL_T={'building','church','lighthouse','rock','crane'};SOL_N=re.compile(r'(st\.(bench_stone|stands|cwall|retain|pier#|pierball|bay#|swan|scope|barrel|applebarrel|crate|sled#|sledload|wood|snowman|bench#|milk|sack|cart|well|easel|pfir|ftree|lamp#|lampb|keylamp|arch|lgate|shed|fence|stall|gate|kama|snowlamp|fir4|bush|bare|hoist|laundry|hedge)|harbor\.(crates|barrels|nets|logs|sledge|sacks|anchor|upboat|cart|bollard|qlamp|stall|rack|slipship|forge|timber|frames|dolphin|ship\d|fish|tug|packet|barge|row|weir)|town\.(walls|fence|lamp_|well|bigtree|fir_|pine_|bare_))')
CYL=re.compile(r'(lamp#|lampb#|keylamp|barrel|milk|snowman|ftree|bigtree|fir|pine|bare|bush|pier#|pierball|lamp_|qlamp|bollard|dolphin|buoy|lighthouse_tower|well|ice\d#|icef#|folk|candle|glamp|swan|scope)')
TREE=re.compile(r'(fir_|fir4|pine_|bare|town_fir|cfir)')
E=[];G=[];cnt=collections.Counter()
for i,e in enumerate(S):
    c,h,yaw=obb(e);lo,hi=np.asarray(e['lo'],float),np.asarray(e['hi'],float);t=typ(e);tg=target(e) if e['dist'] in('street','town','harbor') or e['id'].startswith('farshore.lighthouse') else -1;vis=e['id'] in ix;n=e['name'];mv=None;it=None;sn=None;top=[round(float(x),2) for x in ((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,hi[2]-.25*(hi[2]-lo[2]))]
    if t=='ground' or t in('water','snow_effect'): tg_=-1
    else: tg_=tg if vis else -1
    lit=SPD.get(i)
    if tg_>=0:
        rn,rc=('灯り',None)
        if lit: s=lit.most_common(1)[0][0];rn,rc=KN.get(s,'灯り'),hexc(okl.lch(*CO.get(s,(.82,.12,75))))
        else: rn,rc=dict(tree='葉と枝の色',building='壁と屋根の色',ship='船体と帆の色',boat='舟の色',character='服の色',animal='毛の色',fence='石と木の色').get(t,'もとの色'),hexc(np_[i]/nw[i] if nw[i]>0 else okl.lch(.6,.08,60))
        sn=dict(covered=True,cap=bool(ca[i]>.02),group=TN[tg_],reveal=dict(name=rn,color=rc))
        r='sail_up' if n in('ship1','ship2') else 'wobble' if t=='snowman' else 'hop' if t in('character','animal') else 'glow' if t in('lamp','lighthouse') else 'ring_bell' if n=='church' else 'shake_snow';it=dict(point=top,reaction=r)
    elif e['id'].startswith(('farshore.castle_castle','farshore.landmarks_church','farshore.landmarks_hall','farshore.landmarks_chapel')): it=dict(point=top,reaction='far_glow')
    elif e['id']=='princess.fox': it=dict(point=top,reaction='hop')
    elif e['id'] in('princess.dress','princess.lantern_pane'): it=dict(point=top,reaction='lantern_up')
    hz=float(hi[2]-lo[2])
    if e['id'].startswith('princess.') and n!='snow': mv=dict(kind='float' if n=='lantern_pane' else 'glide',direction=[0,0,1] if n=='lantern_pane' else None,distance=.62 if n=='lantern_pane' else None)
    elif n in('ship1','ship2'): mv=dict(kind='sail',axis=[0,0,-1],distance=12.,also='voyage' if n=='ship1' else 'bob')
    elif vis and t=='snowman': mv=dict(kind='tilt',axis=[float(np.cos(yaw)),float(np.sin(yaw)),0.],angle=13)
    elif vis and t in('character','animal') and tg_>=0: mv=dict(kind='hop',direction=[0,0,1],distance=.22)
    elif vis and t=='tree' and tg_>=0: mv=dict(kind='shake',axis=[0,0,1],angle=4)
    elif vis and t in('ship','boat','buoy') and c[2]-h[2]<1.2 and e['dist']=='harbor': mv=dict(kind='bob',direction=[0,0,1],distance=.07)
    hs=h.copy();solid=bool(vis and (t in SOL_T or SOL_N.search(key(e))) and t!='ground' and n not in('icef','strings','eavewire'))
    cc=c.copy()
    if t=='building' and e['dist']=='street': hs[:2]=np.maximum(hs[:2]-.55,.3)
    elif t=='building': hs[:2]=np.maximum(hs[:2]-.4,.3)
    if CYL.search(key(e)):
        r_=float(min(hs[0],hs[1]));r_=min(r_,.55) if TREE.search(key(e)) else .30 if re.search(r'(lamp#|lampb#|keylamp|lamp_|qlamp)',e['id']) else r_
        if re.search(r'^st\.(lamp#|lampb|keylamp)',key(e)): p=np.asarray(e['M'],float)[:3,3];cc[:2]=p[:2]
        co=dict(shape='cylinder',center=cc.round(2).tolist(),radius=round(r_,2),height=round(float(hs[2]*2),2),solid=solid)
    else: co=dict(shape='box',center=cc.round(2).tolist(),size=[round(float(x)*2,2) for x in(hs[0],hs[2],hs[1])],yaw=round(yaw,4),solid=solid)
    if solid and e['kind']!='inst' and max(hs)>4: co['parts']=parts(e)
    if solid and 'stall' in n:   # 屋台: 胴の箱と、張り出した日よけの箱(床から 1.95m より上)
        z0=float(c[2]-h[2]);z1=float(c[2]+h[2]);b=co.copy();co['parts']=[dict(center=b['center'],size=b['size'],yaw=b['yaw']),dict(center=[round(float(c[0]),2),round(float(c[1]),2),round((z0+1.95+z1)/2,2)],size=[round(float(h[0])*2,2),round(max(z1-z0-1.95,.1),2),round(float(h[1])*2,2)],yaw=round(yaw,4))]
    if solid and n in OPEN: co['parts']=parts3(i,.6 if n=='anchor' else 1.2)
    E.append(dict(id=e['id'],type=t,position=[round(float(x),2) for x in e['c']],bounds=[round(float(x),2) for x in(hi[0]-lo[0],hz,hi[1]-lo[1])],movable=mv,interact=it,snow=sn,collision=co));cnt[t]+=1
# 地面の4帯(B3 では core/assemble.py が組み立ての時に ground0〜ground3 の名で場面へ入れる)
for i,z in enumerate(get('ground_zones.pkl')): lo,hi=z['V'].min(0).astype(float),z['V'].max(0).astype(float);c=((lo+hi)/2).round(2).tolist();w=[round(float(x),2) for x in(hi[0]-lo[0],hi[2]-lo[2],hi[1]-lo[1])];E.append(dict(id=f'ground{i}',type='ground',position=c,bounds=w,movable=None,interact=None,snow=None,collision=dict(shape='box',center=c,size=w,yaw=0.,solid=False)));cnt['ground']+=1
# 1行1件で書く
with open(ROOT+'/semantics.json','w') as f:
    f.write('{"unit":"m","axes":"x=東 y=北 z=上(B3 と同じ)","bounds":"[幅x, 高さz, 奥行y]","count":%d,"groups":%s,"entries":[\n'%(len(E),json.dumps([dict(name=a,scene=s,landmark=m) for a,s,m in TG],ensure_ascii=False)));f.write(',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in E));f.write('\n]}\n')
print('件数',len(E),'重複',len(E)-len({x['id'] for x in E}),dict(cnt));print('interact',sum(x['interact'] is not None for x in E),collections.Counter(x['interact']['reaction'] for x in E if x['interact']),'snow',sum(x['snow'] is not None for x in E),'movable',collections.Counter(x['movable']['kind'] for x in E if x['movable']),'solid',sum(x['collision']['solid'] for x in E),round(time.time()-t0,1))
save('sem.pkl',E[:len(S)])   # 変換側は structs と同じ並びで読む
