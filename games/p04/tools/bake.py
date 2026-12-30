#!/usr/bin/env python3
"""焼き付けの段取り。 bake.py pack | lm SPP | pts | probe | walk | cam ..."""
import numpy as np, json, os, sys, subprocess, time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
W=os.environ.get('P04_WORK','/tmp/claude-0/s/536156171213/scratchpad/work'); OUT=W+'/b'
SUN=np.array([-.80,.62,.28]); SUN/=np.linalg.norm(SUN); MOON=np.array([.52,.66,.50]); MOON/=np.linalg.norm(MOON)
SUN_E=np.array([4.9,4.35,3.45]); MOON_E=np.array([.40,.52,.78])
MAT=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/materials.json')); MEAN=np.array([m['mean'] for m in MAT])
LEAFC=[(.19,.30,.075),(.52,.24,.46),(.60,.36,.56),(.12,.20,.07)]
def leaf_quads(shrub=1.):   # shrub: 小枝の板の大きさ（影の計算では、すきまのぶん小さくする）
    d=np.load(W+'/leaves.npz'); P,N,S,A,K,T=[d[k] for k in 'PNSAKT']; up=np.where(np.abs(N[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]]); u=np.cross(up,N); u/=np.linalg.norm(u,axis=1,keepdims=True); v=np.cross(N,u); c,s=np.cos(A)[:,None],np.sin(A)[:,None]; a=u*c+v*s; b=-u*s+v*c; nt=int(d['ntree']); a[nt:]=d['AX']; b[nt:]=d['AY']; S=S.copy(); S[nt:]*=shrub; S=S[:,None]
    V=np.stack([P-a*S,P+b*S*.52+N*S*.10,P+a*S,P-b*S*.52+N*S*.10],1); return V,N,np.array(LEAFC)[K]*T[:,None],d
def probes():
    from scene import ground,O,FLOOR,GROT
    g=np.arange(-28.75,28.8,2.5); X,Z=np.meshgrid(g,g); H=ground(X,Z); P=[]
    for y in(.35,1.35,3.2): P.append(np.stack([X,H+y,Z],-1))
    out=np.stack(P)                                 # [3,nz,nx,3]
    gi=np.arange(-3.9,3.91,1.3); X,Z=np.meshgrid(gi+O[0],gi+O[1]); inn=np.stack([np.stack([X,0*X+FLOOR+y,Z],-1) for y in(.35,1.35,2.7)])
    gx=np.arange(-3.0,4.6,1.25); gz=np.arange(-2.5,2.6,1.25); X,Z=np.meshgrid(gx+GROT[0],gz+GROT[1]); gr=np.stack([np.stack([X,0*X+.06+y,Z],-1) for y in(.35,1.2,2.2)])
    return dict(out=(out,g,g),inn=(inn,gi+O[0],gi+O[1]),gro=(gr,gx+GROT[0],gz+GROT[1]))
