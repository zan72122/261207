//! 汎用: 陰関数1つを焼く
const std = @import("std");
const blob = @import("../rt/blob.zig");
const poly = @import("poly.zig");
const com = @import("common.zig");
const vm = @import("../base/vm.zig");
pub fn sdf(init: std.process.Init.Minimal, comptime f0: anytype, reg: poly.Region, comptime attr: anytype) !void {
    const S = struct {
        pub fn f(comptime T: type, p: vm.P3(T)) T {
            return f0(T, p);
        }
    };
    var m: blob.Mesh = .{};
    const gpa = std.heap.smp_allocator;
    try poly.build(gpa, S, reg, &m);
    if (@TypeOf(attr) != void) {
        // uv[0]=濡れ(溶け)、uv[1]=凹凸の度合い(+ 谷、- 稜)。後者は法線方向へ離れた点の距離から焼く
        try m.autoNormals(gpa);
        const n = m.pos.items.len;
        try m.attr.resize(gpa, n);
        const Job = struct {
            m: *blob.Mesh,
            next: std.atomic.Value(usize) = .init(0),
            fn run(j: *@This()) void {
                const F = @Vector(16, f32);
                const tot = j.m.pos.items.len;
                while (true) {
                    const b = j.next.fetchAdd(4096, .monotonic);
                    if (b >= tot) return;
                    var i = b;
                    while (i < @min(b + 4096, tot)) : (i += 16) {
                        var a: [6][16]f32 = undefined;
                        for (0..16) |k| {
                            const q = @min(i + k, tot - 1);
                            for (0..3) |c| {
                                a[c][k] = j.m.pos.items[q][c];
                                a[3 + c][k] = j.m.nrm.items[q][c];
                            }
                        }
                        const p = vm.P3(F).init(a[0], a[1], a[2]);
                        const nn = vm.P3(F).init(a[3], a[4], a[5]);
                        var cav = vm.sp(F, 0);
                        inline for (.{ 0.7, 1.6, 3.6 }) |h| {
                            const d = f0(F, p.add(nn.mul(vm.sp(F, h))));
                            cav += (vm.sp(F, h) - d) * vm.sp(F, 1.0 / (3.0 * h));
                            const e = f0(F, p.sub(nn.mul(vm.sp(F, h))));
                            cav -= (vm.sp(F, h) + e) * vm.sp(F, 0.6 / (3.0 * h));
                        }
                        const w: [16]f32 = attr(F, p);
                        const c: [16]f32 = cav;
                        for (0..16) |k| if (i + k < tot) {
                            j.m.attr.items[i + k] = .{ w[k], c[k] };
                        };
                    }
                }
            }
        };
        var j: Job = .{ .m = &m };
        var th: [3]std.Thread = undefined;
        for (&th) |*t| t.* = try std.Thread.spawn(.{ .stack_size = 32 << 20 }, Job.run, .{&j});
        j.run();
        for (th) |t| t.join();
    }
    try m.save(gpa, com.outPath(init));
}
pub fn grids(init: std.process.Init.Minimal, comptime list: anytype) !void {
    var m: blob.Mesh = .{};
    const gpa = std.heap.smp_allocator;
    inline for (list) |S| try com.addGrid(gpa, &m, S, if (@hasDecl(S, "flip")) S.flip else false);
    try m.save(gpa, com.outPath(init));
}
