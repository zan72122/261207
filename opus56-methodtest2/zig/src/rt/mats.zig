//! 材質: 命中点の幾何と、手続き的な質感。色は palette(OKLCH)からしか取らない。
const std = @import("std");
const v = @import("v.zig");
const V = v.V;
const vm = @import("../base/vm.zig");
const col = @import("../base/color.zig");
const pal = @import("../ct/palette.zig");
const lay = @import("../ct/layout.zig");
const pose = @import("../ct/pose.zig");
const face = @import("../ct/face.zig");
const body = @import("../ct/body.zig");
const L = @import("lights.zig");
const bs = @import("bsdf.zig");
const sc = @import("scene.zig");
const P = vm.P3(f32);
const pi = std.math.pi;

pub const Mat = enum(u8) {
    snow,
    floor,
    ice_clear, // 透明な彫刻氷
    ice_frost, // すりガラス状の彫刻氷(内部に気泡)
    ice_col, // 柱・アーチ
    brick, // 発光する氷煉瓦窓
    water,
    skin,
    eye,
    cornea,
    hair,
    lash,
    brow,
    fuzz,
    satin,
    tulle,
    gold,
    silver,
    gem,
    pearl,
    petal,
    leaf,
    stem,
    pollen,
    candle,
    ground,
    clay,
};
pub const Kind = enum { solid, dielectric, hair, skin, absorb };
pub const LightTag = enum { none, window, small };
pub const Medium = struct { ior: f32, sa: [3]f32, ss: f32, g: f32 };
pub const media = [_]Medium{
    .{ .ior = 1.0, .sa = .{ 0, 0, 0 }, .ss = 0, .g = 0 },
    .{ .ior = 1.31, .sa = col.absorb(pal.ice_through, 60), .ss = 0.0012, .g = 0.6 }, // 透明氷
    .{ .ior = 1.31, .sa = col.absorb(pal.ice_cloud, 60), .ss = 0.085, .g = 0.55 }, // 彫刻氷(白濁)
    .{ .ior = 1.31, .sa = col.absorb(pal.ice_through, 60), .ss = 0.0065, .g = 0.6 }, // 柱
    .{ .ior = 1.33, .sa = col.absorb(pal.water_through, 90), .ss = 0, .g = 0 }, // 水
    .{ .ior = 1.376, .sa = .{ 0, 0, 0 }, .ss = 0, .g = 0 }, // 角膜
    .{ .ior = 1.55, .sa = .{ 0, 0, 0 }, .ss = 0, .g = 0 }, // 宝石
};
pub inline fn mediumOf(m: Mat) u8 {
    return switch (m) {
        .ice_clear => 1,
        .ice_frost => 2,
        .ice_col => 3,
        .water => 4,
        .cornea => 5,
        .gem => 6,
        else => 0,
    };
}
pub inline fn transparent(m: Mat) bool {
    return mediumOf(m) != 0 or m == .tulle;
}
/// 影光線の減衰。散乱分は一部が前方へ抜けるとみなす
pub inline fn shadowTr(id: u8, t: f32) V {
    const M = &media[id];
    const k: V = @as(V, M.sa) + v.s(M.ss * (1 - M.g) * 0.75);
    return v.vexp(-k * v.s(t));
}
pub fn thinShadow(m: Mat, g: *const Geom, _: V) ?V {
    if (m == .tulle) {
        const c = @max(@abs(g.cosd), 0.2);
        return v.s(std.math.pow(f32, 0.80, 1 / c));
    }
    if (m == .cornea) return v.s(0.97);
    return null;
}

