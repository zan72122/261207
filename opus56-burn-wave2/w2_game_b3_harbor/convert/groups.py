"""遊びの標的(雪の群)と灯りの群の割り当て。
標的 = 1回のタップで触った物から近所へ雪落ちが広がるひとまとまり。B3 の構造物は必ずどれか1つの標的に属す(雪も灯りも無い物は -1)"""
from common import *
# (番号順, 名前, 場面, 目印になる構造物)
TG=[('keylamp',0,'street.keylamp#0'),('balustrade',0,'street.swan#0'),('bakery',0,'street.h_bakery#0'),('shops',0,'street.h_tailor#0'),('backstreet',0,'street.h_lampshop#0'),('snowmen',0,'street.snowman#0'),('starhouse',0,'street.h_end#0'),
 ('row_r1',1,'street.h_l1#0'),('row_l1',1,'street.h_l5#0'),('snowman_mid',1,'street.snowman#1'),('row_r2',1,'street.h_m8#0'),('hill_w',1,'town.court#0'),('hill_e',1,'town.row_b#3'),
 ('ftree',2,'street.ftree#0'),('market',2,'street.well#0'),('row_r3',2,'street.h_t2#0'),('row_l3',2,'street.h_m4#1'),('church',2,'town.church#0'),('bigtree',2,'town.bigtree#0'),('row_4',2,'street.h_t3#0'),
 ('gatehouses',3,'street.h_f1#0'),('quay_w',3,'harbor.treadcrane#0'),('quay_e',3,'harbor.ironcrane#0'),('pier',3,'harbor.qlamp#0'),('boats',3,'harbor.fish3#0'),('packet',3,'harbor.packet#0'),('ship1',3,'harbor.ship1#0'),('ship2',3,'harbor.ship2#0'),('lighthouse',3,'farshore.lighthouse_tower#0'),('west_village',3,'harbor.bh0#2'),('east_shore',3,'harbor.ware2#3')]
TN=[t[0] for t in TG];TI={n:i for i,n in enumerate(TN)}
def target(e):
    """構造物 → 標的番号"""
    n,k,(x,y,z)=e['dist'],e['name'],e['c'];sx=float(T.street_x(np.clip(y,-26,204)))
    def row():
        if y<-3 or k in('h_lampshop','h_inn'): return 'backstreet'
        if y<10: return 'bakery' if x>0 else 'balustrade'
        if y<25: return 'shops' if x>0 else 'snowmen'
        if y<62: return 'row_r1' if x>sx else 'starhouse' if y>42 else 'snowmen'
        if y<90: return 'row_r2' if x>sx else 'row_l1'
        if y<129: return ('row_r3' if x>sx else 'row_l3') if not (y<106 and x<sx-1.5) else 'market'
        if y<178: return 'row_4'
        return 'gatehouses'
    if n=='street':
        if k in('keylamp','snowlamp','bench_stone','stands','glamp') or (k in('ice0','ice1','ice2','ice3','ice4','ice5','icef') and x>-4.75 and -2.5<y<5.5): return TI['keylamp']
        if k in('bay','pier','pierball','swan','crystals','gemice','drops','coping','ice0','ice1','ice2','ice3','ice4','ice5'): return TI['balustrade']
        if k in('snowman','snowman2'): return TI['snowman_mid' if x>0 else 'backstreet' if y<0 else 'snowmen']
        if k=='ftree': return TI['ftree']
        if k=='h_end': return TI['starhouse']
        if k in('h_l5','h_l2','h_l4') or (k=='h_m2' and x<-9): return TI['row_l1']
        if k in('strings','eavewire'): return -1
        if k=='hoist': return TI['gatehouses']
        return TI[row()]
    if n=='town':
        if k=='church': return TI['church']
        if k in('bigtree','townhall') or k.startswith('firbr') or k in('plaza_walls','plaza_misc','plaza_lanterns','rink'): return TI['bigtree']
        if x<-135: return TI['west_village']
        if x>140 or y>215: return TI['east_shore']
        if y<-8 and abs(x)<40: return TI['backstreet']
        if x<sx: return TI['bigtree' if y>112 and x<-38 else 'church' if y>112 else 'hill_w']
        return TI['quay_e' if y>158 else 'hill_e']
    if n=='harbor':
        if k in('ship1',): return TI['ship1']
        if k in('ship2','lampboat'): return TI['ship2']
        if k in('packet','lines'): return TI['packet']
        if x<-104 and y<330: return TI['west_village']
        if x>104 and y<470: return TI['east_shore']
        if y>206 and abs(x)<60 and -34<x<4 and y<332 and k not in('fish0','fish1','fish2','fish3','fish3s','fish4','tug','row0','row1','row2'): return TI['pier']
        if y>205.5: return TI['boats']
        return TI['quay_w' if x<0 else 'quay_e']
    if n=='farshore': return TI['lighthouse']
    return -1
if __name__=='__main__':
    S=get('structs.pkl');import collections;c=collections.Counter()
    ids={e['id'] for e in S};print('目印なし',[t for t in TG if t[2] not in ids])
    for e in S:
        if e['dist'] in('street','town','harbor') or e['id'].startswith('farshore.lighthouse'): c[target(e)]+=1
    print({(TN[k] if k>=0 else '-'):v for k,v in sorted(c.items())})
