#!/usr/bin/env python3
"""Perro thumbnails: renders the episode's strongest moment with the engine and adds big text.

Usage: python3 scripts/thumbnail.py thumb.json out_dir [--bundle /path/to/bundle]
thumb.json:
  {"cast": {...same as a shots file cast...}, "style": "perro",
   "set": "calle", "setParams": {...}, "look": "DUSK_MAGENTA",
   "hero": {"character": "oops", "face": "hollowShock", "clip": "presentPlate", "at": 18},
   "others": [{"character": "abuela", "face": "worried", "pos": [2.2, -2.4]}],
   "props": [{"shape": "box", "pos": [0, 3.3, 1.0], "size": [1.1, 0.25, 0.8], "color": "#ffd34a", "glow": 2.5}],
   "texts": ["IT WROTE BACK", "WHO WROTE THIS?", "DON'T OPEN IT"]}
Makes: yt-1..N.jpg (1280x720) and short-1..N.jpg (1080x1920), one per text, all ready to upload."""
import json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

FONTS = ["/usr/share/fonts/opentype/inter/InterDisplay-Black.otf", "/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf",
         "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
FONT = next((f for f in FONTS if os.path.exists(f)), None)
COLORS = [("#ffe23a", "#1a0f2e"), ("#ffffff", "#c8102e"), ("#7af0ff", "#10163a")]

def shot_file(t, w, h):
    hero = t["hero"]; portrait = h > w
    d = t.get("distance", 5.6 if portrait else 6.2)
    actors = [{"character": hero["character"], "pos": [0, 0], "clips": [{"clip": hero.get("clip", "rest"), "at": 0}], "faces": [{"f": 0, "v": hero.get("face", "hollowShock")}]}]
    for o in t.get("others", []):
        actors.append({"character": o["character"], "pos": o.get("pos", [2.2, -2.5]), "faces": [{"f": 0, "v": o.get("face", "worried")}], "clips": [{"clip": o.get("clip", "rest"), "at": 0}]})
    x = 0.0 if portrait else -2.0  # landscape: hero on the right third, room for text on the left
    shot = {"id": "thumb", "frames": max(2, hero.get("at", 18) + 1), "set": t.get("set", "calle"), "look": t.get("look", "DAY_SUN"),
            "actors": actors,
            "camera": {"fov": 42 if portrait else 36, "keys": [{"f": 0, "pos": [x + 1.2, 3.6, d], "target": [x, 4.2 if portrait else 3.6, 0]}]},
            "shadow": {"focus": [0, 0, 0], "extent": 20}}
    if t.get("setParams"): shot["setParams"] = t["setParams"]
    if t.get("props"): shot["vfx"] = [{"type": "props", "items": t["props"]}]
    return {"shots": {"fps": 30, "width": w, "height": h, "cast": t["cast"], "style": t.get("style", "perro"), "shots": [shot]},
            "captions": [], "audio": None, "edits": []}

def render(t, w, h, bundle, out):
    props = shot_file(t, w, h)
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
        json.dump(props, f); pf = f.name
    frame = props["shots"]["shots"][0]["frames"] - 1
    cmd = ["npx", "remotion", "still", bundle, "Final", out, f"--props={pf}", f"--frame={frame}"]
    for k in ("REMOTION_BROWSER_EXECUTABLE",):
        if os.environ.get(k): cmd.append(f"--browser-executable={os.environ[k]}")
    if os.environ.get("REMOTION_GL"): cmd.append(f"--gl={os.environ['REMOTION_GL']}")
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL)

def fit_font(draw, text, max_w, max_h, lines):
    size = int(max_h / lines * 0.95)
    while size > 20:
        f = ImageFont.truetype(FONT, size)
        if all(draw.textlength(l, font=f) <= max_w for l in text.split("\n")): return f
        size -= 4
    return ImageFont.truetype(FONT, 20)

def wrap(text, per_line):
    words, lines, cur = text.split(), [], ""
    for w in words:
        if cur and len(cur) + 1 + len(w) > per_line: lines.append(cur); cur = w
        else: cur = (cur + " " + w).strip()
    lines.append(cur); return "\n".join(lines)

def finish(base, text, colors, portrait, out):
    im = Image.open(base).convert("RGB")
    im = ImageEnhance.Color(im).enhance(1.25); im = ImageEnhance.Contrast(im).enhance(1.12)
    W, H = im.size
    # soft dark band behind the text so it reads on a phone
    shade = Image.new("L", (W, H), 0); sd = ImageDraw.Draw(shade)
    if portrait: sd.rectangle([0, int(H * 0.06), W, int(H * 0.34)], fill=150)
    else: sd.rectangle([0, 0, int(W * 0.5), H], fill=120)
    shade = shade.filter(ImageFilter.GaussianBlur(60))
    im = Image.composite(Image.new("RGB", (W, H), "#000000"), im, shade)
    d = ImageDraw.Draw(im)
    txt = wrap(text.upper(), 10 if portrait else 9)
    n = txt.count("\n") + 1
    box = (int(W * 0.9), int(H * 0.24)) if portrait else (int(W * 0.44), int(H * 0.78))
    f = fit_font(d, txt, box[0], box[1], n)
    fill, stroke = colors
    xy = (W // 2, int(H * 0.2)) if portrait else (int(W * 0.25), H // 2)
    sw = max(6, f.size // 9)
    d.multiline_text((xy[0] + sw // 2, xy[1] + sw), txt, font=f, fill="#000000", anchor="mm", align="center", spacing=f.size * 0.08, stroke_width=sw, stroke_fill="#000000")
    d.multiline_text(xy, txt, font=f, fill=fill, anchor="mm", align="center", spacing=f.size * 0.08, stroke_width=sw, stroke_fill=stroke)
    im.save(out, quality=92, optimize=True)  # JPG under 2 MB: YouTube's thumbnail limit

def main():
    spec, outdir = sys.argv[1], sys.argv[2]
    bundle = sys.argv[sys.argv.index("--bundle") + 1] if "--bundle" in sys.argv else "build/bundle"
    t = json.load(open(spec)); os.makedirs(outdir, exist_ok=True)
    made = []
    for kind, (w, h) in (("yt", (1280, 720)), ("short", (1080, 1920))):
        base = os.path.join(outdir, f"_{kind}_base.png"); render(t, w, h, bundle, base)
        for i, text in enumerate(t["texts"][:3], 1):
            out = os.path.join(outdir, f"{kind}-{i}.jpg"); finish(base, text, COLORS[(i - 1) % 3], h > w, out); made.append(out)
        os.remove(base)
    print("\n".join(made))

if __name__ == "__main__": main()
