"""plants of the game: fewer, larger leaves and blossoms than in the method scene (they are seen from 4 to 10 metres and there are thousands)"""
import numpy as np
from geo import *; from plants import leaf,Plant,stem,C,tuft,quat,basis
def blossom(P,top,nn,k,s,w,c0,c1,cc,cu=.35,el=.32,rows=1,ns=3,cr=.22,prof=None,hang=0.):
    R=rot_to(nn,[.3,.2,.1])
    for r_ in range(rows):
        for q in range(k):
            m=leaf(s*(1-.25*r_),w,ns,.24,cu,prof or (lambda t:np.sin(np.pi*np.clip(t*.78+.12,0,1))**.62),(s*.10,0,s*.04+.10*s*r_),0,el+.55*r_); z=rotm([0,0,1],2*np.pi*(q+.5*r_)/k); m['v']=m['v']@z.T@R.T+top; m['n']=m['n']@z.T@R.T; P.add(m,np.asarray(c0)*(1-.08*(q%2)),c1,rough=.55)
    if cr>0: b=ico(0 if ns<3 else 1); P.add(M(b[0]*np.array([cr,cr,cr*.6])*s@R.T+top+R[:,2]*s*.10,b[1]),cc,cc,rough=.9)
def tall(seed,kind,h=.42):
    """one large garden flower"""
    r=np.random.default_rng(seed); P=Plant(); a=r.uniform(0,6.28); H=h*r.uniform(.85,1.1); top=np.array([np.cos(a)*.05,np.sin(a)*.05,H]); stem(P,(0,0,-.03),top,.0055,C(.50,.11,132),(np.cos(a)*-.02,np.sin(a)*-.02,0),5); nn=np.array([top[0]*2,top[1]*2-.30,1.])
    for i in range(4): P.add(leaf(h*r.uniform(.45,.70),h*.12,3,.35,r.uniform(.5,1.2),None,(0,0,0),a+i*1.57+r.normal()*.3,r.uniform(.8,1.25)),C(.42,.10,136),C(.60,.13,126),vein=.12,rough=.5)
    if kind=='tulipR': blossom(P,top,[0,0,1.],3,.105,.085,C(.55,.20,24),C(.66,.215,28),C(.5,.1,90),-.55,1.30,2,4,0)
    if kind=='tulipP': blossom(P,top,[0,0,1.],3,.105,.085,C(.72,.14,5),C(.86,.08,10),C(.5,.1,90),-.55,1.30,2,4,0)
    if kind=='daisyO': blossom(P,top,nn,13,.085,.030,C(.68,.19,45),C(.78,.165,62),C(.45,.09,50),.25,.25,2,3,.30)
    if kind=='daisyY': blossom(P,top,nn,12,.085,.033,C(.82,.17,85),C(.91,.16,100),C(.55,.12,60),.25,.25,2,3,.30)
    if kind=='cosmos': blossom(P,top,nn,8,.082,.050,C(.66,.17,345),C(.82,.10,350),C(.83,.16,92),.30,.22,1,3,.26)
    if kind=='star': blossom(P,top,nn,6,.090,.040,C(.55,.17,290),C(.72,.14,300),C(.88,.15,95),.45,.30,2,3,.18)
    if kind=='blue': blossom(P,top,nn,9,.075,.032,C(.55,.15,262),C(.70,.12,250),C(.92,.08,100),.25,.25,2,3,.25)
    return P.get()
