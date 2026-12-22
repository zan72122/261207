"""life_fish.py — friendly tropical fish as closed numpy meshes: rounded body, rayed fins with thickness, big glossy eyes.

    mesh(kind, phase) -> bpy mesh, nose towards +X, length 1.   phase bends the whole fish (tail beat).
"""
import bpy
import numpy as np
import sealib as sl
from sealib import ok, material


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def pchip(ys, t):
    from scipy.interpolate import PchipInterpolator
    return PchipInterpolator(np.linspace(0, 1, len(ys)), ys)(t)


# height profiles are half heights at 7 stations nose -> tail root
KINDS = {
    "tang": dict(top=[.030, .160, .225, .235, .190, .105, .040], bot=[.026, .138, .205, .220, .175, .095, .038], w=[.020, .066, .082, .080, .060, .032, .014],
                 dorsal=(.16, .90, .085), anal=(.42, .90, .075), tail=(.24, .20, .22), eye=.036),
    "butterfly": dict(top=[.024, .145, .270, .300, .235, .110, .040], bot=[.022, .130, .235, .265, .205, .095, .036], w=[.018, .056, .072, .070, .052, .028, .012],
                      dorsal=(.20, .93, .110), anal=(.48, .92, .110), tail=(.19, .13, .04), eye=.036),
    "clown": dict(top=[.034, .132, .170, .172, .140, .090, .050], bot=[.030, .120, .155, .158, .128, .082, .046], w=[.028, .084, .100, .096, .074, .044, .020],
                  dorsal=(.22, .88, .075), anal=(.55, .86, .075), tail=(.20, .14, -.10), eye=.036),
    "anthias": dict(top=[.026, .108, .145, .148, .115, .068, .034], bot=[.024, .098, .130, .134, .104, .062, .030], w=[.020, .062, .074, .070, .052, .030, .013],
                    dorsal=(.20, .88, .085), anal=(.55, .84, .070), tail=(.30, .19, .42), eye=.034),
}


def rgb(L, C, H, name=None):
    return np.array(ok(L, C, H, name)[:3])


def mixc(a, b, k):
    return a + (b - a) * np.asarray(k)[..., None]


def paint(kind, t, h):
    """colour over the body: t nose->tail 0..1, h belly..back -1..1"""
    if kind == "tang":
        c = mixc(rgb(.62, .150, 255, "魚・青"), rgb(.50, .150, 268, "魚・藍"), ss(-.2, .9, h))
        band = np.exp(-(((h - .30 + .9 * (t - .5) ** 2) / .20) ** 2)) * ss(.20, .34, t) * (1 - ss(.80, .95, t))
        c = mixc(c, rgb(.34, .100, 272, "魚・紺帯"), band * .85)
        return mixc(c, rgb(.86, .150, 95, "魚・黄"), ss(.90, .97, t))
    if kind == "butterfly":
        c = mixc(rgb(.95, .060, 98, "魚・乳白"), rgb(.93, .165, 95, "魚・檸檬"), ss(-.5, .7, h + .8 * (t - .4)))
        c = mixc(c, rgb(.42, .080, 280, "魚・目帯"), np.exp(-(((t - .165) / .035) ** 2)) * .85)
        stripe = .5 + .5 * np.sin((t * 1.0 + h * .13) * 58)
        c = mixc(c, rgb(.80, .130, 68, "魚・細縞"), ss(.72, .95, stripe) * ss(.28, .4, t) * (1 - ss(.78, .9, t)) * .55)
        return mixc(c, rgb(.80, .150, 55, "魚・尾元"), np.exp(-(((t - .93) / .035) ** 2)))
    if kind == "clown":
        c = mixc(rgb(.74, .175, 48, "魚・橙"), rgb(.66, .185, 40, "魚・朱"), ss(-.2, .9, h))
        for x, w in ((.27, .045), (.58, .050), (.90, .028)):
            d = np.abs(t - x - .035 * np.sin(h * 2.2 + x * 3))
            c = mixc(c, rgb(.40, .060, 40, "魚・縁"), ss(w + .022, w + .008, d) * .8)
            c = mixc(c, rgb(.95, .020, 85, "魚・白帯"), ss(w + .006, w - .004, d))
        return c
    c = mixc(rgb(.84, .100, 35, "魚・桃腹"), rgb(.72, .165, 20, "魚・珊瑚"), ss(-.6, .5, h))
    c = mixc(c, rgb(.70, .140, 330, "魚・藤桃"), ss(.35, 1.0, t) * .55)
    return mixc(c, rgb(.88, .110, 75, "魚・頬"), np.exp(-(((t - .2) / .05) ** 2 + ((h + .1) / .5) ** 2)) * .7)


