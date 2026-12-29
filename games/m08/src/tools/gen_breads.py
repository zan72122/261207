"""12 bread shapes + the big celebration loaf. SDF -> low poly mesh + object-space normal / crust mask textures."""
import sys,os,numpy as np,time
from multiprocessing import Pool
from PIL import Image
from sdf import *
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)

def seg2(P,a,b):
    """distance in xz plane to a segment"""
    q=P[:,[0,2]]; a=V(*a);b=V(*b); ba=b-a; pa=q-a; h=np.clip((pa@ba)/np.dot(ba,ba),0,1); return length(pa-h[:,None]*ba)
def line2(P,pts): return np.minimum.reduce([seg2(P,pts[i],pts[i+1]) for i in range(len(pts)-1)])
def score(o,P,dist,w=0.045,dep=0.05,lip=0.018,ymin=0.25):
    """baker's cut: groove with a raised lip, pale inside"""
    m=ss(ymin,ymin+0.12,P[:,1]); g=np.exp(-(dist/w)**2)*m
    o['d']=o['d']+dep*g-lip*np.exp(-((dist-w*1.9)/(w*0.8))**2)*m; o['br']=o['br']-0.55*g; return o
def base(P,d,fl=0.0,k=0.1): return smax(d,fl-P[:,1],k)
def new(P,d): 
    z=np.zeros(len(P),dtype=F); return dict(d=d,acc=z.copy(),choc=z.copy(),br=z.copy())
def add(o,d2,k,acc=None,choc=None,br=0.0):
    w=smixw(d2,o['d'],max(k,0.012)); o['d']=smin(o['d'],d2,k) if k>0 else np.minimum(o['d'],d2)
    w=ss(0.2,0.8,w) 
    for n,val in(('acc',acc),('choc',choc)):
        if val is not None: o[n]=o[n]*(1-w)+val*w
        elif acc is not None or choc is not None: o[n]=o[n]*(1-w)
    o['br']=o['br']+br*w; return o
def eyes(o,P,x,y,z,r=0.085):
    for s in(-1,1): o=add(o,ellipsoid(P,(s*x,y,z),(r,r*0.75,r*1.12)),0.0,choc=1.0)
    return o
def paint(o,ch,w): o[ch]=np.maximum(o[ch],w); return o

def b_round(P):
    o=new(P,base(P,ellipsoid(P,(0,0.24,0),(0.88,0.60,0.88))))
    w=0.03*np.sin(P[:,0]*5+1); a=seg2(P+V(0,0,1)*w[:,None],(-0.62,0.0),(0.62,0.0)); b=seg2(P+V(1,0,0)*(0.03*np.sin(P[:,2]*5))[:,None],(0.0,-0.62),(0.0,0.62))
    o=score(o,P,np.minimum(a,b),0.075,0.085,0.03,0.35); return o
def b_star(P):
    d=ellipsoid(P,(0,0.24,0),(0.52,0.44,0.52))
    for i in range(5):
        a=i*2*np.pi/5; d=smin(d,cone(P,(0,0.26,0),(np.sin(a)*0.84,0.17,-np.cos(a)*0.84),0.36,0.15),0.10)
    o=new(P,base(P,d))
    l=np.minimum.reduce([seg2(P,(np.sin(i*2*np.pi/5)*0.16,-np.cos(i*2*np.pi/5)*0.16),(np.sin(i*2*np.pi/5)*0.70,-np.cos(i*2*np.pi/5)*0.70)) for i in range(5)])
    return score(o,P,l,0.045,0.05,0.02,0.24)
def b_heart(P):
    d=None
    for s in(-1,1):
        c=cone(P,(s*0.36,0.27,-0.26),(s*0.03,0.17,0.72),0.42,0.17); d=c if d is None else smin(d,c,0.07)
    o=new(P,base(P,d))
    x=P[:,0]; z=P[:,2]; zz=np.abs(((x*2.6+10)%1)-0.5)*2
    band=np.abs(z+0.12-(zz-0.5)*0.42-0.10*x); w=(1-ss(0.055,0.075,band))*ss(0.36,0.46,P[:,1])*(1-ss(0.58,0.68,np.abs(x)))
    o['d']=o['d']-0.034*(1-ss(0.02,0.085,band))*ss(0.36,0.46,P[:,1])*(1-ss(0.58,0.68,np.abs(x))); return paint(o,'acc',w)
