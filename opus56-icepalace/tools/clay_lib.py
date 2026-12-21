import json,base64,numpy as np,subprocess
def b(a,t): return base64.b64encode(np.ascontiguousarray(a,dtype=t).tobytes()).decode()
def tri(q): return np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]])
def mesh(v,q,color=0xf2d8c8,rough=.5,c=None,opacity=None):
    m=dict(p=b(v,'f4'),i=b(tri(q) if q.shape[1]==4 else q,'u4'),color=color,rough=rough)
    if c is not None: m['c']=b(c,'f4'); m['color']=0xffffff
    if opacity: m['opacity']=opacity
    return m
def shoot(ms,out,views,w=480,h=600,cols=4):
    p=out+'.json'; json.dump(ms,open(p,'w')); r=subprocess.run(['node','tools/clay.mjs',p,out,views,str(w),str(h),str(cols)],capture_output=True,text=True,timeout=100); print(r.stdout[-800:],r.stderr[-800:])
def sphere(c,r,nu=32,nv=20):
    u=np.linspace(0,2*np.pi,nu,endpoint=False);t=np.linspace(0,np.pi,nv)
    P=np.array([[np.sin(b)*np.cos(a),np.cos(b),np.sin(b)*np.sin(a)] for b in t for a in u])*r+c
    q=np.array([[i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+(j+1)%nu,(i+1)*nu+j] for i in range(nv-1) for j in range(nu)])
    return P,q
