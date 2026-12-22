//! 衣装と装身具。体の陰関数を comptime で球追跡して布を沿わせる。プリンセス局所座標 cm
const std = @import("std");
const vm = @import("../base/vm.zig");
const sd = @import("sdf.zig");
const pose = @import("pose.zig");
const body = @import("body.zig");
const arch = @import("arch.zig");
const sp = vm.sp;
const pi = std.math.pi;
const Out = arch.Out;
fn P(comptime T: type) type {
    return vm.P3(T);
}
fn wave(comptime T: type, a: T, n: f32, ph: f32) T {
    return vm.sin(a * sp(T, n) + sp(T, ph));
}
fn n2(comptime T: type, a: T, t: T, comptime fa: f32, comptime ft: f32, seed: u32) T {
    // 角度方向に周期的な雑音
    return vm.vnoise(T, P(T).init(vm.cos(a) * sp(T, fa), vm.sin(a) * sp(T, fa), t * sp(T, ft)), seed);
}

// ---------------- 身頃 ----------------
/// 軸 (0,y,0) から角 a 方向へ、体表面+off に当たる半径
pub fn shell(comptime T: type, a: T, y: T, off: T) T {
    const s = vm.sin(a);
    const c = vm.cos(a);
    var r = sp(T, 23);
    inline for (0..18) |_| {
        const d = body.bust(T, P(T).init(s * r, y, c * r)) - off;
        r = @max(r - d * sp(T, 0.95), sp(T, 3));
    }
    return r;
}
/// 襟ぐりの高さ(正面=0): ハート形、脇はやや高く、背は低い
pub fn neckline(comptime T: type, a: T) T {
    const c = vm.cos(a);
    const k = @abs(vm.atan2(vm.sin(a), c)); // 0..π
    return vm.curve1(&.{ .{ 0, 126.6 }, .{ 0.10, 127.1 }, .{ 0.45, 130.6 }, .{ 0.85, 131.2 }, .{ 1.35, 130.4 }, .{ 1.9, 128.8 }, .{ 2.5, 125.0 }, .{ 3.1416, 123.4 } }, k);
}
pub const waist_y: f32 = 105.0;
pub const Bodice = struct {
    pub const nu = 640;
    pub const nv = 170;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const a = u * sp(T, 2 * pi);
        const top = neckline(T, a);
        const vb = vm.sat(v * sp(T, 1.0 / 0.94));
        const vt = vm.sat((v - sp(T, 0.94)) * sp(T, 1.0 / 0.06)); // 縁の折り返し
        const y = sp(T, waist_y - 1.0) + (top - sp(T, waist_y - 1.0)) * vb + vm.sin(vt * sp(T, pi)) * sp(T, 0.22) - vt * vt * sp(T, 0.9);
        // 縫い目(プリンセスライン)と、斜めに走る細かな引きつれ
        const k = @abs(vm.atan2(vm.sin(a), vm.cos(a)));
        const seam = vm.curve1(&.{ .{ 104, 0.42 }, .{ 114, 0.50 }, .{ 124, 0.62 }, .{ 131, 0.50 } }, y);
        const s1 = vm.exp(-(k - seam) * (k - seam) * sp(T, 2600));
        const s2 = vm.exp(-(k - sp(T, 1.45)) * (k - sp(T, 1.45)) * sp(T, 2600));
        const pull = n2(T, a, y * sp(T, 0.9) + k * sp(T, 3.0), 5.0, 0.55, 501) * sp(T, 0.10) * vm.smooth(1.2, 0.0, @abs(y - sp(T, 112)) * sp(T, 0.12));
        const off = sp(T, 0.42) - (s1 + s2) * sp(T, 0.10) + pull - vt * sp(T, 0.42);
        const r = shell(T, a, y, off);
        return .{ .p = P(T).init(vm.sin(a) * r, y, vm.cos(a) * r), .a = .{ a, sp(T, 10) + vb } };
    }
};
/// 腰の飾り帯(サテンを畳んだサッシュ)
pub const Sash = struct {
    pub const nu = 480;
    pub const nv = 40;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const a = u * sp(T, 2 * pi);
        // 前中央で V 字に下がる
        const k = @abs(vm.atan2(vm.sin(a), vm.cos(a)));
        const dip = vm.exp(-k * k * sp(T, 3.2)) * sp(T, 3.4);
        const h = sp(T, 2.3);
        const y = sp(T, 107.4) - dip + (v - sp(T, 0.5)) * sp(T, 2) * h;
        const e = sp(T, 1) - vm.pow(@abs(v * sp(T, 2) - sp(T, 1)) + sp(T, 1e-4), 5.0);
        const pl = @abs(vm.sin(v * sp(T, 3.0 * pi) + n2(T, a, sp(T, 0), 2.0, 1, 503) * sp(T, 0.7)));
        const r = shell(T, a, @max(y, sp(T, 100)), sp(T, 0.35)) + e * (sp(T, 0.75) + pl * sp(T, 0.34)) - (sp(T, 1) - e) * sp(T, 0.4);
        return .{ .p = P(T).init(vm.sin(a) * r, y, vm.cos(a) * r), .a = .{ a, sp(T, 20) + v } };
    }
};

