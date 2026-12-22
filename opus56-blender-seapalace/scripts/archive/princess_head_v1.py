"""Eyes, brows, lashes, skin material and skin attribute masks for the princess (rest space)."""
import bpy
from mathutils.bvhtree import BVHTree
from sealib import *
import princess_face as pf

HAIR_L = dict(root=(.46, .10, 55), tip=(.74, .11, 72))
RI = .0070          # iris radius
RP = .0027          # pupil radius


# ------------------------------------------------------------------ skin
def skin_attributes(p):
    """p: rest positions (deformed face, before posing) -> dict of masks"""
    x, y, z = p.T
    ax = np.abs(x)
    g = lambda c, r, ani=(1, 1, 1): np.exp(-(((ax - c[0]) / ani[0]) ** 2 + ((y - c[1]) / ani[1]) ** 2 + ((z - c[2]) / ani[2]) ** 2) / r ** 2)
    lip, _ = pf.lip_mask(p)
    blush = 1.0 * g((.046, -.122, 1.4985), .017, (1.25, 1.2, .9)) + .55 * g((0, -.163, 1.5035), .0085) + .22 * g((0, -.143, 1.435), .013)
    blush += .5 * g((.072, -.02, 1.50), .024) * pf.sstep(.066, .072, ax)          # ears
    lid = g((.0345, -.133, 1.5450), .0085, (1.9, 1.4, .75))
    lid_edge = np.zeros(len(p))
    for s in (1, -1):
        R = np.linalg.norm(p - pf.EYE_C * [s, 1, 1], axis=1)
        th, ids = pf.lid_ring(p, side=s)
        from scipy.spatial import cKDTree
        k = np.where((R < .026) & (y < -.10))[0]
        d, _ = cKDTree(p[ids]).query(p[k])
        lid_edge[k] = np.maximum(lid_edge[k], np.exp(-(d / .0013) ** 2))
    warm = g((0, -.13, 1.585), .035, (1.6, 1, 1)) + .6 * g((0, -.15, 1.452), .012, (2, 1, 1))
    under = g((.031, -.130, 1.519), .0085, (1.7, 1.3, .6))
    # body: knuckles, finger tips, elbows
    hand = pf.sstep(.90, .84, z) * pf.sstep(.25, .33, ax)
    return dict(lip=lip, blush=np.clip(blush, 0, 1.2), lid=np.clip(lid, 0, 1), lidedge=lid_edge, warm=np.clip(warm, 0, 1), under=under, hand=hand)


