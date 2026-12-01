B='/home/claude/abyss/core/parts/'
def patch(fn, pairs):
    p=B+fn; s=open(p).read()
    for a,b in pairs:
        n=s.count(a); assert n==1,(fn,n,a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('06_run.gd',[
("""		"passive": (t.get("passive", {}) as Dictionary).duplicate(), "mult": mult, "ai": t["key"] if t.has("ai") else "basic",
		"atk": t.get("atk"), "blk": t.get("blk"), "atkChance": t.get("atkChance"), "intent": null, "intentDone": false, "dead": false, "turn": 0, "phase": 1}""",
"""		"passive": (t.get("passive", {}) as Dictionary).duplicate(), "mult": mult, "ai": _ai_key(t),
		"atk": t.get("atk"), "blk": t.get("blk"), "atkChance": t.get("atkChance"), "intent": null, "intentDone": false, "dead": false, "turn": 0, "phase": 1,
		"moves": t.get("moves"), "ecls": orv(t, "ecls", "")}"""),
("""func role_intent(""","""## KI-Schlüssel: Biom-Normalgegner = "move", Biom-Elites = "el_<id>", sonst der Grafik-Schlüssel
func _ai_key(t: Dictionary) -> String:
	if T(t.get("moves")): return "move"
	if T(t.get("aiKey")): return t["aiKey"]
	return t["key"] if t.has("ai") else "basic"

func role_intent("""),
("""func spawn_enemies(kind: String) -> Dictionary:
	var rm: int = S["room"]""","""func spawn_enemies(kind: String) -> Dictionary:
	if T(S.get("biome")): return spawn_biome(kind)
	var rm: int = S["room"]"""),
("""	var sp := spawn_enemies(kind)
	S["enemies"] = sp["list"]; S["special"] = sp["special"]
	fx.emit("enemies", {"list": sp["list"], "special": sp["special"]})
	for e in sp["list"]: roll_intent(e)""","""	var sp := spawn_enemies(kind)
	S["enemies"] = sp["list"]; S["special"] = sp["special"]
	fx.emit("enemies", {"list": sp["list"], "special": sp["special"]})
	await affix_fight_start()
	for e in sp["list"]: roll_intent(e)"""),
("""func enter_map() -> void:
	S["phase"] = "map\"""","""func enter_map() -> void:
	if S["room"] > 0 and S["room"] % BIOME_ROOMS == 0 and S.get("biomeFor") != S["room"] and S["room"] < ROOMS_PER_RUN:
		S["post"] = {}; choose_biome(); refresh_ui(); return
	S["phase"] = "map\""""),
("""	S["elitesBeaten"] = 0; S["arena"] = null; S["event"] = null; S["mapOpts"] = []""","""	S["elitesBeaten"] = 0; S["arena"] = null; S["event"] = null; S["mapOpts"] = []
	S["biome"] = null; S["affix"] = null; S["biomesSeen"] = []; S["biomeIdx"] = 0; S["biomeFor"] = null"""),
("""func buddy_def(ev: Dictionary) -> Dictionary:
	var d := {"name": "Buddy", "rarity": ev["rarity"], "cost": 1, "custom": true, "art": {"__fn": "()=>SVG.laurel"}}
	for m in ev["mods"]: d[m["field"]] = nz(d, m["field"]) + m["v"]
""","""func roll_buddy_options(ev: Dictionary) -> Array:                # zwei verschiedene Modifikationen, oft eine Klassen-Modifikation
	var h = S["heroes"].get(ev.get("hero"))
	var cls: Array = D["BUDDY_CLASS"].get(h.get("spec"), []) if h != null and T(h.get("spec")) else []
	var a := roll_buddy_option()
	var b := {}
	if cls.size() and rng() < 0.5:
		b = (pick(cls) as Dictionary).duplicate(true); b["kind"] = "class"
	else:
		for k in 30:
			b = roll_buddy_option()
			if b["label"] != a["label"]: break
	return [a, b] if rng() < 0.5 else [b, a]

func buddy_def(ev: Dictionary) -> Dictionary:
	var d := {"name": "Buddy", "rarity": ev["rarity"], "cost": 1, "custom": true, "art": {"__fn": "()=>SVG.laurel"}}
	for m in ev["mods"]:
		if T(m.get("field")): d[m["field"]] = nz(d, m["field"]) + m["v"]
		for k in m.get("add", {}): d[k] = nz(d, k) + m["add"][k]
		for k in m.get("set", {}): d[k] = m["set"][k]
	if T(d.get("hits")): d["hits"] += 1
	if T(d.get("chain")) and not T(d.get("dmg")): d["dmg"] = 3
	if T(d.get("lowHpDouble")): d["lowHpDouble"] = true
	if T(d.get("imprint")): d["imprintCards"] = 1
"""),
("""		ev["hero"] = a["h"]; ev["stage"] = "mods"; ev["options"] = [roll_buddy_option(), roll_buddy_option()]; return
	if a["op"] == "buddymod" and ev["stage"] == "mods" and a.get("i", -1) >= 0 and a["i"] < ev["options"].size():""",
"""		ev["hero"] = a["h"]; ev["stage"] = "mods"; ev["options"] = roll_buddy_options(ev); return
	if a["op"] == "buddymod" and ev["stage"] == "mods" and a.get("i", -1) >= 0 and a["i"] < ev["options"].size() and a.get("h") == ev["hero"]:"""),
("""		else: ev["options"] = [roll_buddy_option(), roll_buddy_option()]""","""		else: ev["options"] = roll_buddy_options(ev)"""),
("""		var cost: int = ev["tries"] * 10
		if h["gold"] < cost: return
		h["gold"] -= cost; ev["tries"] += 1""","""		if not T(ev.get("triesBy")): ev["triesBy"] = {}
		var cost: int = nz(ev["triesBy"], h["id"]) * 10
		if h["gold"] < cost: return
		h["gold"] -= cost; ev["triesBy"][h["id"]] = nz(ev["triesBy"], h["id"]) + 1"""),
])
print('06 ok')
