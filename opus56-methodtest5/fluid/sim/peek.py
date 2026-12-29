"""quick look at raw solver particles: peek.py frame.bin world.npz out.png [camx camy camz tx ty tz fov]"""
import numpy as np, sys
from PIL import Image
def load(fn):
    b=open(fn,'rb').read(); n=int(np.frombuffer(b,'<u8',1)[0]); hd=np.frombuffer(b,'<f8',3,8); a=np.frombuffer(b,'<f4',n*7,32).reshape(n,7); id=np.frombuffer(b,'<u4',n,32+28*n); nr=np.floor(a[:,6]/2); air=a[:,6]-2*nr; return hd,a[:,:3],a[:,3:6],air,nr,id
def cam(eye,tgt,fov,W,H):
    e=np.array(eye,float);t=np.array(tgt,float);f=t-e;f/=np.linalg.norm(f);r=np.cross(f,[0,0,1]);r/=np.linalg.norm(r);u=np.cross(r,f);s=H/2/np.tan(np.radians(fov)/2)
    def P(p): q=p-e; z=q@f; return W/2+(q@r)/z*s, H/2-(q@u)/z*s, z, s
    return P
def splat(img,zb,P,p,c,rad):
    x,y,z,s=P(p); k=z>.2; x,y,z,c=x[k],y[k],z[k],c[k]; R=np.clip((rad*s/z),1,14).astype(int); H,W=zb.shape
    for r in np.unique(R):
        m=R==r; o=np.arange(-r+1,r); 
        for dx in o:
            for dy in o:
                if dx*dx+dy*dy>=r*r: continue
                xi=(x[m]+dx).astype(int);yi=(y[m]+dy).astype(int); g=(xi>=0)&(xi<W)&(yi>=0)&(yi<H); idx=yi[g]*W+xi[g]; zz=z[m][g]; np.minimum.at(zb.ravel(),idx,zz); w=zb.ravel()[idx]>=zz-1e-6; img.reshape(-1,3)[idx[w]]=c[m][g][w]*(1-.35*np.hypot(dx,dy)/r)
if __name__=='__main__':
    hd,p,v,air,nr,id=load(sys.argv[1]); W,H=1100,760; a=list(map(float,sys.argv[4:])) or [-1.6,-8.2,3.0,.0,.2,1.35,38]; P=cam(a[:3],a[3:6],a[6],W,H); img=np.full((H,W,3),.75); zb=np.full((H,W),1e9)
    w=np.load(sys.argv[2]); sun=np.array([-.6,-.4,.7]); 
    for i,g in enumerate(w['groups']):
        if g=='pebble' : continue
        V,F=w[f'v{i}'],w[f'f{i}']; t=V[F]; c=t.mean(1); n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; base=dict(cliff=(.5,.45,.38),collision_only=(.45,.5,.3),stone=(.55,.55,.55),flume=(.6,.4,.2)).get(str(g),(.5,.5,.5)); splat(img,zb,P,c,(np.array(base)*(.35+.65*np.clip(n@sun,0,1))[:,None]),.028 if g!='cliff' else .02)
    from layout import WHEEL,WA,WT
    th=hd[1]; q=[]
    for k in range(WHEEL['n']):
        a0=th+2*np.pi*k/WHEEL['n']
        for r in np.linspace(WHEEL['Ri'],WHEEL['R'],8):
            for z in np.linspace(-.3,.3,12): q.append(WHEEL['c']+WT*np.cos(a0)*r+np.array([0,0,1])*np.sin(a0)*r+WA*z)
    q=np.array(q); splat(img,zb,P,q,np.tile([.4,.22,.1],(len(q),1)),.02)
    sp=np.linalg.norm(v,axis=1); c=np.array([.08,.3,.5])+(np.array([.35,.75,.9])-np.array([.08,.3,.5]))*np.clip(sp/3,0,1)[:,None]; c=c*(1-air[:,None])+air[:,None]*np.array([1,1,1]); splat(img,zb,P,p,c,float(__import__('os').environ.get('RAD','.018')))
    Image.fromarray((np.clip(img,0,1)*255).astype('u1')).save(sys.argv[3]); print('t',hd,'n',len(p),'vmax',sp.max(),'air mean',air.mean(),'z',p[:,2].min(),p[:,2].max())
