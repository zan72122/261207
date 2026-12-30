"""凍結版の資産（opus56-icepalace/assets）を読み、ゲーム用に間引いて data/*.bin にする。形の値は元の頂点のものをそのまま使う"""
import sys,os,json,struct,gzip,subprocess,pickle; sys.path.insert(0,os.path.dirname(__file__))
import numpy as np
from pack import Pack,load_raw
OLD='../../opus56-icepalace/assets/'
class Old:
    def __init__(s,n): d=gzip.open(OLD+n+'.bin').read(); hl=struct.unpack('<I',d[:4])[0]; s.h=json.loads(d[4:4+hl]); s.d=d; s.b=4+hl
    def raw(s,k):
        e=s.h[k]; T={'u1':np.uint8,'i1':np.int8,'u2':np.uint16,'i2':np.int16,'u4':np.uint32,'f4':np.float32}[e['t']]; src=np.frombuffer(s.d,np.uint8,e['l'],s.b+e['o']); sz=np.dtype(T).itemsize; N=e['n']*e['c']
        if e['f']!='dz': return np.frombuffer(src.tobytes(),T).reshape(e['n'],e['c'])
        U={1:np.uint8,2:np.uint16,4:np.uint32}[sz]; z=src.reshape(sz,N).T.copy().view(U).reshape(e['n'],e['c']); v=(z>>1)^(np.zeros_like(z)-(z&1)); return np.cumsum(v,0,dtype=U).view(T)
    def f(s,k):
        e=s.h[k]; a=s.raw(k).astype('f8'); return (np.array(e['lo'])+a/e['q']*np.array(e['ex'])) if 'lo' in e else a/e['q'] if e.get('q') else a
def norm(v): return v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-12)
def decim(p,n,i,tgt,w=None,maxE=1.,maxL=9.,band=0,tag='x'):
    w=np.ones(len(p)) if w is None else w; i=np.asarray(i).reshape(-1,3); a,b=f'build/{tag}.in',f'build/{tag}.out'
    with open(a,'wb') as f: f.write(struct.pack('<II',len(p),len(i))); [f.write(np.asarray(x,t).tobytes()) for x,t in ((p,'<f4'),(n,'<f4'),(w,'<f4'),(i,'<u4'))]
    print(tag,len(i),'->',subprocess.run(['build/decim',a,b,str(tgt),str(maxE),str(maxL),str(band)],capture_output=True,text=True).stdout.strip()); d=open(b,'rb').read(); nk,nt=struct.unpack('<II',d[:8]); return np.frombuffer(d,'<u4',nk,8),np.frombuffer(d,'<u4',nt*3,8+nk*4).reshape(-1,3)
