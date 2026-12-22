//! 段階多相(stage-polymorphic)な数学。
//! 同じ関数が (a) comptime の幅広 @Vector、(b) ネイティブ AVX レーン、(c) スカラ f32 で動く。
//! libm を使わず多項式で書いてあるので、comptime とネイティブの結果がビット一致する。
const std = @import("std");

pub inline fn isVec(comptime T: type) bool {
    return @typeInfo(T) == .vector;
}
pub inline fn lanes(comptime T: type) comptime_int {
    return if (isVec(T)) @typeInfo(T).vector.len else 1;
}
/// T と同じレーン数で要素型だけ替える
pub fn Like(comptime T: type, comptime E: type) type {
    return if (isVec(T)) @Vector(lanes(T), E) else E;
}
pub inline fn sp(comptime T: type, x: f32) T {
    return if (comptime isVec(T)) @splat(x) else x;
}
inline fn spi(comptime T: type, comptime E: type, x: E) Like(T, E) {
    return if (comptime isVec(T)) @splat(x) else x;
}
pub inline fn sel(c: anytype, a: anytype, b: @TypeOf(a)) @TypeOf(a) {
    if (comptime isVec(@TypeOf(a))) return @select(f32, c, a, b);
    return if (c) a else b;
}
pub inline fn clamp(x: anytype, lo: f32, hi: f32) @TypeOf(x) {
    const T = @TypeOf(x);
    return @min(@max(x, sp(T, lo)), sp(T, hi));
}
pub inline fn sqrt0(comptime T: type, x: T) T {
    return @sqrt(@max(x, sp(T, 0)));
}
/// 0,1,0,1,… (偶奇)
pub inline fn mod2(comptime T: type, k: T) T {
    return k - @floor((k + sp(T, 0.01)) * sp(T, 0.5)) * sp(T, 2);
}
pub inline fn sat(x: anytype) @TypeOf(x) {
    return clamp(x, 0, 1);
}
pub inline fn mix(a: anytype, b: @TypeOf(a), t: @TypeOf(a)) @TypeOf(a) {
    return a + (b - a) * t;
}
pub inline fn smooth(e0: f32, e1: f32, x: anytype) @TypeOf(x) {
    const T = @TypeOf(x);
    const t = sat((x - sp(T, e0)) * sp(T, 1.0 / (e1 - e0)));
    return t * t * (sp(T, 3) - sp(T, 2) * t);
}
/// 滑らかな最小値(二次多項式)
pub inline fn smin(a: anytype, b: @TypeOf(a), k: f32) @TypeOf(a) {
    const T = @TypeOf(a);
    const h = @max(sp(T, k) - @abs(a - b), sp(T, 0)) * sp(T, 1.0 / k);
    return @min(a, b) - h * h * sp(T, k * 0.25);
}
pub inline fn smax(a: anytype, b: @TypeOf(a), k: f32) @TypeOf(a) {
    return -smin(-a, -b, k);
}