def skin_material():
    m, n = material("princess_skin")
    pos = n("ShaderNodeAttribute"); pos.attribute_name = "rest"; P = pos.outputs["Vector"]
    A = n.attr
    n1 = n("ShaderNodeTexNoise", Vector=P, Scale=55.0, Detail=4.0, Roughness=.6)
    n2 = n("ShaderNodeTexNoise", Vector=P, Scale=420.0, Detail=3.0, Roughness=.6)
    base = n.mix(n.maprange(n1.outputs[0], .35, .65), ok(.765, .078, 52, "肌・地"), ok(.800, .076, 58, "肌・明"))
    base = n.mix(n.math("MULTIPLY", n.maprange(n2.outputs[0], .52, .75), .30), base, ok(.710, .105, 38, "肌・血色ムラ"))
    base = n.mix(n.math("MULTIPLY", A("warm"), .45), base, ok(.80, .080, 66, "額の黄み"))
    base = n.mix(n.math("MULTIPLY", A("under"), .30), base, ok(.72, .060, 25, "目の下"))
    base = n.mix(n.math("MULTIPLY", A("blush"), .62), base, ok(.665, .145, 26, "頬の赤み"))
    base = n.mix(n.math("MULTIPLY", A("lid"), .55), base, ok(.66, .100, 18, "瞼の桃"))
    base = n.mix(n.math("MULTIPLY", A("lidedge"), .60), base, ok(.60, .100, 22, "瞼の縁"))
    # lips: vertical fine lines
    mp = n("ShaderNodeMapping", Vector=P); mp.inputs["Scale"].default_value = (1100, 260, 200)
    ln = n("ShaderNodeTexNoise", Vector=mp.outputs[0], Scale=1.0, Detail=3.0, Distortion=.4)
    lipc = n.mix(n.maprange(ln.outputs[0], .35, .7), ok(.555, .165, 18, "唇・影"), ok(.635, .160, 20, "唇・明"))
    col = n.mix(A("lip"), base, lipc)
    # freckle-free but alive: tiny pores (bump), fine crisscross
    v = n("ShaderNodeTexVoronoi", Vector=P, Scale=2300.0); v.feature = "F1"
    pore = n.maprange(v.outputs[0], .0, .45, 0, 1, True)
    fine = n("ShaderNodeTexNoise", Vector=P, Scale=3400.0, Detail=2.0)
    h = n.math("ADD", n.math("MULTIPLY", pore, .55), n.math("MULTIPLY", fine.outputs[0], .45))
    h = n.math("MULTIPLY", h, n.math("SUBTRACT", 1.0, A("lip")))
    h = n.math("ADD", h, n.math("MULTIPLY", n.math("MULTIPLY", ln.outputs[0], A("lip")), 2.6))
    bmp = n.bump(h, .22, .00016)
    rough = n.math("ADD", .43, n.math("MULTIPLY", n.math("SUBTRACT", n1.outputs[0], .5), .22))
    rough = n.math("SUBTRACT", rough, n.math("MULTIPLY", A("lip"), .15))
    rough = n.math("SUBTRACT", rough, n.math("MULTIPLY", A("lidedge"), .20))
    b = n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=rough, Normal=bmp, IOR=1.42)
    b.subsurface_method = "RANDOM_WALK_SKIN"
    n.set(b, "Subsurface Weight", 1.0)
    n.set(b, "Subsurface Radius", (1.0, .36, .20))
    n.set(b, "Subsurface Scale", .0021)
    n.set(b, "Coat Weight", n.math("ADD", n.math("MULTIPLY", A("lip"), .55), .06))
    n.set(b, "Coat Roughness", .16)
    n.set(b, "Coat Normal", bmp)
    n.out(b)
    return m


# ------------------------------------------------------------------ eyes
def _revolve(prof, seg):
    """prof (n,2): radius, forward distance -> verts with +forward = -y"""
    a = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    r, f = prof[:, 0], prof[:, 1]
    V = np.stack([r[:, None] * np.cos(a), np.broadcast_to(-f[:, None], (len(r), seg)), r[:, None] * np.sin(a)], -1)
    return V.reshape(-1, 3), grid_faces(len(r), seg, closed_v=True), np.broadcast_to(a, (len(r), seg)).ravel()


