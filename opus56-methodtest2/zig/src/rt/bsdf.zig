//! 反射模型: 層つき不透明 / 粗い誘電体(氷・水) / 毛(Chiang 2016)
const std = @import("std");
const v = @import("v.zig");
const V = v.V;
const pi = std.math.pi;

pub const Rng = struct {
    s: u64,
    inc: u64,
    pub fn init(a: u64, b: u64) Rng {
        var r: Rng = .{ .s = 0, .inc = (b << 1) | 1 };
        _ = r.next();
        r.s +%= a *% 0x9E3779B97F4A7C15;
        _ = r.next();
        return r;
    }
    pub inline fn next(r: *Rng) u32 {
        const o = r.s;
        r.s = o *% 6364136223846793005 +% r.inc;
        const x: u32 = @truncate(((o >> 18) ^ o) >> 27);
        const rot: u5 = @truncate(o >> 59);
        return std.math.rotr(u32, x, @as(u32, rot));
    }
    pub inline fn f(r: *Rng) f32 {
        return @as(f32, @floatFromInt(r.next() >> 8)) * (1.0 / 16777216.0);
    }
};

pub fn cosHemi(ra: f32, rb: f32) V {
    const a = 2 * ra - 1;
    const b = 2 * rb - 1;
    if (a == 0 and b == 0) return .{ 0, 0, 1 };
    var r: f32 = undefined;
    var ph: f32 = undefined;
    if (@abs(a) > @abs(b)) {
        r = a;
        ph = (pi / 4.0) * (b / a);
    } else {
        r = b;
        ph = pi / 2.0 - (pi / 4.0) * (a / b);
    }
    const x = r * @cos(ph);
    const y = r * @sin(ph);
    return .{ x, y, @sqrt(@max(0, 1 - x * x - y * y)) };
}

/// 誘電体フレネル(eta = 透過側/入射側)
pub fn fresnel(cosi0: f32, eta: f32) f32 {
    const cosi = @min(@abs(cosi0), 1);
    const s2 = (1 - cosi * cosi) / (eta * eta);
    if (s2 >= 1) return 1;
    const cost = @sqrt(1 - s2);
    const a = (eta * cosi - cost) / (eta * cosi + cost);
    const b = (cosi - eta * cost) / (cosi + eta * cost);
    return 0.5 * (a * a + b * b);
}
fn ggxD(h: V, a: f32) f32 {
    const t = h[2] * h[2] * (a * a - 1) + 1;
    return a * a / (pi * t * t);
}
fn lambda(w: V, a: f32) f32 {
    const c2 = w[2] * w[2];
    if (c2 >= 1) return 0;
    const t2 = (1 - c2) / @max(c2, 1e-9);
    return (@sqrt(1 + a * a * t2) - 1) * 0.5;
}
fn g1(w: V, a: f32) f32 {
    return 1 / (1 + lambda(w, a));
}
fn g2(a_: V, b_: V, a: f32) f32 {
    return 1 / (1 + lambda(a_, a) + lambda(b_, a));
}
/// 可視法線分布のサンプル(Dupuy–Benyoub の球冠法)。w.z > 0
fn vndf(w: V, a: f32, ra: f32, rb: f32) V {
    const ws = v.norm(.{ w[0] * a, w[1] * a, w[2] });
    const ph = 2 * pi * ra;
    const z = (1 - rb) * (1 + ws[2]) - ws[2];
    const st = @sqrt(@max(0, 1 - z * z));
    const h: V = .{ st * @cos(ph) + ws[0], st * @sin(ph) + ws[1], z + ws[2] };
    return v.norm(.{ h[0] * a, h[1] * a, @max(h[2], 1e-6) });
}

pub const Sample = struct { w: V, f: V, pdf: f32, delta: bool = false, trans: bool = false };
pub const Eval = struct { f: V, pdf: f32 };
pub const none: Eval = .{ .f = @splat(0), .pdf = 0 };

