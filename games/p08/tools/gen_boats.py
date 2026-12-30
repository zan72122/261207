"""Boats and the moving parts of the town -> assets/boats.bin (geo_mesh layout, see docs/CONTRACT.md 4).
Local axes: +z = bow / door front, +x = port, y = 0 is the waterline. aX = (emissive, light group+1, sway weight, paint slot 0..3).
Paint slots are recoloured per boat / per door in src/boats.js, so one mesh serves every colour.  Run: python gen_boats.py"""
import os, sys, math, numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import geo
from geo import *
from meshpack import save, geo_mesh
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','boats.bin')
WD=hexc('#5a4535')*1.1; WL=np.array([1.05,1,.95]); IRON=np.array([1,1,1.]); TAR=np.array([.075,.08,.095]); ROPE=np.array([1.0,.95,.88]); BRASS=np.array([10.5,5.9,1.9]); BRONZE=np.array([6.0,3.2,1.25]); PANE=(.15,.15,.15)
rng=np.random.default_rng(41); geo.rng=np.random.default_rng(42)
J=lambda a=.12:1+a*(rng.random()*2-1)
def lerp(a,b,t): return a+(b-a)*t
def smooth(t): t=np.clip(t,0,1); return t*t*(3-2*t)

# ------------------------------------------------------------------ generic pieces
def sweep(M,path,up,w,h,lay='wood',tint=(1,1,1),ch=.008,x=None,caps=True,uvs=1.,obj=None):
    """bar of rectangular section along a curve; w sideways, h along `up`. w/h may be arrays"""
    P0=np.asarray(path,float); n=len(P0); t=norm(np.gradient(P0,axis=0)); up=np.broadcast_to(np.asarray(up,float),P0.shape)
    sd=norm(np.cross(up,t)); up=np.cross(t,sd); w=np.broadcast_to(w,n)/2; h=np.broadcast_to(h,n)/2; T=TS[LAY[lay]]/uvs
    d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P0,axis=0),axis=1))]); P=[];N=[];UV=[]; o=rng.random(2)*3
    for i in range(n):
        W,H=w[i],h[i]; c=min(ch,.45*min(W,H)*2)
        r=np.array([(W,-H+c,1,0),(W,H-c,1,0),(W-c,H,0,1),(-W+c,H,0,1),(-W,H-c,-1,0),(-W,-H+c,-1,0),(-W+c,-H,0,-1),(W-c,-H,0,-1)])
        P.append(P0[i]+r[:,:1]*sd[i]+r[:,1:2]*up[i]); N.append(r[:,2:3]*sd[i]+r[:,3:]*up[i]); lat=np.where(np.abs(r[:,2])>.5,r[:,1],r[:,0]+.1); UV.append(np.stack([np.full(8,d[i]),lat],1)/T+o)
    f=[]
    for i in range(n-1):
        for j in range(8): a=i*8+j;b=i*8+(j+1)%8; f+=[(a,b,a+8),(b,b+8,a+8)]
    obj=M.add(np.concatenate(P),np.concatenate(N),np.concatenate(UV),f,lay,tint,x,obj)
    if caps:
        for i,s in((0,-1),(n-1,1)): M.add(P[i],np.tile(t[i]*s,(8,1)),UV[i],[(0,k,k+1) for k in range(1,7)],lay,tint,x,obj)
    return obj
def grid(M,P,N,UV,lay,tint,x=None,obj=None):
    a,b=P.shape[:2]; f=[]
    for i in range(a-1):
        for j in range(b-1): q=i*b+j; f+=[(q,q+1,q+b),(q+1,q+b+1,q+b)]
    t=np.asarray(tint,float); t=t.reshape(-1,3) if t.ndim==3 else t   # one colour, or one per vertex
    if x is not None: x=np.asarray(x,float); x=x.reshape(-1,4) if x.ndim==3 else x
    return M.add(P.reshape(-1,3),N.reshape(-1,3),UV.reshape(-1,2),f,lay,t,x,obj)
def gridn(P):
    n=np.cross(np.gradient(P,axis=0),np.gradient(P,axis=1)); return norm(n)
def ring(M,p,r=.05,t=.010,R=np.eye(3),lay='iron',tint=IRON):
    a=np.linspace(0,2*np.pi,13)[:-1]; M.tube(np.stack([r*np.cos(a),r*np.sin(a),0*a],1)@np.asarray(R).T+p,t,5,lay,tint,closed=True)
def mring(M,p,side):   # mooring ring with its plate, hanging against a side surface that faces `side`
    n=norm(side); B=basis(n); p=np.asarray(p,float); M.lathe([(.045,0),(.045,.010),(.022,.022),(.012,.045),(1e-3,.05)],p,8,'iron',IRON,R=np.stack([B[:,0],B[:,2],-B[:,1]],1)); ring(M,p+n*.034+[0,-.045,0],.048,.0095,B)
def clear(M,k=1):      # glass: one clean spot of the paint layer, so no flaking shows
    for q in M.UV[-k:]: q[:]=(.6328,.0391)
def lantern(M,p,s=1.,em=8.):
    x,y,z=p; o=M.newobj()
    M.lathe([(.001,.17*s),(.03*s,.165*s),(.10*s,.10*s),(.135*s,.085*s),(.135*s,.07*s),(.02,.068*s)][::-1],p,8,'iron',IRON,obj=o)
    M.lathe([(.001,-.17*s),(.075*s,-.165*s),(.09*s,-.14*s),(.09*s,-.125*s),(.01,-.12*s)],p,8,'iron',IRON,obj=o)
    for k in range(6):
        a=k*math.pi/3; c,q=math.sin(a),math.cos(a); M.cyl((x+.082*s*c,y-.13*s,z+.082*s*q),(x+.115*s*c,y+.08*s,z+.115*s*q),.007*s,seg=4,lay='iron',caps=False,obj=o)
    ring(M,(x,y+.195*s,z),.028*s,.006*s)
    M.lathe([(1e-3,-.125*s),(.066*s,-.12*s),(.088*s,.0),(.10*s,.075*s),(1e-3,.08*s)],p,8,'paint',PANE,x=(em,0,0,9)); clear(M); M.lamp=np.array([x,y-.02*s,z])
def glow(M,power,p=None):
    """what the boat's own lantern throws on wood and cloth, stored in the emissive slot (scaled by uEmis at run time)"""
    p=M.lamp if p is None else p; mean=np.array(MEAN); M.X=[np.array(x) for x in M.X]
    for P,N,C,X in zip(M.P,M.N,M.C,M.X):
        L=p-P; d=np.linalg.norm(L,axis=1); c=(N*L).sum(1)/np.maximum(d,1e-6); two=X[:,2]>0; c=np.where(two,np.abs(c)*.75,c); e=power*np.clip((c+.12)/1.12,0,1)/(d*d+.25)*mean[C[:,3].astype(int)]*.45
        X[:,0]=np.where(X[:,3]==9,X[:,0],np.minimum(X[:,0]+e,.55))
def coil(M,p,r=.17,n=3,t=.018):
    a=np.linspace(0,2*np.pi*n,n*14); rr=r-.012*np.sin(a*1.7); M.tube(np.stack([p[0]+rr*np.cos(a),p[1]+t+a/(2*np.pi)*t*1.5,p[2]+rr*np.sin(a)],1),t,5,'rope',ROPE)
def fish(M,p,a,L=.26,tint=(.62,.74,.86)):
    pr=[(.001,0),(.028,.03),(.050,.10),(.052,.16),(.034,.23),(.014,.265)]; pr=[(r*L/.28,y*L/.28) for r,y in pr]; B=rotY(a)@rotX(math.pi/2)@np.diag([.55,1,1.]); o=M.lathe(pr,p,7,'paint',tint,R=B)
    d=rotY(a); e=np.asarray(p,float)+d@np.array([0,0,L*.95]); k=L/.28
    M.add([e,e+d@np.array([0,.045,.07])*k,e+d@np.array([0,0,.045])*k,e+d@np.array([0,-.045,.07])*k],np.tile(d@np.array([1,0,0]),(4,1)),np.zeros((4,2)),[(0,1,2),(0,2,3)],'paint',np.array(tint)*.8,obj=o)
