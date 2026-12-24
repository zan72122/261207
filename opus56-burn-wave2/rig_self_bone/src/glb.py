"""GLB の読み書き。入力の位置・法線・色・面の並びは元のバイト列のまま使う（形も見た目も変えない）"""
import json, struct, numpy as np; from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent; SRC=ROOT.parent/'rig_redesign_princess/princess_rig.glb'
TY={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}; K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def read(fn):
    b=Path(fn).read_bytes(); n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n]), b[28+n:]
def acc(j,d,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(d,TY[a['componentType']],a['count']*K[a['type']],o).reshape(a['count'],-1)
def load(fn):
    j,d=read(fn); p=j['meshes'][0]['primitives'][0]; A=p['attributes']
    return j,acc(j,d,A['POSITION']).astype(float),acc(j,d,A['NORMAL']).astype(float),acc(j,d,A['COLOR_0'])[:,:3]/65535.,acc(j,d,p['indices']).reshape(-1,3).astype(np.int64)
