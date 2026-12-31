#!/usr/bin/env python3
"""Perro saga tool. One episode per day, about 20 minutes (2500 to 3200 spoken words).
  python3 scripts/saga.py --check                 check every episode and rebuild saga/data.js
  python3 scripts/saga.py --add draft.json        validate a new episode and save it as saga/season-XX/sXXeYY.json
"""
import json, re, sys, os, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BIBLE = json.load(open(os.path.join(ROOT, "saga", "bible.json"), encoding="utf-8"))
TAG = re.compile(r"\[[^\]]*\]")
BANNED = ["harry potter","hogwarts","marvel","avengers","spider-man","spiderman","iron man","batman","superman","naruto","goku","pokemon","pikachu","minecraft","roblox","disney","mickey","elsa","shrek","sonic","mario","avatar aang","star wars","jedi","darth"]
MIN_W, MAX_W, MIN_S, MAX_S = 2500, 3200, 12, 26

def words(ep): return sum(len(TAG.sub("", l["text"]).split()) for s in ep["scenes"] for l in s["lines"])
def stamp_data():
    """Give data.js a new ?v= on every rebuild so phones don't keep an old copy."""
    import time
    p = os.path.join(ROOT, "index.html"); h = open(p, encoding="utf-8").read()
    h2 = re.sub(r'src="saga/data\.js(\?v=\d+)?"', f'src="saga/data.js?v={int(time.time())}"', h)
    if h2 != h: open(p, "w", encoding="utf-8").write(h2)

def thumbs(e):
    d = os.path.join(ROOT, "saga", f"season-{e['season']:02d}", "thumbs", f"s{e['season']:02d}e{e['episode']:02d}")
    return [f"saga/season-{e['season']:02d}/thumbs/s{e['season']:02d}e{e['episode']:02d}/{f}" for f in sorted(os.listdir(d)) if f.endswith((".png", ".jpg"))] if os.path.isdir(d) else []

def chapters(e):
    t, starts = 0, {}
    for sc in e["scenes"]:
        starts[sc["n"]] = t
        t += sum(len(plain(l["text"]).split()) for l in sc["lines"]) / 135 * 60
    return [f"{int(starts[c['scene']]//60)}:{int(starts[c['scene']]%60):02d} {c['title']}" for c in e.get("chapters", []) if c.get("scene") in starts]

def plain(text): return re.sub(r"\s+", " ", TAG.sub("", text)).strip()

