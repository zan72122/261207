"""Small things carried by hand: 7 parcels, the princess's lantern, 9 house marks, the paper-lantern boat, 7 thank-you ornaments.
Run: python tools/gen_items.py   -> assets/items.bin
aX.w = surface kind read by src/items.js: 0 textured layer, 1 metal (aCol=F0), 2 lens glass, 3 pearl, 4 petal/leaf, 5 fish skin,
6 porous matte, 7 knit (uv in stitches, aCol.a=stripe pattern), 8 woven cloth (uv metres, aCol.a=0 plain 1 gingham 2 stripes), 9 lamp paper, 10 enamel, 11 bread crust"""
import numpy as np, math, os, ast, sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from geo import *
import meshpack
HERE=os.path.dirname(os.path.abspath(__file__))
# crest() and smooth() are taken from gen_world.py without running the town build
_src=open(HERE+'/gen_world.py').read()
exec('\n'.join(ast.get_source_segment(_src,n) for n in ast.parse(_src).body if isinstance(n,ast.FunctionDef) and n.name in('crest','smooth')))
METAL,LENS,PEARL,PETAL,FISH,MATTE,KNIT,CLOTH,PAPER,ENAMEL,CRUST=1,2,3,4,5,6,7,8,9,10,11
def lin(h): return hexc(h)**2.2
def K(k,em=0,g=0,sway=0): return (em,g,sway,k)
rs=np.random.default_rng(21)
TAU=2*np.pi
BRASS=np.array([.86,.58,.24]); SILVER=np.array([.80,.83,.88]); DBRASS=BRASS*np.array([.55,.5,.45])

def surf(M,P,col,kind,uv=None,pat=0,x=None):
    """grid surface (nu,nv,3) with smooth welded normals; col = rgb or (nu,nv,3)"""
    P=np.asarray(P,float); nu,nv=P.shape[:2]; p=P.reshape(-1,3)
    i=np.arange(nu*nv).reshape(nu,nv); a,b,c,d=i[:-1,:-1].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel(),i[:-1,1:].ravel()
    f=np.concatenate([np.stack([a,b,c],1),np.stack([a,c,d],1)]); fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]); ar=np.linalg.norm(fn,axis=1); f=f[ar>1e-12]; fn=fn[ar>1e-12]
    m=p.mean(0); vol=((p[f[:,0]]-m)*fn).sum()
    if vol<0 and kind!=PETAL: f=f[:,::-1]; fn=-fn
    _,w=np.unique(np.round(p,6),axis=0,return_inverse=True); w=w.ravel(); acc=np.zeros((w.max()+1,3))
    for k in range(3): np.add.at(acc,w[f[:,k]],fn)
    n=norm(acc)[w]
    if uv is None: uv=np.stack(np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv),indexing='ij'),-1)
    col=np.broadcast_to(np.asarray(col,float),(nu,nv,3)).reshape(-1,3); X=np.tile(K(kind),(nu*nv,1)).astype(float) if x is None else np.broadcast_to(np.asarray(x,float),(nu*nv,4))
    k=len(M.C); M.add(p,n,np.asarray(uv,float).reshape(-1,2),f,pat,(1,1,1),X); M.C[k][:,:3]=col; uvr=np.asarray(uv,float).reshape(-1,2); M.UV[k]=uvr
    return k
def recol(M,k0,fn):
    for k in range(k0,len(M.C)): M.C[k][:,:3]=fn(M.P[k],M.N[k],M.C[k][:,:3])
def blob(M,c,r,col,kind,su=14,sv=8,R=None):
    a=np.linspace(0,TAU,su+1); b=np.linspace(0,np.pi,sv+1); A,B=np.meshgrid(a,b,indexing='ij'); r=np.broadcast_to(np.asarray(r,float),3)
    P=np.stack([r[0]*np.sin(B)*np.sin(A),-r[1]*np.cos(B),r[2]*np.sin(B)*np.cos(A)],-1)
    if R is not None: P=P@np.asarray(R).T
    return surf(M,P+np.asarray(c,float),col,kind)
def ring(rx,rz,y,n): a=np.linspace(0,TAU,n+1)[:-1]; return np.stack([rx*np.sin(a),np.full(n,y),rz*np.cos(a)],1)

# ---------------------------------------------------------------- basket: real over-under weave
def basket(M,rx,rz,h,y0,flare=1.18,rows=8,stakes=22,c=(.40,.225,.085)):
    c=np.array(c); r0=.78
    def rad(t): return r0+(1-r0)*math.sin(min(1,t*1.25)*math.pi/2)*1.0+(flare-1)*t*t
    # lining keeps the inside dark, so no gaps show
    t=np.linspace(0,1,7); a=np.linspace(0,TAU,33); A,TT=np.meshgrid(a,t,indexing='ij'); q=np.vectorize(rad)(TT); 
    surf(M,np.stack([(rx*q-.007)*np.sin(A),y0+h*TT,(rz*q-.007)*np.cos(A)],-1),c*.22,MATTE)
    surf(M,np.stack([rx*.8*A*0+rx*.79*np.sin(A)*TT,y0+.004+0*TT,rz*.79*np.cos(A)*TT],-1),c*.4,MATTE)
    th=h/rows
    for k in range(rows):
        tt=(k+.5)/rows; n=stakes*3; a=np.linspace(0,TAU,n+1)[:-1]; off=.0055*np.cos(a*stakes/2+math.pi*k); q=rad(tt); col=c*(.85+.35*rs.random())*np.array([1,.96+.08*rs.random(),.95])
        k0=len(M.C); M.tube(np.stack([(rx*q+off)*np.sin(a),np.full(n,y0+h*tt),(rz*q+off)*np.cos(a)],1),.0052,4,0,col,closed=True,x=K(MATTE),flat=th/.0104*1.02)
        v=np.repeat(np.concatenate([off,off[:1]]),5)/.0055; M.C[k0][:,:3]*=(.62+.38*(v*.5+.5))[:,None]
    for i in range(stakes):
        a=TAU*(i+0)/stakes; pts=[[ (rx*rad(t))*math.sin(a),y0+h*t,(rz*rad(t))*math.cos(a)] for t in(0,.35,.7,1.)]; M.tube(pts,.0042,4,0,c*.8,x=K(MATTE))
    for y,r,s in((y0+h,.0095,rad(1)),(y0+.004,.0085,rad(0))):
        n=72; a=np.linspace(0,TAU,n+1)[:-1]
        for ph in(0,math.pi): M.tube(np.stack([(rx*s+.62*r*np.cos(a*16+ph))*np.sin(a),y+.62*r*np.sin(a*16+ph),(rz*s+.62*r*np.cos(a*16+ph))*np.cos(a)],1),r*.72,5,0,c*(1.15 if ph else .95),closed=True,x=K(MATTE))
    return rad(1)
def handle_side(M,rx,rz,y,s,c=(.40,.225,.085)):
    for sg in(-1,1):
        a=np.linspace(-.55,.55,15); p=np.stack([sg*(rx*s+.004+.035*np.cos(a/.55*math.pi/2)*.75),y-.012+.040*np.cos(a/.55*math.pi/2),rz*s*np.sin(a)*1.0],1); u=np.linspace(0,1,15)*TAU*4
        for ph in(0,math.pi): M.tube(p+np.stack([.0045*np.cos(u+ph),.0045*np.sin(u+ph),0*u],1),.0058,5,0,np.array(c)*1.05,x=K(MATTE))
