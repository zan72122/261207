# 生き物の造形。部品を「なめらかな和」でつないだ密度場を作り、マーチングキューブスで一枚の網にする（継ぎ目が出ない）。
import numpy as np, json, struct
from skimage.measure import marching_cubes
def lin(h): # '#rrggbb' -> 0..1（sRGB のまま）
    return np.array([int(h[i:i+2],16)/255 for i in (1,3,5)])
class P: # 部品：d=距離, k=つなぎのなめらかさ, bone, color, fur
    def __init__(s,f,bone,col,fur=0.,k=.05,comb=None,sub=False,rough=None):s.f=f;s.bone=bone;s.col=lin(col);s.fur=fur;s.k=k;s.sub=sub;s.comb=comb
def V(*a):return np.array(a,float)
def rot(ax,ay,az):
    cx,sx,cy,sy,cz,sz=[f(v) for v in np.radians([ax,ay,az]) for f in (np.cos,np.sin)]
    return np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
def ell(c,r,R=None):
    c=V(*c);r=V(*r)
    def f(p):
        q=p-c
        if R is not None:q=q@R
        k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return np.where(k1>1e-9,k0*(k0-1)/np.maximum(k1,1e-9),-r.min())
    return f
def cap(a,b,ra,rb=None):
    a=V(*a);b=V(*b);rb=ra if rb is None else rb
    def f(p):
        ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t)
    return f
def chain(pts,rs):
    fs=[cap(pts[i],pts[i+1],rs[i],rs[i+1]) for i in range(len(pts)-1)]
    return lambda p:np.min([f(p) for f in fs],0)
def tor(c,R,r,Rm=None,sy=1.):
    c=V(*c)
    def f(p):
        q=p-c
        if Rm is not None:q=q@Rm
        return np.hypot(np.hypot(q[...,0],q[...,2])-R,q[...,1]/sy)-r
    return f
def slab(poly,th,c,Rm,bulge=0.):
    """2D 多角形（局所 xy）を薄い板にする"""
    poly=np.array(poly,float);c=V(*c)
    def f(p):
        q=(p-c)@Rm;x=q[...,0];y=q[...,1];z=q[...,2]-bulge*(x*x)
        d=np.full(x.shape,1e9);s=np.ones(x.shape);n=len(poly)
        for i in range(n):
            a=poly[i];b=poly[i-1];e=b-a;wx=x-a[0];wy=y-a[1];t=np.clip((wx*e[0]+wy*e[1])/(e@e),0,1);d=np.minimum(d,(wx-e[0]*t)**2+(wy-e[1]*t)**2)
            c1=y>=a[1];c2=y<b[1];c3=e[0]*wy>e[1]*wx;s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
        d2=s*np.sqrt(d);w=np.abs(z)-th;return np.hypot(np.maximum(d2,0),np.maximum(w,0))+np.minimum(np.maximum(d2,w),0)-th*.6
    return f
def shell(c,r,th,y0,Rm): # お椀（ヘルメット）
    c=V(*c)
    def f(p):
        q=(p-c)@Rm;d=np.abs(np.linalg.norm(q/V(1,.92,1.06),axis=-1)-r)-th;return np.maximum(d,y0-q[...,1])
    return f
def smin(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def field(parts,p,only=None):
    d=np.full(p.shape[:-1],1e3)
    for q in parts:
        e=q.f(p)
        if q.sub:d=-smin(-d,e,q.k)
        else:d=smin(d,e,q.k)
    return d
def mesh(parts,bones,res,pad=.06,paint=None,lo=None,hi=None,wk=.035,tris=0):
    lo=V(*lo);hi=V(*hi);n=np.ceil((hi-lo)/res).astype(int)+1
    ax=[lo[i]+np.arange(n[i])*res for i in range(3)]
    g=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
    d=np.concatenate([field(parts,g[i:i+16]) for i in range(0,n[0],16)],0)
    v,f,_,_=marching_cubes(d,0,spacing=(res,)*3);v=v+lo
    if tris and len(f)>tris: # 平らな所の三角形だけを減らす
        import fast_simplification as fs
        v,f=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=tris,agg=3);v=v.astype(float)
    e=res*.6;nr=np.stack([field(parts,v+V(*(e if i==j else 0 for j in range(3))))-field(parts,v-V(*(e if i==j else 0 for j in range(3)))) for i in range(3)],-1);nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-9
    fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);
    if (fn*nr[f[:,0]]).sum()<0:f=f[:,::-1]
    # 部品ごとの近さで、色・毛・骨の重みを混ぜる
    add=[q for q in parts if not q.sub];D=np.stack([q.f(v) for q in add],1);D=D-D.min(1,keepdims=True)
    Wc=np.exp(-(D/.018)**2);Wc/=Wc.sum(1,keepdims=True)
    col=Wc@np.array([q.col for q in add]);fur=Wc@np.array([q.fur for q in add])
    Wb=np.exp(-(D/wk));B=np.zeros((len(v),len(bones)));names=[b[0] for b in bones]
    for i,q in enumerate(add):B[:,names.index(q.bone)]=np.maximum(B[:,names.index(q.bone)],Wb[:,i])
    if paint:col,fur=paint(v,nr,col,fur,field)
    return dict(v=v,n=nr,f=f,col=np.clip(col,0,1),fur=np.clip(fur,0,1),B=B)
