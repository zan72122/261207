const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const obj = @import("bake/obj.zig");
const s = @import("ct/sculpt.zig");
pub fn main(init: std.process.Init.Minimal) !void {
    try obj.sdf(init, s.swan, .{ .lo = .{ -62, -1, -32 }, .hi = .{ 54, 98, 32 }, .h = 0.42, .lip = 1.6 }, s.dry);
}