def wild(seed,kind,n=3,h=.17):
    """a small clump of meadow flowers"""
    r=np.random.default_rng(seed); P=Plant()
    for i in range(4): P.add(leaf(h*r.uniform(.45,.8),h*.13,2,.3,.9,None,(0,0,0),r.uniform(0,6.28),r.uniform(.5,1.1)),C(.42,.10,132),C(.58,.13,124),rough=.55)
    for i in range(n):
        a=2.1*i+r.normal()*.4; H=h*r.uniform(.7,1.15); d=r.uniform(.02,.07); top=np.array([np.cos(a)*d,np.sin(a)*d,H]); stem(P,(0,0,-.01),top,.0024,C(.50,.10,128),n=3); nn=np.array([top[0]*4,top[1]*4-.4,1.])
        if kind==0: blossom(P,top,nn,8,.034,.015,C(.94,.02,100),C(.975,.010,100),C(.84,.165,90),.2,.25,1,2,.36)
        if kind==1: blossom(P,top,nn,5,.030,.026,C(.84,.17,92),C(.92,.16,102),C(.75,.16,80),-.3,.5,1,2,.22)
        if kind==2: blossom(P,top,nn,6,.034,.020,C(.60,.15,300),C(.78,.11,312),C(.88,.14,95),.2,.3,1,2,.24)
        if kind==3: blossom(P,top,nn,7,.034,.018,C(.70,.15,8),C(.85,.09,12),C(.90,.12,95),.2,.3,1,2,.28)
        if kind==4: blossom(P,top,nn,6,.030,.018,C(.58,.14,258),C(.74,.11,245),C(.95,.05,100),.2,.3,1,2,.26)
    return P.get()
def grass(seed,nb,h,sp,w):
    r=np.random.default_rng(seed); P=Plant()
    for i in range(nb):
        L=h*r.uniform(.6,1.25); a=r.uniform(0,6.28); d=sp*np.sqrt(r.random()); hue=r.normal()*6; k=r.uniform(.86,1.12); P.add(leaf(L,w*r.uniform(.8,1.3),2,.5,r.uniform(.4,1.4),lambda t:np.array([.85,1.,.0]) if len(t)==3 else t,(d*np.cos(a),d*np.sin(a),-.012),a+r.normal()*.7,r.uniform(1.05,1.5)),C(.38*k,.09,132+hue),C(.70*k,.135,118+hue),rough=.45)
    return P.get()
def reed(seed,nb=9,h=.55):
    r=np.random.default_rng(seed); P=Plant()
    for i in range(nb): a=r.uniform(0,6.28); P.add(leaf(h*r.uniform(.6,1.1),.020,3,.35,r.uniform(.15,.9),lambda t:(1-t**4)*(.7+.3*np.sin(np.pi*t)),(np.cos(a)*.03,np.sin(a)*.03,-.04),a,r.uniform(1.25,1.52)),C(.40,.085,140),C(.63,.12,124),rough=.42)
    return P.get()
def lamp(seed):
    """akari-gusa: a lantern plant; the lanterns (mask z=1) light up when it has been watered"""
    r=np.random.default_rng(seed); P=Plant(); marks=[]
    for i in range(7): P.add(leaf(r.uniform(.20,.30),.060,4,.3,1.3,None,(0,0,.0),i*.9+r.normal()*.2,r.uniform(.7,1.2)),C(.38,.08,150),C(.55,.11,140),vein=.2,rough=.45)
    for i in range(5):
        a=i*1.256+.3; H=r.uniform(.42,.62)*(1.15 if i==0 else 1); q=np.linspace(0,1,8)[:,None]; tip=np.array([np.cos(a)*.17,np.sin(a)*.17,H-.05])*(1 if i else np.array([.2,.2,1.])); c=(1-q)**2*np.zeros(3)+2*q*(1-q)*np.array([np.cos(a)*.04,np.sin(a)*.04,H*1.25])+q*q*tip; P.add(tube(c,np.linspace(.008,.004,8),5),C(.42,.09,140),C(.5,.1,130)); n0=sum(len(x[0]) for x in P.p)
        for k in range(6):
            m=leaf(.115,.068,4,.35,-1.25,lambda t:np.sin(np.pi*np.clip(t*.80+.14,0,1))**.7,(.004,0,0),0,.42); z=rotm([0,0,1],k*np.pi/3); f=np.diag([1,1,-1.]); m['v']=m['v']@z.T@f+tip; m['n']=m['n']@z.T@f; P.add(m,C(.62,.13,272),C(.82,.10,262),rough=.5)
        b=ico(2); P.add(M(b[0]*np.array([.020,.020,.034])+tip+[0,0,-.050],b[1]),C(.90,.09,95),C(.90,.09,95),rough=.5); marks.append((n0,sum(len(x[0]) for x in P.p)))
    g=P.get(); g['m'][:,2]=0; 
    for a,b in marks: g['m'][a:b,2]=1.
    return g
