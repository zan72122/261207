"""life.py — fish, rising bubbles, starfish.   build(collection, lod, frame)

CLI probe: scripts/bl.sh scripts/life.py tag        (one of each fish, close up, in the scene's light)
"""
import bpy, math, os, sys
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sealib as sl
from sealib import ok, material
import life_fish as lf

FPS = 24.0
# kind, length (m), position, heading (deg, 0 = +X, 90 = away from the visitor), climb (deg), speed (m/s)
SOLO = [("butterfly", .170, (.52, 1.02, 1.50), -14, -14, .05), ("clown", .120, (.02, .30, .46), 24, 10, .05), ("clown", .095, (.22, .22, .35), 32, 14, .05),
        ("tang", .230, (1.92, .72, 1.62), 196, -6, .08), ("tang", .200, (-1.55, 2.9, 1.95), 12, 4, .08), ("butterfly", .20, (-1.95, 3.9, 1.35), -8, 6, .07),
        ("butterfly", .24, (-4.15, -2.6, 2.25), 22, 4, .09), ("tang", .30, (1.85, -2.55, 1.45), 163, 5, .10), ("tang", .26, (2.45, -1.9, 1.16), 158, 2, .10),
        ("clown", .16, (-2.72, -3.7, 1.02), 20, -8, .06), ("butterfly", .34, (-7.2, 4.0, 5.1), 8, 6, .1), ("butterfly", .30, (-7.7, 4.6, 4.6), 14, 3, .1)]
# kind, count, length, centre, spread, heading, climb
SCHOOLS = [("anthias", 30, .30, (-5.2, 7.2, 5.6), (2.5, 1.5, .85), 14, 10), ("anthias", 16, .26, (5.6, 9.4, 6.9), (1.7, 1.0, .55), 194, 6),
           ("butterfly", 9, .42, (10.4, 8.0, 5.7), (1.5, 1.2, .9), 190, 5), ("anthias", 9, .11, (-1.35, 4.6, 2.45), (.55, .5, .22), 10, 8)]


def aim(p, yaw, climb, roll=0.0):
    a, e = math.radians(yaw), math.radians(climb)
    x = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)))
    y = Vector((0, 0, 1)).cross(x).normalized()
    M = Matrix((x, y, x.cross(y))).transposed().to_4x4()
    M.translation = p
    return M @ Matrix.Rotation(math.radians(roll), 4, "X"), x


def fish(c, frame, seed=3):
    rng = np.random.default_rng(seed)
    beat = 2 * math.pi * frame / FPS
    pool = {k: [lf.mesh(k, beat * 1.5 + i * 2.6, f"fish_{k}_{i}") for i in range(7)] for k in lf.KINDS}
    jobs = [(k, L, p, h, cl, v) for k, L, p, h, cl, v in SOLO]
    for kind, n, L, ctr, sp, h, cl in SCHOOLS:
        for i in range(n):
            q = rng.normal(0, .5, 3)
            p = np.array(ctr) + q * np.array(sp)
            p[2] += .22 * (p[0] - ctr[0]) * math.tan(math.radians(cl)) * (1 if abs(h) < 90 else -1)
            jobs.append((kind, L * rng.uniform(.75, 1.15), tuple(p), h + rng.normal(0, 17), cl + rng.normal(0, 11), .16))
    for i, (k, L, p, h, cl, v) in enumerate(jobs):
        M, d = aim(Vector(p), h, cl, rng.normal(0, 4))
        M.translation += d * v * (frame - 1) / FPS
        o = bpy.data.objects.new(f"fish_{k}_{i:03d}", pool[k][(i * 5) % 7])
        o.matrix_world = M @ Matrix.Scale(L, 4)
        c.objects.link(o)