def problems(ep, prev):
    p = []
    for k in ["season","episode","date","title","yt_title","logline","previously","cast","locations","scenes","cliffhanger","continuity","hook","thumbnail","chapters","midpoint"]:
        if k not in ep: p.append(f"missing field '{k}'")
    if p: return p
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", ep["date"]): p.append("date must be YYYY-MM-DD")
    if "#" not in ep["yt_title"]: p.append("yt_title needs hashtags")
    hw = len(plain(ep["hook"]).split())
    if not 3 <= hw <= 14: p.append(f"hook has {hw} words; the first spoken line must grab in under 3 seconds (3 to 14 words)")
    first = plain(ep["scenes"][0]["lines"][0]["text"]) if ep["scenes"] and ep["scenes"][0].get("lines") else ""
    if plain(ep["hook"]).lower()[:25] not in first.lower(): p.append("the hook must be the first spoken line of scene 1")
    if len(plain(ep["cliffhanger"]).split()) < 8: p.append("cliffhanger is too short; end on a new question the audience must come back for")
    th = ep["thumbnail"]
    if not isinstance(th, dict) or not th.get("text") or len(th["text"].split()) > 4 or not th.get("image"): p.append("thumbnail needs 'image' (one clear picture) and 'text' (4 words max)")
    elif not isinstance(th.get("variants"), list) or not 2 <= len(th["variants"]) <= 3 or any(len(v.split()) > 4 for v in th["variants"]): p.append("thumbnail needs 'variants': 2 or 3 texts of 4 words max (the engine makes one picture per text)")
    ch = ep["chapters"]
    if not isinstance(ch, list) or len(ch) < 5: p.append("chapters: list at least 5 YouTube chapters ({scene, title}), the first at scene 1")
    elif ch[0].get("scene") != 1 or any(not c.get("title") for c in ch): p.append("chapters: the first chapter starts at scene 1 and every chapter needs a title")
    mp = ep["midpoint"]
    if not isinstance(mp, dict) or not mp.get("question") or not isinstance(mp.get("scene"), int): p.append("midpoint: needs 'scene' and 'question' (the big open question that keeps people past the middle)")
    elif mp["scene"] > len(ep["scenes"]) * 0.55: p.append("midpoint: the mid-episode cliffhanger must land before about the halfway point")
    sh = ep.get("shorts", [])
    if sh:
        for j, c in enumerate(sh, 1):
            if not all(c.get(k) for k in ("from_scene","to_scene","hook","title","ending")): p.append(f"short {j}: needs from_scene, to_scene, hook, title, ending")
            elif "#" not in c["title"]: p.append(f"short {j}: title needs hashtags")
            elif not (1 <= c["from_scene"] <= c["to_scene"] <= len(ep["scenes"])): p.append(f"short {j}: scene range is wrong")
    w = words(ep)
    if not MIN_W <= w <= MAX_W: p.append(f"{w} spoken words; an episode needs {MIN_W} to {MAX_W} (about 20 minutes)")
    if not MIN_S <= len(ep["scenes"]) <= MAX_S: p.append(f"{len(ep['scenes'])} scenes; use {MIN_S} to {MAX_S}")
    cast, locs = set(BIBLE["cast"]), set(BIBLE["locations"])
    for c in ep["cast"]:
        if c not in cast: p.append(f"cast '{c}' is not in saga/bible.json (add new characters to the bible first)")
    for i, s in enumerate(ep["scenes"], 1):
        if s.get("n") != i: p.append(f"scene {i}: 'n' must be {i}")
        if s.get("place") not in locs: p.append(f"scene {i}: place '{s.get('place')}' is not in the bible locations")
        for k in ["time","shot","lines","music","sfx"]:
            if not s.get(k): p.append(f"scene {i}: missing '{k}' (every scene needs a camera shot, a music cue and a list of sound effects)")
        st = sum(len(TAG.findall(l.get("text",""))) for l in s.get("lines", []))
        if st < 4: p.append(f"scene {i}: only {st} voice marks; every scene needs at least 4 ([pause], [sighs], [whispers], [shouts]...)")
        for l in s.get("lines", []):
            if l.get("who") not in cast | {"narrator","crowd","card"}: p.append(f"scene {i}: speaker '{l.get('who')}' is not in the cast")
            if not TAG.search(l.get("text","")) and l.get("who") != "card": pass
    allt = " ".join(l["text"].lower() for s in ep["scenes"] for l in s["lines"]) + " " + ep["title"].lower() + " " + ep["yt_title"].lower()
    for b in BANNED:
        if re.search(r"\b" + re.escape(b) + r"\b", allt): p.append(f"uses a protected name: '{b}' (original characters only)")
    tags = sum(len(TAG.findall(l["text"])) for s in ep["scenes"] for l in s["lines"])
    if tags < w * 0.05: p.append(f"only {tags} voice marks for {w} words; write at least 5 per 100 words so ElevenLabs needs no auto-emotion")
    untagged = sum(1 for s in ep["scenes"] for l in s["lines"] if l.get("who") != "card" and not TAG.search(l["text"]))
    if untagged: p.append(f"{untagged} lines have no voice mark; every spoken line starts with one")
    c = ep["continuity"]
    if not c.get("new_facts") or not c.get("open_threads"): p.append("continuity needs new_facts and open_threads")
    if prev:
        want = (prev["season"], prev["episode"] + 1)
        nxt_season = (prev["season"] + 1, 1)
        season_len = next((s["episodes"] for s in BIBLE["seasons"] if s["n"] == prev["season"]), 20)
        ok = (ep["season"], ep["episode"]) == want or (prev["episode"] >= season_len and (ep["season"], ep["episode"]) == nxt_season)
        if not ok: p.append(f"numbering: after S{prev['season']}E{prev['episode']} comes S{want[0]}E{want[1]}")
        if len(ep["previously"]) < 200: p.append("'previously' must recap the story so far (200+ characters)")
        if ep["date"] <= prev["date"]: p.append(f"date must be after {prev['date']} (one episode per day)")
        last_threads = " ".join(prev["continuity"]["open_threads"]).lower()
        if not any(w for w in re.findall(r"[a-z]{5,}", last_threads) if w in (" ".join(l["text"].lower() for s in ep["scenes"] for l in s["lines"]))):
            p.append("the episode never touches any open thread from the last episode")
    return p

