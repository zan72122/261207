"""Builds the harbour town: geometry, light list, light-map patches, walk grid, anchors.
Run: gen_world.py <workdir>  -> <workdir>/bake_in.bin + world.npz ; then bake (C++) ; then pack_world.py"""
import numpy as np, math, sys, json, pickle, struct
from geo import *
WD=sys.argv[1]
ST=Mesh()      # vertex-lit static
LM=[]          # light-mapped patches
LF=Mesh()      # leaves
GL=[]          # window panes
BU=Mesh()      # lamp glass (emissive, group+order)
LAMPS=[]       # pos, power, group, radius, dir(or 0)
ANCH={}        # gameplay anchors
WALK=[]; BLOCK=[]
G=dict(bg=0,fisher=1,granny=2,bridge=3,baker=4,child=5,clock=6,flower=7,ferry=8,light=9,westq=10,westp=11,plaza=12,upper=13,eastq=14,island=15,town1=16,town2=17,eastp=18)
Q=1.2; UP=4.4; PIER=1.02
def T(p): R,t=ST.M[-1]; return np.asarray(p,float)@R.T+t
def D(v): R,t=ST.M[-1]; return np.asarray(v,float)@R.T
def push(R=np.eye(3),t=(0,0,0)): ST.push(R,t); LF.push(R,t); BU.push(R,t)
def pop(): ST.pop(); LF.pop(); BU.pop()
def patch(o,du,dv,lay,tint=(1,1,1),dens=10,holes=(),tri=None,uvo=None,seg=None,world_uv=False):
    """planar light-mapped rect o + a*du + b*dv, holes in metres (u0,v0,u1,v1); tri = polygon in metres"""
    o,du,dv=T(o),D(du),D(dv); w,h=np.linalg.norm(du),np.linalg.norm(dv); n=norm(np.cross(du,dv)); eu,ev=du/w,dv/h
    lay=LAY[lay]; ts=TS[lay]
    if world_uv: uvo=((o@eu)/ts,(o@ev)/ts)
    elif uvo is None: uvo=rng.random(2)
    if tri is None:
        xs=sorted({0,w,*[q for a in holes for q in(a[0],a[2])]}); ys=sorted({0,h,*[q for a in holes for q in(a[1],a[3])]}); q=[];f=[]
        ix={}
        def vi(i,j):
            if (i,j) not in ix: ix[(i,j)]=len(q); q.append((xs[i],ys[j]))
            return ix[(i,j)]
        for i in range(len(xs)-1):
            for j in range(len(ys)-1):
                cx,cy=(xs[i]+xs[i+1])/2,(ys[j]+ys[j+1])/2
                if any(a[0]<cx<a[2] and a[1]<cy<a[3] for a in holes): continue
                a,b,c,d=vi(i,j),vi(i+1,j),vi(i+1,j+1),vi(i,j+1); f+=[(a,b,c),(a,c,d)]
        q=np.array(q);f=np.array(f)
    else: q=np.array(tri,float); f=np.array(earclip(q if area(q)>0 else q))
    LM.append(dict(o=o,eu=eu,ev=ev,w=w,h=h,n=n,lay=lay,tint=np.asarray(tint,float),dens=dens,q=q,f=f,uv=q/ts+np.asarray(uvo)%1))
def floor(x0,z0,x1,z1,y,lay,dens=22,tint=(1,1,1),step=6.):
    nx=max(1,math.ceil((x1-x0)/step-.01)); nz=max(1,math.ceil((z1-z0)/step-.01))
    for i in range(nx):
        for j in range(nz):
            a=x0+(x1-x0)*i/nx;b=x0+(x1-x0)*(i+1)/nx;c=z0+(z1-z0)*j/nz;d=z0+(z1-z0)*(j+1)/nz
            patch((a,y,d),(b-a,0,0),(0,0,c-d),lay,tint,dens,world_uv=True)
def lamp(p,power,g,r=9,d=None): LAMPS.append((T(p),power,g,r,D(d) if d is not None else np.zeros(3)))
def bulb(p,r,g,order,kind=0,h=None):
    """glass globe or lantern glass"""
    h=h or r*2.3; prof=[(1e-3,-h*.5),(r*.62,-h*.46),(r*.95,-h*.22),(r,0),(r*.82,h*.28),(r*.45,h*.48),(1e-3,h*.5)]
    BU.lathe(prof,p,12,'paint',(1,1,1),x=(g,order,kind,0))
def pbox(c,s,lay,tint,**k): return ST.box(c,s,lay,tint,ch=0.004,seg=1,**k)
WOODD=hexc('#5a4535')*1.1; WOODL=np.array([1.05,1,.95]); IRON=np.array([1,1,1.]); STONE=np.array([1,1,1.])
# ------------------------------------------------------------------ small parts
def lantern(p,s=1.,g=0,order=0,power=1.6,r=9,hang=False):
    """iron and blown glass lantern, centre at p"""
    x,y,z=p; o=ST.newobj()
    ST.lathe([(.001,.17*s),(.03*s,.165*s),(.10*s,.10*s),(.135*s,.085*s),(.135*s,.07*s),(.02,.068*s)][::-1],p,6,'iron',IRON,obj=o)
    ST.lathe([(.001,-.17*s),(.075*s,-.165*s),(.09*s,-.14*s),(.09*s,-.125*s),(.01,-.12*s)],p,6,'iron',IRON,obj=o)
    for k in range(6):
        a=k*math.pi/3; c,s_=math.sin(a),math.cos(a); ST.cyl((x+.082*s*c,y-.13*s,z+.082*s*s_),(x+.115*s*c,y+.08*s,z+.115*s*s_),.007*s,seg=4,lay='iron',caps=False,obj=o)
    ST.lathe([(.001,0),(.012*s,.012*s),(.001,.03*s)],(x,y+.165*s,z),5,'iron',obj=o)
    BU.lathe([(1e-3,-.125*s),(.066*s,-.12*s),(.088*s,.0),(.10*s,.075*s),(1e-3,.08*s)],p,6,'paint',(1,1,1),x=(g,order,1,0))
    if power: lamp((x,y-.02,z),power,g,r)
def post(x,z,y,g,order,h=3.1,arm=0,power=2.0):
    push(t=(x,y,z)); o=ST.newobj()
    ST.lathe([(.17,0),(.17,.10),(.13,.13),(.12,.34),(.085,.40),(.075,.5),(.05,.62),(.043,h*.6),(.06,h*.6+.03),(.06,h*.6+.07),(.04,h*.6+.1),(.034,h-.2),(.055,h-.16),(.02,h-.1)],(0,0,0),10,'iron',IRON,obj=o)
    ST.beam((-.32,h-.32,0),(.32,h-.32,0),.026,.026,'iron',IRON); 
    for s in(-1,1): ST.tube([(s*.03,h-.62,0),(s*.16,h-.55,0),(s*.24,h-.42,0),(s*.25,h-.33,0)],.011,5,'iron',IRON)
    lantern((0,h+.10,0),1.45,g,order,power,10); pop(); BLOCK.append(('c',x,z,.32)); return (x,y+h-.32,z)
def garland(a,b,g,o0,n,sag=.5,power=.62):
    """rope with small glass lanterns; returns next order index"""
    a=np.array(a,float);b=np.array(b,float); P=caten(a,b,sag,14); ST.tube(P,.012,4,'rope',(.7,.65,.6))
    L=caten(a,b,sag,n+2)[1:-1]; nl=max(3,round(n/3))
    for i,p in enumerate(L):
        q=p-[0,.11,0]; ST.cyl(p,q+[0,.045,0],.022,.030,5,'iron',IRON); bulb(q-[0,.02,0],.055,g,o0+i,h=.13)
    for i in range(nl): p=caten(a,b,sag,2*nl+1)[2*i+1]; lamp(p-[0,.15,0],power*n/nl/2.6,g,8)
    return o0+n
def barrel(x,z,y,s=1.,lid=True,tint=WOODL):
    push(rotY(rng.random()*6),(x,y,z)); h=.82*s; r=.30*s; o=ST.newobj(); pr=[(r*(.80+.20*math.sin(math.pi*t)),h*t) for t in np.linspace(0,1,7)]
    ST.lathe(pr+[(r*.74,h),(r*.72,h-.04)],(0,0,0),14,'wood',tint*.8,obj=o,uvs=1.2)
    if lid: ST.lathe([(r*.74,h-.035),(1e-3,h-.035)],(0,0,0),14,'wood',tint*.85,obj=o)
    for t in(.10,.30,.72,.90): rr=r*(.80+.20*math.sin(math.pi*t))+.006; ST.lathe([(rr,h*t-.02),(rr+.004,h*t),(rr,h*t+.02)],(0,0,0),14,'iron',IRON,obj=o)
    pop()
def crate(x,z,y,w=.6,h=.42,d=.42,r=0.,fill=None,tint=WOODL):
    push(rotY(r),(x,y,z)); t=.022; o=ST.newobj()
    for sx in(-1,1):
        for sz in(-1,1): ST.box((sx*(w/2-.03),h/2,sz*(d/2-.03)),(.045,h,.045),'wood',tint*.8,obj=o,ch=.006,seg=1)
    n=3
    for i in range(n):
        yy=h*(i+.5)/n; hh=h/n-.03
        for sz in(-1,1): ST.box((0,yy,sz*d/2),(w,hh,t),'wood',tint*(.85+.25*rng.random()),obj=o,ch=.005,seg=1)
        for sx in(-1,1): ST.box((sx*w/2,yy,0),(t,hh,d),'wood',tint*(.85+.25*rng.random()),obj=o,ch=.005,seg=1)
    if fill is None: 
        for i in range(4): ST.box((0,h+.006,(i-1.5)*d/4),(w+.02,t,d/4-.012),'wood',tint*(.85+.25*rng.random()),obj=o,ch=.005,seg=1)
    else:
        ST.box((0,h*.35,0),(w-.05,h*.5,d-.05),'wood',tint*.4,obj=o)
        fill(w,h,d)
    pop()
def coil(x,z,y,r=.26,n=4,tint=(1,1,1)):
    a=np.linspace(0,2*np.pi*n,n*18); rr=r-.0*a; yy=y+.03+a/(2*np.pi)*.045
    ST.tube(np.stack([x+(rr+.02*np.sin(a*1.7))*np.cos(a),yy,z+(rr+.02*np.sin(a*1.7))*np.sin(a)],1),.028,6,'rope',tint)
def basket(x,z,y,r=.24,h=.26,fish=0):
    ST.lathe([(1e-3,.01),(r*.72,.01),(r*.86,h*.5),(r,h),(r*1.05,h+.02),(r*.95,h+.03),(r*.8,h*.55),(1e-3,h*.5)],(x,y,z),14,'wicker',(1,1,1))
    for i in range(fish): a=i*2.3; fishm(ST,(x+r*.35*math.cos(a),y+h*.72+.03*(i%3),z+r*.35*math.sin(a)),a,.26)
def fishm(M,p,a,L=.28,tint=(.62,.74,.86),R=None):
    pr=[(.001,0),(.028,.03),(.050,.10),(.052,.16),(.034,.23),(.014,.265)]; pr=[(r*L/.28,y*L/.28) for r,y in pr]
    B=rotY(a)@rotX(math.pi/2)@np.diag([.55,1,1.]); o=M.lathe(pr,p,8,'paint',tint,R=B)
    e=np.asarray(p,float)+rotY(a)@np.array([0,0,L*.95]); d=rotY(a)
    M.add([e,e+d@np.array([0,.045,.07])*L/.28,e+d@np.array([0,0,.045])*L/.28,e+d@np.array([0,-.045,.07])*L/.28],np.tile(d@np.array([1,0,0]),(4,1)),np.zeros((4,2)),[(0,1,2),(0,2,3),(0,2,1),(0,3,2)],'paint',np.array(tint)*.8,obj=o)
def bollard(x,z,y): 
    ST.lathe([(.20,0),(.20,.05),(.13,.08),(.115,.30),(.19,.38),(.20,.44),(.14,.50),(1e-3,.52)],(x,y,z),12,'iron',IRON*.9); BLOCK.append(('c',x,z,.25))
def anchor(x,z,y,a=0):
    push(rotY(a)@rotX(-1.25),(x,y+.12,z)); o=ST.newobj(); ST.cyl((0,0,0),(0,1.25,0),.045,.038,8,'iron',obj=o)
    ST.tube([(-.42,.32,0),(-.36,.12,0),(-.2,0,0),(0,-.05,0),(.2,0,0),(.36,.12,0),(.42,.32,0)],.045,7,'iron',obj=o)
    for s in(-1,1): ST.prism([(s*.42,.44),(s*.50,.22),(s*.32,.24)],.05,'iron',obj=o)
    ST.beam((0,1.05,-.4),(0,1.05,.4),.05,.05,'wood',WOODD); t=np.linspace(0,2*np.pi,15)[:-1]; ST.tube(np.stack([.09*np.cos(t),1.34+.09*np.sin(t),0*t],1),.018,5,'iron',closed=True); pop()
