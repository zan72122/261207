//! 建築。全て「格子 (u,v) → 位置」の関数で、comptime で焼ける。
const std = @import("std");
const vm = @import("../base/vm.zig");
const lay = @import("layout.zig");
const sp = vm.sp;
const pi = std.math.pi;
const K = []const [2]f32;
pub fn Out(comptime T: type) type {
    return struct { p: vm.P3(T), a: [2]T };
}
fn out(comptime T: type, x: T, y: T, z: T, a: T, b: T) Out(T) {
    return .{ .p = .{ .x = x, .y = y, .z = z }, .a = .{ a, b } };
}
fn frac(x: anytype) @TypeOf(x) {
    return x - @floor(x);
}

// ---------------- 水の通り道 ----------------
pub const Pt = struct { x: f32, z: f32, r: f32 };
/// 台座の足もとの水たまり → 手前へ蛇行する流れ
pub const stream = [_]Pt{
    .{ .x = -78, .z = 62, .r = 34 },
    .{ .x = -44, .z = 96, .r = 22 },
    .{ .x = -14, .z = 132, .r = 15 },
    .{ .x = -26, .z = 176, .r = 14 },
    .{ .x = -66, .z = 214, .r = 16 },
    .{ .x = -72, .z = 262, .r = 19 },
    .{ .x = -30, .z = 306, .r = 21 },
    .{ .x = 26, .z = 344, .r = 24 },
    .{ .x = 40, .z = 402, .r = 30 },
    .{ .x = -6, .z = 470, .r = 40 },
    .{ .x = -40, .z = 600, .r = 60 },
};
/// 水辺までの符号つき距離(負=水の中)
pub fn shore(comptime T: type, x: T, z: T) T {
    var d = sp(T, 1e4);
    inline for (0..stream.len - 1) |i| {
        const a = stream[i];
        const b = stream[i + 1];
        const ex = b.x - a.x;
        const ez = b.z - a.z;
        const l2 = ex * ex + ez * ez;
        const h = vm.sat(((x - sp(T, a.x)) * sp(T, ex) + (z - sp(T, a.z)) * sp(T, ez)) * sp(T, 1.0 / l2));
        const qx = x - sp(T, a.x) - h * sp(T, ex);
        const qz = z - sp(T, a.z) - h * sp(T, ez);
        d = vm.smin(d, @sqrt(qx * qx + qz * qz) - (sp(T, a.r) + h * sp(T, b.r - a.r)), 14);
    }
    // 顎の滴が落ちる足もとの水たまり
    {
        const qx = x - sp(T, -48);
        const qz = z - sp(T, 42);
        d = vm.smin(d, @sqrt(qx * qx + qz * qz) - sp(T, 13), 14);
    }
    // 岸のゆらぎ
    const n = vm.vnoise(T, vm.P3(T).init(x * sp(T, 0.055), sp(T, 0.5), z * sp(T, 0.055)), 301);
    const n2 = vm.vnoise(T, vm.P3(T).init(x * sp(T, 0.17), sp(T, 0.5), z * sp(T, 0.17)), 302);
    return d + n * sp(T, 5.0) + n2 * sp(T, 1.6);
}
/// 流れに沿う位置 s(0..10) → 中心線と半幅
pub fn along(comptime T: type, s: T) struct { x: T, z: T, r: T } {
    const kx = comptime key(0);
    const kz = comptime key(1);
    const kr = comptime key(2);
    return .{ .x = vm.curve1(&kx, s), .z = vm.curve1(&kz, s), .r = vm.curve1(&kr, s) };
}
fn key(comptime k: usize) [stream.len][2]f32 {
    var r: [stream.len][2]f32 = undefined;
    for (&r, stream, 0..) |*o, q, i| o.* = .{ @floatFromInt(i), if (k == 0) q.x else if (k == 1) q.z else q.r };
    return r;
}
pub const water_y: f32 = -1.3;
/// 床の高さ: 溶けて掘れた水路と、柱の根元・壁ぎわの雪
pub fn floorY(comptime T: type, x: T, z: T) T {
    const d = shore(T, x, z);
    const n = vm.vnoise(T, vm.P3(T).init(x * sp(T, 0.09), sp(T, 1.5), z * sp(T, 0.09)), 303);
    const bed = (sp(T, -6.5) + n * sp(T, 1.6)) * (sp(T, 1) - vm.smooth(-13, 1.5, d));
    // 縁は表面張力でわずかに丸く盛り上がる
    const lip = sp(T, 0.35) * vm.exp(-(d - sp(T, 2.5)) * (d - sp(T, 2.5)) * sp(T, 0.12));
    // 溶けた岸に顔を出す土の盛り上がり
    const e = (d - sp(T, 7.0)) * sp(T, 1.0 / 6.5);
    const mound = vm.exp(-e * e) * (sp(T, 1.1) + n * sp(T, 0.9)) * bankK(T, x, z);
    return bed + lip + mound;
}
/// 春が届いている度合い(1=土と苔、0=まだ氷)。水路の途中から手前ほど強い
pub fn bankK(comptime T: type, x: T, z: T) T {
    const n = vm.vnoise(T, vm.P3(T).init(x * sp(T, 0.028), sp(T, 4.5), z * sp(T, 0.028)), 304);
    return vm.smooth(-0.55, 0.05, n + vm.smooth(20, 170, z) * sp(T, 0.45) - sp(T, 0.12));
}
pub const Floor = struct {
    pub const nu = 520;
    pub const nv = 900;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        // 中央・手前ほど細かい格子
        const a = u * sp(T, 2) - sp(T, 1);
        const x = (a * sp(T, 0.42) + a * a * a * sp(T, 0.58)) * sp(T, lay.hall_x + 20);
        const z = lin(&.{ .{ 0, 1150 }, .{ 0.04, 640 }, .{ 0.62, 40 }, .{ 0.80, -300 }, .{ 1, -1030 } }, v);
        // 属性に岸までの距離を焼いておく(材質が水辺の土と苔へ移る)
        return out(T, x, floorY(T, x, z), z, shore(T, x, z), bankK(T, x, z));
    }
};
/// カメラの背後を閉じる壁(ここが開いていると平板な正面光が入ってしまう)
pub const FrontWall = struct {
    pub const nu = 60;
    pub const nv = 60;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const x = (u * sp(T, 2) - sp(T, 1)) * sp(T, 520);
        const y = v * sp(T, 1250) - sp(T, 5);
        return out(T, x, y, sp(T, 1120) + snowRelief(T, x, y, 345), u, v);
    }
};
pub const Water = struct {
    pub const nu = 300;
    pub const nv = 520;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const x = sp(T, -170) + u * sp(T, 300);
        const z = sp(T, 10) + v * sp(T, 620);
        // 流れに沿う細波と、滴が落ちる所の輪
        const n = vm.vnoise(T, vm.P3(T).init(x * sp(T, 0.10), sp(T, 7), z * sp(T, 0.055)), 311);
        const n2 = vm.vnoise(T, vm.P3(T).init(x * sp(T, 0.26), sp(T, 3), z * sp(T, 0.15)), 312);
        const dx = x - sp(T, drip[0]);
        const dz = z - sp(T, drip[1]);
        const r = @sqrt(dx * dx + dz * dz);
        const ring = vm.cos(r * sp(T, 1.15)) * vm.exp(-r * sp(T, 0.060)) * sp(T, 0.16) * vm.smooth(0.0, 2.0, r);
        const y = sp(T, water_y) + n * sp(T, 0.22) + n2 * sp(T, 0.07) + ring;
        return out(T, x, y, z, x, z);
    }
};
pub const drip = [2]f32{ -50, 44 };

