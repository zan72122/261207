const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const obj = @import("bake/obj.zig");
const s = @import("ct/sculpt.zig");
pub fn main(init: std.process.Init.Minimal) !void {
    try obj.sdf(init, s.brick, .{ .lo = .{ -28, -14, -14 }, .hi = .{ 28, 14, 14 }, .h = 0.6 }, {});
}
