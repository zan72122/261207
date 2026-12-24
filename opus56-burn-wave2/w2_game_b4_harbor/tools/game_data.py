#!/usr/bin/env python3
"""game_data.py DIR WALK.bin SEM_GAME.json OUT.json — 遊びに要る表：灯りの組（1タップで広がる範囲）、近くの電球、歩ける升目、カメラ用の立体升目"""
import sys,json,math,base64,collections
import numpy as np
D,WALK,SEM,OUT=sys.argv[1:5]
sem=json.load(open(SEM));E=sem['entries'];U={e['light']:e for e in E if e.get('light') and 'parent' not in e};n=sem['states']
# ---- lamp positions per unit (the real centre of its light)
uI=np.fromfile(D+'/unit_inst.i32',np.int32);uS=np.fromfile(D+'/unit_stat.i32',np.int32)
b=open(D+'/unitmap.i32','rb').read();N=int(np.frombuffer(b[:4],np.int32)[0]);um=np.frombuffer(b[4:4+4*N],np.int32)
lamps=[]
for l in open(D+'/lamps.tsv'):
    f=l.rstrip('\n').split('\t');p=[float(x) for x in f[1].split()];I=[float(x) for x in f[3].split()];oi,os=int(f[-2]),int(f[-1]);u=int(um[uI[oi]]) if oi>=0 else int(um[uS[os]]) if os>=0 else 0
    lamps.append((p,.2126*I[0]+.7152*I[1]+.0722*I[2],u,[float(x) for x in f[4].split()]))
near=[(p,i,u) for p,i,u,_ in lamps if -15<p[0]<13 and -80<p[2]<26 and i>.05]
# ---- groups
C={u:np.array([e['position'][0],e['position'][1]+e['bounds'][1]*.5,e['position'][2]]) for u,e in U.items()}
BAND=[(-9.5,'street_a'),(-17.3,'street_b'),(-27.2,'street_c'),(-34.6,'street_d'),(-43.4,'tree_square'),(-54.4,'street_e'),(-69.5,'clock_hall'),(-1e9,'street_f')]
def grp(u):
    e=U[u];x,y,z=C[u];k=e['kind'];zone=e['id'][:2]
    if zone in('z1','z2') and x<14 and z>-175:
        if z>17: return 'street_south'
        for lim,g in BAND:
            if z>lim: return g
    if k in('lighthouse','keepers_cottage') or (k=='harbour_lamp' and x>60): return 'lighthouse'
    if zone=='z4':
        r=math.hypot(x,z+27)
        if z>-33 and x<62: return 'harbour_south'
        if x<34 and z>-92 or k in('christmas_tree_raft','harbour_light_strings'): return 'harbour_tree'
        return 'harbour_ships' if r<260 else None
    if k in('church','churchyard_lamp','churchyard_piece') : return 'church'
    if k.startswith('castle'): return 'castle'
    return None
G={u:grp(u) for u in U};far=[u for u in U if G[u] is None]
def ang(u): x,y,z=C[u];return math.atan2(x,-(z+27)),math.hypot(x,z+27)
back=[u for u in far if abs(math.degrees(ang(u)[0]))>118]
for u in back: G[u]='behind'
rest=[u for u in far if u not in set(back)];X=np.array([[math.degrees(ang(u)[0]),14*math.log2(ang(u)[1]/150)] for u in rest]);K=7;rng=np.random.default_rng(4);c=X[rng.choice(len(X),K,False)]
for it in range(60):
    a=((X[:,None]-c[None])**2).sum(2).argmin(1);c=np.array([X[a==k].mean(0) if (a==k).any() else X[rng.integers(len(X))] for k in range(K)])
o=np.argsort(c[:,0]);nm={k:f'shore_{i}' for i,k in enumerate(o)}
for u,k in zip(rest,a): G[u]=nm[k]
MERGE={'shore_3':'shore_4','shore_6':'shore_5','behind':'street_south'};G={u:MERGE.get(g,g) for u,g in G.items()}
names=['street_a','street_b','street_c','street_d','tree_square','street_e','clock_hall','harbour_tree','harbour_ships','street_f','shore_0','shore_1','shore_2','church','shore_3','shore_4','castle','shore_5','shore_6','lighthouse','harbour_south','street_south','behind']
names=[g for g in names if any(v==g for v in G.values())];gi={g:i for i,g in enumerate(names)};groups=[]
for g in names:
    us=[u for u in G if G[u]==g];P=np.array([C[u] for u in us]);med=np.median(P,0)
    if g in('shore_4','shore_5'): Q=np.array([C[u] for u in us if math.hypot(C[u][0],C[u][2]+27)<520]);med=np.median(Q,0)
    if g in('street_a','street_b','street_c','street_d','street_e','clock_hall','street_f','street_south','tree_square'): Q=np.array([C[u] for u in us if C[u][0]>-20 and C[u][2]<60]);med=np.median(Q,0)
    j=int(np.argmin(((P-med)**2).sum(1)));groups.append({'id':g,'n':len(us),'at':[round(float(x),2) for x in med],'r':round(float(np.percentile(np.linalg.norm(P-med,axis=1),80)),1)});print(f'{g:14s} n {len(us):4d} at {med.round(1)} r {groups[-1]["r"]}  az {math.degrees(math.atan2(med[0],-(med[2]+27))):.0f}')
