"""Tiny binary mesh container shared by every generator. Loaded by src/meshpack.js.
save(path, meshes, meta)  meshes = [dict(name=str, attrs={name: ndarray (n,k)}, index=ndarray, extra=dict)]
dtype -> GL type: float32, uint8 (normalised when the attr name is in norm), int8, uint16, int16, uint32"""
import numpy as np, json, struct
def save(path, meshes, meta=None, norm=('color','aCol8','normal8')):
    blob=bytearray(); out=[]
    def put(a):
        a=np.ascontiguousarray(a)
        while len(blob)%4: blob.append(0)
        o=len(blob); blob.extend(a.tobytes()); return o
    for m in meshes:
        A={}
        for k,a in m['attrs'].items():
            a=np.asarray(a)
            if a.dtype==np.float64: a=a.astype(np.float32)
            if a.ndim==1: a=a[:,None]
            A[k]=dict(t=a.dtype.name,n=a.shape[1],c=a.shape[0],o=put(a),norm=k in norm)
        e=dict(name=m['name'],attrs=A,extra=m.get('extra',{}))
        if m.get('index') is not None:
            i=np.asarray(m['index']).ravel(); i=i.astype(np.uint32 if i.max()>65535 else np.uint16); e['index']=dict(t=i.dtype.name,c=len(i),o=put(i))
        out.append(e)
    j=json.dumps(dict(meshes=out,meta=meta or {}),separators=(',',':')).encode(); j+=b' '*((4-len(j)%4)%4)
    open(path,'wb').write(b'P08M'+struct.pack('<I',len(j))+j+bytes(blob)); print(path,len(j)+len(blob),'bytes',len(meshes),'meshes')
def geo_mesh(name, a, extra=None):
    """turn geo.Mesh().arrays() into the attributes that src/dynmat.js expects"""
    n=a['N']; f=a['F']; P=a['P']; fn=np.cross(P[f[:,1]]-P[f[:,0]],P[f[:,2]]-P[f[:,0]]); s=(fn*(n[f[:,0]]+n[f[:,1]]+n[f[:,2]])).sum(1)<0; f=f.copy(); f[s]=f[s][:,::-1]
    return dict(name=name,attrs=dict(position=P.astype(np.float32),normal=n.astype(np.float32),uv=a['UV'].astype(np.float32),aCol=a['C'].astype(np.float32),aX=a['X'].astype(np.float32)),index=f,extra=extra or {})
