//! 格子曲面の焼き込み。1枚 = nu×nv 点。1024 レーンの @Vector で comptime 評価する
//! (実測: 要素あたりの comptime 費用が 1 レーンの約 1/100 になる)。
//! `stage` を native にすると同じ関数を実行時に呼ぶ = 反復用の速い道。結果はビット一致。
const std = @import("std");
const vm = @import("../base/vm.zig");

pub const LANES = 1024;
pub const Vert = extern struct { p: [3]f32, a: [2]f32 };

/// S: struct { pub const nu, nv; pub fn f(comptime T, u:T, v:T) struct{p:P3(T), a:[2]T} }
/// u,v は 0..1
pub fn Grid(comptime S: type) type {
    return struct {
        pub const nu = S.nu;
        pub const nv = S.nv;
        pub const n = S.nu * S.nv;
        pub const wrap_u: bool = if (@hasDecl(S, "wrap_u")) S.wrap_u else false;
        const chunks = (n + LANES - 1) / LANES;
        pub const Chunk = [5][LANES]f32;

        /// LN レーン分を評価。comptime では 1024、ネイティブでは 16(AVX-512 1本)
        fn eval(comptime LN: comptime_int, start: f32) [5]@Vector(LN, f32) {
            const T = @Vector(LN, f32);
            const idx: T = iotaN(LN) + vm.sp(T, start);
            const fnu: f32 = @floatFromInt(nu);
            const row = @floor((idx + vm.sp(T, 0.5)) * vm.sp(T, 1.0 / fnu));
            const colm = idx - row * vm.sp(T, fnu);
            const du: f32 = 1.0 / @as(f32, @floatFromInt(if (wrap_u) nu else nu - 1));
            const dv: f32 = 1.0 / @as(f32, @floatFromInt(@max(nv - 1, 1)));
            const r = S.f(T, colm * vm.sp(T, du), vm.clamp(row * vm.sp(T, dv), 0, 1));
            return .{ r.p.x, r.p.y, r.p.z, r.a[0], r.a[1] };
        }
        /// コンパイラが評価して .rodata に置く表。塊ごとに別の const にして Sema の配列更新コストを避ける
        pub const table: [chunks]Chunk = blk: {
            @setEvalBranchQuota(4_000_000_000);
            var t: [chunks]Chunk = undefined;
            for (&t, 0..) |*c, k| {
                const r = eval(LANES, @floatFromInt(k * LANES));
                for (0..5) |q| c[q] = r[q];
            }
            break :blk t;
        };
        /// 実行時評価(反復用)。同じ式なのでビット一致
        pub fn native(gpa: std.mem.Allocator) ![]Chunk {
            const t = try gpa.alloc(Chunk, chunks);
            const N = 16;
            for (t, 0..) |*c, k| {
                var j: usize = 0;
                while (j < LANES) : (j += N) {
                    const r = eval(N, @floatFromInt(k * LANES + j));
                    inline for (0..5) |q| c[q][j..][0..N].* = r[q];
                }
            }
            return t;
        }
        pub fn get(t: []const Chunk, i: usize) Vert {
            const c = &t[i / LANES];
            const j = i % LANES;
            return .{ .p = .{ c[0][j], c[1][j], c[2][j] }, .a = .{ c[3][j], c[4][j] } };
        }
    };
}
fn iotaN(comptime N: comptime_int) @Vector(N, f32) {
    return comptime blk: {
        @setEvalBranchQuota(100000);
        var a: [N]f32 = undefined;
        for (&a, 0..) |*x, i| x.* = @floatFromInt(i);
        break :blk a;
    };
}