def cloth_in(M,rx,rz,yr,s,col,pat,depth=.03,hang=.055,corners=5,seed=0,nu=80,scale=1.):
    """cloth lining: sags inside, goes over the rim, hangs outside in soft points"""
    a=np.linspace(0,TAU,nu+1); v=np.linspace(0,1,15); A,Vv=np.meshgrid(a,v,indexing='ij'); ph=seed*1.7
    L=hang*(.55+.45*np.cos(A*corners+ph)**2*1.1)+.006*np.sin(3*A+ph*2); rr=np.empty_like(A); yy=np.empty_like(A)
    m=.72; q=np.clip(Vv/m,0,1); rr[:]=q*(1-.010/rx); yy[:]=yr+.019-depth*(1-q**2.6)+.006*np.sin(A*7+ph)*q*(1-q)*4
    o=np.clip((Vv-m)/(1-m),0,1); arc=np.clip(o*3,0,1)*math.pi/2; bump=.0165/rx
    rr=np.where(Vv>m,1-.010/rx+bump*1.9*np.sin(arc)+.10*o*o*(.6+.5*np.sin(A*corners*2+ph*2+1.1)),rr); yy=np.where(Vv>m,yr+.019-.012*(1-np.cos(arc))-np.clip(o-.33,0,1)/.67*L,yy)
    P=np.stack([rx*s*rr*np.sin(A),yy,rz*s*rr*np.cos(A)],-1); ds=np.concatenate([np.zeros((nu+1,1)),np.cumsum(np.linalg.norm(np.diff(P,axis=1),axis=2),1)],1)
    uv=np.stack([ds*np.sin(A),ds*np.cos(A)],-1)*scale
    ao=np.where(Vv<m,.55+.45*q**3,1.)[...,None]
    surf(M,P,np.array(col)*ao,CLOTH,uv,pat)

# ---------------------------------------------------------------- P1 fish basket
def fish(M,L=.27,back='#2f5f86',bend=.0,seed=0):
    """lies along +x (nose), flank faces +z, back is +y"""
    u=np.linspace(0,1,23); w=np.linspace(0,TAU,17); U_,W_=np.meshgrid(u,w,indexing='ij')
    hh=.155*L*1.12*(np.sin(np.pi*np.clip(u,0,1)**.62)**.80*.94+.13*u)+.0008; hh[0]=.0006; ww=hh*(.62-.15*u); x=L*(.42-.80*u); yb=bend*(u-.4)**2*L
    cy=np.sin(W_)*hh[:,None]; cz=np.cos(W_)*np.abs(np.cos(W_))**.15*ww[:,None]; P=np.stack([x[:,None]+0*W_,cy+yb[:,None]*0,cz+yb[:,None]],-1)
    s=np.sin(W_); t=np.clip((s+.02)/.42,0,1)[...,None]; t=t*t*(3-2*t); lo=np.array([.80,.86,.90]); hi=lin(back)*1.3; col=lo*(1-t)+hi*t; band=np.exp(-((s-.10)/.10)**2)[...,None]; col=col*(1-.35*band)+np.array([.55,.80,.92])*.35*band
    head=(U_<.24)[...,None]; col=np.where(head,col*np.array([.88,.90,.92]),col)
    surf(M,P,col,FISH,np.stack([U_*L/.0125,W_/TAU*22],-1)*1.,0)
    fc=lin(back)*1.0+np.array([.10,.13,.15]); zt=bend*.36*L
    tail=np.array([(-.345,.030),(-.40,.075),(-.505,.150),(-.475,.055),(-.452,.0),(-.475,-.055),(-.505,-.150),(-.40,-.075),(-.345,-.030)])*L; M.push(t=(0,0,zt)); M.prism(tail,.006,0,fc,bev=.002,x=K(FISH)); 
    for sg in(-1,1):
        for q in(.35,.6,.85): M.tube([(-.36*L,sg*.02*L,.0032),(-(.36+.11*q)*L,sg*(.02+.105*q)*L,.0032)],.0011,3,0,fc*1.7,x=K(FISH))
    M.pop()
    dz=bend*.02*L; M.push(t=(0,0,dz)); dorsal=np.array([(.10,.135),(.06,.212),(.00,.215),(-.07,.18),(-.14,.135),(-.12,.105),(.08,.12)])*L; M.prism(dorsal,.0045,0,fc,bev=.0015,x=K(FISH)); M.prism(np.array([(-.10,-.11),(-.17,-.165),(-.20,-.14),(-.21,-.085)])*L,.0045,0,fc,bev=.0015,x=K(FISH)); M.prism(np.array([(.10,-.14),(.03,-.205),(.0,-.18),(.03,-.13)])*L,.0045,0,fc,bev=.0015,x=K(FISH)); M.pop()
    for sg in(-1,1):   # eye, gill cover, side fin, mouth
        i=np.interp(.115,u,ww); e=np.array([L*(.42-.80*.115),.018*L,sg*i*.86]); zo=lambda q:bend*(q-.4)**2*L; e[2]+=zo(.115)
        blob(M,e,(.036*L,.036*L,.018*L),(.95,.90,.70),ENAMEL,12,6); blob(M,e+[0,0,sg*.0075*L],(.0225*L,.0225*L,.0145*L),(.006,.007,.010),ENAMEL,10,6); blob(M,e+[.007*L,.009*L,sg*.0205*L],(.0065*L,)*3,(2.2,2.2,2.2),MATTE,6,4)
        g=np.linspace(-1.15,1.15,10); ug=.235-.05*np.cos(g)*-1; hx=np.interp(ug,u,hh); wx=np.interp(ug,u,ww); sy=.72*np.sin(g); M.tube(np.stack([L*(.42-.80*ug),sy*hx,sg*wx*np.sqrt(np.maximum(1-sy**2,0))*1.02+zo(ug)],1),.0042*L,4,0,(.16,.22,.28),x=K(FISH))
        M.push(rotY(sg*-.42)@rotZ(-.25),(L*.185,-.035*L,sg*np.interp(.3,u,ww)*.97+zo(.3))); M.prism(np.array([(.0,.018),(-.05,.04),(-.115,.022),(-.12,-.02),(-.05,-.028),(0,-.012)])*L,.0035,0,fc*1.1,bev=.001,x=K(FISH)); M.pop()
        M.tube([(L*.418,-.006*L,zo(0)),(L*.385,-.018*L,sg*np.interp(.045,u,ww)*.95+zo(.045)),(L*.352,-.022*L,sg*np.interp(.085,u,ww)*.97+zo(.085))],.0032*L,4,0,(.10,.09,.12),x=K(MATTE))
def P1(M):
    rx,rz,h,y0=.170,.120,.115,-.095; s=basket(M,rx,rz,h,y0,1.12,7,22); y=y0+h; handle_side(M,rx,rz,y,s)
    cloth_in(M,rx,rz,y,s,lin('#3f6fa8'),2,.024,.062,5,1)
    # heads up and to the right, tails to the left: a heap that reads as fish from the front and from above
    for (px,py,pz,ry,rz_,rx_,L,b,bk) in((-.005,.042,-.052,.10,.34,-.42,.285,.25,'#2f5f86'),(.012,.047,.010,-.10,.16,-.62,.300,.35,'#2c6a78'),(-.010,.050,.066,.05,-.10,-.80,.270,.45,'#38578c'),(.030,.092,-.018,.34,.42,-.62,.265,.30,'#2f5f86'),(-.012,.088,.036,-.22,.06,-.86,.255,.30,'#3a6f8f')):
        M.push(rotY(ry)@rotZ(rz_)@rotX(rx_),(px,y+py-.012,pz)); fish(M,L,bk,b); M.pop()
