"""one-off probe: sand height at clam / princess points. scripts/bl.sh scripts/dev_clam_probe.py"""
import env
for x, y, tag in [(1.75, 1.75, "clam"), (-0.30, 2.25, "princess"), (0.75, 1.9, "mid")]:
    print(f"[probe] {tag} ({x},{y}) sand_z={float(env.sand_height(x, y)):.4f}")
