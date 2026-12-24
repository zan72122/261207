"""家の文法: 敷地（位置・向き・地面）と種から、積み重ねた土の箱・開口・張り出し・外階段・屋上・傷みを決める"""
import numpy as np, math
import core.kit as K
from core.kit import Mesh, join
from zones.z1_town import arch as A
KINDS = ['pointed', 'arch', 'keel', 'pointed', 'horseshoe', 'rect']
def door_leaf(w, h, kind, mat, open_deg=0.):
    m = K.door(w, h, kind, mat, False, open_deg); st = K.dome(.024, 'hemi', n=6, rings=3, mat='gold').rot('x', 90); o = [m]
    if abs(open_deg) < 1: o += [st.move(sg * w * x, -.077, h * z * .86 + .045) for sg in (-1, 1) for z in (.18, .5, .8) for x in (.09, .25, .41)] + [K.tube(np.c_[.05 * np.cos(np.linspace(0, 6.28, 9)), np.full(9, -.10), h * .47 + .05 * np.sin(np.linspace(0, 6.28, 9))], .009, 4, 'iron').move(sg * .10, 0, 0) for sg in (-1, 1)]
    return join(o)
class Bld:
    def __init__(s, seed, g=None):
        s.r = np.random.default_rng(seed); s.seed = seed; s.m, s.parts, s.anch = [], [], []; s.g = g or (lambda x, y: np.zeros(np.shape(x))); s.nw = s.nd = s.nl = 0; s.tr = []
    def add(s, m, *pos): s.m.append(m.move(*pos) if pos else m); return s
    def window(s, p, sv, z, w, h, kind, glass, style='lattice', bat=0., wood='wood', out=0.):
        r = s.r; F = lambda m, o=0., dz=0.: s.add(A.fix(p, sv, z + dz, m, bat, o + out))
        if style == 'lattice': F(K.window(w, h, kind, wood, glass, cell=r.uniform(.12, .17)))
        elif style == 'shutter':
            F(K.pane(w * .99, h * .99, kind, .03, glass).move(0, .27, 0) + K.frame(w, h, kind, .07, .10, wood).move(0, -.01, 0) + K.box(w + .26, .22, .07, .02, wood).move(0, -.05, -.07) + K.box(.035, .04, h * .95, mat=wood).move(0, .20, 0) + K.box(w * .96, .04, .035, mat=wood).move(0, .20, h * .55))
            c = r.choice(['copper', 'plaster_sky', 'wood', 'cloth_teal'])
            for sg in (-1, 1): F((K.box(w * .52, .045, h * .92, 0, c) + join([K.box(w * .40, .02, .03, 0, c).move(0, -.03, h * q).tint(-.2) for q in (.12, .3, .48, .66, .82)])).move(-sg * w * .26, 0, 0).rot('z', -sg * r.uniform(-12, 28)).move(sg * (w / 2 + .05) + sg * w * .52, -.05, .02))
        elif style == 'slit': F(K.pane(w, h, kind, .03, glass).move(0, .24, 0) + K.frame(w, h, kind, .05, .07, 'adobe_pale').move(0, -.01, 0))
        q, yaw = A.spot(p, sv, z + h / 2, -.1 + out, bat); s.parts.append(dict(name=f'win{s.nw}', type='window', pos=q, size=(w, h, .3), yaw=yaw)); s.nw += 1
    def door(s, p, sv, z, w, h, kind, mat='wood_dark', open_deg=0., lamp=True, step=True):
        F = lambda m, o=0., dz=0.: s.add(A.fix(p, sv, z + dz, m, 0, o)); F(door_leaf(w * .99, h, kind, mat, open_deg).move(0, .13, 0)); F(K.frame(w, h, kind, .10, .13, s.r.choice(['wood', 'wood_pale', 'plaster'])).move(0, -.02, 0)); F(K.box(w + .5, .5, .14, .03, 'rock_pale').move(0, -.12, -.11))
        q, yaw = A.spot(p, sv, z + h / 2, -.1); hx, _ = A.spot(p, sv - w / 2, 0, -.1); ip, _ = A.spot(p, sv, z + 1, .6); s.parts.append(dict(name=f'door{s.nd}', type='door', pos=q, size=(w, h, .08), yaw=yaw, movable=dict(kind='door', axis_pos=(hx[0], hx[1], z), axis_dir=(0, 0, 1), angle_deg=95), interact=dict(pos=ip, action='open'))); s.nd += 1
        if step:  # 戸口から地面まで、足りない分だけ石段
            q0, _ = A.spot(p, sv, z, .5); dz = -float(s.g(q0[0], q0[1])); n = int(np.clip(math.ceil((dz + .02) / .19), 0, 6))
            for k in range(n): F(K.box(w + .4 + .14 * k, .36, .6, .03, 'rock_pale').move(s.r.normal(0, .03), -.52 - .30 * k, -.13 - .19 * (k + 1) + .19 - .6).tint(s.r.uniform(-.15, .1)))
        if lamp: s.lamp(p, sv + w / 2 + .38, z + h * .92)
    def lamp(s, p, sv, z, hgt=.40, mat='gold'):
        s.add(A.fix(p, sv, z, K.tube([(0, .02, .10), (0, -.16, .16), (0, -.27, .08), (0, -.27, .0)], .014, 5, 'iron') + K.lantern(hgt, mat).move(0, -.27, -hgt * 1.03))); q, yaw = A.spot(p, sv, z - hgt / 2, .27); s.parts.append(dict(name=f'lamp{s.nl}', type='lamp', pos=q, size=(.24, hgt, .24), interact=dict(pos=q, action='light'))); s.nl += 1
    def mesh(s, amp=.022):
        m = join(s.m); return K.wobble(m, amp, .9, s.seed)