# ---------------------------------------------------------------- P2 knitted muffler
def band(M,path,nrm,w,th,col,pat=1,row0=0.,wf=None,nv=20):
    """flat thick knitted strip along path; nrm = face normal per point. uv in stitches (7 mm) and rows (5.6 mm)"""
    p=np.asarray(path,float); n=len(p); t=norm(np.gradient(p,axis=0)); f=norm(np.asarray(nrm,float)-(np.asarray(nrm)*t).sum(1)[:,None]*t); sd=np.cross(t,f); d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))])
    a=np.linspace(0,TAU,nv+1); ca,sa=np.cos(a),np.sin(a); ex=np.sign(ca)*np.abs(ca)**.55; ey=np.sign(sa)*np.abs(sa)**.8; W=np.full(n,w) if wf is None else w*wf(np.linspace(0,1,n))
    rib=1+.10*np.cos(ex*w/2/.0175*np.pi)   # soft lengthwise ribs in the silhouette
    P=p[:,None]+sd[:,None]*(ex[None,:,None]*W[:,None,None]/2)+f[:,None]*(ey*rib)[None,:,None]*th/2
    per=np.concatenate([[0],np.cumsum(np.hypot(np.diff(ex)*w/2,np.diff(ey)*th/2))]); uv=np.stack([np.broadcast_to(per/.0125,(n,nv+1)),np.broadcast_to((d/.0105+row0)[:,None],(n,nv+1))],-1)
    ao=(.72+.28*np.clip(ey+.4,0,1))[None,:,None]; k=surf(M,P,np.array(col)*ao,KNIT,uv,pat)
    if np.cross(P[1,0]-P[0,0],P[0,1]-P[0,0])@M.N[k][0]<0: pass
    for e in(0,n-1):   # closed ends
        c=P[e].mean(0); q=np.stack([np.broadcast_to(c,(nv+1,3)),P[e]],0); surf(M,q,np.array(col)*.7,KNIT,np.stack([uv[e]*0,uv[e]],0),pat)
    return p,sd,f
def P2(M):
    rose=lin('#d63c30'); cream=np.array([.80,.70,.54])
    n=72; a=np.linspace(0,TAU,n+1)+.38
    for (rx,rz,y,tx,tz,w,ph,r0) in((.158,.118,.000,.05,-.06,.100,.0,0),(.140,.104,.052,-.10,.07,.092,.5,9)):
        r=1+.035*np.sin(a*3+ph)+.02*np.sin(a*5+2*ph); p=np.stack([rx*r*np.sin(a),y+tx*rx*np.sin(a)*1.2+tz*rz*np.cos(a)+.008*np.sin(a*2+ph),rz*r*np.cos(a)],1); nn=np.stack([np.sin(a)/rx,.38+0*a,np.cos(a)/rz],1)*np.array([.1,1,.1]); band(M,p,nn,w,.042,rose,1,r0)
    # knot: a short band looping over the front, then two tails
    a=np.linspace(-.35,np.pi*2-.35,40); c=np.array([.045,.022,.112]); band(M,np.stack([c[0]+.004*np.sin(a),c[1]+.066*np.cos(a),c[2]+.040*np.sin(a)],1),np.stack([0*a,np.cos(a),np.sin(a)*1.4],1),.078,.032,rose,0,0)
    for sx,ln,ph,z0,lean in((.012,.235,0.,.142,-.20),(.088,.200,1.3,.132,.16)):
        t=np.linspace(0,1,34); p=np.stack([sx+lean*t*ln+.006*np.sin(t*5+ph),.012-ln*t,z0+.016*np.sin(t*4.2+ph)*t+.012*np.sin(t*np.pi)],1); q,sd,f=band(M,p,np.stack([.10*np.sin(t*4+ph),.1+0*t,1+0*t],1),.090,.026,rose,2,0,lambda u:.80+.20*np.clip(u*2.4,0,1))
        for i in range(9):    # fringe: twisted pairs tied at the hem
            x=(i/8-.5)*.080; b=q[-1]+sd[-1]*x; l=.052+.010*rs.random(); d=norm(q[-1]-q[-2]); cw=.006*(rs.random()-.5); cc=cream if i%2 else cream*.9
            blob(M,b+d*.004,(.0068,.0075,.0068),cc,MATTE,7,5)
            for sg in(-1,1): u=np.linspace(0,1,7)[:,None]; w=u[:,0]*TAU*1.6+(0 if sg>0 else np.pi); M.tube(b+d*(.004+l*u)+sd[-1]*(.0026*np.cos(w)+cw*u[:,0]**2*2)[:,None]+f[-1]*(.0026*np.sin(w))[:,None],.0030,4,0,cc,x=K(MATTE),rf=lambda v:1-.35*v)
# ---------------------------------------------------------------- P3 bread
def loaf(M,kind,c,R,r,L=.3,seed=0):
    q=np.random.default_rng(seed); ph=q.random(8)*6
    if kind=='round':
        nu,nv=48,24; a=np.linspace(0,TAU,nu+1); b=np.linspace(0,np.pi,nv+1); A,B=np.meshgrid(a,b,indexing='ij'); d=np.stack([np.sin(B)*np.sin(A),-np.cos(B),np.sin(B)*np.cos(A)],-1); X,Y,Z=d[...,0],d[...,1],d[...,2]
        rr=1+.025*np.sin(3*A+ph[0])*np.sin(B)+.015*np.sin(5*X+ph[1])*np.sin(4*Z+ph[2]); 
        cut=np.maximum(np.exp(-(X/.085)**2)*np.clip((.78-np.abs(Z))/.12,0,1),np.exp(-(Z/.085)**2)*np.clip((.78-np.abs(X))/.12,0,1))*np.clip((Y-.1)/.25,0,1); lip=np.maximum(np.exp(-((np.abs(X)-.17)/.07)**2)*np.clip((.72-np.abs(Z))/.1,0,1),np.exp(-((np.abs(Z)-.17)/.07)**2)*np.clip((.72-np.abs(X))/.1,0,1))*np.clip((Y-.1)/.25,0,1)*(1-cut)
        rr=rr-.075*cut+.035*lip; P=d*rr[...,None]*np.array([r,r*.70,r])
    else:
        nu,nv=46,18; u=np.linspace(0,1,nu+1); w=np.linspace(0,TAU,nv+1); A,W=np.meshgrid(u,w,indexing='ij'); pr=np.clip(np.sin(np.pi*np.clip(u,1e-4,1-1e-4))**.33,.02,1); Y=np.sin(W); X=A*2-1
        s=A*5.2+np.cos(W)*.34; fr=np.abs((s%1)-.5); cut=np.exp(-((fr-.0)/.13)**2)*np.clip((Y-.25)/.3,0,1)*np.clip(pr[:,None]*3-2,0,1); lip=np.exp(-((fr-.26)/.10)**2)*np.clip((Y-.2)/.3,0,1); rr=1-.13*cut+.07*lip+.02*np.sin(A*9+ph[0]); P=np.stack([(A-.5)*L,r*pr[:,None]*rr*Y*.9,r*pr[:,None]*rr*np.cos(W)],-1); P[...,1]+=.02*L*(1-X**2)
    gold=lin('#c9833a'); dark=lin('#8a4a1c'); pale=lin('#f3dcaa'); under=lin('#b77a3c')
    t=np.clip(Y*.5+.5,0,1)[...,None]; col=under*(1-t)+gold*t; col=col+(dark-col)*np.clip(lip*.9+.35*np.clip(Y-.55,0,1)*2,0,.8)[...,None]; col=col+(pale-col)*np.clip(cut*1.25,0,1)[...,None]
    surf(M,P@np.asarray(R).T+np.asarray(c,float),col,CRUST,np.stack([A*8,(B if kind=='round' else W)*3],-1),0)
def P3(M):
    rx,rz,h,y0=.175,.125,.085,-.085; s=basket(M,rx,rz,h,y0,1.16,5,22,(.46,.27,.11)); y=y0+h; handle_side(M,rx,rz,y,s,(.46,.27,.11)); cloth_in(M,rx,rz,y,s,lin('#cf3b34'),1,.030,.066,5,0)
    loaf(M,'long',(.020,y+.088,-.070),rotY(.05)@rotZ(.62),.036,.34,1); loaf(M,'long',(-.030,y+.080,-.030),rotY(-.12)@rotZ(.50)@rotX(.25),.036,.33,2)
    loaf(M,'round',(-.088,y+.040,.036),rotX(.30)@rotZ(.14)@rotY(.5),.074,seed=3); loaf(M,'round',(.078,y+.038,.044),rotX(.34)@rotZ(-.16)@rotY(.2),.076,seed=4); loaf(M,'round',(-.004,y+.066,.078),rotX(.62)@rotY(.78),.060,seed=5)
