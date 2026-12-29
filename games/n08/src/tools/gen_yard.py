"""くだもの屋の庭（動かない物すべて）。 gen_yard.py <out> [samples] [lightmap_res]   道具は bake_kit.py"""
from bake_kit import *
from sdf import ss
cream=C(.93,.030,88); honey=C(.80,.095,72); honeyD=C(.66,.095,60); red=C(.66,.165,28); stone=C(.80,.020,80); moss=C(.72,.13,132)
# ---- 地面。hill() はゲーム側 G.hill と同じ式
def hill(x,z): return .95*ss(-.7,-3.4,z)+.05*np.sin(x*1.3+z)*ss(-.9,-2.2,z)-1.1*ss(-4.3,-5.4,z)
PATH=np.array([(1.0,-.30),(1.55,-.75),(2.25,-1.35),(2.62,-2.1),(2.45,-2.9),(1.95,-3.6),(1.85,-4.6),(1.9,-5.4)])
def pathd(x,z):
    P=np.stack([x,z],-1); d=np.full(len(P),9.)
    for a,b in zip(PATH[:-1],PATH[1:]): ba=b-a; h=np.clip(((P-a)@ba)/(ba@ba),0,1); d=np.minimum(d,np.linalg.norm(P-a-h[:,None]*ba,axis=1))
    return d
nx,nz=96,64; X,Z=np.meshgrid(np.linspace(-7,7,nx),np.linspace(-5.4,3.4,nz)); x,z=X.ravel(),Z.ravel(); v=np.stack([x,hill(x,z),z],-1); I=np.arange(nx*nz).reshape(nz,nx); a,b,c,d=I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel(); push(v,np.concatenate([np.stack([a,d,c],-1),np.stack([a,c,b],-1)]),'ground',(1,1,1),uvs='own',var=0,rough=.95,weight=.62)
P=PARTS[-1]; n1=np.sin(x*1.7+np.sin(z*2.3)*1.2)*np.cos(z*1.9-x*.6); g=C(.70,.150,132)[None]*(1+.10*n1[:,None])+C(.78,.15,118)[None]*.16*(np.sin(x*3.1+z*2.7)[:,None]*.5+.5); w=ss(.36,.22,pathd(x,z)+.05*np.sin(x*7+z*5)); P['col']=np.clip(g*(1-w[:,None])+C(.86,.060,78)[None]*w[:,None],0,1); P['uv']=np.stack([x,z],-1)*.55
json_.update(path=PATH.tolist())
# 飛び石
for i,t in enumerate(np.linspace(.03,.86,13)):
    s=t*(len(PATH)-1); k=int(s); q=PATH[k]*(1-s+k)+PATH[min(k+1,len(PATH)-1)]*(s-k); r=.15+.03*rg.random(); q=q+(.07 if i%2 else -.07)*np.array([1,.2]); y=float(hill(np.array(q[0]),np.array(q[1]))); an=np.arange(22)*2*np.pi/22; R=r*(1+.10*np.sin(an*2+i)+.05*np.sin(an*3+i*2)); prof=[(0,.030),(.80,.030),(.95,.020),(1,.0),(1,-.03)]; V=[[q[0],y+.030,q[1]]]; F=[]
    for m,(k_,h) in enumerate(prof[1:]): V+=[[q[0]+np.sin(o)*rr*k_*1.15,float(hill(np.array(q[0]+np.sin(o)*rr*k_*1.15),np.array(q[1]+np.cos(o)*rr*k_*.85)))+h,q[1]+np.cos(o)*rr*k_*.85] for o,rr in zip(an,R)]
    F=[[0,1+j,1+(j+1)%22] for j in range(22)]+[f for m in range(3) for j in range(22) for f in([1+m*22+j,1+(m+1)*22+j,1+(m+1)*22+(j+1)%22],[1+m*22+j,1+(m+1)*22+(j+1)%22,1+m*22+(j+1)%22])]; push(np.array(V),np.array(F),'paint',stone,rough=.9,var=.06)
