"""Walk grid, step heights, surfaces and camera occluders, from the output of gen_world.py.
Run: python tools/gen_nav.py <workdir with world.pkl> [debug_dir]   -> assets/nav.bin   (exit code 1 when a place the story needs is cut off)
Layers on a 0.2 m node grid (row = z, column = x), zlib stream, read by src/nav.js:
 H u16 mm  walking height (stairs are a smooth ramp, filled outward so it can be sampled anywhere)
 T u16 mm  solid ground under everything (0 = water; piers and the bridge deck are thin slabs, not in T)
 F u8      bit0 walkable, bit1 drawbridge deck (walkable only when lowered), bit2 slab (pier/bridge: H is a thin deck above T), bits4-5 surface 0 water 1 stone 2 wood 3 rock
 S u8 dm   top of what stands on the ground and hides the view (houses filled to the roof); 0 = nothing. Thin posts are left out.
 C0,C1 u8 dm  bottom/top of things in the air (awnings, eaves, tree crowns); 0 = nothing"""
import numpy as np, pickle, sys, os, json, zlib, struct, ast, math
from scipy import ndimage as ndi
WD=sys.argv[1]; DBG=sys.argv[2] if len(sys.argv)>2 else None; HERE=os.path.dirname(os.path.abspath(__file__))
w=pickle.load(open(WD+'/world.pkl','rb')); A=json.load(open(HERE+'/../assets/anchors.json')); HS=w['ANCH']['houses']
CELL=.2; X0,Z0,X1,Z1=-46.,-32.,74.,46.; NX=round((X1-X0)/CELL)+1; NZ=round((Z1-Z0)/CELL)+1; RAD=.28
xs=X0+np.arange(NX)*CELL; zs=Z0+np.arange(NZ)*CELL; X,Z=np.meshgrid(xs,zs)
ij=lambda x,z:(int(round((z-Z0)/CELL)),int(round((x-X0)/CELL)))
# the island and the hill are formulas in gen_world.py: read them from the source so both always agree
ns=dict(np=np,math=math)
for n in ast.parse(open(HERE+'/gen_world.py').read()).body:
    if isinstance(n,ast.FunctionDef) and n.name in('isl_h','hill_h') or isinstance(n,ast.Assign) and {getattr(e,'id','') for t in n.targets for e in getattr(t,'elts',[t])}&{'Q','UP','PIER','IX','IZ'}:
        exec(compile(ast.Module([n],[]),'gen_world','exec'),ns)
Q,UP,PIER,IX,IZ=(ns[k] for k in('Q','UP','PIER','IX','IZ')); isl=ns['isl_h']; hill=ns['hill_h']
warn=[]
box=lambda x0,z0,x1,z1:(X>=x0-1e-6)&(X<=x1+1e-6)&(Z>=z0-1e-6)&(Z<=z1+1e-6)
# ---------------------------------------------------------------- solid ground T
EDGE=6.05                                                   # outer face of the quay coping
T=np.zeros_like(X); isle=np.hypot(X-IX,Z-IZ)<14.5
T=np.where((Z<-13.2)&(X<-4.9)|(Z<-29.5),np.maximum(hill(X,Z),0),T)
T[box(-38,-13.4,-5,EDGE)]=Q; T[box(-1,-14.3,35,EDGE)]=Q; T[box(-1,-30,35,-14.3)]=UP
st=[a for a in w['WALK'] if a[4]!=a[5] and a[6]=='z'][0]    # the stone stairs (x0,z0,x1,z1,y at z0,y at z1)
SZ0,SZ1=st[3]+.19,st[1]+.19                                 # ramp through the middle of the treads, not their noses
ramp=np.clip((SZ0-Z)/(SZ0-SZ1),0,1)*(UP-Q)+Q; stair=box(st[0]-.35,-14.31,st[2]+.35,SZ0); T[stair]=ramp[stair]
IH=isl(X,Z); path=(X>49.0+1e-6)&(X<55.5)&(np.abs(Z-31.2)<.95); IH=np.where(path,IH+.07,IH); IH=np.where(box(54.8,29.0,58.4,34.4),2.60,IH); T=np.where(isle,np.maximum(IH,0),T)
# ---------------------------------------------------------------- walkable
walk=np.zeros(X.shape,bool); slab=walk.copy(); deck=walk.copy(); H=T.copy(); surf=np.where(T>.02,1,0).astype(np.uint8); surf[isle&(T>.02)]=3; surf[isle&(path|box(54.8,29.0,58.4,34.4))]=1; surf[(T>.02)&((Z<-13.4)&(X<-5)|(Z<-30))]=3
for x0,z0,x1,z1,y0,y1,d in w['WALK']:
    m=box(x0,z0,x1,z1)
    if d=='b': deck|=m; continue
    walk|=m
    if y0==y1==PIER: p=box(x0-.3,z0-.3 if z0>8 else EDGE,x1+.3,z1+.3)&~(X>49.0+1e-6); slab|=p; H[p]=PIER; surf[p]=2