def eye_materials():
    # iris ---------------------------------------------------------------
    mi, n = material("eye_iris")
    P = n("ShaderNodeAttribute"); P.attribute_name = "polar"   # (rr 0..1, cos a, sin a)
    sep = n("ShaderNodeSeparateXYZ", Vector=P.outputs["Vector"])
    rr = sep.outputs[0]
    comb = n("ShaderNodeCombineXYZ", X=n.math("MULTIPLY", rr, 1.1), Y=n.math("MULTIPLY", sep.outputs[1], 7.0), Z=n.math("MULTIPLY", sep.outputs[2], 7.0))
    f1 = n("ShaderNodeTexNoise", Vector=comb.outputs[0], Scale=2.2, Detail=6.0, Roughness=.62, Distortion=.25)
    f2 = n("ShaderNodeTexNoise", Vector=comb.outputs[0], Scale=7.0, Detail=4.0, Roughness=.6)
    warp = n.math("ADD", rr, n.math("MULTIPLY", n.math("SUBTRACT", f1.outputs[0], .5), .22))
    c = n.ramp(warp, [(.0, ok(.52, .090, 80, "虹彩・金")), (.17, ok(.66, .100, 110, "虹彩・若草")), (.40, ok(.62, .105, 200, "虹彩・水色")),
                      (.70, ok(.52, .110, 225, "虹彩・青")), (.90, ok(.34, .080, 245, "虹彩・縁")), (1.0, ok(.20, .045, 255, "虹彩・輪"))])
    streak = n.maprange(f2.outputs[0], .38, .68)
    c = n.mix(n.math("MULTIPLY", streak, .55), c, ok(.84, .070, 190, "虹彩・光条"), "SOFT_LIGHT")
    dark = n.maprange(f1.outputs[0], .30, .46, .62, 0)
    c = n.mix(dark, c, ok(.24, .060, 245, "虹彩・陰"))
    bi = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.55, Normal=n.bump(f1.outputs[0], .6, .0003))
    n.set(bi, "Emission Color", c); n.set(bi, "Emission Strength", .10)
    n.out(bi)
    # sclera -------------------------------------------------------------
    ms, n = material("eye_sclera")
    P = n("ShaderNodeAttribute"); P.attribute_name = "polar"
    sep = n("ShaderNodeSeparateXYZ", Vector=P.outputs["Vector"])
    edge = n.maprange(sep.outputs[0], 1.0, 1.10, 1, 0, True)
    tc = n("ShaderNodeTexCoord")
    v = n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=420.0, Detail=5.0, Distortion=1.8)
    vein = n.maprange(n.math("ABSOLUTE", n.math("SUBTRACT", v.outputs[0], .5)), 0, .018, 1, 0)
    far = n.maprange(sep.outputs[0], 1.35, 2.1, 0, 1, True)
    c = n.mix(n.math("MULTIPLY", far, .55), ok(.905, .012, 75, "白目"), ok(.80, .055, 30, "白目・端の血色"))
    c = n.mix(n.math("MULTIPLY", n.math("MULTIPLY", vein, far), .35), c, ok(.62, .13, 25, "毛細血管"))
    c = n.mix(edge, c, ok(.30, .055, 245, "虹彩・縁2"))
    b = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.35)
    n.set(b, "Subsurface Weight", .6); n.set(b, "Subsurface Radius", (1, .5, .35)); n.set(b, "Subsurface Scale", .0012)
    n.out(b)
    mp, n = material("eye_pupil")
    n.out(n("ShaderNodeBsdfPrincipled", Base_Color=ok(.09, .025, 285, "瞳孔"), Roughness=.6))
    # cornea + tear film -------------------------------------------------
    mc, n = material("eye_cornea")
    g = n("ShaderNodeBsdfPrincipled", Base_Color=ok(.99, .003, 90), Roughness=.0, IOR=1.40)
    n.set(g, "Transmission Weight", 1.0)
    t = n("ShaderNodeBsdfTransparent"); lp = n("ShaderNodeLightPath")
    mx = n("ShaderNodeMixShader")
    n.link(n.math("MAXIMUM", lp.outputs["Is Shadow Ray"], lp.outputs["Is Diffuse Ray"]), mx.inputs[0]); n.link(g.outputs[0], mx.inputs[1]); n.link(t.outputs[0], mx.inputs[2])
    n.out(mx)
    return mi, ms, mp, mc