def facade(b, p, side, z0, h, mat, bat, lit, ground=None, door=None, style=None, bay=1.75, skip=()):
    """面を柱間に割り、窓・小窓・めくら・繕い・煉瓦の露出を配る。戻り値は開口の表（殻に渡す）。取り付けは後で行う"""
    r = b.r; W = p.width(side); n = max(1, int(W / bay)); kind = style or KINDS[r.integers(len(KINDS))]; ops, late = [], []; dk = None if door is None else int(np.clip(round((door / W + .5) * n - .5), 0, n - 1))
    for k in range(n):
        u = (k + .5 - n / 2) * W / n + r.normal(0, .06); s0 = p.at(side, u); q, _ = A.spot(p, s0, 0, .25); gz = -9 if ground is None else float(b.g(q[0], q[1]))
        if k == dk: 
            w, hh = r.uniform(1.0, 1.25), min(r.uniform(2.05, 2.35), h - .5); kd = r.choice(['pointed', 'arch', 'keel', 'horseshoe']); ops.append(dict(s=s0, z=z0, w=w, h=hh, kind=kd)); late.append(('door', s0, z0, w, hh, kd)); continue
        c = r.random(); zz = z0 + h * r.uniform(.33, .40); 
        if any(a < s0 < e for a, e in skip): continue
        if c < .62 and zz > gz + .55:
            w, hh = r.uniform(.62, .86), min(r.uniform(1.0, 1.35), h * .44); st = 'lattice' if r.random() < .6 else 'shutter'; g = r.choice(['glass_warm', 'glass_rose', 'glass_teal']) if r.random() < lit else 'shade'; ops.append(dict(s=s0, z=zz, w=w, h=hh, kind=kind)); late.append(('win', s0, zz, w, hh, kind, g, st))
        elif c < .76 and h > 2.4:
            for j in (-1, 0, 1): zz = z0 + h * .70; w, hh = .20, .42; ops.append(dict(s=s0 + j * .34, z=zz, w=w, h=hh, kind='pointed', n=5)); late.append(('slit', s0 + j * .34, zz, w, hh, 'pointed'))
        elif c < .88: late.append(('patch', s0, max(z0 + h * r.uniform(.25, .7), gz + .4), r.uniform(.3, .6), r.uniform(.22, .4)))
        else: late.append(('brick', s0, max(z0 + h * r.uniform(.2, .6), gz + .45), min(r.uniform(.4, .75), W / n * .5), r.uniform(.25, .42)))
    return ops, late
