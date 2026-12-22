//! 広間の寸法と配置(単位 cm、y 上、+z がカメラ側)。全部 comptime 定数。
const std = @import("std");
const vm = @import("../base/vm.zig");
const pal = @import("palette.zig");

pub const hall_x: f32 = 480;
pub const hall_z0: f32 = -1000;
pub const hall_z1: f32 = 1100;
pub const spring_y: f32 = 604;
pub const vault_r: f32 = 600;
pub const vault_c: f32 = 120; // 尖頭ヴォールトの円中心オフセット
pub const bay: f32 = 300;
pub const col_x: f32 = 372;
pub const col_z = [_]f32{ 750, 450, 150, -150, -450, -750 };
pub const bay_z = [_]f32{ 900, 600, 300, 0, -300, -600, -900 };

/// 尖頭アーチの開口(壁内の2次元)
pub const Arch = struct { cx: f32, sill: f32, spring: f32, half: f32, r: f32 };
pub fn archTop(a: Arch) f32 {
    const c = a.r - a.half;
    return a.spring + @sqrt(a.r * a.r - c * c);
}
pub const left_win: Arch = .{ .cx = 0, .sill = 130, .spring = 440, .half = 86, .r = 190 };
pub const apse: Arch = .{ .cx = 0, .sill = 40, .spring = 330, .half = 300, .r = 520 };
pub const window_z: f32 = -1030;

/// 太陽の方向(原点から太陽へ)。方位は -x から +z へ az、仰角 el
pub const sun_dir: [3]f32 = blk: {
    @setEvalBranchQuota(10000);
    const az: f32 = 27.0 * std.math.pi / 180.0;
    const el: f32 = 26.0 * std.math.pi / 180.0;
    break :blk .{ -vm.cos(el) * vm.cos(az), vm.sin(el), vm.cos(el) * vm.sin(az) };
};
pub const sun_ang: f32 = 0.022; // 角半径(氷晶でにじんだ太陽)

pub const Rect = struct { o: [3]f32, u: [3]f32, w: [3]f32, n: [3]f32, area: f32 };
/// 左壁の窓 = 天空光の入り口(ポータル)
pub const portals: [bay_z.len]Rect = blk: {
    var r: [bay_z.len]Rect = undefined;
    for (&r, bay_z) |*p, z| {
        const h = archTop(left_win) - left_win.sill;
        p.* = .{ .o = .{ -hall_x - 1, left_win.sill, z - left_win.half }, .u = .{ 0, 0, 2 * left_win.half }, .w = .{ 0, h, 0 }, .n = .{ 1, 0, 0 }, .area = 2 * left_win.half * h };
    }
    break :blk r;
};
pub const window_rect: Rect = blk: {
    const h = archTop(apse) - apse.sill;
    break :blk .{ .o = .{ -apse.half, apse.sill, window_z }, .u = .{ 2 * apse.half, 0, 0 }, .w = .{ 0, h, 0 }, .n = .{ 0, 0, 1 }, .area = 2 * apse.half * h };
};

// ---- 主役の配置 ----
pub const pedestal = struct {
    pub const c = [3]f32{ -165, 0, -30 };
    pub const half = [3]f32{ 118, 36, 56 }; // 半寸
};
pub const princess_pos = [3]f32{ 28.683, 0, 1.921 };
pub const swan_pos = [3]f32{ 236, 0, -66 };
pub const chandelier_pos = [3]f32{ 0, 446, -300 };

/// シャンデリアの灯り(2段の輪)
pub const n_lamp = 18;
pub const lamps: [n_lamp][3]f32 = blk: {
    @setEvalBranchQuota(100000);
    var r: [n_lamp][3]f32 = undefined;
    for (&r, 0..) |*p, i| {
        const outer = i < 12;
        const k: f32 = @floatFromInt(if (outer) i else i - 12);
        const n: f32 = if (outer) 12 else 6;
        const a = (k + (if (outer) 0.0 else 0.5)) * 2 * std.math.pi / n;
        const rad: f32 = if (outer) 96 else 54;
        const y: f32 = if (outer) 0 else 42;
        p.* = .{ chandelier_pos[0] + rad * vm.cos(a), chandelier_pos[1] + y + 13, chandelier_pos[2] + rad * vm.sin(a) };
    }
    break :blk r;
};
pub const lamp_r: f32 = 1.9;
