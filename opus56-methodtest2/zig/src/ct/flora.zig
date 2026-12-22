//! 春の花。1株 = 花弁・花芯・緑(茎と葉)の3メッシュ。形は全て格子関数、並びは comptime 散布。
const std = @import("std");
const vm = @import("../base/vm.zig");
const pose = @import("pose.zig");
const lay = @import("layout.zig");
const arch = @import("arch.zig");
const pal = @import("palette.zig");
const sp = vm.sp;
const pi = std.math.pi;
const Out = arch.Out;
fn P(comptime T: type) type {
    return vm.P3(T);
}
/// 花の設計値(cm)
pub const Spec = struct {
    np: usize, // 花弁の総数
    whorl: usize, // 1段の枚数
    len: f32,
    wid: f32, // 長さに対する最大幅
    lift0: f32, // 内側の段の立ち上がり角(rad, 大=つぼむ)
    lift1: f32, // 外側の段
    curl: f32, // 先端の反り(+で外へ)
    cup: f32, // 横断面の椀
    notch: f32 = 0, // 先の切れ込み
    ruffle: f32 = 0,
    r0: f32, // 花芯半径
    center: usize, // 雄しべの粒数
    cr: f32, // 粒の半径
    dome: f32, // 花芯の盛り上がり
    stem: f32, // 茎の長さ
    bend: f32, // 茎のしなり
    tilt: f32, // 花の傾き
    leaves: usize,
    leaf_len: f32,
    leaf_w: f32,
    leaf_up: f32, // 葉の立ち上がり
    inner: f32 = 1.0, // 内側の段の縮み
};
pub const specs = [_]Spec{
    // 0 アネモネ
    .{ .np = 13, .whorl = 7, .len = 3.1, .wid = 0.62, .lift0 = 0.62, .lift1 = 0.20, .curl = 0.25, .cup = 0.30, .ruffle = 0.10, .r0 = 0.42, .center = 70, .cr = 0.085, .dome = 0.42, .stem = 13, .bend = 2.4, .tilt = 0.45, .leaves = 5, .leaf_len = 7.0, .leaf_w = 0.30, .leaf_up = 0.75, .inner = 0.86 },
    // 1 桜草
    .{ .np = 5, .whorl = 5, .len = 1.55, .wid = 0.92, .lift0 = 0.12, .lift1 = 0.12, .curl = 0.15, .cup = 0.10, .notch = 0.26, .ruffle = 0.05, .r0 = 0.16, .center = 12, .cr = 0.065, .dome = 0.10, .stem = 8.5, .bend = 1.8, .tilt = 0.55, .leaves = 5, .leaf_len = 5.2, .leaf_w = 0.42, .leaf_up = 0.45 },
    // 2 クロッカス(雪を割って咲く)
    .{ .np = 6, .whorl = 3, .len = 4.3, .wid = 0.52, .lift0 = 1.32, .lift1 = 1.12, .curl = 0.42, .cup = 0.60, .r0 = 0.30, .center = 14, .cr = 0.12, .dome = 1.5, .stem = 5.0, .bend = 0.5, .tilt = 0.10, .leaves = 7, .leaf_len = 9.5, .leaf_w = 0.055, .leaf_up = 1.15 },
    // 3 雛菊
    .{ .np = 34, .whorl = 17, .len = 1.85, .wid = 0.26, .lift0 = 0.28, .lift1 = 0.08, .curl = 0.12, .cup = 0.25, .r0 = 0.52, .center = 90, .cr = 0.075, .dome = 0.32, .stem = 9.5, .bend = 1.6, .tilt = 0.40, .leaves = 6, .leaf_len = 4.4, .leaf_w = 0.30, .leaf_up = 0.35, .inner = 0.94 },
    // 4 ラナンキュラス(幾重にも重なる主役)
    .{ .np = 58, .whorl = 8, .len = 2.9, .wid = 1.02, .lift0 = 1.62, .lift1 = 0.32, .curl = 0.18, .cup = 0.62, .ruffle = 0.10, .r0 = 0.10, .center = 6, .cr = 0.11, .dome = 0.10, .stem = 14, .bend = 2.2, .tilt = 0.42, .leaves = 6, .leaf_len = 7.5, .leaf_w = 0.34, .leaf_up = 0.70, .inner = 0.36 },
    // 5 青い勿忘草ふう(小花の房は株を重ねて作る)
    .{ .np = 5, .whorl = 5, .len = 0.95, .wid = 0.95, .lift0 = 0.08, .lift1 = 0.08, .curl = 0.05, .cup = 0.08, .r0 = 0.12, .center = 5, .cr = 0.06, .dome = 0.05, .stem = 7.0, .bend = 1.6, .tilt = 0.6, .leaves = 4, .leaf_len = 3.6, .leaf_w = 0.30, .leaf_up = 0.6 },
};
/// 茎の先端と花の向き(しなりは +x)
pub fn stemAt(comptime T: type, comptime s: Spec, t: T) P(T) {
    return P(T).init(t * t * sp(T, s.bend), t * sp(T, s.stem) - t * t * sp(T, s.bend * s.bend * 0.4 / s.stem), vm.sin(t * sp(T, 3.0)) * sp(T, s.bend * 0.12));
}
pub fn headM(comptime s: Spec) pose.M3 {
    @setEvalBranchQuota(10000);
    return pose.look(.{ 0, 0, 1 }, .{ vm.sin(s.tilt), vm.cos(s.tilt), 0 });
}
fn toHead(comptime T: type, comptime s: Spec, q: P(T)) P(T) {
    return q.toWorld(comptime headM(s)).add(stemAt(T, s, sp(T, 1)));
}
/// 花弁: 行の塊 = 1枚。両端の幅を 0 にして塊どうしを切り離す
pub fn Petals(comptime s: Spec) type {
    const NV = if (s.np > 30) 22 else 30;
    return struct {
        pub const nu = if (s.np > 30) 15 else 21;
        pub const nv = s.np * NV;
        pub const block = NV;
        pub fn f(comptime T: type, u: T, v: T) Out(T) {
            const row = @floor(v * sp(T, @as(f32, nv - 1)) + sp(T, 0.5));
            const k = @floor((row + sp(T, 0.01)) * sp(T, 1.0 / @as(f32, NV)));
            const t = (row - k * sp(T, NV)) * sp(T, 1.0 / @as(f32, NV - 1)); // 0..1 付け根→先
            const wh = @floor((k + sp(T, 0.01)) * sp(T, 1.0 / @as(f32, s.whorl)));
            const nwh: f32 = @max(1, @ceil(@as(f32, s.np) / @as(f32, s.whorl)) - 1);
            const o = if (s.np > 30 and s.whorl < 10) k * sp(T, 1.0 / @as(f32, s.np - 1)) else wh * sp(T, 1.0 / nwh); // 0=内 1=外
            const j1 = n1(T, k, 601);
            const j2 = n1(T, k, 602);
            const j3 = n1(T, k, 603);
            const az = if (s.np > 30 and s.whorl < 10) k * sp(T, 2.39996) else (k + wh * sp(T, 0.5)) * sp(T, 2 * pi / @as(f32, s.whorl)) + j1 * sp(T, 0.10);
            const L = sp(T, s.len) * (sp(T, s.inner) + (sp(T, 1 - s.inner)) * o) * (sp(T, 1) + j2 * sp(T, 0.07));
            const lift = sp(T, s.lift0) + sp(T, s.lift1 - s.lift0) * o + j3 * sp(T, 0.10);
            // 幅: 付け根は細く、先は丸い
            const tw = vm.pow(t + sp(T, 1e-5), 0.62) * vm.sqrt0(T, (sp(T, 1) - t) * (sp(T, 1) + t * t * sp(T, 1.6)));
            const across = u * sp(T, 2) - sp(T, 1);
            const w = L * sp(T, s.wid * 0.72) * tw;
            const nt = sp(T, s.notch) * vm.exp(-across * across * sp(T, 9)) * vm.smooth(0.6, 1.0, t);
            // 中心線: 立ち上がり角から反りへ
            const tt = t * (sp(T, 1) - nt);
            const a0 = lift;
            const a1 = lift - sp(T, s.curl * 2.0) + sp(T, if (s.lift0 > 1.4) 0.55 else 0) * (sp(T, 1) - o);
            // ∫cos, ∫sin を2次近似
            const am = a0 + (a1 - a0) * tt * sp(T, 0.5);
            const rad = sp(T, s.r0 * 0.8) + L * tt * vm.cos(am);
            const hgt = L * tt * vm.sin(am) + sp(T, if (s.np > 30 and s.whorl < 10) 0.9 else 0.12) * (sp(T, 1) - o);
            const cup = across * across * w * sp(T, s.cup);
            const ruf = vm.sin(across * sp(T, 7.0) + j1 * sp(T, 9)) * sp(T, s.ruffle) * t * t * L * sp(T, 0.28) + across * j2 * L * sp(T, 0.06) * t;
            // 横断面の椀は法線方向(内上)へ
            const an = a0 + (a1 - a0) * tt;
            const px = rad - vm.sin(an) * (cup + ruf);
            const py = hgt + vm.cos(an) * (cup + ruf);
            const pz = across * w;
            const ca = vm.cos(az);
            const sa = vm.sin(az);
            const q = P(T).init(px * ca - pz * sa, py, px * sa + pz * ca);
            return .{ .p = toHead(T, s, q), .a = .{ across, t } };
        }
    };
}
fn n1(comptime T: type, k: T, seed: u32) T {
    return vm.vnoise(T, P(T).init(k * sp(T, 1.37), sp(T, 0.37), k * sp(T, 0.71)), seed) * sp(T, 1.6);
}
/// 花芯: 黄金角の粒
pub fn Center(comptime s: Spec) type {
    return struct {
        pub const nu = 10;
        pub const nv = s.center * 7;
        pub const block = 7;
        pub const wrap_u = true;
        pub fn f(comptime T: type, u: T, v: T) Out(T) {
            const row = @floor(v * sp(T, @as(f32, nv - 1)) + sp(T, 0.5));
            const k = @floor((row + sp(T, 0.01)) * sp(T, 1.0 / 7.0));
            const j = row - k * sp(T, 7);
            const th = j * sp(T, pi / 6.0);
            const ph = u * sp(T, 2 * pi);
            const t = vm.sqrt0(T, (k + sp(T, 0.5)) * sp(T, 1.0 / @as(f32, s.center)));
            const r = t * sp(T, s.r0);
            const az = k * sp(T, 2.39996);
            const h = sp(T, s.dome) * (sp(T, 1) - t * t) + sp(T, 0.14) + if (s.dome > 1) sp(T, 0) else n1(T, k, 611) * sp(T, 0.05);
            const st = vm.sin(th) * sp(T, s.cr);
            const q = P(T).init(r * vm.cos(az) + st * vm.cos(ph), h + vm.cos(th) * sp(T, s.cr * 1.3), r * vm.sin(az) + st * vm.sin(ph));
            return .{ .p = toHead(T, s, q), .a = .{ sp(T, 0), sp(T, 0) } };
        }
    };
}
/// 茎
pub fn Stem(comptime s: Spec) type {
    return struct {
        pub const nu = 9;
        pub const nv = 26;
        pub const wrap_u = true;
        pub fn f(comptime T: type, u: T, v: T) Out(T) {
            const c = stemAt(T, s, v);
            const ph = u * sp(T, 2 * pi);
            const r = sp(T, 0.10 + s.len * 0.022) * (sp(T, 1.25) - v * sp(T, 0.35)) + vm.smooth(0.90, 1.0, v) * sp(T, s.r0 * 0.62);
            return .{ .p = P(T).init(c.x + vm.cos(ph) * r, c.y - sp(T, 0.6) * (sp(T, 1) - v), c.z + vm.sin(ph) * r), .a = .{ sp(T, 0), v } };
        }
    };
}
/// 根もとの葉(弓なり・中脈で折れる)
pub fn Leaves(comptime s: Spec) type {
    return struct {
        const NV = 18;
        pub const nu = 11;
        pub const nv = s.leaves * NV;
        pub const block = NV;
        pub fn f(comptime T: type, u: T, v: T) Out(T) {
            const row = @floor(v * sp(T, @as(f32, nv - 1)) + sp(T, 0.5));
            const k = @floor((row + sp(T, 0.01)) * sp(T, 1.0 / @as(f32, NV)));
            const t = (row - k * sp(T, NV)) * sp(T, 1.0 / @as(f32, NV - 1));
            const j1 = n1(T, k, 621);
            const j2 = n1(T, k, 622);
            const az = k * sp(T, 2.39996) + j1 * sp(T, 0.4);
            const L = sp(T, s.leaf_len) * (sp(T, 1) + j2 * sp(T, 0.22));
            const across = u * sp(T, 2) - sp(T, 1);
            const w = L * sp(T, s.leaf_w * 0.80) * vm.pow(vm.sin(vm.pow(t + sp(T, 1e-5), 0.78) * sp(T, pi)) + sp(T, 1e-5), 0.8);
            const a0 = sp(T, s.leaf_up) + j2 * sp(T, 0.12);
            const an = a0 - t * sp(T, 0.55 + s.leaf_up * 0.35);
            const x = L * t * vm.cos(a0 - t * sp(T, 0.28 + s.leaf_up * 0.17));
            const y = L * t * vm.sin(a0 - t * sp(T, 0.28 + s.leaf_up * 0.17));
            const vee = @abs(across) * w * sp(T, 0.32) + vm.sin(t * sp(T, 17) + across * sp(T, 2)) * w * sp(T, 0.05) * across;
            const px = x - vm.sin(an) * vee + sp(T, 0.15);
            const py = y + vm.cos(an) * vee - sp(T, 0.3) * (sp(T, 1) - t);
            const pz = across * w;
            return .{ .p = P(T).init(px * vm.cos(az) - pz * vm.sin(az), py, px * vm.sin(az) + pz * vm.cos(az)), .a = .{ across, t } };
        }
    };
}

