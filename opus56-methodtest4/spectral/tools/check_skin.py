#!/usr/bin/env python3
"""検証: 肌材質の色を CIELAB(D65) で報告する(表面反射を含む)。文献値との比較は METHOD.md"""
import numpy as np,struct,os,colour
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');b=open(R+'/out/t_skin.raw','rb').read();h=struct.unpack('<8i',b[:32]);a=np.frombuffer(b[32:],'<f4').reshape(6,h[2],h[1],3);im=a[0]+a[1]
s=h[2]/(2*np.tan(np.radians(4)));Wt=np.array([0.95047,1,1.08883])
for k,n in enumerate(('地肌','頬','唇')):
    x=int(h[1]/2+(k*0.12-0.12)*s);r=int(0.03*s);v=im[h[2]//2-r:h[2]//2+r,x-r:x+r].mean((0,1));l=colour.XYZ_to_Lab(v,np.array([0.3127,0.3290]));print(f'{n}: L*={l[0]:.1f} a*={l[1]:.1f} b*={l[2]:.1f}  反射率Y={v[1]:.3f}')
