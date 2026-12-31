# helpers copied from the skill example

import json, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))["words"]
fr = lambda i: round(W[i]["t"] * 30)
shots = []

# ---------------------------------------------------------------- scenes
BLUE_SKY = {"top": "#4f86d8", "horizon": "#b4d2f4", "gradientHeight": 0.5, "haze": "#e2edf9", "hazeHeight": 0.06, "cloudLight": "#ffffff", "cloudDark": "#aebcd8", "cloudCover": 0.36, "cloudScale": 1.3, "cloudSeed": 5}
DAY_POST = {"toneMapping": "none", "exposure": 0.97, "bloom": {"strength": 0.16, "radius": 0.6, "threshold": 0.95}, "ao": {"radius": 1.6, "intensity": 0.9}, "grade": {"saturation": 1.08, "contrast": 1.05, "lift": [0.01, 0.008, 0.016], "gain": [1.02, 1, 0.97], "gamma": 1, "vignette": 0.16}}
FOG = {"sky": BLUE_SKY, "fog": {"color": "#cfdcf2", "density": 0.0034},
       "lights": {"hemi": {"sky": "#cfdcff", "ground": "#b39a80", "intensity": 1.25}, "key": {"color": "#ffe9c8", "intensity": 2.9, "from": [0.62, 0.62, 0.5], "shadow": True}}, "post": DAY_POST}
DUSK = {"sky": {"top": "#7f5f96", "horizon": "#e8a0a0", "gradientHeight": 0.55, "haze": "#eab0a8", "hazeHeight": 0.06, "cloudLight": "#f6c8c0", "cloudDark": "#8f6488", "cloudCover": 0.5, "cloudScale": 1.2, "cloudSeed": 4},
        "lights": {"hemi": {"sky": "#c79ab4", "ground": "#4a2a30", "intensity": 1.0}, "key": {"color": "#ffc4a4", "intensity": 2.2, "from": [0.4, 0.5, 0.8], "shadow": True}}}
LATE_POST = {"toneMapping": "none", "exposure": 0.8, "bloom": {"strength": 0.25, "radius": 0.6, "threshold": 0.95}, "ao": {"radius": 1.2, "intensity": 1.0}, "grade": {"saturation": 1.05, "contrast": 1.0, "lift": [0, 0, 0], "gain": [1.03, 0.99, 0.94], "gamma": 1, "vignette": 0}}
LATE = {"lights": {"hemi": {"sky": "#e8cdb8", "ground": "#8a6a58", "intensity": 0.75}, "key": {"color": "#ffe2c0", "intensity": 2.3, "from": [0.5, 0.42, 0.7], "shadow": True}}, "post": LATE_POST}
LATE_IN = {"lights": {"hemi": {"sky": "#e6cfb8", "ground": "#8a6a54", "intensity": 1.45}, "key": {"color": "#ffe2c4", "intensity": 1.7, "from": [0.5, 0.6, 0.7], "shadow": True}}, "post": LATE_POST}
NIGHT_POST = {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.36, "radius": 0.8, "threshold": 0.92}, "ao": {"radius": 1.5, "intensity": 1}, "grade": {"saturation": 1.05, "contrast": 1.0, "lift": [0, 0, 0], "gain": [1.05, 0.97, 0.9], "gamma": 1, "vignette": 0}}
NIGHT_L = {"post": NIGHT_POST, "lights": {"hemi": {"sky": "#9a6a60", "ground": "#3a2018", "intensity": 1.5}, "key": {"color": "#ffe8dc", "intensity": 2.8, "from": [0.35, 0.6, 0.8], "shadow": True}}}
KITCH_L = {"lights": {"hemi": {"sky": "#e6ddd2", "ground": "#8a7a6a", "intensity": 1.55}, "key": {"color": "#ffe6c0", "intensity": 2.5, "from": [-0.55, 0.6, 0.6], "shadow": True}}}   # warm light from the window side
LUNA = {"sky": {"top": "#0c1433", "horizon": "#33406e", "gradientHeight": 0.5, "haze": "#4a5580", "hazeHeight": 0.07, "cloudLight": "#6a78a8", "cloudDark": "#1a2140", "cloudCover": 0.42, "cloudScale": 1.2, "cloudSeed": 4}, "fog": {"color": "#27315a", "density": 0.006},
        "lights": {"hemi": {"sky": "#7388c8", "ground": "#3a3448", "intensity": 1.35}, "key": {"color": "#c3d2ff", "intensity": 1.9, "from": [0.45, 0.62, 0.62], "shadow": True}, "rim": {"color": "#ffc89a", "intensity": 0.8}},
        "post": {"toneMapping": "none", "exposure": 1.05, "bloom": {"strength": 0.34, "radius": 0.75, "threshold": 0.85}, "ao": {"radius": 1.6, "intensity": 0.9}, "grade": {"saturation": 1.08, "contrast": 1.05, "lift": [0.01, 0.012, 0.03], "gain": [1, 1, 1.05], "gamma": 1, "vignette": 0.22}}}   # moonlight with warm windows: 1.2's default night