ug=[0]*n
for u,g in G.items(): ug[u]=gi[g]
# ---- voxels for the camera: every 0.25 m cell touched by a solid surface
X0,Y0,Z0,S=-14.,-2.,-84.,.25;nx,ny,nz=80,56,416;V=np.zeros((nz,ny,nx),bool);soft={'light_string','alley_light_string','street_lamp','harbour_lamp','quay_chain','garland_pole','bird','gull','pigeon'};SS=json.load(open(D+'/structures.json'));kind=[s['kind'] for s in SS]
m=np.memmap(D+'/baked.bin',np.uint8,'r');cnt=int(np.frombuffer(m[:4],np.uint32)[0]);o=4;OV=np.dtype([('p','3f4'),('x','14f4')]);rng=np.random.default_rng(1)
for i in range(cnt):
    h=np.frombuffer(m[o:o+36],np.int32);nv,nt=int(h[6]),int(h[7]);st=int(h[8]);po=o+36;io=po+nv*68+nv*28;o=io+nt*12
    if st>=0 and kind[st] in soft or h[4]==14: continue
    P=np.frombuffer(m[po:po+nv*68],np.float32).reshape(nv,17)[:,:3]
    if P[:,0].max()<X0 or P[:,0].min()>X0+nx*S or P[:,2].max()<Z0 or P[:,2].min()>Z0+nz*S or P[:,1].min()>Y0+ny*S: continue
    I=np.frombuffer(m[io:io+nt*12],np.uint32).reshape(-1,3);A,B,Cc=P[I[:,0]],P[I[:,1]],P[I[:,2]];T=np.stack([A,B,Cc]);tl,th=T.min(0),T.max(0);s0=((th>[X0,Y0,Z0])&(tl<[X0+nx*S,Y0+ny*S,Z0+nz*S])).all(1);A,B,Cc=A[s0],B[s0],Cc[s0]
    if not len(A): continue
    ar=np.linalg.norm(np.cross(B-A,Cc-A),axis=1)*.5;k=np.minimum(np.ceil(ar/(S*S)*6).astype(int)+3,6000);w=np.repeat(np.arange(len(A)),k);u=rng.random((len(w),2));f=u.sum(1)>1;u[f]=1-u[f];q=A[w]+(B-A)[w]*u[:,:1]+(Cc-A)[w]*u[:,1:];c=np.floor((q-[X0,Y0,Z0])/S).astype(int);ok=((c>=0)&(c<[nx,ny,nz])).all(1);c=c[ok];V[c[:,2],c[:,1],c[:,0]]=True
# houses are solid all the way through
for e in E:
    if e['type'] in('house','building','bridge') and e.get('collision') and e['id'].startswith('z2') and 'parent' not in e and 'alley' not in e['kind']:
        p,z=e['position'],e['bounds'];lo=np.array([p[0]-z[0]/2+.7,p[1],p[2]-z[2]/2+.3]);hi=np.array([p[0]+z[0]/2-1.3,p[1]+z[1]*.72,p[2]+z[2]/2-.3]);a=np.floor((lo-[X0,Y0,Z0])/S).astype(int).clip(0,[nx,ny,nz]);q=np.floor((hi-[X0,Y0,Z0])/S).astype(int).clip(0,[nx,ny,nz]);V[a[2]:q[2],a[1]:q[1],a[0]:q[0]]=True
print('voxels solid',V.sum(),'of',V.size)
import zlib
w=open(WALK,'rb').read();hd=np.frombuffer(w[:12],np.float32);hn=np.frombuffer(w[12:20],np.int32);W=np.frombuffer(w[20:],np.uint8)
b64=lambda a:base64.b64encode(zlib.compress(a.tobytes(),9)).decode()
skyE={k:float(v) for k,v in zip(*[iter(open(D+'/skyE.txt').read().split())]*2)}
json.dump({'groups':groups,'unitGroup':ug,'lamps':[[round(float(x),2) for x in p]+[round(i,3),u] for p,i,u in near],'walk':{'x0':float(hd[0]),'z0':float(hd[1]),'step':round(float(hd[2]),3),'nx':int(hn[0]),'nz':int(hn[1]),'z':b64(W)},'vox':{'o':[X0,Y0,Z0],'s':S,'n':[nx,ny,nz],'z':b64(np.packbits(V.reshape(-1),bitorder='little'))},'sky':skyE},open(OUT,'w'),separators=(',',':'))
import os;print('near lamps',len(near),'bytes',os.path.getsize(OUT))
