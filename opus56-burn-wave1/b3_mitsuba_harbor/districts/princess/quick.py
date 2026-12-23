"""確認専用の軽い描画: python quick.py out.png --cam princess|face | --o --t --fov [--only a,b] [--day]"""
import sys,os,argparse,ctypes as C,subprocess,numpy as np
D=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(D));sys.path[:0]=[R,D]
from core import out as O, okl, cameras as CA, mats as BM, streetsurf as SS
so=R+'/build/princess_raster.so'
if not os.path.exists(so) or os.path.getmtime(so)<os.path.getmtime(D+'/raster.cpp'): subprocess.check_call(['g++','-O3','-march=native','-fopenmp','-shared','-fPIC','-o',so,D+'/raster.cpp'])
L=C.CDLL(so);P=lambda a:a.ctypes.data_as(C.c_void_p)
def view(o,t,up=(0,0,1)):
    o=np.asarray(o,float);f=np.asarray(t,float)-o;f/=np.linalg.norm(f);r=np.cross(f,up);r/=np.linalg.norm(r);u=np.cross(r,f);M=np.stack([r,u,f]);return np.ascontiguousarray(np.concatenate([M,(-M@o)[:,None]],1))
def rast(V,F,M,k,w,h):
    Z=np.zeros((h,w),np.float32);I=np.zeros((h,w),np.int32);B=np.zeros((h,w,2),np.float32);L.rast(P(V),C.c_int64(len(V)),P(F),C.c_int64(len(F)),P(M),C.c_double(k),w,h,P(Z),P(I),P(B));return Z,I,B
def load(names):
    import mats as PM;T=dict(BM.MATS,**PM.MATS);V=[];N=[];F=[];K=[];n=0
    col=lambda c:okl.lch(*c)
    for q in list(T):   # 材質の「雪」の割合を色に反映(本番の材質と同じ混ぜ方の近似)
        k=T[q].get('snow',0) if isinstance(T[q],dict) else 0
        if 0<k<1 and q.startswith('princess_firn'): T[q]=dict(T[q],a=PM._mix(T[q]['a'],(.95,.01,240),k),b=PM._mix(T[q]['b'],(.93,.015,250),k))
    for nm in names:
        d=O.load(nm);ms=list(d['meshes'].values())+[dict(m,special=g) for g,m in d['special'].values()]
        for pn,pr in d['protos'].items():
            for M,_,_ in d['inst'].get(pn,[]): m=pr['mesh'];ms.append(dict(m,V=(m['V']@M[:3,:3].T+M[:3,3]).astype(np.float32),N=m['N']@np.linalg.inv(M[:3,:3])))
        for l in d['lights']:
            if l['kind']=='mesh': ms.append(dict(V=l['V'],N=np.zeros_like(l['V'])+[0,0,1],F=l['F'],M=np.zeros(len(l['F']),int),R=np.zeros(len(l['F'])),mats=['__em']))
        for m in ms:
            if not len(m['F']): continue
            if 'special' in m: c=np.tile([.55,.7,.85],(len(m['F']),1))
            else:
                a=np.array([col(T[q]['a']) if q in T else [8,5,2] for q in m['mats']]);b=np.array([col(T[q].get('b') or T[q]['a']) if q in T else [8,5,2] for q in m['mats']]);x=(.5+.55*(m['R']-.5))[:,None];c=a[m['M']]*(1-x)+b[m['M']]*x
            V.append(m['V']);N.append(m['N']);F.append(m['F'].astype(np.uint32)+n);n+=len(m['V']);K.append(c)
    return [np.ascontiguousarray(np.concatenate(q)) for q in (V,N,F,K)]
