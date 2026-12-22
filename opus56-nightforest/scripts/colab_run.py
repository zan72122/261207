#!/usr/bin/env python3
"""VM_PRODUCTION.md の手順（L4 セッション作成→upload→Blender導入→レンダリング→download→停止）を1回にまとめる。
GPU セッションはアカウント全体で同時に1つしか借りられない（2026-12-22 実測）。氷の宮殿側が使っている間は待ち、終わったら必ずすぐ返す。
使い方: colab_run.py 仕事.json [--wait=分]
仕事.json = {"push": ["scripts", "assets/x.blend", ...],                      送るもの（中身が変わったものだけ送る）
             "run":  [["scripts/xx.py", "--a=1"], ...],                      Colab の Blender で順に実行
             "render": {"blend": "scene/v001.blend", "jobs": [{"cam":..,"out":..,"w":..,"h":..,"spp":..}, ...]},
             "pull": ["renders/v001_wide.png", ...]}
"""
import hashlib, io, json, os, subprocess, sys, tarfile, time
C = os.path.expanduser('~/workspace/colab-blender-trial/venv/bin/colab')
T = os.path.expanduser('~/workspace/colab-blender-trial')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = 'nightcc'                                            # 自分専用の名前。icecc / icevm には触れない
R = '/content/nf'
t0 = time.time()
opt = dict(a[2:].split('=', 1) for a in sys.argv[2:] if a.startswith('--'))


def log(*a):
    print(f'[{time.time() - t0:6.0f}s]', *a, flush=True)


def run(*a, timeout=900, **kw):
    return subprocess.run([C, *a], capture_output=True, text=True, timeout=timeout, **kw)


def alive():
    r = run('sessions')
    return any(ln.startswith(f'[{S}]') for ln in (r.stdout + r.stderr).splitlines())


def acquire(minutes):
    end = time.time() + 60 * minutes
    k = 0
    while True:
        if alive():
            return
        r = run('new', '-s', S, '--gpu', 'L4')
        if alive():
            return
        if k % 10 == 0:
            log('GPU 待ち:', (r.stdout + r.stderr).strip().splitlines()[-1][:110])
        k += 1
        if time.time() > end:
            raise SystemExit('GPU が空かなかった')
        time.sleep(30)


def py(code, timeout=120):
    """短い処理だけを送る。応答が無ければカーネルを再起動してやり直す（2026-12-22 に固まる例を確認）"""
    f = os.path.join(ROOT, 'tmp', '_remote.py')
    open(f, 'w').write(code)
    for k in range(4):
        try:
            r = run('exec', '--timeout', str(timeout), '-s', S, '-f', f, timeout=timeout + 20)
            if r.returncode == 0:
                return r
            msg = (r.stdout + r.stderr)[-300:]
        except subprocess.TimeoutExpired:
            msg = '応答なし'
        log('再試行', k, msg.replace('\n', ' ')[-200:])
        try:
            run('restart-kernel', '-s', S, timeout=90)
        except subprocess.TimeoutExpired:
            pass
        time.sleep(6)
    raise SystemExit('Colab が応答しない')


def files(paths):
    out = []
    for p in paths:
        a = os.path.join(ROOT, p)
        if os.path.isdir(a):
            for d, _, fs in os.walk(a):
                out += [os.path.relpath(os.path.join(d, f), ROOT) for f in fs if not f.endswith(('.pyc', '.blend1'))]
        elif os.path.exists(a):
            out.append(p)
        else:
            raise SystemExit('無いファイル: ' + p)
    return sorted(set(out))


