//! 積分器: 単方向パストレーサ + 次イベント推定 + MIS。
//! 氷は体積散乱つき誘電体、肌はランダムウォーク SSS、毛は Chiang BCSDF。
const std = @import("std");
const v = @import("v.zig");
const V = v.V;
const ac = @import("accel.zig");
const sc = @import("scene.zig");
const bs = @import("bsdf.zig");
const mats = @import("mats.zig");
const L = @import("lights.zig");
const Rng = bs.Rng;
const pi = std.math.pi;

pub const Pixel = struct { c: V, albedo: V = @splat(0), n: V = @splat(0), z: f32 = 0 };
pub const Opts = struct { max_depth: u32 = 40, max_diffuse: u32 = 7, clamp: f32 = 14, haze: bool = true };

const Stack = struct {
    m: [6]u8 = @splat(0),
    n: u8 = 0,
    fn top(s: *const Stack) u8 {
        return if (s.n == 0) 0 else s.m[s.n - 1];
    }
    fn push(s: *Stack, id: u8) void {
        if (s.n < 6) {
            s.m[s.n] = id;
            s.n += 1;
        }
    }
    fn pop(s: *Stack, id: u8) void {
        var i = s.n;
        while (i > 0) {
            i -= 1;
            if (s.m[i] == id) {
                var j = i;
                while (j + 1 < s.n) : (j += 1) s.m[j] = s.m[j + 1];
                s.n -= 1;
                return;
            }
        }
    }
};

/// 影光線: 不透明体で遮蔽、氷・水・薄布は Beer 減衰しながら直進(屈折は無視する製作現場の近似)
fn visible(s: *const sc.Scene, o: V, d: V, dist: f32, si: u32, sp: u32, st0: Stack) V {
    if (s.blocked(o, d, dist, si, sp)) return v.s(0);
    var tr = v.s(1);
    var st = st0;
    if (!s.has_t) return tr;
    var p = o;
    var left = dist;
    var ski = si;
    var skp = sp;
    for (0..24) |_| {
        const h = s.hit(p, d, left, ski, skp, .transp);
        const t = if (h) |x| x.t else @min(left, 4000);
        const md = st.top();
        if (md != 0) tr *= mats.shadowTr(md, t);
        const x = h orelse return tr;
        const g = mats.geom(s, &x, p, d);
        const m = s.insts[x.inst].mat;
        const th = mats.thinShadow(m, &g, s.insts[x.inst].tint);
        if (th) |k| {
            tr *= k;
        } else {
            const med = mats.mediumOf(m);
            const c = v.dot(d, g.ns);
            tr *= v.s(1 - bs.fresnel(c, if (v.dot(d, g.ng) < 0) 1.31 else 1.31));
            if (v.dot(d, g.ng) < 0) st.push(med) else st.pop(med);
        }
        if (v.maxc(tr) < 1e-3) return v.s(0);
        const e = sc.eps(g.p) * 1.5;
        p = p + d * v.s(x.t + e);
        left -= x.t + e;
        if (left <= 0) return tr;
        ski = ac.EMPTY;
        skp = ac.EMPTY;
    }
    return v.s(0);
}

const Nee = struct { d: V, li: V, pdf: f32, dist: f32 };

