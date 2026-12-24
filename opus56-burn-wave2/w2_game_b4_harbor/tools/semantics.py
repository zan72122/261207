#!/usr/bin/env python3
"""semantics.py DIR OUT_FULL OUT_GAME — structures.json から意味マップを作る。
OUT_FULL = 全項目の正本（構造物＋扉・窓・煙突・鐘＋姫）。OUT_GAME = 遊びに使う分（触れる物・当たり判定・遠い建物の明かり）だけの写し。
同時に DIR/unitmap.i32（構造物番号→灯りの番号, 動きの番号）と DIR/doors.tsv（動く扉の軸）を書く。"""
import sys,json,math,struct,collections
import numpy as np
D,OUT,GAME=sys.argv[1:4]
S=json.load(open(D+'/structures.json'))
# ---- which structures own light: lamps, lit windows, glowing parts (read from the baked file headers)
own=collections.Counter();b=np.memmap(D+'/baked.bin',np.uint8,'r');n=int(np.frombuffer(b[:4],np.uint32)[0]);o=4;doorparts=collections.defaultdict(int)
for i in range(n):
    h=np.frombuffer(b[o:o+36],np.int32);nv,nt=int(h[6]),int(h[7])
    if h[4] in(13,14) and h[8]>=0: own[int(h[8])]+=nt
    if h[5]>=0 and h[8]>=0: doorparts[(int(h[8]),int(h[5]))]+=nt
    o+=36+nv*68+nv*28+nt*12
uI=np.fromfile(D+'/unit_inst.i32',np.int32);uS=np.fromfile(D+'/unit_stat.i32',np.int32);lampn=collections.Counter()
for l in open(D+'/lamps.tsv'):
    f=l.rstrip('\n').split('\t');oi,os=int(f[-2]),int(f[-1]);u=int(uI[oi]) if oi>=0 else int(uS[os]) if os>=0 else -1
    if u>=0: lampn[u]+=1
FORCE=[u for u,s in enumerate(S) if s['kind'] in('lighthouse','church','town_hall','tall_ship')]
LIT=sorted(set(own)|set(lampn)|set(FORCE));print('structures with light',len(LIT),'(visible glow',len(own),', lamps',len(lampn),')')
light={u:i+1 for i,u in enumerate(LIT)}     # 0 = follows the whole town
def cxyz(s): return [(s['lo'][k]+s['hi'][k])/2 for k in range(3)]
def r3(v): return [round(float(x),2) for x in v]
BOX=lambda c,w:{'shape':'box','center':r3(c),'size':r3(w)}
HOUSE={'house','building','church','tower','shop','bridge'}
RX,RZ=(-30,30),(-95,45)
out=[];doors=[];moves=np.zeros(len(S),np.int32);game=[]
def near(c): return -16<c[0]<14 and -72<c[2]<22
nmot=1;motions=[]
def ship(s): c=cxyz(s);return s['type']=='ship' and near([c[0]*.3,0,c[2]*.5]) or s['kind'] in('tall_ship','christmas_tree_raft')
SHIPS=[s for s in S if ship(s)]
def aboard(s,c,w): # who stands on a moving ship moves with it
    if s['kind'] not in('harbour_folk','townsperson','gull') or w[0]>.9 and s['kind']=='gull': return None
    for q in SHIPS:
        k=.5 if abs(math.sin(2*s_yaw(q)))<.35 else .36
        d=cxyz(q)
        if abs(c[0]-d[0])<k*(q['hi'][0]-q['lo'][0]) and abs(c[2]-d[2])<k*(q['hi'][2]-q['lo'][2]) and s['lo'][1]<q['hi'][1]: return q['id']