FIN = {"tang": ((.58, .150, 258), (.84, .150, 95)), "butterfly": ((.90, .165, 98), (.94, .110, 100)), "clown": ((.76, .170, 50), (.42, .070, 45)), "anthias": ((.76, .150, 12), (.82, .120, 330))}


def bend(P, phase, amp=.055):
    """travelling body wave, still at the nose, widest at the tail"""
    s = np.clip(.5 - P[..., 0], 0, 1.4)
    y = amp * (s ** 1.7) * np.sin(phase - 2.6 * s) * 1.6
    Q = P.copy()
    Q[..., 1] += y
    return Q


def sheet(M, th):
    """thick closed sheet from a mid-surface grid (nu, nv, 3) and thickness field"""
    n = np.cross(np.gradient(M, axis=0), np.gradient(M, axis=1))
    n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12
    a, b = M + n * th[..., None], M - n * th[..., None]
    V = np.concatenate([a, b[:, ::-1]], 1)
    return V, sl.grid_faces(M.shape[0], V.shape[1], closed_v=True)


def ray_colour(kind, v, u, rays):
    a, b = (rgb(*c) for c in FIN[kind])
    k = ss(.50, .75, v) if kind == "clown" else ss(.1, 1, v) * .7
    c = mixc(a, b, k)
    line = .5 + .5 * np.cos(u * rays * 2 * np.pi)
    return c * (.80 + .20 * line)[..., None]


def body_part(kind, q, phase, nt=130, na=88):
    t = np.linspace(0, 1, nt) ** 1.15
    a = np.linspace(0, 2 * np.pi, na, endpoint=False)
    A, T = np.meshgrid(a, t, indexing="ij")
    top, bot, w = (pchip(q[k], T) for k in ("top", "bot", "w"))
    sa, ca = np.sin(A), np.cos(A)
    z = np.where(sa > 0, top, bot) * np.sign(sa) * np.abs(sa) ** .92
    y = w * np.sign(ca) * np.abs(ca) ** .80
    x = .5 - .78 * T
    gill = .006 * np.exp(-(((T - .255 - .03 * np.cos(sa * 2)) / .012) ** 2)) * (np.abs(sa) < .7)
    mouth = .010 * np.exp(-(((T - .035) / .02) ** 2)) * np.exp(-(((sa + .30) / .10) ** 2))
    y = y * (1 - (gill + mouth) / (w + .01))
    P = bend(np.stack([x, y, z], -1), phase)
    c = paint(kind, T, sa)
    return P.reshape(-1, 3), sl.grid_faces(na, nt, closed_u=True), c.reshape(-1, 3), np.zeros(A.size), np.stack([T * 34, A / (2 * np.pi) * 44], -1).reshape(-1, 2)