pub const Geom = struct {
    p: V, // 世界
    q: V, // 物体局所
    ng: V,
    ns: V,
    tan: V = @splat(0),
    uv: [2]f32 = .{ 0, 0 },
    seed: f32 = 0,
    along: f32 = 0,
    cosd: f32 = 1,
};
pub fn geom(s: *const sc.Scene, h: *const sc.Hit, o: V, d: V) Geom {
    const in = &s.insts[h.inst];
    const b = in.blas;
    const bi = h.slot / 8;
    const k = h.slot % 8;
    var g: Geom = undefined;
    if (b.h.kind == .tri) {
        const t = &b.tris[bi];
        const v0: V = .{ t.v0[0][k], t.v0[1][k], t.v0[2][k] };
        const e1: V = .{ t.e1[0][k], t.e1[1][k], t.e1[2][k] };
        const e2: V = .{ t.e2[0][k], t.e2[1][k], t.e2[2][k] };
        g.q = v0 + e1 * v.s(h.u) + e2 * v.s(h.w);
        const id = b.idx[h.prim];
        const n0 = v.octDec(b.nrm[id[0]]);
        const n1 = v.octDec(b.nrm[id[1]]);
        const n2 = v.octDec(b.nrm[id[2]]);
        const w0 = 1 - h.u - h.w;
        var ns = n0 * v.s(w0) + n1 * v.s(h.u) + n2 * v.s(h.w);
        var ng = v.cross(e1, e2);
        if (b.attr) |a| {
            g.uv = .{
                a[id[0]][0] * w0 + a[id[1]][0] * h.u + a[id[2]][0] * h.w,
                a[id[0]][1] * w0 + a[id[1]][1] * h.u + a[id[2]][1] * h.w,
            };
        } else g.uv = .{ 0, 0 };
        if (!in.ident) {
            g.p = in.fwd.point(g.q);
            ns = in.inv.dirT(ns);
            ng = in.inv.dirT(ng);
        } else g.p = g.q;
        g.ng = v.norm(ng);
        g.ns = v.norm(ns);
        if (v.dot(g.ng, g.ns) < 0) g.ng = -g.ng; // 向きは滑らか法線を正とする
        g.tan = v.norm(if (in.ident) e1 else in.fwd.dir(e1));
        g.seed = in.seed;
        g.along = 0;
    } else {
        g.p = o + d * v.s(h.t);
        g.q = if (in.ident) g.p else in.inv.point(g.p);
        const t0 = v.octDec(b.nrm[h.prim * 2]);
        const t1 = v.octDec(b.nrm[h.prim * 2 + 1]);
        const tl = v.lerp(t0, t1, h.u);
        g.tan = v.norm(if (in.ident) tl else in.fwd.dir(tl));
        const id = b.idx[h.prim];
        g.seed = @bitCast(id[0]);
        const a0: f32 = @bitCast(id[1]);
        const a1: f32 = @bitCast(id[2]);
        g.along = a0 + (a1 - a0) * h.u;
        g.uv = .{ g.along, h.w };
        // 円柱とみなした法線
        const side = v.norm(v.cross(d, g.tan));
        const up = v.norm(v.cross(g.tan, side));
        const f = if (v.dot(up, d) > 0) -up else up;
        g.ns = v.norm(side * v.s(-h.w) + f * v.s(@sqrt(@max(0, 1 - h.w * h.w))));
        g.ng = f;
    }
    g.cosd = v.dot(d, g.ng);
    return g;
}

pub const Surf = struct {
    kind: Kind = .solid,
    n: V,
    op: bs.Opaque = .{ .base = @splat(0.5) },
    emit: V = @splat(0),
    light: LightTag = .none,
    opacity: f32 = 1,
    medium: u8 = 0,
    alpha: f32 = 0,
    alpha2: f32 = 0,
    tint: V = @splat(1),
    base: V = @splat(0.5),
    sigma: V = @splat(0),
    rad: V = @splat(0.1),
};

inline fn n3(p: V, f: f32, seed: u32) f32 {
    return vm.vnoise(f32, P.init(p[0] * f, p[1] * f, p[2] * f), seed);
}
/// 高さ関数の勾配から法線を傾ける
fn bump(n: V, p: V, e: f32, ctx: anytype, comptime hf: fn (@TypeOf(ctx), V) f32) V {
    const h0 = hf(ctx, p);
    const f = v.Frame.of(n);
    const a = (hf(ctx, p + f.t * v.s(e)) - h0) / e;
    const b = (hf(ctx, p + f.b * v.s(e)) - h0) / e;
    return v.norm(n - f.t * v.s(a) - f.b * v.s(b));
}
fn sstep(a: f32, b: f32, x: f32) f32 {
    const t = std.math.clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
}
fn gauss(x: f32, s: f32) f32 {
    return @exp(-(x * x) / (s * s));
}

