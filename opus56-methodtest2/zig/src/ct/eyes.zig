//! 眼球(強膜+虹彩)と角膜。目の局所座標で作り、頭局所→プリンセス局所へ移して焼く。
const std = @import("std");
const vm = @import("../base/vm.zig");
const pose = @import("pose.zig");
const face = @import("face.zig");
const grid = @import("grid.zig");
const sp = vm.sp;
const V3 = pose.V3;

pub const iris_r: f32 = 0.735;
const Side = struct { sgn: f32, g: pose.M3 };
/// 視線: 触れている手を見る。目の局所座標での視軸
fn side(sgn: f32) Side {
    @setEvalBranchQuota(100000);
    // 鏡映した頭局所(|x| 空間)へ
    const t: V3 = .{ pose.gaze_h[0] * sgn, pose.gaze_h[1], pose.gaze_h[2] };
    // 視線角は頭座標で少し控えめに(両目が平行を保つよう、目の軸ではなく頭の軸で縮める)
    const w = pose.norm(pose.sub(t, face.eye_c));
    // まぶたの開きの中心 = 正面視、とみなす(開きの軸は外向き 11° だが虹彩は中央に来る)
    const d = pose.norm(.{ w[0] * 0.60 - 0.035, w[1] * 0.27, w[2] });
    return .{ .sgn = sgn, .g = pose.look(d, .{ 0, 1, 0 }) };
}
pub fn toPrincess(comptime T: type, q: vm.P3(T), sgn: f32) vm.P3(T) {
    var h = q.toWorld(face.eye_m).addc(face.eye_c);
    h.x = h.x * sp(T, sgn);
    return h.toWorld(pose.head).addc(pose.head_o);
}
/// 楕円体上で方向 d に当たる点
fn onEye(comptime T: type, d: vm.P3(T), comptime grow: f32) vm.P3(T) {
    const r = face.eye_r;
    const a = d.mulv(vm.P3(T).c(.{ 1 / (r[0] + grow), 1 / (r[1] + grow), 1 / (r[2] + grow) }));
    return d.mul(sp(T, 1) / a.len());
}
fn limb(s: Side) f32 {
    // 虹彩円の平面の深さ(視軸方向)
    const T = f32;
    var z: f32 = 0;
    for (0..8) |i| {
        const a: f32 = @as(f32, @floatFromInt(i)) * 0.785398;
        const k = iris_r / 1.17;
        const d = vm.P3(T).init(k * vm.cos(a), k * vm.sin(a), 1).toWorld(s.g).norm();
        z += onEye(T, d, 0).toLocal(s.g).z / 8;
    }
    return z;
}
pub fn Ball(comptime sgn: f32) type {
    return struct {
        pub const nu = 160;
        pub const nv = 128;
        pub const wrap_u = true;
        const s = side(sgn);
        const zl = blk: {
            @setEvalBranchQuota(100000);
            break :blk limb(s);
        };
        pub fn f(comptime T: type, u: T, v: T) struct { p: vm.P3(T), a: [2]T } {
            const ph = u * sp(T, 2 * std.math.pi);
            const c = vm.cos(ph);
            const sn = vm.sin(ph);
            // v: 0..0.55 虹彩、0.55..1 強膜
            const inner = v < sp(T, 0.55);
            const r = v * sp(T, 1.0 / 0.55); // 虹彩内 0..1
            // 虹彩: 中央がわずかに奥の皿、縁の内側に段
            const ri = r * sp(T, iris_r);
            const zi = sp(T, zl - 0.045) - sp(T, 0.055) * (sp(T, 1) - r) + sp(T, 0.045) * vm.smooth(0.93, 1.0, r);
            const pi_ = vm.P3(T).init(ri * c, ri * sn, zi).toWorld(s.g);
            // 強膜
            const w = (v - sp(T, 0.55)) * sp(T, 1.0 / 0.45);
            const k0: f32 = iris_r / 1.17;
            const th0 = vm.atan2(k0, 1.0);
            const th = sp(T, th0) + w * sp(T, 2.2 - th0);
            const dd = vm.P3(T).init(vm.sin(th) * c, vm.sin(th) * sn, vm.cos(th)).toWorld(s.g);
            const ps = onEye(T, dd, 0);
            const p = vm.P3(T).init(vm.sel(inner, pi_.x, ps.x), vm.sel(inner, pi_.y, ps.y), vm.sel(inner, pi_.z, ps.z));
            const rr = vm.sel(inner, r, sp(T, 1) + (th - sp(T, th0)) * sp(T, 1.25 / iris_r));
            return .{ .p = toPrincess(T, p, sgn), .a = .{ rr, ph } };
        }
    };
}
/// 角膜: 強膜に沿う縁から盛り上がるドーム(閉じた薄い体ではなく屈折面1枚+虹彩で受ける)
pub fn Cornea(comptime sgn: f32) type {
    return struct {
        pub const nu = 96;
        pub const nv = 40;
        pub const wrap_u = true;
        const s = side(sgn);
        const zl = blk: {
            @setEvalBranchQuota(100000);
            break :blk limb(s);
        };
        pub fn f(comptime T: type, u: T, v: T) struct { p: vm.P3(T), a: [2]T } {
            const ph = u * sp(T, 2 * std.math.pi);
            const r = v * sp(T, 1.16);
            const k = r * sp(T, iris_r / 1.17);
            const d = vm.P3(T).init(k * vm.cos(ph), k * vm.sin(ph), sp(T, 1)).toWorld(s.g).norm();
            const base = onEye(T, d, 0);
            // 縁で 0、中央で +0.10 の滑らかな膨らみ
            const x = vm.sat(sp(T, 1) - v);
            const b = sp(T, 0.115) * x * x * (sp(T, 3) - sp(T, 2) * x) - sp(T, 0.004) + vm.sp(T, 0.012) * vm.smooth(0.0, 0.25, x);
            const g = vm.P3(T).c(s.g[2]);
            return .{ .p = toPrincess(T, base.add(g.mul(b)), sgn), .a = .{ r, ph } };
        }
    };
}