def basket(M,p,r=.2,h=.22,n=0):
    x,y,z=p; M.lathe([(1e-3,.01),(r*.72,.0),(r*.86,h*.5),(r,h),(r*1.05,h+.02),(r*.95,h+.03),(r*.8,h*.55),(1e-3,h*.5)],p,12,'wicker',(1.5,1.5,1.5)); a=np.linspace(0,np.pi,9); M.tube(np.stack([x+r*np.cos(a),y+h+r*.75*np.sin(a),z+0*a],1),.012,5,'wicker',(1.3,1.3,1.3))
    for i in range(n): q=i*2.3; fish(M,(x+r*.3*math.cos(q),y+h*.72+.03*(i%3),z+r*.3*math.sin(q)),q,.22)

# ------------------------------------------------------------------ hull
class Hull:
    """lofted hull. s = 0 stern .. 1 bow, u = 0 keel .. 1 sheer"""
    def __init__(h,z0,z1,B,Bt,sm,S,K,cut=.5,rake=.15,sect=((2.0,1.8),(2.6,2.3),(1.3,1.2)),bow=2.2):
        h.z0,h.z1,h.B,h.Bt,h.sm,h.S,h.K,h.cut,h.rake,h.sect,h.bow=z0,z1,B,Bt,sm,S,K,cut,rake,sect,bow
    def half(h,s): s=np.asarray(s,float); a=h.B*(1-(1-h.Bt/h.B)*np.clip((h.sm-s)/h.sm,0,1)**2); q=np.clip((s-h.sm)/(1-h.sm),0,1); return np.maximum(np.where(s<h.sm,a,h.B*(1-q**h.bow)),.028)
    def sheer(h,s): a,b,c=h.S; s=np.asarray(s,float); return np.where(s<.4,b+(a-b)*((.4-np.minimum(s,.4))/.4)**2,b+(c-b)*((np.maximum(s,.4)-.4)/.6)**2.1)
    def keel(h,s): a,b,c=h.K; s=np.asarray(s,float); return b+(a-b)*np.clip((.35-s)/.35,0,1)**2+(c-b)*np.clip((s-.7)/.3,0,1)**2
    def pt(h,s,u):
        s=np.clip(np.asarray(s,float),0,1); u=np.clip(np.asarray(u,float),0,1); s,u=np.broadcast_arrays(s,u); q=np.clip((s-h.sm)/(1-h.sm),0,1)**1.3; p=np.clip((h.sm-s)/h.sm,0,1); (a0,b0),(a1,b1),(a2,b2)=h.sect
        a=a1+(a2-a1)*q+(a0-a1)*p; b=b1+(b2-b1)*q+(b0-b1)*p; f=1-(1-u)**a; g=u**b; K,S=h.keel(s),h.sheer(s)
        return np.stack([h.half(s)*f,K+(S-K)*g,h.z0+(h.z1-h.z0)*s-h.cut*s**7*(1-g)**1.6+h.rake*(1-s)**9*(1-g)],-1)
    def nrm(h,s,u):
        e=.004; s=np.asarray(s,float); u=np.asarray(u,float); return norm(np.cross(h.pt(s,np.minimum(u+e,1))-h.pt(s,np.maximum(u-e,0)),h.pt(np.minimum(s+e,1),u)-h.pt(np.maximum(s-e,0),u)))
    def off(h,s,u,d): return h.pt(s,u)+h.nrm(s,u)*np.asarray(d)[...,None]
    def u_at(h,s,y): K,S=float(h.keel(s)),float(h.sheer(s)); us=np.linspace(0,1,200); return float(np.interp(y,h.pt(np.full(200,s),us)[:,1],us))
    def width(h,s,y,d=.05): return max(float(h.pt(s,h.u_at(s,y))[0])-d,.0)
    def s_of(h,z): return (z-h.z0)/(h.z1-h.z0)
    def skin(h,M,cols,th=.028,ns=20,lap=True):
        """cols = one (layer,tint,slot) per strake from the keel up; each strake overlaps the one below it"""
        n=len(cols); ue=np.linspace(0,1,n+1)**.92; s=1-(1-np.linspace(0,1,ns+1))**1.25
        for sg in(1,-1):
            for i,(lay,tint,slot) in enumerate(cols):
                a,b=ue[i],ue[i+1]; T=TS[LAY[lay]]; j=J(.07); o=rng.random(2)
                fr=np.minimum(1,(1-s)/.10+.15); rows=[(a,0,1),(a,th,1),(a,th,0),(a+(b-a)*.80,th*.44,0),(b,th*.30,0)]; sh=np.array([.45,.6,1.04,.98,.42 if i<n-1 else .8]); P=[];N=[];UV=[]
                for u,d,lip in rows:
                    p=h.off(s,np.full_like(s,u),d*fr); q=h.nrm(s,np.full_like(s,u)); 
                    if lip: q=norm(h.pt(s,np.full_like(s,max(u-.02,0)))-h.pt(s,np.full_like(s,u+.02)))
                    P.append(p*[sg,1,1]); N.append(q*[sg,1,1]); UV.append(np.stack([p[:,2]/T+o[0],np.full_like(s,(u*1.5+d)/T+o[1])],1))
                x=(0,0,0,slot); obj=M.newobj(); st=0 if i and lap else 2
                for A,B in((0,2),(2,5)):
                    if B<=st: continue
                    grid(M,np.array(P[A:B]),np.array(N[A:B]),np.array(UV[A:B]),lay,np.asarray(tint,float)*j*np.repeat(sh[A:B],ns+1)[:,None],x,obj)
    def inner(h,M,d=.045,u0=.12,tint=WL*.62,ns=18,nu=7):
        s=np.linspace(.012,.985,ns+1); u=np.linspace(u0,1.,nu); U_,S_=np.meshgrid(u,s,indexing='ij'); D=np.minimum(d,h.half(S_)*.8)
        for sg in(1,-1): P=h.off(S_,U_,-D); N=-h.nrm(S_,U_); grid(M,P*[sg,1,1],N*[sg,1,1],np.stack([P[...,2]/2,U_*.75],-1),'wood',(np.asarray(tint)*lerp(.38,1.08,smooth((U_-u0)/(1-u0)))[...,None]))
    def ribs(h,M,ss,d=.045,u0=.15,u1=.96,w=.045,t=.035,tint=WL*.55):
        for s in ss:
            u=np.linspace(u0,u1,5); 
            for sg in(1,-1): sweep(M,h.off(np.full(5,s),u,np.full(5,-d-t/2+.004))*[sg,1,1],-h.nrm(np.full(5,s),u)*[sg,1,1],w,t,'wood',np.asarray(tint)*J())
    def rail(h,M,tint=WL,x=None,w=.10,t=.045,s0=0.,s1=.985,dy=.012,n=17,lay='wood'):
        s=np.linspace(s0,s1,n)
        for sg in(1,-1): p=h.pt(s,1.)+np.stack([np.full(n,-.012),np.full(n,dy),0*s],1); sweep(M,p*[sg,1,1],(0,1,0),w,t,lay,tint,x=x)
    def rub(h,M,u,tint=WL,x=None,w=.04,t=.045,s0=.01,s1=.985,n=17,lay='wood'):
        s=np.linspace(s0,s1,n)
        for sg in(1,-1): sweep(M,h.off(s,np.full(n,u),np.full(n,.030))*[sg,1,1],h.nrm(s,np.full(n,u))*[sg,1,1],w,t,lay,tint,x=x)
    def stem(h,M,top=.14,tint=WD*1.3,w=.085,t=.11,x=None,lay='wood'):
        u=np.linspace(.02,1,10); p=h.pt(np.ones(10),u); p[:,0]=0; p[:,2]+=.012; p=np.concatenate([p,p[-1:]+[[0,top,top*.22]]]); sweep(M,p,norm(np.cross(np.gradient(p,axis=0),(-1,0,0))),w,t,lay,tint,x=x)
    def keelbar(h,M,tint=TAR,w=.07,t=.10): s=np.linspace(.02,.97,16); p=h.pt(s,0.); p[:,0]=0; p[:,1]-=.02; sweep(M,p,(0,1,0),w,t,'wood',tint)
    def transom(h,M,cols,d=.05):
        n=len(cols); ue=np.linspace(0,1,n+1)
        for i,(lay,tint,slot) in enumerate(cols):
            u=np.array([ue[i]+.0,ue[i+1]-.004]); L=h.pt(np.zeros(2),u); T=TS[LAY[lay]]; c=np.linspace(-1,1,5)
            for back,(zz,nz) in enumerate(((-.012,-1),(d,1))):
                P=np.array([[(l[0]*k*(1.012 if not back else .96),l[1],l[2]+zz) for k in c] for l in L]); N=np.tile((0,.12*-nz,nz),(2,5,1)).astype(float); 
                grid(M,P,norm(N),np.stack([P[...,0]/T,P[...,1]/T+i*.3],-1),lay if not back else 'wood',np.asarray(tint)*J(.06) if not back else WL*.6,(0,0,0,slot if not back else 0))
        p=h.pt(0.,1.); y=float(p[1]); x=np.linspace(-1,1,9); sweep(M,np.stack([x*p[0]*1.03,y+.045*(1-x*x)+.012,np.full(9,p[2]+.018)],1),(0,1,0),.10,.045,'wood',WL)