def fit(b, p, late, mat, bat, zb=0., dmat='wood_dark', dopen=0., wood='wood'):
    r = b.r; alt = {'adobe': 'adobe_pale', 'adobe_pale': 'adobe', 'adobe_dark': 'adobe'}.get(mat, 'plaster' if mat != 'plaster' else 'adobe_pale')
    for q in late:
        if q[0] == 'door': b.door(p, *q[1:], mat=dmat, open_deg=dopen)
        elif q[0] == 'win': b.window(p, q[1], q[2], q[3], q[4], q[5], q[6], q[7], bat, wood)
        elif q[0] == 'slit': b.window(p, q[1], q[2], q[3], q[4], q[5], 'shade', 'slit', bat)
        elif q[0] == 'patch': b.tr.append(('壁の繕い', *A.spot(p, q[1], q[2], .1)[0])); b.add(A.fix(p, q[1], q[2], A.patch(r, q[3], q[4], alt), bat))
        elif q[0] == 'brick': b.tr.append(('塗りが落ちて見える煉瓦', *A.spot(p, q[1], q[2], .1)[0])); b.add(A.fix(p, q[1], q[2], A.bricks(r, q[3], q[4]), bat))
def clear_s(r, p, side, ops, m=.28, tries=14):
    """開口の真上・真下を避けた壁の位置（雨だれや繕いの置き場）。無ければ None"""
    for _ in range(tries):
        u = p.at(side, r.uniform(-.44, .44) * p.width(side))
        if all(abs(u - q['s']) > q['w'] / 2 + m for q in ops): return u
    return None
def trims(b, p, z, bat, mat, spouts=2, vigas=True, sides=('front', 'right', 'left', 'back'), ops=()):
    r = b.r
    for sd in sides:
        W = p.width(sd)
        if vigas:
            n = max(2, int(W / .72)); 
            for k in range(n): b.add(A.fix(p, p.at(sd, (k + .5 - n / 2) * W / n + r.normal(0, .03)), z - .34 + r.normal(0, .015), A.viga(r.uniform(.24, .42), r.uniform(.05, .068)), bat))
    for k in range(spouts): sd = sides[int(r.integers(len(sides)))]; u = clear_s(r, p, sd, ops); (b.tr.append(('樋の下の雨染み', *A.spot(p, u, z - .7, .1)[0])) if u is not None else None); (b.add(A.fix(p, u, z + .02, A.spout(r), bat)).add(A.fix(p, u, z - .06, A.stain(r, r.uniform(.14, .3), r.uniform(.8, 1.9)), bat)) if u is not None else None)
def bay(b, p, sv, z, w=1.7, h=1.9, bat=0., mat='wood', glass='glass_warm'):
    """張り出し窓（格子の箱、持ち送り、小屋根）"""
    d = .62; o = [K.box(w + .10, d + .05, .10, .02, mat).move(0, -d / 2, 0), K.box(w + .10, d + .05, .08, .02, mat).move(0, -d / 2, h), K.box(w - .1, .03, h - .1, mat=glass).move(0, -.12, .08), K.lattice(w - .12, h * .62, .115, .022, .035, 'diamond', mat).move(0, -d, h * .34), K.box(w, .05, h * .30, .01, mat).move(0, -d, .08)]
    o += [K.box(.075, .075, h, .01, mat).move(x, -d, .05) for x in (-w / 2, -w / 6, w / 6, w / 2)] + [K.box(w + .02, .07, .06, .01, mat).move(0, -d - .01, h * .32)] + [K.box(w * .24, .02, h * .18, .008, mat).move(x, -d - .035, .16).tint(-.18) for x in (-w / 3, 0, w / 3)]
    for sg in (-1, 1): o += [K.lattice(d - .1, h * .62, .115, .022, .035, 'diamond', mat).rot('z', 90).move(sg * w / 2, -d / 2, h * .34), K.box(.05, d, h * .30, .01, mat).move(sg * w / 2, -d / 2, .08), K.tube([(sg * w * .36, .02, -.62), (sg * w * .36, -.16, -.45), (sg * w * .36, -d * .85, -.02)], [.05, .055, .045], 6, mat)]
    pr = np.array([[.04, 0], [-d - .22, -.16], [-d - .24, -.10], [.04, .20]]); o.append(K.extrude(pr, w + .34, (), mat).rot('x', 90).rot('z', 90).move(-w / 2 - .17, 0, h + .16)); b.add(A.fix(p, sv, z, join(o), bat)); q, yaw = A.spot(p, sv, z + h / 2, d / 2, bat); b.parts.append(dict(name=f'win{b.nw}', type='window', pos=q, size=(w, h, d), yaw=yaw)); b.nw += 1
