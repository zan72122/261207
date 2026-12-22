const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const obj = @import("bake/obj.zig");
const a = @import("ct/lamp.zig");
pub fn main(init: std.process.Init.Minimal) !void {
    try obj.grids(init, .{ a.RingA, a.RingB, a.RingC, a.RingD, a.ArmsA, a.ArmsB, a.Shaft });
}
