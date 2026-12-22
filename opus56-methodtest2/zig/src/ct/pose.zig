//! プリンセスの骨格。順運動学と2関節 IK をコンパイラが解く。手が届かなければビルドが失敗する。
//! 局所座標: +z が正面、+x が本人の左、y 上、単位 cm
const std = @import("std");
const vm = @import("../base/vm.zig");
const lay = @import("layout.zig");

pub const V3 = [3]f32;
pub const M3 = [3][3]f32; // 行 = 局所軸(世界成分)
pub fn add(a: V3, b: V3) V3 {
    return .{ a[0] + b[0], a[1] + b[1], a[2] + b[2] };
}
pub fn sub(a: V3, b: V3) V3 {
    return .{ a[0] - b[0], a[1] - b[1], a[2] - b[2] };
}
pub fn scl(a: V3, s: f32) V3 {
    return .{ a[0] * s, a[1] * s, a[2] * s };
}
pub fn dot(a: V3, b: V3) f32 {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
pub fn cross(a: V3, b: V3) V3 {
    return .{ a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0] };
}
pub fn len(a: V3) f32 {
    return @sqrt(dot(a, a));
}
pub fn norm(a: V3) V3 {
    return scl(a, 1 / len(a));
}
pub fn mixp(a: V3, b: V3, t: f32) V3 {
    return add(a, scl(sub(b, a), t));
}
pub fn matMul(a: M3, b: M3) M3 {
    // 行が軸なので「b を a の座標系で表したもの」
    var r: M3 = undefined;
    for (0..3) |i| r[i] = add(add(scl(b[0], a[i][0]), scl(b[1], a[i][1])), scl(b[2], a[i][2]));
    return r;
}
pub fn toWorld(m: M3, p: V3) V3 {
    return add(add(scl(m[0], p[0]), scl(m[1], p[1])), scl(m[2], p[2]));
}
pub fn toLocal(m: M3, p: V3) V3 {
    return .{ dot(m[0], p), dot(m[1], p), dot(m[2], p) };
}
const d2r = std.math.pi / 180.0;
/// yaw(y軸), pitch(+で見上げ), roll(+で本人の左へ傾げ) の順
pub fn euler(yaw: f32, pitch: f32, roll: f32) M3 {
    const cy = vm.cos(yaw * d2r);
    const sy = vm.sin(yaw * d2r);
    const cp = vm.cos(pitch * d2r);
    const sp = vm.sin(pitch * d2r);
    const cr = vm.cos(roll * d2r);
    const sr = vm.sin(roll * d2r);
    const Y: M3 = .{ .{ cy, 0, -sy }, .{ 0, 1, 0 }, .{ sy, 0, cy } };
    const P: M3 = .{ .{ 1, 0, 0 }, .{ 0, cp, -sp }, .{ 0, sp, cp } };
    const R: M3 = .{ .{ cr, -sr, 0 }, .{ sr, cr, 0 }, .{ 0, 0, 1 } };
    return matMul(R, matMul(P, Y));
}
/// z 軸を dir に向け、y を up 寄りに
pub fn look(dir: V3, up: V3) M3 {
    const z = norm(dir);
    const x = norm(cross(up, z));
    return .{ x, cross(z, x), z };
}

pub const body_yaw: f32 = -55;
pub const root = lay.princess_pos;
pub const body: M3 = q(euler(body_yaw, 0, 0));

fn q(comptime x: anytype) @TypeOf(x) {
    return x;
}

pub const pelvis: V3 = .{ 0, 97, 0 };
pub const waist: V3 = .{ 0, 109, 0.5 };
pub const chest: V3 = .{ 0, 125, 0 };
pub const neck0: V3 = .{ 0, 141.5, -3.2 };
pub const head_o: V3 = .{ -0.3, 157.2, 1.2 };
pub const head: M3 = blk: {
    @setEvalBranchQuota(100000);
    break :blk euler(3, -7, 5);
};

pub const Arm = struct { sh: V3, el: V3, wr: V3, hand: M3 };
/// 2関節 IK。pole 側へ肘を曲げる
fn ik(sh: V3, wr: V3, la: f32, lb: f32, pole: V3) V3 {
    const d = sub(wr, sh);
    const l = len(d);
    if (l > la + lb) @compileError(std.fmt.comptimePrint("IK: 手が届かない(距離 {d} > {d})", .{ l, la + lb }));
    const a = (la * la - lb * lb + l * l) / (2 * l);
    const h = @sqrt(la * la - a * a);
    const u = scl(d, 1 / l);
    const pd = sub(pole, sh);
    const pe = norm(sub(pd, scl(u, dot(pd, u))));
    return add(add(sh, scl(u, a)), scl(pe, h));
}
/// 触れる点(プリンセス局所)と、触れる手の向き
pub const touch: V3 = .{ -13, 139, 62.6 };
pub const arm_r: Arm = blk: {
    @setEvalBranchQuota(100000);
    // 手: z=指先方向、y=手の甲の向き
    const h = look(.{ 0.10, 0.10, 1.0 }, .{ -0.35, 1.0, -0.1 });
    const sh: V3 = .{ -15.2, 136.2, -2.2 };
    const wr = add(sub(touch, scl(h[2], 16.0)), scl(h[1], 1.2));
    break :blk .{ .sh = sh, .el = ik(sh, wr, 27.5, 24.0, .{ -34, 60, 6 }), .wr = wr, .hand = h };
};
pub const arm_l: Arm = blk: {
    @setEvalBranchQuota(100000);
    const h = look(.{ -0.15, -0.62, 0.72 }, .{ 0.55, 0.60, 0.55 });
    const sh: V3 = .{ 15.2, 136.2, -2.2 };
    const wr: V3 = .{ 23.5, 95.5, 12.5 };
    break :blk .{ .sh = sh, .el = ik(sh, wr, 27.5, 24.0, .{ 40, 100, -40 }), .wr = wr, .hand = h };
};
pub fn worldOf(p: V3) V3 {
    @setEvalBranchQuota(10000);
    return add(root, toWorld(body, p));
}
/// 触れる点の世界座標(ユニコーンの鼻面はここに合わせて作る)
pub const touch_w: V3 = worldOf(touch);
/// 注視点(頭局所): 触れた所を見る
pub const gaze_h: V3 = blk: {
    @setEvalBranchQuota(10000);
    break :blk toLocal(head, sub(add(touch, .{ 0, 3, 2 }), head_o));
};