// ---------------- スカート ----------------
const a_tr: f32 = 2.45; // 裳裾(トレーン)の向き: 本人の左後ろ = 画面の右奥〜手前
/// t: 0=腰 → 1=裾
fn skirt(comptime T: type, q: T, t: T, comptime layer: f32, comptime lift: f32) P(T) {
    const a = q - vm.sin(q - sp(T, a_tr)) * sp(T, 0.36);
    const sa = vm.sin(a);
    const ca = vm.cos(a);
    const cb = vm.cos(a - sp(T, a_tr));
    const b0 = vm.smooth(-0.25, 1.0, cb);
    const b = b0 * b0;
    const R = sp(T, 56 + layer * 1.5) + sp(T, 74) * b;
    const k = sp(T, 1.0) + sp(T, 1.15) * b;
    const H: f32 = 104.4;
    const it = @max(sp(T, 1) - t, sp(T, 0));
    // 腰の断面は楕円
    const rz = vm.sel(ca > sp(T, 0), sp(T, 9.9), sp(T, 8.6));
    const r0 = sp(T, 1) / @sqrt(sa * sa * sp(T, 1.0 / (13.3 * 13.3)) + ca * ca / (rz * rz)) + sp(T, 0.35 + layer * 0.35);
    const tp = vm.pow(t + sp(T, 1e-4), 0.74);
    const puff = vm.sin(vm.sat(t * sp(T, 1.6)) * sp(T, pi)) * sp(T, 3.0 + layer * 1.5);
    const r = r0 + (R - r0) * tp + puff;
    const y = sp(T, H) * vm.pow(it + sp(T, 1e-5), 1.0) * vm.exp(vm.log(it + sp(T, 1e-4)) * (k - sp(T, 1))) + sp(T, lift);
    // 傾きから法線(断面内)
    const dy = sp(T, -H) * k * vm.exp(vm.log(it + sp(T, 1e-3)) * (k - sp(T, 1)));
    const dr = (R - r0) * sp(T, 0.74) * vm.exp(vm.log(t + sp(T, 0.02)) * sp(T, -0.26));
    const il = sp(T, 1) / @sqrt(dy * dy + dr * dr);
    const nr = -dy * il;
    const ny = dr * il;
    // 襞: 強い襞と弱い襞が混ざり、下へ行くほど合流して深くなる
    const w = n2(T, q, t, 1.4, 1.1, 511) * sp(T, 1.5) + n2(T, q, t, 3.4, 0.8, 512) * sp(T, 0.55);
    const ph = q * sp(T, 17) + w * sp(T, 1.25) + sp(T, layer * 1.9);
    const ph2 = q * sp(T, 31) + w * sp(T, 2.0) + sp(T, layer * 0.7);
    const st = sp(T, 0.62) + sp(T, 0.62) * n2(T, q, t, 2.3, 0.5, 513);
    const grow = vm.smooth(0.0, 0.95, t);
    const A = (sp(T, 0.25) + sp(T, 5.4) * grow) * st * (sp(T, 1) + b * sp(T, 0.35));
    const c1 = vm.cos(ph);
    const A2 = (sp(T, 0.45) + sp(T, 0.75) * grow) * vm.smooth(1.05, 0.25, t);
    // 腰のギャザー
    const ga = vm.sin(q * sp(T, 72) + w * sp(T, 3)) * sp(T, 0.42) * vm.exp(-t * sp(T, 7.5)) * vm.smooth(0.0, 0.03, t);
    const fold = (c1 + sp(T, 0.22) * vm.cos(ph * sp(T, 2)) - sp(T, 0.12)) * A + vm.cos(ph2) * A2 * sp(T, 0.55) + ga;
    const tang = -vm.sin(ph) * A * sp(T, 0.62) / @max(r, sp(T, 8)); // 襞の返り(角度)
    // 布の小じわ
    const cr = n2(T, q, t, 9.0, 7.0, 514) * sp(T, 0.35) * grow;
    const rr = r + (fold + cr) * nr;
    const aa = a + tang;
    var yy = y + (fold + cr) * ny;
    yy = vm.smax(yy, sp(T, 0.35 + layer * 0.25), 2.2);
    return P(T).init(vm.sin(aa) * rr, yy, vm.cos(aa) * rr);
}
pub const Skirt = struct {
    pub const nu = 1536;
    pub const nv = 280;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const t = vm.sat(v * sp(T, 1.0 / 0.985));
        const e = vm.sat((v - sp(T, 0.985)) * sp(T, 1.0 / 0.015));
        const q = u * sp(T, 2 * pi);
        var p = skirt(T, q, t, 0, 0);
        // 裾の折り返し
        p.y = p.y + e * sp(T, 0.25);
        const s = sp(T, 1) - e * sp(T, 0.012);
        p.x = p.x * s;
        p.z = p.z * s;
        return .{ .p = p, .a = .{ q, t } };
    }
};
/// 上に重ねる薄布。前が開いて、下のサテンと刺繍が見える
fn Tulle(comptime layer: f32, comptime open: f32, comptime tmax: f32) type {
    return struct {
        pub const nu = 1100;
        pub const nv = 190;
        pub fn f(comptime T: type, u: T, v: T) Out(T) {
            const op = sp(T, open) + v * sp(T, 0.42); // 下ほど開く
            const q = op + u * (sp(T, 2 * pi) - op * sp(T, 2.0)) - sp(T, 0.10);
            var p = skirt(T, q, v * sp(T, tmax), layer, layer * 0.6);
            // 縁の波
            const ed = vm.exp(-u * sp(T, 40)) + vm.exp(-(sp(T, 1) - u) * sp(T, 40));
            const rf = vm.sin(v * sp(T, 42)) * ed * sp(T, 1.1) * vm.smooth(0.03, 0.2, v);
            const l = sp(T, 1) / @sqrt(p.x * p.x + p.z * p.z + sp(T, 1));
            p.x = p.x + p.x * l * rf;
            p.z = p.z + p.z * l * rf;
            return .{ .p = p, .a = .{ q, v } };
        }
    };
}
pub const Tulle1 = Tulle(2.4, 0.42, 0.97);
pub const Tulle2 = Tulle(4.6, 0.75, 0.66);