# ---- 台（m08 と同じ寸法：操作の感覚をそろえる）
TX0,TX1,TZ0,TZ1,TY=-2.15,2.25,.32,1.92,.60
bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bm.transform(Matrix.Translation(((TX0+TX1)/2,TY-.045,(TZ0+TZ1)/2))@Matrix.Diagonal((TX1-TX0,.09,TZ1-TZ0,1))); bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.022,segments=3,profile=.5,affect='EDGES'); k0=len(PARTS); bm_out(bm,'table',(1,1,1),None,var=0,weight=1.7)
P=PARTS[k0]; P['uv']=np.stack([(P['v'][:,0]-TX0)/(TX1-TX0),(P['v'][:,2]-TZ0)/(TZ1-TZ0)+(TY-P['v'][:,1])*.4*np.where(P['v'][:,2]>1,1,-1)],-1)*.996+.002; json_['table']=[TX0,TX1,TZ0,TZ1,TY]
for zz in(TZ0+.08,TZ1-.14):
    n=24; wd=(TX1-TX0-.16)/n
    for i in range(n): box(TX0+.08+i*wd+.003,TX0+.08+(i+1)*wd-.003,.03,TY-.09,zz,zz+.05,'paint',cream if i%2 else C(.74,.12,28),.010,rough=.6,var=.02)
# ---- 柵
def pick(x,z,col=cream,h=.50):
    y=float(hill(np.array(x),np.array(z)))-.05; w=.052; pts=[(-w,0),(w,0),(w,h-.06),(w*.72,h-.015),(0,h+.02),(-w*.72,h-.015),(-w,h-.06)]; t=.02; V=[[x+p,y+q,z+t] for p,q in pts]+[[x+p,y+q,z-t] for p,q in pts]; m=len(pts); F=[[0,i,i+1] for i in range(1,m-1)]+[[m,m+i+1,m+i] for i in range(1,m-1)]+[f for i in range(m) for f in([i,m+i,m+(i+1)%m],[i,m+(i+1)%m,(i+1)%m])]; push(np.array(V),np.array(F),'paint',col,rough=.6,var=.03,orient=False)
FZ=-3.75
for x in np.arange(-6.6,6.7,.17):
    if not 1.45<x<2.45: pick(x,FZ+.10*np.sin(x*.7))
for x0,x1 in((-6.6,1.45),(2.45,6.6)):
    for h in(.16,.36): xs=np.arange(x0,x1+.01,.35); tube([[q,float(hill(np.array(q),np.array(FZ+.10*np.sin(q*.7))))+h-.03,FZ-.03+.10*np.sin(q*.7)] for q in xs],.020,'paint',cream,n=8,rough=.6)
