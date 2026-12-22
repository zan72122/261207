"""encode.py — PNG sequence -> H.264 mp4 with Blender's own FFmpeg.
scripts/bl.sh scripts/encode.py <frames dir> <out.mp4> [fps]"""
import bpy, glob, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sealib as sl


def main():
    a = sl.args()
    src, out, fps = os.path.join(sl.ROOT, a[0]), os.path.join(sl.ROOT, a[1]), int(a[2]) if len(a) > 2 else 24
    files = sorted(glob.glob(os.path.join(src, "*.png")))
    if not files:
        raise SystemExit(f"no frames in {src}")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    im = bpy.data.images.load(files[0])
    w, h = im.size
    ed = s.sequence_editor_create()
    st = ed.strips.new_image("film", files[0], 1, 1)
    for f in files[1:]:
        st.elements.append(os.path.basename(f))
    st.frame_final_duration = len(files)
    s.frame_start, s.frame_end, s.render.fps = 1, len(files), fps
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w - w % 2, h - h % 2, 100
    s.view_settings.view_transform = "Standard"                 # the frames are already display-referred
    s.view_settings.look = "None"
    s.sequencer_colorspace_settings.name = "sRGB"
    r = s.render
    if hasattr(r.image_settings, "media_type"):
        r.image_settings.media_type = "VIDEO"
    r.image_settings.file_format = "FFMPEG"
    r.ffmpeg.format, r.ffmpeg.codec = "MPEG4", "H264"
    r.ffmpeg.constant_rate_factor, r.ffmpeg.ffmpeg_preset, r.ffmpeg.gopsize = "HIGH", "GOOD", 12
    os.makedirs(os.path.dirname(out), exist_ok=True)
    r.filepath = out
    r.use_file_extension = False
    bpy.ops.render.render(animation=True)
    print(f"[encode] {len(files)} frames {w}x{h} @ {fps} -> {out} {os.path.getsize(out) / 1e6:.1f} MB", flush=True)


if __name__ == "__main__":
    main()
