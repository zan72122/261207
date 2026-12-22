import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__)))
import numpy as np
import palace_geo as pg


def check(name, V, F):
    assert np.isfinite(V).all(), f"{name}: NaN/Inf in verts"
    assert F.max() < len(V), f"{name}: face index OOB"
    print(f"{name}: verts={len(V)} faces={len(F)} bbox={V.min(0)}..{V.max(0)}")


V, F = pg.spiral_spire(12.5, 1.6, turns=6.5, nth=36, nt=220, seed=1)
check("spire", V, F)

V, F = pg.ribbed_dome(6.5, 3.6, n_ribs=18, nth=128, nt=56, seed=2)
check("ribbed_dome", V, F)

V, F = pg.pearl_dome(2.0, 1.4, nth=72, nt=40, seed=3)
check("pearl_dome", V, F)

V, F = pg.drum(6.5, 3.3, n_flutes=16, nth=96, nt=12, seed=4)
check("drum", V, F)

V, F, tips = pg.tree_column(4.2, seed=5)
check("tree_column", V, F)
print("tips:", tips)

V, F, edge = pg.grand_stair(14, 7.0, 0.42, 0.18, -0.9, 0.9, na=56, seed=6)
check("grand_stair", V, F)
print("edge shape", edge.shape)

path = pg.wavy_path((0, 0, 0), (0, 8, 3), 0.25, 3, seed=1)
print("wavy_path", path.shape, path[0], path[-1])

outline = pg.shell_outline(1.6, 2.1, n_lobes=7)
bars = pg.fan_bars(outline, n_bars=9)
print("outline", outline.shape, "bars", len(bars), bars[0].shape)

V, F = pg.uv_sphere(0.26, segs=14, rings=8)
check("sphere", V, F)

print("ALL OK")
