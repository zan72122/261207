"""小さな GLB 書き出し。属性は整数に量子化し、KHR_meshopt_compression で縮める"""
import numpy as np, json, struct, meshoptimizer as mo
mo.encode_vertex_version(1);mo.encode_index_version(1)
CT={np.dtype('int8'):5120,np.dtype('uint8'):5121,np.dtype('int16'):5122,np.dtype('uint16'):5123,np.dtype('uint32'):5125,np.dtype('float32'):5126}
TY={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4'}
class Glb:
    def __init__(s): s.bin=bytearray();s.J=dict(asset=dict(version='2.0',generator='w2-game-b3'),extensionsUsed=['KHR_mesh_quantization','KHR_meshopt_compression'],extensionsRequired=['KHR_mesh_quantization','KHR_meshopt_compression'],scene=0,scenes=[dict(nodes=[0])],nodes=[dict(name='zup',rotation=[-.7071067811865476,0,0,.7071067811865476],children=[])],meshes=[],accessors=[],bufferViews=[],buffers=[dict(byteLength=0),dict(byteLength=0,extensions=dict(KHR_meshopt_compression=dict(fallback=True)))],materials=[dict(name='w')]);s.un=0;s.tris=0;s.raw=0
    def _pad(s):
        while len(s.bin)%4: s.bin.append(0)
    def _view(s,data,count,stride,mode,target):
        s._pad();o=len(s.bin);s.bin+=data;n=count*stride;s.un=(s.un+3)//4*4;s.J['bufferViews'].append(dict(buffer=1,byteOffset=s.un,byteLength=n,target=target,**(dict(byteStride=stride) if target==34962 else {}),extensions=dict(KHR_meshopt_compression=dict(buffer=0,byteOffset=o,byteLength=len(data),byteStride=stride,count=count,mode=mode))));s.un+=n;s.raw+=n;return len(s.J['bufferViews'])-1
    def attr(s,a,norm=False,minmax=False):
        a=np.ascontiguousarray(a);n,k=a.shape;st=(a.dtype.itemsize*k+3)//4*4;b=np.zeros((n,st),np.uint8);b[:,:a.dtype.itemsize*k]=a.view(np.uint8).reshape(n,-1);v=s._view(mo.encode_vertex_buffer(b,n,st),n,st,'ATTRIBUTES',34962)
        d=dict(bufferView=v,componentType=CT[a.dtype],count=n,type=TY[k])
        if norm: d['normalized']=True
        if minmax: d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
        s.J['accessors'].append(d);return len(s.J['accessors'])-1
    def index(s,F,nv):
        F=np.asarray(F,np.uint32).ravel();dt=np.uint16 if nv<65536 else np.uint32;st=dt().itemsize;v=s._view(mo.encode_index_buffer(F,len(F),nv),len(F),st,'TRIANGLES',34963);s.J['accessors'].append(dict(bufferView=v,componentType=CT[np.dtype(dt)],count=len(F),type='SCALAR'));return len(s.J['accessors'])-1
    def mesh(s,name,V,F,A,extras=None,step=0):
        """V: float(m) → 箱いっぱいの u16。A: {名前:(配列, normalized)}。並べ替えて頂点キャッシュに合わせる"""
        nv=len(V);F=np.asarray(F,np.uint32).ravel();d=np.zeros_like(F);mo.optimize_vertex_cache(d,F,len(F),nv);F=d.copy();rm=np.zeros(nv,np.uint32);n=mo.optimize_vertex_fetch_remap(rm,F,len(F),nv);F=rm[F];o=np.zeros(n,np.int64);k=rm!=0xffffffff;o[rm[k]]=np.flatnonzero(k);V=np.asarray(V,float)[o];A={a:(np.asarray(v[0])[o],v[1]) for a,v in A.items()};nv=n
        lo=V.min(0)
        if step:
            while (V.max(0)-lo).max()+step*64>step*65535.: step*=2
            lo=np.floor(lo/step/32)*step*32;sc=step*65535.
        else: sc=float(max((V.max(0)-lo).max(),1e-3))
        q=np.round((V-lo)/sc*65535).astype(np.uint16);at=dict(POSITION=s.attr(q,True,True));[at.__setitem__(a,s.attr(v,nm)) for a,(v,nm) in A.items()]
        s.J['meshes'].append(dict(name=name,primitives=[dict(attributes=at,indices=s.index(F,nv),material=0)]));s.J['nodes'].append(dict(name=name,mesh=len(s.J['meshes'])-1,translation=lo.tolist(),scale=[sc]*3,**(dict(extras=extras) if extras else {})));s.J['nodes'][0]['children'].append(len(s.J['nodes'])-1);s.tris+=len(F)//3
    def save(s,path):
        s._pad();s.J['buffers'][0]['byteLength']=len(s.bin);s.J['buffers'][1]['byteLength']=max(s.un,4);j=json.dumps(s.J,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*(-len(j)%4)
        with open(path,'wb') as h: h.write(struct.pack('<III',0x46546C67,2,12+8+len(j)+8+len(s.bin)));h.write(struct.pack('<II',len(j),0x4E4F534A));h.write(j);h.write(struct.pack('<II',len(s.bin),0x004E4942));h.write(bytes(s.bin))
        return 12+8+len(j)+8+len(s.bin)