// ---------------- 袖(肩を落とした膨らみ袖) ----------------
fn Sleeve(comptime arm: pose.Arm, comptime sg: f32) type {
    const ax = blk: {
        @setEvalBranchQuota(10000);
        const z = pose.norm(pose.sub(arm.el, arm.sh));
        break :blk pose.look(z, .{ sg * 0.9, 0.5, 0.0 });
    };
    return struct {
        pub const nu = 420;
        pub const nv = 120;
        pub const wrap_u = true;
        pub fn f(comptime T: type, u: T, v: T) Out(T) {
            const a = u * sp(T, 2 * pi);
            const y0 = vm.cos(a); // 局所 y=外側
            const s = sp(T, 1.6) + v * sp(T, 11.5) - y0 * sp(T, 1.2) * (sp(T, 1) - v);
            const arm_r = sp(T, 4.05) - v * sp(T, 0.35);
            const bulge = vm.pow(vm.sin(vm.clamp(v, 0.0, 1.0) * sp(T, pi)) + sp(T, 1e-4), 0.62);
            const w = n2(T, a, v, 1.6, 1.4, 521) * sp(T, 1.2);
            const g = vm.sin(a * sp(T, 19) + w * sp(T, 1.6)) * sp(T, 0.42) + vm.sin(a * sp(T, 41) + w * sp(T, 3)) * sp(T, 0.16);
            const r = arm_r + sp(T, 0.30) + bulge * (sp(T, 2.5) + sp(T, 0.7) * y0 + n2(T, a, v, 2.0, 2.0, 522) * sp(T, 0.7)) + g * (sp(T, 0.35) + bulge * sp(T, 0.75));
            const q = P(T).init(vm.sin(a) * r, y0 * r, s + vm.cos(a * sp(T, 19) + w * sp(T, 1.6)) * sp(T, 0.15) * bulge);
            return .{ .p = q.toWorld(ax).addc(arm.sh), .a = .{ a, sp(T, 30) + v } };
        }
    };
}
pub const SleeveR = Sleeve(pose.arm_r, -1);
pub const SleeveL = Sleeve(pose.arm_l, 1);
fn Cuff(comptime arm: pose.Arm, comptime sg: f32, comptime s0: f32) type {
    const ax = blk: {
        @setEvalBranchQuota(10000);
        break :blk pose.look(pose.norm(pose.sub(arm.el, arm.sh)), .{ sg * 0.9, 0.5, 0.0 });
    };
    return struct {
        pub const nu = 160;
        pub const nv = 24;
        pub const wrap_u = true;
        pub fn f(comptime T: type, u: T, v: T) Out(T) {
            const a = u * sp(T, 2 * pi);
            const b = v * sp(T, 2 * pi);
            const r = sp(T, 3.98) + vm.cos(b) * sp(T, 0.22);
            const q = P(T).init(vm.sin(a) * r, vm.cos(a) * r, sp(T, s0) + vm.sin(b) * sp(T, 0.55));
            return .{ .p = q.toWorld(ax).addc(arm.sh), .a = .{ a, sp(T, 40) + v } };
        }
    };
}
pub const CuffR = Cuff(pose.arm_r, -1, 13.0);
pub const CuffL = Cuff(pose.arm_l, 1, 13.0);

