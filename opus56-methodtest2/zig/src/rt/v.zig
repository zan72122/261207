//! 実行時の3次元ベクトル(@Vector(3,f32) は演算子が使える)
const std = @import("std");
pub const V = @Vector(3, f32);
pub inline fn s(x: f32) V {
    return @splat(x);
}
pub inline fn dot(a: V, b: V) f32 {
    return @reduce(.Add, a * b);
}
pub inline fn cross(a: V, b: V) V {
    const a1 = @shuffle(f32, a, undefined, [3]i32{ 1, 2, 0 });
    const a2 = @shuffle(f32, a, undefined, [3]i32{ 2, 0, 1 });
    const b1 = @shuffle(f32, b, undefined, [3]i32{ 2, 0, 1 });
    const b2 = @shuffle(f32, b, undefined, [3]i32{ 1, 2, 0 });
    return a1 * b1 - a2 * b2;
}
pub inline fn len(a: V) f32 {
    return @sqrt(dot(a, a));
}
pub inline fn norm(a: V) V {
    return a * s(1.0 / @max(len(a), 1e-20));
}
pub inline fn lerp(a: V, b: V, t: f32) V {
    return a + (b - a) * s(t);
}
pub inline fn maxc(a: V) f32 {
    return @reduce(.Max, a);
}
pub inline fn avg(a: V) f32 {
    return @reduce(.Add, a) * (1.0 / 3.0);
}
pub inline fn lum(a: V) f32 {
    return dot(a, .{ 0.2126, 0.7152, 0.0722 });
}
pub inline fn reflect(w: V, n: V) V {
    return n * s(2 * dot(w, n)) - w;
}
pub inline fn vexp(a: V) V {
    return .{ @exp(a[0]), @exp(a[1]), @exp(a[2]) };
}
pub const Frame = struct {
    t: V,
    b: V,
    n: V,
    pub inline fn of(n: V) Frame {
        const sg: f32 = if (n[2] >= 0) 1 else -1;
        const a = -1.0 / (sg + n[2]);
        const b = n[0] * n[1] * a;
        return .{ .t = .{ 1 + sg * n[0] * n[0] * a, sg * b, -sg * n[0] }, .b = .{ b, sg + n[1] * n[1] * a, -n[1] }, .n = n };
    }
    pub inline fn to(f: Frame, w: V) V {
        return .{ dot(w, f.t), dot(w, f.b), dot(w, f.n) };
    }
    pub inline fn from(f: Frame, w: V) V {
        return f.t * s(w[0]) + f.b * s(w[1]) + f.n * s(w[2]);
    }
};
/// 3x4 アフィン(行優先、最後の列が平行移動)
pub const M34 = extern struct {
    m: [3][4]f32 = .{ .{ 1, 0, 0, 0 }, .{ 0, 1, 0, 0 }, .{ 0, 0, 1, 0 } },
    pub inline fn point(a: *const M34, p: V) V {
        return .{
            a.m[0][0] * p[0] + a.m[0][1] * p[1] + a.m[0][2] * p[2] + a.m[0][3],
            a.m[1][0] * p[0] + a.m[1][1] * p[1] + a.m[1][2] * p[2] + a.m[1][3],
            a.m[2][0] * p[0] + a.m[2][1] * p[1] + a.m[2][2] * p[2] + a.m[2][3],
        };
    }
    pub inline fn dir(a: *const M34, p: V) V {
        return .{
            a.m[0][0] * p[0] + a.m[0][1] * p[1] + a.m[0][2] * p[2],
            a.m[1][0] * p[0] + a.m[1][1] * p[1] + a.m[1][2] * p[2],
            a.m[2][0] * p[0] + a.m[2][1] * p[1] + a.m[2][2] * p[2],
        };
    }
    /// 転置を掛ける(逆行列に対して使えば法線変換)
    pub inline fn dirT(a: *const M34, p: V) V {
        return .{
            a.m[0][0] * p[0] + a.m[1][0] * p[1] + a.m[2][0] * p[2],
            a.m[0][1] * p[0] + a.m[1][1] * p[1] + a.m[2][1] * p[2],
            a.m[0][2] * p[0] + a.m[1][2] * p[1] + a.m[2][2] * p[2],
        };
    }
    pub fn inverse(a: M34) M34 {
        const m = a.m;
        const c0 = m[1][1] * m[2][2] - m[1][2] * m[2][1];
        const c1 = m[1][2] * m[2][0] - m[1][0] * m[2][2];
        const c2 = m[1][0] * m[2][1] - m[1][1] * m[2][0];
        const id = 1.0 / (m[0][0] * c0 + m[0][1] * c1 + m[0][2] * c2);
        var r: M34 = undefined;
        r.m[0][0] = c0 * id;
        r.m[1][0] = c1 * id;
        r.m[2][0] = c2 * id;
        r.m[0][1] = (m[0][2] * m[2][1] - m[0][1] * m[2][2]) * id;
        r.m[1][1] = (m[0][0] * m[2][2] - m[0][2] * m[2][0]) * id;
        r.m[2][1] = (m[0][1] * m[2][0] - m[0][0] * m[2][1]) * id;
        r.m[0][2] = (m[0][1] * m[1][2] - m[0][2] * m[1][1]) * id;
        r.m[1][2] = (m[0][2] * m[1][0] - m[0][0] * m[1][2]) * id;
        r.m[2][2] = (m[0][0] * m[1][1] - m[0][1] * m[1][0]) * id;
        for (0..3) |i| r.m[i][3] = -(r.m[i][0] * m[0][3] + r.m[i][1] * m[1][3] + r.m[i][2] * m[2][3]);
        return r;
    }
};
pub fn octEnc(n0: V) u32 {
    const n = n0 * s(1.0 / (@abs(n0[0]) + @abs(n0[1]) + @abs(n0[2]) + 1e-30));
    var x = n[0];
    var y = n[1];
    if (n[2] < 0) {
        const ox = x;
        x = (1 - @abs(y)) * (if (ox >= 0) @as(f32, 1) else -1);
        y = (1 - @abs(ox)) * (if (y >= 0) @as(f32, 1) else -1);
    }
    const ix: u16 = @intFromFloat(std.math.clamp((x * 0.5 + 0.5) * 65535.0 + 0.5, 0, 65535));
    const iy: u16 = @intFromFloat(std.math.clamp((y * 0.5 + 0.5) * 65535.0 + 0.5, 0, 65535));
    return @as(u32, ix) | (@as(u32, iy) << 16);
}
pub inline fn octDec(e: u32) V {
    const x = @as(f32, @floatFromInt(e & 0xffff)) * (2.0 / 65535.0) - 1;
    const y = @as(f32, @floatFromInt(e >> 16)) * (2.0 / 65535.0) - 1;
    const z = 1 - @abs(x) - @abs(y);
    var v: V = .{ x, y, z };
    if (z < 0) v = .{ (1 - @abs(y)) * (if (x >= 0) @as(f32, 1) else -1), (1 - @abs(x)) * (if (y >= 0) @as(f32, 1) else -1), z };
    return norm(v);
}