def spray(seed,n=16,L=.95,ls=1.,hue=0.,bloom=None):
    """leafy twig, axis +x"""
    r=np.random.default_rng(seed); P=Plant(); tw=[]
    for i in range(6): k=r.uniform(.1,1); a=r.uniform(0,6.28); b=np.array([k*L*.75,0,0]); d=np.array([.75,np.cos(a)*.7,np.sin(a)*.55]); d/=np.linalg.norm(d); tw.append((b,b+d*L*.40*(1.2-k*.6)))
    P.add(tube(np.array([[0,0,0],[L*.85,0,0]]),np.array([.009,.003]),3,False),C(.33,.035,55),C(.35,.04,60))
    for i in range(n):
        b,e=tw[r.integers(6)]; k=r.uniform(.1,1.1); p=b+(e-b)*k; s=r.uniform(.15,.22)*ls; m=leaf(s,s*.62,2,.28,.5,lambda t:np.array([.3,1.,0.]) if len(t)==3 else t,(0,0,0),r.uniform(0,6.28),r.uniform(-.7,.5)); m['v']+=p; h=r.normal()*6+hue; k2=r.uniform(.86,1.14); fl=bloom is not None and r.random()<bloom[0]; c0,c1=(C(*bloom[1]),C(*bloom[2])) if fl else (C(.42*k2,.105,130+h),C(.62*k2,.14,120+h)); P.add(m,c0,c1,vein=.12,rough=.45)
    g=P.get(); g['m'][:,0]=np.clip(g['v'][:,0]/L,0,1)*.6; g['m'][:,1]=1; return g

def bloomspray(seed,nf=9,L=.85):
    """twig of a blossoming tree, axis +x: small five-petalled flowers with a deeper centre, a few buds and young leaves"""
    r=np.random.default_rng(seed); P=Plant(); tw=[]
    for i in range(5): k=r.uniform(.15,1); a=r.uniform(0,6.28); b=np.array([k*L*.75,0,0]); d=np.array([.6,np.cos(a)*.8,np.sin(a)*.65]); d/=np.linalg.norm(d); tw.append((b,b+d*L*.42*(1.2-k*.6)))
    P.add(tube(np.array([[0,0,0],[L*.85,0,0]]),np.array([.009,.003]),3,False),C(.33,.035,20),C(.35,.04,30))
    for i in range(nf):
        b,e=tw[i%5]; k=r.uniform(.25,1.1); p=b+(e-b)*k+r.normal(size=3)*.045; nn=(p-np.array([L*.5,0,0]))*np.array([.6,1,1])+r.normal(size=3)*.12+np.array([0,0,.10]); nn/=np.linalg.norm(nn); R=rot_to(nn,[.3,.2,.1]); s=r.uniform(.070,.098); q0=r.uniform(0,1.2); lt=r.uniform(.96,1.05); c0,c1=C(.70*lt,.155,356),C(.90*lt,.062,2+r.normal()*5)
        for q in range(5): m=leaf(s,s*.92,2,.25,.35,lambda t:np.array([.25,1.,.45]) if len(t)==3 else t,(s*.08,0,0),0,r.uniform(.30,.55)); z=rotm([0,0,1],q0+2*np.pi*q/5); m['v']=m['v']@z.T@R.T+p; m['n']=m['n']@z.T@R.T; P.add(m,c0,c1,rough=.6)
    for i in range(5): b,e=tw[r.integers(5)]; s=r.uniform(.10,.15); m=leaf(s,s*.5,2,.28,.5,lambda t:np.array([.3,1.,0.]) if len(t)==3 else t,(0,0,0),r.uniform(0,6.28),r.uniform(-.4,.6)); m['v']+=b+(e-b)*r.uniform(.3,1.); P.add(m,C(.46,.10,118),C(.64,.13,112),rough=.5)
    g=P.get(); g['m'][:,0]=np.clip(g['v'][:,0]/L,0,1)*.6; g['m'][:,1]=1; return g