def b_moon(P):
    c=V(0,0.0,0.52); q=P-c; th=np.arctan2(q[:,0],-q[:,2]); Rm=0.62; amax=1.72
    t=np.clip(th/amax,-1.08,1.08); at=np.abs(t); rho=np.sqrt(q[:,0]**2+q[:,2]**2)
    # clamp beyond the tips
    thc=np.clip(th,-amax,amax); cx=np.sin(thc)*Rm; cz=-np.cos(thc)*Rm
    y0=0.05+0.33*(1-at**1.6*0.62)
    twist=(q[:,1]-y0)*0.10*np.sign(t)+ (rho-Rm)*0.22*np.sign(t)
    s=(at+twist)*4.2+0.5; seg=np.floor(s); fr=s-seg
    s0=np.clip(1-(seg-0.0)/5.0,0.0,1); r=0.12+0.28*s0**0.85
    r=r+0.055*(1-ss(0.0,1.0,fr))-0.035*ss(0.82,1.0,fr)
    d=np.sqrt((q[:,0]-cx)**2+(q[:,2]-cz)**2+((q[:,1]-y0)/0.92)**2)-r
    o=new(P,base(P,d*0.72)); g=ss(0.80,0.99,fr)+(1-ss(0.0,0.06,fr)); o['br']=o['br']-0.50*g+0.22*(1-ss(0.0,0.5,fr)); 
    st=0.5+0.5*np.sin(fr*22+rho*4); o['br']=o['br']-0.10*st; return o
def b_flower(P):
    d=None
    for i in range(6):
        a=i*np.pi/3; M=R(('y',-np.degrees(a))); e=ellipsoid_r(P,(np.sin(a)*0.54,0.22,-np.cos(a)*0.54),(0.30,0.28,0.40),M); d=e if d is None else smin(d,e,0.035)
    o=new(P,base(P,d))
    l=np.minimum.reduce([seg2(P,(np.sin(i*np.pi/3)*0.4,-np.cos(i*np.pi/3)*0.4),(np.sin(i*np.pi/3)*0.74,-np.cos(i*np.pi/3)*0.74)) for i in range(6)]); o=score(o,P,l,0.05,0.055,0.02,0.26)
    ring=torus(P,(0,0.40,0),0.25,0.085); o=add(o,ring,0.03,br=0.1)
    return add(o,ellipsoid(P,(0,0.40,0),(0.25,0.15,0.25)),0.02,acc=1.0)
def b_fish(P):
    P=P*V(-1,1,1)
    d=ellipsoid(P,(-0.18,0.25,0),(0.72,0.44,0.50))
    d=smin(d,cone(P,(0.42,0.2,0),(0.84,0.17,-0.38),0.17,0.18),0.09); d=smin(d,cone(P,(0.42,0.2,0),(0.84,0.17,0.38),0.17,0.18),0.09)
    d=smin(d,cone(P,(-0.25,0.2,-0.40),(0.10,0.16,-0.62),0.17,0.10),0.08); d=smin(d,cone(P,(-0.15,0.2,0.42),(0.10,0.16,0.60),0.13,0.08),0.08)
    o=new(P,base(P,d)); x=P[:,0]; z=P[:,2]; gx,gz=0.19,0.22
    best=np.full(len(P),9.0,dtype=F)
    for off in(0,1):
        cx=(np.round((x-off*gx*0.5)/gx)*gx+off*gx*0.5); 
        for sh in(-1,0,1):
            cxx=cx+sh*gx; k=np.round((cxx/gx)*2).astype(int)&1
            cz=np.round((z-k*gz*0.5)/gz)*gz+k*gz*0.5; rr=np.sqrt((x-cxx)**2+(z-cz)**2); 
            ok=(x>cxx-0.01); best=np.minimum(best,np.where(ok,np.abs(rr-0.115),9))
    m=ss(-0.42,-0.34,x)*(1-ss(0.26,0.36,x)); o=score(o,P,np.where(m>0.02,best/np.maximum(m,0.05),9),0.028,0.036,0.010,0.28)
    gill=np.abs(np.sqrt((x+0.86)**2+z**2)-0.44); o=score(o,P,gill+9*(np.abs(z)>0.3),0.035,0.045,0.014,0.25)
    o=add(o,ellipsoid(P,(-0.60,0.53,-0.16),(0.085,0.065,0.085)),0.0,choc=1.0); 
    for s in(-1,1): 
        for i in range(3): o=score(o,P,seg2(P,(0.56,s*(0.12+0.05*i)),(0.86,s*(0.24+0.13*i))),0.022,0.028,0.006,0.16)
    return o
