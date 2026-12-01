B='/home/claude/abyss/core/parts/'
def patch(fn, pairs):
    p=B+fn; s=open(p).read()
    for a,b in pairs:
        n=s.count(a); assert n==1,(fn,n,a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
p=B+'07_classes.gd'; s=open(p).read()
i=s.index("func knockout_punch(h: Dictionary) -> void:"); j=s.index("func check_punch(h: Dictionary) -> void:")
s=s[:i]+'''const PUNCH_HP_PCT := 0.10
const PUNCH_HEAL := 0.35
const KO_BLOCK := 0.5
const KO_MAXHP := 60
func punch_targets() -> Array:                                     # meiste aktuelle HP zuerst
	var t := alive().filter(func(e): return not T(e["status"].get("intangible")))
	var lst: Array = (t if t.size() else alive()).duplicate()
	JS.jsort(lst, func(a, b): return b["hp"] - a["hp"])
	return lst
func punch_base(h: Dictionary, s: Dictionary) -> int:
	return s.punchDmg + st(h, "training") + st(h, "might") + JS.rnd(h["maxHp"] * PUNCH_HP_PCT)
func knockout_punch(h: Dictionary) -> void:
	var c = punch_card_of(h)
	if c == null or h["dead"]: return
	var s := stats(c)
	if punch_targets().is_empty(): return
	var prev_actor = S.get("actor"); S["actor"] = h
	var reach: int = st(h, "reach")
	var combo: int = st(h, "combo")
	var n_targets: int = 1 + reach + nz(s, "punchExtra")
	var hits: int = orv(s, "punchHits", 1) + combo
	var reps: int = maxi(1, nz(s, "punchRepeats"))
	h["status"].erase("reach"); h["status"].erase("combo")
	float_text(h, "KNOCKOUT!", "crit-f"); retrigger(h, "lunge")
	await banner("%s: Knockout Punch!" % h["name"], "", 700)
	var total := 0
	var leeched := 0
	var rr := 0
	while rr < reps and not h["dead"]:
		var lst := punch_targets().slice(0, n_targets)
		for t in lst:
			for k in hits:
				if t["dead"] or h["dead"]: break
				var amount: int = punch_base(h, s)
				if T(s.get("punchRange")): amount += s.punchRange if T(h["status"].get("maxRange")) else rand(0, s.punchRange)
				if T(h["status"].get("power")): amount += h["status"]["power"] * POWER_DMG; h["status"].erase("power")
				amount += cash_owed(h, t)
				if T(t["status"].get("mark")): amount = JS.rnd(amount * (1 + t["status"]["mark"] / 100.0))
				if T(h["status"].get("weak")): amount = JS.flr(amount * WEAK_MULT)
				var dealt := deal_damage(t, amount)
				total += dealt
				if T(s.get("punchLeech")) and dealt > 0 and leeched < s.punchLeechCap:
					var x: int = mini(s.punchLeech, s.punchLeechCap - leeched)
					leeched += x; heal(h, x)
				if t["hp"] <= 0: kill_enemy(t)
				else:
					for k2 in ["poison", "burn", "weak", "vuln"]:
						var v = s.punchFx[k2]
						if T(v): apply_status(t, "vulnerable" if k2 == "vuln" else k2, v)
				if not t["dead"] and T(s.punchFx["ice"]): apply_status(t, "ice", s.punchFx["ice"])
				await sleep(260)
		rr += 1
	if total > 0: heal(h, JS.flr(total * PUNCH_HEAL))
	if not h["dead"]: h["maxHp"] += 1; h["hp"] += 1; float_text(h, "+1 Max HP", "heal-f")
	S["actor"] = prev_actor
	update_unit(h)
	for e in S["enemies"].duplicate():
		if T(e.get("boss")) and not e["dead"]: await check_boss_phase(e)
'''+s[j:]
open(p,'w').write(s)
patch('07_classes.gd',[
("""	var before := corrupt_stage(h)
	h["corruption"] = mini(100, nz(h, "corruption") + n)""","""	var before := corrupt_stage(h)
	var over := maxi(0, nz(h, "corruption") + n - 100)
	h["corruption"] = mini(100, nz(h, "corruption") + n)
	if over and h.get("spec") == "acolyte": h["sanity"] = maxi(0, sanity_of(h) - over); float_text(h, "-%d Sanity" % over, "status-f")"""),
("""		h["sanity"] = SANITY_MAX; h["mindStun"] = true; h["turnDone"] = true
""","""		h["sanity"] = SANITY_MAX; h["mindStun"] = true; h["turnDone"] = true; h["energy"] = 0
"""),
])
print('07 ok')