def fin_strip(kind, q, phase, which, nu=70, nv=18):
    """dorsal / anal fin riding the body outline"""
    t0, t1, ht = q[which]
    s = 1 if which == "dorsal" else -1
    u, v = np.linspace(0, 1, nu), np.linspace(0, 1, nv)
    U, W = np.meshgrid(u, v, indexing="ij")
    t = t0 + (t1 - t0) * U
    edge = pchip(q["top" if s > 0 else "bot"], t)
    prof = np.sin(np.pi * np.clip(U, 0, 1) ** .72) ** .55 * (1 + .35 * U) * (1 - .06 * np.abs(np.sin(U * 40)))
    M = np.stack([.5 - .78 * t - .55 * ht * W ** 1.2 * (.4 + U), .006 * np.sin(U * 9 + phase) * W, s * (edge * .94 + ht * prof * W)], -1)
    V, F = sheet(bend(M, phase), .0055 * (1 - .75 * W) + .0006)
    c = ray_colour(kind, W, U, 17)
    return V.reshape(-1, 3), F, np.concatenate([c, c[:, ::-1]], 1).reshape(-1, 3)


def fin_fan(kind, root, axis, up, length, spread, fork, phase, nu=46, nv=22, th=.0045, rays=11):
    """caudal / pectoral / pelvic fans"""
    u, v = np.linspace(-1, 1, nu), np.linspace(0, 1, nv)
    U, W = np.meshgrid(u, v, indexing="ij")
    axis, up = np.asarray(axis, float), np.asarray(up, float)
    side = np.cross(axis, up)
    L = length * (1 - fork * (1 - np.abs(U) ** 1.4)) * (1 - .22 * np.abs(U) ** 6) * (1 + .02 * np.cos(U * rays * np.pi))
    ang = U * np.arctan2(spread, length) * 1.25
    M = np.asarray(root) + axis * (L * W * np.cos(ang))[..., None] + up * (L * W * np.sin(ang) + U * .030 * (1 - W))[..., None]
    M = M + side * (.05 * length * W ** 1.5 * np.sin(3 * U + phase))[..., None]
    V, F = sheet(bend(M, phase), th * (1 - .8 * W) + .0005)
    c = ray_colour(kind, W, (U + 1) / 2, rays)
    return V.reshape(-1, 3), F, np.concatenate([c, c[:, ::-1]], 1).reshape(-1, 3)


def eye(c0, r, s, n=28):
    """glossy ball: warm ring, large dark pupil, a painted sparkle so it stays lively at any size"""
    a, b = np.linspace(0, 2 * np.pi, n, endpoint=False), np.linspace(0, np.pi, n)
    A, B = np.meshgrid(a, b, indexing="ij")
    d = np.stack([np.sin(B) * np.cos(A), np.cos(B) * s, np.sin(B) * np.sin(A)], -1)
    g = B
    c = mixc(rgb(.24, .040, 280, "魚・瞳"), rgb(.90, .090, 88, "魚・瞳輪"), ss(.66, .74, g))
    c = mixc(c, rgb(.95, .015, 90), ss(.98, 1.1, g))
    sp = np.exp(-((d[..., 0] - .28) ** 2 + (d[..., 2] - .36) ** 2) / .012) * (g < 1.2)
    c = mixc(c, rgb(.97, .010, 90), np.clip(sp * 1.6, 0, 1))
    return (c0 + d * r * np.array([1, .62, 1])).reshape(-1, 3), sl.grid_faces(n, n, closed_u=True), c.reshape(-1, 3)


