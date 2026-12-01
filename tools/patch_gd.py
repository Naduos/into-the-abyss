import re
B='/home/claude/abyss/core/parts/'
DONE=True
def patch(fn, pairs):
    if DONE: return
    p=B+fn; s=open(p).read()
    for a,b in pairs:
        n=s.count(a)
        if n==0 and b in s: continue
        assert n==1,(fn,n,a[:90])
        s=s.replace(a,b)
    open(p,'w').write(s)

# ---------- 01_state ----------
patch('01_state.gd',[
("const ROOMS_PER_RUN := 45","const ROOMS_PER_RUN := 60"),
('func party_hp_mult() -> float:','func party_dmg_mult() -> float:\n\treturn float(D["PARTY_DMG"].get(str(S.get("party", []).size()), 1))\nfunc party_hp_mult() -> float:'),
])

# ---------- 03_actions ----------
patch('03_actions.gd',[
# play: Gegner-Taunt
("""				if target == null: target = S["heroes"].get(a["target"])
			S["playOpt"] = a.get("opt")""","""				if target == null: target = S["heroes"].get(a["target"])
			if target != null and not T(target.get("hero")) and not T(target["status"].get("etaunt")) and T(s.dmg):   # Gegner-Taunt
				for o in alive():
					if T(o["status"].get("etaunt")) and not T(o["status"].get("intangible")): target = o; float_text(o, "Taunted!", "dmg"); break
			S["playOpt"] = a.get("opt")"""),
# spec HP
("""			h["deck"] = spec_of(a["h"], a["spec"])["starter"].map(func(k): return new_card(k))
			update_unit(h)""","""			h["deck"] = spec_of(a["h"], a["spec"])["starter"].map(func(k): return new_card(k))
			if a["spec"] == "knockout": h["maxHp"] = KO_MAXHP; h["hp"] = KO_MAXHP
			if a["spec"] == "drunkmaster" or a["spec"] == "nightfighter": h["maxHp"] += 8; h["hp"] = h["maxHp"]
			update_unit(h)"""),
("""					S["phase"] = "formation"; S["formation"] = S["party"].map(func(_id): return null); S["formReady"] = {}; return
				S["room"] = 1; S["sinceElite"] = 1
				await start_fight("normal")""","""					S["phase"] = "formation"; S["formation"] = S["party"].map(func(_id): return null); S["formReady"] = {}; return
				S["room"] = 0; S["sinceElite"] = 1
				choose_biome()"""),
("""				fx.emit("formation", {}); S["room"] = 1; S["sinceElite"] = 1
				await start_fight("normal")""","""				fx.emit("formation", {}); S["room"] = 0; S["sinceElite"] = 1
				choose_biome()"""),
("""		"room":
			if S["phase"] != "map\"""","""		"biomego":                                         # Biom-Intro bestätigt
			if S["phase"] != "biome": return
			S["biomeFor"] = S["room"]; fx.emit("biomego", {})
			if S["room"] == 0: S["room"] = 1; await start_fight("normal"); return
			enter_map()
		"sendgold":                                        # Gold an Mitspieler: 25 % Steuer
			var to = S["heroes"].get(a.get("to"))
			var n := JS.flr(float(a.get("n", 0)))
			if h == null or to == null or is_same(to, h) or not S["party"].has(a["to"]) or n < 1 or n > h["gold"]: return
			var got: int = n - JS.cel(n * 0.25)
			h["gold"] -= n; to["gold"] += got
			toast("%s sent %d Gold to %s – %d arrived (%d taxes)" % [h["name"], n, to["name"], got, n - got])
			update_counters()
		"room":
			if S["phase"] != "map\""""),
# deal_damage
("""func deal_damage(t: Dictionary, amount) -> int:
	var hero := T(t.get("hero"))
""","""func deal_damage(t: Dictionary, amount) -> int:
	amount = affix_dmg(t, amount)
	if amount < 0: return 0
	var hero := T(t.get("hero"))
	if not hero and T(t["status"].get("bulwark")): amount = JS.rnd(amount * (1 - t["status"]["bulwark"] / 100.0))
"""),
("""		t["status"]["aegis"] -= ab; amount -= ab
""","""		t["status"]["aegis"] -= ab; amount -= ab
		var ac = S.get("actor")
		if ac != null and T(ac.get("hero")): stat_add(ac, "dmg", ab, "shield")
"""),
("""		amount = JS.rnd(amount * (1 - minf(GUARD_MAX, t["status"]["guard"] * GUARD_PCT)))""",
 """		amount = JS.cel(amount * (1 - minf(GUARD_MAX, t["status"]["guard"] * GUARD_PCT)) - 1e-9)"""),
("""	if actor != null and hero != T(actor.get("hero")): stat_add(actor, "dmg", mini(amount, t["hp"] + t["block"]))""",
 """	if actor != null and hero != T(actor.get("hero")): stat_add(actor, "dmg", blocked, "shield"); stat_add(actor, "dmg", mini(amount - blocked, t["hp"]), "hp")"""),
("""		t["status"]["strength"] = st(t, "strength") + t["passive"]["rage"]
	update_unit(t)
	return dmg""","""		t["status"]["strength"] = st(t, "strength") + t["passive"]["rage"]
	update_unit(t)
	var act = S.get("actor")
	if S.get("affix") == "bloodMoon" and dmg > 0 and act != null and not act["dead"] and T(act.get("hero")) != hero:
		var v := JS.flr(dmg * 0.15)
		if v: heal(act, v)
	return dmg"""),
("""	if actor != null and T(t.get("hero")) != T(actor.get("hero")): stat_add(actor, "dmg", mini(amount, t["hp"]))""",
 """	if actor != null and T(t.get("hero")) != T(actor.get("hero")): stat_add(actor, "dmg", mini(amount, t["hp"]), "hp")"""),
("""	if amount <= 0 or t["dead"]: return
	var actor = S.get("actor")""","""	if amount <= 0 or t["dead"]: return
	if S.get("affix") == "verdantBloom": amount = JS.rnd(amount * 1.25)
	var actor = S.get("actor")"""),
("""	if amount <= 0: float_text(u, "Brittle!", "status-f"); return
""","""	if amount <= 0: float_text(u, "Brittle!", "status-f"); return
	if S.get("affix") == "ironVeins": amount = JS.rnd(amount * 1.25)
	if T(u["status"].get("overgrown")): amount = JS.rnd(amount * 1.25)
	if T(u.get("hero")) and u.get("spec") == "knockout":
		amount = JS.flr(amount * KO_BLOCK)
		if amount <= 0: return
"""),
# roll_intent
("""	if T(it.get("healAllies")): it["healAllies"] = JS.rnd(it["healAllies"] * mult)
	e["intent"] = it""","""	if T(it.get("healAllies")): it["healAllies"] = JS.rnd(it["healAllies"] * mult)
	if T(it.get("healSelf")): it["healSelf"] = maxi(1, JS.rnd(it["healSelf"] * mult))
	if T(it.get("dmg")) and atk_of(it) != "aoe": it["dmg"] = maxi(1, JS.rnd(it["dmg"] * party_dmg_mult()))
	roll_target(it)
	e["intent"] = it"""),
# draw: replayTax
("""		var c: Dictionary = h["draw"].pop_back()
		h["hand"].append(c); drawn.append(c["id"])""","""		var c: Dictionary = h["draw"].pop_back()
		h["hand"].append(c); drawn.append(c["id"])
		c["replayTax"] = nz(orv(h, "turnPlayed", {}), str(c["id"]))"""),
# hero deaths
("""func check_hero_deaths() -> void:
	for h in hero_list():""","""func check_hero_deaths() -> void:
	for h in hero_list():
		if not h["dead"] and h["hp"] <= 0 and S.get("affix") == "restlessDead" and T(S.get("restless")) and not S["restless"]["hero"] and alive().size():
			S["restless"]["hero"] = true; h["hp"] = maxi(1, JS.rnd(h["maxHp"] * 0.3)); float_text(h, "Rises again!", "heal-f"); update_unit(h)
	for h in hero_list():"""),
])
print('03 ok')