for x in(1.42,2.48): y=float(hill(np.array(x),np.array(FZ))); box(x-.05,x+.05,y-.05,y+.68,FZ-.05,FZ+.05,'paint',cream,.014,rough=.6); ball((x,y+.73,FZ),.065,'paint',red,n=20,rough=.4)
# ---- 柱・黒板をつるす腕木・記念の棚
PX,PZ=2.84,-.66; tube([[PX,-.02,PZ],[PX,1.5,PZ],[PX+.01,3.08,PZ]],[.058,.052,.046],'wood',honey,n=16,rough=.7); ball((PX+.01,3.11,PZ),.066,'paint',red,n=20,rough=.4)
tube([[PX,2.44,PZ],[1.86,2.44,PZ]],.030,'wood',honeyD,n=12,rough=.7); tube([[PX,2.16,PZ],[PX-.26,2.43,PZ]],.022,'wood',honeyD,n=10); 
for x in(2.05,2.62): tube([[x,2.42,PZ],[x,2.31,PZ]],.008,'paint',C(.45,.05,60),n=8)
box(1.92,2.80,1.40,1.435,PZ-.02,PZ+.24,'wood',honey,.010,weight=1.3); 
for x in(2.02,2.70): tube([[x,1.40,PZ+.18],[x,1.24,PZ+.0]],.014,'wood',honeyD,n=8)
tube([[2.02,1.24,PZ],[2.02,1.70,PZ]],.012,'wood',honeyD,n=8)
json_.update(pole=[PX,PZ],board=[2.335,1.985,PZ+.02],trophy=[[1.92+.88*(i+.5)/4,1.436,PZ+.12] for i in range(4)])
# ---- 灯り（ちょうちん）のひもと位置
A,B_=np.array([-.75,3.02,-1.0]),np.array([PX,3.04,PZ-.02]); lamps=[]
f=lambda t:A*(1-t)+B_*t-np.array([0,.16*4*t*(1-t),0]); tube([f(t) for t in np.linspace(0,1,24)],.006,'paint',C(.40,.04,60),n=6)
for t in(.16,.40,.64,.87): lamps.append([float(q) for q in f(t)-np.array([0,.115,0])])
json_['lamps']=lamps
# ---- 小物：鉢植え・木箱・たる
plant((2.66,0,-.08),1.25,2); plant((-2.72,0,-.10),1.45,5); plant((-2.42,0,-.72),1.0,9)
def crate(c,w,h,d,ry):
    M=Matrix.Translation(c)@Matrix.Rotation(ry,4,'Y')
    for i in range(3):
        y0=.02+i*h/3; 
        for s in(-1,1): box(-w/2,w/2,y0,y0+h/3-.02,s*d/2-.012,s*d/2+.012,'wood',honey,.005,M=M,var=.08); box(s*w/2-.012,s*w/2+.012,y0,y0+h/3-.02,-d/2,d/2,'wood',honey,.005,M=M,var=.08)
    for sx in(-1,1):
        for sz in(-1,1): box(sx*w/2-.03,sx*w/2+.03,0,h+.02,sz*d/2-.03,sz*d/2+.03,'wood',honeyD,.008,M=M)
    box(-w/2,w/2,.0,.03,-d/2,d/2,'wood',honeyD,.004,M=M)
crate((-2.55,float(hill(np.array(-2.5),np.array(-1.6))),-1.55),.62,.34,.42,.35); crate((3.35,.02,-1.35),.60,.34,.44,-.3)
for c,r in(((-3.4,.05,-2.3),.22),((-3.1,.02,-2.1),.13),((3.6,.1,-2.4),.2),((-.62,.30,-3.0),.13),((3.9,.05,-.6),.16)): ball((c[0],float(hill(np.array(c[0]),np.array(c[2]))),c[2]),(r*1.3,r*.8,r),'paint',stone,n=18,rough=.95,var=.05)
SUN=Vector((-2.4,4.6,4.2)); json_['sun']=list(SUN)
def lights():
    sun=light('SUN','sun',SUN,(0,0,0),norm(C(.94,.07,80)),2.6,ang=.02)
    day=[light('AREA','front',(0.4,3.0,5.0),(0,.6,-.8),norm(C(.95,.030,85)),70,(6,2.4))]
    eve=[light('POINT','l%d'%i,(l[0],l[1],l[2]),None,norm(C(.85,.13,68)),15,.09) for i,l in enumerate(lamps)]+[light('AREA','front2',(0.2,2.6,4.6),(0,.7,-.5),norm(C(.74,.12,45)),34,(5.4,2.0))]
    glow=[light('POINT','g%d'%i,p,None,norm(C(.88,.12,82)),e,.5) for i,(p,e) in enumerate([((-1.3,2.9,.1),70),((0.3,3.4,.5),80),((1.7,3.2,-.6),45)])]
    return sun,dict(day=(day,True,(C(.84,.055,235),.62),True),eve=(eve,False,(C(.62,.10,310),.10),False),glow=(glow,False,None,False))
def prox(cube,solid):
    m=solid('leaf',C(.62,.14,135)); return [cube((-1.45+x,y,-.75+z),(s,s*.8,s),.4,m) for x,y,z,s in((0,2.2,0,.9),(-.7,2.05,.05,.7),(.7,2.05,.05,.7),(0,2.6,0,.7))]+[cube((-1.45,.8,-.75),(.24,1.6,.24),.3,m)]
bake_all(['paint','wood','table','ground'],lights,tex=('wood','ground'),proxies=prox)
