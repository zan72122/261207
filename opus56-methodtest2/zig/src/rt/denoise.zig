//! 特徴量つき1次回帰による除去(NFOR, Bitterli 2016 の簡約版)。
//! 画素ごとに、近傍を「色の似かた(非局所平均)×材質・法線・奥行きの似かた」で重み付けし、
//! 色 = 係数・(1, アルベド, 法線, 奥行き) の線形モデルを当てはめて中心の値を読む。
//! 平均ではなく回帰なので、陰影の勾配や布の模様が残る。
const std = @import("std");
const v = @import("v.zig");
const V = v.V;
const film = @import("film.zig");

const ND = 8; // 1 + アルベド3 + 法線3 + 奥行き1
const NM = ND * (ND + 1) / 2;
const F = @Vector(16, f32);
const TS = 48; // タイル
const R = 8; // 探索半径
const PR = 1; // 比較パッチ半径
const EX = R + PR;

const Ctx = struct {
    w: usize,
    h: usize,
    c: []const V,
    vr: []const V,
    feat: []const [ND]f32,
    out: []V,
    k: f32,
    next: std.atomic.Value(u32) = .init(0),
};
pub fn run(gpa: std.mem.Allocator, f: *const film.Film, k: f32) ![]const V {
    const w: usize = f.w;
    const h: usize = f.h;
    const n = w * h;
    // 1. 火の粉: 近傍の2番目に明るい値を大きく超え、分散も大きい画素を抑える
    const c = try gpa.alloc(V, n);
    const va = try gpa.alloc(V, n);
    for (0..h) |y| for (0..w) |x| {
        const i = y * w + x;
        var top = [2]f32{ 0, 0 };
        var y1 = y -| 1;
        while (y1 <= @min(y + 1, h - 1)) : (y1 += 1) {
            var x1 = x -| 1;
            while (x1 <= @min(x + 1, w - 1)) : (x1 += 1) {
                if (x1 == x and y1 == y) continue;
                const l = v.maxc(f.c[y1 * w + x1]);
                if (l > top[0]) {
                    top[1] = top[0];
                    top[0] = l;
                } else if (l > top[1]) top[1] = l;
            }
        }
        const l = v.maxc(f.c[i]);
        const sd = @sqrt(v.maxc(f.vr[i]));
        const lim = top[1] * 1.15 + 0.02;
        const s = if (l > lim and sd > 0.12 * l) lim / l else 1;
        c[i] = f.c[i] * v.s(s);
        va[i] = f.vr[i] * v.s(s * s);
    };
    // 2. 分散は 3x3 でならす
    const vs = try gpa.alloc(V, n);
    for (0..h) |y| for (0..w) |x| {
        var s = v.s(0);
        var m: f32 = 0;
        var y1 = y -| 1;
        while (y1 <= @min(y + 1, h - 1)) : (y1 += 1) {
            var x1 = x -| 1;
            while (x1 <= @min(x + 1, w - 1)) : (x1 += 1) {
                s += va[y1 * w + x1];
                m += 1;
            }
        }
        vs[y * w + x] = s / v.s(m);
    };
    const ft = try gpa.alloc([ND]f32, n);
    for (ft, f.alb, f.nrm, f.z) |*o, a, q, z| {
        o.* = .{ 1, a[0], a[1], a[2], q[0] * 0.5, q[1] * 0.5, q[2] * 0.5, @log(1 + z) };
    }
    const out = try gpa.alloc(V, n);
    var cx: Ctx = .{ .w = w, .h = h, .c = c, .vr = vs, .feat = ft, .out = out, .k = k };
    var th: [3]std.Thread = undefined;
    for (&th) |*t| t.* = try std.Thread.spawn(.{ .stack_size = 64 << 20 }, worker, .{&cx});
    worker(&cx);
    for (th) |t| t.join();
    return out;
}
const N2 = TS + 2 * PR;
fn worker(cx: *Ctx) void {
    const tw = (cx.w + TS - 1) / TS;
    const th = (cx.h + TS - 1) / TS;
    const S = struct {
        threadlocal var mat: [NM][TS * TS]f32 = undefined;
        threadlocal var rhs: [ND * 3][TS * TS]f32 = undefined;
    };
    while (true) {
        const t = cx.next.fetchAdd(1, .monotonic);
        if (t >= tw * th) return;
        const x0: i32 = @intCast((t % tw) * TS);
        const y0: i32 = @intCast((t / tw) * TS);
        for (&S.mat) |*m| @memset(m, 0);
        for (&S.rhs) |*m| @memset(m, 0);
        var dst: [N2 * N2]f32 = undefined;
        var tmp: [N2 * N2]f32 = undefined;
        const W: i32 = @intCast(cx.w);
        const H: i32 = @intCast(cx.h);
        var oy: i32 = -R;
        while (oy <= R) : (oy += 1) {
            var ox: i32 = -R;
            while (ox <= R) : (ox += 1) {
                if (ox * ox + oy * oy > R * R + 2) continue;
                // 画素差(分散で正規化)
                for (0..N2) |j| for (0..N2) |i| {
                    const x = x0 + @as(i32, @intCast(i)) - PR;
                    const y = y0 + @as(i32, @intCast(j)) - PR;
                    const p = at(x, y, W, H);
                    const q = at(x + ox, y + oy, W, H);
                    const d = cx.c[p] - cx.c[q];
                    const vp = cx.vr[p];
                    const vq = cx.vr[q];
                    const num = d * d - (vp + @min(vp, vq));
                    const den = v.s(1e-6) + (vp + vq) * v.s(cx.k * cx.k) + cx.c[p] * cx.c[p] * v.s(2e-6);
                    dst[j * N2 + i] = v.avg(num / den);
                };
                // 3x3 パッチ平均
                for (0..N2) |j| for (PR..N2 - PR) |i| {
                    tmp[j * N2 + i] = (dst[j * N2 + i - 1] + dst[j * N2 + i] + dst[j * N2 + i + 1]) * (1.0 / 3.0);
                };
                for (0..TS) |j| {
                    const y = y0 + @as(i32, @intCast(j));
                    if (y >= H) break;
                    const yq = y + oy;
                    if (yq < 0 or yq >= H) continue;
                    for (0..TS) |i| {
                        const x = x0 + @as(i32, @intCast(i));
                        if (x >= W) break;
                        const xq = x + ox;
                        if (xq < 0 or xq >= W) continue;
                        const a = (j + PR) * N2 + i + PR;
                        const dc = (tmp[a - N2] + tmp[a] + tmp[a + N2]) * (1.0 / 3.0);
                        if (dc > 7) continue;
                        const fp = &cx.feat[@intCast(y * W + x)];
                        const fq = &cx.feat[@intCast(yq * W + xq)];
                        var e: [ND]f32 = undefined;
                        e[0] = 1;
                        var df: f32 = 0;
                        for (1..ND) |m| {
                            e[m] = fq[m] - fp[m];
                            df += e[m] * e[m];
                        }
                        df *= 14;
                        if (df > 7) continue;
                        const wt = @exp(-@max(dc, 0) - df);
                        const cq = cx.c[@intCast(yq * W + xq)];
                        const o = j * TS + i;
                        var r: usize = 0;
                        for (0..ND) |m| {
                            const we = wt * e[m];
                            for (0..m + 1) |l| {
                                S.mat[r][o] += we * e[l];
                                r += 1;
                            }
                            S.rhs[m * 3][o] += we * cq[0];
                            S.rhs[m * 3 + 1][o] += we * cq[1];
                            S.rhs[m * 3 + 2][o] += we * cq[2];
                        }
                    }
                }
            }
        }
        for (0..TS) |j| for (0..TS) |i| {
            const x = x0 + @as(i32, @intCast(i));
            const y = y0 + @as(i32, @intCast(j));
            if (x >= W or y >= H) continue;
            const o = j * TS + i;
            var A: [ND][ND]f32 = undefined;
            var b: [ND][3]f32 = undefined;
            var r: usize = 0;
            for (0..ND) |m| {
                for (0..m + 1) |l| {
                    A[m][l] = S.mat[r][o];
                    A[l][m] = S.mat[r][o];
                    r += 1;
                }
                for (0..3) |q| b[m][q] = S.rhs[m * 3 + q][o];
            }
            const sw = A[0][0];
            // 特徴の変化が小さい所は平均に落ちるように縮小
            for (1..ND) |m| A[m][m] += sw * 2.0e-3 + 1e-6;
            const id: usize = @intCast(y * W + x);
            const mean: V = V{ b[0][0], b[0][1], b[0][2] } / v.s(@max(sw, 1e-9));
            const s = solve(&A, &b);
            // 回帰の外れすぎを抑える
            const lo = mean * v.s(0.35);
            const hi = mean * v.s(2.2) + v.s(1e-4);
            cx.out[id] = @min(@max(s, lo), hi);
        };
    }
}
inline fn at(x: i32, y: i32, w: i32, h: i32) usize {
    return @intCast(std.math.clamp(y, 0, h - 1) * w + std.math.clamp(x, 0, w - 1));
}
/// Cholesky。中心の特徴差は 0 なので係数 0 番がそのまま推定値
fn solve(A: *[ND][ND]f32, b: *[ND][3]f32) V {
    for (0..ND) |i| {
        for (0..i + 1) |j| {
            var s = A[i][j];
            for (0..j) |k| s -= A[i][k] * A[j][k];
            if (i == j) {
                A[i][i] = @sqrt(@max(s, 1e-9));
            } else A[i][j] = s / A[j][j];
        }
    }
    for (0..ND) |i| for (0..3) |c| {
        var s = b[i][c];
        for (0..i) |k| s -= A[i][k] * b[k][c];
        b[i][c] = s / A[i][i];
    };
    var i: usize = ND;
    while (i > 0) {
        i -= 1;
        for (0..3) |c| {
            var s = b[i][c];
            for (i + 1..ND) |k| s -= A[k][i] * b[k][c];
            b[i][c] = s / A[i][i];
        }
    }
    return .{ b[0][0], b[0][1], b[0][2] };
}