# ------------------------------------------------------------------ bubbles
# x, y, z of the source, how many in the column, column height, mean radius
SOURCES = [(1.98, 2.10, .55, 34, 3.6, .019), (.30, 1.05, .30, 20, 2.4, .012), (-1.9, 1.7, .15, 34, 4.2, .020), (-3.3, .9, .4, 34, 5.0, .026), (3.6, .2, .5, 34, 5.5, .028),
           (-2.9, 12.3, 1.2, 40, 8.0, .062), (3.8, 12.3, 1.2, 40, 8.0, .062), (-.72, 2.55, 1.45, 18, 1.2, .009), (-.95, 1.65, .75, 14, 1.6, .011), (1.45, -.9, .1, 16, 2.4, .014)]


def bubble_material():
    """air in water: real refraction (ior 1/1.333), a mirror-bright rim where light is totally reflected, a soft sky glint"""
    m, n = material("bubble")
    lw = n("ShaderNodeLayerWeight", Blend=.5).outputs["Facing"]
    g = n("ShaderNodeBsdfGlass", Color=ok(.97, .012, 200, "泡"), Roughness=0.0, IOR=1 / 1.333)
    nor = n("ShaderNodeNewGeometry").outputs["Normal"]
    d = n("ShaderNodeVectorMath", operation="DOT_PRODUCT")
    n.link(nor, d.inputs[0]); d.inputs[1].default_value = (-.42, -.62, .66)
    d2 = n("ShaderNodeVectorMath", operation="DOT_PRODUCT")
    n.link(nor, d2.inputs[0]); d2.inputs[1].default_value = (.45, -.62, -.64)
    glint = n.math("ADD", n.maprange(d.outputs["Value"], .955, .985, 0, 1.6, True), n.maprange(d2.outputs["Value"], .90, .99, 0, .35, True))
    rim = n.math("MULTIPLY", n.maprange(lw, .62, .97, 0, 1, True), .30)
    e = n("ShaderNodeEmission", Color=ok(.93, .035, 205, "泡・光"), Strength=n.math("ADD", glint, rim))
    a = n("ShaderNodeAddShader")
    n.link(g.outputs[0], a.inputs[0]); n.link(e.outputs[0], a.inputs[1])
    n.out(a.outputs[0])
    return m


def bubble_mesh(k, mat):
    """k-th variant: small ones stay round, larger ones flatten and wobble while rising"""
    a, b = np.linspace(0, 2 * np.pi, 56, endpoint=False), np.linspace(0, np.pi, 34)
    A, B = np.meshgrid(a, b, indexing="ij")
    r = 1 + .014 * k * np.sin(2 * A + k) * np.sin(B) ** 2 + .010 * k * np.cos(3 * B + k)
    V = np.stack([r * np.sin(B) * np.cos(A), r * np.sin(B) * np.sin(A), r * np.cos(B) * (1 - .055 * k)], -1).reshape(-1, 3)
    o = sl.mesh_from(f"bubble_{k}", V, sl.grid_faces(56, 34, closed_u=True)[:, ::-1], None, material=mat)
    me = o.data
    bpy.data.objects.remove(o, do_unlink=True)
    return me


def bubbles(c, frame, seed=8):
    rng = np.random.default_rng(seed)
    mat = bubble_material()
    shapes = [bubble_mesh(k, mat) for k in range(4)]
    t = (frame - 1) / FPS
    for (x, y, z, n, H, r0) in SOURCES:
        for _ in range(n):
            r = r0 * float(np.clip(rng.lognormal(-.25, .50), .25, 2.0))
            k = (rng.uniform(0, 1) + t * (.24 + 6 * min(r, .03)) / H) % 1.0
            a, w = rng.uniform(0, 6.28), rng.uniform(2.2, 4.0)
            off = (.05 + .16 * k) * (.6 + r0 * 30)
            p = (x + off * math.cos(a) + .03 * math.sin(w * k * H + a), y + off * math.sin(a) + .03 * math.cos(w * k * H + a), z + k * H)
            o = bpy.data.objects.new("bubble", shapes[min(3, int(r / r0 * 1.7))])
            s = r * (.75 + .35 * k)
            o.matrix_world = Matrix.Translation(p) @ Matrix.Rotation(.25 * math.sin(w * k * H), 4, "X") @ Matrix.Scale(s, 4)
            o.visible_shadow = False
            c.objects.link(o)