SIGN_AWAY = {"sign": {"x": -9.55, "y": -80, "z": -18, "w": 4, "h": 7, "panel": "#786a92", "trim": "#847690", "glyph": "#8f8068", "yaw": 0}, "debris": [], "ground": {"dark": "#8a7358", "light": "#c4ab84", "straw": "#a08a62", "strawCount": 160, "repeat": 40, "roughness": 0.95}, "wall": {"z": -29, "height": 8.7, "depth": 4, "dark": "#7a6a5c", "light": "#c9b79c", "cap": "#a89680", "repeat": 36},
             "brazier": {"x": -7.2, "z": -90, "radius": 0.01, "metal": "#4a4458", "flame": "#ffb060", "flameIntensity": 0, "flameSize": 0.01}}
SCENES = {
    "street":  dict(set="calle", setParams={"lit": 0}, look="DAY_SUN", lookOverrides=FOG, shadow={"focus": [0, 0, -8], "extent": 44}),
    "dusk":    dict(set="calle", setParams={"lit": 0.5}, look="DUSK_MAGENTA", lookOverrides=DUSK, shadow={"focus": [0, 0, -8], "extent": 44}),
    "night":   dict(set="calle", setParams={"lit": 0.6}, look="NIGHT_EMBER", lookOverrides=LUNA, shadow={"focus": [0, 0, -8], "extent": 44}),
    "plaza":   dict(set="tabletPlaza", setParams=SIGN_AWAY, look="DAY_COOL", lookOverrides={"sky": BLUE_SKY, "lights": {"hemi": {"sky": "#dfe6ff", "ground": "#9a948c", "intensity": 1.0}, "key": {"color": "#fff0d8", "intensity": 2.8, "from": [0.5, 0.62, 0.62], "shadow": True}}}, shadow={"focus": [0, 0, -4], "extent": 30}),
    "plazaN":  dict(set="tabletPlaza", setParams=SIGN_AWAY, look="NIGHT_EMBER", lookOverrides=LUNA, shadow={"focus": [0, 0, -4], "extent": 30}),
    "kitchen": dict(set="kitchen", setParams={"chairs": [], "table": None, "wall": "#e2cba8", "wallDark": "#d2b48c", "mortar": "#b89a78", "ceiling": "#efe2cc"}, look="INTERIOR_NEUTRAL", lookOverrides=KITCH_L, shadow={"focus": [-4, 3, -3], "extent": 26}),
    "river":   dict(set="waterStreet", setParams={"ground": {"stone": "#cdb98e", "stoneDark": "#a8946c", "gap": "#8a7858"}}, look="DAY_SUN", lookOverrides=FOG, shadow={"focus": [6, 0, -14], "extent": 50}),
}

# ---------------------------------------------------------------- helpers
def A(ch, x, z, yaw=0, face="neutralTalk", faces=(), clips=(), **kw):
    a = {"character": ch, "pos": [x, z], **({} if yaw is None else {"yaw": yaw}), "faces": [{"f": 0, "v": face}] + [{"word": w, "v": v} for w, v in faces]}
    if clips: a["clips"] = [({"clip": c, "word": w} if isinstance(w, int) and w >= 0 else {"clip": c, "at": -w - 1000}) for c, w in clips]
    a.update(kw); return a
TALKERS = {"neutralTalk", "bigHappy", "smug", "angryTalk", "dotSmile", "worried", "deadpan", "happyArcs", "angryFrown", "nervous", "laugh", "eyesClosedTalk"}
PAIR = {"neutralTalk": "eyesClosedTalk", "bigHappy": "laugh", "laugh": "bigHappy", "worried": "nervous", "nervous": "worried", "blank": "worried", "deadpan": "blank", "smug": "happyArcs",
        "dotSmile": "happyArcs", "happyArcs": "dotSmile", "angryFrown": "angryTalk", "angryTalk": "angryFrown", "hollowShock": "blank", "scream": "hollowShock", "grittedAngry": "angryTalk", "disgust": "deadpan"}
HELD = lambda clip: (clip, -990)          # pose already held when the shot starts (at = -10)

def cam(target, frm, push=0.2, whip=None, out=None, shake=None, fov=47, rise=0, pan=None, to=None):
    t = list(target); p0 = list(frm)
    near = math.dist(p0, t) < 9.5                      # a close-up: barely push, or the head leaves the frame
    p1 = list(to) if to else [p0[i] + (t[i] - p0[i]) * (min(push, 0.05) if near else push * 1.3) for i in range(3)]; p1[1] += rise
    if not to: p1[0] += 0.9 * (1 if p0[0] >= t[0] else -1) * (-1 if len(shots) % 2 else 1)   # drift sideways, alternating
    keys = []
    if whip: keys += [{"f": -1, "pos": p0, "target": [t[0] + whip, t[1], t[2]]}, {"f": 4, "pos": p0, "target": t, "ease": "easeOutCubic"}]
    else: keys += [{"u": 0, "pos": p0, "target": t}]
    t1 = pan if pan else t
    if out:
        keys += [{"u": 0.9, "pos": p1, "target": t1, "ease": "linear"}, {"u": 1.07, "pos": p1, "target": [t1[0] + out, t1[1], t1[2]], "ease": "easeInQuart"}]
    else: keys += [{"u": 1, "pos": p1, "target": t1, "ease": "linear"}]
    c = {"fov": fov, "keys": keys}
    if shake: c["shake"] = shake
    return c