pub fn shade(in: *const sc.Inst, g: *const Geom, bounce: u32) Surf {
    var s: Surf = .{ .n = g.ns };
    const p = g.p;
    // 拡散反射のあとの光路では、濁った氷を「明るい半透明の面」に置き換える(内部散乱を何十回も追わない)
    // ただし氷の内側から見た面はそのまま(ふさぐと、壁に埋まった付け柱の中で光が閉じ込められて黒ずむ)
    if (bounce > 0 and g.cosd < 0 and (in.mat == .ice_col or in.mat == .ice_frost)) {
        s.op = .{ .base = @as(V, pal.ice_far) * v.s(0.80), .trans = @as(V, pal.ice_far) * v.s(0.12), .f0 = v.s(0.02), .alpha = 0.3 };
        return s;
    }
    switch (in.mat) {
        .clay => s.op = .{ .base = .{ 0.55, 0.5, 0.46 }, .f0 = v.s(0.03), .alpha = 0.4 },
        .snow => {
            if (bounce < 2) s.n = bump(g.ns, p, 0.12, {}, struct {
                fn f(_: void, x: V) f32 {
                    // 雪壁の削り跡(細かい鱗状)+粒
                    const r = n3(.{ x[0] * 0.55, x[1], x[2] * 0.55 }, 0.33, 11);
                    const r2 = n3(x, 1.5, 13);
                    return 0.20 * @abs(r) + 0.045 * r2 + 0.02 * n3(x, 6.0, 14);
                }
            }.f);
            const m = 0.5 + 0.5 * n3(p, 0.012, 15);
            s.op = .{ .base = v.lerp(pal.snow, pal.snow_deep, 0.35 * m), .f0 = v.s(0.02), .alpha = 0.5 };
        },
        .floor => {
            const q = floorTile(p);
            const fr = q.frost;
            if (bounce < 2) {
                const Ctx = struct { fr: f32 };
                s.n = bump(g.ns, p, 0.2, Ctx{ .fr = fr }, struct {
                    fn f(c: Ctx, x: V) f32 {
                        return 0.05 * n3(x, 0.05, 21) + c.fr * (0.018 * n3(x, 0.7, 22) + 0.012 * n3(x, 2.4, 23));
                    }
                }.f);
            }
            const deep = v.lerp(v.lerp(v.lerp(pal.floor_ice, pal.floor_deep, 0.35 * q.tone), pal.floor_vein, 0.8 * sstep(0.1, 0.75, q.vein)), pal.floor_cab, q.cab);
            s.op = .{ .base = v.lerp(deep, pal.snow, 0.50 * fr + 0.45 * q.joint), .f0 = v.s(0.028), .alpha = 0.008 + 0.15 * fr * fr + 0.4 * q.joint };
            // 岸: 氷が薄くなり、濡れた土と苔へ移る(距離と度合いは焼き込み済みの属性)
            const sh = g.uv[0];
            if (sh < 30 and sh > -14) {
                const j = n3(p, 0.16, 28) * 4.5 + n3(p, 0.5, 29) * 1.6;
                const gr = sstep(16, 8.5, sh + j) * sstep(-7, -1, sh + 0.3 * j) * std.math.clamp(g.uv[1] * 1.25, 0, 1);
                if (gr > 0) {
                    const mo = sstep(-0.25, 0.35, n3(p, 0.22, 31) + 0.5 * n3(p, 0.9, 32));
                    const wetb = sstep(4, -1, sh); // 水ぎわは濡れて暗い
                    var c = v.lerp(pal.soil, pal.moss, mo) * v.s(0.95 - 0.35 * wetb + 0.35 * n3(p, 2.2, 33));
                    // 溶けかけの縁は、土の上に薄い氷がまだ残る
                    c = v.lerp(c, pal.floor_ice, 0.35 * (1 - gr));
                    s.op.base = v.lerp(s.op.base, c, gr);
                    s.op.alpha = std.math.lerp(s.op.alpha, 0.55 - 0.4 * wetb, gr);
                    if (bounce < 2) s.n = bump(s.n, p, 0.08, gr, struct {
                        fn f(k: f32, x: V) f32 {
                            return k * (0.22 * n3(x, 0.9, 34) + 0.10 * n3(x, 2.8, 35));
                        }
                    }.f);
                }
            }
        },
        .ground => s.op = .{ .base = v.lerp(pal.soil, pal.moss, sstep(-0.3, 0.5, n3(p, 0.2, 31))), .f0 = v.s(0.03), .alpha = 0.35 },
        .ice_clear, .ice_frost, .ice_col => {
            s.kind = .dielectric;
            s.medium = mediumOf(in.mat);
            const wet = std.math.clamp(g.uv[0], 0, 1);
            var a: f32 = switch (in.mat) {
                .ice_clear => 0.0,
                .ice_frost => 0.10,
                else => 0.10,
            };
            const nz = 0.5 + 0.5 * n3(p, 0.09, 41);
            if (in.mat == .ice_clear) {
                a = 0.10 * sstep(0.62, 0.9, nz);
            } else a = a * (0.65 + 0.7 * nz);
            a *= 1 - wet;
            s.alpha = if (a < 0.02) 0 else a;
            const amp: f32 = if (in.mat == .ice_col) 0.10 else 0.045;
            if (bounce < 3) {
                const Ctx = struct { a: f32, w: f32 };
                s.n = bump(g.ns, p, 0.15, Ctx{ .a = amp, .w = wet }, struct {
                    fn f(c: Ctx, x: V) f32 {
                        return c.a * (n3(x, 0.22, 42) * 0.9 + (1 - c.w) * 0.25 * n3(x, 0.9, 43));
                    }
                }.f);
            }
        },
        .water => {
            s.kind = .dielectric;
            s.medium = 4;
            s.alpha = 0;
        },
        .cornea => {
            s.kind = .dielectric;
            s.medium = 5;
            s.alpha = 0.034; // 涙の膜。太陽の映り込みが瞳の光になる
        },
        .gem => {
            s.kind = .dielectric;
            s.medium = 6;
            s.tint = in.tint;
        },
        .brick => {
            s.light = .window;
            // 湖の氷を挽いた煉瓦: 個体差・凍った層の縞・立ちのぼる気泡の筋・縁の屈折
            const e = L.window(p[0], p[1]);
            const id = in.seed;
            const q = V{ g.q[0] + id * 400, g.q[1], g.q[2] };
            const layer = n3(.{ q[0] * 0.018, q[1] * 0.42, 1.5 }, 1, 51);
            const bub = @max(0, n3(.{ q[0] * 0.55, q[1] * 0.07, 2.5 }, 1, 52)) * sstep(-0.1, 0.5, n3(q, 0.06, 53));
            const wav = n3(q, 0.10, 54);
            const nzv = @max(g.ns[2], 0);
            // 縁: 面取りで空の別の所が見え、すぐ内側に明るい線、目地は暗い青
            const dx = 25.4 - @abs(g.q[0]);
            const dy = 11.5 - @abs(g.q[1]);
            const ed = @min(dx, dy) + 0.5 * wav;
            const rim = gauss(ed - 1.5, 0.75);
            const inner = 1 - 0.12 * gauss(ed, 3.4);
            const lum = (0.86 + 0.40 * id) * (1 + 0.14 * layer + 0.50 * bub + 0.16 * wav) * inner + 0.20 * rim;
            const edge = 0.70 + 0.30 * sstep(0.30, 0.95, nzv);
            // 澄んだ煉瓦は青く、曇った煉瓦は白い
            const clr = 0.62 * sstep(0.42, 0.02, id + 0.20 * wav);
            const tc = v.lerp(v.s(1), v.lerp(v.s(1), pal.ice_through, 0.85), @max(clr, 1 - edge));
            s.emit = e * tc * v.s(@max(lum, 0.1) * edge);
            if (bounce == 0) s.n = bump(g.ns, q, 0.2, {}, struct {
                fn f(_: void, x: V) f32 {
                    return 0.10 * n3(x, 0.16, 55) + 0.02 * n3(x, 0.7, 56);
                }
            }.f);
            s.op = .{ .base = v.s(0.25) * @as(V, pal.win_joint), .f0 = v.s(0.02), .alpha = 0.12 };
        },
        .skin => shadeSkin(&s, g, bounce),
        .eye => shadeEye(&s, g),
        .lash => s.op = .{ .base = pal.lash, .f0 = v.s(0.0016), .alpha = 0.40 },
        .hair, .brow, .fuzz => {
            s.kind = .hair;
            const bn: f32 = 0.30;
            s.alpha = 0.26; // βm
            s.alpha2 = bn;
            const c: V = switch (in.mat) {
                .hair => blk: {
                    const k = sstep(0.25, 1.0, g.along) * 0.40 + 0.78 * g.seed - 0.10;
                    break :blk v.lerp(pal.hair, pal.hair_light, std.math.clamp(k, 0, 1));
                },
                .brow => pal.brow,
                .fuzz => pal.skin,
                else => pal.lash,
            };
            s.base = c;
            s.sigma = bs.hairSigma(c, bn);
        },
        .satin => shadeSatin(&s, in, g, bounce),
        .tulle => {
            const c = @max(@abs(g.cosd), 0.08);
            s.opacity = 1 - std.math.pow(f32, 0.80, 1 / c);
            s.op = .{ .base = @as(V, pal.tulle) * v.s(0.55), .trans = @as(V, pal.tulle) * v.s(0.4), .f0 = v.s(0.04), .alpha = 0.35 };
        },
        .gold => s.op = .{ .base = v.s(0), .f0 = pal.gold, .alpha = 0.14, .metal = true },
        .silver => s.op = .{ .base = v.s(0), .f0 = pal.silver, .alpha = 0.10, .metal = true },
        .pearl => s.op = .{ .base = pal.pearl, .f0 = v.s(0.06), .alpha = 0.10, .sheen = @as(V, pal.petal_pink) * v.s(0.25) },
        .petal => {
            const t = g.uv[1]; // 0=中心 → 1=先端
            const c: V = in.tint;
            const cc = v.lerp(v.lerp(pal.petal_yellow, c, 0.45), c, sstep(0.05, 0.42, t));
            const vein = 1 - 0.10 * (0.5 + 0.5 * @cos(g.uv[0] * 60)) * (1 - t);
            s.op = .{ .base = cc * v.s(0.62 * vein), .trans = cc * v.s(0.36 * vein), .f0 = v.s(0.035), .alpha = 0.42, .sheen = cc * v.s(0.08) };
        },
        .leaf => {
            const mid = gauss(g.uv[0], 0.05);
            const side = 0.5 + 0.5 * @cos((g.uv[1] * 9 - @abs(g.uv[0]) * 5) * 6.28);
            const c = v.lerp(v.lerp(pal.leaf, pal.leaf_young, std.math.clamp(in.seed * 0.7 + 0.25 * g.uv[1], 0, 1)), pal.leaf_young, 0.6 * mid + 0.10 * side);
            s.op = .{ .base = c * v.s(0.68), .trans = c * v.s(0.30), .f0 = v.s(0.04), .alpha = 0.26 };
        },
        .stem => s.op = .{ .base = pal.stem, .f0 = v.s(0.035), .alpha = 0.35 },
        .pollen => s.op = .{ .base = pal.pollen, .f0 = v.s(0.03), .alpha = 0.5 },
        .candle => {
            s.emit = pal.candle;
            s.light = .small;
            s.op = .{ .base = v.s(0.1) };
        },
    }
    return s;
}