# ---------------------------------------------------------------- P4 brass gear, 18 teeth, 6 spokes
def P4(M):
    n=18; ro,rb,ri=.178,.152,.122; k=10; w=.044; prof=[]
    for i in range(n):
        for u,r in((0.0,rb),(.10,rb),(.18,rb+.004),(.27,ro-.004),(.32,ro),(.50,ro),(.68,ro),(.73,ro-.004),(.82,rb+.004),(.90,rb)): a=TAU*(i+u-.5)/n; prof.append((r*math.sin(a),r*math.cos(a)))
    p=np.array(prof); N=len(p); a=np.arctan2(p[:,0],p[:,1]); inn=np.stack([ri*np.sin(a),ri*np.cos(a)],1); clos=lambda q:np.concatenate([q,q[:1]])
    e=np.roll(p,-1,0)-np.roll(p,1,0); on=norm(np.stack([-e[:,1],e[:,0]],1)); on*=np.sign((on*p).sum(1))[:,None]; ch=.0032; pin=p-on*ch; innb=inn*(1+ch/ri)
    def strip(A,za,B,zb,c=1.,flat=None):
        A,B=clos(A),clos(B); P=np.stack([np.column_stack([A,np.full(N+1,za)]),np.column_stack([B,np.full(N+1,zb)])],0); surf(M,P,BRASS*c,METAL,np.stack([P[...,0],P[...,1]],-1)*20)
    for s in(1,-1):
        mid=inn*(1.115); mid2=inn*(1.135); strip(innb,s*w/2,mid,s*w/2); strip(mid,s*w/2,(mid+mid2)/2,s*(w/2-.0035),.6); strip((mid+mid2)/2,s*(w/2-.0035),mid2,s*w/2,.6); strip(mid2,s*w/2,pin,s*w/2); strip(pin,s*w/2,p,s*(w/2-ch),1.1); strip(inn,s*(w/2-ch),innb,s*w/2,1.1)
    # tooth flanks need hard edges: one quad per profile segment
    for i in range(N): j=(i+1)%N; q=np.array([[(*p[i],w/2-ch),(*p[i],-w/2+ch)],[(*p[j],w/2-ch),(*p[j],-w/2+ch)]]); surf(M,q,BRASS*(.62 if np.linalg.norm(p[i])<rb+.003 else .95),METAL,q[...,:2]*20)
    strip(inn,w/2-ch,inn,-w/2+ch,.7)
    M.push(rotX(math.pi/2))
    M.lathe([(.022,-.033),(.045,-.033),(.050,-.029),(.050,-.017),(.058,-.013),(.058,.013),(.050,.017),(.050,.029),(.045,.033),(.022,.033)],seg=30,lay=0,tint=BRASS,x=K(METAL)); M.lathe([(.022,.033),(.0215,0),(.022,-.033)],seg=24,lay=0,tint=BRASS*.25,x=K(METAL)); M.pop()
    for i in range(6):
        a=TAU*i/6; M.push(rotZ(-a)); 
        for sx in(1,): 
            y=np.linspace(.050,ri+.003,9); q=(y-.05)/(ri-.047); hw=.0125+.010*(2*q-1)**4+.0*q; poly=np.concatenate([np.stack([hw,y],1),np.stack([-hw,y],1)[::-1]]); M.prism(poly,.024,0,BRASS*.93,bev=.004,x=K(METAL))
        M.pop()
        for s in(1,-1):
            b=a+TAU/12; c=np.array([.1405*math.sin(b),.1405*math.cos(b),s*w/2]); blob(M,c,(.0052,.0052,.0034),BRASS*1.05,METAL,8,4)
            c=np.array([.038*math.sin(b),.038*math.cos(b),s*.033]); blob(M,c,(.0042,.0042,.0028),BRASS*1.05,METAL,8,4)
# ---------------------------------------------------------------- P5 flowers
def petal(M,L,w,cup,curl,col,tip,base,notch=0,nu=5,nv=5):
    """petal along +z from the origin, rising in +y"""
    u=np.linspace(0,1,nu); v=np.linspace(-1,1,nv); U_,V_=np.meshgrid(u,v,indexing='ij'); W=w*np.sin(np.pi*np.clip(U_*.86+.10,0,1))**.75*(1-.12*U_); z=L*(U_-notch*np.clip(U_-.6,0,1)*(1-np.abs(V_))); y=cup*L*(V_**2)*.55*np.sin(np.pi*np.clip(U_,.05,.95))+curl*L*(U_**2)
    P=np.stack([W*V_,y,z],-1); t=U_[...,None]; c=np.array(base)*(1-t)**2+np.array(col)*2*t*(1-t)*1.0+np.array(tip)*t*t+np.array(col)*0; surf(M,P,c,PETAL,np.stack([V_*3,U_*3],-1),0)
def flower(M,p,d,kind,s=1.,rot=0.,cols=None):
    M.push(basis(d)@np.array([[1,0,0],[0,0,1],[0,1,0]]).T@rotY(rot),p)   # local +y = facing direction
    if kind=='rose':
        c,t,b=cols
        for ring_,(m,L,w,tilt,cup) in enumerate(((6,.036,.020,.45,.5),(5,.030,.018,.95,.6),(4,.022,.014,1.28,.8))):
            for i in range(m): M.push(rotY(TAU*(i+.5*ring_)/m+.2*ring_)@rotX(-tilt),(0,.004*ring_,0)); petal(M,L*s,w*s,cup,-.18 if ring_==0 else .1,c,t,b); M.pop()
        blob(M,(0,.018*s,0),(.0085*s,.011*s,.0085*s),np.array(c)*.8,PETAL,8,5)
    if kind=='daisy':
        for i in range(12): M.push(rotY(TAU*i/12)@rotX(-.10-.10*(i%2)),(0,0,0)); petal(M,.034*s,.0088*s,.25,-.10,*cols,nu=4,nv=3); M.pop()
        blob(M,(0,.004*s,0),(.0115*s,.0085*s,.0115*s),lin('#f2b21e'),MATTE,12,6)
    if kind=='bell':
        for i in range(5): M.push(rotY(TAU*i/5)@rotX(-.40),(0,0,0)); petal(M,.026*s,.0135*s,.3,-.25,*cols,notch=.15,nu=4,nv=5); M.pop()
        blob(M,(0,.006*s,0),(.0048*s,)*3,lin('#ffe28a'),MATTE,8,5)
    M.pop()