def episodes():
    eps = [json.load(open(f, encoding="utf-8")) for f in sorted(glob.glob(os.path.join(ROOT, "saga", "season-*", "s*e*.json")))]
    return sorted(eps, key=lambda e: (e["season"], e["episode"]))

def build(eps):
    data = {"bible": {k: BIBLE[k] for k in ["title","logline","seasons"]}, "cast": {k: v["name"] for k, v in BIBLE["cast"].items()}, "voices": {**{k: v.get("elevenlabs", v.get("voice", "")) for k, v in BIBLE["cast"].items()}, "narrator": BIBLE.get("narrator", {}).get("elevenlabs", "")}, "episodes": []}
    for e in eps:
        sc = [{"n": s["n"], "place": s["place"], "time": s["time"], "shot": s["shot"], "music": s["music"], "sfx": s["sfx"], "lines": [[l["who"], l["text"]] for l in s["lines"]]} for s in e["scenes"]]
        data["episodes"].append({"id": f"s{e['season']:02d}e{e['episode']:02d}", "season": e["season"], "episode": e["episode"], "date": e["date"], "title": e["title"], "yt": e["yt_title"],
                                 "logline": e["logline"], "previously": e["previously"], "cliff": e["cliffhanger"], "hook": e.get("hook",""), "thumb": e.get("thumbnail",{}), "thumbs": thumbs(e), "chapters": chapters(e), "mid": e.get("midpoint",{}), "words": words(e), "minutes": round(words(e) / 135), "scenes": sc})
    open(os.path.join(ROOT, "saga", "data.js"), "w", encoding="utf-8").write("window.SAGA = " + json.dumps(data, ensure_ascii=False) + ";\n")

if __name__ == "__main__":
    a = sys.argv[1:]
    eps = episodes()
    if a[:1] == ["--add"]:
        ep = json.load(open(a[1], encoding="utf-8"))
        if any(e["date"] == ep.get("date") for e in eps): print("Nothing saved: there is already an episode for", ep.get("date"), "(one episode per day)"); sys.exit(1)
        pr = problems(ep, eps[-1] if eps else None)
        if pr: print("Nothing saved. Fix these:\n- " + "\n- ".join(pr)); sys.exit(1)
        d = os.path.join(ROOT, "saga", f"season-{ep['season']:02d}"); os.makedirs(d, exist_ok=True)
        json.dump(ep, open(os.path.join(d, f"s{ep['season']:02d}e{ep['episode']:02d}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        build(episodes()); print(f"Done: S{ep['season']}E{ep['episode']} '{ep['title']}' saved, {words(ep)} words, about {round(words(ep)/135)} minutes."); sys.exit(0)
    bad = 0
    for i, e in enumerate(eps):
        pr = problems(e, eps[i - 1] if i else None)
        if pr: bad += 1; print(f"S{e['season']}E{e['episode']}:\n- " + "\n- ".join(pr))
    dates = [e["date"] for e in eps]
    if len(dates) != len(set(dates)): bad += 1; print("two episodes share a date (one episode per day)")
    build(eps)
    print(f"{len(eps)} episode(s) checked, {bad} with problems. saga/data.js rebuilt.")
    stamp_data()
    sys.exit(1 if bad else 0)
