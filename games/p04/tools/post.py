#!/usr/bin/env python3
"""焼き付け結果のノイズ除去(OIDN)→穴埋め→8bit化、形状とプローブの書き出し。
出力: dist/assets/lm/*.webp, dist/assets/world.bin(.gz), dist/assets/probe.bin"""
import numpy as np, json, os, sys, gzip, time, glob, ctypes, subprocess
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
W=os.environ.get('P04_WORK','/tmp/claude-0/s/536156171213/scratchpad/work'); D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../dist/assets'); os.makedirs(D+'/lm',exist_ok=True)
SD=2.0; SN=.35; SL=4.0   # 各層の上限（cubic 符号化）
# ---- OIDN（ctypes で RTLightmap フィルタを直に呼ぶ） ----
LIB=glob.glob('/tmp/claude-0/s/536156171213/scratchpad/oidn/pyoidn/oidn/lib/libOpenImageDenoise.so*')+glob.glob(os.environ.get('OIDN_LIB','/nonexistent'))
def oidn():
    L=ctypes.CDLL(sorted(LIB)[0]); vp=ctypes.c_void_p; cs=ctypes.c_char_p; sz=ctypes.c_size_t
    L.oidnNewDevice.restype=vp; L.oidnNewDevice.argtypes=[ctypes.c_int]; L.oidnCommitDevice.argtypes=[vp]; L.oidnNewFilter.restype=vp; L.oidnNewFilter.argtypes=[vp,cs]
    L.oidnSetSharedFilterImage.argtypes=[vp,cs,vp,ctypes.c_int,sz,sz,sz,sz,sz]; L.oidnSetFilterBool.argtypes=[vp,cs,ctypes.c_bool]; L.oidnSetFilterFloat.argtypes=[vp,cs,ctypes.c_float]; L.oidnCommitFilter.argtypes=[vp]; L.oidnExecuteFilter.argtypes=[vp]; L.oidnGetDeviceError.argtypes=[vp,ctypes.POINTER(cs)]; L.oidnGetDeviceError.restype=ctypes.c_int
    dev=L.oidnNewDevice(1); L.oidnCommitDevice(dev)
    def den(img,sc=0.):   # sc: 明るさの基準（0なら自動）
        img=np.ascontiguousarray(img,np.float32); out=np.zeros_like(img); h,w,_=img.shape; f=L.oidnNewFilter(dev,b'RTLightmap')
        for n,a in((b'color',img),(b'output',out)): L.oidnSetSharedFilterImage(f,n,a.ctypes.data,3,w,h,0,0,0)
        L.oidnSetFilterBool(f,b'hdr',True); sc and L.oidnSetFilterFloat(f,b'inputScale',sc); L.oidnCommitFilter(f); L.oidnExecuteFilter(f); e=cs(); c=L.oidnGetDeviceError(dev,ctypes.byref(e))
        if c: raise RuntimeError(e.value)
        return out
    return den
def fill(img,ok):
    """無効テクセルを近傍から埋め、残りは粗い段から埋める（push-pull）"""
    a=img*ok[...,None]; w=ok.astype(np.float32); st=[(a,w)]
    while min(a.shape[:2])>4: 
        h,b=a.shape[0]//2,a.shape[1]//2; a=a[:h*2,:b*2].reshape(h,2,b,2,-1).sum((1,3)); w=w[:h*2,:b*2].reshape(h,2,b,2).sum((1,3)); k=np.maximum(w,1e-6)[...,None]; a=a/k; w=np.minimum(w,1); a=a*w[...,None]; st.append((a,w))
    a,w=st[-1]; cur=a/np.maximum(w,1e-6)[...,None]
    for a,w in st[-2::-1]:
        up=np.repeat(np.repeat(cur,2,0),2,1)[:a.shape[0],:a.shape[1]]; cur=np.where(w[...,None]>0,a/np.maximum(w,1e-6)[...,None],up)
    return cur