def build_eyes(collection, gaze=(0, 0)):
    """gaze: (yaw_deg to +x, pitch_deg up); two eye empties in rest space, returns list of objects"""
    mi, ms, mp, mc = eye_materials()
    R = pf.EYE_R
    seg = 192
    thi = np.arcsin(RI / R)
    yl = R * np.cos(thi)
    rng = np.random.default_rng(4)
    objs = []
    # sclera
    th = np.concatenate([np.linspace(thi, thi + .25, 14), np.linspace(thi + .25, np.pi - .02, 50)[1:]])
    sc, sf, sa = _revolve(np.stack([R * np.sin(th), R * np.cos(th)], -1), seg)
    sp = np.stack([np.repeat(th / thi, seg), np.cos(sa), np.sin(sa)], -1)
    # iris with fibre relief
    rr = np.linspace(0, 1, 60)
    r = RP + (RI * 1.012 - RP) * rr
    prof = np.stack([r, yl - .0007 + .00035 * np.sin(rr * np.pi) + .0007 * rr ** 6], -1)
    iv, iff, ia = _revolve(prof, seg)
    q = np.stack([np.repeat(rr, seg) * 1.6, np.cos(ia) * 9, np.sin(ia) * 9], -1)
    iv[:, 1] += fbm(q, 4, seed=3) * .00022 * np.repeat(np.sin(np.clip(rr * 1.1, 0, 1) * np.pi), seg)
    ip = np.stack([np.repeat(rr, seg), np.cos(ia), np.sin(ia)], -1)
    # pupil: dark bowl behind the iris opening
    tp = np.linspace(0, 1, 12)
    pv, pff, _ = _revolve(np.stack([np.maximum(RP * 1.08 * tp, 1e-7), yl - .0021 + .0012 * tp ** 2], -1), seg)
    # cornea + film
    Rc, a = R * .655, RI * 1.03
    ycap0 = np.sqrt(Rc ** 2 - a ** 2)
    off = .00006
    rc = np.linspace(1e-7, a, 40)
    cap = np.stack([rc, np.sqrt(R ** 2 - a ** 2) + np.sqrt(Rc ** 2 - rc ** 2) - ycap0 + off], -1)
    t2 = np.linspace(np.arcsin(a / R), 1.45, 40)[1:]
    film = np.stack([(R + off) * np.sin(t2), (R + off) * np.cos(t2)], -1)
    prof = np.concatenate([cap, film])
    # soften the limbus crease
    for _ in range(14):
        k = slice(34, 48)
        prof[k] = .5 * prof[k] + .25 * (prof[33:47] + prof[35:49])
    cv, cf, _ = _revolve(prof, seg)
    for s, nm in ((1, "L"), (-1, "R")):
        e = bpy.data.objects.new(f"eye_{nm}", None)
        collection.objects.link(e)
        e.empty_display_size = .01
        e.location = pf.EYE_C * [s, 1, 1]
        yaw = np.radians(gaze[0]) - s * np.radians(1.2) * 1.0
        e.rotation_euler = (np.radians(-gaze[1]), 0, yaw)
        for V, F, M, A, tag in ((sc, sf, ms, sp, "sclera"), (iv, iff, mi, ip, "iris"), (pv, pff, mp, None, "pupil"), (cv, cf, mc, None, "cornea")):
            o = mesh_from(f"eye_{nm}_{tag}", V, F, collection, attrs={"polar": A} if A is not None else None, material=M)
            o.parent = e
            objs.append(o)
        objs.append(e)
    return objs


# ------------------------------------------------------------------ strands
def curves_object(name, strands, radii, collection, mat, attrs=None):
    """strands: list of (k,3) arrays or (n,k,3) array; radii same leading shape"""
    cu = bpy.data.hair_curves.new(name)
    if isinstance(strands, np.ndarray) and strands.ndim == 3:
        n, k = strands.shape[:2]
        sizes = [k] * n
        P = strands.reshape(-1, 3)
        R = np.asarray(radii).reshape(-1)
    else:
        sizes = [len(s) for s in strands]
        P = np.concatenate(strands)
        R = np.concatenate(radii)
    cu.add_curves(sizes)
    cu.attributes["position"].data.foreach_set("vector", P.astype(np.float32).ravel())
    ra = cu.attributes.get("radius") or cu.attributes.new("radius", "FLOAT", "POINT")
    ra.data.foreach_set("value", R.astype(np.float32))
    for k_, (dom, a) in (attrs or {}).items():
        at = cu.attributes.new(k_, "FLOAT", dom)
        at.data.foreach_set("value", np.asarray(a, np.float32))
    o = bpy.data.objects.new(name, cu)
    collection.objects.link(o)
    cu.materials.append(mat)
    return o