def draw(S,o,t,fov,w=900,h=700,ss=2,day=False,out='q.png',lamp=None):
    V,N,F,K=S;V=V.astype(np.float32);F=F.astype(np.uint32);W,H=w*ss,h*ss;Z,I,B=rast(V,F,view(o,t),W/2/np.tan(np.radians(fov/2)),W,H);k=I>=0;f=F[I[k]];b=B[k];bc=np.stack([1-b.sum(1),b[:,0],b[:,1]],1);p=(V[f]*bc[...,None]).sum(1);n=(N[f]*bc[...,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    vd=np.asarray(o)-p;vd/=np.linalg.norm(vd,axis=1,keepdims=True);n=np.where((n*vd).sum(1,keepdims=True)<-.15,-n,n)
    x,y,hh=CA.KEY_LAMP;lamp=np.array([x,y,float(SS.base(x,y))+hh]) if lamp is None else np.asarray(lamp)
    c=p.mean(0);ls=1600;d=np.linalg.norm(c-lamp);r=max(np.percentile(np.linalg.norm(p-c,axis=1),95),.2);kl=ls/2/(r/d*1.1);Zl,_,_=rast(V,F,view(lamp,c),kl,ls,ls);q=np.c_[p+n*.0015,np.ones(len(p))]@view(lamp,c).T;u=(ls/2+kl*q[:,0]/q[:,2]).astype(int);v=(ls/2-kl*q[:,1]/q[:,2]).astype(int);sh=np.zeros(len(p));ok=(u>2)&(v>2)&(u<ls-3)&(v<ls-3)
    s=0
    for a in(-2,0,2):
        for e in(-2,0,2): s=s+(Zl[np.clip(v+a,0,ls-1),np.clip(u+e,0,ls-1)]>q[:,2]-.003-d*.0004)
    sh=np.where(ok,s/9.,1.);l=lamp-p;l/=np.linalg.norm(l,axis=1,keepdims=True);key=np.clip((n*l).sum(1)*.9+.1,0,1)*sh;hv=l+vd;hv/=np.linalg.norm(hv,axis=1,keepdims=True);sp=np.clip((n*hv).sum(1),0,1)**60*sh*.25
    up=.5+.5*n[:,2:3];amb=(np.array([.42,.55,.85])*up+np.array([.25,.28,.4])*(1-up))*(.62+.38*np.clip((n*vd).sum(1,keepdims=True),0,1));im=np.zeros((H,W,3))+[.10,.15,.28]
    kc=np.array([1.5,1.0,.60]) if not day else np.array([.9,.85,.8]);im[k]=K[I[k]]*(amb*(1 if not day else 1.5)+key[:,None]*kc)+sp[:,None]*kc;import cv2
    im=cv2.resize(im.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA);cv2.imwrite(out,(okl.srgb_enc(np.clip(im/(1+.25*im.max(-1,keepdims=True)),0,1))*255).astype(np.uint8)[...,::-1])
if __name__=='__main__':
    ap=argparse.ArgumentParser();A=ap.add_argument;A('views',nargs='+',help='out:az:el:dist:fov[:dx,dy,dz]  姫まわりの視点 (中心は足元+dz) または out:cam名');A('--only',default='princess');A('--day',action='store_true');A('--res',default='800x800');a=ap.parse_args();S=load(a.only.split(','));w,h=map(int,a.res.split('x'));zb=float(SS.base(.62,0))
    for v in a.views:
        q=v.split(':');out=f'{R}/wip/princess/{q[0]}.png'
        if len(q)==2: c=CA.CAM[q[1]];draw(S,c['o'],c['t'],c['fov'],w,h,day=a.day,out=out);continue
        az,el,ds,fv=map(float,q[1:5]);e=[float(x) for x in q[5].split(',')] if len(q)>5 else [0,0,.66];c=np.array([.62+e[0],e[1],zb+e[2]]);z,l=np.radians(az),np.radians(el);draw(S,c+ds*np.array([np.sin(z)*np.cos(l),-np.cos(z)*np.cos(l),np.sin(l)]),c,fv,w,h,day=a.day,out=out)