/// 彫刻の表面に吹いた霜。溶けて濡れた所は霜が消え、素の透明な氷になる
pub fn frostAmount(g: *const Geom, col_: bool) f32 {
    const wet = std.math.clamp(g.uv[0], 0, 1);
    const cav = std.math.clamp(g.uv[1], -0.6, 1);
    const nz = n3(g.p, 0.10, 45);
    if (col_) return std.math.clamp(0.34 + 0.30 * cav + 0.55 * n3(.{ g.p[0], g.p[1] * 0.45, g.p[2] }, 0.045, 48) + 0.25 * nz, 0.05, 0.85);
    return std.math.clamp(0.70 + 0.45 * cav + 0.14 * nz, 0.25, 0.95) * (1 - sstep(0.12, 0.62, wet + 0.10 * nz));
}
pub fn frosted(g: *const Geom, bounce: u32) Surf {
    var s: Surf = .{ .n = g.ns };
    const cav = std.math.clamp(g.uv[1], -0.6, 1);
    if (bounce < 2) s.n = bump(g.ns, g.p, 0.06, {}, struct {
        fn f(_: void, x: V) f32 {
            // のみの削り跡と、霜の粒
            return 0.060 * @abs(n3(.{ x[0] * 0.8, x[1] * 1.3, x[2] * 0.8 }, 0.55, 46)) + 0.010 * n3(x, 5.0, 47);
        }
    }.f);
    const c = v.lerp(pal.frost, pal.frost_deep, std.math.clamp(0.10 + 0.95 * cav, 0, 1));
    s.op = .{ .base = c * v.s(0.80), .trans = c * v.s(0.16), .f0 = v.s(0.025), .alpha = 0.22 };
    return s;
}
const Tile = struct { frost: f32, vein: f32, joint: f32, cab: f32, tone: f32 };
/// 大判の氷タイル: 目地・霜・内部の筋
fn floorTile(p: V) Tile {
    const sz: f32 = 118;
    const fx = p[0] / sz + 0.5;
    const fz = p[2] / sz + 0.5;
    const ix = @floor(fx);
    const iz = @floor(fz);
    const u = (fx - ix - 0.5) * sz;
    const w = (fz - iz - 0.5) * sz;
    const e = sz * 0.5 - @max(@abs(u), @abs(w));
    const r = vm.rnd01(f32, vm.hash(f32, @bitCast(@as(i32, @intFromFloat(ix * 131 + iz * 977)))));
    // 大判の氷板と、四隅に嵌めた小さな菱形の濃い氷(カボション張り)
    const cu = sz * 0.5 - @abs(u);
    const cw = sz * 0.5 - @abs(w);
    const dia = (cu + cw) * 0.7071 - 13.0;
    const jn = 0.25 * n3(p, 0.4, 24);
    const joint = 1 - sstep(0.35, 0.95, @min(if (dia > 0) e else 99, @abs(dia)) + jn);
    const cab = sstep(0.4, -0.4, dia);
    const big = n3(p, 0.012, 25) * 0.6 + n3(p, 0.05, 26) * 0.4;
    const frost = std.math.clamp((0.26 + 0.62 * big + 0.34 * (r - 0.5) + 0.40 * (1 - sstep(0, 7, @min(e, @abs(dia))))) * (1 - 0.6 * cab), 0.03, 1);
    const vein = vm.fbm(f32, P.init(p[0] * 0.02 + r * 30, 0, p[2] * 0.02), 27, 4);
    return .{ .frost = frost, .vein = @abs(vein) * 1.6, .joint = joint, .cab = cab, .tone = r };
}