// ---------------- 縁飾り・真珠・宝石 ----------------
/// 中心線に沿う n 粒の球。行の塊ごとに 1 粒(極どうしをつなぐ三角形は面積ゼロ)
pub fn Beads(comptime n: usize, comptime C: type) type {
    return struct {
        pub const nu = 14;
        pub const nv = n * 9;
        pub const block = 9;
        pub const wrap_u = true;
        pub fn f(comptime T: type, u: T, v: T) Out(T) {
            const row = @floor(v * sp(T, @as(f32, nv - 1)) + sp(T, 0.5));
            const k = @floor((row + sp(T, 0.01)) * sp(T, 1.0 / 9.0));
            const j = row - k * sp(T, 9);
            const th = j * sp(T, pi / 8.0);
            const ph = u * sp(T, 2 * pi);
            const c = C.at(T, k);
            const st = vm.sin(th);
            const r = c.r;
            return .{ .p = P(T).init(c.p.x + st * vm.cos(ph) * r, c.p.y + vm.cos(th) * r, c.p.z + st * vm.sin(ph) * r), .a = .{ sp(T, 0), sp(T, 0) } };
        }
    };
}
fn B(comptime T: type) type {
    return struct { p: P(T), r: T };
}
/// 襟ぐりの真珠
pub const NeckPearls = Beads(150, struct {
    pub fn at(comptime T: type, k: T) B(T) {
        const a = k * sp(T, 2 * pi / 150.0);
        const y = neckline(T, a) + sp(T, 0.10);
        const r = shell(T, a, y, sp(T, 0.42));
        const e = vm.mod2(T, k);
        return .{ .p = P(T).init(vm.sin(a) * r, y, vm.cos(a) * r), .r = sp(T, 0.27) + e * sp(T, 0.09) };
    }
});
/// 首飾り: 首の付け根に沿う小さな真珠
pub fn necklaceAt(comptime T: type, a: T, comptime lift: f32) P(T) {
    const c = vm.cos(a);
    // 前は鎖骨の下、後ろは首の付け根
    const y = sp(T, 138.6) - vm.smooth(-0.2, 1.0, c) * sp(T, 4.4) + (sp(T, 1) - vm.smooth(-1.0, 0.1, c)) * sp(T, 3.6) - vm.exp(-(sp(T, 1) - c) * sp(T, 7.5)) * sp(T, 3.0) + sp(T, 1.5);
    const cz = sp(T, -3.2);
    var r = sp(T, 17);
    inline for (0..22) |_| {
        const d = body.bustNeck(T, P(T).init(vm.sin(a) * r, y, cz + c * r)) - sp(T, lift);
        r = @max(r - d * sp(T, 0.9), sp(T, 2));
    }
    return P(T).init(vm.sin(a) * r, y, cz + c * r);
}
pub const Necklace = Beads(96, struct {
    pub fn at(comptime T: type, k: T) B(T) {
        const a = k * sp(T, 2 * pi / 96.0);
        const f = vm.smooth(0.75, 1.0, vm.cos(a));
        return .{ .p = necklaceAt(T, a, 0.17), .r = sp(T, 0.19) + f * sp(T, 0.09) };
    }
});
/// しずく形(上端が原点): 首飾り・耳飾り・シャンデリアの結晶に共用。u 方向は面取り
pub fn Drop(comptime facets: f32, comptime len: f32, comptime rad: f32) type {
    return struct {
        pub const nu = 48;
        pub const nv = 40;
        pub const wrap_u = true;
        pub fn f(comptime T: type, u: T, v: T) Out(T) {
            const a = u * sp(T, 2 * pi);
            const s = vm.pow(vm.sin(vm.pow(v + sp(T, 1e-5), 1.7) * sp(T, pi)) + sp(T, 1e-6), 0.85);
            // 正多角形断面(面取り)
            const k = 2 * pi / facets;
            const m = a - @floor(a * sp(T, 1.0 / k)) * sp(T, k) - sp(T, k / 2.0);
            const po = sp(T, comptime vm.cos(k / 2.0)) / vm.cos(m);
            const r = s * sp(T, rad) * po;
            return .{ .p = P(T).init(vm.cos(a) * r, -v * sp(T, len), vm.sin(a) * r), .a = .{ sp(T, 0), sp(T, 0) } };
        }
    };
}
pub const Pendant = Drop(8, 2.3, 0.72);
/// 落ちてゆく水の玉(半径1、わずかに縦長)
pub const Bead = struct {
    pub const nu = 32;
    pub const nv = 24;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const a = u * sp(T, 2 * pi);
        const b = v * sp(T, pi);
        const s = vm.sin(b);
        return .{ .p = vm.P3(T).init(vm.cos(a) * s, vm.cos(b) * sp(T, 1.12), vm.sin(a) * s), .a = .{ u, v } };
    }
};
pub const pendant_at: pose.V3 = blk: {
    @setEvalBranchQuota(1000000);
    const p = necklaceAt(f32, 0, 0.45);
    break :blk .{ p.x, p.y - 0.25, p.z };
};

