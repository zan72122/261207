"""変換の道具箱：B2 の作り直した実データ（読み取り専用の複製）を読む。環境変数 B2ROOT=複製の場所、W2TMP=中間物の置き場所"""
import os, sys, json, struct, subprocess, time
import numpy as np
B2 = os.environ.get('B2ROOT', '/tmp/claude-0/s/082130935698/scratchpad/B'); TMP = os.environ.get('W2TMP', '/tmp/claude-0/s/082130935698/scratchpad/w2'); WORK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BAKE = os.environ.get('W2BAKE', '/tmp/claude-0/s/082130935698/scratchpad/bt/release/tsumugi'); LOD = os.environ.get('W2LOD', '/tmp/claude-0/s/082130935698/scratchpad/lod')
os.makedirs(TMP, exist_ok=True); sys.path[:0] = [B2, os.path.join(B2, 'world'), os.path.join(B2, 'forge')]; CA = os.path.join(B2, 'cache')
SWIM = ('anthias', 'silver', 'tang', 'butter', 'angel', 'veil', 'puff', '鱏', '亀', '海月', '鯨', '蝶魚', '海馬金', '海馬藤', '泡', '笠形の泡')
def read(f):
    """.tsg → dict(k=種類, P,N,C,S,I / CP,off)"""
    b = open(f, 'rb').read(); h = struct.unpack('<6I', b[:24]); o = 24; r = dict(k=h[1])
    def rd(n, m, t=np.float32):
        nonlocal o; s = np.dtype(t).itemsize; a = np.frombuffer(b, t, n * m, o); o += n * m * s; return a.reshape(n, m) if m > 1 else a
    if h[1] == 0:
        r['P'] = rd(h[2], 3); r['N'] = rd(h[2], 3)
        if h[5] & 1: r['C'] = rd(h[2], 3)
        if h[5] & 2: r['A'] = rd(h[2], 4)
        if h[5] & 4: r['T'] = rd(h[2], 3)
        r['I'] = rd(h[3], 3, np.uint32)
        if h[5] & 8: r['S'] = rd(h[3], 1, np.uint8)
    elif h[1] == 1:
        r['CP'] = rd(h[2], 4); r['off'] = rd(h[3] + 1, 1, np.uint32); r['SA'] = rd(h[3], 4)
        if h[5] & 1: r['C'] = rd(h[2], 3)
    else:
        r['CP'] = rd(h[2], 4); r['SA'] = rd(h[2], 4)
        if h[5] & 1: r['C'] = rd(h[2], 3)
    return r
def head(f): return struct.unpack('<6I', open(f, 'rb').read(24))
def write(f, P, N, C, I, S=None):
    P = np.ascontiguousarray(P, np.float32); I = np.ascontiguousarray(I, np.uint32)
    with open(f, 'wb') as q:
        q.write(struct.pack('<6I', 0x474d5354, 0, len(P), len(I), 0, 9)); P.tofile(q); np.ascontiguousarray(N, np.float32).tofile(q); np.ascontiguousarray(C, np.float32).tofile(q); I.tofile(q); np.ascontiguousarray(np.zeros(len(I)) if S is None else S, np.uint8).tofile(q)
def cpath(o): return o['file'] if o['file'].startswith('/') else os.path.join(CA, o['file'] + '.tsg')
def world():
    """6区画の物と物質。戻り値 (objects, materials, lights)。各物に name=部品名, sec=区画, M=(n,3,4), tint=(n,3)"""
    from palette import MATS as WM
    obs, m, L = [], dict(WM), []
    for k in range(1, 7):
        J = json.load(open(f'{CA}/s{k}.json')); L += J['lights']; m.update(J.get('mats', {}))
        for o in J['objects']:
            o = dict(o); o['sec'] = k; o['path'] = cpath(o); f = os.path.basename(o['file']).replace('.tsg', '')
            if 'insts' in o: q = np.fromfile(os.path.join(B2, o['insts']), np.float32).reshape(-1, 15); o['name'] = os.path.basename(o['insts'])[:-4].split('__', 1)[1]; o['M'] = q[:, :12].reshape(-1, 3, 4); o['tn'] = q[:, 12:]; o['ins'] = os.path.join(B2, o['insts'])
            else: o['name'] = f; o['M'] = np.eye(3, 4, dtype=np.float32)[None]; o['tn'] = np.ones((1, 3), np.float32); o['ins'] = None
            obs.append(o)
    return obs, m, L