def med(x, z, side=3.0, dist=11.5, h=4.4, ty=3.9, **kw): return cam([x, ty, z], [x + side, h, z + dist], **kw)
def close(x, z, side=1.6, dist=8.0, h=4.8, ty=4.7, **kw): return cam([x, ty, z], [x + side, h, z + dist], **kw)
def wide(x, z, side=7, dist=30, h=8, ty=5, **kw): return cam([x, ty, z], [x + side, h, z + dist], **kw)
def track(target, frm, delta, push=0.0, shake=None):
    """the camera travels with a walker: position and target both move by delta (x, y, z)"""
    t1 = [target[i] + delta[i] for i in range(3)]; p1 = [frm[i] + delta[i] + (t1[i] - frm[i] - delta[i]) * push for i in range(3)]
    c = {"fov": 47, "keys": [{"u": 0, "pos": list(frm), "target": list(target)}, {"u": 1, "pos": p1, "target": t1, "ease": "linear"}]}
    if shake: c["shake"] = shake
    return c
IMPACT = lambda f=0: [{"f0": f, "f1": f + 10, "ampDeg": [0.5, 0.5], "mode": "alt", "decay": 0.75}]
RUMBLE = lambda f=0, n=50: [{"f0": f, "f1": f + n, "ampDeg": [0.04, 0.5], "mode": "alt", "bursts": 2}]

CUE = [0]; NIGHT = [False]
def cloud(x, z, kind="pillow", cue=None, appear=None, pour=None, vanish=None, **kw):
    base = {"pillow": dict(pos=[x, 7.3, z], size=3.0, dark=0.3), "barn": dict(pos=[x, 11.5, z - 1], size=15, dark=0.5, rain=0.6), "mid": dict(pos=[x, 9.5, z], size=7, dark=0.45)}[kind]
    v = {"type": "cloud", **base, **kw}
    if NIGHT[0]: v.setdefault("glow", 0.22)
    for k, w in (("appear", appear), ("pour", pour), ("vanish", vanish)):
        if w is not None: v[k] = fr(w) - fr(CUE[0])
    return v
SMOKE = "#2e2624"
def flames(spots, size=5.0, light=0):
    sz = min(size, 5.0) * 0.8
    return [{"type": "flame", "pos": list(s), "size": sz, "light": light} for s in spots] + \
           [{"type": "steam", "pos": [s[0], s[1] + sz * 1.6, s[2]], "count": 7, "spread": 3, "rise": 14, "size": 6, "color": SMOKE, "opacity": 0.42} for s in list(spots)[:4]]
EMBERS = lambda c=(0, 12, -14), n=320, size=0.16: {"type": "embers", "count": n, "box": [60, 30, 60], "centre": list(c), "size": size}
RAIN = lambda c=(0, 13, -4), n=2600: {"type": "rain", "count": n, "box": [44, 30, 34], "centre": list(c)}
STEAM = lambda pos, n=14, size=7, color="#e6e2de", op=0.35: {"type": "steam", "pos": list(pos), "count": n, "spread": 8, "rise": 9, "size": size, "color": color, "opacity": op}
def props(*items): return {"type": "props", "items": [dict(i) for i in items]}
def crowd(area, n, pal="water", facing=0, cheer=0.0, seed=1, **kw): return {"palette": pal, "count": n, "area": list(area), "facing": facing, "cheer": cheer, "seed": seed, **kw}
# ---------------------------------------------------------------- 1.2: moving scenery, camera moves and edits
def tree(x, z, size=1.0, kind="copa", y=0, **kw): return {"type": "arbol", "pos": [x, y, z], "size": size, "kind": kind, **kw}
TREES = [tree(-10.6, -20, 0.8), tree(10.8, -34, 0.9), tree(-10.8, -58, 0.95), tree(10.8, -78, 1.0)]
def flags(z=-14, y=11.5, x=12, **kw): return {"type": "banderines", "from": [-x, y, z], "to": [x, y - 0.6, z - 2], **kw}
LEAVES = lambda c=(0, 6.5, -8), n=22, **kw: {"type": "hojas", "count": n, "centre": list(c), **kw}
BIRDS = lambda c=(0, 27, -75), n=8, **kw: {"type": "pajaros", "count": n, "centre": list(c), **kw}
DUST = lambda x, z, who=0, **kw: {"type": "polvo", "pos": [x, 0.3, z], "follow": who, "lag": 2, **kw}          # at a runner's feet
def orbit(x, z, dist=11, a0=-30, a1=20, h=4.8, ty=3.9, **kw):
    """the camera walks round the subject from angle a0 to a1 (degrees, 0 = in front)"""
    f = lambda a: [x + math.sin(math.radians(a)) * dist, h, z + math.cos(math.radians(a)) * dist]
    return cam([x, ty, z], f(a0), to=f(a1), **kw)
def crane(x, z, dist=16, h0=2.0, h1=12.0, ty=4.2, side=3, **kw): return cam([x, ty, z], [x + side, h0, z + dist], to=[x + side * 0.4, h1, z + dist * 1.1], **kw)   # rises over the scene
def vertigo(x, z, d0=15, d1=6.5, ty=4.6, h=4.8, side=1.0):
    """dolly zoom: the face keeps its size while the background stretches away. For the moment of dread or realising"""
    f1 = 2 * math.degrees(math.atan(math.tan(math.radians(23.5)) * d0 * 0.62 / d1)); f0 = 2 * math.degrees(math.atan(math.tan(math.radians(23.5)) * 0.62))
    return {"fov": 47, "keys": [{"u": 0, "pos": [x + side, h, z + d0], "target": [x, ty, z], "fov": round(f0, 2)}, {"u": 1, "pos": [x + side * d1 / d0, h, z + d1], "target": [x, ty, z], "fov": round(f1, 2), "ease": "easeInOutQuad"}]}