def join(ms):
    o=0;F=[];
    for m in ms:F.append(m['f']+o);o+=len(m['v'])
    r={k:np.concatenate([m[k] for m in ms]) for k in ('v','n','col','fur','B')};r['f']=np.concatenate(F);return r
def cones(pts,dirs,L,r,c0,c1,bone,bones,seg=5):
    V0=[];N0=[];C=[];F=[];o=0
    for p,d,l,rr in zip(pts,dirs,L,r):
        a=np.cross(d,[0,1,.1]);a/=np.linalg.norm(a);b=np.cross(d,a)
        rings=[(0,.75),(.35,1.),(.8,.45)]
        for t,w in rings:
            for k in range(seg):
                an=k/seg*2*np.pi;u=a*np.cos(an)+b*np.sin(an);V0.append(p+d*l*t+u*rr*w);N0.append(u*.9+d*.25);C.append(c0*(1-t)+c1*t)
        V0.append(p+d*l);N0.append(d);C.append(c1*1.0)
        for q in range(2):
            for k in range(seg):
                i=o+q*seg+k;j=o+q*seg+(k+1)%seg;F+=[[i,j,i+seg],[j,j+seg,i+seg]]
        for k in range(seg):F.append([o+2*seg+k,o+2*seg+(k+1)%seg,o+3*seg])
        o+=3*seg+1
    N0=np.array(N0);N0/=np.linalg.norm(N0,axis=1,keepdims=True);n=len(V0);B=np.zeros((n,len(bones)));B[:,[b[0] for b in bones].index(bone)]=1
    return dict(v=np.array(V0),n=N0,f=np.array(F),col=np.array(C),fur=np.zeros(n),B=B)
def pack(m,bones,name,out=None,mats=None):
    """頂点 28 byte：位置 f32x3, 法線 i8x3+毛 u8, 色 u8x3+材 u8, 骨 u8x4, 重み u8x4"""
    v,nr,f=m['v'],m['n'],m['f'];B=m['B'];o=np.argsort(-B,1)[:,:4];w=np.take_along_axis(B,o,1);w=np.where(w<.02,0,w);w/=w.sum(1,keepdims=True)
    w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1)
    if len(bones)<4:o=np.pad(o,((0,0),(0,4-o.shape[1])));w8=np.pad(w8,((0,0),(0,4-w8.shape[1])))
    mat=m.get('mat',np.zeros(len(v)))
    furry=(m['fur'][f].max(1)>.03);f=np.concatenate([f[furry],f[~furry]])
    buf=np.zeros(len(v),dtype=[('p','<f4',3),('n','i1',3),('fur','u1'),('c','u1',3),('m','u1'),('b','u1',4),('w','u1',4)])
    buf['p']=v;buf['n']=np.round(nr*127);buf['fur']=np.round(m['fur']*255);buf['c']=np.round(m['col']*255);buf['m']=mat;buf['b']=o;buf['w']=w8
    idx=f.astype('<u2' if len(v)<65536 else '<u4').tobytes();idx+=b'\0'*(-len(idx)%4);raw=buf.tobytes()
    info=dict(name=name,nv=len(v),ni=int(f.size),nfur=int(furry.sum()*3),i32=len(v)>=65536,off=0,bones=[[b[0],b[1],list(map(float,b[2]))] for b in bones])
    import os;d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/cast');os.makedirs(d,exist_ok=True)
    open(f'{d}/{name}.bin','wb').write(raw+idx);json.dump(info,open(f'{d}/{name}.json','w'));print(name,len(v),'v',len(f),'t fur',int(furry.sum()),flush=True)
