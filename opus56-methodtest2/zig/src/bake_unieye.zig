const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const obj = @import("bake/obj.zig");
const s = @import("ct/sculpt.zig");
pub fn main(init: std.process.Init.Minimal) !void {
    const c = s.unieye_c;
    try obj.sdf(init, s.unieye, .{ .lo = .{ c[0] - 3.6, c[1] - 3.6, c[2] - 3.6 }, .hi = .{ c[0] + 3.6, c[1] + 3.6, c[2] + 3.6 }, .h = 0.09, .lip = 1.6 }, s.dry);
}