def laid(M,h,ss,y,n,tint=WL*.8,gap=.012,camber=0.,d=.05,under=True,t=.022,lay='wood',lim=9.):
    """planks that follow the hull: the outline is the hull's inside at that height, so nothing gaps or pokes out"""
    s=np.asarray(ss,float); z=h.z0+(h.z1-h.z0)*s; yy=np.array([y(q) if callable(y) else y for q in s]); w=np.array([min(h.width(q,v,d),lim) for q,v in zip(s,yy)]); e=np.linspace(-1,1,n+1); T=TS[LAY[lay]]
    if under: P=np.stack([np.stack([w*k,yy-t*.8+camber*(1-k*k),z],1) for k in np.linspace(-1,1,5)]); grid(M,P,np.tile((0,1,0),(*P.shape[:2],1)).astype(float),P[...,[2,0]]/T,lay,np.asarray(tint)*.28)
    for k in range(n):
        a,b=e[k],e[k+1]; o=rng.random(2); rows=[]; g=lambda W:np.minimum(gap/np.maximum(W,.05),(b-a)*.3)
        for f,dy,nx in((a,-t,-1),(a,-.006,-.7),(a,0,0),(b,0,0),(b,-.006,.7),(b,-t,1)):
            sgn=1 if f==a else -1; inn=(.5 if abs(nx)>.9 else .5 if abs(nx)>.5 else 1.0); xx=w*(f+sgn*g(w)*inn); rows.append((np.stack([xx,yy+dy+camber*(1-(xx/np.maximum(w,.05))**2),z],1),np.tile(norm((nx,1-abs(nx)*.6,0)),(len(s),1))))
        P=np.array([r[0] for r in rows]); N=np.array([r[1] for r in rows]); grid(M,P,N,np.stack([P[...,2]/T+o[0],P[...,0]/T+o[1]],-1),lay,np.asarray(tint)*J(.16))
def thwart(M,h,z,y,w=.24,t=.04,tint=WL,d=.03,knees=True):
    s=h.s_of(z); hw=h.width(s,y,d); M.box((0,y-t/2,z),(2*hw,t,w),'wood',tint,ch=.01,axis=0,seg=4)
    if knees:
        for sg in(1,-1): M.box((sg*hw*.62,y-t-.10,z),(.05,.2,w*.7),'wood',tint*.8,ch=.006)
def furled(M,a,b,r,n=26,tint=(2.9,2.75,2.45),ties=7,seg=9):
    a=np.asarray(a,float);b=np.asarray(b,float); t=np.linspace(0,1,n); q=rng.random(4)*6; p=a+(b-a)*t[:,None]; p[:,1]-=.03*np.sin(np.pi*t)
    f=lambda v:(.28+.72*np.sin(np.pi*min(max(v*.94+.03,0),1))**.45)*(1+.10*math.sin(v*ties*2*math.pi+math.pi/2)+.05*math.sin(v*61+q[0]))
    M.tube(p,r,seg,'rope',tint,rf=f,uvs=5,flat=.85)
    for k in range(ties): v=(k+.75)/(ties+.5); c=a+(b-a)*v; B=basis(b-a); ring(M,c-[0,.03*math.sin(np.pi*v),0],r*.98*f(v)*.96,.011,B,'rope',ROPE*1.1)
def sailcloth(M,quad,belly,nu=13,nv=12,panels=5,tint=(2.95,2.82,2.50),bow=.10,rope=.017,sway=.05,twist=0.):
    """quad = tack, clew, peak, throat (or tack, clew, head, head). Belly blows to +x. Seams and hems are woven into the colour"""
    a,b,c,d=[np.asarray(q,float) for q in quad]; us=[]
    for k in range(panels): us+=[k/panels+.010,(k+.5)/panels,(k+1)/panels-.010]
    us=np.array([0]+us+[1]); dark=np.array([1]+[1.03,1.0,1.03]*panels+[1]); vs=np.linspace(0,1,nv+1); vs=np.sort(np.concatenate([vs,[.035,.965]])); U_,V_=np.meshgrid(us,vs,indexing='ij')
    L=a+(d-a)*V_[...,None]; R=b+(c-b)*V_[...,None]; P=L+(R-L)*U_[...,None]; bz=np.sin(np.pi*U_**.8)*np.sin(np.pi*(V_*.86+.10))**.9; 
    le=norm((d+c)/2-(a+b)/2); P=P+np.array([1.,0,0])*(belly*bz)[...,None]; P=P-le*(bow*np.sin(np.pi*U_)*(1-V_)**3)[...,None]   # foot curves down
    P[...,0]+=twist*U_*V_; N=gridn(P); 
    if N[...,0].mean()<0: N=-N
    T=np.ones((*U_.shape,3))*np.asarray(tint)*dark[:,None,None]
    for k in range(panels): T[1+3*k:4+3*k]*=J(.05)
    for i in range(panels-1): T[3+3*i:5+3*i]*=.60
    T[:,[0,-1]]*=.86; T[[0,-1]]*=.86; X=np.zeros((*U_.shape,4)); X[...,2]=np.clip(np.sin(np.pi*U_)*np.sin(np.pi*V_),0,1)*sway
    lu=np.linalg.norm(b-a); lv=np.linalg.norm(d-a); grid(M,P,N,np.stack([U_*lu*4,V_*lv*4],-1),'rope',T,X)
    e=np.concatenate([P[:,0],P[-1,1:],P[-2::-1,-1],P[0,-2:0:-1]]); k=np.linalg.norm(np.diff(np.concatenate([e,e[:1]]),axis=0),axis=1)>1e-3; M.tube(e[k],rope,5,'rope',ROPE*2.2,closed=True); return P
def stay(M,a,b,r=.011,sag=0.): M.tube(caten(a,b,sag,2 if sag==0 else 7),r,4,'rope',ROPE*.8)
def deadeye(M,p): M.lathe([(1e-3,-.03),(.035,-.028),(.042,0),(.035,.028),(1e-3,.03)],p,7,'wood',WD*1.6)
def fender(M,p,r=.075,h=.30): x,y,z=p; M.lathe([(1e-3,-h/2),(r*.6,-h*.46),(r,-h*.25),(r*1.03,0),(r,h*.25),(r*.6,h*.46),(1e-3,h/2)],p,8,'rope',ROPE*.72,uvs=2); M.tube([(x,y+h*.45,z),(x*.985,y+h*.45+.22,z)],.009,4,'rope',ROPE)
def oar(M,L=2.6,inb=.8,tint=WL*1.25):
    """along +x (outboard), pivot at the origin"""
    M.cyl((-inb,0,0),(L-inb-.62,0,0),.024,.021,8,'wood',tint,n=3); M.cyl((-inb-.02,0,0),(-inb+.17,0,0),.019,.019,7,'wood',tint*.8,ch=.006)
    n=7; t=np.linspace(0,1,n); wd=lerp(.05,.17,smooth(t*1.6)); sweep(M,np.stack([L-inb-.64+.66*t,0*t,0*t],1),(0,1,0),wd,lerp(.036,.016,t),'wood',tint,ch=.006); M.lathe([(.028,-.12),(.036,-.11),(.036,.11),(.028,.12)],(0,0,0),8,'rope',ROPE*.6,R=rotZ(-math.pi/2))