def punch(c, k=0.14): return {**c, "punch": k}      # the shot opens k closer and settles: for a punch line or a new face
def low(x, z, dist=9, side=2, **kw): return cam([x, 5.0, z], [x + side, 0.9, z + dist], **kw)     # from the ground up: threat, pride
def over(who, at_, side=2.6, back=7.5, h=6.0, ty=4.2, **kw):
    """over the shoulder of someone standing at who=(x, z), looking at at_=(x, z)"""
    dx, dz = at_[0] - who[0], at_[1] - who[1]; n = math.hypot(dx, dz) or 1; dx, dz = dx / n, dz / n
    return cam([at_[0], ty, at_[1]], [who[0] - dx * back - dz * side, h, who[1] - dz * back + dx * side], **kw)
def TOWN(seed=1, cheer=0.0, z0=-70, z1=-14, mood="calm", walk=0.4, run=False):
    """the town behind the subject: a busy band where people walk both ways, a far band, a few bystanders at the side"""
    w = dict(mood=mood, walk=walk, walkDir=0, bothWays=True, run=run)
    return [crowd([-8, z0, 12, z1], 34, "water", 0, cheer, seed, **w), crowd([-8, z0, 12, z1], 26, "fire", 0, cheer, seed + 7, **w),
            crowd([-8, z0 - 70, 14, z0 - 4], 26, "water", 0, cheer, seed + 3, **w), crowd([7, z1 + 1, 13, z1 + 9], 5, "fire", -40, cheer, seed + 5, mood=mood)]
def SIDES(seed=1, mood="calm", walk=0.5, run=False, z0=-80, z1=-4):
    """people on both sides of a clear lane down the middle (x 0 to 4), for shots where someone travels along the street"""
    w = dict(mood=mood, walk=walk, walkDir=0, bothWays=True, run=run)
    return [crowd([-8, z0, -2.5, z1], 22, "water", 60, 0, seed, **w), crowd([6.5, z0, 13, z1], 22, "fire", -60, 0, seed + 4, **w)]
ROOFS = [(-15, 15, -6), (-15, 16, -30), (-14, 15, -52), (-15, 17, -78), (-14, 16, -104)]
WELL = lambda x, z: [dict(shape="cyl", pos=[x, 0.9, z], size=[1.9, 1.8], color="#8c8a92"), dict(shape="cyl", pos=[x, 1.82, z], size=[1.55, 0.06], color="#15131a"),
                     dict(shape="box", pos=[x - 1.8, 2.6, z], size=[0.3, 5.2, 0.3], color="#6a4a32"), dict(shape="box", pos=[x + 1.8, 2.6, z], size=[0.3, 5.2, 0.3], color="#6a4a32"),
                     dict(shape="box", pos=[x, 5.2, z], size=[4.4, 0.35, 0.5], color="#6a4a32"), dict(shape="box", pos=[x, 5.7, z], size=[5, 0.3, 2.4], color="#9a4a40", rotZ=0)]
OLD_BOAT = lambda x, z, y=0.9, tilt=14: [dict(shape="box", pos=[x, y, z], size=[3.4, 1.6, 9], color="#7a4a2e", rotZ=tilt, rotY=20), dict(shape="box", pos=[x, y + 0.9, z], size=[3.8, 0.3, 9.4], color="#c8a070", rotZ=tilt, rotY=20),
                                    dict(shape="cyl", pos=[x + 0.6, y + 4.2, z], size=[0.16, 7], color="#5a3a26", rotZ=tilt), dict(shape="box", pos=[x + 1.2, y + 5.2, z], size=[0.1, 3.4, 2.6], color="#f0ece0", rotZ=tilt, rotY=20)]
def BOAT(x, z, y=0.8, tilt=18, yaw=25):
    """a small sailing boat: hull with a pointed bow, pale deck, keel, mast and a slack sail. tilt = lying on its side"""
    r = dict(rotZ=tilt, rotY=yaw); s, c = math.sin(math.radians(yaw)), math.cos(math.radians(yaw))
    f = lambda d: [x + s * d, y, z + c * d]
    return [dict(shape="box", pos=f(0), size=[3.2, 1.5, 7], color="#7a4a2e", **r), dict(shape="box", pos=f(3.6), size=[2.26, 1.5, 2.26], color="#7a4a2e", rotZ=tilt, rotY=yaw + 45),
            dict(shape="box", pos=[x + s * -3.3, y + 0.2, z + c * -3.3], size=[3.0, 1.9, 0.5], color="#5e3822", **r), dict(shape="box", pos=[x, y + 0.78, z], size=[2.8, 0.14, 6.6], color="#d8b888", **r),
            dict(shape="box", pos=[x, y - 0.85, z], size=[0.4, 0.4, 7.4], color="#3a2418", **r), dict(shape="cyl", pos=[x + math.sin(math.radians(tilt)) * -3.2, y + 3.6, z], size=[0.17, 5.6], color="#4a3222", rotZ=tilt),
            dict(shape="box", pos=[x + math.sin(math.radians(tilt)) * -3.6 + 0.9, y + 4.4, z + 0.4], size=[0.08, 3.0, 2.2], color="#efe8d8", rotZ=tilt + 6, rotY=yaw + 8),
            dict(shape="box", pos=[x + 0.4, y + 0.95, z - 1.2], size=[1.2, 0.5, 1.0], color="#9a6a40", **r)]
