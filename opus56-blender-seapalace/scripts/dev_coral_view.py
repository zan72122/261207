"""dev: render one species.  bl.sh dev_coral_view.py name [view ...] tag
views: hero, close, top, low"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sealib as sl, coral, bpy, numpy as np
a = sl.args(); name = a[0]; views = a[1].split(","); tag = a[2]; w = int(a[3]) if len(a) > 3 else 900
sl.reset()
c, o = coral.make(name)
co = sl.get_co(o.data); lo, hi = co.min(0), co.max(0); R = float(max(hi[0] - lo[0], hi[1] - lo[1])) / 2; H = float(hi[2])
print(name, "bbox", lo.round(3), hi.round(3), "tris", len(o.data.polygons))
coral.stage(R * 2.1, target_z=H * .4)
sl.setup_cycles(w, int(w * .75), 48, look="AgX - Medium High Contrast", exposure=0.15)
S = bpy.context.scene
V = dict(hero=((-.6 * R, -4.6 * R, 1.55 * H + .5 * R), (0, 0, H * .46), 45), close=((-.5 * R, -2.6 * R, H * 1.5), (-.15 * R, -.45 * R, H * .62), 85),
         macro=((-.5 * R, -2.6 * R, H * 1.5), (-.15 * R, -.45 * R, H * .62), 230), top=((0, -1.0 * R, 5.2 * R), (0, 0, 0), 45), low=((1.8 * R, -4 * R, .35 * H), (0, 0, H * .42), 45),
         back=((.6 * R, 4.6 * R, 1.2 * H), (0, 0, H * .46), 45))
for v in views:
    loc, tg, lens = V[v]
    S.camera = sl.camera(v, loc, tg, lens)
    sl.render(os.path.join(sl.RENDERS, "dev", f"coral_{tag}_{v}.png"))