patch('02_cards.gd',[
("""		s.punchDmg = s.dmg; s.punchHits = s.hits; s.punchRange = s.bonusRange
""","""		s.punchDmg = s.dmg; s.punchHits = s.hits; s.punchRange = s.bonusRange
		s.punchExtra = s.extra; s.punchRepeats = s.repeats; s.punchLeech = s.leech; s.punchLeechCap = s.leechCap; s.repeats = 1; s.leechCap = 0
"""),
("""	s.cost = maxi(0, s.cost)
	return s""","""	s.cost = maxi(0, s.cost)
	if T(c.get("replayTax")) and in_combat(): s.cost += c["replayTax"]; s["replayTax"] = c["replayTax"]   # erneut gezogen
	return s"""),
])
patch('04_play.gd',[
("""					if h.get("spec") == "acolyte": amount += JS.flr(nz(h, "corruption") / 20.0)""",
 """					if h.get("spec") == "acolyte": amount += JS.flr(nz(h, "corruption") / 25.0)"""),
("""		if not T(c.get("tmp")): float_text(h, "Once per fight", "status-f")
	if not h["dead"]:""","""		if not T(c.get("tmp")): float_text(h, "Once per fight", "status-f")
	if not T(h.get("turnPlayed")): h["turnPlayed"] = {}
	h["turnPlayed"][str(c["id"])] = nz(h["turnPlayed"], str(c["id"])) + 1; c["replayTax"] = 0
	if not h["dead"]:"""),
])
print('02/04 ok')