def ext_stair(b, p, side, h, w=.95, sgn=1, mat='adobe', g=None):
    """壁ぞいに屋上へ上る外階段。外側に低い腰壁。戻り値は屋上の切り欠き (s0,s1)"""
    W = p.width(side); n = int(round(h / .205)); run = min(.27, (W - .15) / n); L = n * run; m = K.stairs(w, run, h / n, n, mat, base=2.2).rot('z', -90 * 1).move(-L / 2, 0, 0)  # +x へ上る
    q = np.array([[0, -2.2], [L, -2.2], [L, h + .35], [L - .5, h + .35], [.1, .55], [0, .5]]); m = m + K.extrude(q, .16, (), mat).rot('x', 90).move(-L / 2, -w / 2 - .0, 0); m = K.wobble(m, .015, 1.3, b.seed)
    if sgn < 0: m = m.scale(-1, 1, 1)
    b.add(A.fix(p, p.at(side), 0, m.move(0, -w / 2 + .02, 0))); e = sgn * (L / 2 - .45); a = p.at(side, e); return (a - .42, a + .42), (p.at(side, -L / 2 - .2), p.at(side, L / 2 + .3))
def small_dome(R, mat='plaster', kind='pointed', lights=True, tip='gold', h=.92):
    m = A.weld(K.dome(R, kind, h, 28, mat, rings=14)); H = m.P[:, 2].max(); o = [m, K.lathe([(R * 1.0, -.25), (R * 1.07, -.02), (R * 1.07, .10), (R * .98, .16)], 30, mat)]
    if lights:
        for k in range(8): a = k * math.pi / 4; o.append((K.box(.13, .10, .22, 0, 'glass_warm') + K.frame(.15, .24, 'arch', .035, .10, mat).move(0, -.02, -.01)).move(0, -R * .955, R * .22).rot('z', math.degrees(a)))
    if tip: o.append(K.moon_finial(max(.55, R * .55), tip).move(0, 0, H - .05))
    return join(o), H
def vault(w, d, h, mat):
    """蒲鉾屋根（両妻に小窓）"""
    a = np.linspace(0, np.pi, 17); o = np.c_[w / 2 * np.cos(a), h * np.sin(a) ** .85]; m = K.extrude(np.r_[[[w / 2, -.2]], o, [[-w / 2, -.2]]], d, (), mat).rot('x', 90).move(0, d / 2, 0); V, F = A.subdiv(m.P, m.F, lambda c, e: (e ** 2).sum(-1) > .55 ** 2); m = A.weld(Mesh(V, F, names=[mat])); rib = [K.sweep(np.c_[w / 2 * 1.01 * np.cos(a), np.full(17, y), h * 1.01 * np.sin(a) ** .85], [(-.09, -.03), (.09, -.03), (.09, .05), (-.09, .05)], mat=mat) for y in np.linspace(-d / 2 + .12, d / 2 - .12, max(2, int(d / 1.3)))]
    return m + join(rib) + (K.pane(.34, .5, 'pointed', .10, 'glass_warm') + K.frame(.34, .5, 'pointed', .05, .14, mat)).move(0, -d / 2 - .01, h * .3)
