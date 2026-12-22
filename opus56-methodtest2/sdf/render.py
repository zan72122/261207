#!/usr/bin/env python3
"""最小ホスト: world.frag（GLSL 1枚）をオフスクリーンGLで回し、標本を足し合わせてPNGにするだけ。
形・色・光・トーンマップはすべて world.frag 側にある。GPUが無くても Mesa llvmpipe で動く。

  python3 render.py hall --size 1920x1080 --spp 128 --out shots/01_hall.png
  python3 render.py portrait --crop 0.3,0.2,0.6,0.5 --spp 16 --out /tmp/face.png
"""
import argparse, json, os, re, sys, time
os.environ.setdefault("LP_NUM_THREADS", str(os.cpu_count() or 4))
import moderngl
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
VS = "#version 450\nvoid main(){gl_Position=vec4(vec2((gl_VertexID&1)*4-1,(gl_VertexID>>1)*4-1),0,1);}"


def program(ctx, src, defs):
    head, rest = src.split("\n", 1)
    return ctx.program(vertex_shader=VS, fragment_shader=head + "\n" + "".join(f"#define {k} {v}\n" for k, v in defs.items()) + rest)


def setu(p, **kw):
    for k, v in kw.items():
        if k in p:
            p[k].value = v


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("shot")
    ap.add_argument("--size", default="960x540")
    ap.add_argument("--spp", type=int, default=16)
    ap.add_argument("--per", type=int, default=4, help="1回の描画で回す標本数")
    ap.add_argument("--crop", default="0,0,1,1", help="x0,y0,x1,y1（左上原点の割合）")
    ap.add_argument("--out", default="out.png")
    ap.add_argument("--mode", type=int, default=0, help="0=本番 1=粘土 2=アルベド 3=法線 4=反復回数")
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--resume", default="", help="蓄積バッファ .npz（続きから足す）")
    ap.add_argument("--post", default="", help="蓄積 .npz を読み、後処理だけやり直す")
    ap.add_argument("--set", action="append", default=[], help="uniform上書き name=1,2,3")
    ap.add_argument("--nodenoise", action="store_true")
    ap.add_argument("--src", default=os.path.join(HERE, "world.frag"))
    a = ap.parse_args()
    W, H = map(int, a.size.split("x"))
    x0, y0, x1, y1 = map(float, a.crop.split(","))
    w, h = max(1, round(W * (x1 - x0))), max(1, round(H * (y1 - y0)))
    ox, oy = round(W * x0), H - round(H * y0) - h
    src = open(a.src, encoding="utf-8").read()
    shots = json.loads(re.search(r"/\*SHOTS(.*?)SHOTS\*/", src, re.S).group(1))
    cfg = dict(shots["_"]); cfg.update(shots[a.shot])
    for s in a.set:
        k, v = s.split("=")
        v = [float(q) for q in v.split(",")]
        cfg[k] = v[0] if len(v) == 1 else v
    uni = {k: (tuple(v) if isinstance(v, list) else v) for k, v in cfg.items()}
    ctx = moderngl.create_standalone_context(backend="egl")
    acc = [np.zeros((h, w, 4), "f8") for _ in range(3)]
    t0 = time.time()
    if a.post:
        z = np.load(a.post); acc = [z["a0"].astype("f8"), z["a1"].astype("f8"), z["a2"].astype("f8")]; h, w = acc[0].shape[:2]
    else:
        if a.resume and os.path.exists(a.resume):
            z = np.load(a.resume); acc = [z["a0"].astype("f8"), z["a1"].astype("f8"), z["a2"].astype("f8")]; a.seed += int(acc[0][..., 3].max())
        prog = program(ctx, src, {"PASS_TRACE": 1})
        print(f"compile {time.time()-t0:.1f}s", flush=True)
        tex = [ctx.texture((w, h), 4, dtype="f4") for _ in range(3)]
        fb = ctx.framebuffer(tex); va = ctx.vertex_array(prog, [])
        setu(prog, uRes=(float(W), float(H)), uOfs=(float(ox), float(oy)), uMode=a.mode, **uni)
        n = 0; t1 = time.time(); last = t1
        while n < a.spp:
            k = min(a.per, a.spp - n)
            setu(prog, uSeed=a.seed + n, uSpp=k)
            fb.use(); va.render(vertices=3); ctx.finish()
            for i in range(3):
                acc[i] += np.frombuffer(tex[i].read(), "f4").reshape(h, w, 4)
            n += k
            if a.resume and (time.time() - last > 120 or n >= a.spp):
                last = time.time(); np.savez(a.resume, a0=acc[0].astype("f4"), a1=acc[1].astype("f4"), a2=acc[2].astype("f4"))
            if n == k or n >= a.spp or (n // k) % 8 == 0:
                print(f"spp {n}/{a.spp}  {(time.time()-t1)/n:.2f}s/spp", flush=True)
    # 後処理（ノイズ除去→にじみ→トーンマップ）も同じ world.frag の中
    n = np.maximum(acc[0][..., 3:4], 1)
    col = np.concatenate([acc[0][..., :3] / n, n], -1).astype("f4")
    alb = np.concatenate([acc[1][..., :3] / n, acc[1][..., 3:4] / n], -1).astype("f4")
    nrm = np.concatenate([acc[2][..., :3] / n, acc[2][..., 3:4] / n], -1).astype("f4")
    tx = [ctx.texture((w, h), 4, b.tobytes(), dtype="f4") for b in (col, alb, nrm)]
    out = [ctx.texture((w, h), 4, dtype="f4") for _ in range(2)]; fbs = [ctx.framebuffer([o]) for o in out]
    if a.mode:
        fin = program(ctx, src, {"PASS_RAW": 1}); steps = [(fin, 0)]
    else:
        dn = program(ctx, src, {"PASS_DENOISE": 1}); fin = program(ctx, src, {"PASS_FINAL": 1})
        steps = ([] if a.nodenoise else [(dn, s) for s in (1, 2, 4, 8)]) + [(fin, 0)]
    cur = tx[0]
    for i, (p, s) in enumerate(steps):
        cur.use(0); tx[1].use(1); tx[2].use(2); tx[0].use(3)
        setu(p, tCol=0, tAlb=1, tNrm=2, tRaw=3, uStep=s, uRes=(float(W), float(H)), uOfs=(float(ox), float(oy)), **uni)
        fbs[i % 2].use(); ctx.vertex_array(p, []).render(vertices=3); ctx.finish(); cur = out[i % 2]
    im = np.frombuffer(cur.read(), "f4").reshape(h, w, 4)[::-1, :, :3]
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype("u1")).save(a.out)
    print(f"{a.out} {w}x{h} total {time.time()-t0:.1f}s", flush=True)


if __name__ == "__main__":
    main()
