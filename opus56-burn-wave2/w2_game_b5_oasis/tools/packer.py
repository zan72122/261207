"""資材の入れ物：見出し（JSON）＋数の並び。src/gl.js の openPack と対"""
import json, struct, numpy as np
TY = {'uint8': 'Uint8Array', 'uint16': 'Uint16Array', 'uint32': 'Uint32Array', 'int8': 'Int8Array', 'int16': 'Int16Array', 'float32': 'Float32Array'}
class Pack:
    def __init__(s): s.b = bytearray()
    def add(s, a):
        a = np.ascontiguousarray(a); s.b += b'\0' * (-len(s.b) % 4); o = len(s.b); s.b += a.tobytes(); return dict(t=TY[a.dtype.name], o=o, n=int(a.size))
    def raw(s, b): s.b += b'\0' * (-len(s.b) % 4); o = len(s.b); s.b += b; return dict(t='Uint8Array', o=o, n=len(b))
    def write(s, f, meta):
        m = json.dumps(meta, separators=(',', ':')).encode(); m += b' ' * (-len(m) % 4); open(f, 'wb').write(b'B5P1' + struct.pack('<I', len(m)) + m + bytes(s.b)); return 8 + len(m) + len(s.b)
def plane16(a, step):
    """高さを step(m) 刻みの整数にし、左＋上−左上 との差だけを残す（deflate がよく効く）。バイトの上下を分けて並べる"""
    lo = float(a.min()); q = np.round((a - lo) / step).astype(np.int64); assert q.max() < 65536, q.max(); p = np.pad(q, ((1, 0), (1, 0))); d = (p[1:, 1:] - p[:-1, 1:] - p[1:, :-1] + p[:-1, :-1]); z = np.where(d >= 0, d * 2, -d * 2 - 1); z = (z & 65535).astype(np.uint16).ravel(); return np.concatenate([(z & 255).astype('u1'), (z >> 8).astype('u1')]), lo
def chan(a):
    """0..255 の絵（H,W,C）を、左との差にして面ごとに並べる"""
    a = a.astype(np.int16); d = a.copy(); d[:, 1:] -= a[:, :-1]; return (d & 255).astype('u1').transpose(2, 0, 1).ravel()
