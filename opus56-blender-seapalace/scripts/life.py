"""life.py — the "living sea" accent layer: fish, bubbles and small courtyard life.
Aggregates life_fish / life_bubbles / life_small under one collection and one call,
as required by notes/PARTS.md (life).

    from life import build; build(collection, lod="final", frame=0)
CLI: scripts/bl.sh scripts/life.py [--shot wide|clam|face] [--lod preview] [--frame N] [--tag r01] [--save]
"""
import bpy, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sealib as sl
import life_fish
import life_bubbles
import life_small


def build(collection=None, lod="final", frame=0):
    col = collection or sl.coll("life")
    fish_c = sl.coll("life_fish", col)
    bub_c = sl.coll("life_bubbles", col)
    small_c = sl.coll("life_small", col)
    life_fish.build_fish(fish_c, lod, frame)
    life_bubbles.build_bubbles(bub_c, lod, frame)
    life_small.build_small(small_c, lod, frame)
    n = sum(len(o.data.polygons) for o in col.all_objects if o.type == "MESH" and o.data)
    uniq = len({o.data.name for o in col.all_objects if o.type == "MESH" and o.data})
    print(f"[life] {len(col.all_objects)} objects, {uniq} unique meshes, instanced tris {n}, lod={lod}, frame={frame}", flush=True)
    return col


def main():
    a = sl.args()
    lod = a[a.index("--lod") + 1] if "--lod" in a else "final"
    tag = a[a.index("--tag") + 1] if "--tag" in a else "life"
    frame = int(a[a.index("--frame") + 1]) if "--frame" in a else 0
    shot = a[a.index("--shot") + 1] if "--shot" in a else "clam"
    sl.reset()
    import env
    import shots
    c = sl.coll("env")
    env.build(c, **shots.SHOTS[shot].get("env", {}))
    life_c = sl.coll("life")
    build(life_c, lod, frame)
    sl.setup_cycles(960, 540, 48, exposure=shots.SHOTS[shot].get("exposure", 0))
    cam = shots.camera(shots.SHOTS[shot], shot)
    bpy.context.scene.camera = cam
    shots.lights(shots.SHOTS[shot])
    sl.render(os.path.join(sl.RENDERS, "dev", f"life_{tag}_{shot}.png"))
    if "--save" in a:
        sl.save_blend(sl.next_version("life", ".blend", os.path.join(sl.SCENE, "assets")))


if __name__ == "__main__":
    main()
