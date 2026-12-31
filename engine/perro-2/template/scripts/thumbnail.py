#!/usr/bin/env python3
"""Perro thumbnails, viral standard: big emotional face, cinematic light, blurred background,
one glowing focal object, 2-3 huge words with outline and glow, an arrow or circle on the mystery.

Usage: python3 scripts/thumbnail.py thumb.json out_dir [--bundle build/bundle]
thumb.json keys (see references/miniaturas.md):
  cast, style, set, setParams, look,
  hero {character, face, clip, at}, others [{character, face, pos, clip}],
  props [...vfx props items...], glow_behind "#ff3a8c" (a light behind the hero for a rim),
  texts ["IT WROTE", "BACK"] per variant as [["LINE 1","LINE 2"], ...] or plain strings,
  arrow [x, y] (0-1 of the frame, the thing to point at, landscape) and arrow_short [x, y] (portrait)
Makes yt-1..3.jpg (1280x720) and short-1..3.jpg (1080x1920), JPG under 2 MB."""
import json, math, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageChops

FONTS = ["/usr/share/fonts/opentype/inter/InterDisplay-Black.otf", "/usr/share/fonts/opentype/inter/Inter-Black.otf",
         "/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
FONT = next((f for f in FONTS if os.path.exists(f)), None)
STYLES = [  # fill of line 1, fill of line 2, outline, glow
    ("#ffffff", "#ffe23a", "#000000", "#ff8a00"),
    ("#ffe23a", "#ffffff", "#000000", "#ff2a6a"),
    ("#ffffff", "#5af0ff", "#000000", "#2a6aff")]

def shot_file(t, w, h):
    hero = t["hero"]; portrait = h > w
    d = t.get("distance_short" if portrait else "distance", 3.6 if portrait else 3.7)
    hx = 0.0 if portrait else -0.95   # landscape: face on the right half, words on the left
    actors = [{"character": hero["character"], "pos": [0, 0], "clips": [{"clip": hero.get("clip", "rest"), "at": 0}],
               "faces": [{"f": 0, "v": hero.get("face", "hollowShock")}]}]
    for o in t.get("others", []):
        actors.append({"character": o["character"], "pos": o.get("pos", [2.2, -2.5]),
                       "faces": [{"f": 0, "v": o.get("face", "worried")}], "clips": [{"clip": o.get("clip", "rest"), "at": 0}]})
    items = list(t.get("props", []))
    if t.get("glow_behind"):  # a big soft light panel behind the hero: gives the coloured rim and separates him from the background
        items.append({"shape": "box", "pos": [0.9, 4.6, -7.5], "size": [4.0, 4.0, 0.2], "color": t["glow_behind"], "glow": 0.7})
    shot = {"id": "thumb", "frames": max(2, hero.get("at", 12) + 1), "set": t.get("set", "calle"), "look": t.get("look", "DAY_SUN"),
            "actors": actors,
            "camera": {"fov": 40 if portrait else 34, "keys": [{"f": 0, "pos": [hx + 0.5, 3.95, d], "target": [hx, 3.45 if portrait else 3.6, 0]}]},
            "shadow": {"focus": [0, 0, 0], "extent": 16},
            "lookOverrides": {"post": {"dofOverride": {"aperture": 0.0022, "maxblur": 0.012}}}}
    if t.get("setParams"): shot["setParams"] = t["setParams"]
    if items: shot["vfx"] = [{"type": "props", "items": items}]
    return {"shots": {"fps": 30, "width": w, "height": h, "cast": t["cast"], "style": t.get("style", "perro"), "shots": [shot]},
            "captions": [], "audio": None, "edits": []}

def render(t, w, h, bundle, out):
    props = shot_file(t, w, h)
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
        json.dump(props, f); pf = f.name
    cmd = ["npx", "remotion", "still", bundle, "Final", out, f"--props={pf}", f"--frame={props['shots']['shots'][0]['frames'] - 1}"]
    if os.environ.get("REMOTION_BROWSER_EXECUTABLE"): cmd.append(f"--browser-executable={os.environ['REMOTION_BROWSER_EXECUTABLE']}")
    if os.environ.get("REMOTION_GL"): cmd.append(f"--gl={os.environ['REMOTION_GL']}")
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL)

def grade(im):
    im = ImageEnhance.Color(im).enhance(1.35); im = ImageEnhance.Contrast(im).enhance(1.18)
    im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=90, threshold=2))
    W, H = im.size  # strong vignette: pulls the eye to the face
    v = Image.new("L", (W, H), 0); ImageDraw.Draw(v).ellipse([-W * 0.15, -H * 0.2, W * 1.15, H * 1.2], fill=255)
    v = v.filter(ImageFilter.GaussianBlur(min(W, H) * 0.18))
    return Image.composite(im, ImageEnhance.Brightness(im).enhance(0.45), v)