def fibre_material(name, L, C, H, rough=.35, variation=.12):
    m, n = material(name)
    h = n("ShaderNodeBsdfHairPrincipled")
    h.parametrization = "COLOR"
    hi = n("ShaderNodeHairInfo")
    c = n.mix(hi.outputs["Random"], ok(L, C, H, name), ok(min(L + variation, .97), C, H + 4))
    n.set(h, "Color", c); n.set(h, "Roughness", rough); n.set(h, "Radial Roughness", .45); n.set(h, "IOR", 1.55)
    n.out(h)
    return m


def surface(co, F):
    return BVHTree.FromPolygons([tuple(v) for v in co], [tuple(map(int, f)) for f in F])


def build_brows(co, F, collection, rng=np.random.default_rng(11)):
    """brow hairs laid on the skin; nasal ones stand up, then sweep outwards, tail points down"""
    k = co[F].mean(1)
    sel = (k[:, 2] > 1.535) & (k[:, 2] < 1.60) & (k[:, 1] < -.05)
    tree = surface(co, F[sel])
    strands, radii = [], []
    #  spine of the brow  (x, z) mm offsets measured on the final face
    sx = np.array([.0135, .020, .030, .040, .049, .0565])
    sz = np.array([1.5560, 1.5578, 1.5605, 1.5622, 1.5600, 1.5548])
    wd = np.array([.0032, .0040, .0038, .0030, .0020, .0007])       # half width
    for s in (1, -1):
        N = 560
        u = rng.beta(1.05, 1.25, N)
        X = np.interp(u, np.linspace(0, 1, 6), sx)
        Z = np.interp(u, np.linspace(0, 1, 6), sz)
        W = np.interp(u, np.linspace(0, 1, 6), wd)
        v = rng.uniform(-1, 1, N)
        v = np.sign(v) * np.abs(v) ** .85
        slope = np.interp(u, np.linspace(0, 1, 6), [.42, .30, .22, .02, -.42, -.62])
        for i in range(N):
            x0, z0 = X[i], Z[i] + v[i] * W[i]
            up = np.interp(u[i], [0, .12, .4, 1], [1.35, .85, .25, -.25]) - v[i] * .45
            d = np.array([1.0, 0, slope[i] * .5 + up + rng.normal(0, .10)])
            d /= np.linalg.norm(d)
            L = np.interp(u[i], [0, .3, .8, 1], [.0055, .0082, .0078, .0050]) * rng.uniform(.75, 1.12)
            pts = []
            m = 9
            for t in np.linspace(0, 1, m):
                bend = np.array([1.0, 0, slope[i]])
                bend /= np.linalg.norm(bend)
                dd = d * (1 - .65 * t) + bend * .65 * t
                xz = np.array([x0, 0, z0]) + dd * L * t
                hit = tree.ray_cast(Vector((s * xz[0], -.4, xz[2])), Vector((0, 1, 0)))
                if hit[0] is None:
                    break
                lift = .00012 + .0009 * np.sin(t * np.pi * .8) * .55
                pts.append(np.array(hit[0]) + np.array(hit[1]) * lift)
            if len(pts) == m:
                strands.append(np.array(pts))
                radii.append(np.linspace(1, .15, m) * 5.0e-5 * rng.uniform(.8, 1.15) * np.interp(u[i], [0, .12, .9, 1], [.72, 1, 1, .8]))
    mat = fibre_material("princess_brow", .27, .050, 50, .45, .08)
    return curves_object("princess_brows", np.array(strands), np.array(radii), collection, mat)