def bench(x,z,y,a):
    push(rotY(a),(x,y,z))
    for i in range(3): ST.box((0,.44,-.13+.13*i),(1.5,.04,.115),'wood',WOODL*(.8+.2*rng.random()))
    for i in range(2): ST.box((0,.66+.14*i,-.24-.03*i),(1.5,.11,.03),'wood',WOODL*(.8+.2*rng.random()))
    for s in(-1,1): ST.tube([(s*.6,0,.16),(s*.6,.42,.17),(s*.6,.42,-.18),(s*.6,.88,-.30)],.022,6,'iron'); ST.tube([(s*.6,0,-.22),(s*.6,.42,-.18)],.022,6,'iron')
    pop(); BLOCK.append(('r',x,z,1.6,.7,a))
def pot(x,z,y,s=1.,kind=0):
    ST.lathe([(.001,0),(.13*s,0),(.19*s,.26*s),(.215*s,.27*s),(.215*s,.31*s),(.18*s,.31*s),(.16*s,.26*s),(.001,.26*s)],(x,y,z),12,'paint',hexc('#a8593c')*(.8+.4*rng.random())); bush((x,y+.28*s,z),.27*s,60 if kind==0 else 46,flower=kind)
FLC=[hexc(c) for c in('#e8a0b8','#f4d9e2','#c98adf','#f2c46a','#e9705f')]
def leafq(p,n,up,s,tint,sway,bend=.25):
    n=norm(n);u=norm(np.cross(up,n)+1e-6);v=np.cross(n,u); P=[p-u*s*.0,p+u*s*.32+v*s*.45+n*s*bend*.2,p+v*s-n*s*bend,p-u*s*.32+v*s*.45+n*s*bend*.2]
    LF.add(P,np.tile(n,(4,1)),[(.5,0),(1,.5),(.5,1),(0,.5)],[(0,1,2),(0,2,3)],'grass',tint,x=(sway,0,0,0),obj=LF._cur)
def bush(c,r,n,flower=0,sq=.8,tint=(.62,.95,.55),sway=.4,ls=1.):
    LF._cur=LF.newobj(); c=np.asarray(c,float)
    for i in range(n):
        d=norm(rng.standard_normal(3)*[1,1,1]+[0,.35,0]); p=c+d*r*(.45+.55*rng.random())*[1,sq,1]
        leafq(p,norm(d+rng.standard_normal(3)*.45),norm(rng.standard_normal(3)+[0,.8,0]),r*ls*(.34+.2*rng.random()),np.array(tint)*(.6+.6*rng.random()),sway)
    if flower:
        LF._cur=LF.newobj(); col=FLC[(flower-1)%5]
        for i in range(n//4):
            d=norm(rng.standard_normal(3)+[0,.7,0]); p=c+d*r*1.02*[1,sq,1]; u=norm(np.cross(d,(.3,1,.2))); v=np.cross(d,u); s=.035+.02*rng.random()
            for k in range(5): a=k*2*math.pi/5; w=u*math.cos(a)+v*math.sin(a); leafq(p,norm(d+w*.25),w,s*1.5,col*(.9+.25*rng.random()),sway,.1)
def tree(x,z,y,h=4.2,r=1.6,seed=0,tint=(.55,.80,.50),lean=.0,n=1750):
    q=np.random.default_rng(seed); o=ST.newobj(); base=np.array([x,y,z]); top=base+[lean*h,h*.62,.1]
    pts=[base+(top-base)*t+[math.sin(t*5+seed)*.09,0,math.cos(t*4)*.07] for t in np.linspace(0,1,7)]; ST.tube(pts,.17,9,'wood',WOODD*1.1,obj=o,rf=lambda t:1.35-1.0*t**.7+.5*max(0,.12-t)*6)
    cl=[]
    for k in range(6):
        a=k*1.05+seed; e=pts[-1]+[math.cos(a)*r*.72,h*.12+.24*h*q.random(),math.sin(a)*r*.72]; s=pts[4+k%3]; m=(s+e)/2+[0,.12,0]; ST.tube([s,m,e],.055,6,'wood',WOODD*1.1,obj=o,rf=lambda t:1-.7*t); cl.append(e)
    cl.append(pts[-1]+[0,h*.32,0])
    for e in cl: bush(e,r*.62,n//7,0,.72,tint,1.,.50)
    BLOCK.append(('c',x,z,.35))
# ------------------------------------------------------------------ crest shapes (house marks), 1 unit tall
def crest(M,kind,s=1.,d=.05,col=None):
    t=np.linspace(0,2*np.pi,25)[:-1]; go=hexc('#e0b45a')
    def P(pts,c=go,z=0,dd=d,b=.008): M.push(t=(0,0,z)); M.prism(np.array(pts)*s,dd,'paint',c,bev=min(b,dd*.3)); M.pop()
    if kind=='fish':
        b=[(-.44+.0,0)]+[(x,.24*math.sin(math.pi*((x+.44)/.74))**.75) for x in np.linspace(-.36,.22,10)]+[(.46,.25),(.38,0),(.46,-.25)]+[(x,-.24*math.sin(math.pi*((x+.44)/.74))**.75) for x in np.linspace(.22,-.36,10)]
        P(b[::-1],hexc('#8fc3d8')); P([(-.26+.03*math.cos(a),.05+.03*math.sin(a)) for a in t[::2]],hexc('#1b2740'),d*.55,d*.3,.002)
        for x in(-.08,.06): M.push(t=(0,0,d*.5)); M.tube([(x*s,.13*s,0),((x+.05)*s,0,0),(x*s,-.13*s,0)],.014*s,5,'paint',hexc('#dff1f5')); M.pop()
    if kind=='yarn':
        M.lathe([(1e-3,-.38*s)]+[(.38*s*math.sin(a),-.38*s*math.cos(a)) for a in np.linspace(.2,np.pi-.2,9)]+[(1e-3,.38*s)],(0,0,0),18,'rope',hexc('#d8627a')*1.25,R=np.diag([1,1,.45]))
        for k in range(6):
            a=np.linspace(-1.25,1.25,12); q=np.stack([np.sin(a)*.39,(-.25+.1*k)*np.cos(a)*1.0,np.cos(a)*.185*(1-abs(-.25+.1*k)*.5)+.0],1); M.tube(q@rotZ(.6).T*s,.021*s,5,'rope',hexc('#f0a0b0')*1.2)
        for sg in(-1,1): M.beam((sg*.42*s,.5*s,-.06*s),(-sg*.30*s,-.42*s,.0),.035*s,.035*s,'wood',(1.2,1,.8)); M.lathe([(1e-3,-.05*s),(.05*s,0),(1e-3,.05*s)],(sg*.42*s,.5*s,-.06*s),8,'paint',go)
    if kind=='bridge':
        a=np.linspace(0,np.pi,13); P([(-.5,-.30),(-.32,-.30)]+[(-.27*math.cos(q),-.30+.27*math.sin(q)) for q in a]+[(.32,-.30),(.5,-.30),(.5,.06),(.2,.17),(-.2,.17),(-.5,.06)],hexc('#b9b3a6'))
        for x in(-.38,-.13,.13,.38): P([(x-.03,.05),(x+.03,.05),(x+.03,.34),(x-.03,.34)],hexc('#8a5b3a'))
        P([(-.5,.27),(.5,.27),(.5,.33),(-.5,.33)],hexc('#8a5b3a'),.01)
    if kind=='bread':
        a=np.linspace(0,1,46); q=np.stack([.42*np.sin(2*np.pi*a+.0)*(1-.12*np.cos(4*np.pi*a)),.30*np.cos(2*np.pi*a*1.0)+.02,0*a],1)
        q=[]
        for u in np.linspace(0,1,48):
            w=2*np.pi*(u*1.5+.25-.75+.5); r=.40
            q.append((.42*math.sin(2*math.pi*u*1.5-1.5*math.pi*1.0),-.05-.34*math.cos(2*math.pi*u*1.0)*(1 if True else 0)+(.12 if .3<u<.7 else .0),.05*math.sin(2*math.pi*u*3)))
        # pretzel: two loops and a crossed middle
        c=[(-.10,-.33),(-.22,-.12),(.05,.02),(.30,.16),(.40,.05),(.38,.28),(.20,.36),(0,.12)]
        L_=[(.0,.30),(-.18,.36),(-.38,.26),(-.42,.02),(-.30,-.20),(-.04,-.16),(.10,.02),(.20,.20)]
        path=[(.18,-.34,.05),(.05,-.12,.05),(-.12,.05,.03),(-.27,.13,0),(-.41,.03,0),(-.40,-.18,0),(-.25,-.34,0),(0,-.39,0),(.25,-.34,0),(.40,-.18,0),(.41,.03,0),(.27,.13,0),(.12,.05,-.03),(-.05,-.12,.05),(-.18,-.34,.05)]
        pp=smooth(np.array(path),64); pp[:,1]=-pp[:,1]-.08; M.tube(pp*s,.068*s,9,'paint',hexc('#c9803a'),rf=lambda u:.75+.45*math.sin(math.pi*u))
        for u in(6,12,24,32,40,52,58): M.lathe([(1e-3,-.012*s),(.012*s,0),(1e-3,.012*s)],pp[u]*s+[0,0,.066*s],5,'paint',(1.1,1.1,1.05))
    if kind=='boat':
        P([(-.48,.0),(-.28,-.28),(.28,-.28),(.48,.0),(.16,-.06),(0,.02),(-.16,-.06)],hexc('#f3efe6')); P([(-.17,-.05),(0,.42),(0,.02)],hexc('#cfd9ea')); P([(.17,-.05),(0,.02),(0,.42)],hexc('#f3efe6'))
        P([(-.28,-.29),(.28,-.29),(.33,-.22),(-.33,-.22)],hexc('#d85c52'),.012)
    if kind=='clock':
        P([(.42*math.cos(a),.42*math.sin(a)) for a in t],go); P([(.35*math.cos(a),.35*math.sin(a)) for a in t],hexc('#f6f0de'),d*.4,d*.5,.004)
        for k in range(12): a=k*math.pi/6; r=.29; w=.022 if k%3 else .036; P([(r*math.cos(a)+w*math.cos(b),r*math.sin(a)+w*math.sin(b)) for b in t[::3]],hexc('#2a3358'),d*.75,d*.3,.002)
        P([(-.02,-.03),(.02,-.03),(.012,.25),(-.012,.25)],hexc('#2a3358'),d*.85,d*.3,.002); P([(-.02,-.02),(0,-.03),(.18,.10),(.165,.13)],hexc('#2a3358'),d*.95,d*.3,.002)
    if kind=='flower':
        for k in range(6): a=k*math.pi/3; P([(.24*math.cos(a)+.165*math.cos(b),.24*math.sin(a)+.165*math.sin(b)) for b in t[::2]],hexc('#ee9db8'),0 if k%2 else d*.25)
        M.lathe([(.14*s,0),(.13*s,.04*s),(.07*s,.075*s),(1e-3,.085*s)],(0,0,d*.4),14,'paint',hexc('#f3c44e'),R=rotX(math.pi/2))
    if kind=='oar':
        for sg in(-1,1):
            M.push(rotZ(sg*.62),(0,0,sg*.028)); M.cyl((0,-.45*s,0),(0,.48*s,0),.026*s,seg=8,lay='wood',tint=(1.25,1,.8)); M.prism(np.array([(-.03,-.20),(-.085,-.30),(-.085,-.52),(.085,-.52),(.085,-.30),(.03,-.20)])*s,.03,'paint',hexc('#5fa9c4'),bev=.006); M.pop()
    if kind=='light':
        P([(-.17,-.45),(.17,-.45),(.10,.16),(-.10,.16)],hexc('#f1ece0')); P([(-.15,-.28),(.15,-.28),(.13,-.12),(-.13,-.12)],hexc('#d6574c'),.012); P([(-.115,.0),(.115,.0),(.105,.10),(-.105,.10)],hexc('#d6574c'),.012)
        P([(-.14,.16),(.14,.16),(.14,.21),(-.14,.21)],hexc('#2a3358')); P([(-.09,.21),(.09,.21),(.09,.34),(-.09,.34)],hexc('#ffd77a')); P([(-.13,.34),(.13,.34),(0,.48)],hexc('#d6574c'))
        for sg in(-1,1): P([(sg*.13,.27),(sg*.46,.40),(sg*.46,.18)][::sg],hexc('#ffe7a8'),-.005,d*.5)
def smooth(p,n):
    from scipy.interpolate import CubicSpline
    d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]); return CubicSpline(d,p)(np.linspace(0,d[-1],n))
