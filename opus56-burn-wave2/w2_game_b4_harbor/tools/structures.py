#!/usr/bin/env python3
"""structures.py DIR — 生成コードの配置一覧（insts/stats/marks.tsv）を、名前を持つ構造物の一覧に直す。
出力: DIR/structures.json（構造物と、その部品＝扉・窓・煙突・鐘） / DIR/unit_inst.i32, unit_stat.i32（配置→構造物番号）
散らした自然物（森の木・岩・氷板・雪塊・草・足跡・舗石など）は名前を持たないので数えない。その件数も出す。"""
import sys,json,re,collections
import numpy as np
D=sys.argv[1]
rows=[l.rstrip('\n').split('\t')[1].split('|') for l in open(D+'/rows.tsv')]
# (zone, 'file:line' or 'S file:line', layout-kind regex, name regex) -> (kind, type) ; None = scattered nature / loose debris
N=None
R=[
# ---- zone 1: the quay and the winter market
('1','quay.cpp:17','','','street_lamp','lamp'),('1','quay.cpp:18','','','bollard','prop'),('1','quay.cpp:19','ladder','','quay_ladder','prop'),('1','quay.cpp:19','ring','','mooring_ring','prop'),('1','quay.cpp:20','','',N,N),('1','quay.cpp:11','','',N,N),
('1','S pave.cpp:57','','','quay_pavement','ground'),('1','S quay.cpp:20','','','quay_chain','prop'),('1','S zone.cpp:45','','','light_string','lamp'),
('1','zone.cpp:33','','','market_stall','shop'),('1','zone.cpp:34','','','townsperson','character'),('1','zone.cpp:41','','','@s','@s'),('1','zone.cpp:43','','','leaning_tool','prop'),('1','zone.cpp:44','','','garland_pole','prop'),('1','zone.cpp:50','','',N,N),('1','zone.cpp:53','','',N,N),
# ---- zone 2: the western street
('2','street.cpp:16','','','@house2','house'),('2','street.cpp:62','','','back_row_house','house'),('2','street.cpp:29','','','alley_gate','building'),('2','street.cpp:30','','','alley_bridge_house','bridge'),('2','street.cpp:31','','','alley_lantern','lamp'),('2','S street.cpp:31','','','alley_light_string','lamp'),('2','S zone.cpp:15','','','street_ground','ground'),
('2','street.h:12','','^(lamp)$','street_lamp','lamp'),('2','street.h:12','','^(apple|tree|spruce|fir)$','@n_tree','tree'),('2','street.h:12','','^(step|rock|lumps|heap|bush)$',N,N),('2','street.h:12','','','@n','prop'),
('2','hill.cpp:36','','','chapel','church'),('2','hill.cpp:38','','','grave_lantern','lamp'),('2','hill.cpp:39','','','lychgate','building'),('2','hill.cpp:41','','','windmill','tower'),('2','hill.cpp:43','','','farm_building','building'),('2','hill.cpp:46','','','hill_house','house'),('2','hill.cpp:74','','','fountain','prop'),('2','hill.cpp:81','','','townsperson','character'),('2','hill.cpp:(102|104|106|108|109|111|114|115|116|118|119)','','','townsperson','character'),
# ---- zone 3: north quay and the hillside town
('3','quay.cpp:64','townhall','','town_hall','building'),('3','quay.cpp:64','market','','market_hall','building'),('3','quay.cpp:65','','','merchant_house','house'),('3','quay.cpp:68','','','@s','@s'),('3','quay.cpp:(70|72)','','','townsperson','character'),('3','quay.cpp:73','','','quay_goods','prop'),('3','quay.cpp:56','','','quay_bollard','prop'),('3','quay.cpp:58','','','landing_stage','building'),('3','S quay.cpp:78','','','quay_light_strings','lamp'),
('3','hill.cpp:43','','','hill_house','house'),('3','hill.cpp:53','','','street_lamp','lamp'),('3','hill.cpp:(79|80|82|81|83|85)','','',N,N),('3','hill.cpp:87','','','garden_piece','prop'),('3','hill.cpp:91','','','street_lamp','lamp'),('3','hill.cpp:92','','','townsperson','character'),('3','hill.cpp:98','','','square_piece','prop'),('3','hill.cpp:(99)','','','townsperson','character'),('3','hill.cpp:100','','','square_piece','prop'),('3','hill.cpp:106','','','stair_lantern','lamp'),('3','hill.cpp:(107|108)','','',N,N),('3','hill.cpp:109','','','street_lamp','lamp'),
('3','S (church.cpp:119)','','','church_terrace','ground'),('3','S (farms.cpp:44|hill.cpp:117|paths.cpp:60)','','','hill_ground','ground'),
('3','church.cpp:79','','','church','church'),('3','church.cpp:91','','',N,N),('3','church.cpp:99','','','townsperson','character'),('3','church.cpp:(106|107)','','','churchyard_lamp','lamp'),('3','church.cpp:(108|110|114|118)','','',N,N),('3','church.cpp:113','','','headstone','prop'),('3','church.cpp:116','','','townsperson','character'),('3','church.cpp:117','','','churchyard_piece','prop'),
('3','farms.cpp:24','','','windmill','tower'),('3','farms.cpp:25','','','farm_building','building'),('3','farms.cpp:27','','','farm_piece','prop'),('3','farms.cpp:30','','','orchard_tree','tree'),('3','farms.cpp:33','','','field_stack','prop'),('3','farms.cpp:34','','','skier','character'),('3','farms.cpp:(42|43)','','',N,N),
# ---- zone 4: the harbour
('4','z4.h:13','boat','^$','@boat','ship'),('4','z4.h:13','pier','^$','pier','bridge'),('4','z4.h:13','pontoon','^$','pontoon','bridge'),('4','z4.h:13','dolphin','^$','mooring_dolphin','prop'),('4','z4.h:13','lightdoor','^$','@lightdoor','building'),('4','z4.h:13','raft','^$','raft','ship'),('4','z4.h:13','skerry','^$','skerry_mark','tower'),
('4','breakwater.cpp:32','','','keepers_shed','building'),('4','breakwater.cpp:34','','','keepers_shed','building'),
('4','z4.h:13','','^(armour|brash|slab|glaze|qblk|skr|seep|fallen|pile|coil|fender|rfender|ring)',N,N),('4','z4.h:13','','^folk','harbour_folk','character'),('4','z4.h:13','','^(gull|swan|duck|seal)','@n','animal'),('4','z4.h:13','','^(bwlamp|lampPole|handlantern)$','harbour_lamp','lamp'),('4','z4.h:13','','','@n','prop'),
('4','S breakwater.cpp:15','','','breakwater','building'),('4','S breakwater.cpp:24','','','breakwater_stair','building'),('4','S pier.cpp:52','','','quay_wall','building'),('4','S zone.cpp:23','','','harbour_light_strings','lamp'),('4','S (ice.cpp:37|pack.cpp:57)','','','harbour_ice','water'),('4','S ice.cpp:43','','','boat_wake','water'),('4','S ice.cpp:(55|59)','','','ice_pool','water'),
# ---- zone 5: the headland
('5','castle.cpp:7','','','castle_part','tower'),('5','S castle.cpp:103','','','castle_court','ground'),('5','castle.cpp:91','','','castle_fountain','prop'),('5','castle.cpp:92','','','castle_tree','tree'),('5','castle.cpp:93','','','castle_lamp','lamp'),('5','castle.cpp:(94|95)','','','castle_guest','character'),('5','castle.cpp:(97|98|100|101|102)','','','castle_piece','prop'),
('5','cliff.cpp','','',N,N),('5','common.cpp','','',N,N),('5','S (cliff|common).*','','','headland_ground','ground'),('5','S (extras.cpp:101|village.cpp:101|village.cpp:78|wild.cpp:98)','','','headland_ground','ground'),
('5','rail.cpp:30','','','viaduct_pier','bridge'),('5','S rail.cpp:36','','','railway_track','bridge'),('5','S rail.cpp:67','','','snow_gallery','building'),('5','S rail.cpp:(104|118)','','','rail_embankment','ground'),('5','rail.cpp:100','','','tunnel_portal','building'),('5','rail.cpp:105','','',N,N),('5','rail.cpp:115','','','train_car','prop'),('5','rail.cpp:118','','','townsperson','character'),
('5','village.cpp:36','','','headland_house','house'),('5','village.cpp:(54|57|100|84)','','',N,N),('5','village.cpp:61','','','boathouse','building'),('5','village.cpp:66','','','wharf','bridge'),('5','village.cpp:67','','','net_rack','prop'),('5','village.cpp:68','','','boat','ship'),('5','village.cpp:69','','','well','prop'),('5','village.cpp:70','','','smokehouse','building'),('5','village.cpp:74','','','boatyard','building'),('5','village.cpp:80','','','street_lamp','lamp'),('5','village.cpp:81','','','townsperson','character'),('5','village.cpp:(91|95|98|99)','','','headland_piece','prop'),
('5','extras.cpp:18','','','headland_piece','prop'),('5','extras.cpp:29','','',N,N),('5','extras.cpp:(58|59)','','',N,N),
('5','wild.cpp:21','','','farm_piece','prop'),('5','wild.cpp:23','','','farm_building','building'),('5','wild.cpp:27','','','farm_piece','prop'),('5','wild.cpp:34','','','cabin','house'),('5','wild.cpp:40','','','cliff_stairs','building'),('5','wild.cpp:42','','','skiff','ship'),('5','wild.cpp:43','','','cove_boathouse','building'),('5','wild.cpp:52','','','beacon','tower'),('5','wild.cpp:53','','','daymark','tower'),('5','wild.cpp:54','','','standing_stone','prop'),('5','wild.cpp:59','','','islet_house','house'),('5','wild.cpp:60','','','islet_jetty','bridge'),('5','wild.cpp:63','','','townsperson','character'),('5','wild.cpp:(56)','','','islet_tower','tower'),('5','wild.cpp:66','','','islet','ground'),('5','wild.cpp:7','','','track_lamp','lamp'),('5','wild.cpp:9','','','townsperson','character'),('5','wild.cpp','','',N,N),
# ---- zone 6: everything around
('6','forest.cpp','','',N,N),('6','rocks.cpp','','',N,N),('6','S rocks.cpp:161','','','frozen_lake','water'),('6','S rocks.cpp:149','','','ice_fall','water'),('6','S rocks.cpp:125','','','mountain_wall','ground'),('6','S rocks.cpp','','','shore_rock','ground'),
('6','S check.cpp:50','cable','','cable_car_line','bridge'),('6','S check.cpp:50','stream','','stream','water'),('6','S check.cpp:50','isle','','island','ground'),('6','S check.cpp:50','floes','','sea_ice','water'),('6','S check.cpp:50','','','outer_ground','ground'),('6','S props6.cpp','','','ice_camp_ground','ground'),('6','S roads.cpp','','','mountain_road','ground'),
('6','landmarks.cpp:51','','','cable_car_station','building'),('6','landmarks.cpp:52','','','cable_car_mast','tower'),('6','landmarks.cpp:59','','',N,N),('6','landmarks.cpp:65','','','road_lamp','lamp'),('6','landmarks.cpp:66','','','avenue_tree','tree'),('6','landmarks.cpp:67','','','townsperson','character'),('6','landmarks.cpp:68','','','abbey','church'),('6','landmarks.cpp:69','','','windmill','tower'),('6','landmarks.cpp:70','','','lookout_tower','tower'),('6','landmarks.cpp:72','','','stone_bridge','bridge'),('6','landmarks.cpp:74','','','pasture_piece','prop'),('6','landmarks.cpp:(76|81)','','','skater','character'),('6','landmarks.cpp:78','','','rink_piece','prop'),('6','landmarks.cpp:79','','','rink_lamp','lamp'),('6','landmarks.cpp:82','','','logging_piece','prop'),('6','landmarks.cpp:83','','','sledge_team','prop'),('6','landmarks.cpp:(84|87)','','','townsperson','character'),('6','landmarks.cpp:(85|89)','','','outer_piece','prop'),
('6','props6.cpp:44','','','ice_camp_piece','prop'),('6','props6.cpp:60','','','seal_raft_piece','prop'),('6','props6.cpp:62','','','net_line_mark','prop'),('6','roads.cpp:72','','','terrace_wall_piece','prop'),
('6','sea.cpp:17','','','sailboat','ship'),('6','sea.cpp:18','','','fishing_boat','ship'),('6','sea.cpp:24','','','fishery','building'),('6','sea.cpp:25','','','buoy','prop'),('6','sea.cpp:26','','','skerry_light','tower'),('6','sea.cpp:30','','','channel_stake','prop'),('6','sea.cpp:8','','','island_house','house'),('6','sea.cpp:(7|9)','','',N,N),
('6','shipyard.cpp:81','','','ship_on_stocks','ship'),('6','shipyard.cpp:82','','','shipyard_lamp','lamp'),('6','shipyard.cpp:83','','','shipyard_building','building'),('6','shipyard.cpp:87','','','warehouse','building'),('6','shipyard.cpp:93','','','town_gate','building'),('6','shipyard.cpp:94','','','gate_tower','tower'),('6','shipyard.cpp:91','','','townsperson','character'),('6','shipyard.cpp:(85|89|90|96)','','','shipyard_piece','prop'),
('6','village.cpp:97','','','hamlet_house','house'),('6','village.cpp:119','','','hamlet_chapel','church'),('6','village.cpp:(122|124)','','','hamlet_piece','prop'),('6','village.cpp:123','','','hamlet_lamp','lamp'),
('0','.*','','','terrain','ground'),
]
RC=[(a,re.compile(b+'$' if re.search(r':\d+$|\)$',b) else b),re.compile(c),re.compile(d),k,t) for a,b,c,d,k,t in R]
PROP_T={'tree':'tree','snowman':'prop','hut':'building','crane':'tower','boat':'ship','icelantern':'lamp','snowlantern':'lamp','brazier':'lamp','lamp':'lamp','xmas':'tree','boatup':'ship','boatdown':'ship','stall0':'shop','stall1':'shop','stall2':'shop','stall3':'shop','bird':'animal','pigeon':'animal','dog':'animal','cat':'animal','horse':'animal','planter':'tree'}
PROP_K={'tree':'market_christmas_tree','xmas':'christmas_tree','boat':'hauled_boat','hut':'waiting_hut'}
def classify(z,src,row,name):
    k=rows[row] if row>=0 else None; lk=k[2] if k else '-'
    for a,b,c,d,kind,typ in RC:
        if a==z and b.match(src) and c.search(lk) and d.search(name):
            if kind is None: return None
            if kind=='@s':
                s=k[3]; return (PROP_K.get(s,s),PROP_T.get(s,'prop'))
            if kind=='@n': return (re.sub(r'[\d_.]+$','',name),typ)
            if kind=='@n_tree': return ({'apple':'apple_tree','tree':'street_tree','spruce':'spruce','fir':'potted_fir'}[name],typ)
            if kind=='@boat': return ({'tall':'tall_ship','tree':'christmas_tree_raft','row':'rowing_boat','rowd':'rowing_boat'}.get(k[3],k[3]),typ)
            if kind=='@lightdoor': return ('@ld',typ)
            if kind=='@house2': return ({'hall':'clock_tower_hall','inn':'inn','fire':'fire_station'}.get(lk,'town_house'),typ)
            return (kind,typ)
    return ('??'+z+' '+src+' '+lk+' '+name,'?')
