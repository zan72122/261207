"""果物 12 種（SDF → 低ポリ + 色・法線の絵）と、黒板用の正面の輪郭。  gen_fruits.py <out> [名前…]
 m08 の gen_breads.py の流れ（形→展開→焼き付け）を使い、色は「焼き色」でなく絵として直接もつ。"""
import sys,os,json,time,numpy as np
from multiprocessing import Pool
from sdf import *
OUT=sys.argv[1]; os.makedirs(OUT+'/fruits',exist_ok=True); os.makedirs(OUT+'/json',exist_ok=True)
C=lambda *a:oklch(*a)
def rho(P): return np.sqrt(P[:,0]**2+P[:,2]**2)
def th(P): return np.arctan2(P[:,0],P[:,2])
def mixc(a,b,t): return a*(1-t[:,None])+b*t[:,None]
def new(d,col,r=.35): n=len(d); c=np.array(col,dtype=F); return dict(d=d,c=(np.tile(c,(n,1)) if c.ndim==1 else c.copy()),r=np.full(n,r,dtype=F),b=np.zeros(n,dtype=F))
def add(o,d2,k,col,r=.6):
    w=ss(.2,.8,smixw(d2,o['d'],max(k,.012))); o['d']=smin(o['d'],d2,k) if k>0 else np.minimum(o['d'],d2); c=np.array(col,dtype=F); c=np.tile(c,(len(w),1)) if c.ndim==1 else c
    o['c']=mixc(o['c'],c,w); o['r']=o['r']*(1-w)+r*w; return o
STEM=C(.46,.065,60); LEAF=C(.62,.15,138); LEAF2=C(.72,.16,130)
def leaf(P,base,az,L=.62,w=.24,lift=.35,curl=.25,roll=None):
    """葉：根もと base から az(度) の向きへ。中央の筋でゆるく折れる"""
    roll=(42 if az>0 else -42) if roll is None else roll; q=(P-V(*base))@R(('z',roll),('y',az)); x=q[:,2]/L; y=q[:,1]-(lift*x-curl*x*x)*L; W=np.maximum(np.sin(np.pi*np.clip(x,0,1)**.75),0)**.9*w+.012; e=np.abs(q[:,0])/W
    y=y-.10*np.abs(q[:,0]); d2=np.maximum(np.abs(q[:,0])-W,np.maximum(-q[:,2],q[:,2]-L)); d=np.sqrt(np.maximum(d2,0)**2+y*y)-.030; vein=np.exp(-(q[:,0]/.022)**2)+.6*np.exp(-(((np.abs(q[:,0])*1.1+q[:,2])*9%1-.5)/.12)**2)*(np.abs(q[:,0])>.02)
    c=mixc(np.tile(LEAF,(len(P),1)),np.tile(LEAF2,(len(P),1)),np.clip(.25+.6*vein,0,1)); return np.maximum(d*.7,d2*.5-.01),c
def stem(P,pts,r0,r1): return poly(P,pts,np.linspace(r0,r1,len(pts)))
def deco(o,P,top,az=(60,),L=.6,h=.36,bend=.10,r=.045,w=.24):
    o=add(o,stem(P,[(0,top-.12,0),(bend*.3,top+h*.5,0),(bend,top+h,0)],r,r*1.25),.02,STEM,.8)
    for a in az: d,c=leaf(P,(bend*.35,top+h*.42,0),a,L,w); o=add(o,d,.01,c,.45)
    return o
def f_apple(P):
    a=th(P); q=rho(P); y=P[:,1]; k=.012*np.cos(5*a)*(1-ss(-.7,-.25,y)); d=np.sqrt((q-.30-.05*ss(-.6,.5,y))**2+((y+.04)*.71)**2)-.545+k; d=smin(d,ellipsoid(P,(0,-.05,0),(.46,.60,.46)),.12)
    s=.5+.5*np.sin(a*46+5*fbm(P,3,2,1)); t=ss(.22,.74,y+.05*s+.16*fbm(P,1.6,2,5))*ss(.60,.10,q); c=mixc(np.tile(C(.565,.205,26),(len(P),1)),np.tile(C(.82,.15,88),(len(P),1)),np.clip(t*.95,0,1)); c=mixc(c,np.tile(C(.70,.18,45),(len(P),1)),.16*ss(.45,.95,s)*ss(-.6,.4,y)); sp=ss(.16,.08,worley(P,9,2)); c=mixc(c,np.tile(C(.86,.10,70),(len(P),1)),sp*.45)
    return deco(new(d*.85,c,.26),P,.54,(70,),.62,.36)