const Emb = struct { gold: f32 = 0, petal: f32 = 0, h: f32 = 0 };
inline fn line(d: f32, w: f32) f32 {
    return sstep(w, w * 0.45, @abs(d));
}
/// 唐草の刺繍: 周期 w、振幅 h の帯(単位 cm)。蔓・巻きひげ・葉・五弁花
fn scroll(x: f32, y: f32, w: f32, h: f32, th: f32) Emb {
    var e: Emb = .{};
    const X = x / w;
    const ix = @floor(X);
    const f = X - ix;
    const tau = 6.2831853;
    // 主の蔓
    const vy = h * 0.55 * @sin(tau * f);
    const sl = h * 0.55 * tau / w * @cos(tau * f);
    e.gold = line((y - vy) / @sqrt(1 + sl * sl), th);
    // 巻きひげ: 山と谷の内側で渦を巻く
    inline for (.{ 0.25, 0.75 }, .{ -1.0, 1.0 }) |cx, sg| {
        const px = (f - cx) * w;
        const py = (y - sg * h * 0.12) * sg;
        const r = @sqrt(px * px + py * py);
        const an = std.math.atan2(py, px);
        const R = @min(w * 0.21, h * 0.62);
        // 渦: 半径が角度とともに縮む
        const k = r / R - (0.25 + 0.75 * (an + pi) / tau);
        const inside = sstep(1.12, 0.98, r / R);
        e.gold = @max(e.gold, line(k * R, th * 0.85) * inside);
        // 花
        const pet = 0.62 + 0.38 * @cos(5 * an + ix * 1.7);
        const fr = R * 0.60 * pet;
        const m = sstep(fr, fr - th * 0.9, r);
        e.petal = @max(e.petal, m);
        e.gold = @max(e.gold * (1 - m), sstep(R * 0.17, R * 0.10, r));
        e.h = @max(e.h, m * (0.6 + 0.4 * @cos(r / R * 4)));
    }
    // 葉
    inline for (.{ 0.02, 0.48, 0.52, 0.98 }, .{ 1.0, 1.0, -1.0, -1.0 }) |cx, sg| {
        const px = (f - cx) * w;
        const py = y - h * 0.55 * @sin(tau * cx) - sg * h * 0.42;
        const u = px * 0.55 + py * 0.83 * sg;
        const q = px * 0.83 - py * 0.55 * sg;
        const lw = h * 0.40;
        const d = (u * u) / (lw * lw) + (q * q) / (lw * lw * 0.12);
        const lf = sstep(1.1, 0.75, d) * (1 - 0.7 * line(q, th * 0.35));
        e.gold = @max(e.gold, lf * 0.9);
    }
    e.h = @max(e.h, e.gold);
    return e;
}
inline fn emax(a: Emb, b: Emb, k: f32) Emb {
    return .{ .gold = @max(a.gold, b.gold * k), .petal = @max(a.petal, b.petal * k), .h = @max(a.h, b.h * k) };
}
fn shadeSatin(s: *Surf, in: *const sc.Inst, g: *const Geom, bounce: u32) void {
    const y = g.q[1];
    const t = sstep(95, 5, y);
    var c = v.lerp(pal.satin, pal.satin_low, t);
    var e: Emb = .{};
    const sec = g.uv[1];
    if (bounce == 0) {
        if (sec < 2) {
            // 裾まわり。裾からの高さを布に沿う長さで近似
            const R: f32 = 57;
            const Y = (1 - sec) * 112;
            const x = g.uv[0] * R;
            const w = 6.2831853 * R / 22.0;
            if (Y < 26) {
                e = scroll(x, Y - 11.5, w, 6.2, 0.26);
                e.gold = @max(e.gold, @max(line(Y - 2.4, 0.34), @max(line(Y - 3.5, 0.16), line(Y - 19.8 - 1.5 * @abs(@sin(x * 11.0 / R * 2)), 0.20))));
                e.h = @max(e.h, e.gold);
            } else if (Y < 84) {
                // 散らし花: 上へ行くほど疎ら
                const cs: f32 = 8.6;
                const iy = @floor(Y / cs);
                const nx = 6.2831853 * R / cs;
                const xx = x / cs + 0.5 * @mod(iy, 2);
                const ix = @floor(xx);
                const id = @mod(ix, @floor(nx)) * 37 + iy * 911;
                const hs = vm.rnd01(f32, vm.hash(f32, @bitCast(@as(i32, @intFromFloat(id)))));
                if (hs < 0.95 - Y * 0.0095) {
                    const px = (xx - ix - 0.5) * cs + (hs - 0.4) * 2.4;
                    const py = (Y / cs - iy - 0.5) * cs;
                    const r = @sqrt(px * px + py * py);
                    const an = std.math.atan2(py, px);
                    const fr = 0.95 * (0.62 + 0.38 * @cos(5 * an + hs * 40));
                    e.petal = sstep(fr, fr - 0.2, r);
                    e.gold = sstep(0.26, 0.16, r);
                    const u = px * 0.7 + py * 0.7;
                    const q = px * 0.7 - py * 0.7;
                    e.gold = @max(e.gold, sstep(1.1, 0.7, (u + 1.7) * (u + 1.7) / 0.5 + q * q / 0.05) * 0.9);
                    e.h = @max(e.petal, e.gold);
                }
            }
        } else if (sec < 12) {
            const vb = sec - 10;
            const x = g.uv[0];
            const a = if (x > pi) x - 2 * pi else x;
            // 襟ぐりに沿う帯と、前中央を下りる帯
            e = scroll(a * 12.6 + 40, (vb - 0.875) * 25, 5.27, 1.35, 0.10);
            const cy = scroll(y, a * 12.0, 6.4, 1.9, 0.115);
            e = emax(e, cy, sstep(2.6, 2.2, @abs(a * 12.0)) * sstep(0.80, 0.76, vb));
            // 斜めに広がる細い枝
            const bx = @abs(a) * 12.0;
            const by = y - 107 - bx * 1.25;
            const br = scroll(by * 0.8 + bx * 0.6 + 50, (@mod(by, 6.5) - 3.25), 3.6, 0.85, 0.075);
            e = emax(e, br, sstep(2.4, 3.2, bx) * sstep(8.6, 6.4, bx) * sstep(0.72, 0.62, vb));
        } else if (sec < 22) {
            c = pal.satin_trim;
        } else if (sec >= 40) {
            c = pal.satin_trim;
        }
        // 繻子の織り目
        const Ctx = struct { h: f32 };
        s.n = bump(g.ns, g.q, 0.03, Ctx{ .h = 0 }, struct {
            fn f(_: Ctx, x: V) f32 {
                return 0.0022 * n3(.{ x[0], x[1] * 0.22, x[2] }, 7.0, 81) + 0.012 * n3(x, 0.55, 82);
            }
        }.f);
    }
    _ = in;
    s.op = .{ .base = c * v.s(0.92), .trans = c * v.s(0.05), .f0 = v.s(0.055), .alpha = 0.24, .sheen = c * v.s(0.22) };
    if (e.petal > 0) {
        const pc = v.lerp(pal.petal_white, pal.petal_pink, 0.25 + 0.5 * e.h * 0.6);
        s.op.base = v.lerp(s.op.base, pc, e.petal * 0.92);
        s.op.alpha = std.math.lerp(s.op.alpha, 0.35, e.petal);
    }
    if (e.gold > 0) {
        const tw = 0.85 + 0.30 * @sin((g.q[0] + g.q[1] + g.q[2]) * 34); // 撚り糸
        s.op.base = v.lerp(s.op.base, @as(V, pal.gold) * v.s(0.50 * tw), e.gold);
        s.op.f0 = v.lerp(s.op.f0, @as(V, pal.gold) * v.s(0.52 * tw), e.gold);
        s.op.alpha = std.math.lerp(s.op.alpha, 0.24, e.gold);
    }
}