def ear_in(o,P,c,r,M=None,acc=1.0,dep=0.045):
    q=(P-V(*c)); q=q@M if M is not None else q; e=np.sqrt((q[:,0]/r[0])**2+(q[:,2]/r[1])**2); w=1-ss(0.72,1.0,e); up=ss(0.16,0.26,P[:,1])
    o['d']=o['d']+dep*(1-ss(0.3,1.05,e))*up; return paint(o,'acc',w*up*acc)
def smile(o,P,cz,w=0.13,r=0.026,y=0.5,cx=0.0):
    """two little arcs under the nose"""
    x=P[:,0]-cx; z=P[:,2]; d=np.minimum(np.abs(np.sqrt((x-w*0.5)**2+(z-cz)**2)-w*0.5)+9*(z<cz),np.abs(np.sqrt((x+w*0.5)**2+(z-cz)**2)-w*0.5)+9*(z<cz)); m=(1-ss(r*0.6,r*1.1,d))*ss(y-0.1,y,P[:,1]); o['d']=o['d']+0.014*m; return paint(o,'choc',m)
def b_bear(P):
    d=ellipsoid(P,(0,0.27,0.08),(0.80,0.52,0.70))
    for s in(-1,1): d=smin(d,ellipsoid(P,(s*0.57,0.23,-0.52),(0.29,0.27,0.28)),0.06)
    o=new(P,base(P,d))
    for s in(-1,1): o=ear_in(o,P,(s*0.57,0,-0.53),(0.17,0.16))
    o=add(o,ellipsoid(P,(0,0.66,0.32),(0.29,0.17,0.21)),0.035,acc=0.75,br=-0.35); o=eyes(o,P,0.33,0.70,-0.02); o=add(o,ellipsoid(P,(0,0.82,0.23),(0.11,0.065,0.075)),0.0,choc=1.0)
    return smile(o,P,0.33,0.15,0.026,0.6)
def b_rabbit(P):
    d=ellipsoid(P,(0,0.26,0.36),(0.66,0.50,0.56))
    for s in(-1,1): d=smin(d,poly(P,[(s*0.24,0.20,0.0),(s*0.31,0.22,-0.42),(s*0.36,0.19,-0.80)],[0.20,0.215,0.15]),0.05)
    o=new(P,base(P,d))
    for s in(-1,1): o=ear_in(o,P,(s*0.315,0,-0.44),(0.105,0.33),rot('y',s*8))
    for s in(-1,1): o=add(o,ellipsoid(P,(s*0.09,0.66,0.50),(0.13,0.12,0.115)),0.03,br=-0.2)
    o=add(o,ellipsoid(P,(0,0.76,0.42),(0.075,0.055,0.055)),0.0,acc=1.0); o=smile(o,P,0.545,0.13,0.022,0.5); return eyes(o,P,0.29,0.68,0.30)
def b_cat(P):
    d=ellipsoid(P,(0,0.27,0.14),(0.80,0.51,0.66))
    for s in(-1,1): d=smin(d,cone(P,(s*0.42,0.22,-0.26),(s*0.60,0.17,-0.76),0.30,0.09),0.05)
    o=new(P,base(P,d))
    for s in(-1,1): o=ear_in(o,P,(s*0.52,0,-0.48),(0.11,0.20),rot('y',s*20))
    for s in(-1,1):
        for i in range(3): o=score(o,P,seg2(P,(s*0.42,0.26+0.10*i),(s*0.68,0.20+0.15*i)),0.024,0.032,0.008,0.22)
        o=add(o,ellipsoid(P,(s*0.10,0.68,0.33),(0.135,0.115,0.115)),0.03,br=-0.2)
    for i,(x,l) in enumerate([(-0.15,0.18),(0,0.26),(0.15,0.18)]): o=score(o,P,seg2(P,(x,-0.34),(x*0.8,-0.34+l)),0.035,0.035,0.01,0.25)
    o=add(o,ellipsoid(P,(0,0.79,0.25),(0.075,0.05,0.055)),0.0,acc=1.0); o=smile(o,P,0.37,0.14,0.022,0.5); return eyes(o,P,0.33,0.70,0.06)