// ---------------- 草 ----------------
/// 岸辺の草むら。1行 = 1枚の葉(先が尖る実体の帯)
/// 草は 46.8 万頂点あり、1 つのコンパイル単位で焼くと Sema が 16GB を使い切る。
/// 値が捨てられるのはコンパイル単位の終わりなので、焼き器を3つに割ってメモリを割る。
pub const grass_parts = 3;
pub fn Grass(comptime part: comptime_int) type {
    return struct {
        pub const blades = 26001 / grass_parts;
        const NV = 6;
        pub const nu = 3;
        pub const nv = blades * NV;
        pub const block = NV;
        pub fn f(comptime T: type, u: T, v: T) Out(T) {
            const row = @floor(v * sp(T, @as(f32, nv - 1)) + sp(T, 0.5));
            const k = @floor((row + sp(T, 0.01)) * sp(T, 1.0 / @as(f32, NV)));
            const t = (row - k * sp(T, NV)) * sp(T, 1.0 / @as(f32, NV - 1));
            const U = vm.Like(T, u32);
            const I = vm.Like(T, i32);
            const ii: I = @intFromFloat(k + sp(T, part * blades));
            const h1 = vm.hash(T, @as(U, @bitCast(ii)));
            const h2 = vm.hash(T, h1);
            const h3 = vm.hash(T, h2);
            const h4 = vm.hash(T, h3);
            const h5 = vm.hash(T, h4);
            const h6 = vm.hash(T, h5);
            // 流れの両岸に沿って生やす
            const st = vm.rnd01(T, h1) * sp(T, 8.6);
            const c0 = arch.along(T, st);
            const c1 = arch.along(T, st + sp(T, 0.05));
            const tx = c1.x - c0.x;
            const tz = c1.z - c0.z;
            const il = sp(T, 1) / @sqrt(tx * tx + tz * tz + sp(T, 1e-6));
            const o1 = vm.rnd01(T, h2) * sp(T, 2) - sp(T, 1);
            const oo = c0.r - sp(T, 4) + @abs(o1) * @sqrt(@abs(o1)) * sp(T, 30);
            const side = vm.sel(o1 < sp(T, 0), sp(T, -1), sp(T, 1));
            const x = c0.x - tz * il * oo * side;
            const z = c0.z + tx * il * oo * side;
            const d = arch.shore(T, x, z);
            const p1 = vm.exp(-@max(d - sp(T, 6), sp(T, 0)) * sp(T, 0.10)) * vm.smooth(-0.8, 0.8, d);
            const bk = arch.bankK(T, x, z);
            const tuft = sp(T, 0.62) + sp(T, 0.6) * vm.vnoise(T, P(T).init(x * sp(T, 0.16), sp(T, 0), z * sp(T, 0.16)), 631);
            const live = vm.sel(vm.rnd01(T, h3) < p1 * bk * tuft, sp(T, 1), sp(T, 0));
            const H = live * (sp(T, 2.8) + vm.rnd01(T, h4) * vm.rnd01(T, h4) * sp(T, 8.5)) * (sp(T, 0.35) + tuft);
            const az = vm.rnd01(T, h5) * sp(T, 2 * pi);
            const lean = sp(T, 0.25) + vm.rnd01(T, h6) * sp(T, 0.75);
            const across = u * sp(T, 2) - sp(T, 1);
            const w = sp(T, 0.19) * live * (sp(T, 1) - t * t) * across;
            const bx = t * t * H * lean;
            const by = t * H * (sp(T, 1) - t * lean * sp(T, 0.30)) - sp(T, 0.5) * live + (live - sp(T, 1)) * sp(T, 9) + @abs(across) * live * sp(T, 0.03);
            const y0 = arch.floorY(T, x, z);
            return .{ .p = P(T).init(x + bx * vm.cos(az) - w * vm.sin(az), y0 + by, z + bx * vm.sin(az) + w * vm.cos(az)), .a = .{ across, t } };
        }
    };
}

