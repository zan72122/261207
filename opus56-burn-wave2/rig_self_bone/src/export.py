"""骨・重み・動きを GLB に書き出す。python export.py [出力.glb]"""
import sys, json, struct, copy, numpy as np
from rig import *; import anim; from glb import read
def main(out):
    V,N,C,T,L,wi,ww=build(); A=anim.all_anims(V,wi,ww,L,N); j,d=read(SRC); j=copy.deepcopy(j); b=bytearray(d[:j['buffers'][0]['byteLength']])
    def add(a,ct,ty,target=None,norm=False,mm=False):
        a=np.asarray(a); b.extend(b'\0'*(-len(b)%4)); v=dict(buffer=0,byteOffset=len(b),byteLength=a.nbytes); 
        if target: v['target']=target
        b.extend(a.tobytes()); j['bufferViews'].append(v); c=dict(bufferView=len(j['bufferViews'])-1,componentType=ct,count=len(a),type=ty)
        if norm: c['normalized']=True
        if mm: q=a.reshape(len(a),-1); c['min']=q.min(0).tolist(); c['max']=q.max(0).tolist()
        j['accessors'].append(c); return len(j['accessors'])-1
    n=len(NAMES); at=j['meshes'][0]['primitives'][0]['attributes']; at['JOINTS_0']=add(wi.astype('u1'),5121,'VEC4',34962); at['WEIGHTS_0']=add(ww.astype('<u2'),5123,'VEC4',34962,norm=True)
    ib=np.tile(np.eye(4),(n,1,1)); ib[:,:3,3]=-REST; ibm=add(ib.transpose(0,2,1).reshape(n,16).astype('<f4'),5126,'MAT4')
    j['nodes']=[dict(name='princess',mesh=0,skin=0),dict(name='armature',children=[2])]; off=2
    for i,(nm,p,x) in enumerate(BONES):
        q=REST[i]-(REST[PAR[i]] if PAR[i]>=0 else 0); nd=dict(name=nm,translation=[float(np.float32(v)) for v in q]); ch=[off+k for k in range(n) if PAR[k]==i]
        if ch: nd['children']=ch
        j['nodes'].append(nd)
    j['skins']=[dict(name='princess_skin',joints=[off+i for i in range(n)],skeleton=off,inverseBindMatrices=ibm)]; j['scenes']=[dict(name='scene',nodes=[0,1])]; j['asset']=dict(version='2.0',generator='rig_self_bone/src/export.py'); j['animations']=[]
    for nm,(ts,P_) in A.items():
        R=np.array([p.arr() for p in P_]); tr=np.array([p.t for p in P_]); ti=add(ts.astype('<f4'),5126,'SCALAR',mm=True); ch=[];sa=[]
        for i,b_ in enumerate(NAMES):
            q=anim.mat_quat(R[:,i]); s=np.sign((q[1:]*q[:-1]).sum(1)); s[s==0]=1; q[1:]*=np.cumprod(s)[:,None]; q*=np.sign(q[0,3]) or 1
            if anim.ANIMS[nm][2]: q[-1]=q[0]*np.sign((q[0]*q[-2]).sum())
            sa.append(dict(input=ti,interpolation='LINEAR',output=add(q.astype('<f4'),5126,'VEC4'))); ch.append(dict(sampler=len(sa)-1,target=dict(node=off+i,path='rotation')))
            if np.abs(tr[:,i]).max()>1e-7: x=np.array(j['nodes'][off+i]['translation'])+tr[:,i]; sa.append(dict(input=ti,interpolation='LINEAR',output=add(x.astype('<f4'),5126,'VEC3'))); ch.append(dict(sampler=len(sa)-1,target=dict(node=off+i,path='translation')))
        j['animations'].append(dict(name=nm,channels=ch,samplers=sa))
    b.extend(b'\0'*(-len(b)%4)); j['buffers']=[dict(byteLength=len(b))]; js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
    open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(b))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(b),0x004E4942)+bytes(b)); print(out,round((28+len(js)+len(b))/1e6,2),'MB 骨',n)
    np.savez_compressed(ROOT/'.cache_anim.npz',**{f'{k}_R':np.array([p.arr() for p in P_]) for k,(ts,P_) in A.items()},**{f'{k}_t':np.array([p.t for p in P_]) for k,(ts,P_) in A.items()})
main(sys.argv[1] if len(sys.argv)>1 else str(ROOT/'princess_rigged.glb'))