def house(seed, w, d, floors, mat, roof, g, T, world, trimw='wood', door_u=0., lit=.45, stair=None, bay_on=False, crown=None, tower=False, dopen=0., cap=99.):
    """floors: [階高…]。roof: flat/dome/vault/domes/badgir。g(x,y): 床を 0 とした局所の地面。cap: 頂の上限（床から）。戻り値 Bld"""
    b = Bld(seed, g); r = b.r; x0, y0, yaw, zf = world; bat = r.uniform(.012, .04); par = r.uniform(.50, .70); h0 = floors[0]; rr = r.uniform(.24, .40); p = A.rrect(w, d, rr); nx = len(floors); pal = {'plaster': 'plaster_sky'}.get(mat, 'plaster')
    horn = r.uniform(.12, .34) if r.random() < .55 else 0.; cs = [p.at(k, sg * p.width(k) / 2) for k in ('front', 'right', 'back', 'left') for sg in (-1, 1)]; top = (lambda s: horn * np.max([np.exp(-((s - c) / .42) ** 2) for c in cs], 0) + .03 * np.sin(s * 2.3 + seed)) if horn else (lambda s: .035 * np.sin(s * 1.9 + seed) + .02 * np.sin(s * 4.3))
    notch, sk = [], []; 
    if stair: n0, blk = ext_stair(b, p, stair, h0, mat=mat, sgn=1 if r.random() < .5 else -1); notch.append((n0[0], n0[1], par + .02)); sk.append(blk)
    ops, late = [], []
    for sd in ('front', 'right', 'back', 'left'): o, l = facade(b, p, sd, 0, h0, mat, bat, lit, True, door_u if sd == 'front' else None, skip=sk if sd == stair else ()); ops += o; late += l
    gz = min(float(np.min(g(*p.C(np.linspace(0, p.L, 24)).T))), 0.); b.add(A.shell(p, gz - .9, h0 + par, .30, ops, mat, bat, top=top, notch=notch, coping=.045)); b.add(A.slab(p, h0, .06, mat)).add(A.slab(p, .015, .2, 'adobe_dark', .1)); fit(b, p, late, mat, bat, dmat=r.choice(['wood_dark', 'wood_dark', 'copper', 'wood']), dopen=dopen, wood=trimw); trims(b, p, h0, bat, mat, int(r.integers(1, 4)), r.random() < .75, ops=ops)
    if crown: 
        for sd in ('front', 'right', 'back', 'left'):
            if sd != stair: L = p.width(sd) - .1; b.add(A.fix(p, p.at(sd), h0 + par - .02, K.crenel(L, .42, .42, .26, .26, crown, mat).move(0, .16, 0), bat))
    skirt = [(q['s'] - q['w'] / 2 - .3, q['s'] + q['w'] / 2 + .3) for q in ops if q['z'] == 0] + sk; b.add(A.apron(p, T, x0, y0, yaw, zf, seed=seed, skip=skirt)); z = h0; cw, cd, cx, cy = w, d, 0., 0.; free = [(-w / 2 + .5, w / 2 - .5, -d / 2 + .5, d / 2 - .5, h0 + .03)]
    for k in range(1, nx):
        fw, fd = (r.uniform(.90, .97), r.uniform(.90, .97)) if tower else (r.uniform(.56, .74), r.uniform(.62, .88)); pw, pd = cw, cd; cw, cd = max(cw * fw, 2.3), max(cd * fd, 2.3); sx = r.choice([-1, 1]) if not tower else 0; ox, oy = cx, cy; cx += sx * (pw - cw) / 2 * .93; cy += (pd - cd) / 2 * (.93 if not tower else 0); q = A.rrect(cw, cd, rr * .9); hk = floors[k]; m2 = mat if r.random() < .7 else pal; o2, l2 = [], []
        for sd in ('front', 'right', 'back', 'left'): o, l = facade(b, q, sd, 0., hk, m2, bat, lit, None, (-sx * cw * .28 if not tower else None) if sd == 'front' and not (bay_on and k == nx - 1) else None); o2 += o; l2 += l
        if bay_on and k == nx - 1: o2 = [o for o in o2 if not (q.side['front'][0] <= o['s'] <= q.side['front'][1])]; l2 = [l for l in l2 if not (q.side['front'][0] <= l[1] <= q.side['front'][1])]; o2.append(dict(s=q.at('front'), z=.75, w=1.1, h=1.2, kind='rect'))
        sub = Bld(seed * 7 + k, None); sub.nw, sub.nd, sub.nl = b.nw, b.nd, b.nl; sub.add(A.shell(q, -.12, hk + par, .28, o2, m2, bat, top=(lambda s: .03 * np.sin(s * 2.1 + seed)), coping=.045)).add(A.slab(q, hk, .06, m2)).add(A.slab(q, .02, .2, 'adobe_dark', .1)); fit(sub, q, l2, m2, bat, dmat=r.choice(['wood_dark', 'copper', 'wood']), wood=trimw); trims(sub, q, hk, bat, m2, int(r.integers(1, 3)), r.random() < .7, ops=o2)
        if bay_on and k == nx - 1: bay(sub, q, q.at('front'), .62, min(1.9, cw * .55), 1.75, bat, trimw)
        if crown and k == nx - 1:
            for sd in ('front', 'right', 'back', 'left'): sub.add(A.fix(q, q.at(sd), hk + par - .02, K.crenel(q.width(sd) - .1, .40, .40, .25, .24, crown, m2).move(0, .15, 0), bat))
        for m in sub.m: b.add(m, cx, cy, z)
        for e in sub.parts:
            e = dict(e); e['pos'] = (e['pos'][0] + cx, e['pos'][1] + cy, e['pos'][2] + z)
            if e.get('movable'): mv = dict(e['movable']); a = mv['axis_pos']; mv['axis_pos'] = (a[0] + cx, a[1] + cy, a[2] + z); e['movable'] = mv
            if e.get('interact'): a = e['interact']['pos']; e['interact'] = dict(e['interact'], pos=(a[0] + cx, a[1] + cy, a[2] + z))
            b.parts.append(e)
        b.nw, b.nd, b.nl = sub.nw, sub.nd, sub.nl
        if not tower:  # 残った下の屋上（下の階の屋上のうち上の階に覆われない所）
            fx = (ox - pw / 2 + .5, cx - cw / 2 - .15) if sx > 0 else (cx + cw / 2 + .15, ox + pw / 2 - .5); free.append((fx[0], fx[1], oy - pd / 2 + .5, oy + pd / 2 - .5, z + .03)); free.append((ox - pw / 2 + .5, ox + pw / 2 - .5, oy - pd / 2 + .4, cy - cd / 2 - .15, z + .03))
        z += hk
    free = free[1:] if nx > 1 else free; topz = z + par
    if roof == 'dome': R = min(cw, cd) * .40; m, H = small_dome(R, r.choice(['plaster', 'plaster', 'tile_turq', 'adobe_pale', 'plaster_rose'])); b.add(K.cyl(R * 1.06, par + .15, 30, mat=mat).move(cx, cy, z - .05)); b.add(m, cx, cy, z + par + .05); topz = z + par + H + R * .55; 
    elif roof == 'domes':
        R = min(cw / 2, cd) * .40
        for sx in (-1, 1): m, H = small_dome(R, 'plaster' if mat != 'plaster' else 'plaster_sky', 'hemi', False, 'gold' if sx > 0 else None); b.add(K.cyl(R * 1.05, par, 28, mat=mat).move(cx + sx * cw * .24, cy, z - .03)); b.add(m, cx + sx * cw * .24, cy, z + par * .8)
        topz = z + par + R * 1.2
    elif roof == 'vault': b.add(vault(cw - .62, cd - .6, min(1.35, cw * .36), mat), cx, cy, z + .15); topz = z + max(par, .15 + min(1.35, cw * .36))
    elif roof == 'badgir':
        bw = 1.45; bh = 2.0; bx = cx + r.choice([-1, 1]) * (cw / 2 - bw * .75); by = cy + cd / 2 - bw * .75; b.add(K.box(bw * .92, bw * .92, par + 1.0, .05, mat).move(bx, by, z - .1)).add(K.badgir(bw, bh, mat), bx, by, z + par + .85); topz = z + par + .85 + bh + .2; free.append((cx - cw / 2 + .5, cx + cw / 2 - .5, cy - cd / 2 + .5, by - bw * .7, z + .03))
    else: free.append((cx - cw / 2 + .5, cx + cw / 2 - .5, cy - cd / 2 + .5, cy + cd / 2 - .5, z + .03))
    b.anch = [f for f in free if f[1] - f[0] > .7 and f[3] - f[2] > .7]; b.topz = topz; b.fp = (w, d); return b
