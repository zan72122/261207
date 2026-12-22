//! 焼成グラフ: 1物体 = 1焼き器。形を1つ直せば、その物体の焼き器だけが再コンパイル・再実行される。
//!   zig build            … 反復用(同じ格子関数をネイティブで評価し、結果は mmap)
//!   zig build -Dembed    … ネイティブで焼いたデータを同梱(同梱だけの検証用)
//!   zig build -Dfinal    … 最終版(格子は Sema が評価、全データを @embedFile で実行ファイルに同梱)
const std = @import("std");
const objs = [_][]const u8{ "head", "body", "eyes", "cornea", "lash", "brow", "hair", "unicorn", "unieye", "pedestal", "swan", "swanbase", "brick", "floor", "water", "leftbay", "rightbay", "backwall", "vault", "column", "rib", "arcade", "knot", "tracery", "mullion", "ring", "bodice", "sash", "skirt", "tulle1", "tulle2", "pearls", "pendant", "bead", "crown", "grass0", "grass1", "grass2", "chandelier", "cup", "chain", "flame", "crystal", "crystalbig" };
pub fn build(b: *std.Build) void {
    const target = b.standardTargetOptions(.{});
    const final = b.option(bool, "final", "comptime 焼き込み+同梱") orelse false;
    const embed = b.option(bool, "embed", "焼き上がりを @embedFile で実行ファイルに同梱") orelse final;
    const hf = b.option(f32, "hface", "顔の多角形化の格子(cm)") orelse 0.045;
    const opt = b.addOptions();
    opt.addOption(bool, "embed", embed);
    // 焼き器の設定は描画器と分ける(同梱の有無を変えても焼き直しにならない)
    const bopt = b.addOptions();
    bopt.addOption(bool, "comptime_bake", final);
    bopt.addOption(f32, "h_face", hf);
    const exe = b.addExecutable(.{ .name = "icepalace", .root_module = b.createModule(.{ .root_source_file = b.path("src/main.zig"), .target = target, .optimize = .ReleaseFast }) });
    exe.root_module.addOptions("opt", opt);
    for (objs) |o| {
        const e = b.addExecutable(.{ .name = b.fmt("bake_{s}", .{o}), .root_module = b.createModule(.{ .root_source_file = b.path(b.fmt("src/bake_{s}.zig", .{o})), .target = target, .optimize = .ReleaseFast }) });
        e.root_module.addOptions("opt", bopt);
        const run = b.addRunArtifact(e);
        const out = run.addOutputFileArg(b.fmt("{s}.bin", .{o}));
        const inst = b.addInstallFile(out, b.fmt("bake/{s}.bin", .{o}));
        b.getInstallStep().dependOn(&inst.step);
        const only = b.step(o, "この物体だけ焼く");
        only.dependOn(&inst.step);
        if (embed) exe.root_module.addAnonymousImport(o, .{ .root_source_file = out });
    }
    // 花は焼き器1つを番号つきで18回走らせる
    {
        const e = b.addExecutable(.{ .name = "bake_flora", .root_module = b.createModule(.{ .root_source_file = b.path("src/bake_flora.zig"), .target = target, .optimize = .ReleaseFast }) });
        e.root_module.addOptions("opt", bopt);
        for (0..18) |k| {
            const nm = b.fmt("fl{d}{c}", .{ k / 3, "pcg"[k % 3] });
            const run = b.addRunArtifact(e);
            const out = run.addOutputFileArg(b.fmt("{s}.bin", .{nm}));
            run.addArg(b.fmt("{d}", .{k}));
            const inst = b.addInstallFile(out, b.fmt("bake/{s}.bin", .{nm}));
            b.getInstallStep().dependOn(&inst.step);
            b.step(nm, "花").dependOn(&inst.step);
            if (embed) exe.root_module.addAnonymousImport(nm, .{ .root_source_file = out });
        }
    }
    // まとめて焼くための束
    const groups = [_]struct { []const u8, []const []const u8 }{
        .{ "dress", &.{ "bodice", "sash", "skirt", "tulle1", "tulle2", "pearls", "pendant", "crown" } },
        .{ "lamp", &.{ "chandelier", "cup", "chain", "flame", "crystal", "crystalbig" } },
        .{ "flowers", &.{ "fl0p", "fl0c", "fl0g", "fl1p", "fl1c", "fl1g", "fl2p", "fl2c", "fl2g", "fl3p", "fl3c", "fl3g", "fl4p", "fl4c", "fl4g", "fl5p", "fl5c", "fl5g" } },
        .{ "arch", &.{ "floor", "water", "leftbay", "rightbay", "backwall", "vault", "column", "rib", "arcade", "knot", "tracery", "mullion", "ring", "brick" } },
    };
    for (groups) |g| {
        const st = b.step(g[0], "束");
        for (g[1]) |o| st.dependOn(&b.top_level_steps.get(o).?.step);
    }
    // 限界実験: 絵そのものをコンパイラが描く
    {
        const e = b.addExecutable(.{ .name = "ct_picture", .root_module = b.createModule(.{ .root_source_file = b.path("src/ct_picture.zig"), .target = target, .optimize = .ReleaseFast }) });
        b.step("picture", "comptime だけで描いた絵を同梱した実行ファイル").dependOn(&b.addInstallArtifact(e, .{}).step);
    }
    b.installArtifact(exe);
    b.step("render", "描画器だけ").dependOn(&b.addInstallArtifact(exe, .{}).step);
}