fn shadeSkin(s: *Surf, g: *const Geom, bounce: u32) void {
    s.kind = .skin;
    const q = P.init(g.q[0], g.q[1], g.q[2]);
    const h = body.toHead(f32, q);
    var c: V = pal.skin;
    var alpha: f32 = 0.36;
    var f0: f32 = 0.028;
    var spec: f32 = 1;
    var pore: f32 = 1;
    var lipm: f32 = 0;
    // 大きなむら
    const mott = n3(g.q, 0.9, 61) * 0.5 + n3(g.q, 2.6, 62) * 0.5;
    c = v.lerp(c, pal.skin_blush, 0.045 + 0.05 * mott);
    if (g.q[1] > 142) {
        const ax = @abs(h.x);
        // 頬・鼻先・顎・まぶたの血色
        const e2 = struct {
            fn f(x: f32, y: f32, z: f32, a: [3]f32, r: [3]f32) f32 {
                const u = (x - a[0]) / r[0];
                const w = (y - a[1]) / r[1];
                const k = (z - a[2]) / r[2];
                return @exp(-(u * u + w * w + k * k));
            }
        }.f;
        const cheek = e2(ax, h.y, h.z, .{ 4.35, -2.7, 7.0 }, .{ 1.75, 1.25, 2.6 });
        const ntip = e2(ax, h.y, h.z, .{ 0, -3.2, 10.6 }, .{ 0.9, 0.7, 0.9 });
        const chin = e2(ax, h.y, h.z, .{ 0, -9.2, 8.8 }, .{ 1.2, 0.8, 1.2 });
        c = v.lerp(c, pal.skin_blush, std.math.clamp(0.52 * cheek + 0.26 * ntip + 0.10 * chin, 0, 1));
        // 目もと
        if (h.z > 4) {
            const e = face.eyeCoord(f32, h);
            const near = sstep(1.0, 0.0, @max(e.up, e.lo)) * sstep(1.5, 1.1, @abs(e.u));
            c = v.lerp(c, pal.skin_shadow, 0.20 * near);
            const liner = gauss(@max(e.up, 0), 0.055 + 0.060 * sstep(-0.5, 0.9, e.u)) * gauss(@min(e.up, 0), 0.2) * sstep(-1.08, -0.8, e.u) * sstep(1.14, 1.0, e.u);
            // 日なたの肌は階調の肩に乗っているので、線に見せるには 1/30 まで落とす必要がある
            s.tint = v.lerp(v.s(1), pal.liner, 0.985 * sstep(0.12, 0.62, liner));
            const cr = gauss(e.cr, 0.058) * sstep(1.32, 1.0, @abs(e.u));
            s.tint = s.tint * v.lerp(v.s(1), pal.lid_line, 0.74 * cr);
            // 下まぶたの粘膜と涙丘
            const wl = gauss(@max(e.lo, 0) + @max(-e.lo, 0) * 0.35, 0.045);
            c = v.lerp(c, pal.sclera_pink, 0.65 * wl * sstep(1.0, 0.9, @abs(e.u)));
            const car = e2(e.q.x, e.q.y, 0, .{ -1.40, -0.05, 0 }, .{ 0.17, 0.12, 1 });
            c = v.lerp(c, pal.sclera_pink, 0.85 * car);
            if (wl > 0.2 or car > 0.2) alpha = 0.16;
        }
        // 唇
        const m = face.mouthCoord(f32, h);
        if (h.z > 7 and m.ax < 2.5) {
            const k = @max(sstep(1.10, 0.84, m.tu) * @as(f32, if (m.tu >= 0) 1 else 0), sstep(1.08, 0.80, m.tl) * @as(f32, if (m.tl >= 0) 1 else 0));
            const cx = sstep(2.42, 2.15, m.ax);
            lipm = k * cx;
            const inner = gauss(@max(m.tu, m.tl), 0.22);
            var lc = v.lerp(pal.lip, pal.lip_in, 0.55 * inner);
            lc = v.lerp(lc, pal.skin_blush, 0.12 + 0.12 * n3(g.q, 3.0, 63));
            c = v.lerp(c, lc, 0.93 * lipm);
            const gap = gauss(@max(m.tu, m.tl), 0.045) * cx;
            c = v.lerp(c, pal.lip_in, 0.7 * gap);
            s.tint = s.tint * v.lerp(v.s(1), pal.lip_tint, (0.22 + 0.30 * inner) * lipm);
            alpha = std.math.lerp(alpha, 0.22, lipm);
            f0 = std.math.lerp(f0, 0.036, lipm);
            pore *= 1 - lipm;
        }
        // 鼻孔の奥: 透けた赤ではなく、影の茶に沈める
        const ns = e2(ax, h.y, h.z, .{ 0.42, -3.80, 9.30 }, .{ 0.27, 0.27, 0.42 });
        s.tint = s.tint * v.lerp(v.s(1), pal.lid_line, 0.85 * sstep(0.35, 0.85, ns));
        // Tゾーンはやや艶
        const tz = e2(ax, h.y, h.z, .{ 0, -1.0, 10 }, .{ 0.7, 2.6, 2.0 }) + 0.6 * e2(ax, h.y, h.z, .{ 0, 4, 9 }, .{ 2.6, 1.6, 2 });
        alpha -= 0.05 * tz * (1 - lipm);
        spec += 0.15 * tz;
    } else {
        // 指先・関節・爪
        const hr = body.handLocalR(f32, q);
        const hl = body.handLocalL(f32, q);
        const right = hr.z > -2 and hr.dot(hr) < 500;
        const left = hl.z > -2 and hl.dot(hl) < 500;
        if (right or left) {
            const hh = if (right) hr else hl;
            const nd = if (right) body.nails(f32, hh, body.hand_r, body.thumb_r) else body.nails(f32, hh, body.hand_l, body.thumb_l);
            const tip = sstep(9, 15, hh.z);
            c = v.lerp(c, pal.skin_blush, 0.05 + 0.14 * tip);
            if (nd < 0.012) {
                c = pal.nail;
                alpha = 0.10;
                f0 = 0.045;
                pore = 0;
            }
        }
    }
    if (bounce < 1 and pore + lipm > 0) {
        const Ctx = struct { p: f32, l: f32 };
        s.n = bump(g.ns, g.q, 0.008, Ctx{ .p = pore, .l = lipm }, struct {
            fn f(k: Ctx, x: V) f32 {
                // 毛穴(細)と皮丘(中)。唇は縦じわ
                const a = 0.0050 * n3(x, 11, 64) + 0.0034 * n3(x, 26, 65);
                const b = 0.0045 * n3(.{ x[0] * 1.0, x[1] * 0.16, x[2] * 0.5 }, 9, 66);
                return a * k.p + b * k.l;
            }
        }.f);
    }
    s.op = .{ .base = c, .f0 = v.s(f0 * spec), .alpha = alpha * alpha * 1.9, .sheen = @as(V, pal.skin) * v.s(0.07 * pore) };
    s.base = c;
    s.rad = .{ 0.058, 0.033, 0.023 };
}