def leaf(M,p,d,L,w,col): M.push(basis(d),p); petal(M,L,w,.5,-.25,col,np.array(col)*1.25,np.array(col)*.6,nu=5,nv=3); M.pop()
ROSE=(lin('#ee5f8c'),lin('#ffb3c8'),lin('#c42f5c')); CORAL=(lin('#f6795a'),lin('#ffc3a0'),lin('#d04a38')); WHITE=(np.array([.86,.86,.84]),np.array([.95,.95,.95]),np.array([.70,.76,.50])); BLUE=(lin('#6f86ee'),lin('#a9baff'),lin('#4450b8')); LILAC=(lin('#b57ae0'),lin('#dcb8f6'),lin('#7a3fb0')); GREEN=lin('#4f8f3e')
def P5(M):
    rx,rz,h,y0=.140,.110,.105,-.115; s=basket(M,rx,rz,h,y0,1.16,6,20,(.50,.32,.15)); y=y0+h
    a=np.linspace(-np.pi/2,np.pi/2,34); base=np.stack([rx*s*np.sin(a),y-.01+.245*np.cos(a)**.85*1.,0*a],1); u=np.linspace(0,TAU*7,34)
    for ph in(0,TAU/3,2*TAU/3): M.tube(base+np.stack([.0055*np.cos(u+ph)*np.sin(a),.0055*np.cos(u+ph)*np.cos(a),.0055*np.sin(u+ph)],1),.0062,5,0,np.array((.50,.32,.15))*(1 if ph else .8),x=K(MATTE))
    blob(M,(0,y-.006,0),(rx*s*.90,.058,rz*s*.90),GREEN*.22,PETAL,18,8)
    q=np.random.default_rng(5); pts=[]; 
    # evenly spread dome of blossoms, big ones first
    m=37
    for i in range(m):
        t=(i+.5)/m; r=math.sqrt(t)*1.02; a=i*2.39996; e=r*math.pi/2*.98; d=np.array([math.sin(e)*math.sin(a),math.cos(e)+.10,math.sin(e)*math.cos(a)]); p=np.array([rx*s*1.02*d[0],y+.012+.088*max(0,math.cos(e)),rz*s*1.04*d[2]]); pts.append((p,norm(d*np.array([1,1.1,1]))))
    seq=['rose','daisy','rose','bell','daisy','rose','bell','rose','daisy','bell']; cs=dict(rose=[ROSE,CORAL,ROSE],daisy=[WHITE],bell=[BLUE,LILAC,BLUE])
    for i,(p,d) in enumerate(pts):
        k=seq[i%10]; c=cs[k][i%len(cs[k])]; sc={'rose':1.12,'daisy':1.10,'bell':1.22}[k]*(.92+.2*q.random()); flower(M,p+d*.010*q.random(),d+q.normal(size=3)*.10,k,sc,q.random()*6,c)
    for i in range(34):
        a=TAU*(i+.4*q.random())/34; e=1.25+.35*q.random() if i%2 else .7+.4*q.random(); d=np.array([math.sin(e)*math.sin(a),math.cos(e)+.12,math.sin(e)*math.cos(a)]); leaf(M,(rx*s*.86*d[0],y+.006+.075*max(0,math.cos(e)),rz*s*.86*d[2]),d*np.array([1,.5,1])+[0,.10*q.random(),0],.055+.02*q.random(),.013,GREEN*(.8+.5*q.random()))
    # ribbon bow on the front
    rib=lin('#4f7fe0'); c=np.array([0,y-.010,rz*s+.012])
    for sg in(-1,1):
        t=np.linspace(0,TAU,22); p=np.stack([sg*(.036-.036*np.cos(t)),.016*np.sin(t)+.004,.006*np.sin(t*.5)*1.6],1); v=np.array([0,.0,1.]); surf(M,np.stack([c+p+[0,0,-.009],c+p+[0,0,.009]],1),rib,CLOTH,np.zeros((22,2,2)),0)
        t=np.linspace(0,1,9)[:,None]; p=np.concatenate([sg*(.012+.036*t),-.07*t,.006+.008*np.sin(t*5)],1); surf(M,np.stack([c+p+[-.010,0,0],c+p+[.010,0,0]],1),rib,CLOTH,np.zeros((9,2,2)),0)
    blob(M,c+[0,.002,.004],(.011,.010,.009),rib*.9,CLOTH,10,6)
# ---------------------------------------------------------------- P6 lighthouse lens (stepped prisms, bull's eyes, brass frame)
def P6(M):
    H=.36; R0=.128; g=np.array([.72,.95,.92]); n=8
    # stepped prism rings, upper and lower stacks, leaning in like a beehive
    pr=[]
    for sg in(-1,1):
        k=6; ys=np.linspace(.062,.150,k+1)
        for i in range(k):
            y0,y1=ys[i],ys[i+1]; q=(y0-.062)/.09; r=R0*(1-.42*q**1.9); r1=R0*(1-.42*((y1-.062)/.09)**1.9); d=.013
            prof=[(r-.012,y0+.0008),(r+.0035,y0+.0008),(r+.0080,y0+.0030),(r1-.0035,y1-.0045),(r1-.0070,y1-.0010),(r1-.014,y1-.0010)]
            if sg<0: prof=[(a,-b) for a,b in prof][::-1]
            k0=len(M.C); M.lathe(prof,(0,0,0),40,0,g,x=K(LENS)); recol(M,k0,lambda P,N,C,y0=y0,y1=y1:C*(.16+1.25*np.clip((np.abs(P[:,1])-y0)/(y1-y0),0,1)**1.8)[:,None])
    # centre belt: 8 bull's-eye discs with concentric steps
    M.lathe([(R0-.012,-.060),(R0-.002,-.060),(R0-.002,.060),(R0-.012,.060)],seg=40,lay=0,tint=g*.85,x=K(LENS))
    for i in range(n):
        M.push(rotY(TAU*i/n)@rotX(math.pi/2),(R0*.965*math.sin(TAU*i/n),0,R0*.965*math.cos(TAU*i/n)))
        M.lathe([(.0475,0),(.0475,.010),(.0375,.0145),(.0375,.0095),(.0290,.0150),(.0290,.0105),(.0205,.0165),(.0205,.0120)]+[(.0205*math.cos(q),.0120+.0125*math.sin(q)) for q in np.linspace(.05,math.pi/2-.02,6)],seg=26,lay=0,tint=g*1.05,x=K(LENS))
        k0=len(M.C)-1; c=np.array([R0*.965*math.sin(TAU*i/n),0,R0*.965*math.cos(TAU*i/n)]); q=np.linalg.norm(M.P[k0]-c,axis=1); u=np.where(q>.0385,(q-.0385)/.009,np.where(q>.030,(q-.030)/.0085,np.where(q>.0215,(q-.0215)/.0085,-1))); M.C[k0][:,:3]=g*np.where(u<0,1.35-.95*np.clip(q/.0215,0,1)**2,.20+1.15*np.clip(u,0,1)**1.6)[:,None]
        M.lathe([(.0465,.004),(.0530,.004),(.0545,.0075),(.0530,.0125),(.0480,.0135),(.0465,.0115)],seg=26,lay=0,tint=BRASS,x=K(METAL)); M.pop()
    for i in range(n):   # brass uprights following the profile
        a=TAU*(i+.5)/n; ys=np.linspace(-.152,.152,19); q=np.clip((np.abs(ys)-.062)/.09,0,1); r=R0*(1-.42*q**1.9)+.0085; M.tube(np.stack([r*math.sin(a),ys,r*math.cos(a)],1),.0052,6,0,BRASS,x=K(METAL)); 
        for y in(-.062,.062): blob(M,((R0+.0135)*math.sin(a),y,(R0+.0135)*math.cos(a)),(.006,.006,.006),BRASS*1.05,METAL,8,5)
    for y in(-.062,.062): M.lathe([(R0-.006,y-.006),(R0+.006,y-.006),(R0+.0085,y-.003),(R0+.0085,y+.003),(R0+.006,y+.006),(R0-.006,y+.006)],seg=40,lay=0,tint=BRASS,x=K(METAL))
    r=R0*.58; top=[(r-.012,.146),(r+.013,.146),(r+.017,.150),(r+.017,.158),(r+.010,.163),(.050,.167),(.040,.176),(.020,.182),(.012,.186),(.012,.192),(.0165,.197),(.0165,.203),(.010,.210),(1e-4,.212)]; M.lathe(top,seg=36,lay=0,tint=BRASS,x=K(METAL))
    bot=[(1e-4,-.186),(r+.028,-.186),(r+.034,-.181),(r+.034,-.170),(r+.028,-.165),(r+.016,-.163),(r+.012,-.156),(r+.012,-.148),(r-.012,-.146)]; M.lathe(bot,seg=36,lay=0,tint=BRASS,x=K(METAL))
    # inner glass core seen through the prisms
    M.lathe([(.052,-.14),(.085,-.05),(.090,0),(.085,.05),(.052,.14)],seg=24,lay=0,tint=(.35,.60,.66),x=K(LENS))