CRESTS=dict(fisher='fish',granny='yarn',bridge='bridge',baker='bread',child='boat',clock='clock',flower='flower',ferry='oar',light='light')
# ------------------------------------------------------------------ house
def window(w,h,g,lit_power,shutter=None,box=0,frame=(.95,.94,.90),order=0,detail=1,arch=False):
    """opening centred at the local origin on the wall plane, +z = outside"""
    d=.17
    for o,du,dv in(((-w/2,-h/2,0),(0,0,-d),(0,h,0)),((w/2,-h/2,-d),(0,0,d),(0,h,0)),((-w/2,h/2,0),(0,0,-d),(w,0,0)),((-w/2,-h/2,-d),(0,0,d),(w,0,0))): ST.quad(o,du,dv,'plaster',(.8,.78,.74))
    c=T((0,0,-d+.02)); GL.append(dict(c=c,u=D((w/2,0,0)),v=D((0,h/2,0)),g=g,seed=rng.random(),w=w,h=h,order=order))
    f=.055; o=ST.newobj(); fr=np.array(frame)
    for s in(-1,1): ST.box((s*(w/2-f/2),0,-d+.045),(f,h,.06),'paint',fr,obj=o,ch=.008,seg=1); ST.box((0,s*(h/2-f/2),-d+.045),(w-2*f,f,.06),'paint',fr,obj=o,ch=.008,seg=1)
    if detail:
        pbox((0,0,-d+.04),(.032,h-2*f,.035),'paint',fr,obj=o)
        for k in range(1,max(2,round(h/.42))): pbox((0,-h/2+h*k/max(2,round(h/.42)),-d+.04),(w-2*f,.024,.03),'paint',fr,obj=o)
    ST.box((0,-h/2-.045,.05),(w+.22,.09,.24),'ashlar',(1.15,1.12,1.08),ch=.018,seg=1)
    ST.box((0,h/2+.07,.02),(w+.24,.15,.09),'ashlar' if shutter is not None else 'wood',(1.1,1.08,1.04) if shutter is not None else WOODD,ch=.015,seg=1)
    if shutter is not None:
        for s in(-1,1):
            a=.10+.12*rng.random(); push(rotY(-s*a),(s*(w/2+.04),0,.035)); o=ST.newobj(); sw=w/2; x0=s*sw/2; 
            for t in(-1,1): ST.box((x0+t*(sw/2-.03),0,0),(.06,h,.035),'paint',shutter,obj=o,ch=.006,seg=1); ST.box((x0,t*(h/2-.035),0),(sw-.12,.07,.035),'paint',shutter,obj=o,ch=.006,seg=1)
            ST.box((x0,0,0),(sw-.12,.06,.035),'paint',shutter,obj=o,ch=.006,seg=1); n=max(4,round(h/.13))
            for k in range(n):
                y=-h/2+.10+(h-.2)*(k+.5)/n
                if abs(y)<.05: continue
                pbox((x0,y,0),(sw-.12,.075,.012),'paint',np.array(shutter)*.9,obj=o,R=rotX(.55))
            pop()
    if box:
        ST.box((0,-h/2-.20,.20),(w+.1,.17,.2),'wood',WOODD*1.2,ch=.012,seg=1)
        for k in range(int(w/.16)): bush((-w/2+.1+k*.16,-h/2-.07,.20+.04*rng.random()),.12,15,flower=box)
    if lit_power: lamp((0,0,.28),lit_power,g,7,(0,0,1))
def house(key,x,z,rot,W,De,fl,y0=Q,g=None,wall='#e9dcc4',roof='#ffffff',shut='#4f7f86',timber=False,quoin=True,front_gable=False,cols=None,door=0.,dw=1.05,crestk=None,awn=None,boxes=0,chim=1,pitch=.85,dormer=False,backw=False,ivy=False,fh=2.65,sidew=(1,1),winp=.55,base='ashlar',board=False,near=True,lpow=2.2,winw=.86,winh=1.22):
    g=G[key] if g is None else g; wall=hexc(wall); sh=hexc(shut) if shut else None; roof=hexc(roof); push(rotY(rot),(x,y0,z)); H=fl*fh+.25; wl='wood' if board else 'plaster'; hw=W/2; ov=.34
    doorh=2.15; isd=door is not None; order=[0]
    cols=cols or max(2,round(W/1.9)); xs=[(-hw+W*(i+.5)/cols) for i in range(cols)]; holes=[]; wins=[]
    for f in range(fl):
        for i,cx in enumerate(xs):
            cy=f*fh+1.50
            if f==0 and isd and abs(cx-door)<dw/2+winw/2+.62: continue
            wins.append((cx,cy)); holes.append((cx-winw/2+hw,cy-winh/2,cx+winw/2+hw,cy+winh/2))
    if isd: holes.append((door-dw/2+hw,0,door+dw/2+hw,doorh))
    gab=W if front_gable else De; rise=gab/2*pitch
    patch((-hw,0,0),(W,0,0),(0,H,0),wl,wall,12,holes)
    # gable or eaves sides
    sides=[((hw,0,0),(0,0,-De),De,sidew[1]),((-hw,0,-De),(0,0,De),De,sidew[0])]
    for o,du,L,has in sides:
        hs=[]
        if has and near:
            nn=max(1,round(L/3.4))
            for f in range(fl):
                for i in range(nn): cx=L*(i+.5)/nn; cy=f*fh+1.5; hs.append((cx-.36,cy-.52,cx+.36,cy+.52))
        patch(o,du,(0,H,0),wl,wall,9,hs)
        d=np.array(du)/L; R=np.stack([d,(0,1,0),np.cross(d,(0,1,0))],1)
        for a in hs: push(R,np.array(o)+d*(a[0]+.36)+np.array([0,a[1]+.52,0])); window(.72,1.04,g,winp*.7,sh if rng.random()<.5 else None,order=int(rng.integers(1,9)),detail=1); pop()
        if not front_gable: patch(np.array(o)+[0,H,0],du,(0,rise,0),wl,wall,8,tri=[(0,0),(L,0),(L/2,rise)])
    if backw:
        hs=[(W*(i+.5)/3-.36,f*fh+.98,W*(i+.5)/3+.36,f*fh+2.02) for f in range(fl) for i in range(3)]; patch((hw,0,-De),(-W,0,0),(0,H,0),wl,wall,9,hs)
        for a in hs: push(rotY(math.pi),(hw-a[0]-.36,a[1]+.52,-De)); window(.72,1.04,g,winp*.7,sh,box=2 if a[1]>fh else 0,order=int(rng.integers(1,9))); pop()
    else: patch((hw,0,-De),(-W,0,0),(0,H,0),wl,wall,6)
    if front_gable:
        patch((-hw,H,0),(W,0,0),(0,rise,0),wl,wall,10,tri=[(0,0),(W,0),(hw,rise)]); patch((hw,H,-De),(-W,0,0),(0,rise,0),wl,wall,6,tri=[(0,0),(W,0),(hw,rise)])
        if rise>1.7: push(t=(0,H+rise*.33,.0)); ST.box((0,0,-.05),(.9,.95,.2),'wood',WOODD); GL.append(dict(c=T((0,0,.065)),u=D((.3,0,0)),v=D((0,.36,0)),g=g,seed=rng.random(),w=.6,h=.72,order=9)); pbox((0,0,.07),(.03,.72,.03),'paint',(.9,.9,.85)); pbox((0,0,.07),(.6,.03,.03),'paint',(.9,.9,.85)); pop()
    for i,(cx,cy) in enumerate(wins): push(t=(cx,cy,0)); window(winw,winh,g,winp,sh,box=(1+int(rng.integers(5))) if (boxes and (cy>fh or boxes>1)) else 0,order=int(rng.integers(1,9))); pop()
    # plinth
    ph=.55
    for (o,du,L) in(((-hw-.05,0,.05),(W+.1,0,0),W+.1),((hw+.05,0,.05),(0,0,-De-.1),De+.1),((-hw-.05,0,-De-.05),(0,0,De+.1),De+.1)):
        hs=[(door-dw/2+hw+.05-.12,0,door+dw/2+hw+.05+.12,ph)] if (isd and du[0]>0) else []
        patch(np.array(o)-[0,.0,0],du,(0,ph,0),'ashlar',(1,1,1),12,hs)
        d=np.array(du)/L; seg=[(0,L)] if not hs else [(0,hs[0][0]),(hs[0][2],L)]
        for a,b in seg: ST.beam(np.array(o)+d*a+[0,ph+.03,0],np.array(o)+d*b+[0,ph+.03,0],.14,.07,'ashlar',(1.15,1.12,1.08),ch=.02)
    if y0>Q+.5 or not near: ST.box((0,-1.5,-De/2),(W+.08,3,De+.08),'ashlar',(.8,.8,.8))
    # corners
    if quoin:
        for sx in(-1,1):
            n=int((H-ph)/.34)
            for k in range(n): w=.44 if k%2 else .28; ST.box((sx*(hw-w/2+.03),ph+.21+k*.34,-.10+.0),(w,.315,.28),'ashlar',np.array([1.2,1.17,1.12])*(.85+.25*rng.random()),ch=.018,seg=1)
    if timber:
        tc=WOODD*.75
        for sx in(-1,1): ST.beam((sx*(hw-.08),ph,.02),(sx*(hw-.08),H,.02),.18,.12,'wood',tc)
        for f in range(1,fl+1): ST.beam((-hw-.03,f*fh+.08,.03),(hw+.03,f*fh+.08,.03),.20,.16,'wood',tc)
        mids=[(xs[i]+xs[i+1])/2 for i in range(cols-1)]
        for f in range(1 if fl>1 else 0,fl):
            for m in mids: ST.beam((m,f*fh+.15,.02),(m,(f+1)*fh,.02),.14,.10,'wood',tc)
            for sx in(-1,1): ST.beam((sx*(hw-.18),f*fh+.95,.015),(sx*(hw-.75),f*fh+.18,.015),.12,.08,'wood',tc)
        if front_gable: ST.beam((0,H,.02),(0,H+rise*.95,.02),.16,.10,'wood',tc) if rise<=1.7 else None; [ST.beam((s*hw*.55,H+.1,.02),(s*hw*.12,H+rise*.72,.02),.13,.10,'wood',tc) for s in(-1,1)]
    # roof
    sl=math.hypot(gab/2,rise); eu=ov*1.15; L=(De if front_gable else W)+2*ov
    if front_gable: A=[((hw,H+rise-0,0),1),((-hw,H+rise,0),-1)]
    for s in(1,-1):
        if front_gable:   # ridge along z
            dn=norm([s*gab/2,-rise,0]); ridge=np.array([0,H+rise+.10,0]); o=ridge+dn*(sl+eu)+[0,0,(ov if s>0 else -De-ov)]; du=np.array([0,0,-L*s]); dv=-dn*(sl+eu); cen=ridge+dn*(sl+eu)/2+[0,0,-De/2]; ax=np.array([0,0,1.])
        else:
            dn=norm([0,-rise,s*gab/2]); ridge=np.array([0,H+rise+.10,-De/2]); o=ridge+dn*(sl+eu)+[(-L/2 if s>0 else L/2),0,0]; du=np.array([L*s,0,0]); dv=-dn*(sl+eu); cen=ridge+dn*(sl+eu)/2; ax=np.array([1.,0,0])
        nr=norm(np.cross(du,dv)); patch(o+nr*.05,du,dv,'tile',roof,9 if near else 5)
        B=np.stack([ax,nr,np.cross(ax,nr)],1); ST.box(cen-nr*.03,(L,.10,sl+eu),'wood',WOODD*.7,R=B,ch=.01,seg=3)
        mid=np.array([0,0,-De/2]) if front_gable else np.zeros(3); ridge=ridge+mid; e=ridge+dn*(sl+eu); a0=e-ax*L/2-nr*.06+dn*.05; a1=e+ax*L/2-nr*.06+dn*.05
        if near:
            ST.tube([a0,(a0+a1)/2,a1],.06,8,'iron',(.8,.85,.8),flat=.8); c=a1-ax*(ov+.15); 
            if s>0 or front_gable:
                wallp=(np.array([s*(hw+.05),H-.35,-.25]) if front_gable else np.array([hw-.12,H-.35,.07])); st=a1-ax*(ov+.0) if not front_gable else a1-ax*(ov+.25)
                ST.tube([st,wallp+[0,.05,0],wallp-[0,.2,0],[wallp[0],.35,wallp[2]],[wallp[0]+(.0),.18,wallp[2]]+(np.array([s*.1,0,0]) if front_gable else np.array([0,0,.1]))],.04,7,'iron',(.8,.85,.8))
            # tile courses at the eave: small overhanging tile ends give the edge a real silhouette
            nT=int(L/.182)
            for k in range(nT): p=e-ax*(L/2-.09-k*.182)+nr*.045+dn*.02; ST.box(p,(.165,.026,.10),'paint',roof*hexc('#8a4c3a')*(.7+.5*rng.random()),R=B,ch=.008,seg=1)
        for t in(-1,1): ST.beam(ridge+ax*t*(L/2)+nr*.02,ridge+dn*(sl+eu)+ax*t*(L/2)+nr*.02,.16,.05,'wood',WOODD*.9 if not timber else WOODD*.75,up=nr)
    ax=np.array([0,0,1.]) if front_gable else np.array([1.,0,0]); rg=np.array([0,H+rise+.13,-De/2]); nT=int(L/.36) if near else 1
    for k in range(nT): p=rg+ax*(-L/2+L*(k+.5)/nT); ST.cyl(p-ax*(L/nT*.53),p+ax*(L/nT*.53),.10,.115,8,'paint',roof*hexc('#93523f')*(.75+.4*rng.random()),caps=True)
    if chim:
        cx=(hw*.45 if not front_gable else hw*.5)*(1 if rng.random()<.5 else -1); cz=-De*.68 if not front_gable else -De*.55; top=H+rise+.65
        ST.box((cx,(H+top)/2,cz),(.62,top-H,.5),'ashlar',(1.0,.85,.78),ch=.02); ST.box((cx,top,cz),(.76,.10,.64),'ashlar',(1.1,1.05,1),ch=.02)
        for t in(-.14,.14): ST.lathe([(.075,0),(.09,.02),(.07,.26),(.085,.30),(.055,.30),(.05,.05)],(cx+t,top+.05,cz),9,'paint',hexc('#a5583f'))
        ANCH.setdefault('chimneys',[]).append(list(map(float,T((cx,top+.4,cz))))+[g])
    if dormer and not front_gable:
        for cx in ([-W*.22,W*.22] if W>5.5 else [0]):
            y=H+rise*.42; zf=-De/2*.30; push(t=(cx,y,zf)); w=1.05; h=.95
            ST.box((0,h*.36,-.72),(w,h,1.35),'plaster',wall); GL.append(dict(c=T((0,h*.40,-.032)),u=D((.32,0,0)),v=D((0,.33,0)),g=g,seed=rng.random(),w=.64,h=.66,order=7)); 
            for s in(-1,1): ST.box((s*.35,h*.4,-.03),(.06,.74,.06),'paint',(.95,.94,.9)); ST.box((0,h*.4+s*.35,-.03),(.76,.06,.06),'paint',(.95,.94,.9))
            pbox((0,h*.4,-.03),(.03,.66,.04),'paint',(.95,.94,.9))
            for s in(-1,1): ST.box((s*.32,h*.86+.17,-.62),(.86,.07,1.7),'tile',roof,R=rotZ(-s*.62),ch=.01)
            pop()
    if isd:
        d=.9; o=ST.newobj(); fr=hexc('#8a7a62') if not timber else WOODD
        for s in(-1,1): ST.box((door+s*(dw/2+.06),doorh/2,.02),(.16,doorh+.1,.16),'ashlar',(1.15,1.12,1.05),ch=.02)
        ST.box((door,doorh+.10,.03),(dw+.42,.22,.20),'ashlar',(1.15,1.12,1.05),ch=.02)
        push(t=(door,0,0))   # lit hall behind the door
        for oo,du,dv in(((-dw/2,0,0),(0,0,-d),(0,doorh,0)),((dw/2,0,-d),(0,0,d),(0,doorh,0)),((-dw/2,0,-d),(dw,0,0),(0,doorh,0)),((-dw/2,doorh,-d),(dw,0,0),(0,0,d))): ST.quad(oo,du,dv,'plaster',(.95,.75,.5),2,3,x=(1,g,0,0))
        ST.quad((-dw/2,.004,0),(dw,0,0),(0,0,-d),'wood',WOODL,2,2,x=(1,g,0,0)); pop()
        ST.box((door,.05,.30),(dw+.5,.14,.62),'ashlar',(1.2,1.17,1.1),ch=.03)
        lx=door+dw/2+.42; ly=2.02
        if crestk=='light': lx=door-dw/2-.42
        ST.box((lx,ly+.30,.03),(.09,.34,.04),'iron'); ST.tube([(lx,ly+.36,.04),(lx,ly+.44,.18),(lx,ly+.38,.33),(lx,ly+.20,.34)],.014,6,'iron'); ST.tube([(lx,ly+.18,.05),(lx,ly+.24,.16),(lx,ly+.38,.22)],.009,5,'iron')
        lantern((lx,ly,.34),1.25,g,0,lpow,9)
        if key:
            sx=door-dw/2-.55 if crestk!='light' else door+dw/2+.55; sy=2.95 if fl>1 or front_gable else 2.45
            ST.beam((sx,sy+.42,0),(sx,sy+.42,.95),.03,.045,'iron'); ST.tube([(sx,sy-.0,.02),(sx,sy+.10,.25),(sx,sy+.38,.42)],.012,5,'iron'); 
            for q in(.28,.80): ST.cyl((sx,sy+.40,q),(sx,sy+.30,q),.006,seg=4,lay='iron',caps=False)
            push(rotY(math.pi/2),(sx,sy,.54)); ST.prism(np.array([(.36*math.cos(a),.30*math.sin(a)) for a in np.linspace(0,2*np.pi,25)[:-1]]),.035,'wood',WOODD*1.3,bev=.008)
            for s in(0,math.pi): push(rotY(s),(0,0,0)); ST.push(t=(0,0,.03)); crest(ST,crestk,.50,.03); ST.pop(); pop()
            pop()
            p=T((door,0,.75)); st=T((door,0,1.55)); ANCH.setdefault('houses',{})[key]=dict(door=T((door,0,0)).tolist(),out=p.tolist(),stand=st.tolist(),inside=T((door,0,-.55)).tolist(),lamp=T((lx,ly,.34)).tolist(),dir=D((0,0,1)).tolist(),w=dw,h=doorh,g=g,hinge=T((door-dw/2,0,-.05)).tolist(),rot=rot,crest=crestk,sign=T((sx,sy,.54)).tolist())
        elif near:   # closed plank door
            for k in range(5): ST.box((door-dw/2+dw*(k+.5)/5,doorh/2,-.06),(dw/5-.008,doorh,.05),'paint',(sh if sh is not None else WOODL)*(.85+.2*rng.random()),ch=.008,seg=1)
    if awn is not None:
        c1,c2=map(hexc,awn); aw=W-.5; n=14; y=2.62
        for k in range(n):
            x0=-aw/2+aw*(k+.5)/n; col=c1 if k%2 else c2; w=aw/n
            pts=[(y,.04),(y-.10,.35),(y-.25,.72),(y-.42,1.06)]
            for (a,b),(c,e) in zip(pts,pts[1:]): ST.beam((x0,a,b),(x0,c,e),w*1.0,.018,'rope',col*1.25,ch=.002,seg=1,up=(0,1,0))
            ST.push(t=(x0,y-.42,1.07)); ST.prism([(-w*.5,.02)]+[(-w*.5*math.cos(q),-w*.62*math.sin(q)) for q in np.linspace(0,math.pi,9)]+[(w*.5,.02)],.018,'rope',col*1.25); ST.pop()
        for s in(-1,1): ST.beam((s*(aw/2),y-.42,1.05),(s*(aw/2),y-.95,.03),.025,.025,'iron')
        ST.beam((-aw/2,y-.41,1.05),(aw/2,y-.41,1.05),.03,.03,'iron')
    if ivy:
        LF._cur=LF.newobj()
        for k in range(420):
            t=rng.random(); yy=.1+H*.98*t; xx=(hw-.05)-abs(rng.standard_normal())*(.55+.5*math.sin(t*5)**2)
            if any(a[0]-hw-.05<xx<a[2]-hw+.05 and a[1]-.05<yy<a[3]+.05 for a in holes): continue
            leafq(np.array([xx,yy,.03+.07*rng.random()]),norm([rng.normal()*.4,.3,1]),norm([rng.normal()*.5,-1,.1]),.12+.07*rng.random(),np.array((.45,.75,.45))*(.6+.6*rng.random()),.25)
    ry=abs(math.cos(rot)); c=T((0,0,-De/2)); BLOCK.append(('r',c[0],c[2],W+.35,De+.35,rot)); pop(); return H+rise