pub fn exp(x0: anytype) @TypeOf(x0) {
    const T = @TypeOf(x0);
    const x = clamp(x0, -87, 87);
    const n = @floor(x * sp(T, 1.44269504088896341) + sp(T, 0.5));
    const r = x - n * sp(T, 0.693359375) + n * sp(T, 2.12194440e-4);
    var y = sp(T, 1.9875691500e-4);
    y = y * r + sp(T, 1.3981999507e-3);
    y = y * r + sp(T, 8.3334519073e-3);
    y = y * r + sp(T, 4.1665795894e-2);
    y = y * r + sp(T, 1.6666665459e-1);
    y = y * r + sp(T, 5.0000001201e-1);
    y = y * r * r + r + sp(T, 1);
    const I = Like(T, i32);
    const ni: I = @intFromFloat(n);
    const shl: Like(T, u5) = spi(T, u5, 23);
    const bits: I = (ni + spi(T, i32, 127)) << shl;
    const s: T = @bitCast(bits);
    return y * s;
}
pub fn log(x0: anytype) @TypeOf(x0) {
    const T = @TypeOf(x0);
    const I = Like(T, i32);
    const x = @max(x0, sp(T, 1.2e-38));
    const xb: I = @bitCast(x);
    const shr: Like(T, u5) = spi(T, u5, 23);
    var e: T = @floatFromInt((xb >> shr) - spi(T, i32, 126));
    var m: T = @bitCast((xb & spi(T, i32, 0x007fffff)) | spi(T, i32, 0x3f000000));
    const small = m < sp(T, 0.707106781186547524);
    e = e - sel(small, sp(T, 1), sp(T, 0));
    m = m + sel(small, m, sp(T, 0)) - sp(T, 1);
    const z = m * m;
    var y = sp(T, 7.0376836292e-2);
    y = y * m + sp(T, -1.1514610310e-1);
    y = y * m + sp(T, 1.1676998740e-1);
    y = y * m + sp(T, -1.2420140846e-1);
    y = y * m + sp(T, 1.4249322787e-1);
    y = y * m + sp(T, -1.6668057665e-1);
    y = y * m + sp(T, 2.0000714765e-1);
    y = y * m + sp(T, -2.4999993993e-1);
    y = y * m + sp(T, 3.3333331174e-1);
    y = y * m * z;
    y = y + e * sp(T, -2.12194440e-4) - z * sp(T, 0.5);
    return m + y + e * sp(T, 0.693359375);
}
pub fn pow(x: anytype, e: f32) @TypeOf(x) {
    const T = @TypeOf(x);
    const r = exp(log(x) * sp(T, e));
    return sel(x <= sp(T, 0), sp(T, 0), r);
}
pub fn sin(x0: anytype) @TypeOf(x0) {
    const T = @TypeOf(x0);
    // [-pi/2, pi/2] へ折り返し
    const k = @floor(x0 * sp(T, 0.318309886183790672) + sp(T, 0.5));
    const r = (x0 - k * sp(T, 3.140625)) - k * sp(T, 9.67653589793e-4);
    const odd = k - sp(T, 2) * @floor(k * sp(T, 0.5));
    const r2 = r * r;
    var y = sp(T, 2.6083159809786593e-6);
    y = y * r2 + sp(T, -1.981069071916863e-4);
    y = y * r2 + sp(T, 8.333078585565090e-3);
    y = y * r2 + sp(T, -1.6666659712791443e-1);
    y = y * r2 * r + r;
    return y * (sp(T, 1) - sp(T, 2) * odd);
}
pub fn cos(x: anytype) @TypeOf(x) {
    const T = @TypeOf(x);
    return sin(x + sp(T, 1.5707963267948966));
}
pub fn atan2(y: anytype, x: @TypeOf(y)) @TypeOf(y) {
    const T = @TypeOf(y);
    const ax = @abs(x);
    const ay = @abs(y);
    const mx = @max(ax, ay);
    const mn = @min(ax, ay);
    const a = mn / @max(mx, sp(T, 1e-30));
    const s = a * a;
    var r = sp(T, -0.0040540580);
    r = r * s + sp(T, 0.0218612288);
    r = r * s + sp(T, -0.0559098861);
    r = r * s + sp(T, 0.0964200441);
    r = r * s + sp(T, -0.1390853351);
    r = r * s + sp(T, 0.1994653599);
    r = r * s + sp(T, -0.3332985605);
    r = r * s + sp(T, 0.9999993329);
    r = r * a;
    r = sel(ay > ax, sp(T, 1.57079632679) - r, r);
    r = sel(x < sp(T, 0), sp(T, 3.14159265359) - r, r);
    return sel(y < sp(T, 0), -r, r);
}

