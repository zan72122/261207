"""the valley as numbers: ground heights, sand, places. python model/level.py outdir  ->  level.bin (float32: base, soft depth) + level.json
x east, y north, z up, metres. The water runs from the spring (upper left) down three terraces to the lake (right)."""
import numpy as np, json, sys, os
CELL=.1; NX,NY=311,125; D=.10
xs=np.arange(NX)*CELL; ys=np.arange(NY)*CELL; X,Y=np.meshgrid(xs,ys)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def noise(x,y,f,s):
    r=np.random.default_rng(s); G=r.random((64,64)); u=x*f+100;v=y*f+100; i=np.floor(u).astype(int);j=np.floor(v).astype(int); a=u-i;b=v-j; a=a*a*(3-2*a);b=b*b*(3-2*b); g=lambda p,q:G[q%64,p%64]
    return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b-.5
def seg(x,y,P):
    """distance to a polyline and the arc parameter 0..1"""
    P=np.asarray(P,float); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; best=np.full(np.shape(x),1e9); t=np.zeros(np.shape(x))
    for i in range(len(P)-1):
        a,b=P[i],P[i+1]; d=b-a; u=np.clip(((x-a[0])*d[0]+(y-a[1])*d[1])/(d@d),0,1); q=np.hypot(x-a[0]-u*d[0],y-a[1]-u*d[1]); m=q<best; best=np.where(m,q,best); t=np.where(m,(L[i]+u*(L[i+1]-L[i]))/L[-1],t)
    return best,t
def spline(P,n=12):
    P=np.asarray(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); o=[]
    for i in range(1,len(Q)-2):
        for k in range(n): t=k/n; a,b,c,d=Q[i-1:i+3]; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[P[-1]])
# ---- places
POOL=(3.0,7.55,1.80,1.45); BEDS=[(6.3,8.0,.95),(8.35,5.75,1.0),(5.3,4.3,.95)]
BROOK=spline([(9.1,5.45),(9.9,5.05),(10.75,4.75),(11.3,4.65)]); RIVER=spline([(11.3,4.65),(12.6,4.5),(14.0,4.15),(15.4,3.55),(16.6,2.9),(17.6,2.0),(18.2,1.0),(18.4,-.4)])
RACE=spline([(13.2,4.35),(13.75,5.1),(14.6,6.35),(16.0,7.35),(17.6,7.6),(19.2,7.6),(20.42,7.6)]); WHEEL=dict(c=[21.2,7.6,.66],R=.86,Ri=.60,hw=.36,n=12)
TAIL=spline([(21.1,7.6),(22.2,7.5),(23.2,7.0),(24.2,6.5)]); LAKE=(26.3,5.9,3.1,2.25); ISLE=(27.9,6.75,.85); LEAK=spline([(26.0,4.3),(25.9,3.4),(25.7,2.2),(25.6,.8),(25.6,-.4)]); GATE=dict(p=[25.92,3.45],a=[1.,.06]); SPILL=spline([(29.0,5.7),(29.9,5.6),(31.2,5.5)])
BEDTOP=3.40
LEVEL=dict(pool=3.29,race=1.62,lake=.015)
def terrace(x,y):
    a=3.24-.024*np.clip(x-4.3,0,6); b=1.96-.008*(x-10.5); c=.27+0*x
    e1=10.75+.35*np.sin(y*.9+.5)+.25*np.sin(y*2.1); e2=20.78+.28*np.sin(y*1.1+2.)*ss(1.2,2.2,np.abs(y-7.6)); z=a+(b-a)*ss(-.16,.16,x-e1); z=z+(c-z)*ss(-.16,.16,x-e2); return z
def ramp(z,x,y,P,z0,z1,w): # a walking path down a step
    d,t=seg(x,y,P); g=z0+(z1-z0)*ss(.0,1.,t); k=ss(w*1.8,w,d); return z*(1-k)+g*k
