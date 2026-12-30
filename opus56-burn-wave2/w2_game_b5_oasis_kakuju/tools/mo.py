"""meshoptimizer の薄い呼び出し（python の包みは属性つき間引きの引数の型が抜けているので、ここで付け直す）"""
import ctypes as C, numpy as np
from meshoptimizer import _loader as _l
lib = _l.lib; S, F, U = C.c_size_t, C.c_float, C.c_uint; pf, pu, pb = C.POINTER(F), C.POINTER(U), C.POINTER(C.c_ubyte)
_s = lib.meshopt_simplifyWithAttributes; _s.restype = S; _s.argtypes = [pu, pu, S, pf, S, S, pf, S, pf, S, pb, S, F, U, pf]
_p = lib.meshopt_simplify; _p.restype = S; _p.argtypes = [pu, pu, S, pf, S, S, S, F, U, pf]
_y = lib.meshopt_simplifySloppy; _y.restype = S
_c = lib.meshopt_optimizeVertexCache; _c.restype = None; _c.argtypes = [pu, pu, S, S]
_o = lib.meshopt_optimizeOverdraw; _o.restype = None; _o.argtypes = [pu, pu, S, pf, S, S, F]
LOCK, SPARSE, ABS, PRUNE = 1, 2, 4, 8
ptr = lambda a, t: a.ctypes.data_as(t)
def simplify(P, Fc, target, err=.01, attr=None, w=None, lock=None, opt=0):
    """三角形の数を target まで、誤差 err（ABS なら m）まで減らす。戻り値は（面, 誤差）"""
    P = np.ascontiguousarray(P, 'f4'); I = np.ascontiguousarray(np.asarray(Fc).reshape(-1), 'u4'); out = np.zeros(len(I), 'u4'); e = np.zeros(1, 'f4')
    if attr is None: n = _p(ptr(out, pu), ptr(I, pu), len(I), ptr(P, pf), len(P), 12, int(target) * 3, err, opt, ptr(e, pf))
    else: A = np.ascontiguousarray(attr, 'f4'); W = np.ascontiguousarray(w, 'f4'); K = None if lock is None else np.ascontiguousarray(lock, 'u1'); n = _s(ptr(out, pu), ptr(I, pu), len(I), ptr(P, pf), len(P), 12, ptr(A, pf), A.shape[1] * 4, ptr(W, pf), len(W), None if K is None else ptr(K, pb), int(target) * 3, err, opt, ptr(e, pf))
    return out[:n].reshape(-1, 3).astype('i8'), float(e[0])
def cache(Fc, nv): I = np.ascontiguousarray(np.asarray(Fc).reshape(-1), 'u4'); o = np.zeros_like(I); _c(ptr(o, pu), ptr(I, pu), len(I), nv); return o
def fetch_order(I): u, first = np.unique(I, return_index=True); return u[np.argsort(first)]
_y.argtypes = [pu, pu, S, pf, S, S, S, F, pf]
def sloppy(P, Fc, target, err=1.):
    """つながりを気にせず、近い点をまとめて target 面まで減らす（遠くの小さな物用）"""
    P = np.ascontiguousarray(P, 'f4'); I = np.ascontiguousarray(np.asarray(Fc).reshape(-1), 'u4'); out = np.zeros(len(I), 'u4'); e = np.zeros(1, 'f4'); n = _y(ptr(out, pu), ptr(I, pu), len(I), ptr(P, pf), len(P), 12, int(target) * 3, err, ptr(e, pf)); return out[:n].reshape(-1, 3).astype('i8')
_ev = lib.meshopt_encodeVertexBuffer; _ev.restype = S; _ev.argtypes = [pb, S, C.c_void_p, S, S]; _eb = lib.meshopt_encodeVertexBufferBound; _eb.restype = S; _eb.argtypes = [S, S]
_ei = lib.meshopt_encodeIndexBuffer; _ei.restype = S; _ei.argtypes = [pb, S, pu, S]; _ib = lib.meshopt_encodeIndexBufferBound; _ib.restype = S; _ib.argtypes = [S, S]
def enc_v(a):
    """(n, stride) の u8 配列を縮める"""
    a = np.ascontiguousarray(a); n, st = a.shape; b = _eb(n, st); o = np.zeros(b, 'u1'); k = _ev(ptr(o, pb), b, a.ctypes.data_as(C.c_void_p), n, st); assert k; return o[:k].tobytes()
def enc_i(I, nv): I = np.ascontiguousarray(I, 'u4'); b = _ib(len(I), nv); o = np.zeros(b, 'u1'); k = _ei(ptr(o, pb), b, ptr(I, pu), len(I)); assert k; return o[:k].tobytes()