/// SoA の3次元ベクトル。T は f32 か @Vector(L,f32)
pub fn P3(comptime T: type) type {
    return struct {
        x: T,
        y: T,
        z: T,
        const S = @This();
        pub inline fn init(x: T, y: T, z: T) S {
            return .{ .x = x, .y = y, .z = z };
        }
        pub inline fn c(v: [3]f32) S {
            return .{ .x = sp(T, v[0]), .y = sp(T, v[1]), .z = sp(T, v[2]) };
        }
        pub inline fn add(a: S, b: S) S {
            return .{ .x = a.x + b.x, .y = a.y + b.y, .z = a.z + b.z };
        }
        pub inline fn sub(a: S, b: S) S {
            return .{ .x = a.x - b.x, .y = a.y - b.y, .z = a.z - b.z };
        }
        pub inline fn mul(a: S, s: T) S {
            return .{ .x = a.x * s, .y = a.y * s, .z = a.z * s };
        }
        pub inline fn mulv(a: S, b: S) S {
            return .{ .x = a.x * b.x, .y = a.y * b.y, .z = a.z * b.z };
        }
        pub inline fn subc(a: S, v: [3]f32) S {
            return .{ .x = a.x - sp(T, v[0]), .y = a.y - sp(T, v[1]), .z = a.z - sp(T, v[2]) };
        }
        pub inline fn addc(a: S, v: [3]f32) S {
            return .{ .x = a.x + sp(T, v[0]), .y = a.y + sp(T, v[1]), .z = a.z + sp(T, v[2]) };
        }
        pub inline fn dot(a: S, b: S) T {
            return a.x * b.x + a.y * b.y + a.z * b.z;
        }
        pub inline fn dotc(a: S, v: [3]f32) T {
            return a.x * sp(T, v[0]) + a.y * sp(T, v[1]) + a.z * sp(T, v[2]);
        }
        pub inline fn cross(a: S, b: S) S {
            return .{ .x = a.y * b.z - a.z * b.y, .y = a.z * b.x - a.x * b.z, .z = a.x * b.y - a.y * b.x };
        }
        pub inline fn len(a: S) T {
            return @sqrt(a.dot(a));
        }
        pub inline fn norm(a: S) S {
            return a.mul(sp(T, 1) / @max(a.len(), sp(T, 1e-20)));
        }
        pub inline fn mix3(a: S, b: S, t: T) S {
            return a.add(b.sub(a).mul(t));
        }
        /// 行ベクトル表現の回転(行 = 局所軸)で、世界→局所
        pub inline fn toLocal(a: S, m: [3][3]f32) S {
            return .{ .x = a.dotc(m[0]), .y = a.dotc(m[1]), .z = a.dotc(m[2]) };
        }
        pub inline fn toWorld(a: S, m: [3][3]f32) S {
            return .{
                .x = a.x * sp(T, m[0][0]) + a.y * sp(T, m[1][0]) + a.z * sp(T, m[2][0]),
                .y = a.x * sp(T, m[0][1]) + a.y * sp(T, m[1][1]) + a.z * sp(T, m[2][1]),
                .z = a.x * sp(T, m[0][2]) + a.y * sp(T, m[1][2]) + a.z * sp(T, m[2][2]),
            };
        }
    };
}

// ---- 整数ハッシュ雑音(表を持たないので comptime でも安い) ----
pub fn hash(comptime T: type, x: Like(T, u32)) Like(T, u32) {
    const sh = struct {
        inline fn s(n: u5) Like(T, u5) {
            return spi(T, u5, n);
        }
    }.s;
    var h = x;
    h ^= h >> sh(16);
    h *%= spi(T, u32, 0x7feb352d);
    h ^= h >> sh(15);
    h *%= spi(T, u32, 0x846ca68b);
    h ^= h >> sh(16);
    return h;
}
pub inline fn rnd01(comptime T: type, h: Like(T, u32)) T {
    const sh: Like(T, u5) = spi(T, u5, 9);
    const one: Like(T, u32) = spi(T, u32, 0x3f800000);
    const f: T = @bitCast((h >> sh) | one);
    return f - sp(T, 1);
}
fn cell(comptime T: type, ix: Like(T, i32), iy: Like(T, i32), iz: Like(T, i32), seed: u32) Like(T, u32) {
    const U = Like(T, u32);
    const a: U = @bitCast(ix);
    const b: U = @bitCast(iy);
    const c: U = @bitCast(iz);
    return hash(T, (a *% spi(T, u32, 0x9E3779B1)) ^ hash(T, (b *% spi(T, u32, 0x85EBCA77)) ^ hash(T, (c *% spi(T, u32, 0xC2B2AE3D)) +% spi(T, u32, seed))));
}
/// 値雑音 [-1,1](5次補間)
pub fn vnoise(comptime T: type, p: P3(T), seed: u32) T {
    const I = Like(T, i32);
    const fx = @floor(p.x);
    const fy = @floor(p.y);
    const fz = @floor(p.z);
    const ix: I = @intFromFloat(fx);
    const iy: I = @intFromFloat(fy);
    const iz: I = @intFromFloat(fz);
    const q = struct {
        inline fn f(t: T) T {
            return t * t * t * (t * (t * sp(T, 6) - sp(T, 15)) + sp(T, 10));
        }
    }.f;
    const u = q(p.x - fx);
    const v = q(p.y - fy);
    const w = q(p.z - fz);
    const one = spi(T, i32, 1);
    const c = struct {
        inline fn f(a: I, b: I, d: I, s: u32) T {
            return rnd01(T, cell(T, a, b, d, s));
        }
    }.f;
    const x00 = mix(c(ix, iy, iz, seed), c(ix + one, iy, iz, seed), u);
    const x10 = mix(c(ix, iy + one, iz, seed), c(ix + one, iy + one, iz, seed), u);
    const x01 = mix(c(ix, iy, iz + one, seed), c(ix + one, iy, iz + one, seed), u);
    const x11 = mix(c(ix, iy + one, iz + one, seed), c(ix + one, iy + one, iz + one, seed), u);
    return mix(mix(x00, x10, v), mix(x01, x11, v), w) * sp(T, 2) - sp(T, 1);
}
pub fn fbm(comptime T: type, p0: P3(T), seed: u32, comptime oct: comptime_int) T {
    var p = p0;
    var a: f32 = 0.5;
    var s = sp(T, 0);
    comptime var o = 0;
    inline while (o < oct) : (o += 1) {
        s += sp(T, a) * vnoise(T, p, seed +% o *% 1013);
        // 格子の整列を崩すため回転しながら倍化
        p = P3(T).init(
            p.x * sp(T, 1.62) + p.y * sp(T, 1.18) + sp(T, 17.3),
            p.y * sp(T, 1.62) - p.x * sp(T, 1.18) + sp(T, 5.1),
            p.z * sp(T, 2.02) + sp(T, 9.7),
        );
        a *= 0.5;
    }
    return s;
}

