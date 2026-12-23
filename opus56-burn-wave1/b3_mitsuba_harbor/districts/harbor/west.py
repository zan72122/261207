"""H5 西の漁港: 杭の上の赤い舟小屋, 木の桟橋群, 干し網, 引き揚げた小舟の浜, 係留杭"""
import numpy as np
from core.mb import *
from core import out as O, terrain as T, native as nt, snow as S, grammar as G, scatter as SC
from core.grammar import pick
from hull import *
from ship import line,coil,barrel,crate,rowboat
from boats import ctx,finish,netpile
from quay import pier_part,pier_snow
import layout as Y
def grad(x,y): g=np.array([float(T.coast_dist(x+2,y)-T.coast_dist(x-2,y)),float(T.coast_dist(x,y+2)-T.coast_dist(x,y-2))]);return g/np.linalg.norm(g)
def shore(x,y,d):
    """(x,y) から海岸距離 d の点へ"""
    p=np.array([x,y],float)
    for _ in range(6): p-=grad(*p)*(float(T.coast_dist(*p))-d)
    return p
def boathouse(seed,wall,w,d,h,roof,big_door=True):
    """海側(-Y)に両開きの大扉、床は杭の上。局所 z=0 が水面"""
    c=ctx(seed);m=c.m;rng=c.rng;z=1.75;st=dict(wall=wall,roof=roof,trim='trim_white',r=float(rng.random()),blank=.35,win_w=.8,win_h=.85);A=[trans(-w/2,0,z),trans(w/2,0,z)@rotz(90),trans(w/2,d,z)@rotz(180),trans(-w/2,d,z)@rotz(-90)];fl=[(h,wall)]
    G.facade(c,A[1],d,fl,st,ground='window',lit=.7);G.facade(c,A[3],d,fl,st,ground='window',lit=.7);G.facade(c,A[2],w,fl,st,ground='door',lit=.8)
    dw,dh=min(2.4,w*.5),h*.80;P=lambda q:np.array([(a,0,z+b) for a,b in q]);m.poly(P([(-w/2,0),(-dw/2,0),(-dw/2,dh),(dw/2,dh),(dw/2,0),(w/2,0),(w/2,h),(-w/2,h)]),wall,r=st['r'])
    m.box((0,1.6,z+dh/2),(dw+1.2,.05,dh+.6),'wood_dark');lantern(c,(.2,.9,z+h*.72),.13,330.,'oil',hang=.25);[m.box((0,1.45,z+q),(dw+.8,.25,.05),'wood_light') for q in(.7,1.3)];[barrel(m,(x_,1.42,z+q),.12,.28) for x_,q in((-.7,.73),(-.35,.73),(.5,.73),(-.5,1.33),(.1,1.33),(.7,1.33))]
    for s in(-1,1): M=trans(s*dw/2,-.04,z)@rotz(s*(-105 if s<0 else -100)*-1 if False else (-100 if s<0 else 100));m.box((-s*dw/4*1,0,dh/2),(dw/2,.07,dh),'trim_white' if seed%2 else wall,M=M);[m.box((-s*dw/4,-.05,dh*q),(dw/2*.94,.03,.12),'wood_dark',M=M) for q in(.2,.8)]
    G.roof_gable(c,w,d,z+h,42,st,axis='y',over=.40,rake=.45,chim=1 if seed%3==0 else 0)
    for x in(-w/2,w/2):
        for y in(0,d): m.box((x,y,z+h/2),(.18,.18,h),'trim_white')
    c.dk.box((0,d/2-.6,z-.05),(w+.6,d+2.4,.12),'wood_mid')
    for x in np.linspace(-w/2,w/2,3):
        m.box((x,d/2-.6,z-.24),(.2,d+2.3,.26),'wood_wet')
        for y in np.linspace(-1.6,d+.3,4): m.cyl((x,y,-3),(x,y,.5),.15,'harbor_weed',n=8);m.cyl((x,y,.5),(x,y,z-.1),.145,'wood_wet',n=8);m.lathe([(.15,.05),(.26,.1),(.27,.17),(.16,.24)],9,'harbor_rim',M=trans(x,y,0),caps=False)
    lantern(c,(0,-.45,z+h+.25),.12,300.,'oil');m.cyl((0,0,z+h+.62),(0,-.5,z+h+.62),.025,'iron',n=5);[c.dk.lathe([(.05,-.30),(.17,-.2),(.20,0),(.17,.2),(.05,.30)],9,pick(rng,['harbor_flag_r','harbor_flag_y','harbor_hull_white']),M=trans(-w/2-.05,1.+i*.5,z+1.9-.1*(i%2))) for i in range(4)];barrel(c.dk,(w*.36,-1.0,z),.27,.75);coil(c.dk,(-w*.36,-1.1,z+.02),.3,.035);m.add(c.dk);c.dk=MB(1);f=G.finish(c,{},.22,.08);return dict(mesh=f['mesh'],lights=f['lights'],special=f['special'])