def f_orange(P):
    d=ellipsoid(P,(0,-.06,0),(.86,.80,.86)); p=worley(P,13,1); c=mixc(np.tile(C(.765,.172,58),(len(P),1)),np.tile(C(.70,.175,50),(len(P),1)),ss(.30,.05,p)*.7+.25*(fbm(P,2.5,2,2)*.5+.5)); o=new(d,c,.40); o['b']=-.012*ss(.32,.06,p)
    a=th(P); s=ellipsoid(P,(0,.72,0),(.20+.07*1,.055,.27)); st=np.maximum(ellipsoid(P,(0,.73,0),(.27,.06,.27)),rho(P)-.13-.11*np.abs(np.cos(2.5*a))); o=add(o,st,.02,C(.60,.13,135),.6); return deco(o,P,.74,(80,-60),.60,.18,.03,.05)
def f_peach(P):
    a=P[:,0]; d=ellipsoid(P,(0,-.05,0),(.86,.80,.82)); d=smin(d,cone(P,(0,-.55,.0),(0,-.92,.06),.25,.03),.18); g=np.exp(-(a/.085)**2)*ss(-.35,.25,P[:,2]); d=d+.085*g*ss(-.98,-.6,P[:,1]); d=d+.16*np.exp(-(rho(P)/.17)**2)*(P[:,1]>0)
    t=np.clip(.5+.75*fbm(P,1.4,2,3)+.45*P[:,0]-.15*P[:,1],0,1); c=mixc(np.tile(C(.90,.075,72),(len(P),1)),np.tile(C(.735,.150,12),(len(P),1)),ss(.15,1.0,t)); c=mixc(c,np.tile(C(.68,.16,10),(len(P),1)),g*.35); return deco(new(d*.92,c,.80),P,.62,(75,-80),.72,.16,.02,.05,.22)
def f_pear(P):
    d=smin(ellipsoid(P,(0,-.32,0),(.70,.62,.70)),ellipsoid(P,(.02,.36,0),(.40,.46,.40)),.34); sp=ss(.14,.07,worley(P,10,3)); t=ss(-.9,.8,P[:,1]+.4*fbm(P,2,2,4)); c=mixc(np.tile(C(.855,.155,108),(len(P),1)),np.tile(C(.80,.165,122),(len(P),1)),t); c=mixc(c,np.tile(C(.82,.13,70),(len(P),1)),ss(.2,.9,fbm(P,1.1,2,6)+.5*P[:,0])*.6); c=mixc(c,np.tile(C(.62,.10,75),(len(P),1)),sp*.5); return deco(new(d*.92,c,.38),P,.76,(65,),.52,.28,.10,.045,.20)
def f_cherry(P):
    d=None
    for s,y in((-1,-.40),(1,-.52)): e=ellipsoid(P,(s*.45,y,0),(.44,.42,.43))+.09*np.exp(-((P[:,0]-s*.43)**2+P[:,2]**2)/.012)*(P[:,1]>y); d=e if d is None else np.minimum(d,e)
    c=mixc(np.tile(C(.47,.185,22),(len(P),1)),np.tile(C(.60,.205,25),(len(P),1)),ss(-.9,.1,P[:,1]+.3*fbm(P,2,2,2))); o=new(d*.95,c,.16)
    for s,y in((-1,-.12),(1,-.22)): o=add(o,poly(P,[tuple(p) for p in bez((s*.43,y,0),(s*.30,.45,0),(0,.86,0),8)],np.linspace(.032,.042,8)),.01,C(.62,.12,125),.6)
    o=add(o,ellipsoid(P,(0,.88,0),(.10,.07,.08)),.03,STEM,.8); 
    for a in(85,-70): l,cl=leaf(P,(0,.86,0),a,.66,.24,.10,.35); o=add(o,l,.01,cl,.45)
    return o