/// 不透明+薄膜透過(布・花弁・雪・肌の鏡面層)
pub const Opaque = struct {
    base: V, // 拡散反射率
    trans: V = @splat(0), // 拡散透過率(花弁・布)
    f0: V = @splat(0.04), // 鏡面の垂直反射率
    alpha: f32 = 0.3,
    metal: bool = false,
    sheen: V = @splat(0), // 布のけば(掠め角で増す)

    fn fr(o: *const Opaque, c: f32) V {
        const x = std.math.clamp(1 - c, 0, 1);
        const x2 = x * x;
        const k = x2 * x2 * x;
        return o.f0 + (v.s(1) - o.f0) * v.s(k * (if (o.metal) @as(f32, 1) else @min(1, 25 * v.avg(o.f0))));
    }
    fn specProb(o: *const Opaque, wo: V) f32 {
        if (o.metal) return 1;
        const f = v.avg(o.fr(@abs(wo[2])));
        const d = v.maxc(o.base) + v.maxc(o.trans);
        return std.math.clamp(f / (f + d * (1 - f) + 1e-6), 0.08, 0.92) * (if (f > 1e-5) @as(f32, 1) else 0);
    }
    fn transProb(o: *const Opaque) f32 {
        const t = v.maxc(o.trans);
        return if (t <= 0) 0 else t / (t + v.maxc(o.base) + 1e-6);
    }
    pub fn eval(o: *const Opaque, wo0: V, wi0: V) Eval {
        // wo は常に +z 側に折り返して扱う(両面)
        const sg: f32 = if (wo0[2] < 0) -1 else 1;
        const wo: V = .{ wo0[0], wo0[1], wo0[2] * sg };
        const wi: V = .{ wi0[0], wi0[1], wi0[2] * sg };
        if (wo[2] < 1e-5) return none;
        const ps = o.specProb(wo);
        const pt = o.transProb();
        if (wi[2] < 0) {
            if (pt == 0) return none;
            const c = -wi[2];
            const k = v.s(1) - o.fr(wo[2]);
            return .{ .f = o.trans * k * v.s(c / pi), .pdf = (1 - ps) * pt * c / pi };
        }
        if (wi[2] < 1e-6) return none;
        const h = v.norm(wo + wi);
        const a = @max(o.alpha, 0.0015);
        const F = o.fr(v.dot(wo, h));
        const D = ggxD(h, a);
        var f: V = F * v.s(D * g2(wo, wi, a) / (4 * wo[2]));
        const pspec = D * g1(wo, a) / (4 * wo[2]);
        if (!o.metal) {
            const k = (v.s(1) - o.fr(wo[2])) * (v.s(1) - o.fr(wi[2]));
            f += o.base * k * v.s(wi[2] / pi);
            const x = 1 - v.dot(wi, h);
            const x2 = x * x;
            f += o.sheen * v.s(x2 * x2 * x * wi[2]);
        }
        return .{ .f = f, .pdf = ps * pspec + (1 - ps) * (1 - pt) * wi[2] / pi };
    }
    pub fn sample(o: *const Opaque, wo0: V, r: *Rng) ?Sample {
        const sg: f32 = if (wo0[2] < 0) -1 else 1;
        const wo: V = .{ wo0[0], wo0[1], wo0[2] * sg };
        if (wo[2] < 1e-5) return null;
        const ps = o.specProb(wo);
        const pt = o.transProb();
        var wi: V = undefined;
        if (r.f() < ps) {
            const h = vndf(wo, @max(o.alpha, 0.0015), r.f(), r.f());
            wi = v.reflect(wo, h);
            if (wi[2] <= 1e-6) return null;
        } else {
            wi = cosHemi(r.f(), r.f());
            if (r.f() < pt) wi[2] = -wi[2];
        }
        const w0: V = .{ wi[0], wi[1], wi[2] * sg };
        const e = o.eval(wo0, w0);
        if (e.pdf < 1e-9) return null;
        return .{ .w = w0, .f = e.f / v.s(e.pdf), .pdf = e.pdf, .trans = wi[2] < 0 };
    }
};

