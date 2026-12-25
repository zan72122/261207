"""小区画 b: 隊商の野営。水路の終わりの水槽を起点に、焚き火を囲む輪と天幕の並びを規則で置く"""
from zones.z2_west.common import *
from zones.z2_west.a_shore import st, sd, bank, lv, wat, BS, SS, bc, BL
tilt = lambda x, y: max(abs(H(x + 3, y) - H(x - 3, y)), abs(H(x, y + 3) - H(x, y - 3))) / 6
MX, MY = [float(q) for q in TR.bearing(-22.0, 186)]; FX, FY = [float(q) for q in TR.bearing(-21.2, 172)]; YM = face(MX, MY, 8, -50)
P('cistern', Q.basin(1.9, .62, 7), 'water', parts=[dict(name='water', type='water', pos=(0, 0, .4), size=(3.4, 3.4, .1))]); P('trough', Q.trough(), 'water'); k = min(((tilt(FX - u, FY + v) + r.random() * .01, FX - u, FY + v) for u in range(10, 17) for v in range(-14, -5))); CX, CY = k[1:]; Ez = float(max(H(CX + 1.9 * math.cos(a), CY + 1.9 * math.sin(a)) for a in np.arange(8) * .785)) + .55; Z.put('cistern', CX, CY, z=Ez - .62); Z.block(CX, CY, 3.2)
def world_ropes(x, y, z, yaw, pins, k=0, reach=1.5):
    """天幕の張り綱と杭: 地面の高さに合わせて1本ずつ張る"""
    f = loc(x, y, yaw)
    for px, py, pz, ox, oy in pins:
        L = reach * r.uniform(.9, 1.15) * (pz / .75) ** .5; a = f(px, py); b = f(px + ox * L, py + oy * L); g = H(*b); A = np.array([a[0], a[1], z + pz]); B = np.array([b[0], b[1], g + .10]); world('ropes', Q.rope(A, B, .03, .013)); u = (B - A)[:2]; u /= np.linalg.norm(u) + 1e-6; world('stakes', Q.tube([(B[0] + u[0] * .10, B[1] + u[1] * .10, g + .24), (B[0] - u[0] * .16, B[1] - u[1] * .16, g - .35)], [.034, .016], 6, 'wood_dark'))
TENTS = {}; EN = []  # EN: 天幕の入口の前
for n, a in dict(tent_a=dict(w=8.4, d=6.2, h=1.35, lift=1.05, var=0), tent_b=dict(w=7.2, d=5.4, h=1.45, lift=.9, cols=('cloth_black', 'cloth_red', 'cloth_red', 'cloth_black', 'cloth_cream'), band=3, var=1, sides=(1, 0), patch=True), tent_c=dict(w=9.6, d=6.0, h=1.25, lift=1.15, cols=('cloth_red', 'cloth_black'), band=5, var=2, sides=(0, 1)), tent_s=dict(w=5.4, d=4.6, h=1.3, lift=.8, cols=('cloth_black', 'cloth_red', 'cloth_saffron', 'cloth_red'), band=3, var=1)).items():
    m, pins, _ = Q.tent(seed=SEED, **a); P(n, m, 'house', parts=[dict(name='entry', type='door', pos=(0, -a['d'] / 2, .9), size=(a['w'] * .5, .3, 1.7), interact=dict(pos=(0, -a['d'] / 2 - .8, 1.), action='open'))]); TENTS[n] = (pins, a['w'], a['d'])
def interior(x, y, z, yaw, w, d, rich=0):
    """幕の中: 敷物・座布団・箱・吊り灯籠・荷"""
    f = loc(x, y, yaw); n = 2 + rich
    for k in range(n): rug(*f((k - (n - 1) / 2) * w * .8 / n, r.uniform(-.1, .1) * d), w * .74 / n, d * .56, yaw + r.uniform(-5, 5), ('carpet', 'cloth_red', 'carpet', 'cloth_teal')[k % 4])
    for k in range(4 + rich * 2): u, v = r.uniform(-.38, .38) * w, r.uniform(-.05, .30) * d; Z.put(CUSH[int(r.integers(4))], *f(u, v), z=H(*f(u, v)) + .06, yaw=r.uniform(0, 360))
    for u, v, q, a in ((-.36, .34, 'chest0', 8), (-.22, .36, 'chest1', -5), (.30, .36, 'cargo_in', 0), (.40, .1, POT[1], 0), (.42, .0, POT[2], 0)): put(q, *f(u * w, v * d), yaw + a, foot=.3)
    Z.put('hanglamp', *f((16 / 47 - .5) * w + .22, -.02 * d), z=z + 1.55, yaw=r.uniform(0, 360))
