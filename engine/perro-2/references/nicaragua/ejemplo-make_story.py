"""Writes story.json for 'La Gigantona baila sola'. Run from the studio folder."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import helpers as H
from helpers import *
H.MANUAL_SFX.clear()
def fx(c, *l): H.MANUAL_SFX[c] = [dict(type=t, at=0, **k) for t, k in l]
for c, s in {5: "pop_soft_in", 10: "clock_tick", 13: "pop_b", 15: "transition", 18: "click", 26: "pop_c", 28: "pop_soft", 40: "whoosh_quick", 46: "transition", 49: "whoosh_air", 51: "bell_pop"}.items(): fx(c, (s, {}))
fx(23, ("riser", dict(lead=1.2, gain=-3))); fx(45, ("bell_pop", {}), ("pop", {})); fx(54, ("riser_burst", dict(lead=2.0, gain=-3)))
N, T, D = "chepe", "tio", "dona"; NO = "granada_noche"
S("barrio", at(0), NO, [], cam([0, 6, -26], [3, 3.0, 12], to=[1.5, 11, 8]), vfx=[GIGANTONA(0, -24)], sound="whoosh")
S("baila", at(5), NO, [], cam([0, 7, -14], [2.5, 1.6, 0], push=0.12), vfx=[GIGANTONA(0, -14, faces="happyArcs")])
S("tres", at(10), "pulperia_noche", [A(N, 0, -2.5, 0, "blank", clips=[("lookAround", 10)], talk=False)], cam([0, 5.6, -5], [1.5, 6, 14]), sound="hit")
S("fijate", at(13), NO, [A(N, 0, -5, 5, "neutralTalk", clips=[("talkHands", 13)])], punch(close(0, -5, dist=8.6)), vfx=[GIGANTONA(-4.5, -24)])
S("nadie", at(15), NO, [], low(0, -10, dist=10, side=-3), vfx=[GIGANTONA(0, -11, faces="dotSmile")])
S("regla", at(18), "patio_noche", [A(T, 0, -4, 5, "angryTalk", clips=[("pointUp", 20)])], med(0, -4, dist=11.5, whip=8), sound="whoosh")
S("mira", at(23), NO, [], {"fov": 47, "keys": [{"u": 0, "pos": [0.6, 8.5, 2], "target": [0, 9.6, -14], "fov": 30}, {"u": 1, "pos": [0.3, 9.3, -6.5], "target": [0, 9.9, -14], "fov": 58, "ease": "easeInOutQuad"}]}, vfx=[GIGANTONA(0, -14, dance=0.15, faces=[(None, "blank"), (25, "hollowShock")], cue=23)])
S("nocorras", at(26), "patio_noche", [A(T, 0, -4, 0, "angryFrown", clips=[("shakeNo", 26)])], close(0, -4, dist=8.4), sound="hit")
S("idiay", at(28), NO, [A(N, 0, -5, 0, "nervous", clips=[("startle", 28)])], punch(close(0, -5, side=-1.2, dist=8.4), 0.2))
S("corri", at(29), NO, [A(N, -1, -26, None, "scream", clips=[("runLeaning", -1000)], to=[-1, -18], talk=False)], track([-1, 4, -26], [1.5, 3.2, -15], [0, 0, 8]), vfx=[DUST(-1, -26)])
S("ella", at(31), NO, [A(N, 0.8, -26, None, "scream", clips=[("runLeaning", -1000)], to=[0.8, -6], talk=False)], track([-0.2, 6.2, -28], [1.6, 3.6, -11], [0, 0, 19.5], shake=RUMBLE(0, 50)), vfx=[DUST(0.8, -26), GIGANTONA(-1.4, -37, to=(-1.4, -15), cue=31, end=37, faces="scream")], sound="hit")
S("grito", at(37), NO, [], cam([0, 9.4, -12], [1.6, 6.5, -1]), vfx=[GIGANTONA(0, -12, dance=0.5, faces=[(None, "blank"), (39, "bigHappy")], cue=37)])
S("chavalo", at(40), NO, [A(N, 0, -4, 0, "hollowShock", clips=[("startle", 40)], faces=[(42, "blank")], talk=False)], punch(med(0, -4, dist=10.5)), vfx=[GIGANTONA(-3.6, -13, dance=0.6, faces="bigHappy")])
S("nacatamal", at(44), NO, [], cam([0, 1.0, -4], [1.0, 3.6, 0.8], push=0.35), vfx=[nica(it("nacatamal", 0, 0.05, -4, s=1.5))], trans="flash", sound="hit", lookOverrides={"rim": None})
S("desayuno", at(46), "ometepe", [A(N, 2.0, -3.4, -8, "bigHappy", clips=[("eat", -1000)], talk=False)], cam([0, 5.8, -3.5], [2.2, 5.6, 13.5]), vfx=[MESA(0.2, -0.2, "gallopinto", "nacatamal", "cafe", "quesillo"), GIGANTONA(-2.6, -6.5, dance=0.6, faces="laugh")], trans="cortina")
S("anoche", at(49), "pulperia_noche", [A(N, 0, -3, 5, "happyArcs", clips=[("lookAround", 50)], faces=[(50, "blank")])], med(0, -3, dist=11), trans="negro")
S("puerta", at(51), "pulperia_noche", [A(N, 1.6, 0.8, 190, "blank", talk=False)], over((1.6, 0.8), (-1.6, -5), back=9.5, side=2.6), vfx=[ENANO(-1.6, -5, faces="dotSmile")])
S("enano", at(54), "pulperia_noche", [], punch(cam([0, 2.7, -4], [0.8, 3.6, 7.6], push=0.3), 0.3), vfx=[ENANO(0, -4, faces=[(None, "dotSmile"), (56, "bigHappy")], cue=54)], sound="hit")
json.dump({"audio": "audio/" + os.path.basename(HERE) + ".wav", "lang": "es", "names": ["Gigantona", "Enano", "Cabezón"], "sfx": [], "highlight": {"Gigantona": "#ff7ab8", "regla": "#ffd23e", "corrás": "#ff5a48", "nacatamal": "#8fe06a", "Cabezón": "#ffd23e"}, "endHoldFrames": 34, "width": 720, "height": 1280, "shots": shots}, open(os.path.join(HERE, "story.json"), "w"), indent=1)
print(len(shots), "shots")