def rack(seed,L=7.):
    """干し網の架"""
    c=ctx(seed);m=c.m;rng=c.rng
    for x in np.linspace(-L/2,L/2,3): [m.cyl((x,s*.9,-.3),(x,-s*.12,2.5),.055,'wood_mid',n=6) for s in(-1,1)]
    m.cyl((-L/2-.3,0,2.35),(L/2+.3,0,2.35),.05,'wood_mid',n=6);nx,nz=34,13;x=np.linspace(-L/2+.2,L/2-.2,nx);t=np.linspace(0,1,nz);mt='harbor_net' if seed%2 else 'harbor_net_blue'
    for s in(-1,1):
        X,TT=np.meshgrid(x,t,indexing='ij');sag=.16*np.sin(X*2.6+s)+.10*np.sin(X*5.1);Q=np.stack([X,s*(.05+.62*TT**1.1+.10*np.sin(X*3.+TT*3)),2.40-TT*(1.75+sag)],-1)
        for i in range(0,nx): m.tube(Q[i],.013,mt,n=3,caps=False)
        for j in range(nz): m.tube(Q[:,j],.012,mt,n=3,caps=False)
        for i in range(1,nx,4): m.sphere(Q[i,-1],.06,pick(rng,['berry','harbor_flag_y','harbor_newwood']),6,4)
    return finish(c,depth=.08,res=.05,seed=seed)
