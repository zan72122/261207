# 壁の帯: 線形XYZでの幅(半値)と、現像後のOKLab差での幅を高さごとに比べる
"""使い方: check_band.py [raw と png のあるフォルダ]"""
import numpy as np,struct,cv2,glob,sys
D=sys.argv[1] if len(sys.argv)>1 else "out/final"
A=0;n=0
for f in sorted(glob.glob(D+"/wall_spec_0*.raw")):
    b=open(f,'rb').read();h=struct.unpack('<8i',b[:32]);A=A+np.frombuffer(b[32:],'<f4').reshape(6,h[2],h[1],3)[1];n+=1
A=A/n;H,W=A.shape[:2];x0,x1=int(.42*W),int(.58*W)
im=cv2.imread(D+"/wall_spec.png").astype(float)/255;im=np.where(im<=.04045,im/12.92,((im+.055)/1.055)**2.4)[...,::-1]
M=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]]);N=np.array([[.2104542553,.793617785,-.0040720468],[1.9779984951,-2.428592205,.4505937099],[.0259040371,.7827717662,-.808675766]])
lab=np.cbrt(im@M.T)@N.T
def width(p,fr):
    m=p.max();i=np.where(p>fr*m)[0];return (i[-1]-i[0]+1) if len(i) else 0
print('高さ  線形Σ|XYZ|の半値幅 10%幅 | 現像後のΔEok 半値幅 10%幅  中心色sRGB')
for y in np.arange(.26,.80,.03):
    r=slice(int((y-.004)*H),int((y+.004)*H));p=A[r,x0:x1].mean(0);bg=np.r_[p[:8],p[-8:]].mean(0);d=np.abs(p-bg).sum(1);d=cv2.GaussianBlur(d[None],(0,0),1.5)[0]
    q=lab[r,x0:x1].mean(0);bq=np.r_[q[:8],q[-8:]].mean(0);e=np.linalg.norm(q-bq,axis=1);c=im[r,(x0+x1)//2-4:(x0+x1)//2+4].mean((0,1));c=(255*np.where(c<=.0031308,12.92*c,1.055*c.clip(0)**(1/2.4)-.055)).round().astype(int)
    print(f'{y:.2f}   {width(d,.5):4d} {width(d,.1):4d}   | {width(e,.5):4d} {width(e,.1):4d}   {c}  山の高さ {d.max():.3f}')