def f_lemon(P):
    d=ellipsoid(P,(0,-.02,0),(.62,.74,.62)); d=smin(d,cone(P,(0,-.6,0),(0,-.90,0),.20,.09),.16); d=smin(d,cone(P,(0,.55,0),(0,.76,0),.20,.12),.14); p=worley(P,12,1); c=mixc(np.tile(C(.905,.175,100),(len(P),1)),np.tile(C(.87,.18,94),(len(P),1)),ss(.3,.06,p)*.8); c=mixc(c,np.tile(C(.84,.17,118),(len(P),1)),ss(.62,.92,np.abs(P[:,1]))*.55); o=new(d,c,.36); o['b']=-.011*ss(.32,.06,p); return deco(o,P,.78,(70,-75),.58,.14,.02,.05)
rg=np.random.default_rng(4); GB=[]
for y,n,r0 in((.42,6,.46),(.10,7,.52),(-.22,6,.42),(-.52,4,.28),(-.80,1,0)):
    for i in range(n): a=i*2*np.pi/n+y*3; GB.append((np.sin(a)*r0,y+rg.uniform(-.03,.03),np.cos(a)*r0,rg.uniform(.225,.262)))
GB+= [(0,.5,0,.3),(0,.1,0,.32),(0,-.3,0,.28)]
def f_grape(P):
    D=np.stack([length(P-V(*b[:3]))-b[3] for b in GB]); i=np.argmin(D,0); d=D[i,np.arange(len(P))]; h=((i*7)%5)/4; c=mixc(np.tile(C(.44,.145,308),(len(P),1)),np.tile(C(.56,.155,330),(len(P),1)),h.astype(F)); n=np.array([(P-V(*b[:3]))[:,1]/b[3] for b in GB])[i,np.arange(len(P))]; c=mixc(c,np.tile(C(.76,.07,290),(len(P),1)),np.clip(ss(-.1,1,n)*.42*(.6+.6*fbm(P,6,2,3)),0,1)); o=new(d*.95,c,.30); o=add(o,poly(P,[(-.26,.86,0),(0,.80,0),(.24,.90,0)],[.045,.05,.045]),.02,STEM,.8); return deco(o,P,.74,(60,-70),.62,.26,.0,.05,.30)
def f_banana(P):
    P=P@R(('y',-58)); o=None
    for k,(yaw,off) in enumerate(((-30,0),(0,.05),(30,0))):
        q=P@R(('y',yaw)); pts=[tuple(p) for p in np.vstack([bez((0,.72,-.10),(0,.40,.62+off),(0,-.82,.40+off),12)])]; a=np.arctan2(q[:,0],q[:,2]-.3); rs=np.interp(np.linspace(0,1,12),[0,.12,.3,.7,.9,1],[.09,.12,.205,.205,.12,.06]); d=poly(q,pts,rs)-.012*np.cos(5*a); y=P[:,1]; c=mixc(np.tile(C(.885,.165,93),(len(P),1)),np.tile(C(.80,.16,118),(len(P),1)),ss(.35,.72,y)*.7); c=mixc(c,np.tile(C(.80,.150,82),(len(P),1)),.55*ss(.4,1,np.cos(5*a+.5))); c=mixc(c,np.tile(C(.38,.05,60),(len(P),1)),ss(-.74,-.82,y)); c=mixc(c,np.tile(C(.62,.10,68),(len(P),1)),ss(.18,.08,worley(P,5,k))*.5)
        if o is None: o=new(d,c,.45)
        else: o=add(o,d,.012,c,.45)
    return add(o,cone(P,(0,.66,-.12),(0,.98,-.16),.17,.10),.06,C(.60,.10,100),.7)