S=[];cnt=collections.Counter();skipped=collections.Counter();unk=collections.Counter()
ins=[l.rstrip('\n').split('\t') for l in open(D+'/insts.tsv')]; sts=[l.rstrip('\n').split('\t') for l in open(D+'/stats.tsv')]
uI=np.full(len(ins),-1,np.int32);uS=np.full(len(sts),-1,np.int32)
ldn=0
def add(z,c,src,row,lo,hi,yaw,ref):
    global ldn
    kind,typ=c
    if kind=='@ld': kind,typ=[('lighthouse','tower'),('keepers_cottage','house'),('keepers_boat','ship')][min(ldn,2)];ldn+=1
    if typ=='?': unk[kind]+=1
    key=f"z{z}/{kind}";i=cnt[key];cnt[key]+=1
    r=rows[row] if row>=0 else None
    S.append(dict(id=f"{key}/{i:03d}",kind=kind,type=typ,lo=lo,hi=hi,yaw=yaw,source=src,layout=(f"{r[0]}#{r[1]}" if r else None),ref=ref,parts=[]))
    return len(S)-1
hdr=[]
for i,r in enumerate(ins):
    src=r[3].split('/')[-1]+':'+r[4];name=r[8] or r[11];c=classify(r[2],src,int(r[7]),name)
    if c is None: skipped[r[2]+' '+src]+=1;continue
    b=[float(x) for x in r[12].split()];x=[float(v) for v in r[13].split()]
    uI[i]=add(r[2],c,f"{r[3].split('/b4g/')[-1]}:{r[4]}",int(r[7]),b[:3],b[3:],float(np.arctan2(x[6],x[8])),('I',i))