def RIVERBED(water=False):
    """what makes the street read as a river bed: stone banks, a bridge, mooring posts, and cracked mud (or water)"""
    it = [dict(shape="box", pos=[-9.0, 1.3, -180], size=[1.4, 2.6, 400], color="#8a8c96"), dict(shape="box", pos=[20.5, 1.6, -180], size=[2.0, 3.2, 400], color="#8a8c96"), dict(shape="box", pos=[24.5, 1.5, -180], size=[6, 3.0, 400], color="#b8a888"),
          dict(shape="box", pos=[5.7, 8.2, -64], size=[31, 1.3, 5.5], color="#9a9ca6"), dict(shape="box", pos=[5.7, 9.4, -61.4], size=[31, 1.1, 0.5], color="#7c7e88"), dict(shape="box", pos=[5.7, 9.4, -66.6], size=[31, 1.1, 0.5], color="#7c7e88"),
          dict(shape="box", pos=[-2.5, 3.8, -64], size=[2.4, 7.6, 5], color="#8a8c96"), dict(shape="box", pos=[13.5, 3.8, -64], size=[2.4, 7.6, 5], color="#8a8c96")]
    for k, z in enumerate((-6, -20, -36)): it += [dict(shape="cyl", pos=[-7.6, 1.6, z], size=[0.3, 3.2], color="#5a4030"), dict(shape="cyl", pos=[-7.6, 2.7, z], size=[0.38, 0.3], color="#c8b48a")]
    if not water:
        for k in range(16): it.append(dict(shape="box", pos=[-5 + (k * 7.3) % 23, 0.03, -4 - k * 5.1], size=[0.22, 0.05, 3.2 + (k % 3)], color="#7a6a4c", rotY=(k * 53) % 180))
        it += [dict(shape="cyl", pos=[2.5, 0.35, -9], size=[0.9, 0.7, 0.7], color="#6a4a30", rotZ=90), dict(shape="box", pos=[14, 0.3, -18], size=[2.2, 0.6, 1.4], color="#8a6a48", rotY=30)]
    return it
WAGON = lambda x, z: [dict(shape="box", pos=[x, 2.0, z], size=[7, 2.4, 3.4], color="#b02a22"), dict(shape="cyl", pos=[x - 1.2, 4.2, z], size=[1.1, 2.2], color="#d8b03a"),
                      dict(shape="cyl", pos=[x - 2.4, 0.9, z + 1.8], size=[0.9, 0.4], color="#2a2422", rotX=90), dict(shape="cyl", pos=[x + 2.4, 0.9, z + 1.8], size=[0.9, 0.4], color="#2a2422", rotX=90),
                      dict(shape="cyl", pos=[x + 3.2, 3.6, z + 0.6], size=[0.22, 3.2], color="#d8b03a", rotZ=-60)]

def stall(x, z, col, rot=0):
    return [dict(shape="box", pos=[x, 1.3, z], size=[4.2, 2.6, 2.2], color="#7a5a3c", rotY=rot), dict(shape="box", pos=[x, 2.75, z], size=[4.4, 0.3, 2.4], color="#c9a878", rotY=rot),
            dict(shape="box", pos=[x - 2, 3.6, z - 1], size=[0.25, 7.2, 0.25], color="#5a4030"), dict(shape="box", pos=[x + 2, 3.6, z - 1], size=[0.25, 7.2, 0.25], color="#5a4030"),
            dict(shape="box", pos=[x, 7.3, z - 0.2], size=[5.2, 0.35, 3.4], color=col, rotX=14, rotY=rot), dict(shape="box", pos=[x - 1, 3.2, z], size=[0.9, 0.7, 0.9], color="#d84a3a"), dict(shape="box", pos=[x + 0.6, 3.2, z], size=[1.1, 0.6, 0.9], color="#e8b83a")]
def barrel(x, z): return [dict(shape="cyl", pos=[x, 0.9, z], size=[0.75, 1.8, 0.65], color="#6a4a30"), dict(shape="cyl", pos=[x, 1.5, z], size=[0.78, 0.14], color="#2a2420")]
def banner(x, z, col): return [dict(shape="cyl", pos=[x, 5, z], size=[0.14, 10], color="#4a3a30"), dict(shape="box", pos=[x + 0.9, 8.2, z], size=[1.7, 3.2, 0.08], color=col)]
STREET_DRESS = stall(-6.6, -24, "#c8382c", 8) + stall(7.5, -32, "#2f8f83", -10) + stall(-6.2, -52, "#e8b83a", 5) + barrel(-8.4, -3) + barrel(-7.2, -3.6) + barrel(9, -15) + banner(-8.8, -12, "#c8382c") + banner(-8.8, -40, "#2f8f83") + banner(11, -24, "#e8b83a") + \
               [dict(shape="box", pos=[-7.8, 0.7, -9], size=[1.4, 1.4, 1.4], color="#8a6a48", rotY=20), dict(shape="box", pos=[-7.6, 1.9, -9.1], size=[1.0, 1.0, 1.0], color="#9a7a54", rotY=-15)]