// ---------------- 散布 ----------------
pub const Plant = struct { sp: u8, x: f32, y: f32, z: f32, yaw: f32, s: f32, tint: [3]f32, seed: f32, lean: f32 };
fn rnd(k: u32) f32 {
    return vm.rnd01(f32, vm.hash(f32, k *% 2654435761 +% 77));
}
/// 種類ごとの色の候補
const tints = [_][]const [3]f32{
    &.{ pal.petal_pink, pal.petal_white, pal.petal_rose, pal.petal_violet },
    &.{ pal.petal_yellow, pal.petal_pink, pal.petal_white, pal.petal_coral },
    &.{ pal.petal_violet, pal.petal_white, pal.petal_blue, pal.petal_violet },
    &.{ pal.petal_white, pal.petal_white, pal.petal_pink, pal.petal_white },
    &.{ pal.petal_rose, pal.petal_pink, pal.petal_coral, pal.petal_white },
    &.{ pal.petal_blue, pal.petal_blue, pal.petal_violet, pal.petal_blue },
};
const foot = [2]f32{ 20, 8 }; // プリンセス
const want = 430;
/// 岸辺・台座の足もとに、群れを作って咲かせる(コンパイラがダーツ投げで配置)
pub const plants: []const Plant = blk: {
    @setEvalBranchQuota(400_000_000);
    var r: [want]Plant = undefined;
    var n: usize = 0;
    var i: u32 = 0;
    while (n < want and i < 6000) : (i += 1) {
        const x = -185 + 330 * rnd(i * 7 + 1);
        const z = 30 + 440 * rnd(i * 7 + 2) * rnd(i * 7 + 2);
        const d = arch.shore(f32, x, z);
        if (d < 1.0) continue;
        const pr = vm.exp(-(d - 1) * 0.075);
        if (rnd(i * 7 + 3) > pr) continue;
        // 台座とドレスの下を避ける
        if (x < -38 and z < 68) continue;
        const ex = x - foot[0];
        const ez = z - foot[1];
        if (ex * ex + ez * ez < 63 * 63) continue;
        // 種の群れ: 低周波の雑音で分ける
        const g = vm.vnoise(f32, .{ .x = x * 0.030, .y = 0.3, .z = z * 0.030 }, 641) * 1.7 + (rnd(i * 7 + 4) - 0.5) * 1.1;
        const kd: u8 = if (g < -0.55) 2 else if (g < -0.20) 5 else if (g < 0.10) 1 else if (g < 0.38) 3 else if (g < 0.66) 0 else 4;
        const need: f32 = if (kd == 4 or kd == 0) 5.2 else if (kd == 5) 2.0 else 3.2;
        var ok = true;
        for (r[0..n]) |q| {
            const dx = q.x - x;
            const dz = q.z - z;
            if (dx * dx + dz * dz < need * need) {
                ok = false;
                break;
            }
        }
        if (!ok) continue;
        const c = tints[kd][@min(3, @as(usize, @intFromFloat(rnd(i * 7 + 5) * 4)))];
        const sh = 0.86 + 0.20 * rnd(i * 7 + 8);
        r[n] = .{ .sp = kd, .x = x, .y = arch.floorY(f32, x, z), .z = z, .yaw = 360 * rnd(i * 7 + 6), .s = (0.95 + 0.65 * rnd(i * 7 + 7)) * (0.78 + 0.22 * pr), .tint = .{ c[0] * sh, c[1] * sh, c[2] * sh }, .seed = rnd(i * 7 + 9), .lean = 14 * (rnd(i * 7 + 10) - 0.5) };
        n += 1;
    }
    const o = r[0..n].*;
    break :blk &o;
};