# ------------------------------------------------------------------ starfish
STARS = [((-.62, -.55), .085, "coral"), ((1.95, -1.35), .080, "honey"), ((-2.05, -3.9), .11, "coral"), ((.25, -4.3), .10, "lilac"), ((-1.45, .35), .07, "honey")]
STAR_COL = {"coral": ((.74, .150, 32), (.90, .070, 60)), "honey": ((.84, .130, 82), (.94, .050, 90)), "lilac": ((.74, .100, 305), (.90, .045, 330))}


def star(c, xy, R, kind, rot, n=260, nr=60):
    """plump five-armed star, beaded along the arms, resting on the sand"""
    import env
    a, r = np.linspace(0, 2 * np.pi, n, endpoint=False), np.linspace(0, 1, nr)
    A, S = np.meshgrid(a, r, indexing="ij")
    k = np.abs(((A * 5 / (2 * np.pi)) % 1) - .5) * 2                          # 1 on the arm axis
    edge = .34 + .66 * k ** 2.3 * (1 - .10 * k ** 12)
    x, y = R * edge * S * np.cos(A), R * edge * S * np.sin(A)
    body = np.sqrt(np.clip(1 - S ** 2.4, 0, 1))
    bead = np.maximum(0, np.cos(S * 34)) ** 3 * np.exp(-((1 - k) * S * 7) ** 2) + .5 * np.maximum(0, np.cos(A * 45) * np.cos(S * 26)) ** 3 * S
    z = R * (.20 * body * (1 - .45 * S) + .018 * bead * body)
    ca, sa = math.cos(rot), math.sin(rot)
    X, Y = xy[0] + x * ca - y * sa, xy[1] + x * sa + y * ca
    Z = env.sand_height(X, Y) * .3 + float(env.sand_height(np.array([xy[0]]), np.array([xy[1]]))[0]) * .7 + z - .004
    m, nt = material(f"star_{kind}")
    b, t = STAR_COL[kind]
    col = nt.mix(nt.attr("bead"), ok(*b, f"ヒトデ・{kind}"), ok(*t, f"ヒトデ・{kind}・粒"))
    p = nt("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=.5)
    nt.set(p, "Subsurface Weight", .3); nt.set(p, "Subsurface Radius", (1, .5, .3)); nt.set(p, "Subsurface Scale", .006)
    nt.out(p.outputs[0])
    sl.mesh_from("starfish", np.stack([X, Y, Z], -1).reshape(-1, 3), sl.grid_faces(n, nr, closed_u=True), c, attrs=dict(bead=np.clip(bead, 0, 1).ravel()), material=m)


def build(collection=None, lod="final", frame=1, **_):
    c = collection or sl.coll("life")
    fish(c, frame)
    bubbles(c, frame)
    for i, (xy, R, k) in enumerate(STARS):
        star(c, xy, R, k, i * 1.3)
    return c


def main():
    import env, shots, grade
    tag = sl.args()[0]
    sl.reset()
    s = sl.setup_cycles(1280, 720, 48, look=shots.LOOK)
    env.build(sl.coll("env"))
    c = sl.coll("probe")
    for i, k in enumerate(lf.KINDS):
        o = bpy.data.objects.new(k, lf.mesh(k, i * 1.4))
        M, _ = aim(Vector((-.32 + .64 * (i % 2), 0, 1.42 - .42 * (i // 2))), 180 + 24 * (1 if i % 2 else -1), 4)
        o.matrix_world = M @ Matrix.Scale(.5, 4)
        c.objects.link(o)
    star(c, (.0, -.75), .12, "coral", .3)
    s.camera = sl.camera("cam", (0, -2.6, 1.3), (0, 0, 1.18), 58)
    grade.setup(s, contrast=1.3, sat=1.15, exposure=-.2)
    sl.render(os.path.join(sl.RENDERS, "dev", f"life_{tag}.png"))


if __name__ == "__main__":
    main()
