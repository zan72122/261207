"""姫を組み立てて princess.bin に書き出す。 python3 -B build.py [出力先]
部品 → 目標の三角形数へ間引き（形・色・向きの誤差で判断） → 遮蔽の焼き込み → 材質ごとにまとめて 24 バイト頂点へ"""
import sys, json, struct, time, numpy as np, ctypes
from pathlib import Path
from common import *
import skeleton as K
import meshoptimizer; from meshoptimizer._loader import lib as _lib
_f=_lib.meshopt_simplifyWithAttributes; _P=ctypes.c_void_p;_Z=ctypes.c_size_t; _f.restype=_Z; _f.argtypes=[_P,_P,_Z,_P,_Z,_Z,_P,_Z,_P,_Z,_P,_Z,ctypes.c_float,ctypes.c_uint,_P]
def simplify(V,T,A,w,target,lock=None,opt=0):
    I=T.astype(np.uint32).ravel().copy(); dst=np.zeros_like(I); P=((V-V.mean(0))/np.ptp(V,axis=0).max()).astype(np.float32).copy(order='C'); A=A.astype(np.float32).copy(order='C'); w=np.asarray(w,np.float32); lk=None if lock is None else lock.astype(np.uint8)
    n=_f(dst.ctypes.data,I.ctypes.data,len(I),P.ctypes.data,len(P),12,A.ctypes.data,A.shape[1]*4,w.ctypes.data,len(w),None if lk is None else lk.ctypes.data,target*3,1.0,opt,None); return dst[:n].reshape(-1,3).astype(np.int64)
class Part:
    def __init__(s,name,mat,V,T,C,N,W,tip=None,strand=None,ds=False,smoothN=True): s.name,s.mat,s.V,s.T,s.C,s.N,s.W=name,mat,np.asarray(V,float),np.asarray(T),np.asarray(C,float),norm(N),np.asarray(W,np.float32); s.tip=np.zeros(len(V)) if tip is None else tip; s.st=np.zeros(len(V)) if strand is None else strand; s.ds=ds; s.ao=np.ones(len(V))
    def reduce(s,target,imp=None,wc=.6,wn=.05,opt=0,ws=0.):
        if target>=len(s.T): return s
        f=np.ones((len(s.V),1)) if imp is None else imp(s.V)[:,None]; A=np.concatenate([to_oklab(s.C)*f,s.N*f,s.st[:,None]],1); T=simplify(s.V,s.T,A,[wc]*3+[wn]*3+[ws],target,opt=opt); return s.sub(T)
    def sub(s,T):
        u,i=np.unique(T,return_inverse=True); q=Part(s.name,s.mat,s.V[u],i.reshape(-1,3),s.C[u],s.N[u],s.W[u],s.tip[u],s.st[u],s.ds); q.ao=s.ao[u]; return q
def merge(L,name,mat,ds=False):
    n=0;T=[]
    for p in L: T.append(p.T+n); n+=len(p.V)
    c=lambda k:np.concatenate([getattr(p,k) for p in L]); q=Part(name,mat,c('V'),np.concatenate(T),c('C'),c('N'),c('W'),c('tip'),c('st'),ds); q.ao=c('ao'); return q
def make():
    import head as H, limbs, garment as G, hairdo, jewels as J; R=K.rigid; P={}
    a=H.skin(); P['face']=Part('face','skin',*a,H.w_skin(a[0])).reduce(7300,H.importance,wc=1.0,wn=.25)
    e=two(*H.eyes()); W=np.zeros((len(e[0]),K.NB)); W[e[0][:,0]>0,K.IX['eyeL']]=1; W[e[0][:,0]<0,K.IX['eyeR']]=1; g=two(*H.glints()); P['eyes']=merge([Part('eyes','eye',*e,W).reduce(1700,H.imp_eye,wc=1.6,wn=.02),Part('glint','eye',*g,R('head')(g[0]))],'eyes','eye')
    a=two(*H.lashes()); P['lash']=Part('lash','skin',*a,H.w_face(a[0],'lash')).reduce(420)
    a=limbs.arms(); P['arms']=Part('arms','skin',*a).reduce(2700,lambda V:1+1.2*(V[:,1]<.72)+1.4*np.exp(-((np.abs(V[:,0])-.220)**2+(V[:,1]-.797)**2)/.040**2),wc=.35,wn=.05)
    a=limbs.legs(); P['legs']=Part('legs','satin',*a).reduce(1000,wc=.4); a=limbs.shoes(); P['shoes']=Part('shoes','shoe',*a).reduce(1200,wc=.4,wn=.05)
    P['bodice']=Part('bodice','satin',*G.bodice()).reduce(2000,wc=.3,wn=.05); P['sash']=Part('sash','satin',*G.sash()).reduce(560,wc=.3); P['sleeves']=Part('sleeves','satin',*G.sleeves()).reduce(2100,wc=.3,wn=.05); P['skirt']=Part('skirt','satin',*G.skirt(),ds=True).reduce(3700,wc=.3,wn=.04); P['cape']=Part('cape','cape',*G.cape(),ds=True).reduce(1760,wc=.4,wn=.05); P['emb']=Part('emb','embroidery',*G.embroidery())
    h1,h2=hairdo.hair(); P['hair']=merge([Part('hair','hair',*h1).reduce(8000,wc=.25,wn=.05,ws=.12),Part('braid','hair',*h2).reduce(2500,wc=.10,wn=.06)],'hair','hair')
    g,j,q=J.tiara(); n1,n2,n3=J.necklace(); cl=J.clasps(); bk=J.buckles(); w=lambda x:K.w_torso(x[0],arm=0.); wn=lambda x:H.w_skin(x[0])
    P['gold']=merge([Part('t','gold',*g,R('head')(g[0])),Part('n','gold',*n3,wn(n3)),Part('c','gold',*cl,K.w_torso(cl[0],arm=.35)),Part('b','gold',*bk,K.w_leg(bk[0]))],'gold','gold').reduce(1850,wc=.1,wn=.03)
    P['gem']=merge([Part('t','gem',*j,R('head')(j[0])),Part('n','gem',*n2,wn(n2))],'gem','gem'); P['pearl']=merge([Part('t','pearl',*q,R('head')(q[0])),Part('n','pearl',*n1,wn(n1))],'pearl','pearl').reduce(1500,wc=.1,wn=.03)
    return P