// ---------------- 尖頭アーチの開口をもつ壁 ----------------
/// 中心から角 φ へ向かう光線が開口の縁に当たる距離
fn archRay(comptime T: type, c: T, s: T, comptime a: lay.Arch, comptime cy: f32) T {
    const ac = @max(@abs(c), sp(T, 1e-4));
    const ts = sp(T, a.half) / ac;
    const ys = sp(T, cy) + ts * s;
    // 上: 円 (half-r, spring) 半径 r、|x| で評価
    const ox = a.r - a.half; // 光線始点から見た円中心は x=-(ox)
    const oy = cy - a.spring;
    const b = ac * sp(T, ox) + s * sp(T, oy);
    const cc = ox * ox + oy * oy - a.r * a.r;
    const tc = -b + @sqrt(@max(b * b - sp(T, cc), sp(T, 0)));
    var t = vm.sel(ys > sp(T, a.spring), tc, ts);
    const down = s < sp(T, -1e-4);
    const tb = sp(T, cy - a.sill) / @max(-s, sp(T, 1e-4));
    t = vm.sel(down, @min(t, tb), t);
    return t;
}
fn rectRay(comptime T: type, c: T, s: T, hw: f32, up: f32, dn: f32) T {
    const tx = sp(T, hw) / @max(@abs(c), sp(T, 1e-4));
    const ty = vm.sel(s > sp(T, 0), sp(T, up) / @max(s, sp(T, 1e-4)), sp(T, dn) / @max(-s, sp(T, 1e-4)));
    return @min(tx, ty);
}
/// 開口まわりの繰形: (外への張り出し, 奥行き) 奥行きは壁面=0、外側が負
const mould: []const [3]f32 = &.{ .{ 0, 0, -46 }, .{ 0.10, 0, -30 }, .{ 0.16, 5, -28 }, .{ 0.22, 5, -18 }, .{ 0.30, 9, -15 }, .{ 0.36, 10, -9 }, .{ 0.44, 15, -7 }, .{ 0.50, 16, 2 }, .{ 0.56, 20, 5 }, .{ 0.64, 25, 4.5 }, .{ 0.70, 28, 0 }, .{ 1, 28, 0 } };
fn mcol(comptime k: usize) [mould.len][2]f32 {
    var r: [mould.len][2]f32 = undefined;
    for (&r, mould) |*o, m| o.* = .{ m[0], m[k] };
    return r;
}
const m_off = mcol(1);
const m_dep = mcol(2);
fn lin(comptime keys: []const [2]f32, x: anytype) @TypeOf(x) {
    const T = @TypeOf(x);
    var r = sp(T, keys[0][1]);
    inline for (0..keys.len - 1) |i| {
        const t = vm.sat((x - sp(T, keys[i][0])) * sp(T, 1.0 / (keys[i + 1][0] - keys[i][0])));
        r += t * sp(T, keys[i + 1][1] - keys[i][1]);
    }
    return r;
}
const WallP = struct { x: f32 = 0 };
fn archWall(comptime T: type, u: T, v: T, comptime a: lay.Arch, comptime cy: f32, comptime hw: f32, comptime up: f32, comptime dn: f32, comptime mscale: f32) [3]T {
    const ph = (u + sp(T, 0.0)) * sp(T, 2 * pi) - sp(T, pi / 2.0);
    const c = vm.cos(ph);
    const s = vm.sin(ph);
    const t0 = archRay(T, c, s, a, cy);
    const m = vm.sat(v * sp(T, 1.0 / 0.62));
    const o = lin(&m_off, m) * sp(T, mscale);
    const dep = lin(&m_dep, m) * sp(T, mscale);
    const w = vm.sat((v - sp(T, 0.62)) * sp(T, 1.0 / 0.38));
    const t1 = @max(rectRay(T, c, s, hw, up, dn), t0 + o);
    const t = (t0 + o) + (t1 - t0 - o) * w;
    return .{ c * t, sp(T, cy) + s * t, dep };
}
fn snowRelief(comptime T: type, a: T, b: T, seed: u32) T {
    // 手で掻いた雪壁のうねり
    const n = vm.vnoise(T, vm.P3(T).init(a * sp(T, 0.020), b * sp(T, 0.020), sp(T, 0.5)), seed);
    const n2 = vm.vnoise(T, vm.P3(T).init(a * sp(T, 0.075), b * sp(T, 0.06), sp(T, 0.5)), seed + 1);
    return n * sp(T, 3.2) + n2 * sp(T, 0.9);
}
/// ベイの継ぎ目(z=±150): 起伏を手前で消して面を揃え、重ねしろの端は壁の奥へ逃がす
fn baySeam(comptime T: type, z: T) T {
    return vm.smooth(149.0, 128.0, @abs(z));
}
fn bayTuck(comptime T: type, z: T) T {
    return sp(T, 5) * vm.smooth(152.5, 157.0, @abs(z));
}
/// 左壁の1ベイ(z 方向 300cm、7ベイ分をインスタンスで並べる)
pub const LeftBay = struct {
    pub const nu = 256;
    pub const nv = 72;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const q = archWall(T, u, v, lay.left_win, 330, 157, lay.spring_y + 12 - 330, 352, 1.0);
        const w = vm.smooth(0.62, 0.72, v);
        const r = snowRelief(T, q[0], q[1], 321) * w * vm.smooth(1.0, 0.92, v) * baySeam(T, q[0]) - bayTuck(T, q[0]);
        return out(T, sp(T, -lay.hall_x) + q[2] + r, q[1], q[0], u, v);
    }
};
/// 右壁の1ベイ: 奥行きのある盲アーチ(中央は RightPanel が塞ぐ)
pub const RightBay = struct {
    pub const nu = 256;
    pub const nv = 72;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const a: lay.Arch = .{ .cx = 0, .sill = 60, .spring = 380, .half = 88, .r = 180 };
        const q = archWall(T, u, v, a, 290, 157, lay.spring_y + 12 - 290, 312, 0.8);
        const w = vm.smooth(0.62, 0.72, v);
        const r = snowRelief(T, q[0], q[1], 331) * w * vm.smooth(1.0, 0.92, v) * baySeam(T, q[0]) - bayTuck(T, q[0]);
        return out(T, sp(T, lay.hall_x) - q[2] - r, q[1], q[0], u, v);
    }
};
pub const RightPanel = struct {
    pub const nu = 60;
    pub const nv = 130;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const z = (u * sp(T, 2) - sp(T, 1)) * sp(T, 98);
        const y = sp(T, 50) + v * sp(T, 500);
        return out(T, sp(T, lay.hall_x + 34) + snowRelief(T, z, y, 341), y, z, u, v);
    }
};
/// 奥の壁(大窓)
pub const BackWall = struct {
    pub const nu = 384;
    pub const nv = 90;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const q = archWall(T, u, v, lay.apse, 330, 510, 920, 356, 1.25);
        const w = vm.smooth(0.62, 0.70, v);
        const r = snowRelief(T, q[0], q[1], 351) * w;
        return out(T, q[0], q[1], sp(T, -970) + q[2] + r, u, v);
    }
};
/// 尖頭ヴォールト天井(雪)
pub const Vault = struct {
    pub const nu = 260;
    pub const nv = 420;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const c = lay.vault_c;
        const r = lay.vault_r;
        const top = comptime blk: {
            @setEvalBranchQuota(10000);
            break :blk vm.atan2(@sqrt(r * r - c * c), c);
        };
        const a = u * sp(T, 2) - sp(T, 1); // -1..1
        const th = (sp(T, 1) - @abs(a)) * sp(T, top);
        const z = sp(T, 1160) - v * sp(T, 2150);
        const arc = a * sp(T, 900);
        const n = snowRelief(T, arc, z, 361);
        const rr = sp(T, r) + n * vm.smooth(0.0, 0.05, sp(T, 1) - @abs(a));
        const x = (rr * vm.cos(th) - sp(T, c));
        const y = sp(T, lay.spring_y) + rr * vm.sin(th);
        return out(T, vm.sel(a < sp(T, 0), -x, x), y, z, u, v);
    }
};