// ---- ティアラ(氷の結晶と若葉): 頭局所座標 ----
const tn = 9; // 飾りの本数
fn crownPt(comptime T: type, a: T, y: T, comptime off: f32) P(T) {
    // 髪の外側を通る楕円。前が高く後ろが低い
    const c = vm.cos(a);
    const s = vm.sin(a);
    const h = (y - sp(T, 2.2)) * sp(T, 1.0 / (9.6 + off));
    const k = @sqrt(@max(sp(T, 1) - h * h, sp(T, 0.01)));
    return P(T).init(s * k * sp(T, 8.25 + off), y, c * k * sp(T, 10.35 + off) - sp(T, 0.1));
}
fn crownY(comptime T: type, a: T) T {
    return sp(T, 6.9) + vm.cos(a) * sp(T, 1.5);
}
pub const CrownBand = struct {
    pub const nu = 12;
    pub const nv = 200;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const a = (v * sp(T, 2) - sp(T, 1)) * sp(T, 1.62);
        const b = u * sp(T, 2 * pi);
        const y = crownY(T, a) + vm.sin(b) * sp(T, 0.26);
        const p = crownPt(T, a, y, 0.15);
        const g = sp(T, 1) + vm.cos(b) * sp(T, 0.018);
        return .{ .p = P(T).init(p.x * g, p.y, p.z * g).toWorld(pose.head).addc(pose.head_o), .a = .{ u, v } };
    }
};
/// 立ち上がる透かし細工: 1本の管が結晶形を描いて往復する
pub const CrownLace = struct {
    pub const nu = 10;
    pub const nv = 1600;
    pub const wrap_u = true;
    fn c(comptime T: type, v: T) P(T) {
        const t = v * sp(T, tn);
        const k = @min(@floor(t), sp(T, tn - 1));
        const f_ = (t - k); // 0..1 で1つの尖頭
        const mid = (k - sp(T, (tn - 1) / 2.0));
        const h = sp(T, 4.6) * vm.exp(-mid * mid * sp(T, 0.085));
        const tri_ = sp(T, 1) - @abs(f_ * sp(T, 2) - sp(T, 1));
        // 尖頭アーチ状+途中の巻き
        const up = vm.pow(vm.sin(tri_ * sp(T, pi / 2.0)) + sp(T, 1e-5), 1.25) * h;
        const cur = vm.sin(tri_ * sp(T, 2 * pi)) * sp(T, 0.085) * vm.sel(f_ < sp(T, 0.5), sp(T, 1), sp(T, -1));
        const a = ((k + f_) * sp(T, 1.0 / @as(f32, tn)) * sp(T, 2) - sp(T, 1)) * sp(T, 1.30) + cur;
        const y = crownY(T, a) + sp(T, 0.15) + up;
        const p = crownPt(T, a, crownY(T, a), 0.15);
        const g = sp(T, 1) - up * sp(T, 0.012);
        return P(T).init(p.x * g, y, p.z * g);
    }
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const e = sp(T, 0.0004);
        const p = c(T, v);
        const tg = c(T, @min(v + e, sp(T, 1))).sub(c(T, @max(v - e, sp(T, 0)))).norm();
        const n = P(T).init(p.x, sp(T, 0), p.z).norm();
        const b = tg.cross(n).norm();
        const a = u * sp(T, 2 * pi);
        const q = p.add(b.mul(vm.cos(a) * sp(T, 0.105))).add(n.mul(vm.sin(a) * sp(T, 0.105)));
        return .{ .p = q.toWorld(pose.head).addc(pose.head_o), .a = .{ u, v } };
    }
};
/// 透かしの中に下がる結晶と、頂の真珠の位置(comptime で配置)
pub const crown_tips: [tn][3]f32 = blk: {
    @setEvalBranchQuota(1000000);
    var r: [tn][3]f32 = undefined;
    for (&r, 0..) |*o, i| {
        const v = (@as(f32, @floatFromInt(i)) + 0.5) / tn;
        const p = CrownLace.c(f32, v);
        o.* = pose.add(pose.head_o, pose.toWorld(pose.head, .{ p.x, p.y, p.z }));
    }
    break :blk r;
};
pub const CrownPearls = Beads(tn, struct {
    pub fn at(comptime T: type, k: T) B(T) {
        const p = CrownLace.c(T, (k + sp(T, 0.5)) * sp(T, 1.0 / @as(f32, tn)));
        const m = k - sp(T, (tn - 1) / 2.0);
        return .{ .p = p.addc(.{ 0, 0.25, 0 }).toWorld(pose.head).addc(pose.head_o), .r = sp(T, 0.20) + sp(T, 0.14) * vm.exp(-m * m * sp(T, 0.12)) };
    }
});