def hem(f, w, d, yaw, h, n):
    """天幕の裏の裾に寄った砂と、裾を押さえる石"""
    for k in range(n): u = ((k + .5) / n - .5) * w * .94 + r.uniform(-.3, .3); p = f(u, d / 2 + .35); heap(*p, w / n * .72, r.uniform(1.2, 1.6), r.uniform(*h), yaw)
    for u in np.arange(-w / 2 + .3, w / 2, .8): Z.put(STONE[int(r.integers(4))], *f(u + r.uniform(-.25, .25), d / 2 + r.uniform(.18, .55)), yaw=r.uniform(0, 360), scale=r.uniform(.8, 1.7), sink=.05)
P('chest0', Q.chest(), 'prop', parts=[dict(name='lid', type='prop', pos=(0, 0, .58), size=(.9, .5, .16), movable=dict(kind='hinge', axis_pos=(0, .25, .5), axis_dir=(1, 0, 0), angle_deg=70), interact=dict(pos=(0, -.7, .5), action='open'))]); P('chest1', Q.chest(.7, .42, .4, 'wood_dark', 'iron'), 'prop'); P('cargo_in', Q.cargo(5, 2, 1, 2), 'prop'); P('hanglamp', K.lantern(.42).move(0, 0, 0) + Q.tube([(0, 0, .42), (-.02, 0, .62), (-.20, 0, .66)], .008, 4, 'iron'), 'lamp', parts=[dict(name='glow', type='lamp', pos=(0, 0, .16), size=(.14, .14, .2), interact=dict(pos=(0, 0, 0), action='light'))]); [P(f'cargo{k}', Q.cargo(30 + k, 4 - k % 2, 2 + k % 2, 3), 'prop') for k in range(2)]
# --- 目玉: 主天幕（二つの峰・前の張り出し・飾り布・幟）
def main_tent():
    w, d, h = 15.0, 9.0, 1.85; m, pins, G = Q.tent(w, d, h, SEED, 1.5, ('cloth_black', 'cloth_red', 'cloth_red', 'cloth_black', 'cloth_saffron'), 2, True, (1, 1), 2, True); o = [m]; fr = G[:, 0]; pins = list(pins)
    porch = K.cloth('awning', 6.4, 3.4, 1.5, 'cloth_red', .02, 0); top = float(fr[24, 2]) - .02; o.append(Q.stripe(porch, 4, ('cloth_cream', 'cloth_red'), 40).warp(lambda P: np.c_[P[:, 0], P[:, 1] - d / 2 + .1, P[:, 2] * .55 + top])); e = np.stack([np.linspace(-3.2, 3.2, 30), np.full(30, -d / 2 + .1 - 3.4), top - .165 - .32 * np.abs(np.sin(np.linspace(0, np.pi, 30))) * .8], -1); o.append(Q.valance(e, (0, -1), cols=('cloth_teal', 'cloth_saffron', 'cloth_cream')))
    for g in (-1, 1): q = (g * 3.2, -d / 2 - 3.3, top - .165); o += [Q.tube([(q[0], q[1], -.6), (q[0], q[1], q[2] + .5)], .065, 9, 'wood_dark'), K.moon_finial(.7).move(q[0], q[1], q[2] + .45), K.cloth('curtain', 1.3, 1.3, top - .35, 'cloth_rose', .014, 1 + (g > 0)).move(g * 2.7, -d / 2 - .02, top - .08), K.cloth('banner', .9, .7, 2.2, ('cloth_teal', 'cloth_violet')[g > 0], .014, 0).scale(1, -1, 1).move(g * 6.4, -d / 2 - .1, float(fr[24 + g * 19, 2]) - .05)]; pins.append((q[0], q[1], q[2], g * .6, -1.))
    for i in (16, 31): q = G[i, 24]; o += [K.moon_finial(1.15).move(q[0], q[1], q[2] + .55), Q.join([Q.tube(np.stack([q + [.34 * math.cos(a), .34 * math.sin(a), -.38], q + [.36 * math.cos(a), .36 * math.sin(a), -.72]]), [.02, .035], 5, 'cloth_saffron') for a in np.arange(12) * .5236])]
    ridge = np.stack([G[i, 24] for i in range(16, 32)]) + [0, 0, .06]; o.append(Q.tube(ridge, .05, 7, 'cloth_saffron')); [o.append(K.rock(.055, 1, 1, 0, 1, 'gold').move(*(q + [0, 0, .07]))) for q in ridge[1:-1:2]]
    for k, a in enumerate(np.linspace(-6.2, 6.2, 9)): z = float(np.interp(a, fr[:, 0], fr[:, 2])); o.append(K.lantern(.36).move(a, -d / 2 - .06, z - .66) + Q.tube([(a, -d / 2 - .06, z - .3), (a, -d / 2 - .04, z)], .006, 4, 'iron'))
    # 裏の幕: 柱の間が風でふくらみ、綱を6本足す
    bk = G[:, 47]; px = bk[[0, 15, 32, 47], 0]; pins += [(*bk[i], 0, 1.) for i in (5, 10, 21, 26, 37, 42)]
    def sag(P): zt = np.interp(P[:, 0], bk[:, 0], bk[:, 2]); t = np.interp(P[:, 0], px, [0, 1, 2, 3]) % 1; v = np.clip(P[:, 2] / zt, 0, 1); k = (np.abs(P[:, 1] - d / 2) < .30) & (P[:, 2] < zt - .03); return np.c_[P[:, 0], P[:, 1] + k * np.sin(np.pi * t) * (.34 * np.sin(np.pi * v) + .07 * np.sin(P[:, 0] * 5 + v * 3) * v * (1 - v) * 4), P[:, 2]]
    return K.join([m.warp(sag)] + o[1:]), pins, w, d