meshes=[]; meta=dict(units='m',paint='aX.w 1 main, 2 accent, 3 trim, 9 glass')
def out(name,M,**ex):
    a=M.arrays(); assert np.isfinite(a['P']).all() and np.isfinite(a['N']).all(),name
    e=dict(tris=len(a['F']),lo=a['P'].min(0).round(3).tolist(),hi=a['P'].max(0).round(3).tolist(),**{k:(np.round(np.asarray(v,float),3).tolist() if not isinstance(v,(int,str)) else v) for k,v in ex.items()}); meshes.append(geo_mesh(name,a,e)); print('%-10s'%name,'tris',e['tris'],'verts',len(a['P']),e['lo'],e['hi'])
PA=('paint',(1,1,1),1); AC=('paint',(1,1,1),2); TR=('paint',(1,1,1),3); BT=('wood',TAR*2.2,0)

# ================================================================== fishing boat, 6 m
def fishing():
    M=Mesh(); h=Hull(-2.85,3.10,.99,.70,.44,(.70,.56,1.02),(-.12,-.34,-.22),cut=.62,rake=.16)
    h.skin(M,[BT,BT,BT,BT,PA,PA,PA,AC]); h.keelbar(M); h.inner(M); h.ribs(M,np.linspace(.09,.86,9)); h.transom(M,[BT,BT,PA,PA,AC]); h.stem(M,.17)
    h.rail(M,WL*1.05); h.rub(M,.885,x=(0,0,0,3),lay='paint',tint=(1,1,1)); FY=.15
    laid(M,h,np.linspace(.015,.83,12),FY,8); laid(M,h,np.linspace(.745,.965,7),lambda s:float(h.sheer(s))-.10,6,WL*.95,camber=.04); s=.745; w=h.width(s,float(h.sheer(s))-.10); y=float(h.sheer(s))-.10
    z=h.z0+(h.z1-h.z0)*s
    for k in range(5): a=-w+2*w*(k+.5)/5; M.box((a,(FY+y)/2,z),(2*w/5-.01,y-FY+.02,.035),'wood',WL*.7*J(.15),ch=.006)
    M.box((0,y+.012,z-.01),(2*w,.06,.07),'wood',WL,ch=.012,axis=0,seg=3)
    thwart(M,h,-.95,.50,.27); thwart(M,h,.72,.53,.30)
    # stern sheets
    laid(M,h,np.linspace(.012,.16,4),.47,4,WL*.92); s=.16; w=h.width(s,.47); M.box((0,.445,h.z0+(h.z1-h.z0)*s),(2*w,.06,.05),'wood',WL*.8,ch=.01,axis=0)
    # rudder and tiller
    zt=float(h.pt(0.,1.)[2])-.05; pr=[(-.02,-.36),(-.34,-.36),(-.40,-.20),(-.30,.30),(-.20,.86),(-.02,.86)]
    M.push(rotY(-math.pi/2),(0,0,0)); M.pop(); M.push(rotY(-math.pi/2)@np.diag([1,1,1.]),(0,0,zt)); M.prism([(q[0],q[1]) for q in pr],.05,'wood',WD*1.2,bev=.012); M.pop()
    for y in(.12,.52): M.box((0,y,zt+.0),(.075,.05,.16),'iron',IRON,ch=.006)
    sweep(M,[(0,.80,zt-.16),(0,.86,zt+.06),(0,.90,zt+.5),(0,.90,zt+1.0)],(0,1,0),[.06,.06,.05,.036],[.07,.07,.05,.036],'wood',WL*1.2)
    # mast, gaff bundle, stays, lantern
    mz=.72; mh=4.25; M.cyl((0,FY,mz),(0,mh,mz-.10),.068,.042,10,'wood',WL*1.25,n=5); M.lathe([(1e-3,0),(.055,.01),(.06,.05),(.03,.09),(1e-3,.10)],(0,mh,mz-.10),9,'wood',WD*1.8); M.lathe([(.085,.0),(.095,.02),(.095,.07),(.075,.085)],(0,.53,mz),10,'iron',IRON)
    M.cyl((0,1.72,mz-.02),(0,1.98,mz-2.75),.036,.028,8,'wood',WL*1.2,n=2); furled(M,(0,1.86,mz-.16),(0,2.09,mz-2.62),.125); M.lathe([(.075,-.05),(.085,-.03),(.085,.03),(.075,.05)],(0,1.72,mz-.03),9,'rope',ROPE)
    top=(0,mh-.18,mz-.09); s1=h.s_of(mz-.15)
    for sg in(1,-1): p=h.pt(s1,1.)*[sg,1,1]+[sg*.012,.0,0]; stay(M,top,p+[0,.22,0]); deadeye(M,p+[0,.20,0]); deadeye(M,p+[0,.05,0]); stay(M,p+[0,.20,0],p,.008); q=h.pt(s1-.09,1.)*[sg,1,1]; stay(M,top,q+[0,.2,0]); deadeye(M,q+[0,.18,0]); stay(M,q+[0,.18,0],q,.008)
    stay(M,top,(0,float(h.sheer(1.))+.10,h.z1-.05)); stay(M,top,(0,1.98,mz-2.70),.009); stay(M,(0,1.97,mz-2.68),(.0,.74,-2.72),.010,.05); ring(M,(0,.76,-2.72),.03,.008)
    M.tube([(0,2.62,mz-.02),(0,2.72,mz+.20),(0,2.68,mz+.34)],.014,5,'iron'); M.tube([(0,2.44,mz-.02),(0,2.54,mz+.12),(0,2.71,mz+.20)],.009,4,'iron'); lantern(M,(0,2.42,mz+.34),1.25); 
    # working gear: heaped net with cork floats, baskets of fish, oars, coil, anchor
    v,f=ico(2); d=1+.13*np.sin(v@np.array([5.,3,4]))+.09*np.sin(v@np.array([-7.,9,5])); p=v*d[:,None]*[.48,.33,.42]; p[:,1]=np.maximum(p[:,1],-.08); M.add(p+[-.20,.24,-1.55+.02],norm(v*[1,2.0,1]),p[:,[0,2]]*3,f,'rope',(.24,.33,.36))
    for k in range(11):
        t=np.linspace(0,1,14); a=k*.285+.2*rng.random(); q=np.stack([np.cos(a)*(t-.5)*1.9+.25*np.sin(t*7+k),0*t+.5,np.sin(a)*(t-.5)*1.9+.25*np.cos(t*6+k*2)],1); q=norm(q); dd=1+.13*np.sin(q@np.array([5.,3,4]))+.09*np.sin(q@np.array([-7.,9,5])); q=q*dd[:,None]*[.49,.34,.43]; M.tube(q+[-.20,.245,-1.53],.009,4,'rope',(.62,.74,.76))
    for k in range(8): a=k*.8+.3; r=.62+.2*rng.random(); q=norm([math.cos(a)*r,.75,math.sin(a)*r])*[.51,.36,.45]; M.lathe([(1e-3,-.05),(.045,-.035),(.052,0),(.045,.035),(1e-3,.05)],q+[-.20,.255,-1.53],8,'paint',hexc('#c96a4a') if k%2 else hexc('#e8d9b8'),R=rotZ(a)@rotX(1.1))
    basket(M,(.42,FY,-.20),.23,.24,5); basket(M,(-.40,FY,.18),.20,.22,0); basket(M,(.45,FY,.28),.17,.19,3)
    for sg,zz in((1,-.05),(1,.03)):
        M.push(rotY(math.pi/2+.03),(.60*sg+zz*.6,.585,.62)); oar(M,2.7,1.35); M.pop()
    coil(M,(-.24,float(h.sheer(.86))-.06,2.0),.16,3); M.lathe([(.05,0),(.05,.16),(.075,.17),(.07,.20),(1e-3,.21)],(.0,float(h.sheer(.9))-.08,2.42),9,'wood',WD*1.5)
    rings=[]
    for sg in(1,-1):
        for s in(.86,.10): p=h.off(s,.80,.03)*[sg,1,1]; mring(M,p,h.nrm(s,.80)*[sg,1,1]); rings.append(p+[sg*.04,-.09,0])
    for sg in(1,-1):
        for s in(.30,.62): fender(M,h.off(s,.82,.10)*[sg,1,1])
    glow(M,2.1); out('fishing',M,rings=rings,lamp=M.lamp,hw=1.05,len=6.0,z=[h.z0,h.z1])
