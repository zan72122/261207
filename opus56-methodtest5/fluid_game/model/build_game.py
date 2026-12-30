"""the valley's still life -> work/geo (meshes for tools/packgeo.mjs) . usage: build_game.py workdir
reuses the geometry kit, mill and plant generators of the method scene (../fluid/model)"""
import sys,os; H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H,H+'/../../fluid/model']; import glayout; sys.modules['layout']=glayout
import numpy as np, json
from geo import *; from packio import Pack,oklch,srgb,pal,PAL; import packio, mill, level as L, plants as PL, flora as F
from glayout import *
PAL.update(json.load(open(H+'/../web/palette.json')))
wd=sys.argv[1]; P=Pack(wd+'/geo'); packio.SIMP=[]; rng=np.random.default_rng(5); C=lambda *a:oklch(*a)
Zg=L.ground(L.X,L.Y); Sg=L.soft(L.X,L.Y,Zg)
def gz(x,y):
    x=np.asarray(x,float);y=np.asarray(y,float); u=np.clip(x/L.CELL,0,L.NX-1.001);v=np.clip(y/L.CELL,0,L.NY-1.001);i=u.astype(int);j=v.astype(int);a=u-i;b=v-j; z=(Zg[j,i]*(1-a)+Zg[j,i+1]*a)*(1-b)+(Zg[j+1,i]*(1-a)+Zg[j+1,i+1]*a)*b; o=(x<0)|(y<0)|(x>31)|(y>12.4); return np.where(o,L.outer(x,y),z)
def gsoft(x,y): u=np.clip(np.round(np.asarray(x)/L.CELL).astype(int),0,L.NX-1);v=np.clip(np.round(np.asarray(y)/L.CELL).astype(int),0,L.NY-1); return np.where((np.asarray(x)<0)|(np.asarray(y)<0)|(np.asarray(x)>31)|(np.asarray(y)>12.4),0,Sg[v,u])
def gn(x,y): e=.06; n=np.stack([-(gz(x+e,y)-gz(x-e,y))/(2*e),-(gz(x,y+e)-gz(x,y-e))/(2*e),np.ones(np.shape(x))],-1); return n/np.linalg.norm(n,axis=-1,keepdims=True)
amb0=np.array([.55,.62,.75]); hemi=lambda n:np.concatenate([amb0*(.35+.65*(.5+.5*n[:,2:3])),np.ones((len(n),1))],1)
BLOCK=[]; BOX=[]   # where nobody can walk: discs (x,y,r) and boxes (x0,y0,x1,y1)
# ---- wooden and masonry parts: list of (mesh, palette name or OKLCH triple, seed)
def boards(lst,name,mat,extra=None,wet=None,moss=0.,rough=None):
    v=[];f=[];c=[];mk=[];tg=[];o=0
    for m,pn,s in lst:
        r=np.random.default_rng(abs(int(s))+17); K=PAL[pn] if isinstance(pn,str) else pn; col=srgb(oklch(K[0]*(1+r.normal()*.055),K[1]*(1+r.normal()*.12),K[2]+r.normal()*4)); ro=rough or {'iron':.45,'glow':.2,'plaster':.92}.get(pn if isinstance(pn,str) else '',.82)
        q=m['v']-m['v'].mean(0); ax=np.linalg.eigh(q.T@q)[1][:,2]; tg.append(np.tile(ax,(len(q),1))); n=len(q); v.append(m['v']);f.append(m['f']+o);o+=n; c.append(np.tile([*col,ro],(n,1))); g={'glow':1.,'curtain':.92}.get(pn if isinstance(pn,str) else '',0.); k=np.stack([np.zeros(n),np.full(n,moss),np.full(n,g),np.full(n,r.random())],1)
        if g: b=np.linalg.norm(q,axis=1); k[:,1]=.16+.84*np.exp(-((q[:,2]+.02)/.20)**2-(b/.26)**2) if pn=='glow' else np.repeat(.20+.13*np.cos(np.linspace(0,1,25)*2*np.pi*4),14)*np.tile(np.interp(np.linspace(0,1,14),[0,.45,1],[.8,1.5,1.]),25)
        mk.append(k)
    v,f,c,mk,tg=map(np.concatenate,(v,f,c,mk,tg)); n=normals(M(v,f))
    if wet is not None: mk[:,0]=wet(v)
    P.add(name,mat,v,f,n,c,mk,hemi(n),extra=extra,more={'aTan':(np.concatenate([np.round(tg*127),0*tg[:,:1]],1).astype(np.int8),4)}); print(name,len(f))
def rocks(lst,name,extra=None,pn='rock',wetz=None,mossk=1.):
    """list of (centre, half extents, seed, sub, strata, box)"""
    v=[];f=[];c=[];o=0
    for i,(p,s,sd,sub,st,bx) in enumerate(lst):
        r=np.random.default_rng(abs(sd)+i); m=rock(p,s,sd,sub,bx,9,.11,st,tilt=.16,smooth=.05); Lc,Cc,Hc=PAL[pn if r.random()<.72 else 'rockLight']; cc=srgb(oklch(Lc*(1+r.normal()*.07),Cc,Hc+r.normal()*8)); v.append(m['v']);f.append(m['f']+o);o+=len(m['v']);c.append(np.tile([*cc,.8],(len(m['v']),1)))
    v,f,c=map(np.concatenate,(v,f,c)); n=normals(M(v,f)); wet=np.zeros(len(v)) if wetz is None else wetz(v); mo=ss(.25,.9,n[:,2])*mossk*(1-wet*.8); keep=(v[f][:,:,2]>gz(v[f][:,:,0],v[f][:,:,1])-.12).any(1); f=f[keep]; P.add(name,'rock',v,f,n,c,np.stack([wet,mo,0*wet,0*wet],1),hemi(n),extra=dict(simp=[.006,.45],sieve=1,**(extra or {}))); print(name,len(f))
plank=mill.plank
def wetnear(v): # soaked where the streams run
    d=np.minimum.reduce([L.seg(v[:,0],v[:,1],Q)[0] for Q in (L.RIVER,L.RACE,L.TAIL,L.BROOK)]); lv=np.where(v[:,0]<11,3.1,np.where(v[:,0]<20.4,1.9,.12)); return ss(.55,.30,d)*ss(lv+.22,lv+.05,v[:,2])