RAMP1=[(9.0,2.4),(10.2,2.0),(11.6,1.9),(12.9,2.2)]; RAMP2=[(19.4,4.6),(20.5,4.5),(21.6,4.4),(22.8,4.1)]
def floorplane(x,y): return 2.88-.034*(x-4.3)-.006*(7.5-y) # floor of every trench dug in the sand
def ground(x,y,smooth=False):
    z=terrace(x,y)+noise(x,y,.55,1)*.07+noise(x,y,1.7,2)*.025
    z=ramp(z,x,y,RAMP1,3.12,1.93,.75); z=ramp(z,x,y,RAMP2,1.90,.28,.75)
    # back wall, side walls
    z=z+ss(9.7,11.3,y+noise(x,y,.8,5)*1.0+.35*np.sin(x*.7))*(2.6+noise(x,y,.6,6)*1.2)*(1-.62*ss(12,30,x))+ss(1.0,-.2,x)*.9*ss(6.3,7.6,np.abs(y-7.4)+6.3+.0*y)
    # the spring wall: steep, right behind the pool
    k=ss(8.72,9.02,y+.10*np.sin(x*3.1)+.06*np.sin(x*7.))*ss(6.0,4.8,x); z=z+(np.maximum(z,6.3+noise(x,y,.9,21)*.5)-z)*k
    # level ground for the mill house, behind the race
    k=ss(16.7,17.1,x)*ss(21.0,20.6,x)*ss(8.1,8.3,y)*ss(11.6,11.1,y); z=z*(1-k)+1.95*k
    # spring pool with a rim; sill to the left keeps its level
    px,py,ra,rb=POOL; q=np.hypot((x-px)/ra,(y-py)/rb)+noise(x,y,1.1,8)*.16; z=np.where((q<1.45)&(y<8.7),np.maximum(z,3.46*ss(1.45,1.15,q)+z*(1-ss(1.45,1.15,q))),z); z=z*(1-ss(1.06,.86,q))+(3.02+.05*noise(x,y,2,9))*ss(1.06,.86,q)
    d,t=seg(x,y,[(1.6,7.2),(.9,7.0),(-.3,6.9)]); k=ss(.30,.16,d); z=z*(1-k)+np.minimum(z,LEVEL['pool']-.02-.40*t)*k
    # beds: shallow basins
    for bx,by,br in BEDS:
        q=np.hypot(x-bx,y-by)/br+noise(x,y,1.3,11)*.12; g=floorplane(np.float64(bx),np.float64(by))-.03; z=z*(1-ss(1.20,.98,q))+g*ss(1.20,.98,q); m=ss(.76,.54,q); z=z*(1-m)+BEDTOP*m # a round cushion that stands above the highest water
    # a low bank along the edge of the upper terrace: whatever runs over there leaves by the brook, never straight into the race
    e1=10.75+.35*np.sin(y*.9+.5)+.25*np.sin(y*2.1); k=ss(.62,.22,np.abs(x-(e1-.62)))*ss(5.75,6.25,y)*ss(10.9,10.4,y); z=z+np.maximum(3.44+.05*noise(x,y,1.1,17)-z,0)*k
    def cut(z,P,zf,w,s=.34,**k):
        d,t=seg(x,y,P); f=np.interp(t,np.linspace(0,1,len(zf)),zf); m=ss(w+s,w,d); return np.where(m>0,np.minimum(z,z*(1-m)+f*m),z)
    z=cut(z,BROOK,[2.74,2.70,2.64,1.40],.36); q=np.hypot(x-11.5,y-4.6)/.75; z=np.minimum(z,z*(1-ss(1.1,.75,q))+1.44*ss(1.1,.75,q))
    z=cut(z,RIVER,[1.46,1.42,1.38,1.33,1.28,1.22,1.16,1.10],.22,.50); z=cut(z,RACE,[1.74,1.72,1.70,1.67,1.63,1.59,1.56],.20,.28) # the race begins higher than the river: only a dam lifts the water into it
    # wheel pit, tail water, lake
    wx,wy,_=WHEEL['c']; m=ss(1.06,.94,np.abs(x-wx-.02))*ss(.62,.50,np.abs(y-wy)); z=z*(1-m)+np.minimum(z,-.30)*m; z=cut(z,TAIL,[-.20,-.21,-.22,-.25],.36,.4)
    lx,ly,la,lb=LAKE; q=np.hypot((x-lx)/la,(y-ly)/lb)+noise(x,y,.7,13)*.16; m=ss(1.06,.70,q); z=z*(1-m)+np.minimum(z,-.225+.025*noise(x,y,2,14))*m
    ix,iy,ir=ISLE; q=np.hypot(x-ix,y-iy)/ir+noise(x,y,1.5,15)*.2; z=np.maximum(z,-.45+.95*ss(1.15,.45,q))
    z=cut(z,LEAK,[-.27,-.36,-.50,-.62,-.80],.34,.34); z=cut(z,SPILL,[-.120,-.18,-.32],.36,.36)
    return z
