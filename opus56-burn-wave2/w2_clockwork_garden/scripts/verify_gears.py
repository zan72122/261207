#!/usr/bin/env python3
"""Independent check of the solved mechanism (does not use any code of the generator).
Reads the plain table written by `garden --mech FILE`, rebuilds every tooth from the textbook involute equations, turns both gears of each
spur / internal pair to random times and measures (a) whether any point of one tooth outline lies inside the other gear, (b) the gap on the loaded flank,
(c) pitch-line speeds, (d) that every gear is driven from the one mainspring.   usage: verify_gears.py mech.json [times]"""
import json,sys,math,collections
import numpy as np
AL=math.radians(22.5);BL=.10
M=json.load(open(sys.argv[1]));NT=int(sys.argv[2]) if len(sys.argv)>2 else 12
S={s['id']:s for s in M['shafts']};G={g['id']:g for g in M['gears']};inv=lambda a:np.tan(a)-a
def ang(sh,t):s=S[sh];return s['phi']+s['w']*max(0.,t-s['t0'])
def half(g,r): # half angular thickness of an external tooth / of an internal space at radius r
    rp=g['m']*g['z']/2;rb=rp*math.cos(AL);j=(1 if g['kind']==1 else -1)*BL/(2*g['z']) # play BL*m on the pitch circle, half of it taken from each member: its half thickness shrinks by BL*m/4 of arc = BL/(2z) rad
    a=np.arccos(np.minimum(1,rb/np.maximum(r,rb)));return math.pi/(2*g["z"])+j+inv(AL)-inv(a)
def limits(g):
    rp=g['m']*g['z']/2
    return (rp-g['m'],rp+1.25*g['m']) if g['kind']==1 else (rp-1.25*g['m'],rp+g['m'])
rng=np.random.default_rng(7);bad=0;worst=1e9;speed=0;loaded=0;n=0
for a,b,bev in M['pairs']:
    ga,gb=G[a],G[b];sa,sb=S[ga['shaft']],S[gb['shaft']];ca,cb=np.array(ga['c']),np.array(gb['c'])
    # equal pitch-line velocity at the pitch point (all pairs, bevel pairs included): |w| r
    speed=max(speed,abs(abs(sa['w'])*ga['z']-abs(sb['w'])*gb['z'])/(abs(sa['w'])*ga['z']))
    if bev:continue
    n+=1;A=np.array(sa['A']);U=np.array(sa['U']);V=np.cross(A,U);d=cb-ca;D=np.array([d@U,d@V]);sg=1 if np.dot(A,sb['A'])>0 else -1
    Ub=np.array(sb['U']);Vb=np.cross(np.array(sb['A']),Ub)
    if gb['kind']==1:ext,ring=ga,gb
    pair=1e9
    for t in np.concatenate([[M['T']],rng.uniform(0,4000,NT)]):
        for g1,s1,c1,g2,s2,c2 in ((ga,sa,ca,gb,sb,cb),(gb,sb,cb,ga,sa,ca)):
            if g1['kind']==1:continue # the tooth surface of the external member is tested against the other one
            lo,hi=limits(g1);rb=g1['m']*g1['z']/2*math.cos(AL);r=np.linspace(max(lo,rb),hi,160);h=half(g1,r)
            A1=np.array(s1['A']);U1=np.array(s1['U']);V1=np.cross(A1,U1);th=g1['phi0']+ang(g1['shaft'],t)
            k=np.arange(g1['z'])[:,None];P=[]
            for sd in (-1,1):
                an=th+2*math.pi*k/g1['z']+sd*h[None,:];P.append(c1+r[None,:,None]*(np.cos(an)[...,None]*U1+np.sin(an)[...,None]*V1))
            tip=np.linspace(-1,1,9)[None,:]*half(g1,np.array([hi]))[0];an=th+2*math.pi*k/g1['z']+tip;P.append(c1+hi*(np.cos(an)[...,None]*U1+np.sin(an)[...,None]*V1))
            P=np.concatenate([p.reshape(-1,3) for p in P])
            U2=np.array(s2['U']);V2=np.cross(np.array(s2['A']),U2);q=P-c2;x,y=q@U2,q@V2;r2=np.hypot(x,y);l2,h2=limits(g2)
            m=(r2<h2)&(r2>l2*.98) if g2['kind']!=1 else (r2>l2)
            if not m.any():continue
            f=(np.arctan2(y[m],x[m])-g2['phi0']-ang(g2['shaft'],t))/(2*math.pi/g2['z']);f=(f-np.round(f))*2*math.pi/g2['z']
            r2=r2[m];rb2=g2['m']*g2['z']/2*math.cos(AL);ok=r2>=rb2
            if g2['kind']==1:gap=(half(g2,r2)-np.abs(f))*r2*math.cos(AL);gap=np.minimum(gap,h2-r2) # must stay inside the space
            else:gap=(np.abs(f)-half(g2,r2))*r2*math.cos(AL)
            if ok.any():pair=min(pair,gap[ok].min())
    if pair<-1e-6:bad+=1;print('  overlap %.5f m: %s - %s'%(pair,ga['name'],gb['name']))
    worst=min(worst,pair);loaded=max(loaded,pair/ga['m'])
# one prime mover: walk the drive links upwards
drv={b:a for a,b,_ in M['pairs']};roots=collections.Counter()
for s in S.values():
    c=s;k=0
    while c['drive']!=0 and k<10000:c=S[c['a']] if c['drive']==2 else S[G[c['a']]['shaft']];k+=1
    roots[c['name']]+=1
print('independent check: %d spur/internal pairs x %d times, overlapping pairs %d, smallest clearance %.5f m, largest closest-approach %.3f modules, pitch-line speed error %.1e, prime movers %s, shafts %d, gears %d'%(n,NT+1,bad,worst,loaded,speed,dict(roots),len(S),len(G)))
sys.exit(1 if bad else 0)
