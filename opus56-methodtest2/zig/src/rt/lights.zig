//! 光源のサンプリング: 太陽 / 左窓ポータル越しの空 / 奥の氷煉瓦窓 / シャンデリアの灯
const std = @import("std");
const v = @import("v.zig");
const V = v.V;
const lay = @import("../ct/layout.zig");
const pal = @import("../ct/palette.zig");
const Rng = @import("bsdf.zig").Rng;
const pi = std.math.pi;

pub const haze_sigma: f32 = 1.1e-4;
pub fn inHall(p: V) bool {
    return @abs(p[0]) < lay.hall_x and p[1] > 0;
}
const sun_frame = blk: {
    @setEvalBranchQuota(10000);
    break :blk v.Frame.of(lay.sun_dir);
};
const cos_sun: f32 = @cos(lay.sun_ang);
pub const DirL = struct { d: V, li: V };
/// 太陽は照度で定義(li は f·li をそのまま足せる値)
pub fn sampleSun(r: *Rng) DirL {
    const c = 1 - r.f() * (1 - cos_sun);
    const s = @sqrt(@max(0, 1 - c * c));
    const ph = 2 * pi * r.f();
    return .{ .d = sun_frame.from(.{ s * @cos(ph), s * @sin(ph), c }), .li = pal.sun };
}
pub fn sunDisc(d: V) V {
    if (v.dot(d, lay.sun_dir) > cos_sun) return @as(V, pal.sun) * v.s(1.0 / (2 * pi * (1 - cos_sun)));
    return v.s(0);
}
pub fn sky(d: V) V {
    const y = std.math.clamp(d[1], 0, 1);
    const t = @sqrt(y);
    var c = v.lerp(pal.sky_horizon, pal.sky_zenith, t);
    const m = @max(0, v.dot(d, lay.sun_dir));
    const m4 = m * m * m * m;
    c = v.lerp(c, pal.sky_warm, 0.75 * m4);
    if (d[1] < 0) c = v.lerp(pal.sky_horizon, pal.snow_deep, @min(1, -d[1] * 3));
    return c;
}
/// 奥の窓の発光分布(朝焼けの桃色→淡青)。x,y は世界座標
pub fn window(x: f32, y: f32) V {
    const r = lay.window_rect;
    const t = std.math.clamp((y - r.o[1]) / r.w[1], 0, 1);
    const a = std.math.clamp(t * 2.4, 0, 1);
    var c = v.lerp(pal.win_low, pal.win_mid, a * a * (3 - 2 * a));
    const b = std.math.clamp((t - 0.35) / 0.65, 0, 1);
    c = v.lerp(c, pal.win_top, b * b * (3 - 2 * b));
    const e = 1 - 0.30 * (x / 300) * (x / 300);
    return c * v.s(e);
}
const n_portal = lay.portals.len;
pub const Area = struct { d: V, li: V, pdf: f32, dist: f32 };
// 選択確率: 窓 0.5 / ポータル 0.38 / 灯 0.12
const pw: f32 = 0.50;
const pp: f32 = 0.38;
const pl: f32 = 0.12;

fn rectPdf(q: *const lay.Rect, p: V, d: V) f32 {
    const n: V = q.n;
    const c = -v.dot(d, n);
    if (c <= 1e-5) return 0;
    const t = v.dot(@as(V, q.o) - p, n) / v.dot(d, n);
    if (t <= 0) return 0;
    const x = p + d * v.s(t) - @as(V, q.o);
    const u: V = q.u;
    const w: V = q.w;
    const a = v.dot(x, u) / v.dot(u, u);
    const b = v.dot(x, w) / v.dot(w, w);
    if (a < 0 or a > 1 or b < 0 or b > 1) return 0;
    return t * t / (c * q.area);
}
pub fn pdfWindow(p: V, d: V) f32 {
    return pw * rectPdf(&lay.window_rect, p, d);
}
/// ポータルは「点から見た近似立体角」で選ぶ
fn portalWeights(p: V, w: *[n_portal]f32) f32 {
    var sum: f32 = 0;
    for (&lay.portals, 0..) |*q, i| {
        const c = @as(V, q.o) + (@as(V, q.u) + @as(V, q.w)) * v.s(0.5) - p;
        const d2 = v.dot(c, c);
        w[i] = @max(0, -v.dot(c, q.n)) / (d2 * @sqrt(d2)) + 1e-9;
        sum += w[i];
    }
    return sum;
}
pub fn pdfPortal(p: V, d: V) f32 {
    var w: [n_portal]f32 = undefined;
    const sum = portalWeights(p, &w);
    var r: f32 = 0;
    for (&lay.portals, 0..) |*q, i| r += w[i] / sum * rectPdf(q, p, d);
    return pp * r;
}
fn rectSample(q: *const lay.Rect, p: V, r: *Rng) ?struct { d: V, t: f32, x: V, pdf: f32 } {
    const x = @as(V, q.o) + @as(V, q.u) * v.s(r.f()) + @as(V, q.w) * v.s(r.f());
    const e = x - p;
    const t = v.len(e);
    const d = e / v.s(t);
    const c = -v.dot(d, q.n);
    if (c < 1e-4) return null;
    return .{ .d = d, .t = t, .x = x, .pdf = t * t / (c * q.area) };
}
pub fn sampleArea(p: V, r: *Rng) ?Area {
    const x = r.f();
    if (x < pw) {
        const s = rectSample(&lay.window_rect, p, r) orelse return null;
        if (!inArch(s.x[0], s.x[1])) return null;
        return .{ .d = s.d, .li = window(s.x[0], s.x[1]), .pdf = s.pdf * pw, .dist = s.t * 0.995 - 14 };
    }
    if (x < pw + pp) {
        var w: [n_portal]f32 = undefined;
        const sum = portalWeights(p, &w);
        var k = r.f() * sum;
        var i: usize = 0;
        while (i + 1 < n_portal) : (i += 1) {
            if (k < w[i]) break;
            k -= w[i];
        }
        const s = rectSample(&lay.portals[i], p, r) orelse return null;
        return .{ .d = s.d, .li = sky(s.d), .pdf = pdfPortal(p, s.d), .dist = 1e30 };
    }
    // 灯: 点光源的に球の立体角から
    const i: usize = @min(lay.n_lamp - 1, @as(usize, @intFromFloat(r.f() * lay.n_lamp)));
    const e = @as(V, lay.lamps[i]) - p;
    const d2 = v.dot(e, e);
    const t = @sqrt(d2);
    const s2 = lay.lamp_r * lay.lamp_r / d2;
    if (s2 >= 0.5) return null;
    const cm = @sqrt(1 - s2);
    const c = 1 - r.f() * (1 - cm);
    const s = @sqrt(@max(0, 1 - c * c));
    const ph = 2 * pi * r.f();
    const d = v.Frame.of(e / v.s(t)).from(.{ s * @cos(ph), s * @sin(ph), c });
    // MIS なし(命中側は 0)なので pdf は大きく見せず実値、重みは呼び側で ~1 になる
    return .{ .d = d, .li = pal.candle, .pdf = pl / lay.n_lamp / (2 * pi * (1 - cm)), .dist = t - lay.lamp_r * 1.6 };
}
pub fn inArch(x: f32, y: f32) bool {
    const a = lay.apse;
    if (@abs(x) > a.half or y < a.sill) return false;
    if (y <= a.spring) return true;
    const c = @abs(x) + a.r - a.half;
    const dy = y - a.spring;
    return c * c + dy * dy < a.r * a.r;
}