_n=170; _i=np.arange(_n)+.5; _ph=np.arccos(1-2*_i/_n); _t=np.pi*(1+5**.5)*_i; FIB=np.stack([np.cos(_t)*np.sin(_ph),np.cos(_ph),np.sin(_t)*np.sin(_ph)],-1).astype(F)
def f_strawberry(P):
    y=P[:,1]; yy=np.clip((y+.88)/1.56,0,1); R=.76*np.sin(np.pi/2*yy**.62)**.92*np.sqrt(np.clip(1-(np.maximum(yy-.70,0)/.31)**2.4,0,1)); d=np.maximum((rho(P)-R)*.72,np.maximum(-.88-y,y-.68)*.9); d=smin(d,ellipsoid(P,(0,-.10,0),(.50,.60,.50)),.10); u=(P-V(0,.05,0))*V(1,.86,1); u=u/np.maximum(length(u),1e-6)[:,None]; dot=np.max(u@FIB.T,axis=1); ang=np.arccos(np.clip(dot,-1,1)); m=ss(.62,.45,y); pit=np.exp(-(ang/.075)**2)*m; seed=ss(.052,.034,ang)*m
    c=mixc(np.tile(C(.585,.215,26),(len(P),1)),np.tile(C(.80,.14,45),(len(P),1)),ss(.30,.72,y)*.7); c=mixc(c,np.tile(C(.50,.19,25),(len(P),1)),pit*.45); c=mixc(c,np.tile(C(.88,.13,90),(len(P),1)),seed); o=new(d*.9,c,.27); o['b']=-.030*pit+.020*seed
    for i in range(7): l,cl=leaf(P,(0,.69,0),i*360/7+10,.66,.17,.10,.42,0); o=add(o,l,.01,cl,.55)
    return add(o,stem(P,[(0,.66,0),(.03,.86,0),(.11,1.02,0)],.055,.045),.03,C(.66,.13,130),.7)
def f_pineapple(P):
    y=P[:,1]; d=ellipsoid(P,(0,-.30,0),(.60,.70,.60)); a=th(P); A=a/(2*np.pi)*9; Y=(y+.30)*4.4; u=A+Y*.5; v=A-Y*.5; fu=np.abs(u%1-.5); fv=np.abs(v%1-.5); e=np.minimum(.5-fu,.5-fv); cen=np.maximum(fu,fv); bump=ss(.0,.22,e); c=mixc(np.tile(C(.62,.13,68),(len(P),1)),np.tile(C(.83,.155,82),(len(P),1)),bump); c=mixc(c,np.tile(C(.60,.12,108),(len(P),1)),ss(-.1,.35,y)*.35*bump); c=mixc(c,np.tile(C(.50,.09,60),(len(P),1)),ss(.16,.06,cen)); o=new((d-.05*bump-.035*ss(.2,.0,cen))*.8,c,.5)
    for ring,(n,L,t,y0) in enumerate(((7,.50,62,.30),(6,.62,35,.34),(4,.72,12,.36))):
        for i in range(n):
            M=R(('x',t),('y',i*360/n+ring*25)); q=(P-V(0,y0,0))@M; x=np.clip(q[:,1]/L,0,1); W=.105*(1-x)**.8+.01; z=q[:,2]-.10*x*x; dd=np.maximum(np.sqrt((np.maximum(np.abs(q[:,0])-W,0))**2+np.maximum(np.abs(z)-.012,0)**2+np.maximum(np.maximum(-q[:,1],q[:,1]-L),0)**2)-.022,-1); o=add(o,dd*.8,.01,mixc(np.tile(C(.52,.12,142),(len(P),1)),np.tile(C(.74,.14,128),(len(P),1)),x),.5)
    return o
def f_watermelon(P):
    d=ellipsoid(P,(0,-.05,0),(.88,.84,.88)); a=th(P); w=.35*fbm(P,3.2,3,1)+.12*fbm(P,9,2,2); s=np.abs(((a/(2*np.pi)*9+w)%1)-.5)*2; k=ss(.50,.38,s)*ss(.97,.80,np.abs(P[:,1])); c=mixc(np.tile(C(.74,.155,136),(len(P),1)),np.tile(C(.36,.085,150),(len(P),1)),k); c=mixc(c,np.tile(C(.80,.13,120),(len(P),1)),ss(.80,.92,np.abs(P[:,1]))*.6); return deco(new(d,c,.28),P,.72,(75,),.52,.20,.16,.05)
