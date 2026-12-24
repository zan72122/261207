//! GLB 変換用: 場面の一覧の書き出しと、点ごとの放射輝度の焼き込み(元の経路追跡をそのまま使う)
const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const sys = @import("base/sys.zig");
const v = @import("rt/v.zig");
const V = v.V;
const sc = @import("rt/scene.zig");
const integ = @import("rt/integ.zig");
const bs = @import("rt/bsdf.zig");
const cams = @import("ct/cameras.zig");
const world = @import("ct/world.zig");
const pose = @import("ct/pose.zig");
const store = @import("store.zig");

const Job = struct {
    s: *const sc.Scene,
    q: []const [6]f32,
    out: [][3]f32,
    spp: u32,
    next: std.atomic.Value(usize) = .init(0),
    fn run(j: *Job) void {
        while (true) {
            const b = j.next.fetchAdd(512, .monotonic);
            if (b >= j.q.len) return;
            if (b % (512 * 200) == 0) sys.print("  {d}/{d}\n", .{ b, j.q.len });
            for (b..@min(b + 512, j.q.len)) |i| {
                var r = bs.Rng.init(0x5851F42D4C957F2D +% i, i);
                const o: V = .{ j.q[i][0], j.q[i][1], j.q[i][2] };
                const d: V = v.norm(.{ j.q[i][3], j.q[i][4], j.q[i][5] });
                var c = v.s(0);
                for (0..j.spp) |_| {
                    const p = integ.trace(j.s, o, d, &r, .{});
                    // 外れ値を抑える
                    c += @min(p.c, v.s(30));
                }
                c = c / v.s(@floatFromInt(j.spp));
                j.out[i] = .{ c[0], c[1], c[2] };
            }
        }
    }
};

pub fn main(init: std.process.Init.Minimal) !void {
    const gpa = std.heap.smp_allocator;
    const args = try init.args.toSlice(gpa);
    if (std.mem.eql(u8, args[1], "dump")) {
        for (world.items) |it| {
            sys.print("I {s} {s} {d}", .{ it.file, @tagName(it.mat), it.seed });
            for (it.m) |row| for (row) |x| sys.print(" {d}", .{x});
            for (it.tint) |x| sys.print(" {d}", .{x});
            sys.print("\n", .{});
        }
        for (cams.cams) |c| sys.print("C {s} {d} {d} {d} {d} {d} {d} {d} {d} {d}\n", .{ c.name, c.eye[0], c.eye[1], c.eye[2], c.at[0], c.at[1], c.at[2], c.fov, c.aspect, c.ev });
        const ho = pose.worldOf(pose.head_o);
        sys.print("H {d} {d} {d}", .{ ho[0], ho[1], ho[2] });
        inline for (0..3) |k| {
            var e: [3]f32 = .{ 0, 0, 0 };
            e[k] = 1;
            const p = pose.worldOf(pose.add(pose.head_o, pose.toWorld(pose.head, e)));
            sys.print(" {d} {d} {d}", .{ p[0] - ho[0], p[1] - ho[1], p[2] - ho[2] });
        }
        sys.print("\n", .{});
        return;
    }
    // bake <in> <out> <spp>
    var insts: std.ArrayList(sc.Inst) = .empty;
    try store.load(gpa, &insts);
    const s = try sc.Scene.init(gpa, insts.items);
    const b = try sys.mapFile(args[2]);
    const n = b.len / 24;
    const q: [*]const [6]f32 = @ptrCast(@alignCast(b.ptr));
    var job: Job = .{ .s = &s, .q = q[0..n], .out = try gpa.alloc([3]f32, n), .spp = try std.fmt.parseInt(u32, args[4], 10) };
    var th: [3]std.Thread = undefined;
    for (&th) |*t| t.* = try std.Thread.spawn(.{ .stack_size = 64 << 20 }, Job.run, .{&job});
    job.run();
    for (th) |t| t.join();
    const f = try sys.File.create(args[3]);
    defer f.close();
    try f.writeAt(std.mem.sliceAsBytes(job.out), 0);
}
