const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const obj = @import("bake/obj.zig");
const s = @import("ct/sculpt.zig");
pub fn main(init: std.process.Init.Minimal) !void {
    try obj.sdf(init, s.pedestal, .{ .lo = .{ -296, -1, -66 }, .hi = .{ -34, 78, 70 }, .h = 0.7, .lip = 1.5, .open = "y-" }, s.melt);
}