def sha(p):
    h = hashlib.sha256()
    with open(os.path.join(ROOT, p), 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def push(paths):
    fs = files(paths)
    loc = {f: sha(f) for f in fs}
    r = py(f"""
import hashlib, json, os
os.makedirs('{R}', exist_ok=True)
o = {{}}
for f in json.loads({json.dumps(json.dumps(fs))}):
    p = '{R}/' + f
    if os.path.exists(p):
        o[f] = hashlib.sha256(open(p, 'rb').read()).hexdigest()
print('HAVE' + json.dumps(o))
""")
    have = json.loads(next(ln for ln in r.stdout.splitlines() if ln.startswith('HAVE'))[4:])
    need = [f for f in fs if have.get(f) != loc[f]]
    tot = sum(os.path.getsize(os.path.join(ROOT, f)) for f in need)
    log(f'送信 {len(need)}/{len(fs)} 件 {tot / 1e6:.1f}MB')
    if not need:
        return
    tp = os.path.join(ROOT, 'tmp', 'push.tar')
    with tarfile.open(tp, 'w') as t:
        for f in need:
            t.add(os.path.join(ROOT, f), f)
    t1 = time.time()
    if True:                                             # ssh は公開鍵が通らないので、16MB ずつ upload（実測 約0.5MB/s。大きい資産は Colab 側で生成する）
        CH, k = 16 << 20, 0
        with open(tp, 'rb') as fh:
            while (b := fh.read(CH)):
                cp = os.path.join(ROOT, 'tmp', 'chunk')
                open(cp, 'wb').write(b)
                for n in range(5):
                    try:
                        if run('upload', '-s', S, cp, f'/content/part_{k:03d}', timeout=300).returncode == 0:
                            break
                    except subprocess.TimeoutExpired:
                        pass
                    time.sleep(4 * (n + 1))
                else:
                    raise SystemExit('upload 失敗')
                k += 1
        r = py(f"""
import os, tarfile
with open('/content/push.tar', 'wb') as o:
    for i in range({k}):
        p = f'/content/part_{{i:03d}}'
        o.write(open(p, 'rb').read()); os.remove(p)
tarfile.open('/content/push.tar').extractall('{R}', filter='data')
print('TAR_OK')
""")
        assert 'TAR_OK' in r.stdout, r.stdout + r.stderr
    os.remove(tp)
    log(f'送信完了 {tot / 1e6 / max(time.time() - t1, .1):.1f}MB/s ')


def parallel(cmds, timeout=7200):
    """Blender を切り離して起動し（複数なら並行）、短い問い合わせで見守る。通信が切れても仕事は続く"""
    tag = f'{int(time.time())}'
    py(f"""
import subprocess, os
os.makedirs('/content/job', exist_ok=True)
for i, a in enumerate({cmds!r}):
    d = '/content/job/{tag}_' + str(i)
    c = ['/content/blender_x/blender', '-b', '--factory-startup', '--python-exit-code', '9', '--python-expr', "import sys; sys.path.insert(0, '{R}/scripts')", '-P', '{R}/' + a[0], '--', *a[1:]]
    import shlex
    subprocess.Popen(['bash', '-c', ' '.join(map(shlex.quote, c)) + f' > {{d}}.log 2>&1; echo $? > {{d}}.rc'], cwd='{R}', start_new_session=True)
print('STARTED')
""")
    seen, t1 = {}, time.time()
    while True:
        time.sleep(8 if time.time() - t1 < 60 else 14)
        r = py(f"""
import json, os
o = []
for i in range({len(cmds)}):
    d = '/content/job/{tag}_' + str(i)
    L = open(d + '.log', errors='replace').read().splitlines() if os.path.exists(d + '.log') else []
    K = [x[:300] for x in L if x.startswith(('JOB', 'RENDERED', 'SAVED', 'NOTE', 'FACE')) or 'rror:' in x or 'emory' in x]
    rc = open(d + '.rc').read().strip() if os.path.exists(d + '.rc') else None
    o.append([rc, K, L[-25:] if rc not in (None, '0') else []])
print('STAT' + json.dumps(o))
""")
        st = json.loads(next(ln for ln in r.stdout.splitlines() if ln.startswith('STAT'))[4:])
        for i, (rc, K, L) in enumerate(st):
            for ln in K[seen.get(i, 0):]:
                log(f'  {i}|', ln)
            seen[i] = len(K)
        if all(x[0] for x in st):
            for a, (rc, K, L) in zip(cmds, st):
                log(a[0], *a[1:], 'rc', rc, *(['\n' + '\n'.join(L)] if L else []))
            return all(x[0] == '0' for x in st)
        if time.time() - t1 > timeout:
            log('時間切れ')
            return False


def blender(args, timeout=7200):
    return parallel([args], timeout)


def pull(paths):
    bad = 0
    for p in paths:
        d = os.path.join(ROOT, p)
        os.makedirs(os.path.dirname(d), exist_ok=True)
        for _ in range(4):
            if run('download', '-s', S, f'{R}/{p}', d).returncode == 0 and os.path.exists(d):
                log('受信', p, f'{os.path.getsize(d) / 1e6:.1f}MB')
                break
            time.sleep(4)
        else:
            log('受信失敗', p)
            bad = 16
    return bad


J = json.load(open(sys.argv[1]))
code = 0
import fcntl
lk = open(os.path.join(ROOT, 'tmp', 'colab.lock'), 'w')
fcntl.flock(lk, fcntl.LOCK_EX)                            # 自分の中でも同時に1本
try:
    acquire(float(opt.get('wait', 90)))
    log('セッション確保')
    if 'BLENDER_PRESENT' not in run('exec', '--timeout', '120', '-s', S, '-f', f'{T}/check_blender.py').stdout:
        r = run('exec', '--timeout', '900', '-s', S, '-f', f'{T}/setup_blender.py')
        if 'SETUP_DONE' not in r.stdout:
            log(r.stdout[-1500:], r.stderr[-500:])
            raise SystemExit(14)
    log('Blender 準備完了')
    rd = J.get('render')
    push(['scripts'] + J.get('push', []) + ([rd['blend']] if rd and os.path.exists(os.path.join(ROOT, rd['blend'])) else []))
    for a in J.get('run', []):
        if not (parallel(a) if isinstance(a[0], list) else blender(a)):
            code = 15
            break
    pl = list(J.get('pull', []))
    if rd and not code:
        jp = os.path.join(ROOT, 'tmp', 'jobs.json')
        json.dump(rd, open(jp, 'w'))
        push(['tmp/jobs.json'])
        if not blender(['scripts/render_job.py']):
            code = 15
        pl += [j['out'] + ('.tar' if 'frames' in j else '') for j in rd['jobs']]
    code = pull(pl) or code
finally:
    if not opt.get('keep'):
        run('stop', '-s', S)
        log('セッション返却', '済み' if not alive() else '★まだ残っている')
    log('usage', ' / '.join(run('usage').stdout.split('\n')[:2]))
sys.exit(code)