def build_lashes(co, collection, rng=np.random.default_rng(5)):
    strands, radii = [], []
    for s in (1, -1):
        c = pf.EYE_C * [s, 1, 1]
        th, ids = pf.lid_ring(co, 180, s)
        ring = co[ids]
        # closed periodic smoothing
        for _ in range(4):
            ring = .5 * ring + .25 * (np.roll(ring, 1, 0) + np.roll(ring, -1, 0))
        rad = ring - c
        out = rad * [1, 0, 1]
        out /= np.linalg.norm(out, axis=1, keepdims=True)
        # local frame: outward in frontal plane, forward
        def ringat(a):
            f = (a + np.pi) / (2 * np.pi) * len(th)
            i = int(np.floor(f)) % len(th); w = f - np.floor(f); j = (i + 1) % len(th)
            return ring[i] * (1 - w) + ring[j] * w, out[i] * (1 - w) + out[j] * w
        # upper lid: angle from inner corner (pi) over the top to outer (0)
        def put(a, L, up, fwd, side, curl, r0, rootf):
            p, o = ringat(a)
            root = p + o * rootf + np.array([0, -1, 0]) * .0007
            fw = np.array([0, -1.0, 0])
            sd = np.array([s, 0, 0]) * side
            m = 14
            pts = [root]
            for k in range(1, m):
                t = k / (m - 1)
                d = fw * fwd * (1 - t * .85) + o * (up + curl * t ** 1.3) + sd * (.6 + .6 * t)
                d /= np.linalg.norm(d)
                pts.append(pts[-1] + d * L / (m - 1))
            strands.append(np.array(pts)); radii.append(np.linspace(1, .08, m) ** .8 * r0)
        nU = 128
        clump = np.sort(rng.uniform(0, 1, 34))
        for i in range(nU):
            u = (i + rng.uniform(-.4, .4)) / nU                          # 0 inner .. 1 outer
            cl = clump[np.argmin(np.abs(clump - u))]
            ut = u * .55 + cl * .45 if rng.random() < .75 else u
            a = np.pi * (1 - .035) - u * np.pi * (1 - .035 - .015)
            L = np.interp(u, [0, .2, .55, .82, 1], [.0042, .0070, .0096, .0112, .0084]) * rng.uniform(.80, 1.06)
            side = np.interp(ut, [0, .3, .6, 1], [-.35, -.05, .28, .95]) + rng.normal(0, .05)
            put(a, L, .02, 1.0, side, 1.55, 7.5e-5 * rng.uniform(.8, 1.1), .0006 + rng.uniform(0, .0004))
        nL = 62
        for i in range(nL):
            u = .12 + .86 * (i + rng.uniform(-.4, .4)) / nL
            a = -np.pi + u * np.pi
            L = np.interp(u, [.1, .6, 1], [.0022, .0042, .0050]) * rng.uniform(.75, 1.1)
            side = np.interp(u, [0, .5, 1], [-.25, .15, .75]) + rng.normal(0, .08)
            put(a, L, .18, 1.0, side, .55, 4.4e-5 * rng.uniform(.8, 1.1), .0008)
    mat = fibre_material("princess_lash", .10, .020, 40, .3, .03)
    return curves_object("princess_lashes", np.array(strands), np.array(radii), collection, mat)


def build_tearline(co, collection):
    m, n = material("eye_tear")
    g = n("ShaderNodeBsdfPrincipled", Base_Color=ok(.985, .004, 60), Roughness=.02, IOR=1.336); n.set(g, "Transmission Weight", 1.0)
    t = n("ShaderNodeBsdfTransparent"); lp = n("ShaderNodeLightPath"); mx = n("ShaderNodeMixShader")
    n.link(lp.outputs["Is Shadow Ray"], mx.inputs[0]); n.link(g.outputs[0], mx.inputs[1]); n.link(t.outputs[0], mx.inputs[2]); n.out(mx)
    for s in (1, -1):
        c = pf.EYE_C * [s, 1, 1]
        th, ids = pf.lid_ring(co, 180, s)
        ring = co[ids]
        for _ in range(6):
            ring = .5 * ring + .25 * (np.roll(ring, 1, 0) + np.roll(ring, -1, 0))
        low = ring[(th < -.10) & (th > -np.pi + .10)]
        q = low - c
        q = q / np.linalg.norm(q, axis=1, keepdims=True) * (pf.EYE_R + .00008)
        V, F = tube(c + q, .00022 * np.sin(np.linspace(.25, np.pi - .25, len(q))), 10)
        mesh_from(f"eye_tear_{s}", V, F, collection, material=m)
