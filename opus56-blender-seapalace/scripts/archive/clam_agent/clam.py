"""clam — the giant pearl oyster, its glowing pearl and its pedestal (Blender 5.2.3 / Cycles).

    from clam import build;  build(collection, lod="final", open_deg=60)
CLI:  scripts/bl.sh scripts/clam.py [--preview] [--open 60] -> scene/assets/clam_vNN.blend

Coordinates (SPEC.md + the coordinator's 2026-12-22 09:55 revision):
  - shell centre (1.75, 1.75), pearl world height target z in [1.0, 1.2] (princess chest/waist).
  - the opening faces both the "clam" camera (.35,-3.4,1.25)->(.75,1.9,1.05) and the princess
    at (-0.30, 2.25): mostly -Y with a lean toward -X (see notes/clam.md for the exact angle
    and why).

Everything (both valves, the hinge ligament, the mantle, the pearl) is built in clam_shell's
shared *local hinge frame* and parented under one rig Empty that carries the single
translation + opening-direction/tilt rotation into the world -- see clam_shell.py's
docstring. The pedestal (rock mound + its residents + the sand-scattered pearls) is built
directly in world space by clam_base.py because it has to conform to the real seafloor.
"""
import math
import os
import numpy as np
import bpy
from mathutils import Matrix, Vector
import sealib as sl
from sealib import ok
import env
import clam_shell as cs
import clam_mantle as cm
import clam_pearl as cp
import clam_base as cb
import clam_materials as mat

CENTER = (1.75, 1.75)            # where the pearl (the payload of the composition) should sit
TILT_DEG = 18.0                  # the whole fan is cocked back on its hinge so the lower
                                  # valve's bowl opens toward -Y/+Z -- i.e. toward the `clam`
                                  # camera, which sits far down at -Y -- instead of straight up.
                                  # NOTE (trade-off, see notes/clam.md): every degree of this
                                  # tilt that reveals more of the bowl to the camera *raises*
                                  # the pedestal needed to keep the pearl at its SPEC height,
                                  # because the pearl sits forward of the hinge and tilting
                                  # dips that whole forward region down. 18 deg is the smallest
                                  # tilt that reads as "presented toward the viewer" rather than
                                  # "flat under"; even at tilt=0 the pedestal would still need
                                  # to be ~1.0 m tall to hit the pearl's target height through a
                                  # 0.73 m deep bowl, so the coordinator's "~0.55 m" pedestal
                                  # suggestion and the SPEC pearl-height + bowl-depth numbers
                                  # cannot all be hit at once -- pearl height (a hard SPEC
                                  # number) and camera visibility win; the pedestal is instead
                                  # kept low in PROPORTION (wide, irregular, rock-pile-looking)
                                  # rather than in absolute metres.
PEARL_THETA0 = -0.04             # local angle: pearl sits a touch off-centre (toward the wider wing)
PEARL_S0 = 0.38                  # local radial position: close enough to the hinge to need less
                                  # pedestal height, but still clearly inside the bowl/under the gap
PEARL_RADIUS = 0.26
PEARL_EMBED = 0.32               # fraction of the pearl sunk into the cushion
PAD_H = 0.18                     # cushion plumpness (clam_mantle.build default, repeated for the solver)
DISH_DEPTH = 0.075               # cushion's central dish depth (ditto)
PEARL_TARGET_Z = 1.00            # bottom of the coordinator's requested 1.0-1.2 m window (chosen
                                  # over the midpoint specifically to keep the pedestal as low as
                                  # the other hard constraints allow)


def opening_basis(tilt_deg=TILT_DEG):
    """unit (right, forward, up) in world space. forward = the direction the shell opens
    towards: mostly -Y (so the `clam` camera, due south, looks straight into the gap) with a
    lean towards -X (so the princess, standing to the west, also reads it as open to her).
    28 deg off -Y is a creative middle ground between the camera's ~15 deg need and the
    princess's fully -X bearing -- see notes/clam.md.

    tilt_deg rotates (forward, up) about the local right axis so the lower valve's bowl -- whose
    opening normal is +up in the untilted frame, i.e. straight up -- cocks back toward -Y/+Z,
    toward the camera. Derivation (verified against a from-scratch physical check after an
    earlier sign error had the bowl tilting away from camera instead of towards it):
      forward = cos(t)*forward_flat - sin(t)*up_flat   (forward dips down as tilt increases)
      up      = cos(t)*up_flat      + sin(t)*forward_flat (up gains a -Y lean -> toward camera)
    """
    lean = math.radians(28.0)
    forward_flat = np.array([-math.sin(lean), -math.cos(lean), 0.0])
    up_flat = np.array([0.0, 0.0, 1.0])
    right = np.array([forward_flat[1], -forward_flat[0], 0.0])
    right /= np.linalg.norm(right)
    t = math.radians(tilt_deg)
    forward = math.cos(t) * forward_flat - math.sin(t) * up_flat
    up = math.cos(t) * up_flat + math.sin(t) * forward_flat
    return right, forward, up


