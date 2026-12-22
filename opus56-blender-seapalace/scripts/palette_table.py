"""palette_table.py — build the whole scene once (no render) and list every named colour used, as OKLCH, in PALETTE.md form.
scripts/bl.sh scripts/palette_table.py"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sealib as sl

LOG = {}                                                        # every colour asked for, named or not
_ok = sl.ok


def recording_ok(L, C, H, name=None, alpha=1.0):
    LOG.setdefault((round(L, 3), round(C, 3), round(H, 1)), name or "")
    return _ok(L, C, H, name, alpha)


sl.ok = recording_ok                                            # before the scene modules import it
import scene, shots

GROUPS = {"env": "水・光・砂", "palace": "宮殿", "coral": "サンゴ礁", "clam": "真珠貝と真珠", "princess": "プリンセス（肌・髪・目・ドレス・宝飾）", "life": "魚・泡・ヒトデ"}


def main():
    sl.reset()
    sl.setup_cycles(64, 36, 1)
    shot = dict(shots.SHOTS["clam"])
    seen, out = set(), []
    for part, title in GROUPS.items():
        scene.build([part], "preview", shot)
        new = [k for k in LOG if k not in seen]
        seen |= set(new)
        named = [f"| {LOG[k]} | {k[0]:.3f} | {k[1]:.3f} | {k[2]:.0f} |" for k in new if LOG[k]]
        plain = " ／ ".join(f"{k[0]:.2f} {k[1]:.3f} {k[2]:.0f}" for k in new if not LOG[k])
        out.append(f"### {title}（{len(new)}色）\n\n| 用途 | L | C | H |\n|---|---|---|---|\n" + "\n".join(named) + (f"\n\n個別名なし（L C H）： {plain}" if plain else ""))
        print("[palette]", part, len(new), flush=True)
    with open(os.path.join(sl.CACHE, "palette_table.md"), "w") as f:
        f.write("\n\n".join(out) + "\n")


if __name__ == "__main__":
    main()
