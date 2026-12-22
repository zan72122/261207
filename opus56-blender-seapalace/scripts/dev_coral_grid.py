"""dev: render several species side by side in one pass for fast visual QA.
    scripts/bl.sh scripts/dev_coral_grid.py name1,name2,... tag [lod] [w]
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sealib as sl, coral, bpy, numpy as np

a = sl.args()
names = a[0].split(",")
tag = a[1]
lod = a[2] if len(a) > 2 else "final"
w = int(a[3]) if len(a) > 3 else 1500
sl.reset()
gap = 0.0
objs = []
for name in names:
    c, o = coral.make(name, lod=lod)
    co = sl.get_co(o.data)
    lo, hi = co.min(0), co.max(0)
    R = float(max(hi[0] - lo[0], hi[1] - lo[1])) / 2
    H = float(hi[2])
    o.location.x += gap + R
    gap += 2 * R + 0.35
    objs.append((name, o, R, H))
    print(name, "bbox", lo.round(3), hi.round(3), "tris", len(o.data.polygons))
total_w = gap
coral.stage(total_w * .55, sun=5.0, target_z=.15, sand=True)
sl.setup_cycles(w, int(w * .42), 40, look="AgX - Medium High Contrast", exposure=0.15)
S = bpy.context.scene
S.camera = sl.camera("row", (total_w * .5 - total_w * .08, -total_w * 1.05, total_w * .34), (total_w * .5, 0, 0.08), 32)
sl.render(os.path.join(sl.RENDERS, "dev", f"coral_grid_{tag}.png"))