/// 粗い誘電体。局所座標 +z が外向き法線。ior は内部の屈折率
pub const Dielectric = struct {
    ior: f32,
    alpha: f32,
    pub inline fn smooth(d: *const Dielectric) bool {
        return d.alpha < 0.004;
    }
    pub fn eval(d: *const Dielectric, wo: V, wi: V) Eval {
        if (d.smooth()) return none;
        const eta = if (wo[2] > 0) d.ior else 1 / d.ior;
        const refl = wo[2] * wi[2] > 0;
        var h: V = if (refl) wo + wi else wo + wi * v.s(eta);
        if (v.dot(h, h) < 1e-12) return none;
        h = v.norm(h);
        if (h[2] < 0) h = -h;
        const co = v.dot(wo, h);
        const ci = v.dot(wi, h);
        if (co * wo[2] <= 0 or ci * wi[2] <= 0) return none;
        const F = fresnel(co, eta);
        const D = ggxD(h, d.alpha);
        const awo: V = .{ wo[0], wo[1], @abs(wo[2]) };
        const awi: V = .{ wi[0], wi[1], @abs(wi[2]) };
        const G = g2(awo, awi, d.alpha);
        const pv = D * g1(awo, d.alpha) * @abs(co) / awo[2];
        if (refl) {
            return .{ .f = v.s(F * D * G / (4 * awo[2])), .pdf = F * pv / (4 * @abs(co)) };
        }
        const den = co + eta * ci;
        const j = eta * eta * @abs(ci) / @max(den * den, 1e-9);
        // 放射輝度の η² 圧縮は入る時と出る時で相殺するため省略
        const ft = (1 - F) * D * G * j * @abs(co) / awo[2];
        return .{ .f = v.s(ft), .pdf = (1 - F) * pv * j };
    }
    pub fn sample(d: *const Dielectric, wo: V, r: *Rng) ?Sample {
        const eta = if (wo[2] > 0) d.ior else 1 / d.ior;
        const sg: f32 = if (wo[2] > 0) 1 else -1;
        const awo: V = .{ wo[0], wo[1], wo[2] * sg };
        if (awo[2] < 1e-6) return null;
        var h: V = .{ 0, 0, 1 };
        const sm = d.smooth();
        if (!sm) h = vndf(awo, d.alpha, r.f(), r.f());
        const co = v.dot(awo, h);
        const F = fresnel(co, eta);
        var wi: V = undefined;
        var trans = false;
        if (r.f() < F) {
            wi = v.reflect(awo, h);
            if (wi[2] <= 0) return null;
        } else {
            const s2 = (1 - co * co) / (eta * eta);
            if (s2 >= 1) return null;
            const ct = @sqrt(1 - s2);
            wi = -awo * v.s(1 / eta) + h * v.s(co / eta - ct);
            wi = v.norm(wi);
            if (wi[2] >= 0) return null;
            trans = true;
        }
        if (sm) {
            return .{ .w = .{ wi[0], wi[1], wi[2] * sg }, .f = v.s(1), .pdf = 1, .delta = true, .trans = trans };
        }
        const awi: V = .{ wi[0], wi[1], @abs(wi[2]) };
        const w0: V = .{ wi[0], wi[1], wi[2] * sg };
        const e = d.eval(wo, w0);
        return .{ .w = w0, .f = v.s(g2(awo, awi, d.alpha) / g1(awo, d.alpha)), .pdf = @max(e.pdf, 1e-6), .trans = trans };
    }
};

