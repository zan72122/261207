"""build/raw の生配列 → 量子化＋差分＋バイトシャッフル → assets/<name>.bin（JSONヘッダ付き）"""
import numpy as np, json, glob, os, sys, struct, gzip
def load_raw(d='build/raw'):
    o={}
    for f in sorted(glob.glob(d+'/*.bin'),key=os.path.getmtime): # 同名は新しい方
        n,t,s,_=os.path.basename(f).rsplit('.',3); n0,c=[int(x) for x in s.split('x')]
        a=np.fromfile(f,dtype={'f4':'<f4','u4':'<u4'}[t]); o[n]=a.reshape(n0,c) if c>1 else a
    return o
class Pack:
    def __init__(s): s.h={}; s.b=[]; s.o=0
    def raw(s,name,a,**meta):
        a=np.ascontiguousarray(a); c=a.shape[1] if a.ndim>1 else 1; x=a.reshape(-1,c)
        if a.dtype.kind in 'ui' and a.dtype.itemsize<=4:
            ut={1:np.uint8,2:np.uint16,4:np.uint32}[a.dtype.itemsize]; u=x.view(ut) if x.dtype!=ut else x
            d=u.copy(); d[1:]=u[1:]-u[:-1]
            st={1:np.int8,2:np.int16,4:np.int32}[a.dtype.itemsize]; sd=d.view(st); bits=a.dtype.itemsize*8
            z=((sd<<1)^(sd>>(bits-1))).view(ut)
            by=z.view(np.uint8).reshape(-1,a.dtype.itemsize).T.tobytes(); f='dz'
        else: by=a.tobytes(); f=''
        while s.o%4: s.b.append(b'\0'); s.o+=1
        s.h[name]=dict(t=a.dtype.str[1:],n=int(x.shape[0]),c=c,o=s.o,l=len(by),f=f,**meta); s.b.append(by); s.o+=len(by)
    def quant(s,name,a,bits=16):
        a=np.asarray(a,'f8'); lo=a.min(0); hi=a.max(0); e=np.maximum(hi-lo,1e-9); m=(1<<bits)-1
        s.raw(name,np.round((a-lo)/e*m).astype('u2' if bits==16 else 'u1'),lo=np.atleast_1d(lo).tolist(),ex=np.atleast_1d(e).tolist(),q=m)
    def snorm(s,name,a,bits=8): m=(1<<(bits-1))-1; s.raw(name,np.round(np.clip(a,-1,1)*m).astype('i2' if bits==16 else 'i1'),q=m)
    def index(s,name,i): i=np.asarray(i).ravel(); s.raw(name,i.astype('u4'))
    def half(s,name,a): s.raw(name,np.asarray(a,'f2').view('u2').reshape(a.shape),half=1)
    def write(s,path):
        h=json.dumps(s.h,separators=(',',':')).encode(); h+=b' '*((4-len(h)%4)%4)
        d=struct.pack('<I',len(h))+h+b''.join(s.b)
        with open(path,'wb') as f: f.write(gzip.compress(d,9,mtime=0))
        print(path,'raw',len(d)//1024,'KB gz',os.path.getsize(path)//1024,'KB')
def reorder(p,i):
    """初出順に頂点を並べ替え（差分圧縮と頂点キャッシュ向け）"""
    i=np.asarray(i).ravel(); u,f=np.unique(i,return_index=True); order=u[np.argsort(f)]; m=np.zeros(len(p),'i8'); m[order]=np.arange(len(order)); return order,m[i]