OCC={'face','arms','legs','shoes','bodice','sash','sleeves','skirt','cape','hair'}
def bake(P,rays=64,far=.11):
    """基本姿勢での遮蔽。髪・スカート・マントの影になる所を暗く"""
    from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
    S=rs.EmbreeScene(); [TriangleMesh(S,(P[n].V[P[n].T]).astype(np.float32)) for n in OCC]; k=np.arange(rays)+.5; z=np.sqrt(1-k/rays); r=np.sqrt(k/rays); a=k*2.399963; D=np.stack([r*np.cos(a),r*np.sin(a),z],-1); rg=np.random.default_rng(1)
    for n,p in P.items():
        N=p.N; x=norm(np.cross(N,np.where(np.abs(N[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]]))); y=np.cross(N,x); o=[]
        for sg in((1,-1) if p.ds else (1,)):
            d=(D[None,:,:1]*x[:,None]+D[None,:,1:2]*y[:,None]+D[None,:,2:]*N[:,None]*sg).reshape(-1,3).astype(np.float32); q=np.repeat(p.V+N*sg*.0012,rays,0).astype(np.float32); t=S.run(q,d,query='DISTANCE'); t=np.where((t<=0)|(t>far),far,t).reshape(-1,rays); o.append((t/far)**.8); 
        ao=np.maximum.reduce([q.mean(1) for q in o]) if p.ds else o[0].mean(1); A=lap(p.T,len(p.V)); ao=.5*ao+.5*(A@ao); fl=dict(face=.30,arms=.55,eyes=.45,lash=.6,gold=.6,gem=.7,pearl=.6,emb=.5).get(n,.18); p.ao=np.clip(fl+(1-fl)*np.clip(ao*1.22,0,1)**.9,0,1)
        if n=='face': # まぶたは閉じた時に黒ずんで見えないよう、遮蔽を弱める
            import head as H; q=np.abs(p.V[:,0])-H.EC[0]; w=np.exp(-((q/(H.ER*1.15))**2+((p.V[:,1]-H.EC[1]-.006)/(H.ER*1.05))**2)**2)*(p.V[:,2]>H.EC[2]); p.ao=np.maximum(np.maximum(p.ao,.90*w),.80*H.inner(p.V,p.N))
def pack(P):
    G=[('skin','skin',['face','lash','arms'],0),('eye','eye',['eyes'],0),('hair','hair',['hair'],0),('dress','satin',['bodice','sash','sleeves','legs'],0),('skirt','satin',['skirt'],1),('cape','cape',['cape'],1),('shoes','shoe',['shoes'],0),('embroidery','embroidery',['emb'],0),('gold','gold',['gold'],0),('gem','gem',['gem'],0),('pearl','pearl',['pearl'],0)]
    return [merge([P[n] for n in L],nm,mt,bool(d)) for nm,mt,L,d in G]
def lod1(P):
    import head as H
    t=dict(face=2000,eyes=320,lash=100,arms=700,legs=240,shoes=320,bodice=480,sash=160,sleeves=600,skirt=1100,cape=520,emb=380,hair=2300,gold=340,gem=120,pearl=220); Q={}
    for n,p in P.items():
        q=p.reduce(t[n],H.importance if n=='face' else None,wc=.5,wn=.03,opt=0)
        if len(q.T)>t[n]*1.25: # 小さな部品の集まりは、つながりを気にせず間引く
            T=simplify(p.V,p.T,np.concatenate([to_oklab(p.C),p.N],1),[.3]*3+[.02]*3,t[n],opt=0); q=p.sub(T)
        Q[n]=q
    return Q