/// 皮膚のランダムウォーク。出口の点と法線を返す
fn sssWalk(s: *const sc.Scene, inst: u32, p0: V, n0: V, alb: V, rad: V, r: *Rng, T: *V) ?struct { p: V, n: V } {
    const in = &s.insts[inst];
    // 反射率 → 単一散乱アルベド(Chiang 2016)
    var sa: V = undefined;
    var st: V = undefined;
    inline for (0..3) |i| {
        const A = std.math.clamp(alb[i], 0.01, 0.98);
        sa[i] = 1 - @exp(-5.09406 * A + 2.61188 * A * A - 4.31805 * A * A * A);
        const k = 1.9 - A + 3.5 * (A - 0.8) * (A - 0.8);
        st[i] = 1 / (rad[i] * k);
    }
    // 剛体変換だけなので局所空間で歩く
    var d = in.inv.dir(v.Frame.of(-n0).from(bs.cosHemi(r.f(), r.f())));
    var p = in.inv.point(p0 - n0 * v.s(sc.eps(p0) * 2));
    var w = v.s(1);
    var ch: usize = 0;
    const pr = v.s(1.0 / 3.0);
    for (0..256) |step| {
        // 色チャネルを1つ選んで距離を決め、3チャネルを MIS で重み付け
        const c = w * sa;
        const sum = c[0] + c[1] + c[2];
        const pc: V = if (sum > 0) c / v.s(sum) else pr;
        const x = r.f();
        ch = if (x < pc[0]) 0 else if (x < pc[0] + pc[1]) 1 else 2;
        const sta: [3]f32 = st;
        const t = -@log(1 - r.f()) / sta[ch];
        var rh: ac.RawHit = .{};
        var tm = t;
        in.blas.hit(p, d, &tm, &rh, ac.EMPTY);
        const tt = if (rh.prim != ac.EMPTY) rh.t else t;
        const tr = v.vexp(-st * v.s(tt));
        if (rh.prim != ac.EMPTY) {
            const pdf = v.dot(pc, tr);
            w *= tr / v.s(@max(pdf, 1e-12));
            const h: sc.Hit = .{ .t = rh.t, .inst = inst, .prim = rh.prim, .slot = rh.slot, .u = rh.u, .w = rh.w };
            const g = mats.geom(s, &h, p, d);
            T.* *= w;
            return .{ .p = g.p, .n = g.ns };
        }
        const pdf = v.dot(pc, tr * st);
        w *= tr * st * sa / v.s(@max(pdf, 1e-12));
        const mw = v.maxc(w);
        if (mw < 1e-4) return null;
        if (step > 12) {
            const q = @min(mw, 0.97);
            if (r.f() > q) return null;
            w /= v.s(q);
        }
        p = p + d * v.s(t);
        const z = 1 - 2 * r.f();
        const ph = 2 * pi * r.f();
        const q = @sqrt(@max(0, 1 - z * z));
        d = .{ q * @cos(ph), q * @sin(ph), z };
    }
    return null;
}

fn hg(c: f32, g: f32) f32 {
    const k = 1 + g * g - 2 * g * c;
    return (1 - g * g) / (4 * pi * k * @sqrt(k));
}
fn sampleHg(d: V, g: f32, r: *Rng) V {
    var c: f32 = undefined;
    if (@abs(g) < 1e-3) {
        c = 1 - 2 * r.f();
    } else {
        const q = (1 - g * g) / (1 - g + 2 * g * r.f());
        c = (1 + g * g - q * q) / (2 * g);
    }
    const s = @sqrt(@max(0, 1 - c * c));
    const ph = 2 * pi * r.f();
    return v.Frame.of(d).from(.{ s * @cos(ph), s * @sin(ph), c });
}
inline fn mis(a: f32, b: f32) f32 {
    return a * a / @max(a * a + b * b, 1e-20);
}
fn cl(x: V, m: f32) V {
    const k = v.maxc(x);
    if (!(k < 1e20)) return v.s(0);
    return if (k > m) x * v.s(m / k) else x;
}