# ---------------------------------------------------------------- P7 big spiral shell
def P7(M):
    turns=6.2; nu,nv=220,24; th=np.linspace(-turns*TAU,0,nu); g=np.exp(th*.092); R=.066*g; r=.074*g; w=np.linspace(0,TAU,nv+1)
    yax=-.165*g   # apex up at 0, mouth down
    flare=np.clip((th+1.1)/1.1,0,1)**2
    ca,sa=np.cos(w),np.sin(w)
    prof=1+.10*np.exp(-((((w-.95)+np.pi)%TAU-np.pi)/.30)**2)*1.0; prof_y=1.22+0*w
    knob=.17*np.exp(-((((w-.85)+np.pi)%TAU-np.pi)/.36)**2)
    kn=np.maximum(0,np.cos(th*7))**3
    ribs=.012*np.sin(w*11)
    rr=(prof+ribs)[None,:]+knob[None,:]*kn[:,None]; rr=rr*(1+.42*flare[:,None]*np.clip(ca,-.2,1)[None,:]+.10*flare[:,None])
    X=R[:,None]+r[:,None]*rr*ca[None,:]; Y=yax[:,None]+r[:,None]*rr*sa[None,:]*1.18
    A=th+.35; P=np.stack([X*np.sin(A)[:,None],Y,X*np.cos(A)[:,None]],-1)
    cream=lin('#f6dfbd'); peach=lin('#ef9d72'); brown=lin('#9a4f2c'); rose=lin('#f2b5a6')
    b=np.clip(.5+.9*np.sin(w*4+.6),0,1)[None,:,None]; col=cream*(1-b*.85)+peach*b*.85; fl=np.clip(np.sin(th*11+1.2)[:,None]*(.45+.55*np.sin(w*4+2.2)[None,:])*2.6-.7,0,1)[...,None]; col=col*(1-.85*fl)+brown*.85*fl; seam=np.exp(-((((w-2.35)+np.pi)%TAU-np.pi)/.55)**2)[None,:,None]; col=col*(1-.62*seam); col=col*(1-.45*kn[:,None,None]*(knob/.17)[None,:,None])+cream*1.1*.45*kn[:,None,None]*(knob/.17)[None,:,None]; ap=np.clip((g-.0)/.12,0,1)[:,None,None]; col=col*ap+rose*(1-ap)
    # tilt: lay the axis over so the mouth looks to the front
    T=rotZ(.95)@rotY(-.55)@rotX(.0); c0=np.array([.0,-.085,.0]); f=lambda q:(q-c0)@T.T*1.48+np.array([-.045,.01,-.03])
    surf(M,f(P),col,ENAMEL,np.stack([np.broadcast_to(th[:,None]*6,X.shape),np.broadcast_to(w[None]*4,X.shape)],-1),0)
    # inside: pearl, from the lip inwards
    k=np.arange(nu-1,nu-46,-1); s=np.concatenate([[1.0],np.full(len(k)-1,.90)]); s[1]=.955; Rk=R[k][:,None]; rk=r[k][:,None]; q=rr[k]*s[:,None]; X2=Rk+rk*q*ca[None,:]; Y2=yax[k][:,None]+rk*q*sa[None,:]*1.18; P2_=np.stack([X2*np.sin(A[k])[:,None],Y2,X2*np.cos(A[k])[:,None]],-1); dd=np.linspace(0,1,len(k))[:,None,None]; pc=np.array([.95,.80,.80])*(1-dd)**1.3+np.array([.62,.36,.36])*(1-(1-dd)**1.3)
    surf(M,f(P2_),np.broadcast_to(pc,P2_.shape),PEARL,None,0)
    lipP=f(P[-1]); M.tube(lipP[:-1],.0088,7,0,np.array([.96,.84,.80]),closed=True,x=K(PEARL))
# ---------------------------------------------------------------- the princess's lantern. origin = grip, hangs down
LG=dict(cy=-.300,r=.098)
def globe_r(t):  # t 0 bottom .. 1 top, hand-blown pear shape
    return LG['r']*np.sin(np.pi*np.clip(.10+.80*t,0,1))**.62*(1+.05*(t-.5))
def lantern_frame(M):
    y0,y1=LG['cy']-.098,LG['cy']+.108; S=K(METAL)
    a=np.linspace(-.35,np.pi+.35,26); M.tube(np.stack([.036*np.cos(a),-.040+.036*np.sin(a)*1.05+.004,0*a],1),.0044,8,0,SILVER,x=S)     # grip bow
    a=np.linspace(.9,np.pi-.9,12); M.tube(np.stack([.036*np.cos(a),-.036+.0378*np.sin(a),0*a],1),.0075,9,0,lin('#e9dcc0'),x=K(PEARL))
    for i,(rx,y) in enumerate(((0,-.066),(1,-.082),(0,-.098),(1,-.114))): t=np.linspace(0,TAU,15)[:-1]; q=np.stack([.0062*np.cos(t),.0112*np.sin(t),0*t],1); M.tube((q@rotY(np.pi/2*rx).T)+[0,y,0],.0021,5,0,SILVER,closed=True,x=S)
    M.tube([(-.0365,-.052,0),(-.022,-.0565,0),(0,-.0585,0),(.022,-.0565,0),(.0365,-.052,0)],.0036,7,0,SILVER,x=S)
    cap=[(.046,y1-.004),(.052,y1),(.052,y1+.005),(.047,y1+.009),(.043,y1+.018),(.030,y1+.032),(.016,y1+.040),(.0085,y1+.045),(.0085,y1+.052),(.0125,y1+.057),(.0085,y1+.063),(.003,y1+.066),(1e-4,y1+.067)]; M.lathe(cap,seg=32,lay=0,tint=SILVER,x=S); M.lathe([(1e-4,y1-.002),(.046,y1-.004)],seg=24,lay=0,tint=SILVER*.35,x=S)
    for i in range(8): a=TAU*(i+.5)/8; blob(M,(.0385*math.sin(a),y1+.023,.0385*math.cos(a)),(.0042,.0060,.0042),(.02,.025,.04),ENAMEL,7,5)
    base=[(1e-4,y0-.022),(.040,y0-.022),(.050,y0-.018),(.052,y0-.012),(.046,y0-.006),(.041,y0-.001),(.039,y0+.004),(1e-4,y0+.004)]; M.lathe(base,seg=32,lay=0,tint=SILVER,x=S)
    for i in range(3): a=TAU*(i+.5)/3; blob(M,(.041*math.sin(a),y0-.026,.041*math.cos(a)),(.0075,.0070,.0075),SILVER,METAL,9,6)
    t=np.linspace(0,1,21); r=globe_r(t)+.0032; ys=y0+(y1-y0)*t
    for i in range(6): a=TAU*i/6; M.tube(np.stack([r*math.sin(a),ys,r*math.cos(a)],1),.0020,6,0,SILVER,x=S)
    j=int(.5*20); rr=r[j]; M.lathe([(rr-.0012,ys[j]-.0030),(rr+.0020,ys[j]-.0022),(rr+.0020,ys[j]+.0022),(rr-.0012,ys[j]+.0030)],seg=48,lay=0,tint=SILVER,x=S)
    for i in range(6):
        a=TAU*i/6; M.push(rotY(a)@rotX(0),((rr+.0035)*math.sin(a),ys[j],(rr+.0035)*math.cos(a)))
        o=np.linspace(-2.2,2.2,13); out=np.stack([.0105*np.sin(o),.0105*np.cos(o)],1); inn=np.stack([.0082*np.sin(o[::-1]),.0082*np.cos(o[::-1])+.0040],1); M.prism(np.concatenate([out,inn])@np.array([[0,1],[-1,0]]),.0030,0,SILVER,bev=.0006,x=S); M.pop()     # little moons
def lantern_glass(M):
    y0,y1=LG['cy']-.098,LG['cy']+.108; t=np.linspace(0,1,23); a=np.linspace(0,TAU,37); A,TT=np.meshgrid(a,t,indexing='ij'); r=globe_r(TT)*(1+.006*np.sin(A*3+TT*5)); surf(M,np.stack([r*np.sin(A),y0+(y1-y0)*TT,r*np.cos(A)],-1),(1,1,1),LENS)
def lantern_slots(n=30,rd=.0165):
    """settled resting places of the drops inside the globe"""
    q=np.random.default_rng(3); y0,y1=LG['cy']-.098,LG['cy']+.108; pts=[]
    def rmax(y): return float(np.interp(y,y0+(y1-y0)*np.linspace(0,1,60),globe_r(np.linspace(0,1,60))))-rd*1.12
    for i in range(n):
        best=None
        for _ in range(900):
            y=y0+rd+.004+q.random()*.165; rm=rmax(y)
            if rm<=0: continue
            a=q.random()*TAU; r=rm*math.sqrt(q.random()); p=np.array([r*math.sin(a),y,r*math.cos(a)])
            if all(np.linalg.norm(p-o)>rd*1.72 for o in pts) and (best is None or y+.10*r<best[1]+.10*math.hypot(best[0],best[2])): best=p
        pts.append(best if best is not None else np.array([0,LG['cy'],0]))
    return [[round(float(v),4) for v in p] for p in pts]