def f_melon(P):
    d=ellipsoid(P,(0,-.06,0),(.86,.82,.86)); q=P+.05*np.stack([fbm(P,4,2,i) for i in range(3)],-1); f=5.2; Q=q*f; b=np.floor(Q).astype(int); J=np.random.default_rng(8).random((16,16,16,3)).astype(F); F1=np.full(len(P),9.,dtype=F); F2=F1.copy()
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            for dz in(-1,0,1): c=b+np.array([dx,dy,dz]); r=length(Q-(c+J[c[:,0]%16,c[:,1]%16,c[:,2]%16])); F2=np.where(r<F1,F1,np.minimum(F2,r)); F1=np.minimum(F1,r)
    net=ss(.16,.05,F2-F1); c=mixc(np.tile(C(.79,.115,128),(len(P),1)),np.tile(C(.925,.045,100),(len(P),1)),net); o=new(d,c,.55); o['b']=.016*net; o=add(o,stem(P,[(0,.70,0),(0,.98,0)],.055,.05),.03,C(.68,.11,125),.7); return add(o,capsule(P,(-.26,.99,0),(.26,1.02,0),.055),.04,C(.68,.11,125),.7)
B=dict(apple=f_apple,orange=f_orange,peach=f_peach,pear=f_pear,cherry=f_cherry,lemon=f_lemon,grape=f_grape,banana=f_banana,strawberry=f_strawberry,pineapple=f_pineapple,watermelon=f_watermelon,melon=f_melon)
def outline(name):
    from skimage.measure import find_contours
    from scipy.ndimage import gaussian_filter1d
    n=161; ax=np.linspace(-1.25,1.25,n); m=np.full((n,n),9.)
    for z in np.linspace(-.8,.8,13): P=np.stack(np.meshgrid(ax,ax,[z],indexing='ij'),-1).reshape(-1,3).astype(F); m=np.minimum(m,B[name](P)['d'].reshape(n,n))
    c=max(find_contours(m,.03),key=len)[:-1]; p=c/(n-1)*2.5-1.25; q=np.r_[p,p[:1]]; s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; t=np.linspace(0,s[-1],97)[:-1]; r=np.stack([np.interp(t,s,q[:,i]) for i in(0,1)],-1); r=gaussian_filter1d(r,.8,axis=0,mode='wrap'); r[:,1]*=-1; a=np.sum(r[:,0]*np.roll(r[:,1],-1)-np.roll(r[:,0],-1)*r[:,1]); r=r if a>0 else r[::-1]; return [[round(float(x),3),round(float(y),3)] for x,y in r]
def make(name):
    t0=time.time(); f=B[name]; res=512; fn=lambda P:f(P)['d']; tri=2600 if name in('grape','pineapple','banana','strawberry') else 1700
    v,idx=mesh(fn,(-1.2,-1.15,-1.2),(1.2,1.2,1.2),.022,tri); vm,it,uv,at=unwrap(v,idx,res,3); v2=v[vm]; pos,cov=raster(v2,it,uv,res); P=project(fn,pos[cov]); N0=normal(fn,P,5e-3)
    fd=lambda Q:(lambda o:o['d']-o['b']-.0035*fbm(Q,7,3,1))(f(Q)); N=normal(fd,P,2.6e-3); o=f(P); A=ao(fn,P,N0,(.04,.1,.2,.34)); col=o['c']*(.80+.20*A)[:,None]*(1+.05*fbm(P,2.4,3,5))[:,None]
    def img(ch): im=np.zeros((res,res,ch.shape[1]),dtype=F); im[cov]=ch; return dilate(im,cov)
    n8=img(N*.5+.5); c8=to_srgb(img(col)); r8=img(o['r'][:,None]); vn=normal(fn,v2,8e-3); va=ao(fn,v2,vn,(.04,.1,.2,.34)); lo=v2.min(0);hi=v2.max(0)
    np.savez(f'{OUT}/fruits/{name}.npz',v=v2,n=vn,uv=uv,i=it,ao=va,nm=(np.clip(n8,0,1)*255+.5).astype(np.uint8),mk=(np.clip(c8,0,1)*255+.5).astype(np.uint8),rg=(np.clip(r8,0,1)*255+.5).astype(np.uint8)); print(name,len(v2),len(it),lo.round(2),hi.round(2),round(time.time()-t0,1),flush=True); return name,outline(name)
if __name__=='__main__':
    names=sys.argv[2:] or list(B); jf=OUT+'/json/outline.json'; J=json.load(open(jf)) if os.path.exists(jf) else {}
    with Pool(4) as p: J.update(dict(p.map(make,names,chunksize=1)))
    json.dump({k:J[k] for k in B if k in J},open(jf,'w'))