def b_turtle(P):
    d=ellipsoid(P,(0,0.22,0.70),(0.27,0.27,0.27))
    for sx in(-1,1):
        for sz in(-1,1): d=smin(d,cone(P,(sx*0.42,0.16,sz*0.36-0.08),(sx*0.76,0.14,sz*0.62-0.08),0.19,0.17),0.05)
    d=smin(d,cone(P,(0,0.12,-0.6),(0,0.08,-0.92),0.14,0.05),0.05); o=new(P,base(P,d))
    sh=ellipsoid(P,(0,0.22,-0.08),(0.70,0.56,0.68)); q=(P-V(0,0,-0.08))@rot('y',45)
    g=0.235; bow=0.06*(P[:,0]**2+P[:,2]**2); gx=np.abs(((q[:,0]*(1+bow)/g)%1)-0.5)*g; gz=np.abs(((q[:,2]*(1+bow)/g)%1)-0.5)*g
    c=np.minimum(gx,gz); gr=np.exp(-(c/0.032)**2)*ss(0.12,0.25,P[:,1]); sh=sh+0.052*gr; n=len(P)
    o=add(o,sh,0.02,acc=1.0); inside=ss(0.4,0.6,o['acc']); o['br']=o['br']-0.35*gr*inside-0.22*inside
    o=eyes(o,P,0.115,0.43,0.80,0.055); return smile(o,P,0.86,0.10,0.018,0.34)
def b_elephant(P):
    d=ellipsoid(P,(0,0.27,-0.10),(0.50,0.52,0.54))
    ears=None
    for s in(-1,1):
        e=ellipsoid(P,(s*0.62,0.17,-0.16),(0.42,0.20,0.52)); ears=e if ears is None else np.minimum(ears,e)
    d=smin(d,ears,0.045); pts=bez((0,0.42,0.18),(-0.02,0.34,0.95),(0.34,0.24,0.72),12)
    pts=[(0,0.44,0.14)]+[tuple(p) for p in np.vstack([bez((0,0.42,0.26),(0.0,0.30,0.92),(0.30,0.26,0.84),9)])]; rs=np.linspace(0.245,0.13,len(pts)); tr=poly(P,pts,rs)
    arc=P[:,2]*1.0+P[:,0]*0.25; tr=tr+0.012*np.cos(arc*34)*ss(0.35,0.45,P[:,2]); d=smin(d,tr,0.05)
    o=new(P,base(P,d)); o['br']=o['br']-0.10*(0.5+0.5*np.cos(arc*34))*ss(0.36,0.46,P[:,2])*(1-ss(-0.02,0.03,tr))
    for s in(-1,1): o=ear_in(o,P,(s*0.69,0,-0.14),(0.24,0.34),None,1.0,0.05)
    return eyes(o,P,0.25,0.72,0.06,0.075)
def b_sheep(P):
    d=ellipsoid(P,(0,0.2,-0.02),(0.55,0.4,0.55)); n=9
    for i in range(n):
        a=i*2*np.pi/n+0.0; d=smin(d,ellipsoid(P,(np.sin(a)*0.60,0.23,-np.cos(a)*0.56-0.02),(0.27,0.27,0.27)),0.025)
    for x,z,r in((0,-0.30,0.24),(-0.26,-0.24,0.2),(0.26,-0.24,0.2)): d=smin(d,sphere(P,(x,0.50,z),r),0.02)
    o=new(P,base(P,d))
    sw=0.5+0.5*np.sin(worley(P,3.0)*9); o['d']=o['d']-0.006*sw
    for s in(-1,1): o=add(o,cone(P,(s*0.30,0.52,0.04),(s*0.56,0.46,0.14),0.12,0.095),0.02,acc=1.0)
    o=add(o,ellipsoid(P,(0,0.44,0.26),(0.36,0.30,0.42)),0.02,acc=1.0); o=eyes(o,P,0.17,0.70,0.18,0.065); o=add(o,ellipsoid(P,(0,0.68,0.44),(0.07,0.045,0.045)),0.0,choc=1.0)
    return smile(o,P,0.50,0.11,0.02,0.5)
