//! 全色の宣言(OKLCH)。ここ以外に色の数値を書かない。
const c = @import("../base/color.zig");
pub const RGB = c.RGB;
// ---- 建築 ----
pub const snow = c.lch(0.930, 0.014, 228);
pub const snow_deep = c.lch(0.840, 0.040, 232);
pub const floor_ice = c.lch(0.800, 0.045, 225);
pub const floor_vein = c.lch(0.905, 0.022, 220);
pub const floor_deep = c.lch(0.670, 0.075, 232);
pub const floor_cab = c.lch(0.560, 0.095, 238);
pub const moss = c.lch(0.470, 0.095, 128);
pub const soil = c.lch(0.380, 0.045, 68);
// ---- 光 ----
pub const sun = c.light(0.930, 0.050, 82, 24.0);
pub const sky_zenith = c.light(0.740, 0.095, 246, 2.2);
pub const sky_horizon = c.light(0.905, 0.045, 225, 2.4);
pub const sky_warm = c.light(0.870, 0.070, 70, 3.2);
pub const ridge_lit = c.light(0.900, 0.040, 70, 2.6);
pub const ridge_shade = c.light(0.660, 0.085, 250, 1.35);
pub const win_top = c.light(0.790, 0.100, 246, 2.1);
pub const win_mid = c.light(0.905, 0.055, 225, 2.3);
pub const win_low = c.light(0.850, 0.090, 50, 3.0);
pub const candle = c.light(0.800, 0.125, 66, 46.0);
pub const win_joint = c.lch(0.780, 0.060, 235);
// ---- 氷の透過色(厚み→色) ----
pub const ice_through = c.lch(0.860, 0.055, 222); // 60cm
pub const frost = c.lch(0.950, 0.012, 220);
pub const frost_deep = c.lch(0.720, 0.070, 235);
pub const ice_far = c.lch(0.880, 0.040, 228);
pub const ice_cloud = c.lch(0.880, 0.045, 230);
pub const water_through = c.lch(0.800, 0.080, 205);
// ---- 人物 ----
pub const skin = c.lch(0.815, 0.060, 53);
pub const skin_blush = c.lch(0.735, 0.105, 25);
pub const skin_shadow = c.lch(0.700, 0.080, 42);
pub const lid_line = c.lch(0.480, 0.085, 32);
pub const liner = c.lch(0.260, 0.030, 40);
pub const lip_tint = c.lch(0.780, 0.110, 14);
pub const lip = c.lch(0.600, 0.125, 16);
pub const lip_in = c.lch(0.440, 0.125, 18);
pub const nail = c.lch(0.800, 0.075, 20);
pub const sclera = c.lch(0.840, 0.014, 65);
pub const sclera_pink = c.lch(0.720, 0.085, 25);
pub const iris_out = c.lch(0.330, 0.080, 250);
pub const iris_mid = c.lch(0.520, 0.090, 238);
pub const iris_in = c.lch(0.600, 0.070, 150);
pub const pupil = c.lch(0.100, 0.015, 280);
pub const limbal = c.lch(0.200, 0.040, 255);
pub const hair = c.lch(0.450, 0.078, 60);
pub const hair_light = c.lch(0.780, 0.090, 80);
pub const brow = c.lch(0.400, 0.045, 62);
pub const lash = c.lch(0.120, 0.018, 45);
// ---- 衣装 ----
pub const satin = c.lch(0.860, 0.060, 5);
pub const satin_low = c.lch(0.800, 0.088, 350);
pub const satin_trim = c.lch(0.905, 0.040, 85);
pub const tulle = c.lch(0.920, 0.032, 350);
pub const gold = c.lch(0.840, 0.090, 78);
pub const silver = c.lch(0.910, 0.014, 235);
pub const pearl = c.lch(0.920, 0.022, 60);
// ---- 春 ----
pub const petal_pink = c.lch(0.800, 0.115, 0);
pub const petal_rose = c.lch(0.700, 0.160, 4);
pub const petal_yellow = c.lch(0.880, 0.155, 92);
pub const petal_white = c.lch(0.950, 0.018, 95);
pub const petal_violet = c.lch(0.620, 0.150, 300);
pub const petal_blue = c.lch(0.680, 0.120, 262);
pub const petal_coral = c.lch(0.800, 0.110, 42);
pub const pollen = c.lch(0.800, 0.160, 80);
pub const leaf = c.lch(0.560, 0.130, 135);
pub const leaf_young = c.lch(0.720, 0.150, 125);
pub const stem = c.lch(0.600, 0.120, 128);
pub const crystal = c.lch(0.965, 0.012, 215);
pub const win_mid_tint = c.lch(0.820, 0.085, 238);