# ================================================================== sailing boat, 8 m
def sailing():
    M=Mesh(); h=Hull(-3.75,4.0,1.10,.68,.46,(.86,.66,1.12),(-.14,-.35,-.22),cut=.85,rake=.30,bow=2.0)
    h.skin(M,[BT,BT,BT,BT,PA,PA,PA,PA,AC],ns=24); h.keelbar(M); h.inner(M,u0=.2); h.ribs(M,np.linspace(.08,.50,6)); h.transom(M,[BT,BT,PA,PA,AC]); h.stem(M,.12,w=.10)
    h.rail(M,WL*1.15,w=.12); h.rub(M,.88,x=(0,0,0,3),lay='paint',tint=(1,1,1)); h.rub(M,.60,x=(0,0,0,3),lay='paint',tint=(1,1,1),w=.025,t=.03,s0=.02); FY=.18; dk=lambda s:float(h.sheer(s))-.06
    laid(M,h,np.linspace(.012,.57,10),FY,9); laid(M,h,np.linspace(.54,.975,11),dk,9,WL*1.05,camber=.06); w=h.width(.54,dk(.54)); z=h.z0+(h.z1-h.z0)*.54; y=dk(.54)
    for k in range(7):
        a=-w+2*w*(k+.5)/7
        if k!=3: M.box((a,(FY+y)/2,z),(2*w/7-.008,y-FY+.04,.035),'wood',WL*.75*J(.15),ch=.006)
    M.box((0,(FY+y)/2-.02,z+.03),(2*w/7,y-FY-.06,.03),'wood',WD*.8,ch=.006); M.box((0,y+.05,z-.01),(2*w,.10,.07),'wood',WL*1.1,ch=.014,axis=0,seg=4)
    for sg in(1,-1):    # side benches
        s=np.linspace(.05,.52,9); zz=h.z0+(h.z1-h.z0)*s; wo=np.array([h.width(q,.50) for q in s]); 
        for k in range(3): c=wo-.075-.135*k; sweep(M,np.stack([sg*c,np.full(9,.50),zz],1),(0,1,0),.125,.032,'wood',WL*J(.12)*.95)
        c=wo-.41; sweep(M,np.stack([sg*c,np.full(9,.43),zz],1),(0,1,0),.03,.12,'wood',WL*.75)
        for q in(1,4,7): M.box((sg*c[q],(FY+.43)/2,zz[q]),(.045,.43-FY,.05),'wood',WL*.7,ch=.006)
    M.box((0,.505,-3.18),(1.1,.035,.34),'wood',WL,ch=.01,axis=0,seg=3)
    # hatch, bitts, coil, anchor on the foredeck
    y=dk(.70)+.05; zh=h.z0+(h.z1-h.z0)*.70; M.box((0,y+.06,zh+.25),(.62,.16,.60),'wood',WL*.9,ch=.02); 
    for k in range(4): M.box((-.255+.17*k,y+.155,zh+.25),(.16,.03,.68),'wood',WL*1.1*J(.12),ch=.008)
    y=dk(.90)+.03; zb=h.z0+(h.z1-h.z0)*.90
    for sg in(1,-1): M.box((sg*.12,y+.12,zb),(.075,.30,.075),'wood',WD*1.6,ch=.012)
    M.box((0,y+.16,zb),(.44,.06,.06),'wood',WD*1.6,ch=.012,axis=0); coil(M,(.34,dk(.82)+.04,zh+1.02),.17,3)
    # rudder
    zt=float(h.pt(0.,1.)[2])-.05; M.push(rotY(-math.pi/2),(0,0,zt)); M.prism([(-.02+.25,-.36),(-.30+.1,-.36),(-.44,-.18),(-.30,.40),(-.20,1.02),(-.02,1.02),(.06,.3)],.055,'wood',WD*1.2,bev=.012); M.pop()
    for yy in(.45,.78): M.box((0,yy,zt+.02),(.08,.05,.18),'iron',IRON,ch=.006)
    sweep(M,[(0,.96,zt-.16),(0,1.02,zt+.06),(0,1.06,zt+.6),(0,1.02,zt+1.2)],(0,1,0),[.06,.06,.05,.036],[.07,.07,.05,.036],'wood',WL*1.25)
    # spars. the boom swings out to +x so the sail reads as full
    mz=1.05; mh=6.55; yd=dk(h.s_of(mz)); M.cyl((0,FY,mz),(0,mh,mz-.16),.088,.045,11,'wood',WL*1.3,n=6); M.lathe([(1e-3,0),(.06,.01),(.065,.05),(.03,.09),(1e-3,.10)],(0,mh,mz-.16),9,'wood',WD*1.8); M.lathe([(.16,-.02),(.16,.05),(.11,.09)],(0,yd+.05,mz),12,'wood',WL)
    B0=np.array([0,1.52,mz-.10]); B1=np.array([.62,1.50,mz-4.15]); G0=np.array([0,4.35,mz-.14]); G1=np.array([.86,5.75,mz-2.75]); M.cyl(B0,B1,.045,.036,9,'wood',WL*1.25,n=3,ch=.01); M.cyl(G0,G1,.036,.028,8,'wood',WL*1.25,n=2,ch=.01)
    for c in(B0,G0): M.lathe([(.09,-.05),(.105,-.03),(.105,.03),(.09,.05)],(0,c[1],mz-.06),10,'rope',ROPE)
    d=lambda a,b,t:a+(b-a)*t; main=sailcloth(M,[B0+[0,.10,-.10],d(B0,B1,.96)+[0,.10,0],d(G0,G1,.95)+[0,-.07,0],G0+[0,-.09,-.10]],.62,panels=6,nv=13,sway=.06)
    for k in range(7): p=main[0,1+2*k]; ring(M,(0,p[1],mz-.03-.02*k/7),.10,.010,rotX(math.pi/2),'rope',ROPE*1.2)     # hoops round the mast
    for k in range(9): v=(k+.7)/9.6; ring(M,d(G0,G1,v)+[0,-.03,0],.05,.007,basis(G1-G0),'rope',ROPE*1.2)
    for k in range(5):      # reef points
        i=2+3*k; 
        for v in(4,): p=main[i,v]; M.tube([p+[.02,0,0],p+[.035,-.10,0],p+[.03,-.2,.01]],.006,3,'rope',ROPE*1.3)
    bs=np.array([0,1.22,h.z1+.85]); sweep(M,[(0,dk(.90)+.17,zb-.10),(0,1.16,h.z1-.1),bs],(0,1,0),[.10,.095,.06],[.10,.095,.06],'wood',WL*1.25,ch=.025)
    hd=np.array([0,5.70,mz-.02]); tk=bs+[0,.05,-.10]; cl=np.array([.62,1.42,mz-.15+.35]); L=hd-tk; sailcloth(M,[tk+L*.03,cl,tk+L*.955+[.02,-.04,-.03],tk+L*.95],.42,panels=4,nv=12,sway=.06)
    stay(M,tk-[0,.03,0],hd,.012); stay(M,cl,(.80,.95,-.9),.011,.05); stay(M,B1,(0,.92,-3.40),.012,.06); stay(M,(0,mh-.12,mz-.15),G1,.010); stay(M,(0,mh-.4,mz-.14),d(G0,G1,.5),.010); stay(M,(0,mh-.1,mz-.16),bs,.010)
    stay(M,bs+[0,-.03,-.05],(0,.10,h.z1-.28),.012)
    for sg in(1,-1):
        for q in(0,1,2): s1=h.s_of(mz-.30-.42*q); p=h.pt(s1,1.)*[sg,1,1]+[sg*.03,.0,0]; stay(M,(sg*.03,mh-.75,mz-.13),p+[0,.30,0],.011); deadeye(M,p+[0,.27,0]); deadeye(M,p+[0,.07,0]); stay(M,p+[0,.27,0],p+[0,.0,0],.009)
        for q in range(7):    # ratlines
            v=.06+q*.075; A=np.array([sg*.03,mh-.75,mz-.13]); f=lambda k:lerp(h.pt(h.s_of(mz-.30-.42*k),1.)*[sg,1,1]+[sg*.03,.30,0],A,v); stay(M,f(0),f(2),.007)
    # pennant and stern lantern on a curved iron
    t=np.linspace(0,1,9); P=np.stack([np.stack([.10*np.sin(t*6)*t,mh+.02+sg*.075*(1-t)+.0*t,mz-.17-.75*t],1) for sg in(-1,0,1)]); grid(M,P,gridn(P),np.stack([P[...,2],P[...,1]],-1),'paint',(1,1,1),(0,0,.0,2))
    M.tube([(0,.90,-3.62),(0,1.70,-3.70),(0,2.02,-3.58),(0,2.0,-3.40)],.020,6,'iron'); M.tube([(0,1.55,-3.69),(0,1.72,-3.56),(0,1.98,-3.52)],.011,4,'iron'); lantern(M,(0,1.76,-3.40),1.4)
    rings=[]
    for sg in(1,-1):
        for s in(.88,.09): p=h.off(s,.82,.03)*[sg,1,1]; mring(M,p,h.nrm(s,.82)*[sg,1,1]); rings.append(p+[sg*.04,-.09,0])
        for s in(.28,.60): fender(M,h.off(s,.82,.10)*[sg,1,1],.085,.34)
    glow(M,2.6); out('sailing',M,rings=rings,lamp=M.lamp,hw=1.18,len=8.0,z=[h.z0,h.z1])