m, pins, mw, md = main_tent(); P('tent_main', m, 'building', parts=[dict(name='entry', type='door', pos=(0, -md / 2, 1.2), size=(5, .4, 2.3), interact=dict(pos=(0, -md / 2 - 1, 1.2), action='open'))] + [dict(name=f'lamp{k}', type='lamp', pos=(a, -md / 2 - .06, 1.9), size=(.2, .2, .36), interact=dict(pos=(a, -md / 2 - .8, 1.7), action='light')) for k, a in enumerate(np.linspace(-6.2, 6.2, 9))])
fm = loc(MX, MY, YM); mz = float(np.mean([H(*fm(u, v)) for u in np.linspace(-mw / 2, mw / 2, 7) for v in np.linspace(-md / 2 - 2, md / 2, 6)])) + .08; Z.put('tent_main', MX, MY, z=mz, yaw=YM); world_ropes(MX, MY, mz, YM, pins, 0, 1.9); Z.block(MX, MY, 9.5); interior(MX, MY, mz, YM, mw, md, 2); rug(*fm(0, -md / 2 - 1.7), 4.6, 2.6, YM, 'carpet'); hem(fm, mw, md, YM, (.24, .50), 4); EN.append(fm(0, -md / 2 - 3.4)); Z.mark('landmark', 'b/縞の主天幕', MX, MY, mz + 2.4, 11, '二つの峰・金の月・張り出し・幟')
P('divan', Q.box(2.6, .9, .34, .05, 'cloth_red') + Q.box(2.7, .12, .7, .05, 'carpet').move(0, .42, 0) + sum([Q.bolster(.8, .13, m).move(x, .25, .34) for x, m in ((-.8, 'cloth_teal'), (0, 'cloth_saffron'), (.8, 'cloth_violet'))], K.Mesh()), 'prop'); put('divan', *fm(0, 1.8), YM, foot=.4); zt = H(*fm(-.2, .2)); Z.put('tray', *fm(-.2, .2), z=zt + .07); man('sit_b', *fm(.7, .7), *fm(-.2, -3))
for g, k in ((-1, 0), (1, 1)): u = fm(g * 5.2, -md / 2 - 3.2); put(FLAG[k], *u, 196); u = fm(g * 4.4, -md / 2 - 2.4); small('b', '主天幕の灯籠', LAMP, *u, YM); small('b', '主天幕の大壺', POT[2 + (g > 0)], *fm(g * 3.9, -md / 2 - .9))
# --- 天幕の輪: 焚き火のまわりを角度で割り、斜度と間隔で選ぶ
CL = [(MX, MY, 10.5)]; NT = 0; names = ['tent_a', 'tent_c', 'tent_b', 'tent_s', 'tent_a', 'tent_b', 'tent_c', 'tent_s']
def tent_at(x, y, n, yaw):
    pins, w, d = TENTS[n]; f = loc(x, y, yaw); z = float(np.mean([H(*f(u, v)) for u in np.linspace(-w / 2, w / 2, 5) for v in np.linspace(-d / 2, d / 2, 5)])) + .04; Z.put(n, x, y, z=z, yaw=yaw, tint=tuple(np.clip(1 + r.normal(0, .05, 3), .85, 1.15))); world_ropes(x, y, z, yaw, pins, NT); interior(x, y, z, yaw, w, d); Z.block(x, y, w * .62); CL.append((x, y, w * .75)); hem(f, w, d, yaw, (.12, .30), 2); EN.append(f(0, -d / 2 - 1.5)); u = f(w * .5 + .9, -d / 2 - .8); put(FLAG[(NT + 1) % 3], *u, 196 + r.uniform(-9, 9), scale=r.uniform(.8, 1.)); return f, w, d, z
