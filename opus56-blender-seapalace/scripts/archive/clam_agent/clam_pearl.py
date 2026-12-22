"""clam_pearl — the hero pearl (0.52 m diameter) glowing on the mantle cushion.

Built directly at its final LOCAL-frame location (see clam_shell docstring for the shared
local hinge frame); `clam.py` parents it under the same rig as the valves/mantle so it ends
up in the right place in the world without this module knowing anything about the world.
Must read as nacre, not glass/plastic/a light bulb: soft diffusion, a *pair* of soft
highlights (base specular + a separate Coat layer with different roughness), weak
Fresnel-driven interference colour at the grazing edge, and only a very small, warm point
light (never bright enough to blow out the sphere's own shading).
"""
import math
import bpy
import sealib as sl


def build(center, radius=0.26, segments=256, rings=128, collection=None, material_=None,
          light=True, light_energy=2.6, light_color=(1.0, 0.90, 0.78), light_size=0.14):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, radius=radius, location=tuple(center))
    o = bpy.context.object
    bpy.ops.object.shade_smooth()
    if material_:
        o.data.materials.append(material_)
    if collection is not None:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        collection.objects.link(o)
    light_obj = None
    if light:
        # tucked just beside/below the pearl (not inside it) so it reads as a practical
        # light warming the cushion and shell interior, never a blown-out bulb at the core.
        loc = (center[0], center[1] - radius * 0.55, center[2] - radius * 0.45)
        light_obj = sl.light("clam_pearl_glow", "POINT", loc, energy=light_energy, color=light_color, size=light_size)
        if collection is not None:
            for c in list(light_obj.users_collection):
                c.objects.unlink(light_obj)
            collection.objects.link(light_obj)
    return o, light_obj