# ================================================================== the place
# ---- quay floors
floor(-38,-5,-5,5.55,Q,'cobble',24); floor(-38,-13.4,-5,-5,Q,'cobble',14)
floor(-1,-5,35,5.55,Q,'cobble',24); floor(5,-14,22,-5,Q,'flag',24); floor(-1,-14,5,-5,Q,'cobble',12); floor(22,-14,35,-5,Q,'cobble',10)
floor(-1,-20.2,35,-14.35,UP,'flag',22); floor(-1,-30,35,-20.2,UP,'cobble',7)
for x0,x1 in((-38,-5),(-1,35)):
    n=round((x1-x0)/1.15)
    for i in range(n):
        a=x0+(x1-x0)*(i+.5)/n; w=(x1-x0)/n-.012; ST.box((a,Q-.12+.012*rng.random(),5.79),(w,.30,.52),'ashlar',np.array([1.18,1.15,1.1])*(.82+.3*rng.random()),ch=.035,seg=2)
    m=math.ceil((x1-x0)/7)
    for i in range(m): a=x0+(x1-x0)*i/m;b=x0+(x1-x0)*(i+1)/m; patch((a,.10,6),(b-a,0,0),(0,.86,0),'ashlar',(.95,.95,.95),12,world_uv=True); patch((a,-2.2,6.02),(b-a,0,0),(0,2.3,0),'ashlar',(.36,.46,.38),8,world_uv=True)
    for i in range(int((x1-x0)/4.6)):
        a=x0+2.3+i*4.6
        if abs(a+20)<2 or abs(a-28.2)<1.8: continue
        ST.box((a,.35,6.10),(.20,1.5,.17),'wood',WOODD*.8,ch=.03); 
        t=np.linspace(0,2*np.pi,13)[:-1]; ST.tube(np.stack([a+1.6+.11*np.cos(t),.60+.11*np.sin(t),6.045+.012*np.sin(t)],1),.018,6,'iron',closed=True); ST.box((a+1.6,.72,6.03),(.07,.09,.07),'iron',ch=.01,seg=1)
# quay ends, terrace side
for x,s_,z0,z1,y1 in((35,1,6,-14.3,Q),(35,1,-14.3,-30,UP),(-38,-1,6,-13.4,Q)):
    n=3
    for i in range(n):
        a=z0+(z1-z0)*i/n;b=z0+(z1-z0)*(i+1)/n; o,d=((x,.1,a),(0,0,b-a)) if s_>0 else ((x,.1,b),(0,0,a-b)); patch(o,d,(0,y1-.1,0),'ashlar',(.95,.95,.95),8,world_uv=True); patch((o[0],-2.2,o[2]),d,(0,2.3,0),'ashlar',(.36,.46,.38),5,world_uv=True)
patch((-38,Q,-14.0),(33,0,0),(0,1.0,0),'ashlar',(.9,.9,.9),8,world_uv=True); [ST.box((-38+33*(i+.5)/11,1.55,-14.24),(3.0,1.5,.44),'ashlar',(.85,.85,.85),ch=.03,axis=0) for i in range(11)]; [ST.box((-38+33*(i+.5)/22,2.24,-14.2),(1.49,.12,.62),'ashlar',np.array([1.15,1.12,1.08])*(.85+.25*rng.random()),ch=.03) for i in range(22)]; patch((-5,UP+.35,-16),(4.2,0,0),(0,0,-15),'grass',(1,1.1,.95),5)
# canal walls
for sx,x in((1,-5),(-1,-1)):
    for z0,z1 in((6,0),(0,-7),(-7,-16)):
        o=(x,.1,z0) if sx>0 else (x,.1,z1); d=(0,0,z1-z0) if sx>0 else (0,0,z0-z1)
        patch(o,d,(0,Q-.1,0),'ashlar',(.95,.95,.95),10,world_uv=True); patch((o[0],-2.2,o[2]),d,(0,2.3,0),'ashlar',(.36,.46,.38),7,world_uv=True)
    for i in range(18):
        z=5.4-i*1.15
        if z<-14: break
        if -1.7<z<2.9 and sx>0 or -1.4<z<2.6 and sx<0: continue
        ST.box((x-sx*.20,Q-.10,z),(.46,.28,1.13),'ashlar',np.array([1.18,1.15,1.1])*(.82+.3*rng.random()),ch=.035,seg=1,axis=2)