// ---------------- 毛髪 ----------------
fn sqr(x: f32) f32 {
    return x * x;
}
fn besselI0(x: f32) f32 {
    var val: f32 = 0;
    var x2i: f32 = 1;
    var ifact: f64 = 1;
    var pow4: f64 = 1;
    for (0..10) |i| {
        if (i > 1) ifact *= @floatFromInt(i);
        val += @floatCast(x2i / (pow4 * ifact * ifact));
        x2i *= x * x;
        pow4 *= 4;
    }
    return val;
}
fn logI0(x: f32) f32 {
    if (x > 12) return x + 0.5 * (-@log(2 * pi) + @log(1 / x) + 1 / (8 * x));
    return @log(besselI0(x));
}
fn hairM(cosTi: f32, cosTo: f32, sinTi: f32, sinTo: f32, vv: f32) f32 {
    const a = cosTi * cosTo / vv;
    const b = sinTi * sinTo / vv;
    if (vv <= 0.1) return @exp(logI0(a) - b - 1 / vv + 0.6931 + @log(1 / (2 * vv)));
    return @exp(-b) * besselI0(a) / (std.math.sinh(1 / vv) * 2 * vv);
}
fn logistic(x0: f32, s: f32) f32 {
    const x = @abs(x0);
    const e = @exp(-x / s);
    return e / (s * sqr(1 + e));
}
fn logisticCDF(x: f32, s: f32) f32 {
    return 1 / (1 + @exp(-x / s));
}
fn trimLogistic(x: f32, s: f32) f32 {
    return logistic(x, s) / (logisticCDF(pi, s) - logisticCDF(-pi, s));
}
fn sampleTrim(u: f32, s: f32) f32 {
    const k = logisticCDF(pi, s) - logisticCDF(-pi, s);
    const x = -s * @log(1 / (u * k + logisticCDF(-pi, s)) - 1);
    return std.math.clamp(x, -pi, pi);
}
fn phiFn(p: f32, go: f32, gt: f32) f32 {
    return 2 * p * gt - 2 * go + p * pi;
}
fn hairN(phi: f32, p: f32, s: f32, go: f32, gt: f32) f32 {
    var d = phi - phiFn(p, go, gt);
    while (d > pi) d -= 2 * pi;
    while (d < -pi) d += 2 * pi;
    return trimLogistic(d, s);
}
fn ssqrt(x: f32) f32 {
    return @sqrt(@max(0, x));
}
fn sasin(x: f32) f32 {
    return std.math.asin(std.math.clamp(x, -1, 1));
}
pub const Hair = struct {
    h: f32,
    eta: f32 = 1.55,
    sigma: V,
    vv: [4]f32,
    s: f32,
    sin2k: [3]f32,
    cos2k: [3]f32,
    go: f32,

    pub fn init(h0: f32, sigma: V, bm: f32, bn: f32, tilt_deg: f32) Hair {
        const h = std.math.clamp(h0, -0.999, 0.999);
        const t = 0.726 * bm + 0.812 * bm * bm + 3.7 * std.math.pow(f32, bm, 20);
        const v0 = t * t;
        const s = 0.626657069 * (0.265 * bn + 1.194 * bn * bn + 5.372 * std.math.pow(f32, bn, 22));
        var r: Hair = .{ .h = h, .sigma = sigma, .vv = .{ v0, 0.25 * v0, 4 * v0, 4 * v0 }, .s = s, .sin2k = undefined, .cos2k = undefined, .go = sasin(h) };
        r.sin2k[0] = @sin(tilt_deg * pi / 180.0);
        r.cos2k[0] = ssqrt(1 - sqr(r.sin2k[0]));
        for (1..3) |i| {
            r.sin2k[i] = 2 * r.cos2k[i - 1] * r.sin2k[i - 1];
            r.cos2k[i] = sqr(r.cos2k[i - 1]) - sqr(r.sin2k[i - 1]);
        }
        return r;
    }
    const Pre = struct { sinTo: f32, cosTo: f32, phiO: f32, gt: f32, ap: [4]V, pap: [4]f32 };
    fn pre(b: *const Hair, wo: V) Pre {
        var q: Pre = undefined;
        q.sinTo = wo[0];
        q.cosTo = ssqrt(1 - sqr(wo[0]));
        q.phiO = std.math.atan2(wo[2], wo[1]);
        const sinTt = q.sinTo / b.eta;
        const cosTt = ssqrt(1 - sqr(sinTt));
        const etap = ssqrt(sqr(b.eta) - sqr(q.sinTo)) / @max(q.cosTo, 1e-4);
        const sinGt = std.math.clamp(b.h / etap, -1, 1);
        const cosGt = ssqrt(1 - sqr(sinGt));
        q.gt = sasin(sinGt);
        const T = v.vexp(-b.sigma * v.s(2 * cosGt / @max(cosTt, 1e-4)));
        const cosGo = ssqrt(1 - sqr(b.h));
        const f = fresnel(q.cosTo * cosGo, b.eta);
        q.ap[0] = v.s(f);
        q.ap[1] = T * v.s(sqr(1 - f));
        q.ap[2] = q.ap[1] * T * v.s(f);
        q.ap[3] = q.ap[2] * T * v.s(f) / (v.s(1) - T * v.s(f));
        var sum: f32 = 0;
        for (0..4) |i| {
            q.pap[i] = v.lum(q.ap[i]);
            sum += q.pap[i];
        }
        for (0..4) |i| q.pap[i] /= sum;
        return q;
    }
    fn tilt(b: *const Hair, p: usize, sinTo: f32, cosTo: f32) [2]f32 {
        return switch (p) {
            0 => .{ sinTo * b.cos2k[1] - cosTo * b.sin2k[1], @abs(cosTo * b.cos2k[1] + sinTo * b.sin2k[1]) },
            1 => .{ sinTo * b.cos2k[0] + cosTo * b.sin2k[0], @abs(cosTo * b.cos2k[0] - sinTo * b.sin2k[0]) },
            2 => .{ sinTo * b.cos2k[2] + cosTo * b.sin2k[2], @abs(cosTo * b.cos2k[2] - sinTo * b.sin2k[2]) },
            else => .{ sinTo, cosTo },
        };
    }
    /// 局所座標 x=毛の接線。返す f は |cos| 込み
    pub fn eval(b: *const Hair, wo: V, wi: V) Eval {
        const q = b.pre(wo);
        const sinTi = wi[0];
        const cosTi = ssqrt(1 - sqr(sinTi));
        const phi = std.math.atan2(wi[2], wi[1]) - q.phiO;
        var f = v.s(0);
        var pdf: f32 = 0;
        for (0..3) |p| {
            const st = b.tilt(p, q.sinTo, q.cosTo);
            const m = hairM(cosTi, st[1], sinTi, st[0], b.vv[p]);
            const n = hairN(phi, @floatFromInt(p), b.s, b.go, q.gt);
            f += q.ap[p] * v.s(m * n);
            pdf += q.pap[p] * m * n;
        }
        const m = hairM(cosTi, q.cosTo, sinTi, q.sinTo, b.vv[3]);
        f += q.ap[3] * v.s(m / (2 * pi));
        pdf += q.pap[3] * m / (2 * pi);
        return .{ .f = f, .pdf = pdf };
    }
    pub fn sample(b: *const Hair, wo: V, r: *Rng) ?Sample {
        const q = b.pre(wo);
        var x = r.f();
        var p: usize = 0;
        while (p < 3) : (p += 1) {
            if (x < q.pap[p]) break;
            x -= q.pap[p];
        }
        const st = b.tilt(p, q.sinTo, q.cosTo);
        const xa = @max(r.f(), 1e-5);
        const vv = b.vv[p];
        const cosT = 1 + vv * @log(xa + (1 - xa) * @exp(-2 / vv));
        const sinT = ssqrt(1 - sqr(cosT));
        const cp = @cos(2 * pi * r.f());
        const sinTi = std.math.clamp(-cosT * st[0] + sinT * cp * st[1], -1, 1);
        const cosTi = ssqrt(1 - sqr(sinTi));
        const u = std.math.clamp(r.f(), 1e-5, 0.99999);
        const dphi = if (p < 3) phiFn(@floatFromInt(p), b.go, q.gt) + sampleTrim(u, b.s) else 2 * pi * u;
        const ph = q.phiO + dphi;
        const wi: V = .{ sinTi, cosTi * @cos(ph), cosTi * @sin(ph) };
        const e = b.eval(wo, wi);
        if (e.pdf < 1e-9) return null;
        return .{ .w = wi, .f = e.f / v.s(e.pdf), .pdf = e.pdf };
    }
};
/// 毛の反射色から吸収係数(Chiang の近似)
pub fn hairSigma(c: V, bn: f32) V {
    const d = 5.969 - 0.215 * bn + 2.532 * bn * bn - 10.73 * bn * bn * bn + 5.574 * bn * bn * bn * bn + 0.245 * bn * bn * bn * bn * bn;
    var r: V = undefined;
    inline for (0..3) |i| r[i] = sqr(@log(@max(c[i], 1e-3)) / d);
    return r;
}