def b_giant(P):
    d=ellipsoid(P,(0,0.10,0),(0.76,0.44,0.76)); o=new(P,d); th=np.arctan2(P[:,0],P[:,2]); rho=np.sqrt(P[:,0]**2+P[:,2]**2); n=12
    st=[]
    for k in range(3):
        ph=n*th/1.0*0.5*2/3*1.0+k*2*np.pi/3; ph=8*th+k*2*np.pi/3
        rc=0.80+0.085*np.sin(ph); yc=0.21+0.075*np.sin(2*ph+0.4); st.append((np.sqrt((rho-rc)**2+(P[:,1]-yc)**2)-0.115)*0.74)
    br=smin(smin(st[0],st[1],0.012),st[2],0.012); s2=np.sort(np.stack(st),0); gap=s2[1]-s2[0]
    o=add(o,br,0.03); w=1-ss(-0.01,0.03,br); o['br']=o['br']-0.55*(1-ss(0.0,0.04,gap))*w+0.1*w
    o['d']=base(P,o['d'],0,0.06); return o
B=dict(round=b_round,star=b_star,heart=b_heart,moon=b_moon,flower=b_flower,fish=b_fish,bear=b_bear,rabbit=b_rabbit,cat=b_cat,turtle=b_turtle,elephant=b_elephant,sheep=b_sheep,giant=b_giant)

def make(name):
    t0=time.time(); f=B[name]; big=name=='giant'; res=1024 if big else 512
    fn=lambda P: f(P)['d']
    v,idx=mesh(fn,(-1.15,-0.05,-1.15),(1.15,1.05,1.15),0.02,9000 if big else 3600)
    keep=v[:,1]>-0.04
    vm,it,uv,at=unwrap(v,idx,res,3); v2=v[vm]; 
    pos,cov=raster(v2,it,uv,res); P=pos[cov]; P=project(fn,P)
    N0=normal(fn,P,4e-3)
    def disp(Q):
        s=0.55 if big else 1.0; w=worley(Q,16/s,1); bl=ss(0.55,0.15,w); g=0.0035*bl*ss(0.0,0.5,fbm(Q,5/s,2,2)+0.25)
        return g+0.010*fbm(Q,4.5/s,3,1)+0.0030*fbm(Q,22/s,3,3)-0.0022*ss(0.35,0.1,worley(Q,34/s,2))
    fd=lambda Q: fn(Q)-disp(Q)*(1-0.0)
    N=normal(fd,P,2.2e-3); o=f(P); A=ao(fn,P,N0,(0.04,0.09,0.18,0.3))
    h=0.07; lap=sum(fn(P+V(*e)*h)+fn(P-V(*e)*h) for e in((1,0,0),(0,1,0),(0,0,1)))-6*fn(P); curv=np.clip(lap/h*0.55,-1,1)
    up=N0[:,1]; br=0.50+0.30*ss(-0.35,0.95,up)+0.20*curv+o['br']+0.13*fbm(P,3.2,3,5)+0.05*fbm(P,14,2,2)-0.55*(1-ss(0.25,0.85,A))-0.18*(1-ss(0.02,0.16,P[:,1]))*(up>-0.5)
    br=np.where(o['acc']>0.5,np.maximum(br,0.15),br); br=np.clip(br,0,1)
    def img(ch): 
        im=np.zeros((res,res,ch.shape[1]),dtype=F); im[cov]=ch; return dilate(im,cov)
    n8=img(N*0.5+0.5); m8=img(np.stack([br,o['acc'],o['choc']],-1))
    vn=normal(fn,v2,6e-3); va=ao(fn,v2,vn,(0.04,0.09,0.18,0.3))
    lo=v2.min(0);hi=v2.max(0)
    np.savez(f'{OUT}/{name}.npz',v=v2,n=vn,uv=uv,i=it,ao=va,nm=(np.clip(n8,0,1)*255+0.5).astype(np.uint8),mk=(np.clip(m8,0,1)*255+0.5).astype(np.uint8))
    print(name,len(v2),len(it),lo.round(2),hi.round(2),'uvfit',at.width,at.height,uv.max().round(3),round(time.time()-t0,1),flush=True)
if __name__=='__main__':
    names=sys.argv[2:] or list(B)
    with Pool(4) as p: p.map(make,names,chunksize=1)