def scene(obs, m, L=None, **k):
    """obs: dict(file=絶対パス, mat/mats, insts=絶対パス) → 光輸送器の場面。集光の細かい網目は実行時に動かすので焼かない（うねりの斑は焼く）"""
    from scene import LIGHTS, ENV
    E = {a: b for a, b in ENV.items() if a != 'caustic'}; E['swell'] = dict(file=os.path.join(CA, 'swell.f32'), x0=-700., z0=-1150., x1=900., z1=450.)
    return dict(objects=obs, materials=m, lights=(LIGHTS[:1] + (L or [])), env=E, cam=dict(pos=[0, 0, 0], look=[0, 0, -1], fov=40), w=1, h=1, spp=1, depth=10, clamp=8.0, **k)
def run(s, out, log=True, timeout=3000):
    js = out + '.json'; s['out'] = out; json.dump(s, open(js, 'w'), default=lambda x: np.asarray(x).tolist()); r = subprocess.run([BAKE, js], capture_output=True, text=True, timeout=timeout)
    if r.returncode: raise RuntimeError(r.stderr[-2500:])
    if log: print(' | '.join(l[10:] for l in r.stderr.strip().split('\n') if 'tsumugi' in l), flush=True)
def bake(s, P, N, spp, rad, lift=.004, reach=.03, tag='bake'):
    """点 P・法線 N から見下ろした色。戻り値 dict(c=放射, s=陽の直接分, a=地の色, z, m, k=当たり数)"""
    n = len(P); q = np.zeros((n, 9), np.float32); q[:, :3] = P; q[:, 3:6] = N; q[:, 6] = rad; q[:, 7] = lift; q[:, 8] = reach; f = f'{TMP}/{tag}'; q.tofile(f + '.in'); s = dict(s); s.update(bake=f + '.in', spp=spp); run(s, f + '.out'); r = np.fromfile(f + '.out', np.float32).reshape(-1, 12); os.remove(f + '.in'); os.remove(f + '.out')
    return dict(c=r[:, :3], s=r[:, 3:6], a=r[:, 6:9], z=r[:, 9], m=r[:, 10], k=r[:, 11])
def rays(s, O, D, tag='rays'):
    q = np.concatenate([np.broadcast_to(np.asarray(O, np.float32), (len(D), 3)), np.asarray(D, np.float32)], 1); f = f'{TMP}/{tag}'; q.tofile(f + '.in'); s = dict(s); s['rays'] = f + '.in'; run(s, f + '.out', log=False); r = np.fromfile(f + '.out', np.float32).reshape(-1, 12); return dict(t=r[:, 0], p=r[:, 1:4], n=r[:, 4:7], m=r[:, 7].astype(int), i=r[:, 8].astype(int), c=r[:, 9:])
def lods(jobs, tag='lod', timeout=3000):
    """jobs: (入力, 出力, 誤差)"""
    f = f'{TMP}/{tag}.txt'; open(f, 'w').write(''.join(f'{a}\t{b}\t{e:.9g}\n' for a, b, e in jobs)); r = subprocess.run([LOD, f], capture_output=True, text=True, timeout=timeout); print(r.stderr.strip().split('\n')[-1], flush=True); assert r.returncode == 0, r.stderr[-800:]
def apply(M, P): return np.einsum('ij,kj->ki', M[:, :3], P) + M[:, 3]
def tick(t0, *a): print(f'[{time.time() - t0:.0f}s]', *a, flush=True)