test "furnace" {
    var r = Rng.init(1, 2);
    for ([_]f32{ 0.0, 0.1, 0.4 }) |a| {
        const d: Dielectric = .{ .ior = 1.31, .alpha = a };
        for ([_]V{ v.norm(.{ 0.3, 0, 0.9 }), v.norm(.{ 0.9, 0, 0.3 }), v.norm(.{ 0.3, 0.1, -0.9 }) }) |wo| {
            var sum: f32 = 0;
            const N = 40000;
            for (0..N) |_| {
                if (d.sample(wo, &r)) |s| sum += s.f[0];
            }
            try std.testing.expect(sum / N > 0.75 and sum / N < 1.002);
            if (a > 0) {
                // eval の pdf が球面で1に積分されるか
                var p: f64 = 0;
                var fsum: f64 = 0;
                for (0..N * 8) |_| {
                    const z = 1 - 2 * r.f();
                    const ph = 2 * pi * r.f();
                    const q = @sqrt(1 - z * z);
                    const e = d.eval(wo, .{ q * @cos(ph), q * @sin(ph), z });
                    p += e.pdf;
                    fsum += e.f[0];
                }
                std.debug.print("alpha {d} pdf∫={d:.3} f∫={d:.3} mc={d:.3}\n", .{ a, p * 4 * pi / (N * 8), fsum * 4 * pi / (N * 8), sum / N });
            }
        }
    }
    for ([_]f32{ -0.8, 0.0, 0.5 }) |h| {
        const b = Hair.init(h, v.s(0), 0.3, 0.3, 2);
        var sum: f32 = 0;
        for (0..40000) |_| {
            if (b.sample(v.norm(.{ 0.3, 0.7, 0.2 }), &r)) |s| sum += s.f[0];
        }
        std.debug.print("hair h={d} mc={d:.3}\n", .{ h, sum / 40000 });
        try std.testing.expect(@abs(sum / 40000 - 1) < 0.03);
    }
    const o: Opaque = .{ .base = v.s(1), .f0 = v.s(0.04), .alpha = 0.2 };
    var sum: f32 = 0;
    for (0..40000) |_| {
        if (o.sample(v.norm(.{ 0.3, 0.7, 0.6 }), &r)) |s| sum += s.f[0];
    }
    std.debug.print("opaque mc={d:.3}\n", .{sum / 40000});
}