pub fn trace(s: *const sc.Scene, o0: V, d0: V, r: *Rng, opt: Opts) Pixel {
    var px: Pixel = .{ .c = v.s(0) };
    var T = v.s(1);
    var o = o0;
    var d = d0;
    var st: Stack = .{};
    var spec = true; // 直前が鏡面か(カメラ含む)
    var spec_all = true; // カメラから全て鏡面か
    var pdf_prev: f32 = 1;
    var p_prev = o0;
    var ski: u32 = ac.EMPTY;
    var skp: u32 = ac.EMPTY;
    // 影光線は氷や水を直進で抜けて光を数える。その頂点のあと、光路自身が屈折で抜けて光源に当たった分は二重計上になるので捨てる
    var via: enum { cam, direct, thru, refl } = .cam;
    var ndiff: u32 = 0;
    var got_aov = false;
    var cmax: f32 = 1e9;
    var depth: u32 = 0;
    while (depth < opt.max_depth) : (depth += 1) {
        const hh = s.hit(o, d, 1e30, ski, skp, .all);
        const t = if (hh) |x| x.t else 1e30;
        if (depth == 0 and opt.haze) px.c += haze(s, o, d, @min(t, 3000), r);
        const md = st.top();
        if (md != 0) {
            const M = mats.media[md];
            if (M.ss > 0) {
                const ts = -@log(1 - r.f()) / M.ss;
                if (ts < t) {
                    // 氷の内部の微小気泡で散乱
                    T *= v.vexp(-@as(V, M.sa) * v.s(ts));
                    const p = o + d * v.s(ts);
                    const sm = L.sampleSun(r);
                    const c0 = hg(v.dot(d, sm.d), M.g);
                    px.c += cl(T * sm.li * v.s(c0) * visible(s, p, sm.d, 1e30, ac.EMPTY, 0, st), cmax);
                    if (L.sampleArea(p, r)) |q| {
                        const c1 = hg(v.dot(d, q.d), M.g);
                        px.c += cl(T * q.li * v.s(c1 / q.pdf * mis(q.pdf, c1)) * visible(s, p, q.d, q.dist, ac.EMPTY, 0, st), cmax);
                    }
                    const nd = sampleHg(d, M.g, r);
                    pdf_prev = hg(v.dot(d, nd), M.g);
                    d = nd;
                    o = p;
                    p_prev = p;
                    ski = ac.EMPTY;
                    via = .direct;
                    spec = false;
                    spec_all = false;
                    cmax = opt.clamp;
                    if (!got_aov) {
                        got_aov = true;
                        px.albedo = T * v.s(0.9);
                    }
                    if (depth > 8) {
                        const q = @min(v.maxc(T), 0.96);
                        if (r.f() > q) break;
                        T /= v.s(q);
                    }
                    continue;
                }
            }
            if (hh != null) T *= v.vexp(-@as(V, M.sa) * v.s(t));
        }
        const h = hh orelse {
            const w = if (via == .thru) 0 else if (spec) 1 else mis(pdf_prev, L.pdfPortal(p_prev, d));
            px.c += cl(T * L.sky(d) * v.s(w), cmax);
            if (spec_all) px.c += cl(T * L.sunDisc(d), 400);
            if (!got_aov) px.albedo = v.s(1);
            break;
        };
        const in = &s.insts[h.inst];
        const g = mats.geom(s, &h, o, d);
        const sf = if ((in.mat == .ice_frost or in.mat == .ice_col) and ndiff == 0 and r.f() < mats.frostAmount(&g, in.mat == .ice_col)) mats.frosted(&g, ndiff) else mats.shade(in, &g, ndiff);
        if (depth == 0) px.z = t;
        // 薄布の開口: 確率的に素通り
        if (sf.opacity < 1 and r.f() >= sf.opacity) {
            const e = sc.eps(g.p) * 1.5;
            o = g.p + d * v.s(e);
            ski = h.inst;
            skp = h.prim;
            continue;
        }
        if (v.maxc(sf.emit) > 0) {
            var w: f32 = 1;
            if (via == .thru) {
                w = if (sf.light == .none) 1 else 0;
            } else if (!spec) w = switch (sf.light) {
                .window => mis(pdf_prev, L.pdfWindow(p_prev, d)),
                .small => 0,
                .none => 1,
            };
            px.c += cl(T * sf.emit * v.s(w), cmax);
        }
        const wo = -d;
        const back = v.dot(wo, g.ng) < 0;
        const ep = sc.eps(g.p);
        switch (sf.kind) {
            .absorb => break,
            .dielectric => {
                // 向きは幾何法線で決め、陰影法線を合わせる
                var n = sf.n;
                if (v.dot(n, g.ng) < 0) n = -n;
                const f = v.Frame.of(n);
                var w = f.to(wo);
                if ((w[2] > 0) == back) w[2] = if (back) -1e-3 else 1e-3;
                const med = sf.medium;
                var outer = st;
                if (back) outer.pop(med);
                const ior_out = mats.media[outer.top()].ior;
                const de: bs.Dielectric = .{ .ior = mats.media[med].ior / ior_out, .alpha = sf.alpha };
                if (@abs(de.ior - 1) < 1e-4) {
                    if (back) st.pop(med) else st.push(med);
                    o = g.p + d * v.s(ep * 1.5);
                    ski = ac.EMPTY;
                    continue;
                }
                if (!de.smooth()) {
                    const sd: f32 = if (back) -1 else 1;
                    // 屈折側の直接光は、まだどの頂点も影光線を飛ばしていないときだけ
                    const tok = (via == .cam or via == .refl) and med != 5;
                    const sm = L.sampleSun(r);
                    const e0 = de.eval(w, f.to(sm.d));
                    if (e0.pdf > 0 and (tok or v.dot(sm.d, g.ng) * sd > 0) and !(med == 5 and back)) {
                        const same = v.dot(sm.d, g.ng) * sd > 0;
                        var s2 = st;
                        if (!same) if (back) s2.pop(med) else s2.push(med);
                        const po = g.p + g.ng * v.s(if (same) ep * sd else -ep * sd);
                        px.c += cl(T * sf.tint * sm.li * e0.f * visible(s, po, sm.d, 1e30, ac.EMPTY, 0, s2), cmax);
                    }
                    if (L.sampleArea(g.p, r)) |q| {
                        const e1 = de.eval(w, f.to(q.d));
                        if (e1.pdf > 0 and (tok or v.dot(q.d, g.ng) * sd > 0) and !(med == 5 and back)) {
                            const same = v.dot(q.d, g.ng) * sd > 0;
                            var s2 = st;
                            if (!same) if (back) s2.pop(med) else s2.push(med);
                            const po = g.p + g.ng * v.s(if (same) ep * sd else -ep * sd);
                            px.c += cl(T * sf.tint * q.li * e1.f * v.s(mis(q.pdf, e1.pdf) / q.pdf) * visible(s, po, q.d, q.dist, ac.EMPTY, 0, s2), cmax);
                        }
                    }
                }
                var x = de.sample(w, r) orelse break;
                var nd = f.from(x.w);
                if (x.trans == (v.dot(nd, g.ng) * v.dot(wo, g.ng) > 0)) {
                    // 角では補間法線と本当の面の向きが食い違う。ここで打ち切ると縁が黒い線になるので、
                    // 本当の面の法線で引き直す
                    const fg = v.Frame.of(g.ng);
                    x = de.sample(fg.to(wo), r) orelse break;
                    nd = fg.from(x.w);
                    if (x.trans == (v.dot(nd, g.ng) * v.dot(wo, g.ng) > 0)) break;
                }
                T *= x.f * sf.tint;
                if (x.trans) if (back) st.pop(med) else st.push(med);
                via = switch (via) {
                    .cam => .cam,
                    .direct, .thru => if (x.trans) .thru else .refl,
                    .refl => .refl,
                };
                o = g.p + g.ng * v.s(if (v.dot(nd, g.ng) > 0) ep else -ep);
                d = nd;
                ski = ac.EMPTY;
                p_prev = g.p;
                pdf_prev = x.pdf;
                if (!x.delta) {
                    if (!got_aov and sf.alpha > 0.08) {
                        got_aov = true;
                        px.albedo = v.s(0.9);
                        px.n = n;
                    }
                    spec = false;
                    if (sf.alpha > 0.05) {
                        spec_all = false;
                        cmax = opt.clamp;
                    }
                } else spec = true;
            },
            .hair => {
                const f: v.Frame = .{ .t = g.tan, .b = v.cross(wo, g.tan), .n = undefined };
                const b = v.norm(f.b);
                const n = v.cross(g.tan, b);
                const fr: v.Frame = .{ .t = g.tan, .b = b, .n = n };
                const w = fr.to(wo);
                const hr = bs.Hair.init(h.w, sf.sigma, sf.alpha, sf.alpha2, 2.5);
                if (!got_aov) {
                    got_aov = true;
                    px.albedo = sf.base;
                    px.n = n;
                }
                const sm = L.sampleSun(r);
                const e0 = hr.eval(w, fr.to(sm.d));
                px.c += cl(T * sm.li * e0.f * visible(s, g.p, sm.d, 1e30, h.inst, h.prim, st), cmax);
                if (L.sampleArea(g.p, r)) |q| {
                    const e1 = hr.eval(w, fr.to(q.d));
                    px.c += cl(T * q.li * e1.f * v.s(mis(q.pdf, e1.pdf) / q.pdf) * visible(s, g.p, q.d, q.dist, h.inst, h.prim, st), cmax);
                }
                const x = hr.sample(w, r) orelse break;
                T *= x.f;
                d = fr.from(x.w);
                o = g.p;
                p_prev = g.p;
                ski = h.inst;
                skp = h.prim;
                pdf_prev = x.pdf;
                via = .direct;
                spec = false;
                spec_all = false;
                cmax = opt.clamp;
            },
            .solid, .skin => {
                var ng = g.ng;
                var n = sf.n;
                if (back) ng = -ng;
                if (v.dot(n, ng) < 0) n = -n;
                const c = v.dot(wo, n);
                if (c < 0.02) n = v.norm(n + wo * v.s(0.02 - c));
                var op = sf.op;
                if (!got_aov) {
                    got_aov = true;
                    px.albedo = if (op.metal) op.f0 else op.base + op.trans;
                    px.n = n;
                }
                var f = v.Frame.of(n);
                var w = f.to(wo);
                var po = g.p;
                var walked = false;
                if (sf.kind == .skin and ndiff < 2 and !back) {
                    // 鏡面層を評価したあと、残りを SSS へ
                    const alb = op.base;
                    op.base = v.s(0);
                    const ps: f32 = 0.35;
                    direct(s, &px, T, &op, f, w, ng, g.p, ep, h.inst, h.prim, st, r, cmax);
                    if (r.f() < ps) {
                        const x = op.sample(w, r) orelse break;
                        T *= x.f / v.s(ps);
                        d = f.from(x.w);
                        if (v.dot(d, ng) <= 0) break;
                        o = g.p + ng * v.s(ep);
                        p_prev = g.p;
                        pdf_prev = x.pdf;
                        ski = h.inst;
                        skp = h.prim;
                        via = .direct;
                        spec = false;
                        spec_all = false;
                        cmax = opt.clamp;
                        ndiff += 1;
                        if (v.maxc(T) < 1e-3) break;
                        continue;
                    }
                    T *= sf.tint * v.s((1 - bs.fresnel(w[2], 1.4)) / (1 - ps)); // tint = 皮膚の表面に乗る化粧(にじまない)
                    const e = sssWalk(s, s.skinInst(h.inst, g.q[1]), g.p, ng, alb, sf.rad, r, &T) orelse break;
                    po = e.p;
                    ng = e.n;
                    f = v.Frame.of(ng);
                    w = .{ 0, 0, 1 };
                    op = .{ .base = v.s(1), .f0 = v.s(0) };
                    walked = true;
                }
                direct(s, &px, T, &op, f, w, ng, po, ep, h.inst, if (walked) ac.EMPTY else h.prim, st, r, cmax);
                const x = op.sample(w, r) orelse break;
                T *= x.f;
                d = f.from(x.w);
                const side = v.dot(d, ng);
                if (x.trans == (side > 0)) break;
                o = po + ng * v.s(if (side > 0) ep else -ep);
                p_prev = po;
                pdf_prev = x.pdf;
                ski = if (walked) ac.EMPTY else h.inst;
                skp = h.prim;
                via = .direct;
                spec = false;
                if (!(op.metal and op.alpha < 0.05)) spec_all = false;
                cmax = opt.clamp;
                ndiff += 1;
                if (ndiff > opt.max_diffuse) break;
            },
        }
        // ロシアンルーレット
        if (depth > 5 or ndiff > 1) {
            const q = @min(v.maxc(T) * (if (ndiff > 1) @as(f32, 1.0) else 1.2), if (depth > 14) @as(f32, 0.85) else 0.97);
            if (r.f() > q) break;
            T /= v.s(q);
        }
    }
    if (!(v.maxc(px.c) < 1e20)) px.c = v.s(0);
    return px;
}

