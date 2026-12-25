"""光線の当たり判定(Mitsuba/Embree)。scene(形状の列) と blocked / hit"""
import numpy as np, mitsuba as mi
mi.set_variant('llvm_ad_rgb')
import drjit as dr
def scene(ms):
    d={'type':'scene'}
    for i,(V,F) in enumerate(ms):
        p=mi.Properties();p.set_id(f'm{i}');p['face_normals']=True;m=mi.Mesh(p);m.from_fields(mi.TensorXu(np.ascontiguousarray(np.asarray(F,np.uint32))),mi.TensorXf(np.ascontiguousarray(np.asarray(V,np.float32))));d[f'm{i}']=m
    return mi.load_dict(d)
def _v(a): a=np.ascontiguousarray(np.asarray(a,np.float32).T);return a
def blocked(sc,O,D,T,chunk=6_000_000):
    """O から D(単位) へ T まで進む間に何かに当たるか"""
    R=np.zeros(len(O),bool)
    for a in range(0,len(O),chunk):
        s=slice(a,a+chunk);r=mi.Ray3f(mi.Point3f(_v(O[s])),mi.Vector3f(_v(D[s])));r.maxt=mi.Float(np.ascontiguousarray(np.asarray(T[s],np.float32)));R[s]=np.array(sc.ray_test(r))
    return R
def hit(sc,O,D,chunk=6_000_000,ids=None):
    """戻り: 距離, 形状の番号, 三角形の番号(当たらなければ 距離=inf)"""
    tt=np.full(len(O),np.inf,np.float32);sh=np.zeros(len(O),np.int32);pr=np.zeros(len(O),np.int64)
    k=np.array(dr.reinterpret_array(mi.UInt32,sc.shapes_dr()));o=np.argsort(k);ks=k[o]
    for a in range(0,len(O),chunk):
        s=slice(a,a+chunk);p=sc.ray_intersect_preliminary(mi.Ray3f(mi.Point3f(_v(O[s])),mi.Vector3f(_v(D[s]))));tt[s]=np.array(p.t);x=np.array(dr.reinterpret_array(mi.UInt32,p.shape));i=np.minimum(np.searchsorted(ks,x),len(ks)-1);sh[s]=np.where(ks[i]==x,o[i],0);pr[s]=np.array(p.prim_index)
    return tt,sh,pr