def base_out(x,y):
    """ground without any water works, defined everywhere (the land around the playable grid)"""
    xc=np.clip(x,0,31); yc=np.clip(y,0,12.4); z=terrace(xc,yc)+noise(x,y,.55,1)*.07+noise(x,y,1.7,2)*.025
    z=z+ss(9.7,11.3,yc+noise(xc,yc,.8,5)*1.0+.35*np.sin(xc*.7))*(2.6+noise(xc,yc,.6,6)*1.2)*(1-.62*ss(12,30,xc))+ss(1.0,-.2,xc)*.9*ss(6.3,7.6,np.abs(yc-7.4)+6.3)
    return z
def outer(x,y):
    dS=np.maximum(-y,0); dN=np.maximum(y-12.4,0); dW=np.maximum(-x,0); dE=np.maximum(x-31,0); z=base_out(x,y); q=np.hypot(np.maximum(dS,dN),np.maximum(dW,dE))
    z=z+ss(0,9,dN)*(3.4+2.2*noise(x,y,.13,31))+ss(0,8,dW)*(2.6+1.5*noise(x,y,.17,32))-ss(1.5,8,dS)*.8+ss(9,24,dS)*(2.2+3.*noise(x,y,.09,33))-ss(1,9,dE)*.7+ss(12,30,dE)*(2.+3.*noise(x,y,.08,34))
    return z+ss(18,60,q)*(5.+8.*noise(x,y,.045,35)+4.*noise(x,y,.11,36))
def soft(x,y,z):
    """how deep the sand may be dug (0 = turf or rock)"""
    A=[(4.6,8.9),(7.6,9.2),(9.55,7.2),(9.7,5.0),(8.6,3.7),(6.2,2.9),(4.2,3.1),(3.7,4.6),(4.1,5.6),(3.9,6.5),(4.55,7.6)]
    ins=np.zeros(np.shape(x),bool); n=len(A)
    for i in range(n):
        (x0,y0),(x1,y1)=A[i],A[(i+1)%n]; c=((y0>y)!=(y1>y))&(x<(x1-x0)*(y-y0)/(y1-y0+1e-12)+x0); ins^=c
    d,_=seg(x,y,A+[A[0]]); d=np.where(ins,d,-d); k=ss(4.5,5.2,x); d=d+k*(.30*noise(x,y,1.3,41)+.16*noise(x,y,3.1,42)+.05); s=ss(.0,.28+.20*k,d)*(1-k*(1-ss(3.95,3.62,z)*ss(8.95,8.70,y)))
    pd=np.hypot((x-POOL[0])/POOL[2],(y-POOL[1])/POOL[3]); s=np.maximum(s,ss(.34,.18,np.abs(np.arctan2((y-7.0)*1.,x-3.0)+.10)*1.4)*ss(1.75,1.5,pd)*ss(.8,.95,pd)*(x>3.8))
    for P,w in ((RACE,0),): # a drift of sand in the mill race
        dd,t=seg(x,y,P); s=np.maximum(s,0*dd)
    for bx,by,br in BEDS: s=s*ss(.74,.90,np.hypot(x-bx,y-by)/br) # the flower cushions stay
    return s*np.maximum(z-floorplane(x,y),0)
def build():
    z=ground(X,Y); s=soft(X,Y,z)
    return z,s
if __name__=='__main__':
    o=sys.argv[1]; os.makedirs(o,exist_ok=True); z,s=build(); np.concatenate([z.ravel(),s.ravel()]).astype('<f4').tofile(o+'/level.bin')
    f=lambda P:[[round(float(a),3) for a in p] for p in P]
    json.dump(dict(nx=NX,ny=NY,cell=CELL,d=D,pool=POOL,beds=BEDS,wheel=WHEEL,lake=LAKE,isle=ISLE,gate=GATE,level=LEVEL,brook=f(BROOK),river=f(RIVER),race=f(RACE),tail=f(TAIL),ramp1=RAMP1,ramp2=RAMP2),open(o+'/level.json','w')); print('level',z.shape,z.min(),z.max())