def _local_pearl():
    return cm.pearl_local_center(PEARL_THETA0, PEARL_S0, cs.LOWER, DISH_DEPTH, PAD_H, PEARL_RADIUS, PEARL_EMBED)


def solve_pedestal_top_z(right, forward, up, target_z=PEARL_TARGET_Z):
    """so the algebra lives in one place: world.z = hinge.z + ly*forward.z + lz*up.z
    (right.z is always 0). Solve hinge.z so the pearl lands at target_z."""
    local = _local_pearl()
    return target_z - local[1] * forward[2] - local[2] * up[2]


def _rig_matrix(origin, right, forward, up):
    m = Matrix.Identity(4)
    for i in range(3):
        m[i][0], m[i][1], m[i][2], m[i][3] = right[i], forward[i], up[i], origin[i]
    return m


def _parent_under(obj, rig):
    obj.parent = rig
    obj.matrix_parent_inverse = Matrix.Identity(4)


def build(collection=None, lod="final", open_deg=58.0, seed=1, **opts):
    final = lod == "final"
    c = collection or sl.coll("clam")
    right, forward, up = opening_basis()
    pedestal_top_z = solve_pedestal_top_z(right, forward, up)
    # the hinge sits behind CENTER by exactly the pearl's own forward reach, so CENTER lands
    # on the pearl/opening -- the actual visual payload -- rather than the shell's geometric middle.
    local_pearl = _local_pearl()
    hinge_xy = np.array(CENTER) - local_pearl[1] * forward[:2]
    hinge_world = np.array([hinge_xy[0], hinge_xy[1], pedestal_top_z])

    pedestal_mats = dict(rock=mat.rock(), snail=mat.snail(), starfish=mat.starfish(),
                          small_pearl=mat.small_pearl(), coral_frag=mat.coral_fragment())
    cb.build(CENTER[0], CENTER[1], pedestal_top_z, collection=c, mats=pedestal_mats, lod=lod)

    rig = bpy.data.objects.new("clam_rig", None)
    c.objects.link(rig)
    rig.matrix_world = _rig_matrix(hinge_world, right, forward, up)

    m_outer, m_inner, m_rim = mat.shell_outer("clam_shell_outer"), mat.shell_inner("clam_shell_inner"), mat.shell_rim("clam_shell_rim")
    m_ligament = mat.ligament()
    nu, nv = (170, 100) if final else (80, 48)
    lower = cs.build_valve("clam_valve_lower", cs.LOWER, open_deg=0.0, nu=nu, nv=nv, flip=False, collection=c,
                            mats=[m_outer, m_inner, m_rim])
    upper = cs.build_valve("clam_valve_upper", cs.UPPER, open_deg=open_deg, nu=nu, nv=nv, flip=True, collection=c,
                            mats=[m_outer, m_inner, m_rim])
    ligament = cs.hinge_ligament(collection=c, material_=m_ligament)
    for o in (lower, upper, ligament):
        _parent_under(o, rig)

    mantle_obj, mantle_base, pad_h, dish_depth = cm.build(PEARL_THETA0, PEARL_S0 - 0.025, cs.LOWER,
                                                           pad_h=PAD_H, dish_depth=DISH_DEPTH,
                                                           collection=c, material_=mat.mantle())
    _parent_under(mantle_obj, rig)

    pearl_obj, pearl_light = cp.build(local_pearl, radius=PEARL_RADIUS, collection=c, material_=mat.pearl(),
                                       segments=256 if final else 96, rings=128 if final else 48,
                                       light_energy=2.6 if final else 0.0)
    _parent_under(pearl_obj, rig)
    if pearl_light:
        _parent_under(pearl_light, rig)

    world_pearl = np.array(rig.matrix_world) @ np.array([*local_pearl, 1.0])
    print(f"[clam] pedestal_top_z={pedestal_top_z:.3f} pearl_world={tuple(round(x, 3) for x in world_pearl[:3])}", flush=True)
    return c


def main():
    a = sl.args()
    preview = "--preview" in a
    open_deg = float(a[a.index("--open") + 1]) if "--open" in a else 58.0
    sl.reset()
    sl.setup_cycles(960, 540, 48)
    import sealib as sl2
    sl2.studio(CENTER + (0.9,), 2.0)
    c = build(None, lod="preview" if preview else "final", open_deg=open_deg)
    n = sum(len(m.polygons) for m in bpy.data.meshes)
    print(f"[clam] unique polys {n / 1e6:.3f}M", flush=True)
    # same loc/target/lens as shots.py's "clam" shot, so this quick standalone render is
    # representative of the real confirm camera without needing the full env+scene.py pass.
    bpy.context.scene.camera = sl.camera("cam_clam", (0.35, -3.4, 1.25), (0.75, 1.9, 1.05), 40)
    sl.render(os.path.join(sl.RENDERS, "dev", "clam_dev_mid.png"))
    out = sl.next_version("clam", ".blend", os.path.join(sl.SCENE, "assets"))
    sl.save_blend(out)
    sl.dump_palette("clam")


if __name__ == "__main__":
    main()