def lines_of(text):
    if isinstance(text, list): return [x.upper() for x in text][:2]
    words = text.upper().split()
    if len(words) <= 2: return words if len(words) == 2 else [text.upper()]
    k = math.ceil(len(words) / 2); return [" ".join(words[:k]), " ".join(words[k:])]

def font_for(d, lines, max_w, max_h):
    size = int(max_h / len(lines))
    while size > 30:
        f = ImageFont.truetype(FONT, size)
        if all(d.textlength(l, font=f) <= max_w for l in lines): return f
        size -= 4
    return ImageFont.truetype(FONT, 30)

def draw_words(im, lines, style, portrait):
    W, H = im.size
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    box_w, box_h = (W * 0.92, H * 0.27) if portrait else (W * 0.5, H * 0.66)
    f = font_for(d, lines, box_w, box_h)
    cx, top = (W / 2, H * 0.06) if portrait else (W * 0.27, (H - f.size * len(lines) * 1.02) / 2)
    sw = max(8, f.size // 8)
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); g = ImageDraw.Draw(glow)
    for i, line in enumerate(lines):
        y = top + i * f.size * 1.02
        g.text((cx, y), line, font=f, fill=style[3], anchor="ma", stroke_width=sw * 3, stroke_fill=style[3])
        d.text((cx + sw * 0.6, y + sw * 0.9), line, font=f, fill="#000000", anchor="ma", stroke_width=sw, stroke_fill="#000000")
        d.text((cx, y), line, font=f, fill=style[i % 2], anchor="ma", stroke_width=sw, stroke_fill=style[2])
    glow = glow.filter(ImageFilter.GaussianBlur(f.size * 0.18))
    out = Image.alpha_composite(im.convert("RGBA"), glow)
    out = Image.alpha_composite(out, layer.rotate(0 if portrait else 3, resample=Image.BICUBIC, center=(cx, H / 2)))
    return out

def draw_arrow(im, at, portrait):
    if not at: return im
    W, H = im.size; x, y = at[0] * W, at[1] * H
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    r = min(W, H) * 0.11
    d.ellipse([x - r, y - r * 0.8, x + r, y + r * 0.8], outline="#ff1a1a", width=int(r * 0.12))
    # arrow from the words side towards the circle
    sx, sy = (x - r * 2.4, y + r * 1.9) if portrait else (x - r * 2.6, y + r * 1.3)
    ex, ey = x - r * 0.95, y + r * 0.45
    d.line([sx, sy, ex, ey], fill="#ff1a1a", width=int(r * 0.16))
    ang = math.atan2(ey - sy, ex - sx); L = r * 0.55
    d.polygon([(ex + math.cos(ang) * L * 0.6, ey + math.sin(ang) * L * 0.6),
               (ex - math.cos(ang - 0.6) * L, ey - math.sin(ang - 0.6) * L),
               (ex - math.cos(ang + 0.6) * L, ey - math.sin(ang + 0.6) * L)], fill="#ff1a1a")
    shadow = layer.split()[3].filter(ImageFilter.GaussianBlur(6))
    base = im.convert("RGBA"); base.paste((0, 0, 0, 160), (4, 6), shadow)
    return Image.alpha_composite(base, layer)

def finish(base, text, style, portrait, arrow, out):
    im = grade(Image.open(base).convert("RGB"))
    im = draw_arrow(im, arrow, portrait)
    im = draw_words(im, lines_of(text), style, portrait)
    im.convert("RGB").save(out, quality=92, optimize=True)  # JPG under 2 MB: YouTube's thumbnail limit

def main():
    spec, outdir = sys.argv[1], sys.argv[2]
    bundle = sys.argv[sys.argv.index("--bundle") + 1] if "--bundle" in sys.argv else "build/bundle"
    t = json.load(open(spec)); os.makedirs(outdir, exist_ok=True); made = []
    for kind, (w, h) in (("yt", (1280, 720)), ("short", (1080, 1920))):
        base = os.path.join(outdir, f"_{kind}_base.png"); render(t, w, h, bundle, base)
        for i, text in enumerate(t["texts"][:3], 1):
            out = os.path.join(outdir, f"{kind}-{i}.jpg")
            finish(base, text, STYLES[(i - 1) % 3], h > w, t.get("arrow_short" if h > w else "arrow"), out); made.append(out)
        os.remove(base)
    print("\n".join(made))

if __name__ == "__main__": main()
