//! 検査: 指先がユニコーンの表面に触れているか(comptime で距離を求める)
const std = @import("std");
const vm = @import("base/vm.zig");
const s = @import("ct/sculpt.zig");
const b = @import("ct/body.zig");
const pose = @import("ct/pose.zig");
fn tip(comptime f: b.Finger) [3]f32 {
    @setEvalBranchQuota(1000000);
    const k = b.fkPub(f);
    return pose.worldOf(pose.add(pose.arm_r.wr, pose.toWorld(pose.arm_r.hand, k)));
}
test "touch" {
    var near: f32 = 1e9;
    inline for (b.hand_r, 0..) |f, i| {
        const t = comptime tip(f);
        const p = vm.P3(f32).c(t);
        const d = s.unicorn(f32, p);
        const e: f32 = 0.2;
        const gx = s.unicorn(f32, p.addc(.{ e, 0, 0 })) - d;
        const gy = s.unicorn(f32, p.addc(.{ 0, e, 0 })) - d;
        const gz = s.unicorn(f32, p.addc(.{ 0, 0, e })) - d;
        std.debug.print("finger {d}: ({d:.2},{d:.2},{d:.2}) dist {d:.3} r {d:.2} grad {d:.2} {d:.2} {d:.2}\n", .{ i, t[0], t[1], t[2], d, f.r[3], gx / e, gy / e, gz / e });
        near = @min(near, d - f.r[3]);
        // 指先の中心は氷の外にある(溶けた窪みに指の腹が沈むのは 0.5cm まで)
        try std.testing.expect(d > 0 and d - f.r[3] > -0.5);
    }
    // 少なくとも1本は表面に触れている
    try std.testing.expect(near < 0.02);
}