PLAZA_DRESS = stall(-10.5, -16, "#c8382c", 20) + stall(11, -18, "#2f8f83", -20) + barrel(-6.5, -22) + barrel(-5.2, -23) + barrel(8, -24) + banner(-13.5, -24, "#e8b83a") + banner(13.5, -24, "#c8382c") + \
              [dict(shape="box", pos=[13, 0.8, -10], size=[1.6, 1.6, 1.6], color="#8a6a48", rotY=25), dict(shape="box", pos=[13.2, 2.2, -10.2], size=[1.1, 1.1, 1.1], color="#9a7a54")]
KITCHEN_DRESS = [dict(shape="box", pos=[-10.5, 3.2, -10], size=[5, 6.4, 1.4], color="#8a5a3a"), dict(shape="box", pos=[-10.5, 4.3, -9.25], size=[4.6, 0.15, 0.2], color="#5a3a26"), dict(shape="box", pos=[-10.5, 2.1, -9.25], size=[4.6, 0.15, 0.2], color="#5a3a26"),
                 dict(shape="box", pos=[3, 1.6, -9.8], size=[3.4, 3.2, 2], color="#3a3a40"), dict(shape="cyl", pos=[2.4, 3.55, -9.8], size=[0.6, 0.7], color="#b0b4ba"), dict(shape="cyl", pos=[3.8, 3.45, -9.8], size=[0.45, 0.5], color="#c8502a"),
                 dict(shape="box", pos=[-3, 7.2, -10.8], size=[2.6, 2, 0.15], color="#e8d8a8"), dict(shape="box", pos=[-3, 7.2, -10.72], size=[2.0, 1.4, 0.1], color="#5a8ab0"),
                 dict(shape="cyl", pos=[8, 0.9, -9.6], size=[0.8, 1.8, 0.7], color="#6a4a30"), dict(shape="box", pos=[10.5, 1.0, -9.6], size=[2, 2, 2], color="#9a7a54", rotY=12)]
def DINNER(x, z, dish=True):
    it = [dict(shape="box", pos=[x, 2.75, z], size=[9, 0.3, 3], color="#a87a48"), dict(shape="box", pos=[x, 2.92, z], size=[8.4, 0.05, 2.4], color="#e8e0d0")]
    for sx in (-4, 4):
        for sz in (-1.2, 1.2): it.append(dict(shape="box", pos=[x + sx, 1.3, z + sz], size=[0.35, 2.6, 0.35], color="#7a5632"))
    for sx in (-2.4, 2.4): it += [dict(shape="cyl", pos=[x + sx, 3.0, z + 0.3], size=[0.75, 0.08], color="#f6f2ea"), dict(shape="box", pos=[x + sx + 1.1, 3.0, z + 0.3], size=[0.1, 0.05, 0.9], color="#b8bcc4")]
    it += [dict(shape="cyl", pos=[x, 3.35, z - 0.5], size=[0.12, 0.8], color="#f4ecd8"), dict(shape="cyl", pos=[x, 3.82, z - 0.5], size=[0.07, 0.16], color="#ffd060", glow=1.6)]
    if dish: it += CASSEROLE(x, 3.02, z + 0.4)
    return it
def CASSEROLE(x, y, z): return [dict(shape="box", pos=[x, y + 0.3, z], size=[1.9, 0.6, 1.3], color="#b0401e"), dict(shape="box", pos=[x, y + 0.64, z], size=[1.7, 0.12, 1.1], color="#e8b040"),
                                dict(shape="box", pos=[x - 1.1, y + 0.42, z], size=[0.35, 0.14, 0.5], color="#8a2e16"), dict(shape="box", pos=[x + 1.1, y + 0.42, z], size=[0.35, 0.14, 0.5], color="#8a2e16")]
KITCHEN_DRESS += [dict(shape="box", pos=[-2, 0.03, -4], size=[11, 0.06, 7], color="#9a3a34"), dict(shape="box", pos=[-2, 0.045, -4], size=[9.6, 0.06, 5.6], color="#c8a46a"),
                  dict(shape="box", pos=[-14.6, 8, -2.4], size=[0.25, 4.6, 1.3], color="#c0443a"), dict(shape="box", pos=[-14.6, 8, -8.6], size=[0.25, 4.6, 1.3], color="#c0443a"), dict(shape="box", pos=[-14.6, 10.3, -5.5], size=[0.3, 0.35, 7.6], color="#6a4a30"),
                  dict(shape="cyl", pos=[-2, 10.6, -5], size=[0.05, 2.6], color="#2a2420"), dict(shape="cyl", pos=[-2, 9.1, -5], size=[0.35, 0.7, 1.0], color="#e8b83a", glow=0.5),
                  dict(shape="box", pos=[8.5, 4.6, -10.6], size=[4.2, 0.2, 0.9], color="#6a4a30"), dict(shape="cyl", pos=[7.4, 5.1, -10.6], size=[0.4, 0.8], color="#4a7a9a"), dict(shape="cyl", pos=[8.6, 5.0, -10.6], size=[0.35, 0.6], color="#d8d0c0"), dict(shape="cyl", pos=[9.7, 5.15, -10.6], size=[0.3, 0.9], color="#5a8a4a")]
DRESS = {"street": STREET_DRESS, "dusk": STREET_DRESS, "night": STREET_DRESS, "plaza": PLAZA_DRESS, "plazaN": PLAZA_DRESS, "kitchen": KITCHEN_DRESS}