def order(T,n):
    """頂点の使い回しが効く並びへ"""
    try:
        o=np.zeros(len(T)*3,np.uint32); I=T.astype(np.uint32).ravel().copy(); meshoptimizer.optimize_vertex_cache(o,I,vertex_count=n); return o.reshape(-1,3).astype(np.int64)
    except Exception as e: return T
def encode(parts,buf,memo={}):
    out=[]
    for p in parts:
        if p.name=='gem': # 宝石は 2 段とも同じ形なので、置き場所を共用する
            if 'gem' in memo: out.append(dict(memo['gem'])); continue
        T=order(p.T,len(p.V)); u,first,i=np.unique(T.ravel(),return_index=True,return_inverse=True); rk=np.argsort(np.argsort(first)); o=u[np.argsort(first)]; T=rk[i].reshape(-1,3); V=p.V[o]*K.SCALE; n=len(o); assert n<65536
        b=(V.max(0)+V.min(0))/2; s=float(np.abs(V-b).max()*1.0001); N=p.N[o]; ab=np.abs(N).sum(1,keepdims=True); q=N/ab; xy=q[:,:2].copy(); m=q[:,2]<0; xy[m]=(1-np.abs(q[m][:,[1,0]]))*np.where(q[m][:,:2]>=0,1,-1); I4,W4=K.limit(p.W[o]); d=np.zeros(n,dtype=[('p','<i2',3),('tip','<i2'),('n','i1',2),('ao','u1'),('st','u1'),('c','u1',4),('b','u1',4),('w','u1',4)]); assert d.itemsize==20 or True
        d['p']=np.round((V-b)/s*32767); d['tip']=np.round(sat(p.tip[o])*32767); d['n']=np.clip(np.round(xy*127),-127,127); d['ao']=np.round(p.ao[o]*255); d['st']=np.round(sat(p.st[o])*255); c=srgb(p.C[o]); d['c'][:,:3]=np.clip(np.round(c*255),4,251); g=(np.sin(V[:,0]*913+V[:,1]*771+V[:,2]*653)*43758.5)%1; d['c'][:,3]=np.round(g*255); d['b']=I4; d['w']=W4
        raw=np.zeros((n,24),np.uint8); raw[:,:20 if d.itemsize==20 else 24]=np.frombuffer(d.tobytes(),np.uint8).reshape(n,-1); 
        while len(buf)%4: buf.append(0)
        vo=len(buf); buf.extend(raw.tobytes()); io=len(buf); buf.extend(T.astype('<u2').tobytes()); r=dict(name=p.name,mat=p.mat,vOff=vo,vCount=n,iOff=io,iCount=int(T.size),iType='u16',bias=[round(float(x),6) for x in b],scale=round(s,7)); 
        if p.ds: r['doubleSided']=True
        if p.name=='gem': memo['gem']=r
        out.append(r)
    return out
def write(fn,P,Q):
    buf=bytearray(); S=K.SCALE; rd=lambda v:[round(float(x)*S,5) for x in v]; import head as H
    L=[dict(name=n,parts=encode(pack(p),buf)) for n,p in(('lo0',P),('lo1',Q))]
    for l in L: l['tris']=sum(p['iCount'] for p in l['parts'])//3
    ch={k:[rd(v) for v in c] for k,c in K.chains().items()}
    meta=dict(version=1,unit='m',up='Y',front='+Z',height=None,layout=dict(stride=24,position='i16x3@0',tip='i16@6',normalOct='i8x2@8',ao='u8@10',strand='u8@11',color='u8x4@12 sRGB',joints='u8x4@16',weights='u8x4@20'),bones=[dict(name=n,parent=p,rest=rd(x)) for n,p,x in K.BONES],lods=L,rig=dict(armDeg=K.ARM,chains=ch,skirt=dict(n=K.NSK,seg=K.NSEG),lidMax=round(H.LIDMAX,2),scale=S))
    top=max(float(p.V[:,1].max()) for p in P.values())*S; meta['height']=round(top,4); js=json.dumps(meta,separators=(',',':')).encode(); js+=b' '*(-(len(js)+4)%4 if (len(js)+4)%4 else 0); Path(fn).write_bytes(struct.pack('<I',len(js))+js+bytes(buf)); return meta,4+len(js)+len(buf)
def main():
    t=time.time(); out=sys.argv[1] if len(sys.argv)>1 else str(Path(__file__).resolve().parent.parent/'princess.bin'); P=make(); print('部品',round(time.time()-t,1),'s',{n:len(p.T) for n,p in P.items()}); bake(P); Q=lod1(P); print('lo1',{n:len(p.T) for n,p in Q.items()}); m,sz=write(out,P,Q); print([ (l['name'],l['tris'],sum(p['vCount'] for p in l['parts'])) for l in m['lods']],'高さ',m['height'],'骨',len(m['bones']),'容量',sz,round(time.time()-t,1),'s')
if __name__=='__main__': main()