patch((-5,-2.2,-16),(4,0,0),(0,7,0),'ashlar',(.7,.72,.7),8); ST.box((-3,1.3,-16.32),(4.3,7.1,.6),'ashlar',(.8,.8,.8),ch=.04,axis=0); ST.box((-3,4.86,-16.2),(4.4,.14,.95),'ashlar',(1.15,1.12,1.08),ch=.03)
# terrace retaining wall and stairs
patch((-1,Q,-14.3),(12,0,0),(0,UP-Q,0),'ashlar',(1,1,1),14,world_uv=True); patch((16,Q,-14.3),(19,0,0),(0,UP-Q,0),'ashlar',(1,1,1),14,world_uv=True); patch((-1,Q-2,-30),(0,0,16),(0,UP-Q+2,0),'ashlar',(.9,.9,.9),8)
NS=18
for i in range(NS):
    y=Q+(UP-Q)*(i+1)/NS; z=-8.3-i*6./NS; ST.box((13.5,y-.10,z-.19),(5.0,.20,.42),'ashlar',np.array([1.2,1.17,1.1])*(.86+.2*rng.random()),ch=.022,seg=6); ST.box((13.5,(Q+y-.2)/2-.0,z-.22),(4.98,max(.02,y-.2-Q),.30),'ashlar',(.8,.8,.8),seg=6)
for sx in(-1,1):
    x=13.5+sx*2.68; o=ST.newobj()
    for k in range(5):
        a=k/5;b=(k+1)/5; z0=-8.1-6.2*a; z1=-8.1-6.2*b; yt0=Q+.75+(UP-Q)*a; ST.box((x,(Q+yt0+.32)/2,(z0+z1)/2),(.36,yt0+.32-Q,abs(z1-z0)-.006),'ashlar',(1.05,1.03,1),ch=.02,axis=1); ST.box((x,yt0+.38,(z0+z1)/2),(.48,.11,abs(z1-z0)+.02),'ashlar',(1.25,1.2,1.15),ch=.025,seg=1,axis=2)
    BLOCK.append(('r',x,-11.2,.5,6.4,0))
# terrace balustrade
def balus(x0,x1,z,y):
    n=int((x1-x0)/.42); ST.beam((x0,y+.86,z),(x1,y+.86,z),.26,.12,'ashlar',(1.25,1.2,1.15),ch=.03); ST.beam((x0,y+.06,z),(x1,y+.06,z),.24,.12,'ashlar',(1.15,1.12,1.08),ch=.02)
    for i in range(n):
        x=x0+(x1-x0)*(i+.5)/n
        if i%8==0: ST.box((x,y+.46,z),(.30,.92,.30),'ashlar',(1.2,1.17,1.1),ch=.03)
        else: ST.lathe([(.075,.12),(.05,.18),(.045,.24),(.085,.38),(.075,.50),(.04,.66),(.045,.72),(.07,.76),(.07,.80)],(x,y,z),8,'ashlar',(1.25,1.2,1.15),smooth=True)
balus(-.9,10.8,-14.5,UP); balus(16.2,34.8,-14.5,UP)
# ---- houses (west quay)
house('fisher',-29.4,-5.4,.0,6.6,6.4,2,wall='#dfe3df',shut='#3f6f8c',door=1.3,crestk='fish',board=False,dormer=True)
house('granny',-21.6,-5.2,.0,5.6,6.6,2,wall='#f0d2c0',shut='#7a5a86',front_gable=True,timber=True,quoin=False,door=-1.25,crestk='yarn',boxes=1,pitch=1.05,cols=3)
house(None,-14.0,-5.6,.0,4.8,6.4,3,g=G['town1'],wall='#cfd8c8',shut='#5f7a52',door=.1,boxes=1,dormer=False,cols=2)
house('bridge',-8.3,-5.0,.0,4.0,6.0,3,wall='#e6d3a6',shut='#93503f',front_gable=True,door=.75,crestk='bridge',pitch=1.15,cols=2,quoin=True)
# plaza
house('baker',4.6,-9.6,math.pi/2,7.2,5.2,2,wall='#f1e0bd',shut='#a4553d',door=1.7,crestk='bread',awn=('#d9705a','#f6ead2'),boxes=1,dormer=True,cols=4,backw=True)
house('flower',25.4,-5.3,.0,5.8,6.6,2,wall='#ecdfe4',shut='#5c8a70',door=-1.6,crestk='flower',awn=('#7fae93','#f5efe2'),boxes=2,ivy=True,cols=3)
house(None,31.6,-5.6,.0,5.2,6.4,3,g=G['town2'],wall='#d9c8b2',shut='#44617c',door=.6,timber=True,quoin=False,front_gable=True,pitch=1.0,cols=3)
# upper street
house('child',19.4,-20.4,.0,5.4,6.2,2,y0=UP,wall='#f3dfae',shut='#3f7f95',door=.2,crestk='boat',boxes=1,front_gable=True,pitch=1.05,cols=2)
house(None,12.6,-20.4,.0,6.0,6.2,2,y0=UP,g=G['town2'],wall='#e2c4b4',shut='#6b7f58',door=-1.4,dormer=True)
house(None,25.6,-20.4,.0,5.6,6.2,3,y0=UP,g=G['town2'],wall='#d5dde2',shut='#8c5a4a',door=1.2,timber=True,quoin=False)
house(None,31.7,-20.4,.0,5.2,6.2,2,y0=UP,g=G['town1'],wall='#eadcc0',shut='#51708c',door=.4,dormer=True)
# ---- clock tower
def tower(x,z,y):
    push(t=(x,y,z)); w=4.0; h=11.2; g=G['clock']; dw,dh=1.05,2.15
    fr=[((-2,0,2),(4,0,0)),((2,0,2),(0,0,-4)),((2,0,-2),(-4,0,0)),((-2,0,-2),(0,0,4))]
    for k,(o,du) in enumerate(fr):
        hs=[(2-dw/2,0,2+dw/2,dh),(1.62,3.1,2.38,4.3),(1.62,5.7,2.38,6.9)] if k==0 else [(1.62,3.1,2.38,4.3),(1.62,5.7,2.38,6.9)]
        patch(o,du,(0,h,0),'ashlar',(1.12,1.08,1.0),13,hs,world_uv=True); d=np.array(du)/4; R=np.stack([d,(0,1,0),np.cross(d,(0,1,0))],1)
        for a in hs[-2:]: push(R,np.array(o)+d*2+[0,(a[1]+a[3])/2,0]); window(.76,1.2,g,.5,None,order=int(a[1])); pop()
        # clock face
        push(R,np.array(o)+d*2+[0,9.0,0]); ST.lathe([(1.12,0),(1.22,.04),(1.22,.14),(1.08,.17),(1.02,.06)],(0,0,0),28,'ashlar',(1.3,1.25,1.15),R=rotX(math.pi/2)); GL.append(dict(c=T((0,0,.05)),u=D((1.05,0,0)),v=D((0,1.05,0)),g=g,seed=2.,w=2.1,h=2.1,order=4))
        for q in range(12): a=q*math.pi/6; ST.box((.86*math.sin(a),.86*math.cos(a),.075),(.05 if q%3 else .08,.18,.03),'iron',(.7,.7,.9),R=rotZ(-a),ch=.006)
        if k<2: ANCH.setdefault('clock',[]).append(dict(p=T((0,0,.12)).tolist(),rot=(0 if k==0 else math.pi/2)))
        pop()
    for sx in(-1,1):
        for sz in(-1,1):
            for q in range(20): ww=.52 if q%2 else .34; ST.box((sx*(2-ww/2+.05),.3+q*.545,sz*(2-(.86-ww)/2+.05)),(ww,.52,.86-ww),'ashlar',np.array([1.3,1.26,1.18])*(.85+.2*rng.random()),ch=.02,seg=1)
            ST.box((sx*1.68,h+1.25,sz*1.68),(.55,2.1,.55),'ashlar',(1.2,1.16,1.08),ch=.03)
    for yy,o in((7.6,.16),(h+.08,.30),(h+2.38,.32)): 
        for k in range(4): a=k*math.pi/2; push(rotY(a),(0,yy,0)); ST.box((0,0,2+o/2-.05),(4+2*o,.18,o+.1),'ashlar',(1.3,1.25,1.15),ch=.03); pop()
    ST.box((0,h+.06,0),(4.2,.12,4.2),'ashlar',(1,1,1)); ST.box((0,h+2.4,0),(4.2,.12,4.2),'wood',WOODD); ST.box((0,h+2.475,0),(4.86,.05,4.86),'wood',WOODD*.8,ch=.01,seg=5)
    for k in range(4):
        a=k*math.pi/2; push(rotY(a),(0,h,0)); t=np.linspace(0,np.pi,11); 
        ST.prism([(-1.42,2.32),(-1.42,1.35)]+[(-1.30*math.cos(q),1.2+1.0*math.sin(q)) for q in t]+[(1.42,1.35),(1.42,2.32)],.3,'ashlar',(1.15,1.1,1.02)) if False else None
        ST.tube([(-1.35*math.cos(q),1.25+.95*math.sin(q),1.78) for q in t],.11,6,'ashlar',(1.2,1.15,1.08)); ST.box((0,.45,1.75),(2.8,.10,.10),'ashlar',(1.2,1.15,1.1)); pop()
    ap=np.array([0,h+6.3,0])
    for k in range(4):
        R=rotY(k*math.pi/2); a=R@np.array([-2.42,h+2.46,2.42]);b=R@np.array([2.42,h+2.46,2.42]); m=(a+b)/2; hh=np.linalg.norm(ap-m); patch(a,b-a,(ap-m),'tile',(.62,.80,.86),8,tri=[(0,0),(4.84,0),(2.42,hh)]); ST.tube([a,ap],.07,6,'iron',(.8,1,1))
    ST.lathe([(.16,0),(.10,.2),(.05,.5),(.16,.62),(.17,.72),(.05,.86),(.02,1.7),(1e-3,1.75)],ap-[0,.12,0],10,'iron',(2.2,1.7,.9)); 
    push(t=ap+[0,1.35,0]); a=np.linspace(.5,2*np.pi-.5,20); ST.prism([(.32*math.cos(q),.32*math.sin(q)) for q in a]+[(.12+.24*math.cos(q),.24*math.sin(q)) for q in a[::-1]],.05,'iron',(3,2.3,1.1),bev=.01); pop()
    ANCH['bell']=T((0,h+1.75,0)).tolist()
    for oo,du,dv in(((-dw/2,0,2),(0,0,-.9),(0,dh,0)),((dw/2,0,1.1),(0,0,.9),(0,dh,0)),((-dw/2,0,1.1),(dw,0,0),(0,dh,0)),((-dw/2,dh,1.1),(dw,0,0),(0,0,.9))): ST.quad(oo,du,dv,'plaster',(.95,.75,.5),2,3,x=(1,g,0,0))
    ST.quad((-dw/2,.004,2),(dw,0,0),(0,0,-.9),'wood',WOODL,2,2,x=(1,g,0,0))
    for s in(-1,1): ST.box((s*(dw/2+.1),dh/2,2.03),(.2,dh+.1,.2),'ashlar',(1.3,1.25,1.15),ch=.02)
    ST.box((0,dh+.13,2.04),(dw+.55,.26,.26),'ashlar',(1.3,1.25,1.15),ch=.03); ST.box((0,.05,2.3),(dw+.6,.14,.62),'ashlar',(1.2,1.17,1.1),ch=.03)
    lx,ly=dw/2+.5,2.02; ST.box((lx,ly+.30,2.03),(.09,.34,.04),'iron'); ST.tube([(lx,ly+.36,2.04),(lx,ly+.44,2.18),(lx,ly+.38,2.33),(lx,ly+.20,2.34)],.014,6,'iron'); lantern((lx,ly,2.34),1.25,g,0,2.2,9)
    ANCH['houses']['clock']=dict(door=T((0,0,2)).tolist(),out=T((0,0,2.75)).tolist(),stand=T((0,0,3.55)).tolist(),inside=T((0,0,1.45)).tolist(),lamp=T((lx,ly,2.34)).tolist(),dir=[0,0,1],w=dw,h=dh,g=g,hinge=T((-dw/2,0,1.95)).tolist(),rot=0.,crest='clock',sign=T((0,4.9,2.15)).tolist())
    push(t=(0,4.95,2.10)); crest(ST,'clock',.85,.05); pop()
    BLOCK.append(('r',x,z,4.5,4.5,0)); pop()
