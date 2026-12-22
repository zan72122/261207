"""refs.py — polite, sequential Wikimedia Commons fetcher (study photos + attribution).
usage: python3 scripts/refs.py <topic> "query 1" "query 2" ...   -> reference/web/<topic>/*.jpg, appends reference/web/SOURCES.md
"""
import json, os, re, sys, time, urllib.parse, urllib.request
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
UA = {"User-Agent": "reference-study/1.0"}


def get(u, tries=5):
    for k in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read()
        except Exception as e:
            if k == tries - 1:
                raise
            time.sleep(6 * (k + 1))


def fetch(topic, q, n=3, width=1024):
    api = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(dict(
        action="query", format="json", generator="search", gsrsearch="filetype:bitmap " + q, gsrnamespace=6, gsrlimit=n,
        prop="imageinfo", iiprop="url|extmetadata|size", iiurlwidth=width))
    pages = json.loads(get(api)).get("query", {}).get("pages", {})
    out = os.path.join(ROOT, "reference/web", topic)
    os.makedirs(out, exist_ok=True)
    rows = []
    for p in sorted(pages.values(), key=lambda x: x.get("index", 9)):
        ii = p["imageinfo"][0]
        m = ii["extmetadata"]
        fn = re.sub(r"[^A-Za-z0-9]+", "_", p["title"][5:55]).strip("_") + ".jpg"
        dst = os.path.join(out, fn)
        if not os.path.exists(dst):
            time.sleep(2.0)
            data = get(ii.get("thumburl") or ii["url"])
            with open(dst, "wb") as f:
                f.write(data)
        artist = re.sub("<[^>]+>", "", m.get("Artist", {}).get("value", "?")).strip()[:60]
        rows.append((topic, fn, q, ii["descriptionurl"], artist, m.get("LicenseShortName", {}).get("value", "?")))
    return rows


def main():
    topic, qs = sys.argv[1], sys.argv[2:]
    src = os.path.join(ROOT, "reference/web/SOURCES.md")
    for q in qs:
        try:
            rows = fetch(topic, q)
        except Exception as e:
            print("ERR", q, e, flush=True)
            continue
        with open(src, "a") as f:
            for r in rows:
                line = "| " + " | ".join(str(x).replace("|", "/").replace("\n", " ") for x in r) + " |\n"
                f.write(line)
                print(r[0], r[1], r[5], flush=True)
        time.sleep(2.5)


if __name__ == "__main__":
    main()