def smooth(x): x=np.clip(x,0,1); return x*x*(3-2*x)
def princess():
    o=Old('princess'); P=Pack(); P.h['rig']=o.h['rig']; E=o.h['rig']['eyes']['l']
    p,n=o.f('skin.p'),norm(o.f('skin.n')); dE=np.linalg.norm(np.column_stack([np.abs(p[:,0])-abs(E[0]),p[:,1]-E[1],p[:,2]-E[2]]),axis=1)/E[3]; face=(p[:,1]>1.36)&(p[:,2]>.02); w=1+5*face+14*(dE<2.4)+3*(np.abs(p[:,0])>.55); mk=o.f('skin.mask'); w=w*(1+4*(mk[:,0]>.2)); w=np.where((p[:,1]<1.05)&(np.abs(p[:,0])<.25),.1,w)
    k,i=decim(p,n,o.raw('skin.i'),34000,w,tag='skin'); q=lambda a,x,b=16:P.quant(a,x[k],b)
    q('skin.p',p); P.snorm('skin.n',n[k],8); P.index('skin.i',i); P.raw('skin.ji',o.raw('skin.ji')[k]); P.raw('skin.jw',o.raw('skin.jw')[k],q=255); q('skin.mask',mk,8); q('skin.nl',o.f('skin.nl'))
    for m in ('blink','smile','brow','open'): q('skin.m_'+m,o.f('skin.m_'+m))
    p=o.f('fine.p'); kk=o.f('fine.k'); i=o.raw('fine.i').reshape(-1,3); import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc
    A=sp.coo_matrix((np.ones(len(i)*2),(np.r_[i[:,0],i[:,1]],np.r_[i[:,1],i[:,2]])),shape=(len(p),)*2); nc,l=cc(A,directed=False); print('fine parts',nc,'verts/part',np.bincount(np.bincount(l))[:40]); keep=np.ones(len(i),bool); u=np.unique(i[keep]); mp=np.zeros(len(p),int); mp[u]=np.arange(len(u)); P.quant('fine.p',p[u]); P.snorm('fine.n',o.f('fine.n')[u],8); P.index('fine.i',mp[i[keep]]); P.quant('fine.k',kk[u],8); [P.quant('fine.m_'+m,o.f('fine.m_'+m)[u]) for m in ('blink','smile','brow','open')]
    # 髪: 芯の房は間引き、上に走る束は本数を保って節と幅方向を減らす
    hp,ha,hb=o.f('hcore.p'),o.f('hcore.a'),o.f('hcore.b'); i=o.raw('hcore.i').reshape(-1,3).astype(int); import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc
    A=sp.coo_matrix((np.ones(len(i)*2),(np.r_[i[:,0],i[:,1]],np.r_[i[:,1],i[:,2]])),shape=(len(hp),)*2); nc,l=cc(A,directed=False); od=np.argsort(l,kind='stable'); st=np.searchsorted(l[od],np.arange(nc+1)); hn=norm(o.f('hcore.n')); K=[]; T=[]
    adj=sp.csr_matrix((np.ones(len(i)*6),(np.r_[i[:,0],i[:,1],i[:,2],i[:,1],i[:,2],i[:,0]],np.r_[i[:,1],i[:,2],i[:,0],i[:,0],i[:,1],i[:,2]])),shape=(len(hp),)*2)
    for c in range(nc):
        v=od[st[c]:st[c+1]]; w=np.round(ha[v,3],4); cols=np.unique(w); W=len(cols); R=len(v)//W; assert W*R==len(v)
        # 段の順番は、同じ列の頂点どうしの隣り合いをたどって決める。列どうしの上下は近い方にそろえる
        G=np.zeros((R,W),int)
        for j,cw in enumerate(cols):
            c0=v[w==cw]; s0=set(c0.tolist()); nb={x:[y for y in set(adj.indices[adj.indptr[x]:adj.indptr[x+1]].tolist()) if y in s0 and y!=x] for x in c0.tolist()}; x=[x for x in nb if len(nb[x])==1][0]; row=[x]; pr=-1
            while True:
                q=[y for y in nb[x] if y!=pr]
                if not q: break
                pr,x=x,q[0]; row.append(x)
            assert len(row)==R; row=np.array(row)
            if j and np.linalg.norm(hp[row]-hp[G[:,j-1]],axis=1).sum()>np.linalg.norm(hp[row[::-1]]-hp[G[:,j-1]],axis=1).sum(): row=row[::-1]
            G[:,j]=row
        rs=np.unique(np.round(np.linspace(0,R-1,max(4,int(np.ceil(R/(3.2 if W>10 or R<100 else 5)))))).astype(int)); cs=np.unique(np.round(np.linspace(0,W-1,10 if W>13 else 7 if W>10 else 6)).astype(int)); g=G[np.ix_(rs,cs)]; b0=len(K); K+=g.ravel().tolist(); n_=len(cs)
        for r in range(len(rs)-1):
            for j in range(n_-1):
                A_,B_,C_,D_=(b0+r*n_+j,b0+r*n_+j+1,b0+(r+1)*n_+j+1,b0+(r+1)*n_+j); t=[[A_,B_,C_],[A_,C_,D_]]; k3=[K[q] for q in t[0]]; fn=np.cross(hp[k3[1]]-hp[k3[0]],hp[k3[2]]-hp[k3[0]]); T+=[x[::-1] for x in t] if fn@hn[k3].sum(0)<0 else t
    k=np.array(K); i=np.array(T); print('hcore',len(k),'v',len(i),'t'); H={}
    def hair(nm,k,i):
        P.quant(nm+'.p',o.f(nm+'.p')[k]); P.snorm(nm+'.n',o.f(nm+'.n')[k],8); P.index(nm+'.i',i); P.snorm(nm+'.t',o.f(nm+'.t')[k],8)
        for a in 'abc': P.quant(f'{nm}.{a}',o.f(f'{nm}.{a}')[k],16 if a=='a' else 8)
        if nm+'.w' in o.h: P.quant(nm+'.w',o.f(nm+'.w')[k],8)
    hair('hcore',k,i)
    ix=o.raw('hlock.i').reshape(-1,3); nr=len(o.f('hlock.p'))//3; cn=np.zeros(nr+1,bool); cn[ix.min(1)//3]=True; T=[]; r=0; nl=0; a=o.f('hlock.a')
    while r<nr:
        e=r
        while e<nr and cn[e]: e+=1
        if e>r:
            nl+=1; v=a[r*3,2]*7.13%1; short=a[r*3,0]>=2
            if (v<.62 or short): s=np.unique(np.round(np.linspace(r,e,max(3,int((e-r)/2.4)+1))).astype(int)); T+=[t for A_,B_ in zip(s[:-1],s[1:]) for t in ((A_*3,B_*3,B_*3+2),(A_*3,B_*3+2,A_*3+2))]
        r=e+1
    T=np.array(T); u=np.unique(T); mp=np.zeros(nr*3,int); mp[u]=np.arange(len(u)); hair('hlock',u,mp[T]); print('hlock locks',nl,'tris',len(T))
    for nm,tg in (('bodice',7000),('trim',21000),('gold',13000)):
        p,n=o.f(nm+'.p'),norm(o.f(nm+'.n')); k,i=decim(p,n,o.raw(nm+'.i'),tg,tag=nm); P.quant(nm+'.p',p[k]); P.snorm(nm+'.n',n[k],8); P.index(nm+'.i',i); P.raw(nm+'.ji',o.raw(nm+'.ji')[k]); P.raw(nm+'.jw',o.raw(nm+'.jw')[k],q=255); P.quant(nm+'.a',o.f(nm+'.a')[k]); P.quant(nm+'.b',o.f(nm+'.b')[k],8)
    P.quant('shoe.p',o.f('shoe.p')); P.snorm('shoe.n',o.f('shoe.n'),8); P.index('shoe.i',o.raw('shoe.i'))
    for a in ('x','pin','rw','par'): P.quant('cloth.'+a,o.f('cloth.'+a))
    pp,pa=o.f('petal.p'),o.f('petal.a'); np.save('build/petal.npy',np.column_stack([pp,pa])); P.quant('petal.p',pp); P.quant('petal.a',pa); P.index('petal.i',o.raw('petal.i'))
    b=o.raw('bod.map').reshape(896,1024); b=b.reshape(448,2,512,2).mean((1,3)); P.raw('bod.map',np.round(b).astype('u1').reshape(-1,4)); P.write('data/princess.bin')