enc=lambda x,s:(np.clip(x/s,0,1)**(1/3)*255+.5).astype(np.uint8)
KD,KN=8.,4.   # 天文台の中は外の1/50の明るさなので、別の上限(SD/8, SN/4)で符号化して暗部の階調を守る
def inner(S):
    """室内の部品が使うテクセルの印（隣の余白も近い方へ寄せる）"""
    from PIL import ImageDraw; from scipy.ndimage import distance_transform_edt as edt
    w=np.load(W+'/world.npz'); reg=np.array([m['region'] in('obs_int','mv_scope','mv_chest') for m in json.load(open(W+'/parts.json'))]); im=Image.new('L',(S,S),0); d=ImageDraw.Draw(im)
    for f,z in zip((w['LU']*S)[w['F']].reshape(-1,6).tolist(),reg[w['pid'][w['F'][:,0]]]): d.polygon(f,fill=1+int(z),outline=1+int(z))
    a=np.asarray(im); i=edt(a==0,return_distances=False,return_indices=True); return a[i[0],i[1]]==2
def lightmaps():
    den=oidn(); rep={}
    for at,nm in((1,'t'),(2,'w')):
        S=int(round((os.path.getsize(W+f'/b_lm{at}.f32')/64)**.5)); a=np.fromfile(W+f'/b_lm{at}.f32',np.float32).reshape(S,S,16); m=np.fromfile(W+f'/b_m{at}.u8',np.uint8).reshape(S,S); ok=m==255; t=time.time()
        if nm=='w' and os.path.exists(W+'/b_in_lm2.f32'): b=np.fromfile(W+'/b_in_lm2.f32',np.float32).reshape(S,S,16); q=inner(S); a=np.where(q[...,None],b,a); print('室内の焼き足し',int(q.sum()))
        key=lambda x:(lambda l:.18/float(np.exp(np.log(l[l>1e-8]).mean())))((x[:S//16*16,:S//16*16]@np.float32([.2126,.7152,.0722])).reshape(S//16,16,S//16,16).mean((1,3)))
        pick=lambda a:[a[...,:3],a[...,4:7]*8]+[a[...,8+i:11+i] if i+3<=8 else np.concatenate([a[...,8+i:16],a[...,8:8+i+3-8]],-1) for i in(0,3,6)]
        ks=[key(x) for x in pick(fill(a,ok))]   # 明るさの基準は全体で一つ。室内だけで決めると粒が残る
        def layers(a,ok):
            a=fill(a,ok); L=[fill(den(x,k),ok) for x,k in zip(pick(a),ks)]
            return np.concatenate([L[0],L[1]/8,L[2],L[3],L[4][...,:2],a[...,[3,7]]],-1)
        if nm=='t': r=layers(a,ok)
        else: g=inner(S); r=np.where(g[...,None],layers(a,ok&g),layers(a,ok&~g))   # 室内と屋外は明るさが50倍ちがう。混ぜて均すと、つぎ目の余白から外の光が室内へにじむ
        day,ngt,lam,vis=r[...,:3],r[...,3:6],r[...,6:14],r[...,14:16]
        if nm=='t': u=np.linspace(-34,34,S)[None,:]; mixw=(u<0).astype(np.float32); pair=lam[...,4]*mixw+lam[...,7]*(1-mixw)
        else: pair=np.maximum(lam[...,4],lam[...,7])
        half=lambda x:x if nm=='t' else x.reshape(S//2,2,S//2,2,-1).mean((1,3))
        if nm=='w': g=g[...,None]; day=np.where(g,day*KD,day); ngt=np.where(g,ngt*KN,ngt)
        ims=dict(day=enc(day,SD),ngt=enc(ngt,SN),m0=np.stack([(np.clip(vis[...,0],0,1)*255+.5).astype(np.uint8),(np.clip(vis[...,1],0,1)*255+.5).astype(np.uint8),enc(lam[...,0],SL)],-1),m1=enc(half(lam[...,1:4]),SL),m2=enc(half(np.stack([pair,lam[...,5],lam[...,6]],-1)),SL))
        for k,v in ims.items():
            f=D+f'/lm/{nm}_{k}.webp'; q=94 if nm+k=='wday' else 92 if nm+k=='wngt' else 90
            if k=='m0': Image.fromarray(v).save(W+'/nl.png',compress_level=1); subprocess.run(['cwebp','-quiet','-near_lossless','60','-m','4','-q','75',W+'/nl.png','-o',f],check=True)   # 日向・月向の印。非可逆だと影の中に数段の値が残り、室内の高い露出で四角いむらになる
            else: Image.fromarray(v).save(f,quality=q,method=5)
            rep[f'{nm}_{k}']=[v.shape[0],os.path.getsize(f)]
        print(nm,S,'有効',round(float(ok.mean()),3),'無効(埋まり)',round(float((m==1).mean()),3),round(time.time()-t,1),'s',flush=True)
        if nm=='w': np.save(W+'/w_enc.npy',np.concatenate([day,ngt],-1).astype(np.float32)); np.save(W+'/w_inn.npy',g[...,0]&ok)
    json.dump(rep,open(W+'/lm_report.json','w'),indent=1); print({k:v[1]//1024 for k,v in rep.items()},'計',sum(v[1] for v in rep.values())//1024,'KB')
def pack8(n): n=np.clip(np.round(n*127),-127,127).astype(np.int8); return np.c_[n,np.zeros(len(n),np.int8)]
def geometry():
    from scene import ground,O,FLOOR,path_d,GAZ,GROT,HILL,GATE
    w=np.load(W+'/world.npz'); meta=json.load(open(W+'/parts.json')); lay=json.load(open(W+'/layout.json')); t=np.load(W+'/terrain.npz'); blobs=[]; idx={}; off=0
    def put(name,a):
        nonlocal off; a=np.ascontiguousarray(a); pad=(-off)%4; blobs.append(b'\0'*pad); off+=pad; idx[name]=[off,a.size,a.dtype.name]; b=a.tobytes(); blobs.append(b); off+=len(b)
    # 接線
    V,N,UV,F=w['V'],w['N'],w['UV'],w['F']; tri=meta; e1=V[F[:,1]]-V[F[:,0]];e2=V[F[:,2]]-V[F[:,0]];d1=UV[F[:,1]]-UV[F[:,0]];d2=UV[F[:,2]]-UV[F[:,0]]; det=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]; det=np.where(np.abs(det)<1e-12,1e-12,det); T=(e1*d2[:,1:]-e2*d1[:,1:])/det[:,None]; B=(e2*d1[:,:1]-e1*d2[:,:1])/det[:,None]; tt=np.zeros_like(V);bb=np.zeros_like(V)
    ar=np.linalg.norm(np.cross(e1,e2),axis=1)[:,None]; nn=lambda a:a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-9)
    for k in range(3): np.add.at(tt,F[:,k],nn(T)*ar); np.add.at(bb,F[:,k],nn(B)*ar)
    tt=nn(tt-N*(tt*N).sum(1,keepdims=True)); hand=np.sign((np.cross(N,tt)*bb).sum(1)); hand[hand==0]=1
    pid=w['pid']; reg=np.array([m['region'] for m in meta]); names=sorted(set(reg),key=lambda r:(r.startswith('mv'),r.startswith('shut'),r)); order=[]; regs=[]; nvo=0
    fp=pid[F[:,0]]; layer=np.array([m['layer'] for m in meta]); trif=np.array([m['tri'] for m in meta])
    remap=np.full(len(V),-1); VO=[];IO=[]; piv=lay['PIV']; cnt=0
    for n in names:
        f=F[reg[fp]==n]; u,inv=np.unique(f,return_inverse=True); vb=len(u); regs.append(dict(name=n,start=cnt,count=int(f.size),v0=nvo,nv=vb,pivot=piv.get(n),shift=next((m['shift'] for m in meta if m['region']==n),None),min=V[u].min(0).round(3).tolist(),max=V[u].max(0).round(3).tolist())); VO.append(u); IO.append(inv.reshape(-1).astype(np.uint32)+nvo); nvo+=vb; cnt+=f.size
    u=np.concatenate(VO); P=V[u].astype(np.float32)
    for r in regs:
        if r['pivot'] and r['name'].startswith('mv'): P[r['v0']:r['v0']+r['nv']]-=np.array(r['pivot'],np.float32)
    put('w_pos',np.round(P*2048)/2048); put('w_nrm',pack8(N[u])); tg=pack8(tt[u]); tg[:,3]=(hand[u]*127).astype(np.int8); put('w_tan',tg)
    lay_=layer[pid[u]]; uv=UV[u].copy(); 
    # uv はタイル単位へ。大きな値は部品ごとに整数ぶん戻して精度を保つ
    MAT=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/materials.json')); size=np.array([m['size'] for m in MAT]); one=np.isin(lay_,[12,13]); uv=np.where(one[:,None],uv,uv/size[lay_][:,None]); base=np.zeros((len(meta),2)); 
    for k in(0,1): mn=np.full(len(meta),1e9); np.minimum.at(mn,pid[u],uv[:,k]); base[:,k]=np.where(mn>1e8,0,np.floor(mn))
    uv-=base[pid[u]]*(~one)[:,None]; assert uv.max()<31.9; put('w_uv',(uv*1024).round().astype(np.int16)); print('uv max',uv.max())
    put('w_lu',(np.clip(w['LU'][u],0,1)*65535+.5).astype(np.uint16)); c=np.clip(w['C'][u]/2,0,1)**.5; put('w_col',np.c_[(c*255+.5).astype(np.uint8),(lay_+64*trif[pid[u]]).astype(np.uint8)]); put('w_idx',np.concatenate(IO))
    # 地形
    r=np.hypot(t['V'][:,0],t['V'][:,2]); put('t_pos',(np.round(t['V']*1024)/1024).astype(np.float32)); put('t_nrm',pack8(t['N'])); put('t_w',(t['W']*255+.5).astype(np.uint8)); 
    TF=t['F']; cen=t['V'][TF].mean(1); q=[TF[(cen[:,0]*sx>=0)&(cen[:,2]*sz>=0)] for sx,sz in((1,1),(-1,1),(1,-1),(-1,-1))]; q=[TF[((cen[:,0]>=0)==(a>0))&((cen[:,2]>=0)==(b>0))] for a,b in((1,1),(0,1),(1,0),(0,0))]; tr=[];s=0
    for f in q: tr.append([s,int(f.size)]); s+=f.size
    put('t_idx',np.concatenate(q).astype(np.uint32))
    # 葉（四角形）: 中心・法線・大きさ・回転・種類・灯り16ch
    import bake; Q,LN,LC,d=bake.leaf_quads(); L=np.fromfile(W+'/b_pts.f32',np.float32).reshape(-1,16); n=len(Q); o=np.arange(n); nt=int(d['ntree']);
    from scipy.spatial import cKDTree; sp=d['P'][nt:]; L=L.copy(); nb=cKDTree(sp).query_ball_point(sp,.17); L[nt:]=.4*L[nt:]+.6*np.array([L[nt:][q].mean(0) for q in nb])   # 株の中で光をならす（小枝ごとの白黒を防ぐ）
    put('l_pos',(np.round(Q.reshape(-1,3)*1024)/1024).astype(np.float32)); put('l_nrm',pack8(np.repeat(LN,4,0))); put('l_col',np.c_[(np.repeat(np.clip(LC,0,1)**.5,4,0)*255+.5).astype(np.uint8),np.repeat((d['K']*60).astype(np.uint8),4)])
    put('l_day',np.repeat(np.c_[enc(L[:,:3],SD),(np.clip(L[:,3],0,1)*255).astype(np.uint8)],4,0)); put('l_ngt',np.repeat(np.c_[enc(L[:,4:7],SN),(np.clip(L[:,7],0,1)*255).astype(np.uint8)],4,0)); put('l_la',np.repeat(enc(L[:,8:12],SL),4,0)); put('l_lb',np.repeat(enc(L[:,12:16],SL),4,0)); i=(o*4)[:,None]; put('l_idx',np.concatenate([np.concatenate([i,i+1,i+2],1),np.concatenate([i,i+2,i+3],1)],1).reshape(-1).astype(np.uint32))
    # 歩行面
    S=320; wk=np.fromfile(W+'/b_walk.f32',np.float32).reshape(S,S,5); put('walk_h',(np.round(wk[...,0]*512)/512).astype(np.float32)); put('walk_v',(np.clip(wk[...,1:],0,1)*255+.5).astype(np.uint8))
    occ,nav=nav_(w,meta,wk[...,0]); put('occ',np.packbits(occ.ravel(),bitorder='little')); put('nav',nav.astype(np.uint8))
    hdr=dict(idx=idx,regions=regs,terrain=tr,leaves=dict(tree=nt*4,total=n*4,treeIdx=nt*6),layout=lay,mats=MAT,scale=dict(SD=SD,SN=SN,SL=SL,KD=KD,KN=KN),walk=dict(S=S,R=32.0),occ=dict(n=list(occ.shape),lo=[-32,-.5,-32],h=.25),sun=bake.SUN.tolist(),moon=bake.MOON.tolist(),sunE=bake.SUN_E.tolist(),moonE=bake.MOON_E.tolist())
    # プローブ
    pr=bake.probes(); PB=np.fromfile(W+'/b_probe.f32',np.float32).reshape(-1,96); s=0; vol={}
    for k in('out','inn','gro'):
        P_,gx,gz=pr[k]; ny,nz,nx=P_.shape[:3]; m=ny*nz*nx; b=PB[s:s+m]; vol[k]=dict(start=s,n=[nx,ny,nz],x0=float(gx[0]),dx=float(gx[1]-gx[0]),z0=float(gz[0]),dz=float(gz[1]-gz[0]),y=[.35,1.35,3.2] if k=='out' else([FLOOR+v for v in(.35,1.35,2.7)] if k=='inn' else [.06+v for v in(.35,1.2,2.2)])); s+=m
    valid=(PB[:,94]<.12).astype(np.float32); print('無効プローブ',int((valid==0).sum()),'/',len(PB)); PB[:,95]=valid; put('probe',PB.astype(np.float16).view(np.uint16)); put('ppos',np.concatenate([pr[k][0].reshape(-1,3) for k in('out','inn','gro')]).astype(np.float32)); hdr['probe']=dict(n=len(PB),ch=96,vol=vol)
    h=json.dumps(hdr,default=float).encode(); h+=b' '*((-len(h)-8)%4); raw=b'P04W'+np.uint32(len(h)).tobytes()+h+b''.join(blobs); open(D+'/world.bin','wb').write(gzip.compress(raw,9)); print('world.bin',len(raw)//1024,'KB → gz',os.path.getsize(D+'/world.bin')//1024,'KB'); json.dump({k:v[1]*np.dtype(v[2]).itemsize for k,v in idx.items()},open(W+'/geo_report.json','w'),indent=1)
def nav_(w,meta,H):
    """占有格子(カメラの当たり)と歩ける所"""
    from scene import ground,O,FLOOR
    V,F,pid=w['V'],w['F'],w['pid']; reg=np.array([m['region'] for m in meta])[pid[F[:,0]]]; a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]]; ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2; n=np.ceil(ar/.008).astype(int).clip(1,4000); i=np.repeat(np.arange(len(F)),n); r=np.random.default_rng(1); u,v=r.random(len(i)),r.random(len(i)); f=u+v>1; u[f],v[f]=1-u[f],1-v[f]; P=a[i]+(b-a)[i]*u[:,None]+(c-a)[i]*v[:,None]; rg=reg[i]
    n3=(256,32,256); occ=np.zeros(n3,bool); k=~np.isin(rg,['mv_bell','mv_bucket']); q=np.floor((P[k]-np.array([-32,-.5,-32]))/.25).astype(int); g=((q>=0)&(q<np.array(n3))).all(1); occ[tuple(q[g].T)]=True
    S=320; R=32.; cell=2*R/S; xi=((P[:,0]+R)/cell).astype(int); zi=((P[:,2]+R)/cell).astype(int); ok=(xi>=0)&(xi<S)&(zi>=0)&(zi<S); h=P[:,1]-H[zi.clip(0,S-1),xi.clip(0,S-1)]; bl=np.zeros((S,S),bool); k=ok&(h>.30)&(h<1.25); bl[zi[k],xi[k]]=True
    g=(np.arange(S)+.5)*cell-R; X,Z=np.meshgrid(g,g); bl|=np.hypot(X,Z)>26.0; gyy,gxx=np.gradient(H,cell); bl|=np.hypot(gxx,gyy)>1.6; bl|=np.hypot(X,Z)<1.75
    from scipy.ndimage import distance_transform_edt as edt, label
    d=edt(~bl)*cell; free=d>.27; lb,_=label(free); s0=lb[int((13+R)/cell),int((0.2+R)/cell)]; free=lb==s0; print('歩ける広さ',round(float(free.sum())*cell*cell),'m2'); return occ,free
def envs():
    import bake
    o=np.zeros((9,64,128,4),np.float32); o[...,3]=1
    for z,p in enumerate([(0,1.7,3.2),(.9,2.5,-15.6),(-18.4,1.35,-5.3)]):
        bake.run('env',W+'/env.f32',128,64,700,*p); a=np.fromfile(W+'/env.f32',np.float32).reshape(64,128,7); a=np.minimum(a,np.array([12,12,12,3,3,3,14.])); o[z*3,...,:3]=a[...,:3]*(2.6 if z else 1); o[z*3+1,...,:3]=a[...,3:6]; o[z*3+2,...,:3]=a[...,6:7]
    open(D+'/env.bin','wb').write(gzip.compress(o.astype(np.float16).tobytes(),9)); print('env.bin',os.path.getsize(D+'/env.bin')//1024,'KB')
if __name__=='__main__':
    for c in sys.argv[1:]: dict(lm=lightmaps,geo=geometry,env=envs)[c]()