def pack():
    t=np.load(W+'/terrain.npz'); w=np.load(W+'/world.npz'); meta=json.load(open(W+'/parts.json')); lay=json.load(open(W+'/layout.json'))
    V=[t['V']];Vn=[t['V']];N=[t['N']];A=[t['alb']];LU=[t['UV2']];F=[t['F']];AT=[np.full(len(t['F']),1)];TR=[np.zeros(len(t['F']))];o=len(t['V'])
    pid=w['pid']; layer=np.array([m['layer'] for m in meta])[pid]; sh=np.array([m['shift'] or (0,0,0) for m in meta])[pid]; tr=np.array([m['trans'] for m in meta])
    V.append(w['V']);Vn.append(w['V']+sh);N.append(w['N']);A.append(np.clip(MEAN[layer]*w['C']*np.where(np.isin(layer,[6])[:,None],1.25,1.0),.01,.86));LU.append(w['LU']);F.append(w['F']+o);AT.append(np.full(len(w['F']),2));TR.append(tr[pid[w['F'][:,0]]]);o+=len(w['V'])
    q,n,c,d=leaf_quads(.5); k=len(q); V.append(q.reshape(-1,3));Vn.append(q.reshape(-1,3));N.append(np.repeat(n,4,0));A.append(np.repeat(c,4,0));LU.append(np.zeros((k*4,2)));i=np.arange(k)[:,None]*4+o; F.append(np.concatenate([i+np.array([[0,1,2]]),i+np.array([[0,2,3]])]));AT.append(np.zeros(2*k));TR.append(np.full(2*k,.40)); o+=4*k
    # 影だけ落とす小物（天球儀の輪）
    from geo import torus,tube,rx,rz,xf
    ax,az=lay['ARM']
    for p in [xf(torus(.62,.02,40,6),rx(r)@rz(s),(ax,1.72,az)) for r,s in((0,0),(1.57,0),(1.2,.6),(.41,0))]:
        for L,x in((V,p['V']),(Vn,p['V']),(N,p['N']),(A,np.full_like(p['V'],.4)),(LU,np.zeros((len(p['V']),2))),(F,p['F']+o),(AT,np.zeros(len(p['F']))),(TR,np.zeros(len(p['F'])))): L.append(x)
        o+=len(p['V'])
    V,Vn,N,A,LU,F,AT,TR=[np.concatenate(x) for x in(V,Vn,N,A,LU,F,AT,TR)]
    pr=probes(); PR=np.concatenate([pr[k][0].reshape(-1,3) for k in('out','inn','gro')]); lamps=np.array([[x,y+1.39+(.05 if i in(0,3) else 0),z,[7,7,4.6,7,4.2,6,7,7][i]] for i,(x,y,z) in enumerate(lay['LAMPS'])],np.float32)
    sw,shh=512,256; sk=[]
    for nme in('day','night'):
        a=np.fromfile(W+f'/sky_{nme}.f32',np.float32); hh=int(round((len(a)/3/2)**.5)); a=a.reshape(hh,hh*2,3); f=hh//shh; sk.append(a.reshape(shh,f,sw,f,3).mean((1,3)))
    with open(W+'/scene.bin','wb') as f:
        np.array([len(V),len(F)],np.int32).tofile(f)
        for a in(V,Vn,N,A,LU): a.astype(np.float32).tofile(f)
        F.astype(np.int32).tofile(f); AT.astype(np.uint8).tofile(f); TR.astype(np.float32).tofile(f)
        P=d['P']; np.array([len(P)],np.int32).tofile(f); P.astype(np.float32).tofile(f); d['N'].astype(np.float32).tofile(f)
        np.array([len(PR)],np.int32).tofile(f); PR.astype(np.float32).tofile(f); np.array([8],np.int32).tofile(f); lamps.tofile(f)
        for a in(SUN,MOON,SUN_E,MOON_E): a.astype(np.float32).tofile(f)
        np.array([sw,shh],np.int32).tofile(f)
        for a in sk: a.astype(np.float32).tofile(f)
    print('pack verts',len(V),'tris',len(F),'probes',len(PR),'pts',len(P))
def run(*a): t=time.time(); subprocess.run([W+'/bake',W+'/scene.bin',OUT,*map(str,a)],check=True); print(' '.join(map(str,a[:3])),round(time.time()-t,1),'s',flush=True)
def aces(x): x=x*.8; return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)
def cam(name,w,h,spp,p,yaw,pitch,fov,mask,which='dn',ed=1.0,en=2.4):
    from PIL import Image
    run('cam',W+f'/{name}.f32',w,h,spp,*p,yaw,pitch,fov,mask); a=np.fromfile(W+f'/{name}.f32',np.float32).reshape(h,w,9); LC=np.array([1.9,1.02,.38]); im=[]
    if 'd' in which: im.append(aces(a[...,:3]*float(os.environ.get('ED',ed))))
    if 'n' in which: im.append(aces((a[...,3:6]+a[...,6:7]*LC)*float(os.environ.get('EN',en))))
    Image.fromarray((np.concatenate(im,1)**(1/2.2)*255).astype(np.uint8)).save(W+f'/{name}.jpg',quality=90)
if __name__=='__main__':
    c=sys.argv[1]
    if c=='pack': pack()
    elif c=='cam': cam(sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),[float(v) for v in sys.argv[6:9]],*[float(v) for v in sys.argv[9:12]],int(sys.argv[12]),*(sys.argv[13:14]))