tower(5.2,-20.6,UP)
# ---- fountain
def fountain(x,z):
    push(t=(x,Q,z)); ST.lathe([(1.9,0),(1.9,.10),(1.72,.13),(1.66,.40),(1.80,.50),(1.80,.62),(1.52,.62),(1.46,.34),(1.4,.3),(1e-3,.28)],(0,0,0),28,'ashlar',(1.25,1.2,1.15))
    ST.lathe([(.42,.28),(.34,.42),(.20,.55),(.16,1.0),(.24,1.12),(.62,1.30),(.70,1.40),(.62,1.42),(.50,1.33),(1e-3,1.30)],(0,0,0),18,'ashlar',(1.3,1.25,1.18)); ST.lathe([(.10,1.3),(.07,1.5),(.06,1.75),(.11,1.80),(1e-3,1.84)],(0,0,0),12,'ashlar',(1.3,1.25,1.18))
    push(rotY(.45),(0,2.28,0)); a=np.linspace(.62,2*np.pi-.62,26); ST.prism([(.50*math.cos(q),.50*math.sin(q)) for q in a]+[(.20+.37*math.cos(q),.37*math.sin(q)) for q in a[::-1]],.13,'iron',(3.2,2.5,1.2),bev=.03); pop()
    ANCH['fountain']=T((0,.52,0)).tolist(); BLOCK.append(('c',x,z,2.1)); pop()
fountain(13.5,-4.2)
# ---- lamp posts and garlands. order runs outward from the house that starts the chain
A=[post(-31.2,1.6,Q,G['westq'],2),post(-24.4,1.6,Q,G['westq'],12),post(-15.4,1.6,Q,G['westq'],22),post(-8.6,3.4,Q,G['westq'],32)]
for i in range(3): garland(A[i],A[i+1],G['westq'],3+i*10,9,.55)
B=[post(6.4,-2.2,Q,G['plaza'],0),post(20.6,-2.2,Q,G['plaza'],28),post(6.4,-13.2,Q,G['plaza'],14),post(20.6,-13.2,Q,G['plaza'],42)]
garland(B[0],B[2],G['plaza'],1,12,.6); garland(B[0],B[1],G['plaza'],15,14,.9); garland(B[1],B[3],G['plaza'],30,12,.6); garland(B[2],B[3],G['plaza'],43,14,.8)
C=[post(1.6,3.4,Q,G['eastq'],0),post(9.4,3.6,Q,G['eastq'],10),post(18.2,3.6,Q,G['eastq'],20),post(25.6,3.4,Q,G['eastq'],30)]
for i in range(3): garland(C[i],C[i+1],G['eastq'],1+i*10,9,.55)
E=[post(1.0,-15.2,UP,G['upper'],0,2.8),post(9.6,-15.2,UP,G['upper'],10,2.8),post(17.6,-15.2,UP,G['upper'],20,2.8),post(25.6,-15.2,UP,G['upper'],30,2.8),post(33.4,-15.2,UP,G['upper'],40,2.8)]
for i in range(4): garland(E[i],E[i+1],G['upper'],1+i*10,9,.5)
# ---- piers
def pier(x0,x1,z0,z1,g,y=PIER,lamps=(),along='z'):
    L=(z1-z0) if along=='z' else (x1-x0); n=int(L/.24)
    for i in range(n):
        t=(i+.5)/n; sag=.008*rng.standard_normal(); w=.215+.012*rng.random(); e=.05*rng.standard_normal()
        if along=='z': ST.box(((x0+x1)/2+e,y-.03+sag,z0+L*t),(x1-x0+.10,.055,w),'wood',WOODL*(.72+.45*rng.random()),R=rotY(.008*rng.standard_normal()),ch=.010,seg=4)
        else: ST.box((x0+L*t,y-.03+sag,(z0+z1)/2+e),(w,.055,z1-z0+.10),'wood',WOODL*(.72+.45*rng.random()),R=rotY(.008*rng.standard_normal()),ch=.010,seg=4)
    if along=='z':
        for x in(x0+.18,x1-.18): ST.beam((x,y-.16,z0),(x,y-.16,z1),.16,.2,'wood',WOODD)
        zz=np.arange(z0+1.0,z1,2.6)
        for z in zz:
            ST.beam((x0-.15,y-.34,z),(x1+.15,y-.34,z),.2,.2,'wood',WOODD)
            for x in(x0-.02,x1+.02): h=.46+.10*rng.random(); ST.cyl((x,-2.4,z),(x+.03*rng.standard_normal(),y+h,z),.135,.115,10,'wood',WOODD*1.05,n=5,ch=.02); ST.lathe([(.125,-.02),(.14,.0),(.14,.12),(.125,.14)],(x,y+h-.26,z),10,'rope',(.8,.75,.7)); BLOCK.append(('c',x,z,.12))
        for x in(x0-.02,x1+.02):
            for a,b in zip(zz,zz[1:]): ST.tube(caten((x,y+.42,a),(x,y+.42,b),.17,8),.022,5,'rope',(.95,.9,.85))
pier(-21.6,-18.4,6,24.4,G['westp']); 
pier(-24.2,-15.8,24.4,28.4,G['westp'],along='x')
for x in(-24.2,-20,-15.8):
    for z in(24.7,28.2): ST.cyl((x,-2.4,z),(x,PIER+.55,z),.15,.13,10,'wood',WOODD*1.05,n=5,ch=.02); ST.lathe([(.14,0),(.155,.02),(.155,.14),(.14,.16)],(x,PIER+.26,z),10,'rope',(.8,.75,.7)); BLOCK.append(('c',x,z,.15))
for z in(25.2,27.6): ST.beam((-24.3,PIER-.2,z),(-15.7,PIER-.2,z),.2,.22,'wood',WOODD)
pier(26.7,29.7,6,18.4,G['eastp'])
def pierlamp(x,z,y,g,o):
    push(t=(x,y,z)); ST.cyl((0,-.1,0),(0,1.75,0),.05,.04,8,'wood',WOODD); ST.tube([(0,1.62,0),(0,1.86,.0),(0,1.92,.16),(0,1.80,.24)],.013,5,'iron'); lantern((0,1.60,.24),1.15,g,o,1.8,9); pop()