# ---------------------------------------------------------------- paper lantern boat
def toro(M):
    L,B,D=.215,.105,.050; WD=(1.75,1.35,1.0)
    def hull(off,y0): 
        u=np.linspace(-1,1,17); v=np.linspace(-1,1,9); U_,V_=np.meshgrid(u,v,indexing='ij'); w=(B-off)*(1-np.abs(U_)**2.4)**.75+.0015; dp=(D-off)*(1-np.abs(U_)**4*.5); q=np.sign(V_)*np.abs(V_)**.8; return np.stack([w*q,y0+dp*(np.abs(V_)**2.6-1)+.026*np.abs(U_)**2.6,(L-off)*U_*(1+.05*np.abs(V_)**2)],-1)
    P=hull(0,.045); uv=np.stack([P[...,2]/.5,P[...,0]/.5+P[...,1]/.5],-1); k=len(M.C); surf(M,P,WD,0,uv,LAY['wood']); P=hull(.010,.049); surf(M,P[:,::-1],np.array(WD)*.75,0,np.stack([P[...,2]/.5,P[...,0]/.5],-1)[:,::-1],LAY['wood'])
    P=hull(0,.045); 
    for j in(0,-1): M.tube(P[:,j]+[0,.002,0],.0062,6,'wood',np.array(WD)*1.15,uvs=4)
    for z in(-.115,.115): M.box((0,.036,z),(.150,.010,.030),'wood',np.array(WD)*1.05,ch=.002,seg=1,uvs=4)
    # square paper lantern, slightly wider at the top, with a wooden frame
    h0,h1,a0,a1=.050,.235,.066,.074; c=lambda s,t,y:(s*(a0+(a1-a0)*(y-h0)/(h1-h0)),y,t*(a0+(a1-a0)*(y-h0)/(h1-h0)))
    for k in range(4):
        q=np.array([(1,1),(1,-1),(-1,-1),(-1,1),(1,1)])[k:k+2]; u=np.linspace(0,1,5); v=np.linspace(0,1,6); U_,V_=np.meshgrid(u,v,indexing='ij'); P=np.empty((5,6,3))
        for i in range(5):
            for j in range(6): s=q[0]*(1-u[i])+q[1]*u[i]; P[i,j]=c(s[0],s[1],h0+(h1-h0)*v[j]); P[i,j][[0,2]]*=1+.045*math.sin(math.pi*u[i])*math.sin(math.pi*v[j])
        surf(M,P,(1.0,.93,.80),PAPER,np.stack([U_,V_],-1),0,K(PAPER,1.))
        s=q[0]; M.beam(c(s[0],s[1],h0-.012),c(s[0],s[1],h1+.012),.0105,.0105,'wood',np.array(WD)*.72,ch=.002,uvs=4,seg=1)
        for y in(h0+.002,h1-.002): M.beam(c(*q[0],y),c(*q[1],y),.0095,.0095,'wood',np.array(WD)*.72,ch=.002,uvs=4,seg=1)
        m=(q[0]+q[1])/2; M.beam(np.array(c(m[0],m[1],h0))*[1.05,1,1.05],np.array(c(m[0],m[1],h1))*[1.05,1,1.05],.0042,.0042,'wood',np.array(WD)*.6,ch=.001,uvs=4,seg=1); M.beam(np.array(c(*q[0],(h0+h1)/2+.03)),np.array(c(*q[1],(h0+h1)/2+.03)),.0042,.0042,'wood',np.array(WD)*.6,ch=.001,uvs=4,seg=1)
    M.box((0,h0-.004,0),(.142,.010,.142),'wood',np.array(WD)*.8,ch=.002,seg=1,uvs=4); M.cyl((0,h0,0),(0,h0+.055,0),.019,seg=10,lay=0,tint=(.9,.82,.66),x=K(PAPER,.8)); 
    M.lathe([(1e-4,h0+.052),(.008,h0+.062),(.0095,h0+.074),(.005,h0+.092),(1e-4,h0+.108)],seg=9,lay=0,tint=(1.8,1.5,1.0),x=K(PAPER,2.6))