MOVING = {"street": TREES + [LEAVES(), BIRDS()], "dusk": TREES + [LEAVES(), BIRDS(color="#4a3050")], "night": TREES, "plaza": [tree(-13, -21, 1.0), tree(14, -23, 1.1), LEAVES(), BIRDS()], "plazaN": [tree(-13, -21, 1.0), tree(14, -23, 1.1)]}
def S(id, cue, scene, actors, camera, vfx=(), crowds=(), sound=None, **over):
    dress = over.pop('dress', True)
    vfx = list(vfx) + ([props(*DRESS[scene])] if scene in DRESS and dress else []) + (MOVING.get(scene, []) if dress else [])
    for i, a in enumerate(actors):
        if a.get('talk') is False: del a['talk']
        elif 'talk' not in a and i == 0 and a['faces'][0]['v'] in TALKERS: a['talk'] = True   # the first actor mouths the narrator's words
    NIGHT[0] = False
    s = {"id": f"{len(shots) + 1:02d}_{id}", "cue": cue, **json.loads(json.dumps(SCENES[scene])), "actors": actors, "camera": camera}
    if vfx: s["vfx"] = list(vfx)
    if crowds: s["crowds"] = list(crowds)
    if sound: s["sound"] = sound
    for k, v in over.items():
        if isinstance(v, dict) and isinstance(s.get(k), dict): s[k] = {**s[k], **v}
        else: s[k] = v
    # ---- sounds that follow from what is on screen (recordings in sfx/, see scripts/sfx_fetch.py)
    sfx, layers = list(MANUAL_SFX.get(cue, [])), {}
    def layer(kind, gain, at_=0): layers[kind] = max(layers.get(kind, (-99, 0))[0], gain), min(layers.get(kind, (0, at_))[1], at_)
    for v in vfx:
        if v["type"] == "cloud":
            big = v.get("size", 3) >= 10
            if "appear" in v: sfx.append({"type": "pop", "at": max(0, v["appear"])})
            if "pour" in v:
                if big: layer("rain_heavy", 4, max(0, v["pour"]))
                else: sfx.append({"type": "splash", "at": max(0, v["pour"])})
            elif v.get("rain", 0.5) > 0 and "vanish" not in v:
                layer("rain_light", (0 if big else -9) + (4 if v.get("rain", 0.5) > 0.9 else 0))
        elif v["type"] == "rain": layer("rain_heavy" if v.get("count", 3000) >= 1000 else "rain_light", 0)
        elif v["type"] == "flame": layer("fire", 0 if sum(1 for q in vfx if q["type"] == "flame") >= 3 else -5)
        elif v["type"] == "steam" and v.get("color", "#e6e2de") in ("#e6e2de", "#f2efe9") and not any(x["type"] == "hiss" for x in sfx): sfx.append({"type": "hiss", "at": 0, "gain": -4})
    sfx += [{"type": k, "at": at_, "dur": "shot", "gain": g} for k, (g, at_) in layers.items()]
    sfx = [x for x in sfx if os.path.exists(os.path.join(HERE, "..", "..", "sfx", x["type"] + ".wav"))]
    if sfx: s["sfx"] = sfx
    shots.append(s)
MANUAL_SFX = {   # by the shot's cue word: sounds the picture does not imply
    328: [{"type": "drip", "at": 0}], 342: [{"type": "drip", "at": 0}], 343: [{"type": "drip", "at": 0}], 344: [{"type": "drip", "at": 0}],
    347: [{"type": "thunder", "at": 0, "gain": 3}],
    221: [{"type": "crowd_panic", "at": 0, "dur": "shot", "gain": 2}], 237: [{"type": "crowd_panic", "at": 0, "dur": "shot", "gain": -3}], 274: [{"type": "crowd_panic", "at": 0, "dur": "shot", "gain": 3}],
    399: [{"type": "crowd_cheer", "at": 0, "dur": "shot", "gain": 3}],
}
def at(cue, night=False): CUE[0] = cue; NIGHT[0] = night; return cue


# ================================================================ Lechita 1.5: Nicaragua
def lugar(set_, look, base, focus=(0, 0, -8), ext=44, **p): return dict(set=set_, setParams=p, look=look, lookOverrides=base, shadow={"focus": list(focus), "extent": ext})
SCENES.update(
    granada=lugar("granada", "DAY_SUN", FOG, lit=0), granada_tarde=lugar("granada", "DUSK_MAGENTA", DUSK, lit=0.4), granada_noche=lugar("granada", "NIGHT_EMBER", LUNA, lit=0.45),
    ometepe=lugar("ometepe", "DAY_SUN", FOG, (0, 0, -4), 32), ometepe_tarde=lugar("ometepe", "DUSK_MAGENTA", DUSK, (0, 0, -4), 32),
    pulperia=lugar("pulperia", "DAY_SUN", FOG, (0, 0, -4), 30), pulperia_noche=lugar("pulperia", "NIGHT_EMBER", LUNA, (0, 0, -4), 30, noche=True),
    patio=lugar("patio", "DAY_SUN", FOG, (0, 0, -6), 34), patio_noche=lugar("patio", "NIGHT_EMBER", LUNA, (0, 0, -6), 34))