# ================================================================== rowing ferry, 4.8 m
def skiff():
    M=Mesh(); h=Hull(-2.35,2.40,.90,.60,.47,(.66,.54,.86),(-.08,-.24,-.12),cut=.55,rake=.14,sect=((2.6,2.2),(3.4,3.0),(1.5,1.4)),bow=2.5)
    h.skin(M,[BT,BT,BT,PA,PA,AC],ns=18); h.keelbar(M,t=.07); h.inner(M,u0=.25,nu=6); h.ribs(M,np.linspace(.10,.88,8),w=.04,t=.03); h.transom(M,[BT,PA,PA,AC]); h.stem(M,.13)
    h.rail(M,WL*1.15,w=.105); h.rub(M,.86,x=(0,0,0,3),lay='paint',tint=(1,1,1)); FY=.11
    laid(M,h,np.linspace(.015,.90,12),FY,9,WL*.9); laid(M,h,np.linspace(.86,.965,4),lambda s:float(h.sheer(s))-.07,4,WL*1.0,camber=.02)
    thwart(M,h,.30,.50,.34,tint=WL*1.15); thwart(M,h,-.72,.48,.30,tint=WL*1.1); thwart(M,h,1.30,.48,.24,tint=WL*1.1)
    laid(M,h,np.linspace(.013,.235,5),.24,5,WL*1.0); w=h.width(.235,.24); M.box((0,.175,h.z0+(h.z1-h.z0)*.235),(2*w,.12,.035),'wood',WL*.8,ch=.008,axis=0)      # the ferryman stands here
    for sg in(1,-1):      # oarlock on a raised block
        p=h.pt(.235,1.)*[sg,1,1]; M.box(p+[-sg*.012,.065,0],(.07,.09,.26),'wood',WL,ch=.014)
    p=h.pt(.235,1.)*[-1,1,1]; piv=np.array([p[0]+.012,float(p[1])+.24,p[2]]); M.cyl(p+[.012,.10,0],piv-[0,.055,0],.018,.016,7,'iron',IRON); a=np.linspace(-.35,np.pi+.35,11); M.tube(np.stack([0*a,-.0-.052*np.sin(a),.052*np.cos(a)],1)+piv,.011,5,'iron',IRON)
    # lantern post at the bow
    zp=2.06; y=float(h.sheer(h.s_of(zp)))-.06; M.cyl((0,y-.05,zp),(0,y+1.22,zp+.02),.038,.028,9,'wood',WD*1.6,n=2); M.lathe([(.055,0),(.06,.03),(.045,.07)],(0,y+.0,zp),9,'iron',IRON); M.lathe([(1e-3,0),(.036,.01),(.04,.04),(1e-3,.075)],(0,y+1.21,zp+.02),8,'wood',WD*2)
    M.tube([(0,y+1.10,zp+.03),(0,y+1.22,zp+.14),(0,y+1.17,zp+.27)],.013,5,'iron'); M.tube([(0,y+.94,zp+.03),(0,y+1.03,zp+.11),(0,y+1.18,zp+.16)],.009,4,'iron'); lantern(M,(0,y+.93,zp+.27),1.15)
    # rope handrail, coil, cushion of folded cloth on the passenger seat, boat hook
    coil(M,(.30,FY+.01,1.72),.14,3); 
    for k,(c,ww) in enumerate((('#b98a5a',.52),('#6f8fa8',.50))): M.box((0,.514+.030*k,.30),(ww,.030,.30-.01*k),'rope',hexc(c)*2.4,ch=.012,axis=0,seg=3,uvs=5)
    M.push(rotY(-math.pi/2-.02),(.62,.50,.2)); M.cyl((-1.3,0,0),(1.3,0,0),.017,.017,7,'wood',WL*1.2,n=3); M.pop()
    s=np.linspace(.30,.80,3); 
    for sg in(1,-1):
        q=[h.off(v,.83,.034)*[sg,1,1] for v in(.30,.42,.54,.66,.78)]; 
        for a,b in zip(q,q[1:]): M.tube(caten(a,b,.055,7)+[sg*.012,0,0],.011,5,'rope',ROPE)
        for a in q: M.lathe([(1e-3,-.016),(.016,-.012),(.020,0),(.016,.012),(1e-3,.016)],a+[sg*.012,0,0],6,'iron',IRON)
    rings=[]
    for sg in(1,-1):
        for s in(.88,.09): p=h.off(s,.72,.03)*[sg,1,1]; mring(M,p,h.nrm(s,.72)*[sg,1,1]); rings.append(p+[sg*.04,-.09,0])
    glow(M,1.8); out('skiff',M,rings=rings,lamp=M.lamp,hw=.98,len=4.8,z=[h.z0,h.z1],seat=[0,.53,.30],floor=FY,rower=[.05,.24,-1.45],pivot=piv)
    O=Mesh(); oar(O,3.1,.95,WL*1.35); out('oar',O)
