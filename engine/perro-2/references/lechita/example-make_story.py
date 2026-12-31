"""Writes story.json for 'Laughter Powers The Lights'. Run from the studio folder."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import helpers as H
from helpers import *

def sky(top, hor, haze, cl, cd, cover=0.4): return {"top": top, "horizon": hor, "gradientHeight": 0.5, "haze": haze, "hazeHeight": 0.06, "cloudLight": cl, "cloudDark": cd, "cloudCover": cover, "cloudScale": 1.2, "cloudSeed": 4}
def L(hs, hg, hi, kc, ki, frm=(0.4, 0.6, 0.8)): return {"hemi": {"sky": hs, "ground": hg, "intensity": hi}, "key": {"color": kc, "intensity": ki, "from": list(frm), "shadow": True}}
def post(exp=1.0, gain=(1, 1, 1), bloom=0.4): return {"toneMapping": "none", "exposure": exp, "bloom": {"strength": bloom, "radius": 0.7, "threshold": 0.9}, "ao": {"radius": 1.5, "intensity": 1}, "grade": {"saturation": 1.05, "contrast": 1.0, "lift": [0, 0, 0], "gain": list(gain), "gamma": 1, "vignette": 0}}
DARK = {"sky": sky("#0a1024", "#1c2744", "#26324f", "#3a4666", "#141a30", 0.6), "fog": {"color": "#18213a", "density": 0.006}, "lights": L("#6f84bc", "#262c44", 1.25, "#b4c6f4", 1.5), "post": post(1.0, (0.94, 1.0, 1.1), 0.3)}
GLOW = {"sky": sky("#141a3c", "#4a3f66", "#7a5a6a", "#6a5a7a", "#241f40", 0.4), "fog": {"color": "#4a3c50", "density": 0.004}, "lights": L("#c8a890", "#54403c", 1.5, "#ffe2b4", 2.6), "post": post(1.0, (1.04, 1.0, 0.92))}
FLASH = {**DARK, "lights": L("#cfdcff", "#8890b0", 1.5, "#ffffff", 2.5), "post": post(1.05, (0.97, 1, 1.06), 0.15)}
KDARK = {"lights": L("#6a78a8", "#2c2a3a", 0.75, "#ffc878", 2.3, (0.3, 0.35, 0.8)), "post": post(1.0, (1.03, 1, 0.94))}
def street(look, base, lit): return dict(set="fireStreet", setParams={"bowls": None, "houses": {"lit": lit, "windowLit": "#ffd66e"}}, look=look, lookOverrides=base, shadow={"focus": [0, 0, -8], "extent": 44})
NOFIRE = {'x': -7.2, 'z': -30, 'radius': 1, 'metal': '#4a4458', 'flame': '#ffb060', 'flameIntensity': 0, 'flameSize': 0.01}
def plaza(base): return dict(set="tabletPlaza", setParams={**SIGN_AWAY, "brazier": NOFIRE}, look="NIGHT_EMBER", lookOverrides=base, shadow={"focus": [0, 0, -4], "extent": 30})
SCENES.update(eve0=street("DUSK_MAGENTA", DUSK, 0.0), eve1=street("DUSK_MAGENTA", DUSK, 1.0), dark=street("NIGHT_EMBER", DARK, 0.0), flash=street("NIGHT_EMBER", FLASH, 0.0), glow=street("NIGHT_EMBER", GLOW, 1.0),
              plazaD=plaza(DARK), plazaG=plaza(GLOW), knight={**SCENES["kitchen"], "lookOverrides": KDARK})
for k in ("eve0", "eve1", "dark", "flash", "glow"): DRESS[k] = STREET_DRESS
for k in ("plazaD", "plazaG"): DRESS[k] = PLAZA_DRESS
DRESS["knight"] = KITCHEN_DRESS

ON, OFF = dict(color="#ffd873", glow=1.5), dict(color="#50525c")
def post_(x, z, on, h=7.4): return [dict(shape="cyl", pos=[x, h / 2, z], size=[0.16, h], color="#2c2e38"), dict(shape="cyl", pos=[x, 0.3, z], size=[0.5, 0.6], color="#2c2e38"), dict(shape="cyl", pos=[x, h + 0.55, z], size=[0.5, 1.0, 0.36], **(ON if on else OFF)), dict(shape="cyl", pos=[x, h + 1.15, z], size=[0.6, 0.2, 0.35], color="#2c2e38")]
def POSTS(on, only=None):
    it = []
    for i, (x, z) in enumerate([(-5.5, -12), (8, -16), (-6, -28), (9, -36), (-6, -48), (9, -60)]): it += post_(x, z, on or only == i)
    return props(*it)
def PPOSTS(on, only=None):
    it = []
    for i, (x, z) in enumerate([(-6, -5), (6, -5), (-11, -14), (11, -14), (-4, -24), (4, -24)]): it += post_(x, z, on or only == i)
    return props(*it)
def BULB(x, y, z, on): return props(dict(shape="cyl", pos=[x, y + 2.6, z], size=[0.05, 4], color="#22242c"), dict(shape="cyl", pos=[x, y + 0.75, z], size=[0.26, 0.4], color="#8a8c94"), dict(shape="cyl", pos=[x, y, z], size=[0.62, 1.1, 0.36], **(ON if on else OFF)))
def LAMP(x, z, y=2.9): return props(dict(shape="box", pos=[x, 1.4, z], size=[2.2, 2.8, 2.0], color="#7a5236"), dict(shape="cyl", pos=[x, y + 0.5, z], size=[0.18, 1.1], color="#c8a050"), dict(shape="cyl", pos=[x, y + 1.6, z], size=[0.95, 1.3, 0.6], color="#ffcf6a", glow=1.2))
RAIN2 = lambda n=2200: {**RAIN((0, 13, -21), round(n * 0.45)), "opacity": 0.32}
def AUD(mood="stunned", cheer=0.0, seed=3, z0=-20, z1=-6): return [crowd([-12, z0, 12, z1], 34, "water", 0, cheer, seed, mood=mood), crowd([-12, z0, 12, z1], 26, "fire", 0, cheer, seed + 5, mood=mood)]
def FRONT(mood="calm", seed=8): return [crowd([-7, 5, 7, 9], 9, "water", 180, 0, seed, mood=mood), crowd([-7, 6, 7, 10], 7, "fire", 180, 0, seed + 2, mood=mood)]
N = "apagon"
H.MANUAL_SFX.clear()
def fx(c, *l): H.MANUAL_SFX[c] = [dict(type=t, at=0, **k) for t, k in l]
for c, s in {11: "pop_soft_in", 17: "bell_pop", 27: "click", 34: "transition", 39: "pop_c", 44: "whoosh_short", 48: "pop_b", 53: "transition", 58: "click", 63: "whoosh_quick", 73: "pop_soft", 78: "pop_c", 96: "whoosh_air", 104: "whoosh_quick", 114: "transition", 131: "pop_b", 147: "pop_soft", 149: "pop_c", 160: "bell_pop", 166: "transition", 171: "whoosh_short"}.items(): fx(c, (s, {}))
fx(91, ("thunder", dict(gain=3))); fx(83, ("transition", {})); fx(117, ("riser", dict(lead=1.84, gain=-3))); fx(153, ("clock_tick", dict(gain=-3)))
fx(138, ("whoosh_air", {})); fx(161, ("riser_burst", dict(lead=2.31, gain=-2)), ("crowd_cheer", dict(dur="shot", gain=1))); fx(164, ("crowd_cheer", dict(dur="shot", gain=3)),)

# ---- the law
S("world", at(0), "eve1", [], cam([0, 6, -30], [5, 13, 20], push=0.3), vfx=[POSTS(True)], crowds=TOWN(1), sound="whoosh")
S("powers", at(3), "eve1", [A("nina", -1.9, -5, 15, "laugh"), A("alcalde", 2.1, -5.5, -12, "bigHappy", clips=[("shrugOut", 4)])], med(0, -5, dist=14.5, side=1.5), vfx=[POSTS(True)], crowds=TOWN(2, 0.2, mood="cheer"))
S("yousee", at(7), "eve1", [A(N, 0, -5, 8, "neutralTalk", clips=[("handUpQuick", 7)])], close(0, -5, whip=8), vfx=[POSTS(True)], crowds=TOWN(3), sound="whoosh")
S("giggle", at(9), "eve0", [A("nina", 0, -5, 10, "happyArcs")], cam([0.9, 5.4, -5], [2, 5.0, 4.5]), vfx=[POSTS(False), BULB(2.1, 6.4, -5, False)], crowds=TOWN(4))
S("bulb", at(11), "eve0", [A("nina", 0, -5, 10, "laugh", look=[0.04, -0.04])], cam([0.9, 5.4, -5], [1.6, 5.0, 3.4]), vfx=[POSTS(False), BULB(2.1, 6.4, -5, True)], crowds=TOWN(4))
S("biglaugh", at(14), "eve0", [A("alcalde", -2, -8, 5, "bigHappy", clips=[("armsUp", 15)])], med(-2, -8, dist=10.5), vfx=[POSTS(False)], crowds=TOWN(5))
S("house", at(17), "eve1", [A("alcalde", -2, -8, 5, "laugh", clips=[HELD("armsUp")])], cam([-6, 6.5, -14], [3, 6, 9], push=0.15, shake=IMPACT(0)), vfx=[POSTS(True)], crowds=TOWN(5, 0.3, mood="cheer"), sound="hit")
S("rule", at(20), "street", [A(N, 0, -5, 5, "angryTalk", clips=[("pointUp", 22)])], med(0, -5, dist=10.5, whip=-8), vfx=[POSTS(False)], crowds=TOWN(6), sound="whoosh")
S("fake", at(25), "eve0", [A("bruno", -0.6, -5, 8, "bigHappy", clips=[("shrugOut", 25)])], cam([0.6, 5.2, -5], [2.2, 5, 5]), vfx=[POSTS(False), BULB(2.0, 6.4, -5, False)], crowds=TOWN(7))
S("dont", at(27), "eve0", [A("bruno", -0.6, -5, 8, "deadpan", look=[0.04, -0.04], talk=False)], cam([0.4, 5.2, -5], [1.4, 5, 3.4]), vfx=[POSTS(False), BULB(2.0, 6.4, -5, False)], crowds=TOWN(7))
S("weird", at(29), "street", [A(N, 0, -5, 5, "smug", faces=[(32, "neutralTalk")])], close(0, -5, side=-1.4, dist=7.6), vfx=[POSTS(False)], crowds=TOWN(8), sound="hit")
S("lamp", at(34), "knight", [A("abuela", -5.4, -4, 30, "dotSmile", talk=False)], cam([-3.7, 4.2, -4], [2, 4.8, 5.5], push=0.25), vfx=[LAMP(-2, -4.5)])
S("nobody", at(39), "knight", [A("abuela", -5.4, -4, 25, "deadpan", faces=[(42, "blank")], talk=False)], close(-5.0, -4, side=2.4, dist=7.4), vfx=[LAMP(-2, -4.5)])
# ---- the narrator
S("me", at(44), "street", [A(N, 0, -5, 5, "neutralTalk", clips=[("shrugOut", 45)])], med(0, -5, dist=10, whip=8), vfx=[POSTS(False)], crowds=TOWN(9))
S("worst", at(48), "street", [A(N, 0, -5, 5, "bigHappy", faces=[(51, "smug")])], close(0, -5), vfx=[POSTS(False)], crowds=TOWN(9))
S("school", at(53), "plazaG", [A(N, 0, -1, 0, "bigHappy", clips=[("armsUp", 55)])], cam([0, 4.4, -1], [2.5, 7.5, 17], push=0.18), vfx=[PPOSTS(True)], crowds=FRONT())
S("out", at(58), "plazaD", [A(N, 0, -1, 0, "bigHappy", faces=[(60, "hollowShock")], clips=[HELD("armsUp")], talk=False)], med(0, -1, dist=11), vfx=[PPOSTS(False)], sound="hit")
S("everyone", at(63), "street", [A(N, -0.2, -4, 5, "worried", talk=False), A("bruno", -4, -6, 40, "laugh", clips=[("reachForward", 64)]), A("nina", 3.6, -6, -40, "bigHappy", clips=[("reachForward", 65)])], med(0, -5, dist=18, side=1), vfx=[POSTS(False)], crowds=TOWN(10))
S("blackout", at(67), "street", [A(N, 0, -5, 5, "deadpan")], close(0, -5, side=-1), vfx=[POSTS(False)], crowds=TOWN(10), sound="hit")
S("says", at(68), "knight", [A("abuela", -5.4, -4, 60, "neutralTalk", clips=[("handUpQuick", 71)]), A(N, -0.4, -1.6, 235, "blank")], cam([-4.8, 4.4, -4], [2.6, 5.4, 4.2]), vfx=[LAMP(-8.6, -6)])
S("good", at(73), "knight", [A("abuela", -5.4, -4, 25, "eyesClosedTalk", faces=[(75, "neutralTalk")])], close(-5.4, -4, side=2.2), vfx=[LAMP(-8.6, -6)])
S("bad", at(78), "knight", [A("abuela", -5.6, -4, 20, "smug", faces=[(81, "dotSmile")]), A(N, -1.4, -4, -20, "blank", look=[-0.04, 0])], cam([-3.5, 4.1, -4], [-2.8, 4.8, 9], push=0.15), vfx=[LAMP(-9, -6.5)])
# ---- the storm
S("storm", at(83), "glow", [], cam([0, 7, -34], [6, 14, 18], push=0.25), vfx=[POSTS(True), RAIN2(3200)], crowds=TOWN(11, mood="worried", run=True), sound="whoosh")
S("biggest", at(87), "glow", [A(N, 0, -6, 0, "worried", look=[0, -0.05], talk=False)], cam([0, 6.0, -6], [2.4, 2.2, 4.5]), vfx=[POSTS(True), RAIN2(3200)], crowds=TOWN(12, mood="worried", run=True))
S("crack", at(91), "flash", [A(N, 0, -6, 0, "scream", clips=[HELD("armsUp")], talk=False)], cam([0, 5.4, -6], [3, 5, 6], shake=IMPACT(0)), vfx=[POSTS(False), RAIN2(3200)], crowds=TOWN(12, mood="panic"), sound="hit")
S("townblack", at(92), "dark", [], cam([0, 6, -34], [6, 14, 18], push=0.2), vfx=[POSTS(False), RAIN2(3000)], crowds=TOWN(13, mood="panic", run=True))
S("mayorjoke", at(96), "plazaD", [A("alcalde", 0, -1, 5, "bigHappy", clips=[("shrugOut", 98)])], med(0, -1, dist=10.5, whip=-8), vfx=[PPOSTS(False), RAIN2(900)], crowds=AUD())
S("nolaugh", at(101), "plazaD", [A("nina", -2.4, -2, 10, "deadpan", talk=False), A("bruno", 2.4, -2.4, -8, "blank")], med(0, -2, dist=15, side=-1.5), vfx=[PPOSTS(False), RAIN2(900)], crowds=AUD(seed=6))
S("chicken", at(104), "plazaD", [A("bruno", 0, -1, 5, "bigHappy", faces=[(107, "laugh")], clips=[("cheerLoop", 104)], talk=False)], med(0, -1, dist=11, side=-2.5), vfx=[PPOSTS(False), RAIN2(900)], crowds=AUD(seed=7))
S("fakelaughs", at(109), "plazaD", [A("alcalde", -2.3, -2, 10, "grittedAngry", faces=[(112, "deadpan")], talk=False), A("nina", 2.3, -2, -10, "bigHappy", faces=[(113, "deadpan")])], med(0, -2, dist=15, side=1), vfx=[PPOSTS(False), RAIN2(900)], crowds=AUD(seed=9))
# ---- the window
FACADE = props(dict(shape="box", pos=[0, 7, -13], size=[19, 14, 1], color="#5c6274"), dict(shape="box", pos=[0, 5.0, -12.4], size=[7.4, 6.4, 0.3], color="#d8d2c8"), dict(shape="box", pos=[0, 5.0, -12.2], size=[6.4, 5.4, 0.2], color="#ffcf7a", glow=0.55), dict(shape="box", pos=[0, 14.6, -12.4], size=[21, 1.6, 3.4], color="#8a4036"),
               dict(shape="box", pos=[0, 1.3, -11.2], size=[7.6, 1.0, 0.8], color="#7a5236"))
S("isaw", at(114), "dark", [A(N, 0, -5, 20, "worried", faces=[(116, "blank")], look=[0.04, 0])], close(0, -5, side=2.2), vfx=[POSTS(False), RAIN2(700)])
S("window", at(117), "dark", [A("abuela", 0, -11.7, 0, "happyArcs", talk=False), A(N, 3.2, -4, 195, "blank")], cam([0, 5.2, -12], [3, 5.6, 5], push=0.25), vfx=[FACADE, RAIN2(500)], dress=False, setParams={"houses": {"lit": 0, "sides": ["left"]}})
S("whisper", at(120), "knight", [A("abuela", -5.4, -4, 25, "eyesClosedTalk", faces=[(123, "smug")])], cam([-4.2, 4.4, -4], [0.5, 4.8, 5.5]), vfx=[LAMP(-2, -4.5)])
S("grangiggle", at(126), "knight", [A("abuela", -5.4, -4, 25, "laugh", clips=[("shrugOut", 126)])], close(-5.2, -4, side=2), vfx=[LAMP(-2, -4.5)])
S("understood", at(127), "dark", [A(N, 0, -5, -15, "blank", faces=[(130, "bigHappy")])], close(0, -5, side=-1.8), vfx=[POSTS(False), RAIN2(400)], sound="hit", lookOverrides={"lights": L("#8a86a8", "#3a3040", 1.3, "#ffd08a", 2.4, (-0.5, 0.5, 0.8))})
S("notbad", at(131), "dark", [A(N, 0, -5, 0, "neutralTalk", clips=[("shrugOut", 133)])], med(0, -5, dist=10.5), vfx=[POSTS(False), RAIN2(400)])
S("slow", at(135), "dark", [A(N, 0, -5, 5, "smug", faces=[(137, "bigHappy")])], close(0, -5, dist=7.6), vfx=[POSTS(False), RAIN2(400)], sound="hit")
S("ran", at(138), "dark", [A(N, 2, -30, None, "grittedAngry", clips=[("walk", -1000)], to=[2, -14], talk=False)], track([2, 4.4, -30], [5, 4.6, -17], [0, 0, 16]), vfx=[POSTS(False), RAIN2(900)], crowds=SIDES(4, mood="worried", walk=0.0))
# ---- the joke
S("why", at(143), "plazaD", [A(N, 0, -1, 0, "bigHappy", clips=[("armsUp", 143)])], cam([0, 4.4, -1], [2.5, 7, 16], push=0.22), vfx=[PPOSTS(False)], crowds=FRONT("stunned"))
S("fall", at(147), "plazaD", [A(N, 0, -1, 0, "smug")], close(0, -1), vfx=[PPOSTS(False)])
S("tired", at(149), "plazaD", [A(N, 0, -1, 5, "bigHappy", clips=[("shrugOut", 151)])], med(0, -1, dist=10, side=-2.5), vfx=[PPOSTS(False)], sound="hit")
S("silence", at(153), "plazaD", [A("bruno", 0, -2.5, 0, "blank", talk=False), A("nina", -3.4, -3.4, 8, "deadpan"), A("alcalde", 3.4, -3.4, -8, "deadpan")], med(0, -3, dist=17, side=0.5), vfx=[PPOSTS(False)], crowds=AUD(seed=12))
S("one", at(154), "plazaD", [A("alcalde", 0, -2, 5, "deadpan", talk=False)], close(0, -2), vfx=[PPOSTS(False)], crowds=AUD(seed=13))
S("two", at(155), "plazaD", [A("nina", 0, -2, -5, "blank", talk=False)], close(0, -2, side=-1.4), vfx=[PPOSTS(False)], crowds=AUD(seed=14))
S("three", at(156), "plazaD", [A(N, 0, -1, 5, "nervous", talk=False)], close(0, -1, dist=7.4), vfx=[PPOSTS(False)])
S("snort", at(157), "plazaD", [A("bruno", 0, -2, 5, "blank", faces=[(158, "nervous"), (159, "laugh")], talk=False)], close(0, -2, dist=7.8), vfx=[PPOSTS(False)], crowds=AUD(seed=15))
S("pop", at(160), "plazaD", [A("bruno", -2.2, -4, 30, "laugh", talk=False, clips=[HELD("shrugOut")])], cam([-3.6, 6.2, -5], [0.4, 5.2, 6], shake=IMPACT(0)), vfx=[PPOSTS(False, 0)], crowds=AUD(seed=15), sound="hit")
S("wholetown", at(161), "plazaG", [A(N, 0, -1, 0, "bigHappy", clips=[HELD("armsUp")], talk=False), A("bruno", -3.8, -2.6, 15, "laugh", clips=[HELD("cheerLoop")]), A("nina", 3.8, -2.6, -15, "laugh", clips=[HELD("cheerLoop")])], med(0, -2, dist=18, side=1), vfx=[PPOSTS(True)], crowds=AUD("cheer", 0.7, 16), sound="hit")
S("litup", at(164), "glow", [], cam([0, 7, -36], [4, 15, 16], push=-0.12), vfx=[POSTS(True), EMBERS((0, 14, -14), 160, 0.2)], crowds=TOWN(17, 0.6, mood="cheer"))
# ---- coda
S("nobodycalls", at(166), "eve1", [A(N, 0, -4.5, 5, "bigHappy", clips=[("shrugOut", 168)]), A("bruno", -3.9, -6, 25, "happyArcs"), A("nina", 3.9, -6, -25, "happyArcs")], med(0, -5, dist=18, whip=8), vfx=[POSTS(True)], crowds=TOWN(18, 0.1))
BED = props(dict(shape="box", pos=[-4, 1.2, -4.6], size=[6.4, 1.6, 4.2], color="#8a5a3a"), dict(shape="box", pos=[-4, 3.6, -7], size=[6.8, 6.4, 0.5], color="#7a4a2e"), dict(shape="box", pos=[-4, 4.4, -6.4], size=[4.4, 2.6, 0.7], color="#f4efe4"), dict(shape="box", pos=[-4, 2.5, -2.4], size=[6.6, 2.6, 0.6], color="#3f7fc0"),
            dict(shape="box", pos=[-2.3, 4.7, -3.3], size=[0.5, 1.0, 0.25], color="#15161c"), dict(shape="box", pos=[-2.3, 4.7, -3.15], size=[0.4, 0.85, 0.05], color="#bfe4ff", glow=1.0))
S("midnight", at(171), "knight", [A(N, -4, -4.6, 5, "deadpan", faces=[(174, "blank")], talk=False)], cam([-3.6, 4.6, -4.4], [-1.6, 5.2, 5.6]), vfx=[BED, LAMP(1.2, -6)], dress=False)
S("still", at(176), "knight", [A(N, -4, -4.6, 5, "eyesClosedTalk", faces=[(177, "smug")], talk=False)], cam([-3.6, 4.8, -4.4], [-2.4, 5.0, 3.4]), vfx=[BED, LAMP(1.2, -6)], dress=False, sound="hit")

for i, s in enumerate(shots):   # nobody holds one face for a long shot
    nxt = shots[i + 1]["cue"] if i + 1 < len(shots) else len(W) - 1
    if fr(nxt) - fr(s["cue"]) < 34 or nxt - s["cue"] < 2: continue
    for a in s["actors"]:
        if len(a["faces"]) == 1 and a["faces"][0]["v"] in PAIR: a["faces"].append({"word": s["cue"] + (nxt - s["cue"] + 1) // 2, "v": PAIR[a["faces"][0]["v"]]})
json.dump({"audio": "audio/" + os.path.basename(HERE) + ".wav", "names": ["Grandma", "Grandma's", "Bruno", "Blackout"], "sfx": ["Crack", "Pop"], "endHoldFrames": 32, "shots": shots}, open(os.path.join(HERE, "story.json"), "w"), indent=1)
print(len(shots), "shots; mean", round(W[-1]["end"] / len(shots), 2), "s")