MOVING.update({k: [flags(-13), flags(-31), BIRDS()] for k in ("granada", "granada_tarde")}, granada_noche=[flags(-13), flags(-31)], ometepe=[LEAVES((0, 7, -6), 10)], patio=[LEAVES((0, 6, -6), 12)])
def nica(*items): return {"type": "nica", "items": [dict(k=k, pos=list(pos), **(kw or {})) for k, pos, kw in items]}
def it(k, x, y, z, **kw): return (k, (x, y, z), kw)      # food: gallopinto nacatamal nacatamalabierto vigoron quesillo fresco raspado cafe. others: gallina perro chancho marimba tambor mesa fogon hamaca lancha rancho puesto caponera bus
def MESA(x, z, *food):
    """a set table with dishes; its top is at y 2.82. Keep people behind it (smaller z)"""
    return nica(it("mesa", x, 0, z), *[it(f, x - 2.2 + 4.4 * (i + 0.5) / len(food), 2.82, z + 0.35, s=1.0) for i, f in enumerate(food)])
def _giant(kind, x, z, to=None, cue=None, end=None, faces=None, **kw):
    v = {"type": kind, "pos": [x, z], **kw}
    if to: v["to"] = list(to); v["frames"] = max(2, fr(end) - fr(cue))
    if faces: v["face"] = faces if isinstance(faces, str) else [{"f": 0 if w is None else fr(w) - fr(cue), "v": e} for w, e in faces]
    return v
def GIGANTONA(x, z, **kw): return _giant("gigantona", x, z, **kw)      # head centre at about y 10, 12 tall
def ENANO(x, z, **kw): return _giant("enano", x, z, **kw)              # face centre at about y 3.5, 6 tall
def GENTE(seed=1, mood="calm", cheer=0.0, z0=-70, z1=-14, walk=0.4, n=44): return [crowd([-8, z0, 8, z1], n, "nica", 0, cheer, seed, mood=mood, walk=walk, walkDir=0, bothWays=True)]

# ---------------------------------------------------------------- Perro: film-style camera moves
def orbit360(x, z, dist=11, h=4.8, ty=3.9, start=0, turns=1.0, steps=8, fov=47, **kw):
    """the camera circles the subject all the way round (turns=1 is 360 degrees). Keep the shot 3+ seconds"""
    f = lambda a: [x + math.sin(math.radians(a)) * dist, h, z + math.cos(math.radians(a)) * dist]
    keys = [{"u": i / steps, "pos": f(start + 360 * turns * i / steps), "target": [x, ty, z], "ease": "linear"} for i in range(steps + 1)]
    keys[0].pop("ease"); return {"fov": fov, "keys": keys, **kw}
def topdown(x, z, h=26, ty=0.5, spin=25, fov=50):
    """straight down from above (bird's-eye), turning slowly: maps, crowds, a lonely kid in a big square"""
    import math as _m
    p = lambda a: [x + _m.sin(_m.radians(a)) * 0.6, h, z + _m.cos(_m.radians(a)) * 0.6]
    return {"fov": fov, "keys": [{"u": 0, "pos": p(0), "target": [x, ty, z]}, {"u": 1, "pos": [*p(spin)[:1], h * 0.9, p(spin)[2]], "target": [x, ty, z], "ease": "easeInOutQuad"}]}
def high(x, z, dist=12, h=14, ty=3.0, side=2, **kw): return cam([x, ty, z], [x + side, h, z + dist], **kw)   # looking down: small, lost, in trouble
def worm(x, z, dist=6, side=1.2, **kw): return cam([x, 6.2, z], [x + side, 0.35, z + dist], fov=58, **kw)   # from the floor straight up: giants, heroes, dinosaurs
def dutch(c, deg=12): return {**c, "roll": deg}                                                           # tilted frame: something is wrong
def crash_zoom(x, z, d0=24, d1=7.5, ty=4.6, h=4.8, side=1.0):
    """a very fast push to the face in the first 6 frames, then still: the shock reaction"""
    return {"fov": 47, "keys": [{"f": 0, "pos": [x + side, h, z + d0], "target": [x, ty, z]}, {"f": 6, "pos": [x + side * 0.3, h, z + d1], "target": [x, ty, z], "ease": "easeOutCubic"},
                                {"u": 1, "pos": [x + side * 0.3, h, z + d1 - 0.4], "target": [x, ty, z], "ease": "linear"}]}
def reveal_rise(x, z, d0=6, d1=34, h0=4.2, h1=18, ty=4.0, side=2):
    """starts on the face and flies up and back to show the whole place: the end of a hook, or a new world"""
    return {"fov": 47, "keys": [{"u": 0, "pos": [x + side * 0.3, h0, z + d0], "target": [x, ty, z]}, {"u": 0.55, "pos": [x + side, h1 * 0.8, z + d1 * 0.85], "target": [x, ty - 1, z - 6], "ease": "easeOutQuad"},
                                {"u": 1, "pos": [x + side * 1.1, h1, z + d1], "target": [x, ty - 1, z - 8], "ease": "linear"}]}
def pov(at_, look, h=4.4, **kw): return cam([look[0], h - 0.3, look[1]], [at_[0], h, at_[1]], push=0.05, **kw)   # through someone's eyes
def tracking_side(x0, x1, z, dist=10, h=4.2, ty=3.9, **kw): return cam([x0, ty, z], [x0, h, z + dist], to=[x1, h, z + dist], pan=[x1, ty, z], **kw)   # runs beside a walker
# Film grammar for Perro (use them, in this spirit):
#   hook: crash_zoom or reveal_rise · rule explained: wide/topdown · our kid: low or worm (hero) · trouble: high or dutch ·
#   twist: orbit360 (2-4 s) or vertigo · ending: reveal_rise. Cut on action, never hold one framing over 2.5 s, and alternate sides.