def s_yaw(q): return q['yaw']
for u,s in enumerate(S):
    c=cxyz(s);w=[s['hi'][k]-s['lo'][k] for k in range(3)];t=s['type'];e={'id':s['id'],'type':t,'kind':s['kind'],'position':r3([c[0],s['lo'][1],c[2]]),'bounds':r3(w),'yaw':round(s['yaw'],3),'interact':None}
    lit=u in light
    if lit: e['light']=light[u];e['interact']={'point':r3([c[0],s['lo'][1]+min(w[1]*.5,2.2) if t!='lamp' else s['hi'][1]-.35*min(1,w[1]),c[2]]),'action':'light'}
    if t in('lamp','tree','character') or s['kind'] in('barrel','bollard','snowman','pot','planter','milkcan'):
        r=.22 if t=='lamp' else min(w[0],w[2])*.5*(.62 if t=='tree' else .8);e['collision']={'shape':'cylinder','center':r3(c),'radius':round(max(.1,r),2),'height':round(w[1],2)}
    elif t in('ground','water') or s['kind'] in('light_string','alley_light_string','quay_light_strings','harbour_light_strings'): e['collision']=BOX(c,w) ; e['walkable']=True
    else: e['collision']=BOX(c,w)
    if ship(s):
        moves[u]=nmot;motions.append({'m':nmot,'type':'bob','pivot':r3([c[0],-1.8,c[2]]),'yaw':round(s['yaw'],3),'len':round(max(w[0],w[2]),2)});e['movable']={'kind':'bob','axis':[0,0,1],'range':.02};e['motion']=nmot;nmot+=1
    elif (t in('character','animal') or s['kind']=='snowman') and math.hypot(c[0],c[2]+27)<95: # living things: they sway, hop when touched; gulls on the wing circle
        fly=s['kind']=='gull' and max(w[0],w[2])>.9;m={'m':nmot,'type':'fly' if fly else 'folk','id':s['id'],'pivot':r3([c[0],s['lo'][1],c[2]]),'yaw':round(s['yaw'],3),'len':round(max(w[0],w[2]),2),'h':round(w[1],2)};on=aboard(s,c,w)
        if on: m['on']=on
        moves[u]=nmot;motions.append(m);e['motion']=nmot;nmot+=1;e['movable']={'kind':'fly' if fly else 'sway','axis':[0,1,0],'range':6.283 if fly else .05}
        if not fly and not lit: e['interact']={'point':r3([c[0],s['lo'][1]+w[1]*.62,c[2]]),'action':'greet'}
    kids=[]
    cnt=collections.Counter()
    for q,p in enumerate(s['parts']):
        k=p['kind'];M=p['m'];pos=[M[9],M[10],M[11]];x=np.array(M[0:3]);y=np.array(M[3:6]);z=np.array(M[6:9]);cnt[k]+=1;pid=f"{s['id']}/{k}/{cnt[k]:02d}"
        pw,ph=p['w'],p['h'];pd=max(p.get('d') or .1,.08);ce=np.array(pos)+y*ph*.5;f={'id':pid,'type':k,'parent':s['id'],'position':r3(pos),'bounds':r3([pw,ph,pd]),'interact':None}
        ext=np.abs(x)*pw+np.abs(y)*ph+np.abs(z)*pd;f['collision']=BOX(ce,ext)
        if k=='door' and (u,p['mark']) in doorparts:
            left=1 if (cnt[k]%2) else -1
            if p.get('style')=='hinge': hx=0.0;left=1
            elif p.get('style')=='portal': hx=p['s']*pw*.5;left=-p['s']
            else: hx=-left*pw*.5
            hinge=np.array(pos)+x*hx;f['movable']={'kind':'door','axis':r3(y),'hinge':r3(hinge),'angle':round(-left*1.75,3)};f['interact']={'point':r3(ce+z*.25),'action':'open'};f['node']=f"door_{u}_{p['mark']}";f['out']=r3(z);doors.append((u,p['mark'],left,pw,ph,M));f['w']=round(pw,3);f['h']=round(ph,3)
        elif k=='window' and lit and near(pos): f['interact']={'point':r3(ce+z*.05),'action':'light'}
        elif k=='bell':
            f['movable']={'kind':'bell','axis':r3(x),'hinge':r3(np.array(pos)+y*1.55),'angle':.6};f['interact']={'point':r3(ce),'action':'ring'}
        elif k=='chimney' : f['smoke']=True
        elif k=='clock': f['movable']={'kind':'hands','axis':r3(z)};f['normal']=[round(float(v),4) for v in z]
        kids.append(f)
    out.append(e);out+=kids
    if t=='church' and s['kind']=='church': e['interact']={'point':r3([c[0],s['lo'][1]+w[1]*.55,c[2]]),'action':'ring'}
    # ---- the game's own copy
    g=dict(e);d=math.hypot(c[0],c[2]+27);col=near(c) or(-22<c[0]<16 and -80<c[2]<24)
    if not col: g.pop('collision',None)
    if col or lit or s['kind'] in('church',) or 'motion' in e:
        ch=[k for k in kids if k['type']=='chimney'];win=[k for k in kids if k['type']=='window']
        if ch: g['smoke']=[r3(k['position']) for k in ch][:2]
        if len(win) and not near(c): g['windows']=len(win)
        game.append(g)
        for k in kids:
            if k['type']=='clock' or k['interact'] and (k['type']!='window' or near(k['position'])): kk=dict(k);kk.pop('collision') if k['type']=='window' else 0;game.append(kk)
hero={'id':'hero/princess','type':'character','kind':'princess','position':[0,0,0],'bounds':[.79,1.24,.82],'yaw':0,'interact':{'point':[0,.95,0],'action':'twirl'},'collision':{'shape':'cylinder','center':[0,.62,0],'radius':.42,'height':1.24},'movable':{'kind':'walk'}}
out.append(hero);game.append(hero)
ids=[e['id'] for e in out];assert len(ids)==len(set(ids)),'duplicate ids'
hd={'unit':'metre, x east / y up / -z north','sea':-1.8,'quay':0,'states':len(LIT)+1,'motions':motions}
json.dump({**hd,'count':len(out),'entries':out},open(OUT,'w'),ensure_ascii=False,separators=(',',':'));json.dump({**hd,'count':len(game),'entries':game},open(GAME,'w'),ensure_ascii=False,separators=(',',':'))
with open(D+'/unitmap.i32','wb') as f:
    f.write(struct.pack('<i',len(S)));np.array([light.get(u,0) for u in range(len(S))],np.int32).tofile(f);moves.tofile(f)
with open(D+'/doors.tsv','w') as f:
    for d in doors: f.write(' '.join(str(x) for x in [d[0],d[1],d[2],d[3],d[4],*d[5]])+'\n')
# ---- the two counts, taken separately: generator list vs semantics.json read back
gen=len(S)+sum(len(s['parts']) for s in S)+1;back=json.load(open(OUT))['entries'];print('generator side:',len(S),'structures +',sum(len(s['parts']) for s in S),'parts + princess =',gen);print('semantics.json:',len(back),'entries','MATCH' if len(back)==gen else 'MISMATCH')
A={s['id'] for s in S};B={e['id'] for e in back if 'parent' not in e and e['type']!='character' or e.get('kind')!='princess' and 'parent' not in e};print('structure ids missing',len(A-B),'extra',len(B-A))
print('interact',collections.Counter(e['interact']['action'] for e in back if e['interact']),'movable',collections.Counter(e['movable']['kind'] for e in back if e.get('movable')));print('game copy',len(game),collections.Counter(e['interact']['action'] if e['interact'] else None for e in game),'moving',collections.Counter(m['type'] for m in motions),'aboard',sum('on' in m for m in motions),'doors',len(doors))
