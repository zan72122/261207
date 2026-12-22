const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const obj = @import("bake/obj.zig");
const s = @import("ct/sculpt.zig");
pub fn main(init: std.process.Init.Minimal) !void {
    try obj.sdf(init, s.unicorn, .{ .lo = .{ -290, 74, -66 }, .hi = .{ -28, 208, 72 }, .h = 0.55, .lip = 1.7 }, s.melt);
}
