const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const obj = @import("bake/obj.zig");
const s = @import("ct/sculpt.zig");
pub fn main(init: std.process.Init.Minimal) !void {
    try obj.sdf(init, s.swanBase, .{ .lo = .{ -46, -2, -46 }, .hi = .{ 46, 92, 46 }, .h = 1.0, .open = "y-" }, {});
}
