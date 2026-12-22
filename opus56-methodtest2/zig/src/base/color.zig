//! 色の法律。全ての色は OKLCH で宣言し、comptime で線形 sRGB へ変換する。
//! 純白・純黒・彩度ゼロ・色域外は @compileError になる(=ビルドが通った時点で規則違反が無い)。
const std = @import("std");
const vm = @import("vm.zig");

pub const RGB = [3]f32;

pub fn oklabToLinear(L: f32, a: f32, b: f32) RGB {
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    const l = l_ * l_ * l_;
    const m = m_ * m_ * m_;
    const s = s_ * s_ * s_;
    return .{
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
    };
}
fn cbrt(x: f32) f32 {
    if (x <= 0) return 0;
    var y = vm.pow(x, 1.0 / 3.0);
    y = y - (y * y * y - x) / (3 * y * y);
    return y;
}
pub fn linearToOklab(c: RGB) [3]f32 {
    const l = cbrt(0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2]);
    const m = cbrt(0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2]);
    const s = cbrt(0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2]);
    return .{
        0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
    };
}
fn rad(h: f32) f32 {
    return h * std.math.pi / 180.0;
}
fn raw(L: f32, C: f32, H: f32) RGB {
    return oklabToLinear(L, C * vm.cos(rad(H)), C * vm.sin(rad(H)));
}
/// 反射率・表示色。L∈(0,1)、C>0、色域内を強制
pub fn lch(comptime L: f32, comptime C: f32, comptime H: f32) RGB {
    return comptime blk: {
        @setEvalBranchQuota(100000);
        if (L >= 0.995) @compileError("純白は禁止");
        if (L <= 0.02) @compileError("純黒は禁止");
        if (C < 0.002) @compileError("彩度ゼロの灰は禁止");
        const c = raw(L, C, H);
        for (c) |v| if (v < -0.0005 or v > 1.0005) @compileError(std.fmt.comptimePrint("sRGB 色域外: oklch({d} {d} {d})", .{ L, C, H }));
        break :blk .{ @max(c[0], 1e-4), @max(c[1], 1e-4), @max(c[2], 1e-4) };
    };
}
/// 光源の色。OKLCH で色度を決め、強度(線形倍率)を別に持つ
pub fn light(comptime L: f32, comptime C: f32, comptime H: f32, comptime power: f32) RGB {
    return comptime blk: {
        const c = lch(L, C, H);
        break :blk .{ c[0] * power, c[1] * power, c[2] * power };
    };
}
/// 吸収係数: 厚み d(cm) を透過した色が target になる Beer–Lambert の σa
pub fn absorb(comptime target: RGB, comptime d: f32) RGB {
    return comptime blk: {
        @setEvalBranchQuota(100000);
        break :blk .{ -vm.log(target[0]) / d, -vm.log(target[1]) / d, -vm.log(target[2]) / d };
    };
}

test "oklch law" {
    const c = lch(0.7, 0.1, 210);
    const lab = linearToOklab(c);
    try std.testing.expectApproxEqAbs(@as(f32, 0.7), lab[0], 1e-3);
    try std.testing.expectApproxEqAbs(@as(f32, 0.1), @sqrt(lab[1] * lab[1] + lab[2] * lab[2]), 1e-3);
}
