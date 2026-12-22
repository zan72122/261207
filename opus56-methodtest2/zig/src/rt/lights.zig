//! 光源のサンプリング: 太陽 / 左窓ポータル越しの空 / 奥の氷煉瓦窓 / シャンデリアの灯
const std = @import("std");
const v = @import("v.zig");
const V = v.V;
const vm = @import("../base/vm.zig");
const lay = @import("../ct/layout.zig");
const pal = @import("../ct/palette.zig");
const Rng = @import("bsdf.zig").Rng;
const pi = std.math.pi;

pub const haze_sigma: f32 = 1.3e-4;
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
    // 窓の外の雪嶺(方位→稜線の高さ、3重)。遠いほど空の色に溶ける
    const hz = @sqrt(d[0] * d[0] + d[2] * d[2]) + 1e-4;
    const el = d[1] / hz;
    if (el < 0.42) {
        const cx = d[0] / hz;
        const cz = d[2] / hz;
        inline for (.{ 0.255, 0.165, 0.075 }, .{ 0.62, 0.40, 0.16 }, .{ 5.0, 8.0, 13.0 }, 0..) |hh, fog, fq, k| {
            const q = vm.P3(f32).init(cx * fq, cz * fq, 7.3 * @as(f32, @floatFromInt(k)));
            const n = vm.fbm(f32, q, 91 + k, 6);
            const ridge = hh * (1 + 0.85 * n) + 0.03 * (1 - @abs(vm.vnoise(f32, vm.P3(f32).init(q.x * 2.7, q.y * 2.7, q.z), 95 + k)));
            if (el < ridge) {
                // 稜線から落ちる斜面の陰影: 太陽の側は暖かく、反対側は青い
                // 尾根は下るほど横へ枝分かれする: 高さで座標をずらした折れ目(|雑音|)を重ねる
                const f1 = @abs(vm.vnoise(f32, vm.P3(f32).init(q.x * 3.0 + el * 6, q.y * 3.0, q.z + el * 5), 97 + k));
                const f2 = @abs(vm.vnoise(f32, vm.P3(f32).init(q.x * 8.0 - el * 22, q.y * 8.0, q.z + el * 16), 98 + k));
                const f3 = vm.vnoise(f32, vm.P3(f32).init(q.x * 22.0 + el * 60, q.y * 22.0, q.z + el * 50), 99 + k);
                const lit = std.math.clamp(0.10 + 1.7 * f1 + 0.9 * f2 + 0.30 * f3, 0, 1);
                const mt = v.lerp(pal.ridge_shade, pal.ridge_lit, lit * std.math.clamp(0.35 + (el / ridge), 0, 1));
                c = v.lerp(mt, c, fog + 0.25 * std.math.clamp(1 - el / hh, 0, 1) * (1 - fog));
            }
        }
    }
    if (d[1] < 0) c = v.lerp(c, pal.ridge_lit, @min(1, -d[1] * 6));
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
