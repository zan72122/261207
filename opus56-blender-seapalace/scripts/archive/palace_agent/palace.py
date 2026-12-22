"""palace — the princess's pearl-and-coral undersea palace (Blender 5.2.3 / Cycles).
Heavy lifting lives in palace_geo.py (pure numpy shapes) and palace_parts.py (bpy assembly +
materials via palace_materials.py); this file is the public entry point SPEC.md asks for.

    from palace import build;  build(collection, lod="final")
CLI:  scripts/bl.sh scripts/palace.py [--preview] [--studio]
      -> scene/assets/palace_vNN.blend + renders/dev/palace_vNN_*.png
"""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sealib as sl
from sealib import ok
import palace_parts as pp

build = pp.build          # public API: build(collection=None, lod="final", **opts)


def _cameras(studio=False):
    S = bpy.context.scene
    cams = {}
    S.camera = cams["wide"] = sl.camera("cam_wide", (-2, -12, 1.5), (0.8, 10, 4.0), 23)
    cams["mid"] = sl.camera("cam_mid", (-2, 4, 1.6), (0, 24, 6), 28)
    cams["lookup"] = sl.camera("cam_lookup", (-1.2, 15.5, 1.7), (0, 20.5, 6.5), 24)
    return cams


def main():
    a = sl.args()
    lod = "preview" if "--preview" in a else "final"
    studio = "--studio" in a
    sl.reset()
    w, h, spp = (560, 340, 32) if "--preview" in a else (960, 540, 48)
    sl.setup_cycles(w, h, spp)

    c = sl.coll("palace")
    build(c, lod=lod)

    if studio:
        sl.studio((0, 29, 6), size=16)
    else:
        import env
        env.build(sand_=True, vol=True, surf=True)

    cams = _cameras(studio)
    out = sl.next_version("palace", ".blend", os.path.join(sl.SCENE, "assets"))
    sl.save_blend(out)
    tag = os.path.splitext(os.path.basename(out))[0]
    for name, cam in cams.items():
        S = bpy.context.scene
        S.camera = cam
        sl.render(os.path.join(sl.RENDERS, "dev", f"{tag}_{name}.png"))
    sl.dump_palette("palace")


if __name__ == "__main__":
    main()