cand = []
for _ in range(1500):
    a, q = r.uniform(0, 2 * np.pi), r.uniform(13, 36); x, y = FX + q * math.cos(a) * 1.15, FY + q * math.sin(a) * .8
    if y < 78 or x > -33 or tilt(x, y) > .16 or math.hypot(x - CX, y - CY) < 9: continue
    az = math.degrees(math.atan2(x - 3, y + 61)); v = bool(TR.visible(x, y, H(x, y) + 1.6)[0]); blockF = abs((az + 21.6)) < 5.2 and y < MY; cand.append((v * 1.2 - abs(q - 19) * .05 - tilt(x, y) * 4 - 3. * blockF + r.random() * .4 + (.6 if -33 < az < -18.5 else 0), x, y))
for c, x, y in sorted(cand, reverse=True):
    if NT >= 7: break
    n = names[NT]; w = TENTS[n][1]
    if any(math.hypot(x - a, y - b) < q + w * .72 for a, b, q in CL): continue
    aim = (.55 * FX + .45 * 3, .55 * FY + .45 * -61) if y > 90 else (FX, FY); f, w, d, z = tent_at(x, y, n, face(x, y, *aim) + r.uniform(-12, 12)); NT += 1; Z.mark('mid', f'b/縞の天幕{NT}', x, y, z + 1.4, 7)
    u = f(-w * .5 - .9, -d * .2); put(f'cargo{NT % 2}', *u, face(x, y, FX, FY) + 90, foot=.7); Z.block(*u, 1.8); [Z.put(POT[int(r.integers(4))], *f(w * .5 + r.uniform(.3, 1.4), r.uniform(-1, 1.6)), yaw=r.uniform(0, 360), scale=r.uniform(.7, 1.)) for _ in range(3)]