// ---- スプライン ----
/// 一様キーでない1次元の単調性つき3次補間(キーは comptime 表)
pub fn curve1(comptime keys: []const [2]f32, x: anytype) @TypeOf(x) {
    const T = @TypeOf(x);
    const n = keys.len;
    // PCHIP の傾きを comptime で決める
    const m = comptime blk: {
        @setEvalBranchQuota(100000);
        var d: [n]f32 = @splat(0);
        var s: [n]f32 = @splat(0);
        for (0..n - 1) |i| s[i] = (keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]);
        d[0] = s[0];
        d[n - 1] = s[n - 2];
        for (1..n - 1) |i| {
            if (s[i - 1] * s[i] <= 0) {
                d[i] = 0;
            } else {
                const h0 = keys[i][0] - keys[i - 1][0];
                const h1 = keys[i + 1][0] - keys[i][0];
                const w1 = 2 * h1 + h0;
                const w2 = h1 + 2 * h0;
                d[i] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]);
            }
        }
        break :blk d;
    };
    var r = sp(T, keys[0][1]);
    inline for (0..n - 1) |i| {
        const x0 = keys[i][0];
        const h = keys[i + 1][0] - x0;
        const t = sat((x - sp(T, x0)) * sp(T, 1.0 / h));
        const t2 = t * t;
        const t3 = t2 * t;
        const y0 = keys[i][1];
        const y1 = keys[i + 1][1];
        const v = sp(T, y0) * (sp(T, 2) * t3 - sp(T, 3) * t2 + sp(T, 1)) + sp(T, m[i] * h) * (t3 - sp(T, 2) * t2 + t) +
            sp(T, y1) * (sp(T, 3) * t2 - sp(T, 2) * t3) + sp(T, m[i + 1] * h) * (t3 - t2);
        r = sel(x >= sp(T, x0), v, r);
    }
    return r;
}

test "stage equality" {
    @setEvalBranchQuota(1000000);
    const V = @Vector(8, f32);
    const xs: V = .{ -3.1, -0.4, 0, 0.7, 1.9, 5.5, 20.25, -60 };
    const c1 = comptime exp(xs);
    const c2 = comptime sin(xs);
    const c3 = comptime vnoise(V, .{ .x = xs, .y = xs * sp(V, 0.3), .z = xs * sp(V, 1.7) }, 7);
    var r = xs;
    _ = &r;
    try std.testing.expectEqual(c1, exp(r));
    try std.testing.expectEqual(c2, sin(r));
    try std.testing.expectEqual(c3, vnoise(V, .{ .x = r, .y = r * sp(V, 0.3), .z = r * sp(V, 1.7) }, 7));
    for (0..8) |i| {
        try std.testing.expectApproxEqRel(@exp(xs[i]), c1[i], 2e-6);
        try std.testing.expectApproxEqAbs(@sin(xs[i]), c2[i], 3e-6);
    }
    try std.testing.expectApproxEqAbs(@as(f32, 2.35619449), atan2(@as(f32, 1), -1), 1e-5);
    try std.testing.expectApproxEqAbs(@as(f32, 0.35355339), pow(@as(f32, 0.5), 1.5), 1e-6);
}