for i,r in enumerate(sts):
    src='S '+r[2].split('/')[-1]+':'+r[3];c=classify(r[1],src,int(r[6]),r[7])
    b=[float(x) for x in r[8].split()]
    if c is None: skipped[r[1]+' '+src]+=1;continue
    if b[0]>b[3]: continue
    uS[i]=add(r[1],c,f"{r[2].split('/b4g/')[-1]}:{r[3]}",int(r[6]),b[:3],b[3:],0.0,('S',i))
pc=collections.Counter();orph=0
for l in open(D+'/marks.tsv'):
    r=l.rstrip('\n').split('\t');o=(uI if r[0]=='I' else uS)[int(r[1])];k=r[3]
    if k in('house','lamppost'): pc[k]+=1;continue
    if o<0: orph+=1;continue
    x=[float(v) for v in r[12].split()];s=S[o];kk={'hinge':'door','portal':'door'}.get(k,k)
    s['parts'].append(dict(kind=kk,style=k,w=float(r[6]),h=float(r[7]),d=float(r[8]),a=int(r[10]),s=r[11],mat=int(r[9]),m=x,mark=int(r[2])));pc[kk]+=1
json.dump(S,open(D+'/structures.json','w'));uI.tofile(D+'/unit_inst.i32');uS.tofile(D+'/unit_stat.i32')
print('unknown:',dict(unk));print('structures',len(S),'parts',sum(len(s['parts']) for s in S),dict(pc),'marks without owner',orph)
print('scatter instances',sum(skipped.values()))
print(sorted(cnt.items(),key=lambda x:-x[1]))
