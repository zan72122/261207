const std = @import("std");
const p = @import("ct/pose.zig");
pub fn main(_: std.process.Init) !void {
    std.debug.print("touch_w {any}\nR el {any} wr {any}\nL el {any}\nhead {any}\ngaze {any}\nbody {any}\n", .{ p.touch_w, p.arm_r.el, p.arm_r.wr, p.arm_l.el, p.head, p.gaze_h, p.body });
}
