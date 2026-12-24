"""検査の正直さを測る：現像の彩度の下限と明度の範囲の式を外した時に、何画素が純白・純黒・無彩色になるか（out/acc_* が要る）。 python3 tools/rawgrey.py → out/raw0.json"""
import sys,os,inspect,json,numpy as np
W=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
sys.path[:0]=[W,W+'tools',W+'forge',W+'world']
import final as F, kit
from PIL import Image
src=inspect.getsource(kit.develop).replace('def develop','def develop_raw')
i=src.index('    L = 0.085 + L'); j=src.index('    out = lab2lin')
src=src[:i]+src[j:]
ns=dict(kit.__dict__); exec(src,ns); raw=ns['develop_raw']
q8=lambda o:(np.clip(o,0,1)*255+.5).astype(np.uint8)
R={}
for v in F.S:
    f,g=F.acc(v); A=np.load(f); n=json.load(open(g))['n']; dn=F.denoise(A,prefilter=n<48); q=A[...,:3]
    c=dn*(1-.12)+np.clip(q,dn*.5-.02,dn*1.6+.03)*.12; k=F.CAMS[F.S[v][0]]; kw=dict(ev=k.get('ev'),contrast=k.get('contrast')); b=F.bloom(c)
    a=q8(F.develop(b,**kw)); r=q8(raw(b,**kw)); eq=lambda a:(a[...,0]==a[...,1])&(a[...,1]==a[...,2])
    s=np.asarray(Image.open(W+f'shots/{v}.png')).astype(int)
    fin=a.astype(int).copy(); m=eq(a); fin[...,2]=np.where(m,np.minimum(fin[...,2]+2,254),fin[...,2]); fin=np.clip(fin,1,254)
    lab=kit.lin2lab(kit.lin(raw(b,**kw))) if hasattr(kit,'lin') else None
    x=dict(N=a.shape[0]*a.shape[1],nudged=int(m.sum()),clip=int(((a==0)|(a==255)).any(-1).sum()),raw_white=int((r==255).all(-1).sum()),raw_black=int((r==0).all(-1).sum()),raw_grey=int(eq(r).sum()),same=bool((fin==s).all()),diff=int((fin!=s).any(-1).sum()))
    R[v]=x; print(v,x,flush=True); del A,dn,q,c,b,a,r,s,fin
json.dump(R,open(W+'out/raw0.json','w'))
