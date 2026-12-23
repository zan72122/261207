"""描画器を使わない早見: 主カメラからの高さ場レイキャスト(極座標)。quick.py out.png az0 az1 el0 el1 W"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,relief as RL,cv2
def view(out,a0=-36,a1=30,e0=-1.5,e1=13,W=1920,o=(.35,-5.3,35.95)):
    w=W;h=int(W*(e1-e0)/(a1-a0));az=np.radians(np.linspace(a0,a1,w));r=[1150.];
    while r[-1]<8300: r.append(r[-1]*1.0+max(2.5,r[-1]*.0016))
    r=np.array(r);R,A=np.meshgrid(r,az);X=o[0]+R*np.sin(A);Y=o[1]+R*np.cos(A);H=RL.height(X,Y);H=np.where(H<0,0,H);E=np.degrees(np.arctan2(H-o[2],R));M=np.maximum.accumulate(E,1)
    dr=np.gradient(H,axis=1)/np.gradient(r)[None];da=np.gradient(H,axis=0)/(R*(az[1]-az[0]));gx=dr*np.sin(A)+da*np.cos(A);gy=dr*np.cos(A)-da*np.sin(A);nz=1/np.sqrt(1+gx*gx+gy*gy);nx=-gx*nz;ny=-gy*nz
    moon=np.array([.866*.82,.5*.82,.57]);glow=np.array([-.80,.60,.10]);S=RL.aux('S',X.ravel(),Y.ravel()).reshape(X.shape);far=Y>9000
    up=.5+.5*nz;c=up[...,None]*np.array([.20,.34,.62])*.75+np.clip(nx*moon[0]+ny*moon[1]+nz*moon[2],0,1)[...,None]*np.array([.20,.24,.30])+np.clip(nx*glow[0]+ny*glow[1]+nz*glow[2],0,1)[...,None]*np.array([.55,.33,.20])
    td=np.clip((nz-.60)/.2,0,1);alb=np.where(H<=.01,0,1)[...,None]*(np.array([.17,.165,.19])*(1-td[...,None])+td[...,None]*.92)+np.where(H<=.01,1,0)[...,None]*np.array([.25,.3,.4]);c=c*alb
    im=np.zeros((h,w,3));im[:]=np.array([.35,.45,.6]);ee=np.linspace(e1,e0,h)
    for j in range(w):
        i=np.searchsorted(M[j],ee);k=i<len(r);im[k,j]=c[j,i[k]]
    im=np.clip(im*1.1,0,1)**(1/2.2);cv2.imwrite(out,(im[...,::-1]*255).astype(np.uint8));return M
if __name__=='__main__':
    a=sys.argv;view(a[1],*[float(x) for x in a[2:6]],int(a[6])) if len(a)>2 else view(a[1])
