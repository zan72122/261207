"""Intel Open Image Denoise の実行ファイルを PFM 経由で呼ぶ薄い橋"""
import os, subprocess, tempfile, sys
import numpy as np
D = None
for p in sys.path:
    q = os.path.join(p, 'pyoidn/oidn')
    if os.path.isdir(q): D = q; break
def _pfm(p, a):
    with open(p, 'wb') as f: f.write(b'PF\n%d %d\n-1.0\n' % (a.shape[1], a.shape[0])); np.ascontiguousarray(a[::-1], np.float32).tofile(f)
def _rd(p):
    with open(p, 'rb') as f: f.readline(); w, h = map(int, f.readline().split()); f.readline(); return np.frombuffer(f.read(), np.float32).reshape(h, w, 3)[::-1].copy()
def run(c, a=None, n=None, prefilter=True):
    b = os.path.join(D, 'bin/oidnDenoise'); os.chmod(b, 0o755); env = dict(os.environ, LD_LIBRARY_PATH=os.path.join(D, 'lib'))
    go = lambda *x: subprocess.run([b, '-d', 'cpu', *x], check=True, capture_output=True, env=env)
    with tempfile.TemporaryDirectory() as t:
        P = lambda k: os.path.join(t, k + '.pfm'); _pfm(P('c'), c); ar = ['--hdr', P('c')]
        if a is not None:
            _pfm(P('a'), a); _pfm(P('n'), n)
            if prefilter: go('--alb', P('a'), '-o', P('a2')); go('--nrm', P('n'), '-o', P('n2')); ar += ['--alb', P('a2'), '--nrm', P('n2'), '--clean_aux']
            else: ar += ['--alb', P('a'), '--nrm', P('n'), '--clean_aux']
        go(*ar, '-o', P('o')); return _rd(P('o'))