# 天幕に寄せた吹きだまりと継ぎはぎ
x, y, q = CL[1]; dune(x - 2.4, y + 3.4, 4.8, 3.2, .62); Z.mark('trace', 'b/天幕の裾の吹きだまり', x - 2.2, y + 3.2, None, 4); x, y, q = CL[3]; Z.mark('trace', 'b/色違いの布で継いだ天幕', x, y, H(x, y) + 2, 6)
# --- 焚き火の輪（物語）
P('fire', Q.firering(1), 'lamp', parts=[dict(name='flame', type='lamp', pos=(0, 0, .3), size=(.4, .4, .5), interact=dict(pos=(1, 0, .5), action='light'))]); P('tripod', Q.tripod(), 'prop'); put('fire', FX, FY); put('tripod', FX, FY); Z.block(FX, FY, 5.5); P('lute', Q.lute(), 'prop'); P('drum', Q.drum(), 'prop')
seat = [('sit_a', 100), ('sit_b', 148), ('sit_c', 200), ('sit_a', 250), ('sit_c', 338), ('sit_b', 32)]
for k, (n, a) in enumerate(seat): a = math.radians(a + r.uniform(-6, 6)); x, y = FX + 2.7 * math.cos(a), FY + 2.7 * math.sin(a); rug(FX + 2.85 * math.cos(a), FY + 2.85 * math.sin(a), 1.7, 1.25, deg(a) + 90, ('carpet', 'cloth_teal', 'cloth_red')[k % 3]); man(n, x, y, FX, FY, z=H(x, y) + .05, tint=tuple(np.clip(1 + r.normal(0, .10, 3), .7, 1.25)))
a = math.radians(100); x, y = FX + 2.35 * math.cos(a), FY + 2.35 * math.sin(a); Z.put('lute', x, y, z=H(x, y) + .47, rot=(64, 62, deg(a) - 64)); Z.mark('small', 'b/弾かれるリュート', x, y, H(x, y) + .5, 2); a = math.radians(250); small('b', '太鼓', 'drum', FX + 2.2 * math.cos(a), FY + 2.2 * math.sin(a)); man('child', FX + 1.9, FY - 2.6, FX - .2, FY + 2.7); man('child_pt', FX + 2.7, FY - 2.1, FX - .2, FY + 2.7); Z.mark('story', 'b/焚き火を囲む歌の輪', FX, FY, None, 6, 'リュートと太鼓、聞きほれる子ども、湯気の鍋'); small('b', '茶盆', 'tray', FX - 1.7, FY + .9); small('b', '三脚の鍋', 'tripod', FX + 6.2, FY + 3.4)
# --- らくだの休み場・水場
a0 = math.atan2(FY - CY, FX - CX)
for k, a in enumerate((a0 + .9, a0 - 1.0)): x, y = CX + 4.1 * math.cos(a), CY + 4.1 * math.sin(a); put('trough', x, y, deg(a) + 90, foot=.8); world('ropes', Q.tube([(CX + 1.9 * math.cos(a), CY + 1.9 * math.sin(a), Ez - .15), (CX + 3.0 * math.cos(a), CY + 3.0 * math.sin(a), Ez - .16), (x, y, H(x, y) + .5)], .07, 7, 'wood')); sg = -1; yw = deg(a) + 90 + (0 if sg > 0 else 180); dx, dy = loc(x, y, deg(a) + 90)(.3, 2.22 * sg); beast('drink', dx, dy, yw, z=H(dx, dy) - .05, rot=(-8.5, 0, yw))
Z.mark('mid', 'b/石積みの水槽と水桶', CX, CY, Ez, 5); x, y = CX + 4.3 * math.cos(a0 - .05), CY + 4.3 * math.sin(a0 - .05); beast('calf', x + 1.2, y + .6, face(x + 1.2, y + .6, x, y)); small('b', '子らくだの桶', BUCKET, x + .35, y + .2); man('child', x - .55, y - .5, x + .8, y + .4); Z.mark('story', 'b/子らくだに水をやる子', x, y, None, 3.5)
best = max(((-tilt(x, y) * 8 + 2. * bool(TR.visible(x, y, H(x, y) + 1)[0]) - .02 * math.hypot(x - FX, y - FY) + r.random() * .3, x, y) for x, y in zip(r.uniform(-104, -36, 500), r.uniform(82, 136, 500)) if all(math.hypot(x - a, y - b) > q + 6.5 for a, b, q in CL) and math.hypot(x - FX, y - FY) > 12 and math.hypot(x - CX, y - CY) > 9 and TR.shore(x, y) > 6)); hx, hy = best[1:]; Z.mark('mid', 'b/らくだの休み場', hx, hy, None, 8)
for k, n in enumerate(['sit', 'sit_l', 'dark', 'sit', 'stand', 'sit_l']): a = k * 1.047 + r.uniform(-.2, .2); beast(n, hx + 4.0 * math.cos(a), hy + 3.6 * math.sin(a), deg(a) + 90 + r.uniform(-30, 30), scale=r.uniform(.93, 1.05), tint=tuple(np.clip(1 + r.normal(0, .05, 3), .85, 1.15)))
P('saddle', Q.saddle(), 'prop'); P('saddle2', Q.saddle('cloth_teal'), 'prop'); P('skins', sum([Q.beam([.8 * math.cos(a), .8 * math.sin(a), -.2], [0, 0, 1.9], .06, .06, 'wood') for a in (.5, 2.6, 4.7)], K.Mesh()) + sum([Q.waterskin(.8, m).move(.30 * math.cos(a), .30 * math.sin(a), 1.25) + Q.rope((.30 * math.cos(a), .30 * math.sin(a), 1.25), (.02, 0, 1.75), 0, .01, 3) for a, m in ((1.5, 'wood_dark'), (3.6, 'camel'), (5.7, 'wood'))], K.Mesh()), 'prop'); P('hay', Q.join([Q.blob([('ell', (0, 0, .28), (.55, .42, .32))], .05, .06, 'grass_dry', lambda p, d: np.maximum(d + .02 * np.sin(p[..., 0] * 40) * np.sin(p[..., 1] * 33), -p[..., 2]))] + [K.tuft(.5, k, 20, .9, 'grass_dry', .009).move(.3 * math.cos(k), .25 * math.sin(k), .25) for k in range(6)]), 'prop')
for k in range(5): a = k * 1.25 + .4; small('b', 'らくだの鞍', ('saddle', 'saddle2')[k % 2], hx + 1.4 * math.cos(a), hy + 1.2 * math.sin(a), r.uniform(0, 360))
small('b', '干し草', 'hay', hx + .2, hy - .1); small('b', '三又に吊った水袋', 'skins', hx + 6.4, hy - 2.2); small('b', '三又に吊った水袋', 'skins', FX - 6.0, FY - 2.4, 40); man('bask_w', hx + 2.3, hy + 1.25, hx, hy); man('stand_g', *fm(4.2, -md / 2 - 4.4), 3, -61)
# --- 荷の山・織り機・物干し・鷹・炊事場
P('loom', Q.loom(), 'prop'); P('falcon', Q.perch_falcon(), 'prop'); P('kitchen', Q.stripe(K.cloth('awning', 3.4, 2.6, 1., 'cloth_stripe', .014, 2), 5, ('cloth_cream', 'cloth_red'), 40).move(0, 1.3, 2.62) + sum([Q.tube([(x, y, -.6), (x, y, z)], .045, 7, 'wood') for x in (-1.68, 1.68) for y, z in ((1.3, 2.72), (-1.28, 2.42))], K.Mesh()) + K.box(1.8, .6, .7, .05, 'adobe').move(0, .7, 0) + sum([K.cyl(.17, .06, 16, mat='shade').move(x, .7, .68) + K.pot(.34, 4 + int(x * 5), 'copper').move(x, .7, .70) for x in (-.5, .4)], K.Mesh()) + K.pane(.4, .3, 'arch', .03, 'flame').move(-.4, .385, .12), 'shop', parts=[dict(name='stove', type='lamp', pos=(-.4, .38, .27), size=(.4, .1, .3), interact=dict(pos=(-.4, -.5, .8), action='light'))])
rs = np.random.default_rng(SEED + 5); spots = []
def roomy(x, y, R, gap): return TR.shore(x, y) > 5 and tilt(x, y) < .17 and all(math.hypot(x - a, y - b) > R + 1.9 + gap for a, b in BEAST) and all(math.hypot(x - a, y - b) > q * .85 + R for a, b, q in CL) and all(math.hypot(x - a, y - b) > R + 3.2 for a, b in spots) and math.hypot(x - hx, y - hy) > R + 2.6 and math.hypot(x - CX, y - CY) > R + 5.6 and math.hypot(x - FX, y - FY) > R + 4.4
for (u, v), R in (((-49.7, 102.2), 2.2), ((-56.5, 90.1), 1.6)): spots.append(min(((x, y) for x in np.arange(u - 16, u + 16.1, .5) for y in np.arange(v - 14, v + 14.1, .5) if roomy(x, y, R, 2.2)), key=lambda p: math.hypot(p[0] - u, p[1] - v)))  # 炊事場と織り機は焚き火の手前。らくだ・天幕・水槽から離れた最寄りの空き地
for _ in range(4000):
    if len(spots) >= 10: break
    a, q = rs.uniform(0, 6.283), rs.uniform(7.5, 19); x, y = FX + q * math.cos(a) * 1.2, FY + q * math.sin(a) * .85
    if Z.free(np.array([x]), np.array([y]))[0] and roomy(x, y, 1.3, 1.): spots.append((x, y))