for i,(x,z) in enumerate(((-21.45,9.2),(-18.55,14.4),(-21.45,19.6),(-18.4,24.0))): pierlamp(x,z,PIER,G['westp'],i*3)
for i,(x,z) in enumerate(((26.85,9.0),(29.55,13.2),(26.85,17.6))): pierlamp(x,z,PIER,G['eastp'],i*3)
# ---- quay props
crate(-33.6,-3.9,Q,.8,.5,.55,.1); crate(-33.5,-3.9,Q+.51,.7,.42,.5,.35); crate(-32.9,-3.2,Q,.62,.42,.45,.9); barrel(-34.6,-3.6,Q); barrel(-34.2,-2.7,Q,.95); BLOCK.append(('r',-33.8,-3.6,2.2,1.9,0))
basket(-26.0,-4.7,Q,.26,.28,4); basket(-25.5,-4.4,Q,.22,.24,0); coil(-25.6,2.9,Q); coil(-16.6,3.9,Q,.3); bollard(-33,4.9,Q); bollard(-26.5,4.9,Q); bollard(-13.5,4.9,Q); bollard(-7,4.9,Q)
BLOCK.append(('c',-25.8,-4.6,.6)); anchor(-36.2,2.0,Q,.7); BLOCK.append(('c',-36.2,2.0,.9)); bench(-17.5,-4.0,Q,0)
# net rack
def netrack(x,z,y,a,w=3.4,h=1.75):
    push(rotY(a),(x,y,z)); o=ST.newobj()
    for s in(-1,1): ST.cyl((s*w/2,0,-.35),(s*w/2,h+.12,.02),.04,.035,7,'wood',WOODD,obj=o); ST.cyl((s*w/2,0,.35),(s*w/2,h+.12,-.02),.04,.035,7,'wood',WOODD,obj=o)
    ST.cyl((-w/2-.2,h,0),(w/2+.2,h,0),.04,seg=7,lay='wood',tint=WOODD,obj=o); nx,ny=26,12; g=np.zeros((ny+1,nx+1,3)); 
    for j in range(ny+1):
        for i in range(nx+1): u=i/nx; v=j/ny; dr=1-.0*v; g[j,i]=((u-.5)*w*.95,h-.04-v*(h-.35)*(.80+.20*abs(math.sin(u*math.pi*3))),.05+.10*v*math.sin(u*19+v*3)+.05*v)
    o=ST.newobj()
    for j in range(ny+1): ST.tube(g[j],.0075,3,'rope',(.45,.55,.60),obj=o)
    for i in range(nx+1): ST.tube(g[:,i],.0075,3,'rope',(.45,.55,.60),obj=o)
    for i in range(0,nx+1,3): p=g[ny,i]; ST.lathe([(1e-3,-.05),(.05,-.03),(.055,0),(.05,.03),(1e-3,.05)],p,8,'paint',hexc('#c96a4a') if (i//3)%2 else hexc('#e8d9b8'))
    pop(); BLOCK.append(('r',x,z,w+.3,1.0,a))
netrack(-34.4,-.4,Q,1.35); netrack(-11.8,-4.4,Q,.0,2.0,1.5)
# alley laundry (cloths on a rope)
ST.tube(caten((-18.75,Q+3.1,-7),(-16.4,Q+3.2,-7),.12,10),.01,4,'rope')
for i,(x,c,w,h) in enumerate(((-18.2,'#f2efe6',.55,.75),(-17.5,'#b9cfe0',.5,.6),(-16.9,'#e8b7b0',.42,.7))):
    a,b=np.meshgrid(np.linspace(0,1,7),np.linspace(0,1,7)); P=np.stack([x+(a-.5)*w,Q+3.05-b*h,-7+.05*np.sin(a*9+i)*b],-1).reshape(-1,3); f=[(j*7+k,j*7+k+1,j*7+k+8) for j in range(6) for k in range(6)]+[(j*7+k,j*7+k+8,j*7+k+7) for j in range(6) for k in range(6)]; f+=[t[::-1] for t in f]
    ST.add(P,np.tile((0,0,1),(49,1)),P[:,:2],f,'rope',hexc(c)*1.3)
# east quay props
barrel(33.9,-3.6,Q); barrel(33.2,-4.0,Q,.9); crate(34.0,-2.3,Q,.7,.5,.5,.2); BLOCK.append(('r',33.7,-3.3,1.5,2.6,0)); bollard(3,4.9,Q); bollard(15.5,4.9,Q); bollard(23.5,4.9,Q); bollard(33,4.9,Q); coil(22.6,4.3,Q); coil(32.2,4.3,Q,.28)
bench(9.0,-12.9,Q,0.35); bench(18.4,-12.7,Q,-.35); bench(17.6,-7.6,Q,-1.1)
def loaves(w,h,d):
    for i in range(6): a=.4*rng.standard_normal(); ST.lathe([(1e-3,-.15),(.045,-.12),(.066,-.04),(.066,.04),(.045,.12),(1e-3,.15)],(-w*.32+w*.13*i,h*.72,.02*rng.standard_normal()),9,'paint',hexc('#c98a4a')*(.85+.3*rng.random()),R=rotX(math.pi/2+a*.3))
push(t=(0,0,0)); crate(6.1,-8.2,Q+.42,.95,.26,.5,math.pi/2,loaves); ST.box((6.1,Q+.21,-8.2),(.5,.42,.9),'wood',WOODD*1.2); crate(6.1,-7.1,Q+.42,.95,.26,.5,math.pi/2,loaves); ST.box((6.1,Q+.21,-7.1),(.5,.42,.9),'wood',WOODD*1.2); pop(); BLOCK.append(('r',6.1,-7.6,1.0,2.4,0))
for i,(x,z,s,k) in enumerate(((26.0,-4.3,1.1,1),(26.5,-4.55,.9,3),(26.95,-4.2,1.15,4),(27.5,-4.5,.95,2),(22.8,-4.7,1.2,5),(28.0,-4.1,.8,1),(26.3,-3.8,.8,2),(27.1,-3.65,.75,5))): pot(x,z,Q,s,k)
BLOCK.append(('r',27.0,-4.2,2.6,1.2,0)); BLOCK.append(('c',22.8,-4.7,.45))
for x,z,k in((7.0,-3.4,1),(20.0,-3.4,2),(10.5,-7.9,4),(16.5,-7.9,4)): pot(x,z,Q,1.35,k); BLOCK.append(('c',x,z,.42))
for x,z,k in((17.2,-19.6,2),(21.6,-19.6,1),(10.0,-19.7,3),(28.0,-19.7,5),(2.6,-16.0,1),(8.0,-17.6,4)): pot(x,z,UP,1.2,k); BLOCK.append(('c',x,z,.4))
for x,z,k in((-23.9,-4.6,2),(-19.3,-4.6,1),(-10.6,-4.4,3),(-31.6,-4.8,4)): pot(x,z,Q,1.15,k); BLOCK.append(('c',x,z,.38))
tree(18.7,-10.6,Q,4.6,1.7,3); tree(8.4,-11.0,Q,4.0,1.5,5); tree(30.0,-17.6,UP,3.9,1.4,9); tree(-35.8,-8.6,Q,5.0,1.8,12)
for x,z in((18.7,-10.6),(8.4,-11.0)): ST.lathe([(.85,0),(.85,.30),(.80,.34),(.66,.34),(.64,.18),(1e-3,.18)],(x,Q,z),14,'ashlar',(1.15,1.12,1.05)); BLOCK.append(('c',x,z,1.0))
def cart(x,z,y,a):
    push(rotY(a),(x,y,z)); ST.box((0,.62,0),(1.5,.06,.8),'wood',WOODL)
    for s in(-1,1): ST.box((0,.78,s*.4),(1.5,.26,.03),'wood',WOODL*.9); ST.beam((.7,.60,s*.34),(1.7,.72,s*.30),.05,.05,'wood',WOODD); ST.beam((.5,.6,s*.3),(.55,.0,s*.3),.05,.05,'wood',WOODD)
    ST.box((-.75,.78,0),(.03,.26,.8),'wood',WOODL*.9)
    for s in(-1,1):
        t=np.linspace(0,2*np.pi,21)[:-1]; ST.tube(np.stack([-.35+.42*np.cos(t),.44+.42*np.sin(t),s*.5+0*t],1),.030,6,'wood',WOODD,closed=True)
        for k in range(8): q=k*math.pi/4; ST.beam((-.35,.44,s*.5),(-.35+.42*math.cos(q),.44+.42*math.sin(q),s*.5),.028,.028,'wood',WOODD,seg=1)
        ST.lathe([(1e-3,-.07),(.06,-.07),(.06,.07),(1e-3,.07)],(-.35,.44,s*.5),8,'iron',R=rotX(math.pi/2))
    for i in range(3): bush((-.4+.4*i,.82,.0),.24,36,flower=i+1)
    pop(); BLOCK.append(('r',x,z,2.4,1.2,a))
cart(21.0,-9.4,Q,1.75)
# drawbridge frame (fixed part)
for z in(-1.35,2.55):
    ST.beam((-5.35,Q,z),(-5.35,Q+3.7,z),.30,.30,'wood',WOODD,ch=.03); ST.beam((-6.6,Q,z),(-5.45,Q+2.2,z),.16,.18,'wood',WOODD,ch=.02); BLOCK.append(('c',-5.35,z,.3)); BLOCK.append(('c',-6.4,z,.3))
ST.beam((-5.35,Q+3.75,-1.65),(-5.35,Q+3.75,2.85),.30,.30,'wood',WOODD,ch=.03); ST.box((-.86,Q-.1,.6),(.36,.24,3.5),'ashlar',(1.2,1.15,1.1),ch=.03)
ANCH['bridge']=dict(hinge=[-5.05,Q-.02,.6],top=[-5.35,Q+3.95,.6],len=4.25)
# ferry hut
house('ferry',32.6,2.4,-math.pi/2,2.6,2.4,1,g=G['ferry'],wall='#b9a184',shut='#3f7f95',door=-.35,crestk='oar',board=True,quoin=False,chim=0,pitch=.8,cols=2,sidew=(1,0),winw=.6,winh=.8,fh=2.45)
# ---- island
IX,IZ=58.,32.
def isl_h(x,z):
    dx,dz=x-IX,z-IZ; a=np.arctan2(dz,dx); R=10.2+1.3*np.sin(a*3+1)+.8*np.sin(a*5+2)+.5*np.sin(a*9); r=np.hypot(dx,dz)/R
    n=.32*np.sin(x*1.9+z*.7)+.26*np.sin(z*2.3-x*1.1)+.18*np.sin(x*4.1)*np.sin(z*3.7)
    h=np.where(r<1,3.0*(1-np.clip(r,0,1)**3.2)-.2,-(r-1)*9-.2)+n*np.clip((r-.45)*2.2,0,1)*np.clip(1.4-r,0,1)
    top=2.55; f=np.clip((.62-r)/.10,0,1); f=f*f*(3-2*f); h=h*(1-f)+top*f
    d=np.clip((3.6-np.hypot(x-57.3,z-37.9))/1.4,0,1); d=d*d*(3-2*d); h=np.maximum(h,h*(1-d)+top*d)   # level ground at the keeper's door
    # path from the dock
    t=np.clip((x-48.6)/6.0,0,1); ph=PIER+(top-PIER)*t; w=np.clip((1.75-np.abs(z-31.2))/.6,0,1)*np.clip((55.2-x)/1.0,0,1)*np.clip((x-47.6)/.5,0,1); return h*(1-w)+ph*w
g=np.linspace(-15,15,76); X,Z=np.meshgrid(IX+g,IZ+g); Y=isl_h(X,Z); P=np.stack([X,Y,Z],-1); e=.05
Nn=norm(np.stack([-(isl_h(X+e,Z)-isl_h(X-e,Z))/(2*e),np.ones_like(X),-(isl_h(X,Z+e)-isl_h(X,Z-e))/(2*e)],-1)); f=[]
for j in range(75):
    for i in range(75):
        a=j*76+i
        if P[j:j+2,i:i+2,1].max()>-1.6: f+=[(a,a+76,a+1),(a+1,a+76,a+77)]
ob=8
for j0 in range(0,75,15):
    for i0 in range(0,75,15):
        ff=[]; idx=lambda j,i:(j-j0)*16+(i-i0)
        for j in range(j0,j0+15):
            for i in range(i0,i0+15):
                if P[j:j+2,i:i+2,1].max()>-1.6: a=idx(j,i); ff+=[(a,a+16,a+1),(a+1,a+16,a+17)]
        if ff: 
            pp=P[j0:j0+16,i0:i0+16].reshape(-1,3); wet=np.clip((pp[:,1]-.1)/.7,0,1)[:,None]; gr=np.clip((Nn[j0:j0+16,i0:i0+16].reshape(-1,3)[:,1]-.85)*8,0,1)[:,None]*np.clip((pp[:,1]-1.6)*2,0,1)[:,None]
            ST.add(pp,Nn[j0:j0+16,i0:i0+16].reshape(-1,3),pp[:,[0,2]]/4,ff,'rock',(np.array([.5,.55,.5])*(1-wet)+np.array([1.15,1.12,1.05])*wet)*(1-gr)+np.array([.62,.85,.50])*gr)
q=np.random.default_rng(77)
def rock(c,r,sq=.7,seed=0,tint=(1,1,1),sub=2):
    v,ff=ico(sub); s=q.random(3)*9; d=1+.22*np.sin(v@np.array([2.1,1.3,1.7])*1.6+s[0])+.13*np.sin(v@np.array([-1.7,2.9,1.1])*2.3+s[1])+.06*np.sin(v@np.array([3.1,-1.3,4.1])*3+s[2]); 
    d=np.floor(d*9)/9*.35+d*.65; p=v*d[:,None]*[1,sq,1]*r; fn=norm(np.cross(p[ff[:,1]]-p[ff[:,0]],p[ff[:,2]]-p[ff[:,0]])); n=np.zeros_like(p); [np.add.at(n,ff[:,k],fn) for k in range(3)]
    ST.add(p+np.asarray(c,float),norm(n),p[:,[0,2]]/4+p[:,[1,1]]*.2,ff,'rock',tint)
for k in range(26):
    a=q.random()*6.283; R=10.4+1.6*q.random(); x,z=IX+R*math.cos(a),IZ+R*math.sin(a)
    if x<50 and abs(z-31.2)<3.2: continue
    rock((x,.1+.3*q.random(),z),.7+.9*q.random(),.65,tint=np.array([.85,.88,.85])*(.8+.3*q.random()))
for x0,z0,k in((-38,6.4,7),(35,6.4,8),(-5,-15,0)):
    for i in range(k): rock((x0+(1 if x0<0 else -1)*(-1.0)+q.normal()*1.2,.0+.3*q.random(),z0-2-i*1.5),.8+.8*q.random(),.6,tint=(.85,.88,.85))
# island dock + path
pier(46.4,49.0,29.6,32.8,G['island'],along='x')
for x in(46.5,48.9):
    for z in(29.5,32.9): ST.cyl((x,-2.4,z),(x,PIER+.5,z),.14,.12,10,'wood',WOODD,n=4,ch=.02); BLOCK.append(('c',x,z,.15))
for i in range(15):
    t=i/14; x=49.2+6.2*t; ST.box((x,float(isl_h(np.array(x),np.array(31.2)))+.02,31.2+.05*rng.normal()),(.40,.12,1.7+.15*rng.random()),'flag',np.array([1.2,1.15,1.1])*(.85+.3*rng.random()),R=rotY(.05*rng.normal()),ch=.03,seg=2,axis=2)
for i,(x,z) in enumerate(((50.4,32.5),(53.0,29.9),(55.6,32.9),(59.2,27.0))): y=float(isl_h(np.array(x),np.array(z))); pierlamp(x,z,y,G['island'],i*3); BLOCK.append(('c',x,z,.2))
floor(54.8,29.0,58.4,34.4,2.60,'flag',20)
# lighthouse
def lighthouse(x,z,y):
    push(t=(x,y,z)); g=G['light']; h=12.5; r0,r1=2.35,1.5; ys=np.linspace(0,h,22); W_=np.array([1.02,1.0,.96]); Rr=hexc('#c8564a')*1.05
    ST.lathe([(2.75,-.6),(2.75,.35),(2.62,.45),(2.4,.46)],(0,0,0),28,'ashlar',(1.1,1.08,1.02))
    for a,b,c in((0,3.3,W_),(3.3,5.4,Rr),(5.4,8.0,W_),(8.0,10.1,Rr),(10.1,12.5,W_)):
        n=max(2,int((b-a)/.55)); ST.lathe([(r0+(r1-r0)*t/h,t) for t in np.linspace(a,b,n+1)],(0,0,0),28,'plaster',c)
    ST.lathe([(1.5,h-.3),(2.05,h+.02),(2.25,h+.05),(2.25,h+.17),(1.0,h+.18)],(0,0,0),28,'ashlar',(1.2,1.17,1.1))
    t=np.linspace(0,2*np.pi,25)[:-1]
    for yy in(.62,1.05): ST.tube(np.stack([2.14*np.cos(t),h+.17+yy+0*t,2.14*np.sin(t)],1),.024,5,'iron',closed=True)
    for a in t: ST.cyl((2.14*math.cos(a),h+.17,2.14*math.sin(a)),(2.14*math.cos(a),h+1.22,2.14*math.sin(a)),.014,seg=5,lay='iron',caps=False)
    ST.lathe([(1.18,h+.17),(1.18,h+.62),(1.24,h+.66),(1.10,h+.68)],(0,0,0),16,'paint',(.95,.94,.9)); 
    for k in range(8): a=(k+.5)*math.pi/4; ST.beam((1.13*math.sin(a),h+.66,1.13*math.cos(a)),(1.13*math.sin(a),h+2.25,1.13*math.cos(a)),.06,.06,'iron')
    ST.lathe([(1.20,h+2.22),(1.42,h+2.25),(1.40,h+2.34),(1.0,h+2.72),(.42,h+3.0),(.16,h+3.06),(.14,h+3.2),(.21,h+3.32),(.14,h+3.45),(.03,h+3.5),(.02,h+4.3),(1e-3,h+4.35)],(0,0,0),20,'paint',hexc('#5f9a8c'))
    BU.lathe([(.05,h+.7),(.30,h+.8),(.44,h+1.05),(.48,h+1.42),(.44,h+1.8),(.30,h+2.05),(.05,h+2.12)],(0,0,0),14,'paint',(1,1,1),x=(g,14,2,0)); ANCH['beam']=T((0,h+1.42,0)).tolist()
    # west door and windows up the shaft
    for i,(yy,a) in enumerate(((3.9,-math.pi/2),(6.6,-math.pi/2+.5),(9.0,-math.pi/2),(6.6,.3),(3.9,.6),(9.0,math.pi-.4))): r=r0+(r1-r0)*yy/h; push(rotY(a),(r*math.sin(a),yy,r*math.cos(a))); ST.box((0,0,-.02),(.75,1.0,.2),'ashlar',(1.2,1.17,1.1),ch=.03); GL.append(dict(c=T((0,0,.09)),u=D((.25,0,0)),v=D((0,.36,0)),g=g,seed=rng.random(),w=.5,h=.72,order=2+i*2)); pbox((0,0,.095),(.03,.72,.02),'iron',IRON); pop()
    BLOCK.append(('c',x,z,3.0)); pop()
lighthouse(60.4,31.4,2.55)
house('light',58.2,38.4,-2.15,3.8,3.4,1,y0=2.55,g=G['light'],wall='#eee7da',shut='#c8564a',door=.0,crestk='light',boxes=2,chim=1,pitch=.95,cols=3,fh=2.5,winw=.62,winh=.95,quoin=True)
tree(53.4,37.2,2.35,3.4,1.5,21,(.5,.72,.5),lean=.16); barrel(56.0,28.2,2.55); crate(56.9,27.8,2.55,.7,.45,.5,.4); BLOCK.append(('r',56.4,28.0,1.9,1.1,0))
# ---- hill, background houses, headlands
def hill_h(x,z):
    d=np.clip((-30-z)/42,0,1); w=np.clip((-13-z)/46,0,1); e=np.clip((x+3)/6,0,1); b=(Q+w**.9*15)*(1-e)+(UP+d**.9*14)*e
    s=np.clip((np.abs(x)-52)/40,0,1); h=b*(1-.55*s)+1.1*np.sin(x*.11+1)*np.cos(z*.09)*np.clip((-26-z)/14,0,1)-.10+.9*np.clip((-13.6-z)/1.2,0,1)*(x<-5)
    # shore: beyond the quays the hill slides into the sea
    c=np.maximum(np.clip((x-34.6)/2.5,0,1)*np.clip((z+43)/12,0,1),np.clip((-37.6-x)/2.5,0,1)*np.clip((z+27)/12,0,1)); c=c*c*(3-2*c); return h*(1-c)-3.2*c+.5*np.sin(x*.9)*np.sin(z*.8)*c
def terrain(xs,zs,hf,lay,tint,b=14):
    for j0 in range(0,len(zs)-1,b):
        for i0 in range(0,len(xs)-1,b):
            xx=xs[i0:i0+b+1];zz=zs[j0:j0+b+1]; X,Z=np.meshgrid(xx,zz);Y=hf(X,Z); e=.3; n=norm(np.stack([-(hf(X+e,Z)-hf(X-e,Z))/(2*e),np.ones_like(X),-(hf(X,Z+e)-hf(X,Z-e))/(2*e)],-1)); w=len(xx); f=[]
            for j in range(len(zz)-1):
                for i in range(w-1): a=j*w+i; f+=[(a,a+w,a+1),(a+1,a+w,a+w+1)]
            P=np.stack([X,Y,Z],-1).reshape(-1,3); c=tint(P) if callable(tint) else tint; ST.add(P,n.reshape(-1,3),P[:,[0,2]]/6,f,lay,c)
hc=lambda P:np.array([1.0,1.15,.95])*(.75+.35*np.sin(P[:,:1]*.7+P[:,2:]*.5)*.5+.12)
sh_t=lambda P:(lambda k:hc(P)*k+np.array([[1.2,1.2,1.25]])*(1-k))(np.clip((P[:,1:2]-.2-.4*np.sin(P[:,:1]))/1.6,0,1)); terrain(np.linspace(-95,-5,50),np.linspace(-70,-13.6,34),hill_h,'grass',sh_t); terrain(np.linspace(-5,100,54),np.linspace(-74,-30,28),hill_h,'grass',sh_t)
patch((-38,Q-3,-5),(0,0,0.001),(0,.01,0),'ashlar') if False else None
def lump(v,ff,ph,k=1.):
    w=np.random.default_rng(int(abs(ph)*1000)%99991); C=norm(w.standard_normal((26,3))); d=.72+.42*k*np.max(np.clip(1-np.linalg.norm(v[:,None]-C[None],axis=2)/.62,0,1)**.7,axis=1)+.05*np.sin(v@np.array([17.,-13,11]))
    p=v*d[:,None]*[1,.88,1]; fn=np.cross(p[ff[:,1]]-p[ff[:,0]],p[ff[:,2]]-p[ff[:,0]]); n=np.zeros_like(p); [np.add.at(n,ff[:,j],fn) for j in range(3)]; return p,norm(norm(n)+.25*norm(w.standard_normal(v.shape)))
def bgtree(x,z,s):
    y=float(hill_h(np.array(x),np.array(z))); v,ff=ico(2); ph=q.random()*9; o=ST.newobj()
    for c,r in(((0,1.5,0),1.0),((.6,1.1,.2),.75),((-.55,1.15,-.2),.8)):
        p,n=lump(v,ff,ph+c[0]*9); p=p*r*s; ST.add(p+[x+c[0]*s,y+c[1]*s,z+c[2]*s],n,p[:,[0,1]]/1.2,ff,'grass',np.array([.75,1.05,.7])*(.6+.3*q.random())*(.45+.75*np.clip(p[:,1:2]/(r*s)*.5+.5,0,1)),obj=o)
    ST.cyl((x,y-.3,z),(x,y+1.*s,z),.13*s,seg=6,tint=WOODD,obj=o)
wc=['#e9dcc4','#dfe3df','#f0d2c0','#cfd8c8','#e6d3a6','#d9c8b2','#e2c4b4','#d5dde2','#f3dfae']
def bghouse(x,z,rot,W,De,fl):
    y=float(hill_h(np.array(x),np.array(z))); push(rotY(rot),(x,y-.2,z)); H=fl*2.6; wall=hexc(wc[int(q.integers(9))]); fg=q.random()<.45; hw=W/2; o=ST.newobj()
    ST.box((0,(H-3)/2,-De/2),(W,H+3,De),'plaster',wall,ch=.02,seg=3,axis=0); gab=W if fg else De; rise=gab/2*.9; ct=hexc('#ffffff')*(.7+.4*q.random())
    if fg:
        for zz in(0.,-De): ST.add([(-hw,H,zz),(hw,H,zz),(0,H+rise,zz)],np.tile((0,0,1. if zz==0 else -1.),(3,1)),np.array([(-hw,0),(hw,0),(0,rise)])/4,[(0,1,2)],'plaster',wall)
    else:
        for xx in(-hw,hw): ST.add([(xx,H,0),(xx,H,-De),(xx,H+rise,-De/2)],np.tile((np.sign(xx),0,0),(3,1)),np.array([(0,0),(De,0),(De/2,rise)])/4,[(0,1,2)],'plaster',wall)
    sl=math.hypot(gab/2,rise)+.35
    for s in(1,-1):
        dn=norm([s*gab/2,-rise,0]) if fg else norm([0,-rise,s*gab/2]); r=np.array([0,H+rise+.06,-De/2]); ax=np.array([0,0,1.]) if fg else np.array([1.,0,0]); L=(De if fg else W)+.5; n=np.cross(ax,dn); n=n if n[1]>0 else -n; B=np.stack([ax,n,np.cross(ax,n)],1)
        c=r+dn*sl/2; ST.box(c,(L,.12,sl),'tile',ct,R=B,ch=.02,seg=3)
    ST.box((hw*.4,H+rise*.8,-De*.6),(.55,rise+.8,.5),'ashlar',(1,.9,.85),ch=.02)
    n=max(2,round(W/1.8)); lit=q.random()
    for f in range(fl):
        for i in range(n):
            cx=-hw+W*(i+.5)/n; cy=f*2.6+1.5; ST.box((cx,cy,0.0),(.92,1.28,.10),'paint',(.9,.88,.82),ch=.01,seg=1); gg=G['bg'] if q.random()<.34 else (G['town1'] if x<0 else G['town2']); GL.append(dict(c=T((cx,cy,.055)),u=D((.37,0,0)),v=D((0,.55,0)),g=gg,seed=q.random(),w=.74,h=1.1,order=int(q.integers(20)))); pbox((cx,cy,.06),(.03,1.1,.02),'paint',(.9,.88,.82)); pbox((cx,cy+.1,.06),(.74,.03,.02),'paint',(.9,.88,.82))
            sh=hexc(['#4f7f86','#7a5a86','#a4553d','#5c8a70'][int(q.integers(4))])
            if q.random()<.7:
                for s in(-1,1): ST.box((cx+s*.70,cy,.03),(.42,1.2,.05),'paint',sh,ch=.01,seg=1)
    pop()
for row,(z,ys) in enumerate(((-17.5,(-35,-9.5)),(-25,(-40,-8)),(-33.5,(-44,-7)),(-43,(-46,-9)))):
    x=ys[0]
    while x<ys[1]: w=4.6+1.8*q.random(); (bghouse(x+w/2,z-q.random()*1.6,q.normal()*.10,w,5+q.random(),2 if q.random()<.6 else 3) if q.random()<.86 else bgtree(x+w/2,z,1.5+q.random())); x+=w+.5+1.6*q.random()
for row,(z,ys) in enumerate(((-33.5,(0,38)),(-41,(-3,44)),(-50,(-2,48)))):
    x=ys[0]
    while x<ys[1]: w=4.6+1.8*q.random(); (bghouse(x+w/2,z-q.random()*1.6,q.normal()*.10,w,5+q.random(),2 if q.random()<.6 else 3) if q.random()<.86 else bgtree(x+w/2,z,1.5+q.random())); x+=w+.5+1.6*q.random()
for k in range(70):
    x=q.uniform(-90,95); z=q.uniform(-70,-47) if abs(x)<50 else q.uniform(-66,-18); 
    if -5<x<38 and z>-52: continue
    bgtree(x,z,1.5+1.6*q.random())
def head(cx,cz,rx,rz,hh,seed):
    s=np.random.default_rng(seed); ph=s.random(6)*6
    hf=lambda X,Z:(lambda r:np.where(r<1,hh*(1-r**2.2)**.8,-(r-1)*14)*(1+.18*np.sin(X*.13+ph[0])*np.cos(Z*.11+ph[1]))+.6*np.sin(X*.45+ph[2])*np.sin(Z*.5+ph[3])*(r<1.05)-.4)(np.hypot((X-cx)/rx,(Z-cz)/rz)*(1+.10*np.sin(np.arctan2(Z-cz,X-cx)*5+ph[4])))
    tint=lambda P:(lambda k:np.array([[.8,1.0,.8]])*k+np.array([[1.15,1.15,1.2]])*(1-k))(np.clip((P[:,1:2]-.4+.5*np.sin(P[:,:1]*.6))/2.6,0,1)); terrain(np.linspace(cx-rx*1.15,cx+rx*1.15,45),np.linspace(cz-rz*1.15,cz+rz*1.15,45),hf,'grass',tint,11)
    for k in range(34):
        a=s.random()*6.28; r=s.random()**.6*.8; x,z=cx+rx*r*math.cos(a),cz+rz*r*math.sin(a); y=float(hf(np.array(x),np.array(z)))
        if y<1.5: continue
        v,ff=ico(2); p,n=lump(v,ff,s.random()*90); p=p*(1.6+1.5*s.random()); ST.add(p+[x,y+1.2,z],n,p[:,:2]/2,ff,'grass',np.array([.6,.85,.58])*(.4+.7*np.clip(v[:,1:2]*.5+.5,0,1)))
head(-78,16,38,24,10,1); head(104,-4,34,24,12,2)
# ---- walk areas (x0,z0,x1,z1,y0[,y1 along z or x])
WALK+=[(-37.4,-4.9,-5.3,5.3,Q,Q,'z'),(-18.4,-12.4,-16.7,-4.9,Q,Q,'z'),(-21.3,5.0,-18.7,24.6,PIER,PIER,'z'),(-23.9,24.3,-16.1,28.1,PIER,PIER,'z'),(-.7,-4.9,34.4,5.3,Q,Q,'z'),(5.3,-14,21.7,-4.9,Q,Q,'z'),(11.2,-14.3,15.8,-8.3,UP,Q,'z'),(-.4,-20.2,34.4,-14.1,UP,UP,'z'),(27.0,5.0,29.4,18.1,PIER,PIER,'z'),(46.6,29.8,49.2,32.6,PIER,PIER,'z'),(48.8,30.3,55.0,32.1,PIER,2.6,'x'),(54.8,28.6,58.4,35.6,2.6,2.6,'z')]
WALK+=[(-5.4,-.9,-.6,2.1,Q,Q,'b')]   # bridge deck: opens with the drawbridge
if __name__=='__main__':
    a=ST.arrays(); l=LF.arrays(); b=BU.arrays(); print('static verts',len(a['P']),'tris',len(a['F']),'| leaves',len(l['F']),'| bulbs',len(b['F']),'| patches',len(LM),'| glass',len(GL),'| lamps',len(LAMPS),'| objs',ST.nobj)
    pickle.dump(dict(ST=a,LF=l,BU=b,LM=LM,GL=GL,LAMPS=LAMPS,ANCH=ANCH,WALK=WALK,BLOCK=BLOCK,G=G),open(WD+'/world.pkl','wb'))