if __name__=='__main__':
    # ---- the two steps of the valley are rock faces; gaps for the paths and the water
    e1=lambda y:10.75+.35*np.sin(y*.9+.5)+.25*np.sin(y*2.1); e2=lambda y:20.78+.28*np.sin(y*1.1+2.)*L.ss(1.2,2.2,np.abs(y-7.6)); R=[]; r=np.random.default_rng(3)
    for y in np.arange(-3.4,12.6,.42):
        if not(1.05<y<2.95) and abs(y-4.68)>.52: R.append(((e1(y)+.03+r.normal()*.05,y+r.normal()*.06,2.48+r.normal()*.07),(r.uniform(.24,.33),r.uniform(.30,.42),r.uniform(.66,.80)),400+int(y*50),3,.35,.55))
        if not(3.45<y<5.35) and abs(y-7.6)>.95 and not(5.3<y<7): R.append(((e2(y)+.02+r.normal()*.05,y+r.normal()*.06,1.08+r.normal()*.07),(r.uniform(.25,.34),r.uniform(.30,.42),r.uniform(.82,1.0)),1700+int(y*50),3,.35,.55))
    rocks(R,'steps',wetz=wetnear)
    # spring wall and the back wall. rocks stand out of the face by less than half, others lie at its foot
    Yw=np.arange(7.6,12.35,.05)
    def face(x,z): h=gz(np.full(len(Yw),x),Yw); k=np.argmax(h>z); return float(Yw[k]) if h[k]>z else None
    R=[]
    for x in np.arange(-.6,6.4,.62):
        for z in (3.7,4.7,5.7):
            if abs(x-3.)<.5 and z>5: continue
            y=face(x,z)
            if y is None or r.random()<(.15 if abs(x-3)<1.4 else .45): continue
            s_=(r.uniform(.42,.58),r.uniform(.26,.36),r.uniform(.50,.68)); R.append(((x+r.normal()*.1,y+s_[1]*.42,z+r.normal()*.1),s_,1200+len(R),3,.45,.6))
    R+=[((3.0,9.12,5.55),(.62,.42,.20),1300,4,.2,.5),((2.35,8.98,6.05),(.34,.34,.42),1301,3,.4,.5),((3.68,9.0,6.1),(.36,.36,.48),1302,3,.4,.5)]
    rocks(R,'spring',wetz=lambda v:ss(.75,.35,np.abs(v[:,0]-3.))*ss(9.1,8.7,v[:,1])*.9)
    R=[]
    for x in np.arange(6.6,32,.95):
        if 16.6<x<21.2: continue
        h=gz(np.full(len(Yw),x),Yw); dh=np.gradient(h,.05); k=np.argmax(dh>1.1); foot=float(Yw[k]) if dh[k]>1.1 else 10.3
        if r.random()<.62: s_=(r.uniform(.40,.75),r.uniform(.30,.46),r.uniform(.30,.55)); y=foot-s_[1]*.25; R.append(((x,y,float(gz(x,y-.2))+s_[2]*.42),s_,1500+int(x*9),3,.4,.45))
        if r.random()<.45 and h[-1]-h[k]>1.: z=h[k]+(h[-1]-h[k])*r.uniform(.45,.85); y=face(x+.3,z); s_=(r.uniform(.5,.9),r.uniform(.35,.5),r.uniform(.35,.6)); R.append(((x+.3,y+s_[1]*.45,z),s_,1600+int(x*9),3,.45,.6))
        if r.random()<.5: R.append(((x+.4,foot-.55,float(gz(x+.4,foot-.55))+.03),(r.uniform(.16,.3),r.uniform(.15,.26),r.uniform(.13,.24)),1700+int(x*9),2,.1,.2))
    for x,y,s in ((16.6,10.9,.8),(21.3,11.0,.9),(17.6,11.6,.8),(20.2,11.7,.8),(-.7,5.0,.7),(-.8,3.2,.8),(-.6,1.2,.7),(-.9,8.6,.8),(31.4,7.8,.7),(31.6,3.6,.6),(31.5,1.4,.7),(31.5,10,.8)): R.append(((x,y,float(gz(x,y))+.2),(s*.9,s*.7,s*.8),1900+int(x*7+y),3,.35,.45)); 
    rocks(R,'back')
    # ---- stones along the water
    R=[]; 
    def bank(Q,w,step,z0=None,sz=(.09,.20),pr=.85,skip=None):
        Q=np.asarray(Q); T=np.gradient(Q,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]
        for t in np.arange(.1,s[-1],step):
            for sg in (-1,1):
                if r.random()>pr: continue
                u=t+r.normal()*step*.3; p=np.array([np.interp(u,s,Q[:,k]) for k in (0,1)]); d=np.array([np.interp(u,s,T[:,k]) for k in (0,1)]); q=p+np.array([-d[1],d[0]])*sg*(w+r.uniform(0,.12)); a=r.uniform(*sz)
                if skip and skip(*q): continue
                if q[0]<.1 or q[1]<.1 or q[0]>30.9 or q[1]>12.3: continue
                R.append(((q[0],q[1],float(gz(*q))+a*.22),(a*r.uniform(.9,1.4),a*r.uniform(.8,1.1),a*r.uniform(.6,.85)),2200+len(R),2,.05,.15))
    bank(L.BROOK,.56,.30,skip=lambda x,y:x<9.3 or 10.2<x<11.2); bank(L.RIVER,.62,.34,skip=lambda x,y:np.hypot(x-13.25,y-4.75)<.45); bank(L.RACE,.50,.33,skip=lambda x,y:x>19.6 or np.hypot(x-13.3,y-4.7)<.55 or 18.3<x<19.3); bank(L.TAIL,.70,.40,skip=lambda x,y:x<22.4 or x>23.6); bank(L.LEAK,.58,.36,skip=lambda x,y:y>4.4 or 3.0<y<3.9); 
    an=np.linspace(0,2*np.pi,46); PR=np.stack([L.POOL[0]+(L.POOL[2]*1.24)*np.cos(an),L.POOL[1]+(L.POOL[3]*1.24)*np.sin(an)],1); bank(PR,.05,.26,sz=(.10,.21),pr=.55,skip=lambda x,y:y>8.7 or (x>4.2 and y<8.3) or (x<1.5 and 6.5<y<7.6))
    lx,ly,la,lb=L.LAKE; PR=np.stack([lx+la*1.17*np.cos(an),ly+lb*1.17*np.sin(an)],1); bank(PR,.02,.42,sz=(.10,.24),pr=.42,skip=lambda x,y:(x<24.3 and y>5.6) or (y<4.1 and 25.<x<27.) or (x>28.8 and 5<y<6.4) or (x<24.9 and y<5.2))
    ix,iy,ir=L.ISLE; 
    for a in np.arange(0,6.28,.52): R.append(((ix+np.cos(a)*ir*1.02,iy+np.sin(a)*ir*.98,.02),(.17+.06*r.random(),.16,.15),2900+int(a*20),2,.1,.2))
    for bx_,by_,br_ in L.BEDS: # a ring of round stones holds each cushion
        for n_,q_,z_,s_ in ((15,.78,.36,1.18),(16,.69,.12,1.)):
            for a in np.arange(n_)*2*np.pi/n_+(.2 if n_==15 else 0): q=br_*q_*r.uniform(.98,1.03); a+=r.normal()*.025; R.append(((bx_+np.cos(a)*q,by_+np.sin(a)*q,L.BEDTOP-z_+r.normal()*.012),(r.uniform(.135,.16)*s_,r.uniform(.13,.15)*s_,r.uniform(.12,.145)*s_),3000+len(R),2,.12,.06))
    rocks(R,'banks',pn='rockLight',wetz=lambda v:ss(.10,-.02,v[:,2]-gz(v[:,0],v[:,1]))*.5)
    # ---- where the water leaves the picture: small stone arches
    def culvert(p,d,zf,w=.44):
        p=np.array(p,float); d=np.array(d,float); s=np.array([-d[1],d[0]]); o=[]; R3=lambda:np.stack([[*s,0],[0,0,1],[*d,0]],1)
        for k in range(9):
            a=np.pi*(k+.5)/9; c=np.array([*p,zf+.16])+np.r_[s*np.cos(a)*(w+.10),0]+[0,0,np.sin(a)*(w+.10)]; Rm=np.stack([np.r_[s*np.cos(a),np.sin(a)],np.cross([*d,0],np.r_[s*np.cos(a),np.sin(a)]),[*d,0]],1); o.append((boxm(c,(.12,.098,.27),Rm,.22,(2,2,2),k+3,.02),'stoneWall',k*7+int(p[0])))
        for sg in (-1,1):
            for z in np.arange(zf-.25,zf+.9,.24):
                for q in range(2): o.append((boxm(np.array([*p,z])+np.r_[s*sg*(w+.36+.30*q+r.normal()*.02),0]+np.r_[-d*.05,0],(.145,.11,.20),np.stack([[*s,0],[0,0,1],[*d,0]],1),.25,(2,2,2),int(z*50)+q,.02),'stoneWall',int(z*90)+q+sg*3))
        for q in np.arange(-.95,.96,.31): o.append((boxm(np.array([*p,zf+w+.42])+np.r_[s*q-d*.04,0],(.152,.085,.25),np.stack([[*s,0],[0,0,1],[*d,0]],1),.25,(2,2,2),int(q*50)+90,.02),'stoneWall',int(q*99)+200))
        for k in range(3): o.append((boxm(np.array([*p,zf+.2])+np.r_[-d*(.35+.02*k),0],(w+.05,.5,.02),np.stack([[*s,0],[0,0,1],[*d,0]],1),.05),(.17,.02,220),1))
        return o
    boards(culvert((18.38,.06),(0,1),1.26)+culvert((25.6,.06),(0,1),-.42)+culvert((30.98,5.5),(-1,0),-.12)+culvert((.06,6.93),(1,0),2.98,.34),'arches','rock',dict(sieve=1))
    BOX.extend([(17.3,-.2,19.4,.4),(24.5,-.2,26.7,.4)])
    # ---- the mill
    w=WHEEL; hw=w['W']/2; o=mill.wheel(); zg=-(hw+.62)  # crown gear on the south end of the axle
    o=[q for q in o]; o.append((tube([[0,0,-hw-.90],[0,0,-hw-.2]],.085,10),'woodDark',7))
    for i in range(8): o.append((mill.seg_ring(.36,.50,zg-.035,zg+.035,2*np.pi*(i+.01)/8,2*np.pi*(i+.99)/8,6),'wood',40+i))
    for i in range(3): a=np.pi*i/3; d=np.array([np.cos(a),np.sin(a),0]); o.append((plank(-d*.42+[0,0,zg],d*.42+[0,0,zg],.07,.05,[0,0,1],i,.003,.3,4),'woodDark',50+i))
    for i in range(24): a=2*np.pi*i/24; p=np.array([np.cos(a)*.435,np.sin(a)*.435,zg]); o.append((tube([p+[0,0,-.13],p+[0,0,.02]],.021,7),(.62,.07,70),60+i))
    boards(o,'wheel','wood',dict(proto=1,simp=[.004,.5]),wet=lambda v:.25+.5*ss(.45,.8,np.hypot(v[:,0],v[:,1]))*(v[:,2]>-hw-.1))
    # upright shaft with a lantern pinion; the runner stone sits on top. origin (21.2, 6.42, 0), turns about z
    o=[(tube([[0,0,.28],[0,0,2.66]],.062,10),'woodDark',1)]
    for z in (1.03,1.28): o.append((tube([[0,0,z-.022],[0,0,z+.022]],.175,16),'wood',2))
    for i in range(8): a=2*np.pi*i/8; o.append((tube([[np.cos(a)*.13,np.sin(a)*.13,1.02],[np.cos(a)*.13,np.sin(a)*.13,1.29]],.019,7),(.62,.07,70),i+3))
    boards(o,'shaft','wood',dict(proto=1))
    def disc(z0,z1,R0,sd,hole=.0,n=40): # millstone with a chiselled edge and furrows
        rr=np.array([hole,hole,.35*R0,.7*R0,.96*R0,R0,R0,.96*R0,.7*R0,hole]); zz=np.array([z0,z1,z1,z1,z1,z1-.03,z0+.03,z0,z0,z0]); a=np.linspace(0,2*np.pi,n*2,endpoint=False); G=np.stack([rr[:,None]*np.cos(a),rr[:,None]*np.sin(a),np.repeat(zz[:,None],n*2,1)],-1); G[1:5,:,2]-=.012*(np.sin(a*12+np.arange(4)[:,None]*.5)>.55); id=np.arange(G.shape[0]*G.shape[1]).reshape(G.shape[:2]); A,B=id[:-1],id[1:]; f=np.concatenate([np.stack([A,np.roll(A,-1,1),np.roll(B,-1,1)],-1).reshape(-1,3),np.stack([A,np.roll(B,-1,1),B],-1).reshape(-1,3)]); v=G.reshape(-1,3); v=v+fbm(v*9+sd,2,sd)[:,None]*.006; m=M(v,f); n_=normals(m); 
        if (n_*(v-v.mean(0))).sum(1).mean()<0: m['f']=m['f'][:,::-1]
        return m
    boards([(disc(2.23,2.41,.47,3,.07),(.66,.016,90),1),(boxm((0,0,2.455),(.30,.035,.03),None,.3),'iron',2)],'runner','rock',dict(proto=1))
    sx,sy=21.2,6.42; o=[]
    # deck over the gear, open below
    dz=1.965; r2=np.random.default_rng(8)
    for i,x in enumerate(np.arange(19.35,22.36,.215)):
        if abs(x-sx)<.10: o+= [(plank([x,5.36,dz],[x,sy-.10,dz],.20,.05,[0,0,1],i,.004,.3,6),'wood',i),(plank([x,sy+.10,dz],[x,6.84,dz],.20,.05,[0,0,1],i+40,.004,.3,3),'wood',i+40)]
        else: o.append((plank([x,5.36+r2.normal()*.02,dz],[x,6.84+r2.normal()*.02,dz],.20,.05,[0,0,1],i,.004,.3,8),'wood',i))
    for y in (5.55,6.68): o.append((plank([19.3,y,dz-.09],[22.42,y,dz-.09],.10,.12,[0,0,1],int(y*9),.005,.3,8),'woodDark',int(y*7)))
    for x in (21.05-1.0,22.3): 
        for y in (5.55,6.68): o.append((plank([x,y,.10],[x,y,dz-.13],.12,.12,[1,0,0],int(x*3+y),.006,.3,6),'woodDark',int(x*5+y)))
    o.append((plank([22.3,5.55,.55],[22.3,6.68,1.5],.08,.05,[1,0,0],3,.004),'woodDark',4)); o.append((plank([sx-.35,sy,.27],[sx+.35,sy,.27],.16,.09,[0,0,1],5,.004),'woodDark',5))
    for x in (22.32,): # railing on the lake side
        for y in (5.5,6.1,6.72): o.append((plank([x,y,dz],[x,y,dz+.62],.06,.06,[1,0,0],int(y*20),.003),'woodDark',int(y*21)))
        o.append((plank([x,5.40,dz+.62],[x,6.84,dz+.62],.075,.05,[0,0,1],31,.003,.3,4),'wood',31)); o.append((plank([x,5.40,dz+.33],[x,6.84,dz+.33],.05,.04,[1,0,0],32,.003,.3,4),'wood',32))
    # frame of the millstone, hopper, spout, flour bin
    for a in np.arange(4)*np.pi/2+.78: o.append((plank([sx+np.cos(a)*.42,sy+np.sin(a)*.42,dz],[sx+np.cos(a)*.42,sy+np.sin(a)*.42,2.06],.10,.09,[1,0,0],int(a*9),.003),'woodDark',int(a*8)))
    o.append((plank([sx-.40,sy-.12,2.13],[sx-.80,sy-.16,2.02],.14,.022,[0,0,1],9,.002,.3,3),(.62,.07,70),9))
    for s in (-1,1): o.append((plank([sx-.40,sy-.12+s*.075,2.16],[sx-.80,sy-.16+s*.075,2.05],.06,.016,[0,1,0],10+s,.002,.3,3),(.62,.07,70),10))
    bx,by=20.20,6.24; 
    for s in (-1,1): o.append((boxm((bx+s*.24,by,dz+.17),(.016,.20,.145),None,.3,(1,3,2),3+s,.003),'wood',60+s)); o.append((boxm((bx,by+s*.20,dz+.17),(.25,.016,.145),None,.3,(3,1,2),5+s,.003),'wood',63+s))
    for s in (-1,1):
        for q in (-1,1): o.append((boxm((bx+s*.235,by+q*.195,dz+.18),(.026,.026,.17),None,.3),'woodDark',66+s+q))
    o.append((boxm((bx,by,dz+.035),(.23,.19,.012),None,.3),'woodDark',70))
    boards(o,'deck','wood',dict(sieve=1),wet=lambda v:.35*ss(.9,.2,v[:,2])); boards([(disc(2.06,2.225,.50,5,.05),(.60,.018,80),4)],'bedstone','rock')
    BLOCK.append((sx,sy,.62)); BLOCK.append((bx,by,.38))
    # house
    HC=(18.85,7.6,1.62); mill.WHEEL=dict(WHEEL,c=np.array(HC)); hh=mill.house(); hh=[(M(m['v']+[0,0,HC[2]],m['f']),p,s) for m,p,s in hh]
    # a door in the south wall and a plank bridge over the race
    u0=7.6+.84; X0=18.85+.35
    for k in range(5): hh.append((boxm((X0-.26+.13*k,u0-.075,2.62),(.062,.022,.66),None,.3,(1,1,5),k,.004),(.52,.085,45),80+k))
    for z in (2.2,3.0): hh.append((boxm((X0,u0-.105,z),(.31,.014,.045),None,.3),'iron',90))
    for s in (-1,1): hh.append((boxm((X0+s*.37,u0-.08,2.62),(.055,.06,.72),None,.3,(1,1,5),5+s,.004),'woodDark',91+s))
    hh.append((boxm((X0,u0-.08,3.34),(.45,.07,.06),None,.3,(4,1,1),8,.004),'woodDark',94)); hh.append((boxm((X0,u0-.22,1.95),(.42,.18,.05),None,.3,(3,2,1),9,.01),'stoneWall',95)); hh.append((M(ico(2)[0]*.026+[X0+.2,u0-.115,2.6],ico(2)[1]),(.8,.115,84),96))
    for k in range(5): hh.append((plank([X0-.40+.19*k,6.98,2.02],[X0-.40+.19*k,8.18,2.02],.175,.045,[0,0,1],k+70,.004,.3,5),'wood',k+70))
    boards([b for b in hh if b[1] not in('plaster','mortar','stoneWall')],'house','wood',dict(sieve=1,simp=[.004,.55])); boards([b for b in hh if b[1] in('mortar','stoneWall')],'masonry','rock',dict(sieve=1,simp=[.006,.5])); boards([b for b in hh if b[1]=='plaster'],'plaster','plaster',dict(sieve=1,simp=[.004,.4]))
    BOX.append((17.1,8.35,20.6,11.2))
    # race end: stone sill; wheel bearings
    o=[]; 
    for s in (-1,1):
        for x in np.arange(19.75,20.45,.23): o.append((boxm((x,7.6+s*.44,1.70),(.112,.12,.20),None,.22,(2,2,2),int(x*30)+s,.02),'stoneWall',int(x*40)+s))
        for z in (1.35,1.1,.85,.6): o.append((boxm((20.30,7.6+s*.47,z),(.17,.17,.118),None,.22,(2,2,2),int(z*50)+s,.02),'stoneWall',int(z*60)+s+9))
    for k in range(7): o.append((boxm((20.13,7.6+(k-3)*.15,1.455),(.11,.073,.10),None,.22,(2,2,2),k+300,.015),'stoneWall',k+300))
    boards(o,'sill','rock',wet=lambda v:np.full(len(v),.7),moss=.35)
    o=[]
    for y in (7.6-hw-.30,7.6+hw+.34):
        for s in (-1,1): o.append((plank([21.2+s*.10,y,.60],[21.2+s*.46,y,-.45],.11,.10,[0,1,0],int(y*9)+s,.005,.3,5),'woodDark',int(y*8)+s))
        o.append((plank([20.92,y,.545],[21.48,y,.545],.13,.11,[0,0,1],int(y*5),.005),'woodDark',int(y*6)))
    boards(o,'bearing','wood',wet=lambda v:ss(.4,.0,v[:,2])*.7)
    # ---- oven, table, sign-free yard
    ox,oy=18.55,5.95; oz=float(gz(ox,oy)); v,f=ico(4); q=v.copy(); q[:,2]=np.where(q[:,2]<0,q[:,2]*.05,q[:,2]); d=q*np.array([.56,.52,.60]); d=d*(1+.02*fbm(v*4,2,3))[:,None]; hole=(np.abs(d[:,0])<.20)&(d[:,1]<-.2)&(d[:,2]<.30*np.sqrt(np.clip(1-(d[:,0]/.20)**2,0,1))+.05); keep=~hole[f].all(1); dome=(M(d+[ox,oy,oz+.30],f[keep]),(.70,.075,48),3); o=[dome]
    for a in np.arange(0,6.28,.42): 
        if abs((a-4.71+3.14)%6.28-3.14)<.35: continue
        o.append((rock((ox+np.cos(a)*.52,oy+np.sin(a)*.50,oz+.12),(.13,.12,.19),int(a*50),2,.4,6,.06,0,tilt=.1,smooth=.06),'stoneWall',int(a*60)))
    o.append((boxm((ox,oy,oz+.24),(.50,.46,.06),None,.3,(4,4,1),2,.01),'stoneWall',1))
    for k in range(7): a=np.pi*k/6; o.append((boxm((ox+np.cos(a)*.245,oy-.47,oz+.33+np.sin(a)*.30),(.052,.075,.055),rotm([0,1,0],-a),.25,(1,1,1),k,.004),(.58,.07,38),k+20))
    o.append((tube([[ox+.05,oy+.12,oz+.80],[ox+.05,oy+.12,oz+1.22]],np.array([.10,.085]),14),(.62,.07,42),33)); boards(o,'oven','rock',dict(sieve=1),rough=.9)
    vg,fg=ico(3); boards([(M(vg*np.array([.30,.26,.24])+[ox,oy-.05,oz+.42],fg),(.62,.17,45),1)],'embers','',dict(glow=1,noShadow=1)); BLOCK.append((ox,oy,.78))
    tx,ty=17.05,5.35; tz=float(gz(tx,ty)); o=[]
    for k in range(4): o.append((plank([tx-.95,ty-.255+.17*k,tz+.56],[tx+.95,ty-.255+.17*k,tz+.56],.163,.05,[0,0,1],k+11,.004,.3,7),'wood',k+11))
    for sx_ in (-1,1):
        for sy_ in (-1,1): o.append((plank([tx+sx_*.80,ty+sy_*.24,tz-.05],[tx+sx_*.74,ty+sy_*.20,tz+.53],.085,.08,[1,0,0],sx_+sy_*3+9,.004),'woodDark',sx_+sy_*3+9))
        o.append((plank([tx+sx_*.77,ty-.24,tz+.22],[tx+sx_*.77,ty+.24,tz+.22],.06,.05,[0,0,1],sx_+30,.003),'woodDark',30))
    boards(o,'table','wood'); BOX.append((tx-1.0,ty-.36,tx+1.0,ty+.36))
    # dock
    o=[]; a=np.array([23.25,4.20]); b=np.array([24.28,4.74]); d=(b-a)/np.linalg.norm(b-a); s=np.array([-d[1],d[0]]); Ld=np.linalg.norm(b-a)
    for k in range(7): p=a+d*(k+.5)*Ld/7; o.append((plank([*(p-s*.42),.36],[*(p+s*.42),.36],Ld/7*.94,.045,[0,0,1],k+5,.004,.3,5),'wood',k+5))
    for k in (0,1):
        for sg in (-1,1): p=a+d*(.55+k*.52)+s*sg*.38; o.append((tube([[*p,-.45],[*p,.40+.14*k]],.05,9),'woodDark',k+sg+50))
    boards(o,'dock','wood',wet=lambda v:ss(.25,.05,v[:,2])*.7)
    # ---- land around the playable part
    def axis(a,b,lo,hi): 
        i=np.arange(a,b+1e-6,.62); s=[0]; h=.62
        while s[-1]<lo: s.append(s[-1]+h); h*=1.13
        t=[0]; h=.62
        while t[-1]<hi: t.append(t[-1]+h); h*=1.13
        return np.concatenate([a-np.array(s[:0:-1]),i,[b] if b-i[-1]>.05 else [],b+np.array(t[1:])])
    gx=axis(0,31,62,62); gy=axis(0,12.4,62,62); XX,YY=np.meshgrid(gx,gy); ZZ=L.outer(XX,YY); ins=(XX>.02)&(XX<30.98)&(YY>.02)&(YY<12.38);  id=np.arange(XX.size).reshape(XX.shape); q=np.stack([id[:-1,:-1],id[:-1,1:],id[1:,1:],id[1:,:-1]],-1).reshape(-1,4); q=q[(~ins).ravel()[q].all(1)]; v=np.stack([XX,YY,ZZ],-1).reshape(-1,3); f=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]); u=np.unique(f); mp=np.zeros(len(v),int); mp[u]=np.arange(len(u)); v=v[u]; f=mp[f]; n=gn(v[:,0],v[:,1]); g=np.clip(.62+.5*L.noise(v[:,0],v[:,1],.35,41),0,1)
    P.add('land','ground',v,f,n,np.concatenate([srgb(pal('soil')*(1-g[:,None])+pal('grassDark')*g[:,None]*1.05),np.full((len(v),1),.95)],1),np.stack([0*g,.55+.3*g,0*g,0*g],1),hemi(n),extra=dict(noShadow=1)); print('land',len(f))
    # a strip under the seam between the fine ground and the coarse country, so that no sky shows through
    sv=[];sf=[];o=0
    for ax_,fix,g_ in ((0,.0,gx),(0,12.4,gx),(1,.0,gy),(1,31.,gy)):
        lim=31. if ax_==0 else 12.4; t=np.arange(0,lim+.01,.1); q=(lambda a:(a,np.full(len(a),fix))) if ax_==0 else (lambda a:(np.full(len(a),fix),a)); c_=g_[(g_>=-1e-6)&(g_<=lim+1e-6)]; za=gz(*[np.clip(u,.001,lm) for u,lm in zip(q(t),(30.999,12.399))]); zb=np.interp(t,c_,L.outer(*q(c_))); hi=np.maximum(za,zb)+.004; lo=np.minimum(za,zb)-.5; X_,Y_=q(t); n_=len(t); sv.append(np.concatenate([np.stack([X_,Y_,hi],1),np.stack([X_,Y_,lo],1)])); i=np.arange(n_-1); a_=np.stack([i,i+1,i+n_],1); b_=np.stack([i+1,i+n_+1,i+n_],1); fc=np.concatenate([a_,b_]); sf+=[fc+o,fc[:,::-1]+o]; o+=2*n_
    sv=np.concatenate(sv); sf=np.concatenate(sf); n=np.tile([0,0,1.],(len(sv),1)); P.add('seam','ground',sv,sf,n,np.tile([*srgb(pal('grassDark')*1.05),.95],(len(sv),1)),np.tile([0,.55,0,0],(len(sv),1)),hemi(n),extra=dict(noShadow=1))
    # the ground itself, only to be baked: its light becomes a texture
    v=np.stack([L.X,L.Y,Zg],-1).reshape(-1,3); id=np.arange(v.shape[0]).reshape(L.NY,L.NX); q=np.stack([id[:-1,:-1],id[:-1,1:],id[1:,1:],id[1:,:-1]],-1).reshape(-1,4); f=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]); n=normals(M(v,f)); tc=np.where(Sg.ravel()[:,None]>.03,pal('sand'),pal('grassDark')*1.4); P.add('terrain','ground',v,f,n,np.concatenate([srgb(np.clip(tc,0,1)),np.full((len(v),1),.95)],1),np.zeros((len(v),4)),hemi(n),extra=dict(bakeOnly=1))
    # light on top of the wooden floors, for whoever stands there (the ground's own value is that of the dark space below)
    dk=[]
    for j in range(L.NY):
        for i in range(L.NX):
            x_,y_=i*L.CELL,j*L.CELL
            for x0,y0,x1,y1,z_ in ((19.28,5.36,22.30,6.84,1.99),(18.76,6.95,19.64,8.25,2.04),(23.2,4.0,24.3,5.0,.38)):
                if x0-.25<x_<x1+.25 and y0-.25<y_<y1+.25: dk.append((j*L.NX+i,x_,y_,z_)); break
    dk=np.array(dk); dk[:,0].astype('<u4').tofile(wd+'/geo/deckpts.cell'); np.stack([dk[:,1],dk[:,2],dk[:,3]+.55],1).astype('<f4').tofile(wd+'/geo/deckpts.pos'); np.tile(np.array([0,0,1],'<f4'),(len(dk),1)).tofile(wd+'/geo/deckpts.nrm')
    # ---- trees
    r=np.random.default_rng(31); T=[(-1.6,10.4,4.2,1.9),(1.0,11.6,4.6,2.0),(7.4,11.3,4.3,1.9),(10.4,11.9,4.8,2.1),(13.6,11.3,4.2,1.9),(15.6,12.2,4.8,2.1),(22.6,11.7,4.6,2.0),(25.2,11.3,4.3,1.9),(28.4,11.6,4.9,2.1),(31.8,9.4,4.5,2.0),(-2.4,3.0,4.4,2.0),(33.4,2.0,4.3,1.9),(3.6,-8.6,4.6,2.0),(12.4,-9.4,4.9,2.1),(21.6,-9.0,4.5,2.0),(30.2,-7.8,4.6,2.0),(-4.6,-4.0,4.5,2.0)]
    BL=[(12.35,8.55,2.5,1.25),(29.9,9.0,2.4,1.2),(1.2,1.6,2.5,1.25),(22.6,1.0,2.4,1.2)]  # small blossoming trees inside the valley
    tr=[];ps=[[],[]];qs=[[],[]];tn=[[],[]]; tk=[]
    for k,(x,y,h,Rr) in enumerate(T+BL):
        bl=k>=len(T); z=float(gz(x,y))-.08; m,p,d,e=PL.tree(r,(x,y,z),h,Rr,(r.normal()*.3,-.2),230 if not bl else 170); tr.append(m); z_=np.tile([0,0,1.],(len(d),1)); y_=np.cross(z_,d); y_/=np.linalg.norm(y_,axis=1,keepdims=True)+1e-9; j=int(bl); ps[j].append(np.concatenate([p,(r.uniform(.8,1.2,len(p))*(h/3.9 if not bl else .62))[:,None]],1)); qs[j].append(PL.quat(np.stack([d,y_,np.cross(d,y_)],2))); kk=np.clip(.42+.60*e,.42,1.05)*(1+r.normal(0,.07,len(p))); tn[j].append(np.stack([kk]*3,1)*(1+r.normal(0,.04,(len(p),3))))
        if bl: BLOCK.append((x,y,.30))
    P.extra['trees']=[[round(float(q),2) for q in (x,y,gz(x,y),h,Rr)] for x,y,h,Rr in T+BL]
    tm=merge(tr); n=normals(tm); P.add('trunks','bark',tm['v'],tm['f'],n,np.tile([*srgb(oklch(.38,.035,62)),.95],(len(n),1)),np.tile([0,.35,0,.4],(len(n),1)),hemi(n),extra=dict(sieve=1),more={'aTan':(np.tile(np.array([0,0,127,0],np.int8),(len(n),1)),4)})
    def inst(name,b,pos,q,tint,mat='leaf',**e): P.addInst(name,mat,b,pos,q,np.clip(tint,.2,1.7),e.pop('wind',1.),e.pop('shadow',True),e.pop('drop',None)); P.m[-1]['extra'].update(e); print(name,len(pos),'x',len(b['f']),'=',len(pos)*len(b['f']))
    cat=np.concatenate; pp,qq,tt=cat(ps[0]),cat(qs[0]),cat(tn[0]); w=r.integers(0,2,len(pp))
    for k in range(2): inst(f'leaves{k}',F.spray(k,17,.95,1.25,(0,8)[k]),pp[w==k],qq[w==k],tt[w==k],wind=.5,drop=.35,near=10,span=16,cell=4.,sieve=1)
    pp,qq,tt=cat(ps[1]),cat(qs[1]),cat(tn[1]); inst('bloom',F.bloomspray(5),pp,qq,tt*1.05,wind=.6,drop=.3,near=9,span=14,cell=4.,sieve=1)
    # bushes at the foot of the back wall and around the valley
    B=[(x,y) for x,y in ((5.9,9.75),(8.0,9.9),(9.6,10.0),(11.9,10.0),(14.8,9.9),(16.2,9.3),(21.6,10.0),(23.9,9.8),(26.6,9.9),(28.2,9.7),(30.4,8.0),(30.5,2.3),(28.3,.7),(23.8,-.8),(20.4,-1.0),(15.4,-.9),(12.4,-.7),(8.6,-1.0),(5.4,-.7),(2.4,-.8),(-.8,2.2),(.5,4.6),(30.6,10.9),(3.8,-2.2),(10.6,-2.6),(17.2,-2.4),(27.4,-2.0))]; pos=[];qs_=[];tn_=[]
    for x,y in B:
        s=r.uniform(.8,1.25); n_=22; a=r.uniform(0,6.283,n_); e=np.arccos(r.uniform(.05,1.,n_)); d=np.stack([np.sin(e)*np.cos(a),np.sin(e)*np.sin(a),np.cos(e)],1); p=np.array([x,y,float(gz(x,y))-.03])+d*r.uniform(0,.28,n_)[:,None]*s; z_=np.tile([0,0,1.],(n_,1)); y_=np.cross(z_,d); y_/=np.linalg.norm(y_,axis=1,keepdims=True)+1e-9; pos.append(np.concatenate([p,(r.uniform(.5,.85,n_)*s)[:,None]],1)); qs_.append(PL.quat(np.stack([d,y_,np.cross(d,y_)],2))); k=.85*(1+r.normal(0,.09,n_)); tn_.append(np.stack([k*.95,k,k*.9],1))
        if 0<x<31 and 0<y<12.4: BLOCK.append((x,y,.45*s))
    inst('bush',F.spray(8,26,.90,.58,-4),cat(pos),cat(qs_),cat(tn_),wind=.5,drop=.4,near=8,span=12,cell=4.,sieve=1)
    # far forest
    nn_=1050; a=r.uniform(0,6.283,nn_); d=np.where(r.random(nn_)<.45,r.uniform(12,26,nn_),r.uniform(26,60,nn_)); x=15.5+np.cos(a)*(d+15.5); y=6.2+np.sin(a)*(d+6.2); s=np.interp(d,[12,30,60],[1.7,2.5,3.4])*r.uniform(.75,1.3,nn_); gr=fbm(np.stack([x*.07,y*.07,0*x+2],-1),3,6)+r.normal(0,.05,nn_); w=np.where(gr>np.quantile(gr,.62),2,r.integers(0,2,nn_)); z=L.outer(x,y)+s*np.where(w==2,1.25,.75); s=np.where(w==2,s*1.4,s)
    for i in range(3): e=w==i; kk=int(e.sum()); inst(f'crown{i}',PL.conifer(3) if i==2 else PL.crown(i,2),np.stack([x,y,z,s],1)[e],PL.quat(PL.basis(np.tile([0,0,1.],(kk,1)),r.uniform(0,6.28,kk))),1+r.normal(0,.12,(kk,1))+r.normal(0,.05,(kk,3)),'far',shadow=False,wind=0.,cell=14.)
    # ---- grass and flowers. they read the soil: dry and short until water has been near
    chan=lambda x,y:np.minimum.reduce([L.seg(x,y,L.RIVER)[0]-.50,L.seg(x,y,L.RACE)[0]-.36,L.seg(x,y,L.TAIL)[0]-.55,L.seg(x,y,L.LEAK)[0]-.42,np.where(x>9.2,L.seg(x,y,L.BROOK)[0]-.42,9),np.where(x>28.6,L.seg(x,y,L.SPILL)[0]-.45,9)])
    def free(x,y):
        k=(gsoft(x,y)<.012)&(gn(x,y)[:,2]>.80)&(chan(x,y)>0); q=np.hypot((x-L.POOL[0])/L.POOL[2],(y-L.POOL[1])/L.POOL[3]); k&=q>1.10; q=np.hypot((x-lx)/la,(y-ly)/lb); k&=(q>.99)|(np.hypot(x-ix,y-iy)<ir*.62)
        for bx_,by_,br_ in L.BEDS: k&=np.hypot(x-bx_,y-by_)>br_*1.26
        for a_,b_,rr_ in BLOCK: k&=np.hypot(x-a_,y-b_)>rr_*.80
        for x0,y0,x1,y1 in BOX: k&=~((x>x0)&(x<x1)&(y>y0)&(y<y1))
        k&=~((x>19.3)&(x<22.5)&(y>5.3)&(y<8.4)); k&=~((x>18.5)&(x<19.8)&(y>6.9)&(y<8.4)); return k
    def scat(n,xr,yr,dm,dens=None):
        from scipy.spatial import cKDTree
        x=r.uniform(*xr,n);y=r.uniform(*yr,n); k=free(x,y)
        if dens is not None: k&=r.random(n)<dens(x,y)
        x,y=x[k],y[k]; t=cKDTree(np.stack([x,y],1)); rm=np.zeros(len(x),bool)
        for i,j in t.query_pairs(dm): 
            if not rm[i]: rm[j]=True
        return x[~rm],y[~rm]
    path=lambda x,y:np.minimum(L.seg(x,y,L.RAMP1)[0],L.seg(x,y,L.RAMP2)[0])
    def put(name,b,x,y,smin,smax,k=.3,tint=.1,**e): n_=len(x); nr=gn(x,y); s=r.uniform(smin,smax,n_); inst(name,b,np.stack([x,y,gz(x,y)-.006,s],1),PL.quat(PL.basis(nr,r.uniform(0,6.283,n_),k)),np.clip(1+r.normal(0,tint,(n_,1))+r.normal(0,tint*.35,(n_,3)),.6,1.5),**e)
    pat=lambda x,y,s,q:L.noise(x,y,s,q)+.5
    x,y=scat(60000,(-3.5,34.5),(-4.5,12.3),.088,lambda x,y:np.clip(.45+.9*pat(x,y,.9,51),0,1)*np.where((x<0)|(x>31)|(y<0),.45,1)*(.25+.75*ss(.35,.9,path(x,y)))); w=r.integers(0,3,len(x))
    for k in range(3): put(f'grass{k}',F.grass(k,(9,11,8)[k],(.17,.13,.24)[k],(.075,.085,.05)[k],(.017,.015,.016)[k]),x[w==k],y[w==k],.75,1.3,.35,.12,shadow=False,drop=.72,grow=1,tread=1,near=4.5,span=9,wind=1.2)
    for k in range(5):
        x,y=scat(5200,(-2,33),(-2.5,12.2),.24,lambda x,y:ss(.52,.80,pat(x,y,.8,61+k*3))*ss(.4,.9,path(x,y))); put(f'wild{k}',F.wild(k+3,k,(3,4,3,3,3)[k],(.19,.15,.21,.18,.20)[k]),x,y,.85,1.35,.25,.05,shadow=False,drop=.62,grow=2,tread=1,near=6,span=11)
    x,y=scat(9000,(5,30.5),(.5,10),.24,lambda x,y:ss(.62,.05,np.abs(chan(x,y)-.10)/.4)*.35+(np.abs(np.hypot((x-lx)/la,(y-ly)/lb)-1.10)<.05)*.75); put('reed',F.reed(2),x,y,.6,1.1,.15,.08,drop=.5,grow=1,near=7,span=10)
    x,y=scat(900,(0,31),(5.6,11),.55,lambda x,y:ss(8.6,9.8,y)*.8+.05); put('fern',PL.fern(1,7,.42,.3,.05),x,y,.7,1.4,.4,.1,drop=.6,near=6,span=10,simp=[.006,.16],shadow=False)
    # garden flowers on the three cushions
    kinds=[('tulipR','tulipP'),('daisyO','cosmos'),('daisyY','star')]
    for b,(bx_,by_,br_) in enumerate(L.BEDS):
        q=np.arange(34); a=q*2.39996; d=br_*.44*np.sqrt((q+.5)/34); x=bx_+np.cos(a)*d+r.normal(0,.015,34); y=by_+np.sin(a)*d+r.normal(0,.015,34)
        for j in range(2): e=(np.arange(34)//2%2)==j; put(f'bed{b}{j}',F.tall(10*b+j,kinds[b][j],(.40,.46,.44)[b]),x[e],y[e],.8,1.15,.15,.04,grow=3)
        x,y=(lambda a:(bx_+np.cos(a)*br_*1.34,by_+np.sin(a)*br_*1.34))(np.linspace(0,6.283,26,endpoint=False)+r.normal(0,.05,26)); k=(gz(x,y)>2.9)&(chan(x,y)>0); put(f'rim{b}',F.wild(20+b,(3,1,2)[b],4,.14),x[k],y[k],.9,1.3,.2,.05,grow=2,shadow=False)
    # island crown of flowers is left to the three lamp plants
    cx=np.arange(-20,51.1,.5); cy=np.arange(-20,33.1,.5); XX,YY=np.meshgrid(cx,cy); P.extra['cam']=dict(w=len(cx),h=len(cy),x=-20,y=-20,s=.5,data=np.round(L.outer(XX,YY).ravel(),2).tolist()); P.extra['block']=[[round(float(a),2) for a in q] for q in BLOCK]; P.extra['box']=[[round(float(a),2) for a in q] for q in BOX]; P.extra['amb']=dict(w=L.NX,h=L.NY)
    P.close()