# ================================================================== drawbridge
def bridge():
    D=Mesh(); L=4.25; w=3.0; TOP=.048     # hinge at the origin, deck runs to +x, deck top a hair above the sill
    n=17; e=np.linspace(-.02,L,n+1)
    for i in range(n): c=(e[i]+e[i+1])/2; D.box((c,TOP-.0275,rng.normal()*.008),(e[1]-e[0]-.012,.055,w),'wood',WL*(.70+.42*rng.random()),R=rotY(.003*rng.normal()),ch=.010,seg=4,axis=2)
    for z in(-1.25,-.42,.42,1.25): D.beam((.10,TOP-.155,z),(L-.30,TOP-.155,z),.13,.20,'wood',WD*1.1,ch=.015,seg=5)
    for x in(.45,L-.42): D.box((x,TOP-.30,0),(.14,.10,w-.1),'wood',WD,ch=.012,axis=2,seg=4)
    for z in(-1,1): D.box((L/2,TOP+.012,z*(w/2-.05)),(L-.06,.075,.09),'wood',WL*.9,ch=.012,axis=0,seg=6); D.box((L-.02,TOP-.028,z*.75),(.05,.062,1.44),'iron',IRON,ch=.008,axis=2)
    for z in(-1.25,1.25):
        D.cyl((0,-.0-.02,z-.13),(0,-.02,z+.13),.045,seg=10,lay='iron',ch=.008); 
        for x in(1.2,2.9): D.box((x,TOP-.155,z),(.07,.215,.145),'iron',IRON,ch=.004)
    px=[.30,1.22,2.14,3.06,3.98]; H=.80
    for z in(-1,1):
        zz=z*(w/2-.06)
        for x in px: 
            D.box((x,TOP+H/2,zz),(.075,H,.075),'wood',WL*.85*J(),ch=.012,axis=1); D.lathe([(.048,0),(.052,.02),(.04,.055),(1e-3,.075)],(x,TOP+H,zz),8,'wood',WD*1.6); D.lathe([(.046,-.03),(.058,-.02),(.058,.02),(.046,.03)],(x,TOP+H-.10,zz),8,'rope',ROPE*.9)
            D.lathe([(.046,-.03),(.058,-.02),(.058,.02),(.046,.03)],(x,TOP+H*.48,zz),8,'rope',ROPE*.9)
        for a,b in zip(px,px[1:]):
            for yy in(TOP+H-.10,TOP+H*.48): D.tube(caten((a,yy,zz),(b,yy,zz),.07,9),.020,6,'rope',ROPE)
        D.box((4.0,.05,z*(w/2+.035)),(.13,.13,.05),'iron',IRON,ch=.01); ring(D,(4.0,.05,z*(w/2+.075)),.045,.012,rotY(0))
    out('deck',D,end=[4.0,.05,w/2+.075])
    A=Mesh(); z0=1.60; ay=.27      # balance beams ride on saddles above the lintel, so they clear it when tilted
    for z in(-z0,z0):
        A.beam((-2.75,ay,z),(4.15,ay-.0,z),.17,.21,'wood',WD*1.2,ch=.02,seg=9); A.box((0,.09,z),(.26,.20,.13),'iron',IRON,ch=.02); A.cyl((0,0,z-.13),(0,0,z+.13),.05,seg=10,lay='iron',ch=.01)
        for x in(-1.9,-.9,1.4,2.8,3.95): A.box((x,ay,z),(.06,.225,.185),'iron',IRON,ch=.004)
        A.box((4.0,.13,z),(.05,.22,.06),'iron',IRON,ch=.008); ring(A,(4.0,.03,z),.045,.012)
    for x,t in((3.55,.13),(1.6,.12),(-1.15,.13)): A.box((x,ay,0),(t,t,2*z0),'wood',WD*1.2,ch=.016,axis=2,seg=4)
    for s in(-1,1): A.beam((1.6,ay,s*z0),(3.55,ay,-s*z0),.07,.07,'wood',WD*1.1,ch=.01,seg=4)
    for k in range(5): A.box((-2.62+.24*k,ay-.02,0),(.225,.40+.0*k,2*z0-.20),'wood',WD*1.35*J(.2),ch=.03,axis=2,seg=4)    # the weight: five bolted baulks
    for z in(-.9,.9): A.box((-2.14,ay-.02,z),(1.24,.43,.08),'iron',IRON,ch=.006,axis=0)
    # rope to pull it down by hand
    A.tube([(-2.70,ay-.20,-.35),(-2.72,ay-.6,-.35),(-2.70,ay-1.35,-.33)],.017,5,'rope',ROPE); A.lathe([(1e-3,-.05),(.04,-.04),(.045,.03),(1e-3,.06)],(-2.70,ay-1.38,-.33),7,'rope',ROPE*.8)
    out('arms',A,tip=[4.0,.05,z0])
    C=Mesh(); n=34; a=np.array([0,0,0.]); b=np.array([.30,-3.97,-(z0-(w/2+.075))])      # chain from beam tip to deck lug: constant vector because deck and beams turn together
    for z in(-1,1):
        q=b*[1,1,z]; B=basis(q)
        for k in range(n):
            c=q*(k+.5)/n+[0,0,z*z0]; l=np.linalg.norm(b)/n*.72; R=B@(rotZ(math.pi/2) if k%2 else np.eye(3)); t=np.linspace(0,2*np.pi,9)[:-1]; C.tube(np.stack([.026*np.cos(t),0*t,l*np.sign(np.sin(t))*np.abs(np.sin(t))**.7],1)@R.T+c,.0095,4,'iron',IRON*1.5,closed=True)
    out('chains',C)
# ================================================================== house door: axis on the inner back edge, front face looks to +z
def door():
    M=Mesh(); w,h=1.05,2.15; t=.045; g=.014; W=w-2*g; y0=.014; H=h-y0-.012; n=6; hx=g; wy=1.46; wr=.155; cx=w/2
    for k in range(n):       # boards; the two in the middle stop for the round window
        a=hx+W*k/n+.003; b=hx+W*(k+1)/n-.003; c=(a+b)/2; tn=np.ones(3)*(.84+.24*rng.random())
        if k in(2,3): 
            for lo,hi in((y0,wy-wr-.0),(wy+wr,y0+H)): M.box((c,(lo+hi)/2,t/2),(b-a,hi-lo,t),'paint',tn,ch=.007,axis=1,seg=3,x=(0,0,0,1))
        else: M.box((c,y0+H/2,t/2),(b-a,H,t),'paint',tn,ch=.007,axis=1,seg=4,x=(0,0,0,1))
    for q in M.UV: q[:]=q[:,::-1]*1.35      # grain and flaking run up the boards
    # square light with a round brass-bound glass
    a=np.linspace(0,2*np.pi,21)[:-1]; ww=W/n
    M.lathe([(1e-3,.0),(wr*.96,.0)],(cx,wy,t*.52),20,'paint',PANE,R=rotX(math.pi/2),x=(5.5,1,0,9)); M.lathe([(1e-3,.0),(wr*.96,.0)],(cx,wy,t*.40),20,'paint',PANE,R=rotX(-math.pi/2),x=(5.5,1,0,9)); clear(M,2)
    for zz in(t+.004,-.004): M.tube(np.stack([cx+(wr+.012)*np.cos(a),wy+(wr+.012)*np.sin(a),0*a+zz],1),.021,6,'iron',BRASS*.55,closed=True)
    M.lathe([(wr+.002,0),(wr+.002,t)],(cx,wy,0),20,'wood',WD,R=rotX(math.pi/2)); M.box((cx,wy,t*.70),(.016,wr*2,.018),'iron',BRASS*.5,ch=.003); M.box((cx,wy,t*.70),(wr*2,.016,.018),'iron',BRASS*.5,ch=.003)
    for q in range(4):       # corner infill between round glass and the boards
        s=np.array([1 if q in(0,3) else -1,1 if q<2 else -1]); th=np.linspace(0,np.pi/2,7); P=[(ww*s[0]*.985,wr*s[1])]+[(wr*math.cos(v)*s[0],wr*math.sin(v)*s[1]) for v in th]; P=[(min(max(p[0],-ww*.985),ww*.985)+cx,p[1]+wy) for p in P]
        P=np.array(P); 
        for zz,nz in((t*.86,1),(t*.14,-1)): M.add(np.column_stack([P,np.full(len(P),zz)]),np.tile((0,0,nz),(len(P),1)),P[:,::-1]*.7,[(0,k,k+1) for k in range(1,len(P)-1)],'paint',(.9,.9,.9),x=(0,0,0,1))
    for y in(.36,1.88):      # strap hinges, front; ledges behind
        t_=np.linspace(0,1,9); wd=np.where(t_<.86,.062-.022*t_,.075*np.clip(1-(t_-.86)/.14,.12,1)); sweep(M,np.stack([hx+.0+t_*W*.80,0*t_+y,0*t_+t+.005],1),(0,1,0),.012,wd,'iron',IRON*1.15,ch=.003); M.cyl((.006,y-.075,t+.006),(.006,y+.075,t+.006),.015,seg=8,lay='iron',ch=.004)
        for q in(.12,.34,.58): M.lathe([(.015,0),(.013,.008),(1e-3,.013)],(hx+q*W,y,t+.010),7,'iron',IRON*1.4,R=rotX(math.pi/2))
        M.box((cx,y,-.012),(W*.94,.13,.026),'wood',WD*1.2,ch=.006,axis=0,seg=3)
    M.beam((hx+.10,.44,-.012),(hx+W-.10,1.80,-.012),.026,.11,'wood',WD*1.2,up=(1,-.6,0),ch=.006) if False else None
    for y in(1.02,): M.box((cx,y,-.012),(W*.94,.13,.026),'wood',WD*1.2,ch=.006,axis=0,seg=3)
    kx=hx+W*.885; M.lathe([(.050,0),(.050,.006),(.030,.014),(.018,.034),(1e-3,.040)],(kx,1.02,t),12,'iron',BRASS*.6,R=rotX(math.pi/2)); ring(M,(kx,.965,t+.026),.056,.0095,rotX(-.12),'iron',BRASS*.65); M.box((kx,.86,t+.003),(.035,.075,.008),'iron',BRASS*.5,ch=.002)
    M.box((cx,.14,t+.004),(W*.96,.17,.008),'iron',IRON*1.1,ch=.002,axis=0)      # kick plate
    out('door',M,w=w,h=h,t=t)
