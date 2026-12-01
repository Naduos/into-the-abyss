B='/home/claude/abyss/core/parts/'
def patch(fn, pairs):
    p=B+fn; s=open(p).read()
    for a,b in pairs:
        n=s.count(a); assert n==1,(fn,n,a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)

# ---------- 05_turns ----------
patch('05_turns.gd',[
("""func kill_enemy(e: Dictionary) -> void:
""","""func kill_enemy(e: Dictionary) -> void:
	if S.get("affix") == "restlessDead" and T(S.get("restless")) and not S["restless"]["enemy"] and not T(e.get("minion")) and not e["dead"]:
		S["restless"]["enemy"] = true; e["hp"] = maxi(1, JS.rnd(e["maxHp"] * 0.3)); float_text(e, "Rises again!", "heal-f"); update_unit(e); return
"""),
("""	if e["key"] != "boss": return
	var pct""","""	var pk: String = "khepri" if e["key"] == "b_khepri" else e["key"]
	if not D["BOSS_PHASES"].has(pk): return
	var pct"""),
("""		var ph: Dictionary = D["BOSS"]["phases"][str(e["phase"])]""","""		var ph: Dictionary = D["BOSS_PHASES"][pk][str(e["phase"])]"""),
("""		if e["phase"] == 2:
			apply_status(e, "strength", 3); await sleep(250)
			var k := 0
			while k < 2 and alive().size() < 5:
				await summon_minion(e, "imp"); k += 1
		if e["phase"] == 3:
			gain_block(e, JS.rnd(30 * e["mult"])); e["passive"]["lifesteal"] = 1""","""		await boss_phase_enter(pk, e["phase"], e)"""),
("""		h["killBonus"] = false; h["lastType"] = null; h["turnPlays"] = 0; h["kinshipGot"] = 0; h["mindStun"] = false
""","""		h["killBonus"] = false; h["lastType"] = null; h["turnPlays"] = 0; h["kinshipGot"] = 0; h["mindStun"] = false
		h["turnPlayed"] = {}
		for c in h["hand"] + h["draw"] + h["discard"]: c["replayTax"] = 0
"""),
("""	pick_local_hero(true)
	refresh_ui()
	await banner("Your Turn\"""","""	pick_local_hero(true)
	refresh_ui()
	await affix_round_start()
	if all_heroes_dead(): await sleep(400); defeat(); return
	if alive().is_empty(): S["phase"] = "won"; await sleep(400); await victory(); return
	await banner("Your Turn\""""),
("""	var keep := {"turn": e.get("turn"), "lastMove": e.get("lastMove"), "lastName": e.get("lastName")}""",
 """	var keep := {"turn": e.get("turn"), "lastMove": e.get("lastMove"), "lastName": e.get("lastName"), "cds": e["cds"].duplicate() if T(e.get("cds")) else e.get("cds")}"""),
])
# enemy_action komplett ersetzen
p=B+'05_turns.gd'; s=open(p).read()
i=s.index("func enemy_action(e: Dictionary) -> void:"); j=s.index("func summon_minion(")
s=s[:i]+'''func enemy_action(e: Dictionary) -> void:
	var it: Dictionary = e["intent"]
	e["status"].erase("etaunt"); e["status"].erase("bulwark")
	if T(e.get("burrowed")): e["status"].erase("intangible"); e["burrowed"] = false; update_unit(e)
	if T(it.get("needsAegis")) and not T(e["status"].get("aegis")):
		float_text(e, "Staggered!", "crit-f"); apply_status(e, "vulnerable", 2); await sleep(500); return
	if T(it.get("aegis")):
		e["status"]["aegis"] = it["aegis"]; float_text(e, "Aegis %d" % it["aegis"], "blk"); retrigger(e, "shield"); update_unit(e); await sleep(300)
	if T(it.get("cleanse")):
		var ndb := func(o): 
			var sm := 0
			for k in ENEMY_DEBUFFS: sm += nz(o["status"], k)
			return sm
		var lst := alive()
		JS.jsort(lst, func(a, b): return ndb.call(b) - ndb.call(a))
		var w = lst[0] if lst.size() else null
		if w != null and ndb.call(w):
			for k in ENEMY_DEBUFFS: w["status"].erase(k)
			w["frozen"] = false; float_text(w, "Cleansed!", "heal-f"); update_unit(w); await sleep(250)
	if T(it.get("healAllies")):
		for o in alive():
			if not is_same(o, e): heal(o, it["healAllies"])
		heal(e, JS.rnd(it["healAllies"] / 2.0)); await sleep(250)
	if T(it.get("healLow")):
		var lst := alive()
		JS.jsort(lst, func(a, b): return float(a["hp"]) / a["maxHp"] - float(b["hp"]) / b["maxHp"])
		if lst.size(): heal(lst[0], it["healLow"])
		await sleep(200)
	if T(it.get("healSelf")): heal(e, it["healSelf"])
	if T(it.get("rallyStr")):
		for o in alive():
			if not is_same(o, e) or alive().size() == 1: apply_status(o, "strength", it["rallyStr"])
		float_text(e, "Rally!", "status-f"); await sleep(250)
	if T(it.get("protect")):
		var allies := alive().filter(func(o): return not is_same(o, e))
		var lst: Array = allies if allies.size() else [e]
		JS.jsort(lst, func(a, b): return float(a["hp"]) / a["maxHp"] - float(b["hp"]) / b["maxHp"])
		gain_block(lst[0], it["protect"]); await sleep(200)
	if T(it.get("blockAllies")):
		for o in alive(): gain_block(o, it["blockAllies"])
		await sleep(200)
	if T(it.get("block")): gain_block(e, it["block"])
	if T(it.get("taunt")) and not T(it.get("dmg")): e["status"]["etaunt"] = 1; float_text(e, "Taunt!", "dmg"); retrigger(e, "shield"); update_unit(e)
	if T(it.get("bulwark")): e["status"]["bulwark"] = it["bulwark"]; float_text(e, "Bulwark %d%%" % it["bulwark"], "blk"); update_unit(e)
	if T(it.get("armorUp")): e["passive"]["armor"] = nz(e["passive"], "armor") + it["armorUp"]; float_text(e, "Harden!", "blk"); update_unit(e)
	if T(it.get("thornsUp")): e["passive"]["thorns"] = nz(e["passive"], "thorns") + it["thornsUp"]; float_text(e, "+Thorns", "status-f"); update_unit(e)
	if T(it.get("burrow")): e["status"]["intangible"] = 1; e["burrowed"] = true; float_text(e, "Burrows!", "status-f"); update_unit(e)
	if T(it.get("strength")) and not T(it.get("dmg")): apply_status(e, "strength", it["strength"])
	if T(it.get("summon")): await summon_minion(e, it["summon"])
	var hit_set := []
	if T(it.get("dmg")):
		for k in orv(it, "hits", 1):
			retrigger(e, "lunge")
			await sleep(130)
			var total := 0
			for pr in atk_targets(e, it):
				var h: Dictionary = pr[0]
				var m: float = pr[1]
				if h["dead"]: continue
				if T(h["status"].get("invis")) and living().any(func(o): return not is_same(o, h)):
					float_text(h, "Evaded", "blk"); continue
				var v := _attack_value(e, it["dmg"])
				if m != 1.0: v = maxi(1, JS.rnd(v * m))
				if T(h["status"].get("invis")): v = JS.flr(v * 0.5)
				total += deal_damage(h, v)
				if not JS.has(hit_set, h): hit_set.append(h)
				gain_fury(h, 1)
				if e["dead"]: continue
				var hs: Dictionary = h["status"]
				if T(hs.get("thorns")): deal_damage(e, hs["thorns"])
				if T(hs.get("staticArmor")): deal_damage(e, hs["staticArmor"] if T(hs.get("maxRange")) else rand(1, hs["staticArmor"]))
				if e["hp"] <= 0: kill_enemy(e); continue
				if T(hs.get("flameArmor")): apply_status(e, "burn", hs["flameArmor"])
				if T(hs.get("frostArmor")): apply_status(e, "ice", hs["frostArmor"])
			if e["dead"]: check_hero_deaths(); return
			if ((T(e.get("passive")) and T(e["passive"].get("lifesteal"))) or T(it.get("leech"))) and total > 0: await sleep(120); heal(e, total)
			check_hero_deaths()
			if all_heroes_dead(): return
			if nz(it, "hits") > 1: await sleep(220)
		if T(it.get("strength")): await sleep(150); apply_status(e, "strength", it["strength"])
		if T(it.get("taunt")): e["status"]["etaunt"] = 1; float_text(e, "Taunt!", "dmg"); update_unit(e)
	elif T(it.get("poison")) or T(it.get("burn")) or T(it.get("brittle")) or T(it.get("weak")) or T(it.get("drain")):
		for pr in atk_targets(e, it):
			if not JS.has(hit_set, pr[0]): hit_set.append(pr[0])
	var targets := hit_set.filter(func(h): return not h["dead"])
	for k in ["poison", "burn", "brittle", "weak"]:
		if T(it.get(k)) and targets.size():
			await sleep(120)
			for h in targets: apply_status(h, k, it[k])
	if T(it.get("drain")) and targets.size():
		for h in targets: apply_status(h, "drained", it["drain"])
	if T(it.get("hex")):
		for h in living():
			for k in it["hex"]: h["discard"].append(new_card("hex"))
			float_text(h, "+%d Hex" % it["hex"], "status-f")
		render_hand()

'''+s[j:]
open(p,'w').write(s)
print('05 ok')
