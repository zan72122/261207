import numpy as np
from PIL import Image
def oklch(a):
    c=np.asarray(a,float)/255;c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
    l=np.cbrt(c@[.4122214708,.5363325363,.0514459929]);m=np.cbrt(c@[.2119034982,.6806995451,.1073969566]);s=np.cbrt(c@[.0883024619,.2817188376,.6299787005])
    L=.2104542553*l+.7936177850*m-.0040720468*s;A=1.9779984951*l-2.4285922050*m+.4505937099*s;B=.0259040371*l+.7827717662*m-.8086757660*s
    return L,np.hypot(A,B),np.degrees(np.arctan2(B,A))%360
def reg(f,box):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float);x0,y0,x1,y1=box;r=a[y0:y1,x0:x1].reshape(-1,3).mean(0);L,C,H=oklch(r);return r.round(),round(float(L),3),round(float(C),3),round(float(H),1)