fn direct(s: *const sc.Scene, px: *Pixel, T: V, op: *const bs.Opaque, f: v.Frame, w: V, ng: V, p: V, ep: f32, si: u32, sp: u32, st: Stack, r: *Rng, cmax: f32) void {
    const thin = v.maxc(op.trans) > 0;
    const sm = L.sampleSun(r);
    const c0 = v.dot(sm.d, ng);
    if (c0 > 0 or thin) {
        const e0 = op.eval(w, f.to(sm.d));
        if (v.maxc(e0.f) > 0) {
            const po = p + ng * v.s(if (c0 > 0) ep else -ep);
            px.c += cl(T * sm.li * e0.f * visible(s, po, sm.d, 1e30, si, sp, st), cmax);
        }
    }
    if (L.sampleArea(p, r)) |q| {
        const c1 = v.dot(q.d, ng);
        if (c1 > 0 or thin) {
            const e1 = op.eval(w, f.to(q.d));
            if (v.maxc(e1.f) > 0) {
                const po = p + ng * v.s(if (c1 > 0) ep else -ep);
                px.c += cl(T * q.li * e1.f * v.s(mis(q.pdf, e1.pdf) / q.pdf) * visible(s, po, q.d, q.dist, si, sp, st), cmax);
            }
        }
    }
}

/// 空気中の微細な氷晶による光の筋(カメラ光線のみ、1回散乱)
fn haze(s: *const sc.Scene, o: V, d: V, t: f32, r: *Rng) V {
    const x = t * r.f();
    const p = o + d * v.s(x);
    if (!L.inHall(p)) return v.s(0);
    const sm = L.sampleSun(r);
    const ph = hg(v.dot(d, sm.d), 0.55) * 0.75 + 0.25 / (4 * pi);
    return sm.li * v.s(L.haze_sigma * ph * t) * visible(s, p, sm.d, 1e30, ac.EMPTY, 0, .{});
}
