"""海面の穴の検査: 主カメラの全方位と俯瞰から光線を引き、海面の高さを素通りする光線(何にも当たらず空へ抜ける/水面下で初めて当たる)を数える。
holes.py [区画,区画...]   3区画以上は full.lock を付けて1本ずつ"""
import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H));sys.path[:0]=[R,H]
import numpy as np
import mitsuba as mi;mi.set_variant('llvm_ad_spectral')
from core import assemble as AS, cameras as C
only=(sys.argv[1] if len(sys.argv)>1 else 'harbor,farshore,mountains,town,street,princess').split(',')
s=AS.Asm(only,ground_on=True,fine=False,lights=False).scene
def cast(o,D):
    t=[]
    for i in range(0,len(D),1500000):
        d=D[i:i+1500000];n=len(d);ray=mi.Ray3f(mi.Point3f(*[mi.Float(np.full(n,v,np.float32)) for v in o]),mi.Vector3f(*[mi.Float(d[:,k].astype(np.float32)) for k in range(3)]));t.append(np.array(s.ray_intersect(ray).t))
    return np.concatenate(t)
def report(name,o,D,px=None):
    o=np.asarray(o,float);t=cast(o,D);dn=D[:,2]<0;tc=np.where(dn,-o[2]/np.minimum(D[:,2],-1e-12),np.inf);z=o[2]+D[:,2]*np.where(np.isfinite(t),t,0);miss=dn&~np.isfinite(t);under=dn&np.isfinite(t)&(z<-.8);Q=o+D*tc[:,None];r=np.hypot(Q[:,0]-o[0],Q[:,1]-o[1])
    print(f'{name}: 光線{len(D)} 下向き{dn.sum()} 空へ抜ける{miss.sum()}(うち9km以内{(miss&(r<9000)).sum()}) 水面下で当たる{under.sum()}')
    for lab,k in(('抜け9km以内',miss&(r<9000)),('抜け9km以遠',miss&(r>=9000)),('水面下',under)):
        if k.any():
            q=Q[k];el=np.degrees(np.arcsin(D[k,2]));az=np.degrees(np.arctan2(D[k,0],D[k,1]));print('   ',lab,'x',q[:,0].min().round(),q[:,0].max().round(),'y',q[:,1].min().round(),q[:,1].max().round(),'方位',az.min().round(1),az.max().round(1),'仰角',el.min().round(2),el.max().round(2))
            g,c=np.unique((q//200).astype(int),axis=0,return_counts=True);j=np.argsort(-c)[:8];print('      多い升(200m)',[((g[a]*200).tolist(),int(c[a])) for a in j])
    k=(miss&(r<9000))|under
    if k.any():   # 残った光線を1画素の中で16本ずつ振り直す。全部当たれば、辺のすり抜け(計算誤差)で隙間ではない
        rg=np.random.default_rng(0);J=(D[k][:,None]+rg.uniform(-.5,.5,(k.sum(),16,3))*(px or 3e-4)).reshape(-1,3);J/=np.linalg.norm(J,axis=1,keepdims=True);tj=cast(o,J);zj=o[2]+J[:,2]*np.where(np.isfinite(tj),tj,0);bad=((~np.isfinite(tj))|(zj<-.8))&(J[:,2]<0);print('    振り直し',len(J),'本のうち抜け',bad.sum(),' 画素ごと',bad.reshape(-1,16).sum(1).tolist()[:40])
def grid(o,t,fov,w,h):
    o=np.array(o,float);f=np.array(t,float)-o;f/=np.linalg.norm(f);r=np.cross(f,[0,0,1.]);r/=np.linalg.norm(r);u=np.cross(r,f);k=w/2/np.tan(np.radians(fov/2));X,Yy=np.meshgrid(np.arange(w)+.5-w/2,h/2-np.arange(h)-.5);D=f*k+r*X.reshape(-1,1)+u*Yy.reshape(-1,1);return D/np.linalg.norm(D,axis=1,keepdims=True)
c=C.CAM['full'];o=np.array(c['o'],float)
az=np.radians(np.arange(-180,180,.1));el=np.radians(np.concatenate([np.arange(-.02,-4,-.02),np.arange(-4,-40,-.1)]));A,E=np.meshgrid(az,el);report('主カメラ全方位',o,np.stack([np.sin(A)*np.cos(E),np.cos(A)*np.cos(E),np.sin(E)],-1).reshape(-1,3))
report('全景3840幅',o,grid(c['o'],c['t'],c['fov'],3840,2160))
for q in json.load(open(R+'/critique/r4/cameras.json')):
    if 'aerial' in q['name']: report(q['name'],q['o'],grid(q['o'],q['t'],q['fov'],1920,1080))
