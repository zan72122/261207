const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const body = @import("ct/body.zig");
const blob = @import("rt/blob.zig");
const poly = @import("bake/poly.zig");
const com = @import("bake/common.zig");
const opt = @import("opt");
const vm = @import("base/vm.zig");
const pose = @import("ct/pose.zig");
const S = struct {
    pub fn f(comptime T: type, p: vm.P3(T)) T {
        return body.skinBody(T, p);
    }
};
/// 胴は裾の下で切ってよいが、手は切ってはいけない。両手の指先が範囲に収まることをコンパイラに確かめさせる
const lo = pose.V3{ -34, 74, -18 };
const hi = pose.V3{ 34, 150, pose.touch[2] + 5 };
comptime {
    @setEvalBranchQuota(1_000_000);
    for ([_]pose.Arm{ pose.arm_r, pose.arm_l }, [_][4]body.Finger{ body.hand_r, body.hand_l }, [_]f32{ 1, -1 }) |a, h, sg| {
        for (h) |f| {
            const k = body.fkPub(f);
            const t = pose.add(a.wr, pose.toWorld(a.hand, .{ sg * k[0], k[1], k[2] }));
            for (0..3) |i| if (t[i] - 1.5 < lo[i] or t[i] + 1.5 > hi[i])
                @compileError(std.fmt.comptimePrint("指先が格子の範囲の外: ({d}, {d}, {d})", .{ t[0], t[1], t[2] }));
        }
    }
}
pub fn main(init: std.process.Init.Minimal) !void {
    var m: blob.Mesh = .{};
    const gpa = std.heap.smp_allocator;
    // 前方の範囲は触れる点から導く(定数で書くと、腕を伸ばした時に指先が切れる)
    try poly.build(gpa, S, comptime .{ .lo = lo, .hi = hi, .h = opt.h_face * 2, .lip = 1.8, .open = "y- y+" }, &m);
    try m.save(gpa, com.outPath(init));
}