def mesh(kind, phase=0.0, name=None):
    q = KINDS[kind]
    V, F, C, _, UV = body_part(kind, q, phase)
    parts = [(V, F, C, 0.0, UV)]
    tl, sp, fk = q["tail"]
    add = lambda p: parts.append((*p, 1.0, None))
    add(fin_strip(kind, q, phase, "dorsal")); add(fin_strip(kind, q, phase, "anal"))
    add(fin_fan(kind, (-.265, 0, 0), (-1, 0, 0), (0, 0, 1), tl, sp, fk, phase))
    w = float(pchip(q["w"], np.array([.30]))[0])
    for s in (1, -1):
        flap = .5 + .25 * np.sin(phase * 1.0 + s)
        ax = np.array([-.72, s * flap, -.22]); ax /= np.linalg.norm(ax)
        add(fin_fan(kind, (.245, s * w * .92, -.035), ax, (.25, 0, .97), .150, .10, 0, phase, 30, 14, .003, 8))
        ax2 = np.array([-.62, s * .18, -.76]); ax2 /= np.linalg.norm(ax2)
        add(fin_fan(kind, (.180, s * w * .35, -float(pchip(q["bot"], np.array([.36]))[0]) * .93), ax2, (.8, 0, -.6), .125, .05, 0, phase, 20, 12, .003, 6))
        te = .150
        zt = float(pchip(q["top"], np.array([te]))[0]) * .30
        we = float(pchip(q["w"], np.array([te]))[0]) * .90
        parts.append((*eye(np.array([.5 - .78 * te, s * we, zt]), q["eye"], s), 2.0, None))
    vs, fs, cs, ks, us, o = [], [], [], [], [], 0
    for v, f, c, k, uv in parts:
        vs.append(v); fs.append(f + o); cs.append(c); ks.append(np.full(len(v), k)); us.append(uv if uv is not None else np.zeros((len(v), 2)))
        o += len(v)
    col = np.concatenate(cs)
    ob = sl.mesh_from(name or f"fish_{kind}", np.concatenate(vs), np.concatenate(fs), None, uvs=np.concatenate(us),
                      attrs=dict(fcol=np.column_stack([col, np.ones(len(col))]), part=np.concatenate(ks)), material=skin())
    me = ob.data
    bpy.data.objects.remove(ob, do_unlink=True)
    return me


def skin():
    m = bpy.data.materials.get("fish_skin")
    if m:
        return m
    m, n = material("fish_skin")
    c, part = n.attr("fcol", "Color"), n.attr("part")
    is_fin, is_eye = n.maprange(part, .4, .6), n.math("GREATER_THAN", part, 1.5)
    uv = n("ShaderNodeSeparateXYZ", Vector=n("ShaderNodeTexCoord").outputs["UV"])
    row = n.math("FLOOR", uv.outputs[0])
    v = n.math("ADD", uv.outputs[1], n.math("MULTIPLY", n.math("MODULO", row, 2.0), .5))
    fu, fv = n.math("FRACT", uv.outputs[0]), n.math("SUBTRACT", n.math("FRACT", v), .5)
    d = n.math("SQRT", n.math("ADD", n.math("POWER", fu, 2.0), n.math("POWER", n.math("MULTIPLY", fv, 1.6), 2.0)))
    scale = n.math("MULTIPLY", n.maprange(d, .55, 1.0, 1, 0, True), n.math("SUBTRACT", 1.0, is_fin))
    face = n("ShaderNodeLayerWeight", Blend=.45).outputs["Facing"]
    glint = n.ramp(face, [(.2, ok(.90, .05, 90)), (.6, ok(.86, .09, 190)), (.95, ok(.84, .09, 320))])
    c = n.mix(n.math("MULTIPLY", n.math("SUBTRACT", 1.0, is_eye), .16), c, glint)
    p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=n.mix(is_eye, (.34, .34, .34, 1), (.06, .06, .06, 1)), Normal=n.bump(scale, .30, .004))
    n.set(p, "Specular IOR Level", .5); n.set(p, "Coat Weight", .4); n.set(p, "Coat Roughness", .1)
    n.set(p, "Subsurface Weight", .12); n.set(p, "Subsurface Radius", (1, .6, .4)); n.set(p, "Subsurface Scale", .01)
    tr = n("ShaderNodeBsdfTranslucent", Color=c)
    mx = n("ShaderNodeMixShader", Fac=n.math("MULTIPLY", n.math("MULTIPLY", is_fin, n.math("SUBTRACT", 1.0, is_eye)), .5))
    n.link(p.outputs[0], mx.inputs[1]); n.link(tr.outputs[0], mx.inputs[2])
    n.out(mx.outputs[0])
    return m