# ================================================================== clock hands (12 o'clock = +y, facing +z), bell, lens
def hands():
    for name,L,wd,z,tail in(('handL',.86,.060,.045,.24),('handS',.56,.085,.012,.17)):
        M=Mesh(); a=np.linspace(0,2*np.pi,17)[:-1]; hr=.075 if L>.7 else .10; hy=L*.66
        M.prism([(-wd*.42,-tail),(wd*.42,-tail),(wd*.5,0),(wd*.34,hy-hr*.95),(-wd*.34,hy-hr*.95),(-wd*.5,0)],.020,'iron',(1.1,1.05,1.3),bev=.004); M.prism([(-.010-wd*.35,hy+hr*.9),(wd*.35+.010,hy+hr*.9),(0,L)],.020,'iron',(1.1,1.05,1.3),bev=.004)
        ring(M,(0,hy,0),hr,.016,np.eye(3),'iron',(1.1,1.05,1.3)); M.lathe([(1e-3,-tail-.045),(.045,-tail-.03),(.055,-tail),(.045,-tail+.03),(1e-3,-tail+.045)],(0,0,0),10,'iron',(1.1,1.05,1.3)) if L>.7 else None
        M.lathe([(.075,-.012),(.080,.0),(.070,.016),(1e-3,.022)] if L<.7 else [(.055,-.012),(.060,.008),(.045,.022),(1e-3,.030)],(0,0,0),14,'iron',BRASS*.7,R=rotX(math.pi/2))
        a_=[P.__iadd__([0,0,z]) for P in M.P]; out(name,M)
def bell():
    M=Mesh(); prof=[(.43,-.96),(.505,-.95),(.515,-.905),(.47,-.83),(.405,-.70),(.355,-.55),(.325,-.38),(.30,-.24),(.24,-.145),(.13,-.11),(1e-3,-.10)]; inn=[(.43,-.96),(.44,-.88),(.37,-.70),(.32,-.52),(.285,-.30),(.18,-.17),(1e-3,-.15)][::-1]
    o=M.lathe(prof,(0,0,0),28,'iron',BRONZE); M.lathe(inn,(0,0,0),20,'iron',BRONZE*.45,obj=o)
    for y,r in((-.775,.446),(-.735,.426),(-.30,.316),(-.265,.309)): a=np.linspace(0,2*np.pi,29)[:-1]; M.tube(np.stack([r*np.cos(a),0*a+y,r*np.sin(a)],1),.010,5,'iron',BRONZE*1.25,closed=True)
    for k in range(8):       # cast crescents round the waist
        a=k*math.pi/4; r=.372; q=np.linspace(.6,2*np.pi-.6,10); P=np.array([(.062*math.cos(v),.062*math.sin(v)) for v in q]+[(.026+.046*math.cos(v),.046*math.sin(v)) for v in q[::-1]]); M.push(rotY(a)@rotX(.22),(r*math.sin(a),-.545,r*math.cos(a))); M.prism(P,.026,'iron',BRONZE*1.35,bev=.006); M.pop()
    for z in(-.07,.07): t=np.linspace(0,np.pi,9); M.tube(np.stack([.10*np.cos(t),-.12+.15*np.sin(t),0*t+z],1),.026,7,'iron',BRONZE)
    M.box((0,.04,0),(2.86,.20,.22),'wood',WD*1.3,ch=.03,axis=0,seg=6)
    for x in(-.85,-.16,.16,.85): M.box((x,.04,0),(.07,.215,.235),'iron',IRON,ch=.006)
    sweep(M,[(1.05,.10,0),(1.05,.10,.25),(1.05,.02,.62)],(0,1,0),.06,.07,'wood',WD*1.4); M.tube([(1.05,.0,.60),(1.05,-.7,.61),(1.05,-1.45,.60)],.014,5,'rope',ROPE)
    out('bell',M); C=Mesh(); C.cyl((0,0,0),(0,-.62,0),.020,.024,7,'iron',IRON); C.lathe([(1e-3,-.80),(.06,-.785),(.085,-.72),(.078,-.65),(.035,-.60),(1e-3,-.59)],(0,0,0),12,'iron',IRON*1.4); ring(C,(0,.02,0),.035,.012); out('clapper',C,top=[0,-.20,0])
def lens():
    """turning optic round the fixed lamp (radius .48). Stepped glass rings, two bull's eyes that look along +x and -x"""
    M=Mesh(); GL=np.array([.62,.70,.64]); gx=(.85,0,0,0); a0=.40
    a=np.linspace(0,2*np.pi,33)[:-1]
    for y,r in((-.74,.86),(.74,.80)): M.lathe([(r-.09,y-.03),(r+.0,y-.03),(r+.02,y),(r+.0,y+.03),(r-.09,y+.03),(r-.09,y-.03)],(0,0,0),32,'iron',BRASS)
    for k in range(9):      # side prisms: skip the two sectors that hold the bull's eyes
        y=-.60+.15*k; r=.80-.05*abs(k-4)/4*2.0; d=.055
        for s in(0,1): clear(M); M.lathe([(r-.075,y-d*.55),(r,y-d),(r+.018,y),(r,y+d*.7),(r-.075,y+d*.35)],(0,0,0),12,'paint',GL,a0=math.pi*s+ -math.pi/2+math.pi/2 - (math.pi/2-a0-.12),a1=math.pi*s+(math.pi/2-a0-.12),x=gx)
    clear(M)
    for s in(1,-1):         # bull's eye panels, concentric steps
        R=rotZ(-s*math.pi/2); c=(s*.70,0,0); M.lathe([(1e-3,.10),(.06,.095),(.11,.075),(.13,.045)][::-1],c,20,'paint',GL*1.1,R=R,x=(1.6,0,0,0))
        clear(M)
        for i in range(5): clear(M); r=.165+.080*i; M.lathe([(r+.045,.0),(r+.045,.03),(r+.012,.075-.006*i),(r-.012,.06),(r-.018,.0)],c,28,'paint',GL,R=R,x=(1.25-.10*i,0,0,0))
        clear(M); t=np.linspace(0,2*np.pi,29)[:-1]; M.tube(np.stack([0*t+s*.72,.555*np.cos(t),.555*np.sin(t)],1),.026,6,'iron',BRASS,closed=True)
    for k in range(8):      # brass ribs
        q=(k+.5)*math.pi/4; x,z=math.sin(q),math.cos(q); M.tube([(.83*x,-.74,.83*z),(.865*x,-.35,.865*z),(.875*x,0,.875*z),(.85*x,.35,.85*z),(.78*x,.74,.78*z)],.019,5,'iron',BRASS)
    M.lathe([(.80,-.86),(.84,-.85),(.84,-.78),(.60,-.76),(.58,-.84)],(0,0,0),32,'iron',BRASS*.8); 
    for k in range(6): q=k*math.pi/3; M.lathe([(1e-3,-.03),(.05,-.025),(.055,0),(.05,.025),(1e-3,.03)],(.74*math.sin(q),-.885,.74*math.cos(q)),9,'iron',BRASS*.7,R=rotY(q)@rotX(math.pi/2))
    M.lathe([(1e-3,.80),(.50,.79),(.78,.74)][::-1],(0,0,0),24,'iron',BRASS*.6); out('lens',M)
def wallring():
    M=Mesh(); M.box((0,0,.012),(.15,.15,.024),'iron',IRON,ch=.006); M.lathe([(.028,0),(.024,.05),(1e-3,.06)],(0,.03,.02),8,'iron',IRON,R=rotX(math.pi/2)); ring(M,(0,-.055,.055),.085,.013,rotX(-.25)); out('wallring',M)
for f in(fishing,sailing,skiff,bridge,door,hands,bell,lens,wallring): f()
save(OUT,meshes,meta)