def build(o):
    rng=np.random.default_rng(55);m=MB(1);cap=MB(2);pl=[];caps=[]
    P=Y.west_piers()
    for i,(a,b,w) in enumerate(P):
        cp=MB(3+i);sl=[];pier_part(m,cp,a,b,w,1.7,pl,rng,slabs=sl);caps.append(pier_snow(sl,cp,20+i));d=(b-a)/np.linalg.norm(b-a);n=np.array([-d[1],d[0]]);L=np.linalg.norm(b-a)
        o.place('qlamp',trans(*(b-d*.6),1.7)@scale(.8),seed=i+200);o.place('qlamp',trans(*(a+d*L*.45+n*(w/2-.25)),1.7)@scale(.8),seed=i+220)
        for k in range(5): q=a+d*rng.uniform(4,L-2)+n*rng.choice([-1,1])*(w/2-.55);nm=pick(rng,['crates','barrels','nets','sacks']);o.place(nm,trans(q[0],q[1],1.72)@rotz(rng.uniform(0,360))@scale(.55),seed=k)
        for k in range(int(L/11)+1):   # 桟橋に寄せた小舟
            for s in(-1,1):
                if rng.random()<.25: continue
                q=a+d*(9+k*10.5+rng.uniform(0,2))+n*s*(w/2+1.5)
                if T.coast_dist(*q)>-2.5: continue
                kind=pick(rng,['row0','row1','row2','fish4','fish0'] if L>26 else ['row0','row1','row2','fish4']);q=q+n*s*{'fish4':.9,'fish0':1.}.get(kind,0.);WB.append((kind,q[0],q[1],np.degrees(np.arctan2(d[1],d[0]))+rng.choice([0,180])+rng.uniform(-4,4)))
    o.mesh('wpier_under',m);cc=MB();[cc.add(x) for x in caps];o.mesh('wpier_deck',cc);c2=MB(5)
    for p,h in pl: c2.cyl((p[0],p[1],-3),(p[0],p[1],.45),.15,'harbor_weed',n=8);c2.cyl((p[0],p[1],.45),(p[0],p[1],h),.145,'wood_wet',n=8);c2.sphere((p[0],p[1],h+.02),(.17,.17,.11),'snow_fine',8,5);c2.lathe([(.15,.05),(.25,.10),(.27,.17),(.16,.24)],9,'harbor_rim',M=trans(p[0],p[1],0),caps=False)
    o.mesh('wpiles',c2)
    B=[boathouse(1,'vplank_red',5.2,7.5,2.7,'shingle'),boathouse(2,'vplank_red',4.4,6.5,2.5,'slate'),boathouse(3,'vplank_red',5.6,8.,2.9,'shingle'),boathouse(4,'vplank_tar',4.6,7.,2.6,'shingle'),boathouse(5,'vplank_ochre',6.4,9.,3.6,'slate')]
    for i,b in enumerate(B): o.proto(f'bh{i}',b['mesh'],b['lights'],b['special'])
    occ=SC.Occupancy()
    for a,b,w in P: occ.add(Y.strip(a-(b-a)/np.linalg.norm(b-a)*6,b,w+1.0))
    [occ.add(q) for q in Y.mole_strips(17.)]
    C=[shore(x,y,0.) for x,y in np.stack([np.interp(np.linspace(0,1,90),[0,.58,1],[-248,-160,-93]),np.interp(np.linspace(0,1,90),[0,.58,1],[151,190,204])],-1)]
    wd=[5.2,4.4,5.6,4.6,6.4];dp=[7.5,6.5,8.,7.,9.];nb=0
    for k,p in enumerate(C):
        g=grad(*p);i=int(rng.integers(5));q=p-g*3.6;yaw=np.degrees(np.arctan2(g[1],g[0]))-90+rng.normal(0,3);f=SC.foot(q[0],q[1],yaw,wd[i]+.9,dp[i])
        if occ.free(f,.5) and rng.random()<.72: occ.add(f);o.place(f'bh{i}',trans(q[0],q[1],0)@rotz(yaw),seed=300+k);nb+=1
    for s in(1,2,3): c=rack(s,[7.,5.5,8.5][s-1]);o.proto(f'rack{s}',c.m)
    nr=0
    for k in range(500):   # 浜: 干し網・引き揚げた舟・網の山・樽
        x=rng.uniform(-255,-92);p=shore(x,np.interp(x,[-255,-160,-90],[148,190,205]),rng.uniform(5,19));g=grad(*p);yaw=np.degrees(np.arctan2(g[1],g[0]))-90+rng.normal(0,9);kind=pick(rng,['rack1','rack2','rack3','upboat','row0','row2','nets','barrels','crates','logs','sledge','fish4','qlamp','qlamp'])
        r={'rack1':(7.6,2.4),'rack2':(6.2,2.4),'rack3':(9.,2.4),'upboat':(2,4.6),'row0':(1.7,4.6),'row2':(1.7,4.6),'fish4':(3.,8.6),'logs':(6.4,2.4),'nets':(4.4,2.6),'qlamp':(.8,.8)}.get(kind,(3.,2.6));f=SC.foot(p[0],p[1],yaw,r[0],r[1])
        if not occ.free(f,.45): continue
        if kind=='qlamp':
            if any(np.hypot(*(p-q))<15 for q in LP): continue
            LP.append(p)
        occ.add(f);cx,cy=f.mean(0);z=float(T.height(cx,cy))+.02;rt=yaw+(90 if kind in('upboat','row0','row2','fish4') else 0);o.place(kind,trans(cx,cy,z+(.16 if kind.startswith('row') else .62 if kind=='fish4' else 0))@rotz(rt)@(roty(-2.)@rotx(rng.uniform(4,9)*rng.choice([-1,1])) if kind.startswith('row') or kind=='fish4' else I4()),seed=k,lit=0. if kind=='fish4' else 1.);nr+=1
        if nr>85: break
    for nm,x,y,a in WB: o.place(nm,trans(x,y,0)@rotz(a),seed=int(abs(x*7)),lit=.9 if (int(abs(x*7))%3==0) else 0.)
    print('舟小屋',nb,'浜の物',nr,'小舟',len(WB))
WB=[];LP=[]
