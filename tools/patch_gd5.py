B='/home/claude/abyss/core/parts/'
p=B+'08_ai.gd'; s=open(p).read()
def rep(a,b):
    global s
    n=s.count(a); assert n==1,(n,a[:80]); s=s.replace(a,b)
# Bosse neu (Angriffsarten)
i=s.index('\t\t"boss":'); j=s.index('\t\t"smith":')
s=s[:i]+'''		"boss":                                                # Malgrath (Ewige Nacht)
			if e["phase"] == 1: return [{"atk": "front", "dmg": 15, "name": "Sovereign's Edge"}, {"atk": "normal", "dmg": 10, "brittle": 1, "name": "Dread Command"}, {"block": 20, "strength": 2, "name": "Iron Will"}][(t - 1) % 3]
			if e["phase"] == 2:
				var imps := alive().filter(func(m): return m["key"] == "imp").size()
				if imps < 2 and t % 3 == 1: return {"summon": "imp", "block": 12, "name": "Call the Shadows"}
				return {"atk": "aoe", "dmg": 6, "hits": 2, "burn": 2, "name": "Hellfire"} if t % 2 == 0 else {"atk": "pierce", "dmg": 15, "name": "Molten Cleave"}
			return {"block": 25, "strength": 3, "name": "Gathering Doom (Cataclysm next!)"} if t % 2 == 1 else {"atk": "aoe", "dmg": 19, "name": "Cataclysm"}
		"aegis":                                               # Vaelor (Gipfel)
			var low: bool = e["hp"] < e["maxHp"] / 2.0
			if t % 3 == 1: return {"aegis": 24 if low else 18, "atk": "normal", "dmg": 8, "name": "Raise Aegis"}
			if t % 3 == 2: return {"atk": "pierce", "dmg": 30 if low else 24, "needsAegis": true, "name": "Annihilation Beam"}
			return {"atk": "front", "dmg": 10, "hits": 2, "brittle": 1, "name": "Shield Bash"}
		"wolfform":                                            # Morrgan (Wald)
			match e.get("form", "wolf") if T(e.get("form")) else "wolf":
				"bear": return {"atk": "front", "dmg": 12, "block": 14, "name": "Maul"}
				"serpent": return {"atk": "splash", "dmg": 5, "poison": 3, "weak": 1, "name": "Venom Fang"}
				"hawk": return {"atk": "normal", "dmg": 6, "hits": 2, "brittle": 1, "name": "Diving Talons"}
				_: return {"atk": "back", "dmg": 4, "hits": 3, "name": "Flanking Pounce"}
		"b_khepri":                                            # Khepri (Wüste)
			if e["phase"] == 1: return [{"atk": "pierce", "dmg": 16, "name": "Solar Beam"}, {"atk": "aoe", "dmg": 7, "burn": 2, "name": "Sun Flare"}, {"block": 22, "name": "Golden Shell"}][(t - 1) % 3]
			if e["phase"] == 2: return [{"burrow": 1, "summon": "scarab", "block": 10, "name": "Sand Tomb"}, {"atk": "aoe", "dmg": 7, "weak": 1, "name": "Quicksand"}, {"atk": "front", "dmg": 20, "name": "Emerge"}][(t - 1) % 3]
			return {"atk": "aoe", "dmg": 11, "burn": 2, "name": "Eclipse"} if t % 2 else {"atk": "front", "dmg": 24, "leech": 1, "name": "Devour the Sun"}
		# ---- Biome ----
		"move": return move_ai(e)
		"grunt", "imp", "bones":
			if e.get("lastMove") == "block" or rng() < e["atkChance"]: return {"atk": "normal", "dmg": rand(e["atk"][0], e["atk"][1]), "name": "Attack"}
			return {"block": rand(e["blk"][0], e["blk"][1]), "name": "Defend"}
		"b_burrower": return {"burrow": 1, "block": 6, "name": "Burrow"} if t % 2 else {"atk": "back", "dmg": 13, "name": "Ambush"}
		"el_thornwood": return [{"atk": "front", "dmg": 16, "name": "Root Smash"}, {"atk": "aoe", "dmg": 6, "name": "Thorn Barrage"}, {"block": 18, "thornsUp": 1, "name": "Barkskin"}][(t - 1) % 3]
		"el_bloodbloom":
			var sp := alive().filter(func(m): return T(m.get("minion"))).size()
			if t % 4 == 1 and sp < 2 and alive().size() < 5: return {"summon": "sprout", "block": 8, "name": "Royal Seedling"}
			if alive().any(func(o): return o["hp"] < o["maxHp"] * 0.7) and t % 2 == 0: return {"healAllies": 10, "name": "Royal Nectar"}
			return {"atk": "splash", "dmg": 9, "poison": 2, "name": "Pollen Burst"} if t % 3 else {"atk": "aoe", "dmg": 5, "name": "Petal Storm"}
		"el_b_briarblade": return {"atk": "pierce", "dmg": 10, "name": "Thorn Lunge"} if t % 2 else {"atk": "front", "dmg": 13, "name": "Cross Cut"}
		"el_b_thornblade": return {"atk": "aoe", "dmg": 5, "name": "Whirling Thorns"} if t % 2 else {"atk": "back", "dmg": 11, "name": "Backstab"}
		"el_bramblegolem": return [{"atk": "front", "dmg": 14, "taunt": 1, "name": "Thorn Hug"}, {"atk": "splash", "dmg": 8, "name": "Bramble Burst"}, {"healSelf": 12, "block": 8, "name": "Regrowth"}][(t - 1) % 3]
		"el_vampirelord":
			if t % 4 == 3 and alive().size() < 5: return {"summon": "nightbat", "block": 10, "name": "Bat Swarm"}
			return {"atk": "normal", "dmg": 13, "name": "Drain Bite"} if t % 2 else {"atk": "aoe", "dmg": 4, "hits": 3, "name": "Blood Feast"}
		"el_lichking": return [{"hex": 2, "block": 9, "name": "Curse of Ages"}, {"atk": "back", "dmg": 15, "name": "Soul Spear"}, {"atk": "aoe", "dmg": 7, "weak": 1, "name": "Frost Nova"}][(t - 1) % 3]
		"el_necromancer":
			var mn := alive().filter(func(o): return T(o.get("minion"))).size()
			if mn < 2 and alive().size() < 5: return {"summon": "bones", "block": 8, "name": "Raise Dead"}
			return {"healAllies": 10, "atk": "normal", "dmg": 7, "name": "Dark Mending"} if t % 2 else {"atk": "splash", "dmg": 7, "weak": 1, "name": "Soul Drain"}
		"el_phantomduel": return {"atk": "pierce", "dmg": 15, "name": "Lunge"} if t % 2 else {"atk": "normal", "dmg": 5, "hits": 3, "name": "Flurry"}
		"el_juggernaut": return [{"atk": "front", "dmg": 18, "name": "Steamroll"}, {"block": 14, "atk": "normal", "dmg": 7, "name": "Grind"}, {"atk": "pierce", "dmg": 10, "brittle": 1, "name": "Piston Punch"}][t % 3]
		"el_granitetitan": return [{"atk": "aoe", "dmg": 7, "name": "Earthquake"}, {"atk": "front", "dmg": 16, "name": "Titan Fist"}, {"block": 16, "bulwark": 30, "name": "Stone Skin"}][(t - 1) % 3]
		"el_dwarfthane":
			if t % 4 == 1 and alive().size() < 5: return {"summon": "pebble", "rallyStr": 1, "name": "War Horn"}
			return {"atk": "front", "dmg": 15, "name": "Hammerfall"} if t % 2 else {"atk": "pierce", "dmg": 11, "blockAllies": 6, "name": "Shield Throw"}
		"el_runeshaman": return {"atk": "aoe", "dmg": 6, "hits": 4, "name": "Lightning Storm!"} if t % 3 == 0 else {"block": 10, "strength": 1, "atk": "normal", "dmg": 6, "name": "Gather Storm (%d/2)" % (t % 3)}
		"el_colossalworm": return [{"burrow": 1, "block": 10, "name": "Burrow"}, {"atk": "aoe", "dmg": 9, "name": "Erupt"}, {"atk": "front", "dmg": 17, "leech": 1, "name": "Devour"}][(t - 1) % 3]
		"el_scarabqueen":
			if t % 3 == 1 and alive().size() < 5: return {"summon": "scarab", "block": 10, "name": "Hatch Brood"}
			return {"atk": "splash", "dmg": 9, "poison": 2, "name": "Acid Spray"} if t % 3 == 2 else {"block": 14, "rallyStr": 1, "atk": "normal", "dmg": 8, "name": "Royal Mandible"}
		"el_cactuswarlord": return [{"atk": "aoe", "dmg": 6, "name": "Whirling Scimitars"}, {"atk": "pierce", "dmg": 12, "name": "Spine Lance"}, {"atk": "front", "dmg": 7, "hits": 2, "name": "Desert Fury"}][(t - 1) % 3]
		"el_miragedjinn": return [{"atk": "aoe", "dmg": 7, "name": "Sand Blast"}, {"atk": "back", "dmg": 13, "name": "Mirage Strike"}, {"weak": 1, "brittle": 1, "block": 8, "name": "Sandstorm Curse"}][(t - 1) % 3]
'''+s[j:]
s+='''
## Boss-Phasen (BOSS_PHASES in der HTML)
func boss_phase_enter(pk: String, phase: int, e: Dictionary) -> void:
	if pk == "boss" and phase == 2:
		apply_status(e, "strength", 3); await sleep(250)
		var k := 0
		while k < 2 and alive().size() < 5: await summon_minion(e, "imp"); k += 1
	elif pk == "boss" and phase == 3:
		gain_block(e, JS.rnd(30 * e["mult"])); e["passive"]["lifesteal"] = 1
	elif pk == "khepri" and phase == 2:
		var k := 0
		while k < 2 and alive().size() < 5: await summon_minion(e, "scarab"); k += 1
	elif pk == "khepri" and phase == 3:
		apply_status(e, "strength", 3); e["passive"]["lifesteal"] = 1
'''
open(p,'w').write(s)
print('08 ok')