spots = [spots[2], *spots[:2], *spots[3:]]; print('荷など', np.round(spots, 1).tolist(), '空き', [bool(Z.free(np.array([x]), np.array([y]))[0]) for x, y in spots])
jobs = [('cargo0', '荷の山'), ('kitchen', '炊事場の日よけ'), ('loom', '敷物の織り機'), (RACK[0], '干した敷物'), ('cargo1', '荷の山'), ('falcon', 'とまり木の鷹'), (RACK[1], '干した敷物'), ('cargo0', '荷の山'), ('hay', '干し草'), ('drymat', '干し果物のござ')]
for (x, y), (n, jp) in zip(spots, jobs):
    yw = face(x, y, FX, FY) + r.uniform(-20, 20); z = Z.put(n, x, y, yaw=yw, foot=.6 if n != 'kitchen' else 1.4); Z.block(x, y, 2.6); Z.mark('mid' if n in ('kitchen', 'loom', 'cargo0') else 'small', 'b/' + jp, x, y, z + .8, 4 if n != 'kitchen' else 5); f = loc(x, y, yw)
    for _ in range(3): u, v = r.uniform(-2.2, 2.2), -r.uniform(1.4, 2.4); u += (1.5 if u > 0 else -1.5) * (n == 'loom' and abs(u) < 1.2); q = r.random(); small('b', '籠' if q < .4 else '壺' if q < .8 else '座布団', BASK[int(r.integers(3))] if q < .4 else POT[int(r.integers(4))] if q < .8 else CUSH[int(r.integers(4))], *f(u, v), r.uniform(0, 360))
    if n == 'loom': man('sit_b', *f(0, -1.25), x, y)
    if n == 'cargo0': man('look_w', *f(1.6, -2.0), x, y); man('bask_w', *f(-.8, -1.9), *f(2, -2)); Z.mark('small', 'b/荷を数える商人', *f(1.6, -2.), z + 1, 3)
    if n == 'kitchen': man('gate_m', *f(.1, .0), *f(.1, 1.2)); small('b', '粉挽きの籠', BASK[1], *f(1.2, -.2))