def sculpt():
    o=Old('sculpt'); P=Pack()
    for nm,tg in (('unicorn',30000),('swan',22000),('lily',16000)):
        p,n=o.f(nm+'.p'),norm(o.f(nm+'.n')); kk=o.f(nm+'.k'); g=o.raw(nm+'.g')[:,0]; w=np.where(g>0,1.6,.5)
        if nm=='unicorn': w=w*np.where((p[:,1]>1.45)&(p[:,0]<-.2),3.5,1.)
        k,i=decim(p,n,o.raw(nm+'.i'),tg,w,band=0,tag=nm); P.quant(nm+'.p',p[k]); P.snorm(nm+'.n',n[k],8); P.index(nm+'.i',i); P.quant(nm+'.d',o.f(nm+'.d')[k],8); P.quant(nm+'.k',kk[k],8); P.quant(nm+'.g',(g[k]>0).astype(float)[:,None],8); P.quant(nm+'.s',o.f(nm+'.s')[k]) if False else None
    P.raw('eyes',o.raw('eyes').astype('f4')); P.write('data/sculpt.bin')
def room():
    r=load_raw(); P=Pack()
    for nm in ['wBack','wFront','wLeft','wRight','wCeil','caps','capsF','knots','knotsF','arcade','pillars','windows']:
        p=r[nm+'@p']; P.quant(nm+'.p',p); P.snorm(nm+'.n',r[nm+'@n'],8); P.index(nm+'.i',r[nm+'@i']); print(nm,len(p),len(r[nm+'@i'])//3)
        if nm+'@l' in r: P.quant(nm+'.l',np.sqrt(np.maximum(r[nm+'@l'],0)),8 if nm[0] in 'wck' else 16)
        if nm=='arcade': P.quant(nm+'.e',r[nm+'@e'].reshape(-1,1),8)
        if nm in ('pillars','windows'): P.quant(nm+'.a',r[nm+'@a'].reshape(len(p),-1))
    P.half('floor.l',r['floor@l'].reshape(-1,4)); P.quant('floor.h',r['floor@h'].reshape(-1,1)); P.half('probe',r['probe@sh']); P.write('data/room.bin')
if __name__=='__main__':
    for a in sys.argv[1:]: globals()[a]()