// ---------------- 氷の柱 ----------------
/// 高さ → 半径(台座・柱身・柱頭)
const col_prof: K = &.{ .{ 0, 47 }, .{ 9, 47 }, .{ 10, 45 }, .{ 13, 44 }, .{ 17, 46 }, .{ 21, 44 }, .{ 23, 37 }, .{ 26, 35.5 }, .{ 30, 38 }, .{ 34, 35.5 }, .{ 37, 31.5 }, .{ 44, 30.5 }, .{ 200, 30 }, .{ 370, 27.5 }, .{ 374, 30.5 }, .{ 378, 31 }, .{ 382, 28 }, .{ 392, 29 }, .{ 408, 35 }, .{ 420, 45 }, .{ 424, 46 }, .{ 426, 49 }, .{ 436, 49 }, .{ 438, 40 } };
const cap_v: K = &.{ .{ 0, 0 }, .{ 0.16, 26 }, .{ 0.26, 46 }, .{ 0.62, 366 }, .{ 0.74, 395 }, .{ 0.90, 425 }, .{ 1.0, 438 } };
pub const Column = struct {
    pub const nu = 240;
    pub const nv = 260;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const y = lin(cap_v, v);
        const ph = u * sp(T, 2 * pi);
        const r0 = lin(col_prof, y);
        // 16 本の溝。わずかにねじれて上がる
        const sh = vm.smooth(44, 60, y) * (sp(T, 1) - vm.smooth(352, 370, y));
        const g = @abs(vm.sin(ph * sp(T, 8) + y * sp(T, 0.004)));
        const flute = (sp(T, 1) - vm.sat(g * sp(T, 1.5))) * sp(T, -3.4) * sh;
        // 柱頭の葉飾り
        const cp = vm.smooth(384, 402, y) * (sp(T, 1) - vm.smooth(414, 422, y));
        const lf = @abs(vm.sin(ph * sp(T, 4)));
        const leaf = (vm.sat(lf * sp(T, 1.8)) - sp(T, 0.5)) * sp(T, 6.0) * cp;
        const n = vm.vnoise(T, vm.P3(T).init(vm.cos(ph) * sp(T, 2.2), y * sp(T, 0.03), vm.sin(ph) * sp(T, 2.2)), 371) * sp(T, 0.7);
        const r = r0 + flute + leaf + n * vm.smooth(20, 60, y);
        return out(T, r * vm.cos(ph), y, r * vm.sin(ph), sp(T, 0), flute * sp(T, -0.34) - leaf * sp(T, 0.10));
    }
};
pub const ColumnCap = struct { // 上面の蓋
    pub const nu = 48;
    pub const nv = 2;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const ph = u * sp(T, 2 * pi);
        const r = sp(T, 40) * (sp(T, 1) - v) + sp(T, 0.01);
        return out(T, r * vm.cos(ph), sp(T, 438), r * vm.sin(ph), sp(T, 0), sp(T, 0));
    }
};
/// リブの断面(閉曲線): 中央が張り出した繰形
fn ribProfile(comptime T: type, u: T, comptime w: f32, comptime h: f32) [2]T {
    const a = u * sp(T, 2 * pi);
    const c = vm.cos(a);
    const s = vm.sin(a);
    const k = vm.pow(@abs(c) + sp(T, 1e-4), 0.62);
    const j = vm.pow(@abs(s) + sp(T, 1e-4), 0.62);
    const m = sp(T, 1) + sp(T, 0.10) * vm.cos(a * sp(T, 6));
    return .{ vm.sel(c < sp(T, 0), -k, k) * sp(T, w) * m, vm.sel(s < sp(T, 0), -j, j) * sp(T, h) * m };
}
fn pointedArc(comptime T: type, t: T, comptime half: f32, comptime y0: f32, comptime rise: f32) struct { x: T, y: T, nx: T, ny: T } {
    // t: 0..1 で左足→頂点→右足
    const c = (rise * rise - half * half) / (2 * half);
    const r = half + c;
    const top = comptime blk: {
        @setEvalBranchQuota(10000);
        break :blk vm.atan2(rise, c);
    };
    const a = t * sp(T, 2) - sp(T, 1);
    const th = (sp(T, 1) - @abs(a)) * sp(T, top);
    const cs = vm.cos(th);
    const sn = vm.sin(th);
    const x = sp(T, r) * cs - sp(T, c);
    const sg = vm.sel(a < sp(T, 0), sp(T, -1), sp(T, 1));
    return .{ .x = x * sg, .y = sp(T, y0) + sp(T, r) * sn, .nx = cs * sg, .ny = sn };
}
/// 横断アーチ(柱頭から天井の頂へ)
pub const Rib = struct {
    pub const nu = 48;
    pub const nv = 220;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const q = pointedArc(T, v, lay.col_x, 434, 724);
        const p = ribProfile(T, u, 17, 15);
        return out(T, q.x + q.nx * p[1], q.y + q.ny * p[1], p[0], sp(T, 0), sp(T, 0));
    }
};
/// 柱と柱を結ぶ縦アーチ
pub const Arcade = struct {
    pub const nu = 48;
    pub const nv = 140;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const q = pointedArc(T, v, lay.bay / 2, 434, 210);
        const p = ribProfile(T, u, 13, 12);
        return out(T, p[0], q.y + q.ny * p[1], q.x + q.nx * p[1], sp(T, 0), sp(T, 0));
    }
};
/// 盲アーチの中の組紐(ケルト風の結び目)。原画 benchmark_hall の意匠
pub const Knot = struct {
    pub const nu = 20;
    pub const nv = 420;
    pub const wrap_u = true;
    fn c(comptime T: type, t: T) vm.P3(T) {
        const a = t * sp(T, 2 * pi);
        // 縦に連なる 8 の字。上で大きな輪になる
        const y = vm.cos(a);
        const x = vm.sin(a * sp(T, 3)) * sp(T, 44) * (sp(T, 0.72) - sp(T, 0.28) * y);
        const z = vm.cos(a * sp(T, 3) * sp(T, 1.0) + sp(T, 0.0)) * vm.sin(a) * sp(T, 6.0);
        return vm.P3(T).init(sp(T, lay.hall_x + 24) + z, sp(T, 270) - y * sp(T, 165), x);
    }
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const e = sp(T, 0.002);
        const p = c(T, v);
        const tg = c(T, v + e).sub(c(T, v - e)).norm();
        const n = vm.P3(T).c(.{ -1, 0, 0 });
        const b = tg.cross(n).norm();
        const m = b.cross(tg);
        const a = u * sp(T, 2 * pi);
        const q = p.add(b.mul(vm.cos(a) * sp(T, 8.5))).add(m.mul(vm.sin(a) * sp(T, 7.0)));
        return .{ .p = q, .a = .{ sp(T, 0), v } };
    }
};
/// 奥窓の氷のトレーサリー(3連の小アーチと円)
pub const Tracery = struct {
    pub const nu = 24;
    pub const nv = 120;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const q = pointedArc(T, v, 96, 330, 170);
        const p = ribProfile(T, u, 7, 7);
        return out(T, q.x + q.nx * p[1], q.y + q.ny * p[1], p[0], sp(T, 0), sp(T, 0));
    }
};
pub const Mullion = struct {
    pub const nu = 24;
    pub const nv = 60;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const p = ribProfile(T, u, 7, 7);
        const y = sp(T, 38) + v * sp(T, 296);
        const s = sp(T, 1) + sp(T, 0.5) * vm.exp(-(y - sp(T, 330)) * (y - sp(T, 330)) * sp(T, 0.02)) + sp(T, 0.5) * vm.exp(-(y - sp(T, 40)) * (y - sp(T, 40)) * sp(T, 0.01));
        return out(T, p[0] * s, y, p[1] * s, sp(T, 0), sp(T, 0));
    }
};
pub const Ring = struct { // 円窓
    pub const nu = 24;
    pub const nv = 120;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const a = v * sp(T, 2 * pi);
        const p = ribProfile(T, u, 7, 7);
        const lobes = sp(T, 66) + sp(T, 7) * @abs(vm.cos(a * sp(T, 3)));
        const r = lobes + p[1];
        return out(T, r * vm.cos(a), sp(T, 590) + r * vm.sin(a), p[0], sp(T, 0), sp(T, 0));
    }
};