# --- 痕跡: 古い焚き火の跡、足跡、轍
P('oldfire', Q.firering(4, False), None)
of = [(FX + q * math.cos(a), FY + q * math.sin(a)) for q in (11, 13, 15) for a in np.arange(0, 6.2, .3)]; of = [p for p in of if Z.free(np.array([p[0]]), np.array([p[1]]))[0] and math.hypot(p[0] + 66.7, p[1] - 111.5) > 14.5]
for k in range(3): x, y = of[(k * len(of)) // 3]; put('oldfire', x, y, k * 50); k == 0 and Z.mark('trace', 'b/古い焚き火の跡', x, y, None, 3)
Z.mark('trace', 'b/らくだの足跡の列', (hx + CX) / 2, (hy + CY) / 2, None, 5)
# 流れの水場: 野営のらくだが岸に並んで飲む（前足と後足を地面に置き、口先が水面に届く立ち位置を探す）
def stand(s, q, e, sc, jit, tz, fine=False):
    """流れの芯の s から q 離れ、水へ向く。戻り値 (悪さ, 位置, z, 傾き, 向き, 口先の z, 口先の川底)。e=後足を砂に沈めて頭を上げる角度"""
    n = np.array([sd(s)[1], -sd(s)[0]]); a = math.atan2(-n[1], -n[0]) + math.radians(jit); u = np.array([math.cos(a), math.sin(a)]); o = st(s) + n * q; gf, gh = tz(*(o + u * .55 * sc)), tz(*(o - u * .62 * sc)); t = math.atan2(gh - gf, 1.17 * sc) - math.radians(e); z = gf + .55 * sc * math.tan(t) - .03; mz = z - 1.97 * sc * math.sin(t) + .10 * sc * math.cos(t); m = o + u * sc * (1.97 * math.cos(t) + .10 * math.sin(t)); w = tz(*m); g = lv(s); dry = 2. * (not wat(*(m - u * .12))) if fine else 4. * max(0, w - g + .06)
    return abs(mz + .02 - g) + dry + 2. * max(0, g - .12 - gf) + .012 * e + 1.5 * max(0, abs(t) - .22), tuple(o), z, deg(t), deg(a) + 90, mz, w
tz1 = lambda x, y: float(T.height(np.array([x]), np.array([y]))[0]); cd = sorted((stand(s, q, e, 1., 0., H)[0], s, q, e) for s in np.arange(BS + 4.6, SS[-1] - .5, .4) for q in np.arange(1., 5.5, .15) for e in (0, 3, 6)); sp = []
for c in cd:
    if len(sp) < 3 and all(abs(c[1] - q[1]) > 2.5 for q in sp): sp.append(c)
drink = []
for k, (_, s, q, e) in enumerate(sp): sc, jit = (1.0, .95, 1.04)[k], (5, -6, 3)[k]; e, o, z, t, yw, mz, w = min(stand(s, q + dq, e + de, sc, jit, tz1, True) for dq in np.arange(-.7, .71, .1) for de in (-3, 0, 3, 6)); print('水を飲むらくだ', np.round(o, 1), '口先 z', round(mz, 2), '水面', round(lv(s), 2), '川底', round(w, 2), '傾き', round(t)); drink += [o, st(s) * .5 + np.array(o) * .5]; beast('drink', *o, yw, z=z, rot=(t, 0, yw), scale=sc, tint=tuple(np.clip(1 + r.normal(0, .06, 3), .8, 1.15)))
for n in (*REED, *BUSH): Z.place[n] = [x for x in Z.place[n] if all(math.hypot(x[0] - q[0], x[1] - q[1]) > 2.3 for q in drink)]  # 口もとの葦はどける
wh = float(np.mean([q[1] for q in sp])); s = next(s for s in np.arange(wh - 1.3, wh + 9, .2) if all(abs(s - q[1]) > 1.7 for q in sp)); p = st(s) + np.array([sd(s)[1], -sd(s)[0]]) * (bank(s, -1, .12) + 2.6); beast('stand', *p, face(*p, *st(s)) + 14)
nb = np.array([sd(BS)[1], -sd(BS)[0]]); p = st(wh) + np.array([sd(wh)[1], -sd(wh)[0]]) * (bank(wh, -1, .12) + 4.8); man('stand_g', *p, *st(wh)); Z.mark('mid', 'b/流れの水場に並ぶらくだ', *p, None, 8); q = bc + nb * (BL / 2 + 5); Z.mark('trace', 'b/石橋から野営へ続く踏み道', *q, None, 5); man('jug_w', *(q + [1.0, .3]), FX, FY)
# 踏み道: 天幕と荷をよける最短路。橋・焚き火・天幕の入口・水槽・らくだの休み場を結ぶ
OB += [(x, y, q * .62) for x, y, q in CL] + [(CX, CY, 2.7), (FX, FY, 3.9), (hx, hy, 3.2)] + [(x, y, 2.4) for x, y in spots]
hub = np.array([FX + 1.5, FY - 5.2]); bn = bc + nb * (BL / 2 + .6); walk(bn, hub, 'many', 1.9, 1.); walk(hub, (CX + 3.4, CY), 'many', 1.6, .8); walk((hx, hy - 4.6), (CX + 3.6, CY + 2.2), 'camel', 2., .5, lanes=2); walk(p, bn + nb * 4, 'camel', 1.6, .35, lanes=2); [walk((FX + 4.4 * math.cos(q), FY + 4.4 * math.sin(q)), e, 'many', 1.9 if k == 0 else 1.3, 1. if k == 0 else .75) for k, e in enumerate(EN) for q in [math.atan2(e[1] - FY, e[0] - FX)]]
pol = lambda q, a: (FX + q * math.cos(a), FY + q * math.sin(a)); [trail([pol(4.6, a), pol(1.9, a + .9), pol(1.8, a + 1.9), pol(4.8, a + 2.7)], 'many', 1.9, .95) for a in (.3, 2.2, 4.4)]  # 焚き火のまわりは踏み荒らされて砂紋が消える
trail([fm(-7.5, -md / 2 - 3.9), fm(-2, -md / 2 - 4.5), fm(3, -md / 2 - 4.2), fm(8, -md / 2 - 5.2)], 'many', 2.4, .85); [trail([(CX + 6 * math.cos(a) - 5 * math.sin(a), CY + 6 * math.sin(a) + 5 * math.cos(a)), (CX + 4.3 * math.cos(a), CY + 4.3 * math.sin(a)), (CX + 6.5 * math.cos(a) + 5.5 * math.sin(a), CY + 6.5 * math.sin(a) - 5.5 * math.cos(a))], 'camel', 2.4, .8, lanes=2) for a in (a0 + .9, a0 - 1.)]
Z.mark('trace', 'b/西の砂丘から野営へ着いた隊商の足跡', -130, 33, None, 8)
Z.scatter(GRASS, 420, (-100, 60, -34, 140), density=lambda x, y: (np.sin(x * .3 + 1) * np.cos(y * .27) > .25) * .8, shore=(6, 1e9), slope=(0, 14), scale=(.5, 1.)); Z.scatter(STONE, 260, (-104, 60, -34, 142), scale=(.12, .55), sink=.05)
for _ in range(400):  # 野営の椰子: 天幕の裏手に寄せる
    if len(CL) > 15: break
    x, y = r.uniform(-100, -36), r.uniform(66, 138); az = math.degrees(math.atan2(x - 3, y + 61))
    if TR.shore(x, y) > 14 and tilt(x, y) < .22 and all(math.hypot(x - a, y - b) > q * .75 + 2.4 for a, b, q in CL) and Z.free(np.array([x]), np.array([y]))[0] and (y > FY + 6 or not -26 < az < -17): Z.put(PALM1[int(r.integers(5))], x, y, yaw=r.uniform(0, 360), scale=r.uniform(.75, 1.15)); CL.append((x, y, 2.)); Z.put(SPROUT, x + 1.1, y - .7, yaw=r.uniform(0, 360), scale=.8)