/// 眼球: uv[0] = 視軸からの角度(rad)、uv[1] = 周方向
fn shadeEye(s: *Surf, g: *const Geom) void {
    const r = g.uv[0]; // 虹彩中心からの距離(虹彩半径=1)
    const a = g.uv[1];
    var c: V = pal.sclera;
    if (r < 1.0) {
        const cx = @cos(a);
        const sx = @sin(a);
        const f1 = vm.vnoise(f32, P.init(cx * 9, sx * 9, r * 1.6), 71);
        const f2 = vm.vnoise(f32, P.init(cx * 24, sx * 24, r * 3.0), 72);
        const f3 = vm.vnoise(f32, P.init(cx * 4, sx * 4, r * 5.0), 73);
        const fib = 0.55 * f1 + 0.45 * f2;
        const t = std.math.clamp(r + 0.05 * f3, 0, 1);
        c = v.lerp(pal.iris_in, pal.iris_mid, sstep(0.34, 0.58, t));
        c = v.lerp(c, pal.iris_out, sstep(0.55, 0.96, t) * 0.92);
        c = c * v.s(@max(0.25, 1.0 + 0.95 * fib));
        c = v.lerp(c, pal.limbal, sstep(0.84, 0.99, r) * 0.9);
        const pu: f32 = 0.33;
        c = v.lerp(c, pal.pupil, 1 - sstep(pu - 0.02, pu + 0.03, r));
        c = @max(c, v.s(0.001));
        s.op = .{ .base = c, .f0 = v.s(0.02), .alpha = 0.3 };
    } else {
        // 強膜: 角膜縁のにじみ、目頭側の赤み、毛細血管
        const lim = gauss(r - 1.0, 0.10);
        c = v.lerp(c, pal.limbal, 0.45 * lim);
        const ves = vm.fbm(f32, P.init(g.q[0] * 4, g.q[1] * 9, g.q[2] * 4), 75, 3);
        const vv = gauss(ves, 0.035) * sstep(1.3, 2.4, r);
        c = v.lerp(c, pal.sclera_pink, 0.22 * vv + 0.22 * sstep(1.7, 2.7, r));
        s.op = .{ .base = c, .f0 = v.s(0.03), .alpha = 0.05 };
    }
}