isl_ok=isle&(IH>2.15)&(np.hypot(*np.gradient(IH,CELL))<.42)&(np.hypot(X-IX,Z-IZ)<7.2)      # the flat top of the island, up to where it falls away
lh=HS['light']; isl_ok|=isle&(IH>1.7)&(np.hypot(X-lh['stand'][0],Z-lh['stand'][2])<1.9); walk|=isl_ok
deck&=~walk; dk=box(-5.0,-.9,-1.0,2.1); slab|=dk; H[dk|deck]=Q; surf[dk|deck]=2
def blockdist(b):
    if b[0]=='c': return np.hypot(X-b[1],Z-b[2])-b[3]
    _,cx,cz,W,D,a=b; c,s=math.cos(a),math.sin(a); dx,dz=X-cx,Z-cz; u=np.abs(dx*c-dz*s)-W/2; v=np.abs(dx*s+dz*c)-D/2     # inverse of geo.rotY
    return np.hypot(np.maximum(u,0),np.maximum(v,0))+np.minimum(np.maximum(u,v),0)
BD=np.full(X.shape,1e9); 
for b in w['BLOCK']: BD=np.minimum(BD,blockdist(b))
# ---------------------------------------------------------------- what really stands there: height columns from the triangles
DY=.1; NY=250; occ=np.zeros((NZ,NX,NY),bool); leaf=np.zeros((NZ,NX,NY),bool)
def splat(P,F,V):
    a,b,c=P[F[:,0]],P[F[:,1]],P[F[:,2]]; lo=np.minimum(np.minimum(a,b),c); hi=np.maximum(np.maximum(a,b),c)
    k=(hi[:,0]>X0)&(lo[:,0]<X1)&(hi[:,2]>Z0)&(lo[:,2]<Z1)&(hi[:,1]>0); a,b,c=a[k],b[k],c[k]
    n=np.ceil(np.maximum(np.maximum(np.linalg.norm(a-b,axis=1),np.linalg.norm(b-c,axis=1)),np.linalg.norm(c-a,axis=1))/.11).astype(int).clip(1)
    n=2**np.ceil(np.log2(n)).astype(int)
    for q in np.unique(n):
        s=np.where(n==q)[0]; i,j=np.meshgrid(np.arange(q+1),np.arange(q+1)); m=i+j<=q; u=(i[m]/q)[None,:,None]; v=(j[m]/q)[None,:,None]
        for t in np.array_split(s,max(1,len(s)*u.shape[1]//2000000)):
            p=(a[t][:,None]*(1-u-v)+b[t][:,None]*u+c[t][:,None]*v).reshape(-1,3); r=np.rint((p[:,2]-Z0)/CELL).astype(int); e=np.rint((p[:,0]-X0)/CELL).astype(int); y=(p[:,1]/DY).astype(int); g=(r>=0)&(r<NZ)&(e>=0)&(e<NX)&(p[:,1]>0)&(y<NY); V[r[g],e[g],y[g]]=True
S_=w['ST']; splat(S_['P'],S_['F'],occ)
for l in w['LM']: splat(l['o']+l['q'][:,:1]*l['eu']+l['q'][:,1:]*l['ev'],np.asarray(l['f']),occ)
splat(w['LF']['P'],w['LF']['F'],leaf)
base=np.where(slab,H,T); yb=np.rint(base/DY).astype(int); yy=np.arange(NY)[None,None,:]
anyv=occ|leaf; above=anyv&(yy>yb[...,None]); 
# climb from the ground through filled cells, jumping gaps of up to 0.3 m
top=yb.copy(); gap=np.zeros_like(yb); live=np.ones(X.shape,bool)
for y in range(NY):
    f=anyv[...,y]&live&(y>=yb); top=np.where(f,y,top); gap=np.where(f,0,np.where(live&(y>yb),gap+1,gap)); live&=gap<=3
stand=np.where(top>yb,(top+1)*DY,0)
# houses are filled solid up to the highest thing over the cell
bld=np.zeros(X.shape,bool)
for b in w['BLOCK']:
    if b[0]=='r' and min(b[3],b[4])>2.3 and max(b[3],b[4])<20: bld|=blockdist(b)<=0
    if b[0]=='c' and b[3]>=2.9: bld|=blockdist(b)<=0        # lighthouse
colmax=np.where(anyv.any(2),(NY-np.argmax(anyv[...,::-1],2))*DY,0)
back=((Z<-13.2)&(X<-5)|(Z<-26.4))&(colmax>base+1.8); bld|=back
bld=ndi.binary_closing(bld,iterations=1)|bld
solid=np.where(bld,np.maximum(ndi.maximum_filter(colmax,3)*(colmax<base+1.5)+colmax*(colmax>=base+1.5),stand),stand)
# things thinner than 0.6 m and taller than a person (posts, masts, trunks) do not hide her: leave them out of the view test
tall=(solid>base+1.3)&~bld; thick=ndi.binary_opening(tall,np.ones((3,3)))
lowtop=np.zeros_like(solid)
thin=tall&~thick|tall&box(-6.9,-1.8,-4.9,3.0);          # the drawbridge frame is an open gate
solid=np.where(thin,0,solid)
solid=np.where(solid>base+.12+.25*isle,solid,0)
# in the air: keep only what is broad (opening removes garlands, lanterns, signs)
fl=anyv&(yy>(np.maximum(yb,top)[...,None]+3)); fl[bld]=False; fl[box(-6.9,-1.9,-4.9,3.1)]=False; has=fl.any(2); broad=ndi.binary_opening(has,np.ones((3,3))); c1=np.where(broad,(NY-np.argmax(fl[...,::-1],2))*DY,0); c0=np.where(broad,np.argmax(fl,2)*DY,0)
# ---------------------------------------------------------------- props that nobody registered as blocks
lowbits=(stand-base>.10+.12*isle)&(stand>0)&(BD>.0)&walk&~stair&~bld&~(isle&(path|(np.abs(Z-31.2)<1.2)&(X<50)))
for k in HS.values(): lowbits&=~((np.hypot(X-k['door'][0],Z-k['door'][2])<1.0))          # door steps are fine to stand on
lab,n=ndi.label(lowbits,np.ones((3,3))); extra=np.zeros(X.shape,bool)
for i in range(1,n+1):
    m=lab==i; hh=(stand-base)[m].max()
    if hh<.16 or m.sum()<2 and hh<.3: continue
    extra|=m
    if BD[m].mean()>.35: warn.append('unregistered prop, blocked automatically: x %.1f z %.1f  %.2f m high  %d cells'%(X[m].mean(),Z[m].mean(),hh,m.sum()))
xd=ndi.distance_transform_edt(~extra)*CELL-CELL*.5
free=(BD>=RAD)&(xd>=RAD-.05); walk&=free&~((c1>0)&(c0<H+1.75)); deck&=free          # nor with her head in the leaves of a low tree
# ---------------------------------------------------------------- walking height: smooth across every seam the feet can cross
reg=ndi.binary_dilation(walk|deck,iterations=2); g=lambda a:ndi.gaussian_filter(a,.9)
H=np.where(reg,g(np.where(reg,H,0))/np.maximum(g(reg.astype(float)),1e-6),H)
i=ndi.distance_transform_edt(~reg,return_distances=False,return_indices=True); near=ndi.distance_transform_edt(~reg)*CELL<1.0; H=np.where(near&~reg&(T<.02),H[i[0],i[1]],H)
stp=np.zeros_like(H)
for k in HS.values():
    d=np.array(k['dir'])[[0,2]]; d=d/np.linalg.norm(d); dx,dz=X-k['door'][0],Z-k['door'][2]; f=dx*d[0]+dz*d[1]; s=dx*-d[1]+dz*d[0]
    m=(np.abs(s)<k['w']/2+.25)&(f>-.05)&(f<.62); stp[m]=.12; inn=(np.abs(s)<1.2)&(f<=0)&(f>-1.6); H[inn]=k['door'][1]
H+=ndi.gaussian_filter(stp,.5)*(stp>0)
# ---------------------------------------------------------------- reachability
P=dict(start=A['start'],pier_tip=(-20,PIER,27.6),pier_west=(-23.4,PIER,26.2),pier_east=(-16.6,PIER,26.2),stairs_top=(13.5,UP,-14.8),stairs_foot=(13.5,Q,-7.6),fountain_n=(13.5,Q,-7.0),east_pier_tip=(28.2,PIER,17.8),ferryDock=A['ferryDock'],bridge_w=(-6.0,Q,.6),bridge_e=(-.2,Q,.6),islandDock=A['islandDock'],lighthouse_front=(56.6,2.6,31.4),alley=(-17.5,Q,-10.0))
for k,h in HS.items(): P[k+'.out']=h['out']; P[k+'.stand']=h['stand']
WEST=['start','pier_tip','pier_west','pier_east','bridge_w','alley']+[a+b for a in('fisher','granny','bridge') for b in('.out','.stand')]
EAST=['bridge_e','stairs_top','stairs_foot','fountain_n','east_pier_tip','ferryDock']+[a+b for a in('baker','child','clock','flower','ferry') for b in('.out','.stand')]
ISLE=['islandDock','lighthouse_front','light.out','light.stand']
four=ndi.generate_binary_structure(2,1); La,_=ndi.label(walk,four); Lb,_=ndi.label(walk|deck,four)
at=lambda L,k:int(L[ij(P[k][0],P[k][2])]); bad=[]
for k in P:
    if not (walk|deck)[ij(P[k][0],P[k][2])]:
        x,z=P[k][0],P[k][2]; b=min(w['BLOCK'],key=lambda b:blockdist(b)[ij(x,z)]); bad.append('BLOCKED %s (%.2f, %.2f): nearest block %s gap %.2f m'%(k,x,z,tuple(round(float(q),2) if q!=b[0] else q for q in b),blockdist(b)[ij(x,z)]))
def same(names,L,what):
    ref=at(L,names[0])
    gy=lambda k:float(H[ij(P[k][0],P[k][2])])
    if what!='bridge down':
        for k in names:
            if abs(gy(k)-P[k][1])>.2: warn.append('height differs: %s (%.2f, %.2f) anchor y %.2f, ground %.2f'%(k,P[k][0],P[k][2],P[k][1],gy(k)))
    for k in names:
        if at(L,k)!=ref: bad.append('CUT OFF %s: %s (%.2f, %.2f) is not joined to %s'%(what,k,P[k][0],P[k][2],names[0]))
    return ref
rw=same(WEST,La,'bridge up'); re=same(EAST,La,'east side'); ri=same(ISLE,La,'island'); same(WEST+EAST,Lb,'bridge down')
if rw==re: bad.append('LEAK west and east are joined while the bridge is up')
if ri in(rw,re) or at(Lb,'islandDock')==at(Lb,'start'): bad.append('LEAK the island can be reached on foot')
keep=np.isin(Lb,[at(Lb,'start'),at(Lb,'islandDock')])&(Lb>0); lost=(walk|deck)&~keep
if lost.any(): L,n=ndi.label(lost); warn+=['closed pocket dropped: x %.1f z %.1f  %.2f m2'%(X[L==i].mean(),Z[L==i].mean(),(L==i).sum()*CELL**2) for i in range(1,n+1) if (L==i).sum()>12]
walk&=keep; deck&=keep
# how much room there is at the narrowest point of each needed way (m either side of her)
cl=ndi.distance_transform_edt(walk|deck)*CELL
def width(names):
    for r in np.arange(1.0,-.01,-.1):
        L,_=ndi.label((cl>r+1e-6)|False,four); v={int(L[tuple(np.array(np.unravel_index(np.argmin(np.where(cl>r+1e-6,np.hypot(X-P[k][0],Z-P[k][2]),9e9)),X.shape)))]) for k in names}
        if len(v)==1: return r
    return 0
# ---------------------------------------------------------------- pack
F=walk*1|deck*2|slab*4|surf.astype(int)<<4; u16=lambda a:np.clip(np.rint(a*1000),0,65535).astype('<u2'); u8=lambda a:np.clip(np.ceil(a*10-1e-6),0,255).astype(np.uint8)
def dx(a): b=a.astype(np.int64).copy(); b[:,1:]-=a[:,:-1].astype(np.int64); return b          # row deltas squeeze far better
Hq,Tq=u16(H),u16(T); Hd=(dx(Hq)&65535).astype('<u2'); Td=(dx(Tq)&65535).astype('<u2'); sp=lambda a:np.frombuffer(a.tobytes(),np.uint8).reshape(-1,2).T.tobytes()
raw=sp(Hd)+sp(Td)+F.astype(np.uint8).tobytes()+u8(solid).tobytes()+np.floor(c0*10+1e-6).clip(0,255).astype(np.uint8).tobytes()+u8(c1).tobytes()
hd=json.dumps(dict(v=1,x0=X0,z0=Z0,nx=NX,nz=NZ,cell=CELL,radius=RAD,layers=['H16','T16','F','S','C0','C1'],bridge=[-5.4,-.9,-.6,2.1],raised=[-5.35,-.95,-4.85,2.15,5.5]),separators=(',',':')).encode(); hd+=b' '*((4-len(hd)%4)%4)
z=zlib.compress(raw,9); out=HERE+'/../assets/nav.bin'; open(out,'wb').write(b'P08N'+struct.pack('<I',len(hd))+hd+z)
print('nav.bin %d bytes  grid %dx%d  walkable %.0f m2  deck %.1f m2'%(8+len(hd)+len(z),NX,NZ,walk.sum()*CELL**2,deck.sum()*CELL**2)); print('narrowest free half-width: west %.1f  east %.1f  island %.1f m'%(width(WEST),width(EAST),width(ISLE)))
for s in warn: print('note:',s)
for s in bad: print('ERROR:',s)
if DBG:
    from PIL import Image
    os.makedirs(DBG,exist_ok=True); C=np.zeros((NZ,NX,3)); C[...]=(.05,.09,.18); C[T>.02]=(.17,.17,.2); C[slab]=(.2,.15,.1); hh=(H/5)[...,None]
    C=np.where(walk[...,None],np.select([surf[...,None]==1,surf[...,None]==2],[np.array([.25,.6,.75])*(.55+hh*.6),np.array([.85,.6,.25])],np.array([.5,.8,.35])*(.4+hh)),C); C[deck]=(1,.25,.6)
    C[bld]=C[bld]*.5+np.array([.35,.1,.1]); C[extra]=(1,1,0)
    for k in P: r,c=ij(P[k][0],P[k][2]); C[r-1:r+2,c-1:c+2]=(1,1,1) if walk[r,c] or deck[r,c] else (1,0,0)
    Image.fromarray((C.clip(0,1)*255).astype(np.uint8)).resize((NX*2,NZ*2),0).save(DBG+'/walk.png')
    o=np.stack([solid/18,(c1/9),T/18],-1).clip(0,1)**.6; Image.fromarray((o*255).astype(np.uint8)).resize((NX*2,NZ*2),0).save(DBG+'/occ.png')
    np.savez(DBG+'/nav.npz',H=H,T=T,walk=walk,deck=deck,solid=solid,c0=c0,c1=c1,colmax=colmax,bld=bld,thin=thin)
sys.exit(1 if bad else 0)
