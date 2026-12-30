"""soft animals: rounded primitives blended into one skin (signed distance field -> surface nets), with colour regions and bone weights"""
import numpy as np
from geo import *
class Part:
    """round cone from a to b (radii ra, rb), squashed by s along the axes of R. col = oklch, bone index"""
    def __init__(s,a,b,ra,rb,col,bone=0,k=.05,sq=(1,1,1)): s.a=np.array(a,float);s.b=np.array(b,float);s.ra=ra;s.rb=rb;s.col=col;s.bone=bone;s.k=k;s.sq=np.array(sq,float)
    def d(s,p):
        q=p/s.sq; a=s.a/s.sq; b=s.b/s.sq; ab=b-a; L2=ab@ab; t=np.clip(((q-a)@ab)/L2,0,1) if L2>1e-9 else np.zeros(len(q)); r=s.ra+(s.rb-s.ra)*t; return (np.linalg.norm(q-a-t[:,None]*ab,axis=1)-r)*s.sq.min()
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def field(parts,p):
    d=parts[0].d(p)
    for q in parts[1:]: d=smin(d,q.d(p),q.k)
    return d
def nets(parts,h):
    lo=np.min([np.minimum(q.a,q.b)-max(q.ra,q.rb)*q.sq.max() for q in parts],0)-3*h; hi=np.max([np.maximum(q.a,q.b)+max(q.ra,q.rb)*q.sq.max() for q in parts],0)+3*h; n=np.ceil((hi-lo)/h).astype(int)+1; ax=[lo[i]+np.arange(n[i])*h for i in range(3)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); D=field(parts,G.reshape(-1,3)).reshape(n)
    c=[D[i:n[0]-1+i,j:n[1]-1+j,k:n[2]-1+k] for i in (0,1) for j in (0,1) for k in (0,1)]; C=np.stack(c,-1); act=(C.min(-1)<0)&(C.max(-1)>=0); id=-np.ones(act.shape,int); I=np.argwhere(act); id[act]=np.arange(len(I)); off=np.array([[i,j,k] for i in (0,1) for j in (0,1) for k in (0,1)]); V=np.zeros((len(I),3)); W=np.zeros(len(I)); cv=C[act]
    for a in range(8):
        for b in range(a+1,8):
            if np.abs(off[a]-off[b]).sum()!=1: continue
            m=(cv[:,a]<0)!=(cv[:,b]<0); t=cv[:,a]/(cv[:,a]-cv[:,b]+1e-12); V[m]+=(off[a]+(off[b]-off[a])*t[:,None])[m]; W[m]+=1
    V=lo+(I+V/W[:,None])*h; F=[]
    for ax_ in range(3):
        u,v=[(1,2),(2,0),(0,1)][ax_]; e=np.zeros(3,int); e[ax_]=1; s0=D[tuple(slice(0,n[i]-e[i]) for i in range(3))]; s1=D[tuple(slice(e[i],n[i]) for i in range(3))]; m=np.argwhere((s0<0)!=(s1<0)); m=m[(m[:,u]>0)&(m[:,v]>0)]; du=np.zeros(3,int);du[u]=1;dv=np.zeros(3,int);dv[v]=1; q=np.stack([id[tuple((m-du-dv).T)],id[tuple((m-dv).T)],id[tuple(m.T)],id[tuple((m-du).T)]],1); fl=s0[tuple(m.T)]>=0; q[fl]=q[fl][:,::-1]; F.append(q)
    F=np.concatenate(F); F=F[(F>=0).all(1)]
    def grad(p): e=h*.5; return np.stack([field(parts,p+np.eye(3)[i]*e)-field(parts,p-np.eye(3)[i]*e) for i in range(3)],1)/(2*e)
    for _ in range(3): g=grad(V); V=V-g*(field(parts,V)/np.maximum((g*g).sum(1),.2))[:,None]
    g=grad(V); g/=np.linalg.norm(g,axis=1,keepdims=True); return V,np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]),g
def model(parts,h,oklch,wh=.03,ch=.012,nb=4):
    """-> v,f,n,colour (linear), bone ids (n,4), bone weights (n,4)"""
    V,F,N=nets(parts,h); D=np.stack([q.d(V) for q in parts],1); D=D-D.min(1,keepdims=True); wc=np.exp(-D/ch); wc/=wc.sum(1,keepdims=True); col=wc@np.array([oklch(*q.col) for q in parts]); wb=np.exp(-D/wh); B=np.zeros((len(V),max(q.bone for q in parts)+1)); 
    for i,q in enumerate(parts): B[:,q.bone]=np.maximum(B[:,q.bone],wb[:,i])
    if B.shape[1]<4: B=np.concatenate([B,np.zeros((len(V),4-B.shape[1]))],1)
    i=np.argsort(-B,1)[:,:4]; w=np.take_along_axis(B,i,1); w/=w.sum(1,keepdims=True); return V,F,N,col,i,w
