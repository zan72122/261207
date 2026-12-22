"""pdca_page.py — side-by-side comparison sheet (benchmark | render) with a short written verdict, saved as one PNG + HTML.
scripts/dev_coral_py.sh scripts/pdca_page.py <tag> <render.png> [<render.png> ...]"""
import html, os, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def main():
    tag, renders = sys.argv[1], sys.argv[2:]
    out = os.path.join(ROOT, "pdca", tag)
    os.makedirs(out, exist_ok=True)
    ref = Image.open(os.path.join(ROOT, "reference", "benchmark_sea.jpg")).convert("RGB")
    rows = []
    for r in renders:
        im = Image.open(os.path.join(ROOT, r)).convert("RGB")
        h = 540
        a, b = ref.resize((int(ref.width * h / ref.height), h), Image.LANCZOS), im.resize((int(im.width * h / im.height), h), Image.LANCZOS)
        s = Image.new("RGB", (a.width + b.width + 12, h), (24, 38, 66))
        s.paste(a, (0, 0)); s.paste(b, (a.width + 12, 0))
        name = f"cmp_{os.path.basename(r)}".replace(".png", ".jpg")
        s.save(os.path.join(out, name), quality=90)
        rows.append(name)
    notes = os.path.join(out, "notes.md")
    text = open(notes).read() if os.path.exists(notes) else ""
    body = "".join(f'<h2>{html.escape(n)}</h2><img src="{n}" style="width:100%">' for n in rows)
    with open(os.path.join(out, "index.html"), "w") as f:
        f.write(f'<!doctype html><meta charset="utf-8"><title>{tag}</title><body style="background:#18263f;color:#f3ead9;font-family:sans-serif;max-width:1500px;margin:auto">'
                f'<h1>{tag}：左=原画（benchmark_sea.jpg）／右=レンダー</h1>{body}<pre style="white-space:pre-wrap">{html.escape(text)}</pre>')
    print(out)


if __name__ == "__main__":
    main()