# ---------------------------------------------------------------- thank-you ornaments (numbers follow DESIGN.md)
def bead(M,p,r,c=(.92,.90,.88),k=PEARL): blob(M,p,(r,r,r),c,k,12,8)
def gift(M,k):
    if k==1:   # coral hairpin
        c=lin('#f0593f'); M.cyl((-.075,-.030,0),(.075,-.030,0),.0042,seg=8,lay=0,tint=BRASS,x=K(METAL),ch=.0015); q=np.random.default_rng(4)
        def br(p,a,l,r,n):
            e=p+l*np.array([math.sin(a),math.cos(a),.18*(q.random()-.5)]); m=(p+e)/2+np.array([.10*l*(q.random()-.5),0,.1*l*(q.random()-.5)]); M.tube([p,m,e],r,7,0,c,x=K(ENAMEL),rf=lambda u:1-.25*u); blob(M,e,(r*.86,)*3,c*1.15,ENAMEL,8,5)
            if n:
                for s in(-1,1): br(e,a+s*(.42+.25*q.random()),l*.74,r*.76,n-1)
        for x,a in((-.026,-.35),(0,.05),(.028,.40)): br(np.array([x,-.030,0]),a,.036,.0080,2)
        for x in(-.045,-.016,.014,.045): bead(M,(x,-.027,.008),.0082)
    if k==2:   # braided cord, tied in a bow with tassels
        cs=[lin('#d23f5a'),lin('#f2c14e'),lin('#3f6fd0')]
        def braid(path,r):
            p=smooth(np.array(path,float),64); s=np.linspace(0,1,64)*np.linalg.norm(np.diff(p,axis=0),axis=1).sum()/.030*TAU; t=norm(np.gradient(p,axis=0)); z=np.array([0,0,1.]); n=np.cross(t,z)
            for i in range(3): ph=s+TAU*i/3; M.tube(p+n*(r*np.sin(ph))[:,None]+z*(r*.5*np.sin(2*ph))[:,None],r*.68,5,0,cs[i],x=K(MATTE))
        for sg in(-1,1):
            braid([(0,0,.004),(sg*.035,.030,.012),(sg*.080,.034,.006),(sg*.088,.004,-.004),(sg*.050,-.010,.0),(0,0,.0)],.0060); braid([(0,0,.006),(sg*.018,-.030,.010),(sg*.030,-.066,.006)],.0056); b=np.array([sg*.030,-.066,.006]); blob(M,b+[0,-.004,0],(.0085,.0080,.0085),cs[1],MATTE,10,6)
            for i in range(9): a=TAU*i/9; M.tube([b+[.004*math.cos(a),-.008,.004*math.sin(a)],b+[.008*math.cos(a),-.022,.008*math.sin(a)],b+[.009*math.cos(a),-.040,.009*math.sin(a)]],.0028,4,0,cs[0],x=K(MATTE))
        blob(M,(0,0,.006),(.013,.012,.011),cs[0],MATTE,12,8)
    if k==3:   # scallop brooch
        nu,nv=57,12; a=np.linspace(-1.12,1.12,nu); v=np.linspace(0,1,nv); A,Vv=np.meshgrid(a,v,indexing='ij'); rb=np.cos(a*(np.pi*9/1.12)); L=.105*(1-.10*(a/1.12)**2+.035*rb)[:,None]; z=.034*np.sin(np.pi*np.clip(Vv*.80+.12,0,1))+.0055*rb[:,None]*Vv; P=np.stack([L*Vv*np.sin(A),L*Vv*np.cos(A)-.048,z],-1); c=lin('#ffd3cf')*(1-Vv[...,None])+lin('#f58fa0')*Vv[...,None]*.8+.12; surf(M,P,c*(.80+.20*rb[:,None,None]),PEARL); Q_=P.copy(); Q_[...,2]=P[...,2]*.25-.004; surf(M,Q_,BRASS*.8,METAL)
        rim=P[:,-1]; M.tube(rim,.0030,6,0,BRASS,x=K(METAL)); M.prism([(-.030,-.052),(.030,-.052),(.022,-.026),(-.022,-.026)],.014,0,lin('#ffc4c0'),bev=.004,x=K(PEARL)); bead(M,(0,-.040,.020),.0135)
    if k==4:   # silver bells on a bangle
        a=np.linspace(0,TAU,41)[:-1]; M.tube(np.stack([.062*np.cos(a),.020*np.sin(a)+.030,.050*np.sin(a)],1),.0048,8,0,SILVER,closed=True,x=K(METAL))
        for i in range(5):
            b=np.pi*(.10+.80*i/4); p=np.array([.062*math.cos(b),.020*math.sin(b)+.030,.050*math.sin(b)]); t=np.linspace(0,TAU,11)[:-1]; M.tube(np.stack([0*t,.0052*np.cos(t),.0052*np.sin(t)],1)+p+[0,-.007,0],.0014,5,0,SILVER,closed=True,x=K(METAL)); c=p+[0,-.029,.002]; M.lathe([(1e-4,.0175),(.005,.0165),(.0125,.0105),(.0165,.002),(.0170,-.001),(.0180,-.0015),(.0180,-.0035),(.0160,-.004),(.0120,-.0125),(.0050,-.0165),(1e-4,-.0175)],c,18,0,SILVER,x=K(METAL)); M.box(c+[0,-.0155,0],(.018,.004,.0036),0,(.02,.02,.03),x=K(MATTE),ch=.001,seg=1)
    if k==5:   # flower crown
        a=np.linspace(0,TAU,61)[:-1]
        for ph in(0,np.pi): M.tube(np.stack([(.088+.004*np.cos(a*9+ph))*np.sin(a),.004*np.sin(a*9+ph),(.088+.004*np.cos(a*9+ph))*np.cos(a)],1),.0034,5,0,GREEN*.7,closed=True,x=K(MATTE))
        for i in range(15): b=TAU*i/15; d=np.array([math.sin(b),.75,math.cos(b)]); kk=['rose','bell','daisy'][i%3]; flower(M,np.array([.092*math.sin(b),.006,.092*math.cos(b)]),d,kk,.86,b,{'rose':ROSE,'daisy':WHITE,'bell':BLUE}[kk]); leaf(M,np.array([.090*math.sin(b+.2),.0,.090*math.cos(b+.2)]),np.array([math.sin(b+.2),-.2,math.cos(b+.2)]),.036,.010,GREEN)
    if k==6:   # pearl necklace
        n=27; t=np.linspace(-2.62,2.62,n)
        for i,b in enumerate(t): s=1-abs(b)/3.6; bead(M,(.072*math.sin(b),.012-.082*math.cos(b),.010*math.cos(b)),.0060+.0052*s)
        M.lathe([(1e-4,-.020),(.010,-.013),(.0125,-.004),(.008,.006),(.003,.012),(1e-4,.013)],(0,-.094,.012),16,0,(.93,.88,.90),x=K(PEARL)); M.lathe([(.0070,.005),(.0085,.008),(.0050,.0135),(.002,.016)],(0,-.094,.012),14,0,SILVER,x=K(METAL))
    if k==7:   # star shell clasp
        p=[]; 
        for i in range(10): a=TAU*i/10; r=.080 if i%2==0 else .040; p.append((r*math.sin(a),r*math.cos(a)))
        nu,nv=81,8; a=np.linspace(0,TAU,nu); f=np.abs(((a/TAU*5+.5)%1)-.5)*2; r=.083*(1-f)**1.0+.040*f; r=r*(1+.0*a); v=np.linspace(0,1,nv); P=np.stack([(r[:,None]*v)*np.sin(a)[:,None],(r[:,None]*v)*np.cos(a)[:,None],.026*(1-v[None]**1.6)*(1-.55*f[:,None]*v[None])+0*a[:,None]],-1); c=lin('#ffe9c8')*(1-v[None,:,None])+lin('#ffb27a')*v[None,:,None]; surf(M,P,np.broadcast_to(c,P.shape),PEARL); Q_=P*np.array([1,1,-.35]); surf(M,Q_,BRASS*.8,METAL); M.tube(P[:-1,-1],.0036,6,0,BRASS,closed=True,x=K(METAL)); bead(M,(0,0,.028),.0125)
        for i in range(5):
            b=TAU*i/5
            for q in(.32,.52,.70): bead(M,(.083*q*math.sin(b),.083*q*math.cos(b),.026*(1-q**1.6)+.002),.0052*(1.15-q*.6),lin('#fff3dc'))
# ----------------------------------------------------------------
def pack(d):
    """24 bytes per vertex: qp = position/sp, qn = normal, qu = uv/su, qc = sqrt(rgb/2.5) + layer, qx = emissive/3, group, sway, kind. src/items.js unpacks it"""
    A=d['attrs']; sp=float(np.abs(A['position']).max())/32767; su=max(float(np.abs(A['uv']).max()),1e-3)/32767; C=A['aCol']; X=A['aX']
    q=np.concatenate([np.round(A['position']/sp),np.round(A['uv']/su),np.round(A['normal']*127),np.round(np.sqrt(np.clip(C[:,:3],0,2.5)/2.5)*255),C[:,3:],np.round(np.clip(X[:,:1]/3,0,1)*255),X[:,1:]],1).astype(np.int32)
    u,ix,inv=np.unique(q,axis=0,return_index=True,return_inverse=True); q=q[np.sort(ix)]; rk=np.empty(len(ix),int); rk[np.argsort(ix)]=np.arange(len(ix)); idx=rk[inv.ravel()][np.asarray(d['index'])]
    idx=idx[(idx[:,0]!=idx[:,1])&(idx[:,1]!=idx[:,2])&(idx[:,2]!=idx[:,0])]; z=np.zeros((len(q),1),np.int32); d['extra'].update(sp=sp,su=su)
    return dict(name=d['name'],attrs=dict(qp=np.concatenate([q[:,:3],z],1).astype(np.int16),qu=q[:,3:5].astype(np.int16),qn=np.concatenate([q[:,5:8],z],1).astype(np.int8),qc=q[:,8:12].astype(np.uint8),qx=q[:,12:16].astype(np.uint8)),index=idx,extra=d['extra'])
def build():
    out=[]; info={}
    def put(name,fn,extra=None):
        M=Mesh(); fn(M); a=M.arrays(); d=meshpack.geo_mesh(name,a,dict(box=[[round(float(v),3) for v in a['P'].min(0)],[round(float(v),3) for v in a['P'].max(0)]],**(extra or {}))); out.append(pack(d)); info[name]=(len(a['F']),d['extra']['box'])
    for i,f in enumerate((P1,P2,P3,P4,P5,P6,P7)): put('P%d'%(i+1),f)
    put('lanternFrame',lantern_frame); put('lanternGlass',lantern_glass); put('toro',toro)
    for i in range(1,8): put('G%d'%i,lambda M,i=i:gift(M,i))
    for k in('fish','yarn','bridge','bread','boat','clock','flower','oar','light'):
        def c(M,k=k):
            crest(M,k,1.,.10)
            for C,X in zip(M.C,M.X):
                X[:]=X; paint=C[:,3]==LAY['paint']; rope=C[:,3]==LAY['rope']; C[paint|rope,:3]=np.clip(C[paint|rope,:3],0,1.2)**2.3; X[paint,3]=ENAMEL; X[rope,3]=MATTE
            M.X=[x.copy() for x in M.X]
        put('crest_'+k,c)
    meshpack.save(HERE+'/../assets/items.bin',out,dict(slots=lantern_slots(),slotR=.0165,lantern=dict(cy=LG['cy'],r=LG['r'])))
    for k,v in info.items(): print(k,v)
if __name__=='__main__': build()
