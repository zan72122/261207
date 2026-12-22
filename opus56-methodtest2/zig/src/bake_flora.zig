//! 花18メッシュをまとめて焼く(引数2 = 番号)。焼き器を1つにまとめると、コンパイルは1回で済む
const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const obj = @import("bake/obj.zig");
const a = @import("ct/flora.zig");
pub fn main(init: std.process.Init.Minimal) !void {
    var it = init.args.iterate();
    _ = it.next();
    _ = it.next();
    const s = it.next() orelse "0";
    const k = std.fmt.parseInt(usize, s, 10) catch 0;
    inline for (a.specs, 0..) |sp, i| {
        if (k == i * 3) try obj.grids(init, .{a.Petals(sp)});
        if (k == i * 3 + 1) try obj.grids(init, .{a.Center(sp)});
        if (k == i * 3 + 2) try obj.grids(init, .{ a.Stem(sp), a.Leaves(sp) });
    }
}
