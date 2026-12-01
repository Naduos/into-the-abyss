"""Acolyte: neue Karten, die zusätzlich Sanity kosten (sanityCost)."""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
def rep(a, b, c=1):
    global s
    assert s.count(a) == c, (s.count(a), a[:90])
    s = s.replace(a, b)

rep("""  awakening:   {name:'The Great Awakening',rarity:'legendary', spec:'acolyte', cost:4, type:'attack', dmg:8, aoe:true, corrupt:5,""",
"""  // ---- Acolyte: Karten, die Sanity kosten (billig an Energie, dafür Risiko: Sanity 0 = Corrupted Mind) ----
  madoffering: {name:'Mad Offering',    rarity:'common', spec:'acolyte', cost:0, sanityCost:5, type:'skill', energy:2, corrupt:1,
    tiers:[[25, {draw:1}, '+1 card'], [100, {energy:1}, '+1 Energy']], art:()=>SVG.voideye},
  frenziedrend:{name:'Frenzied Rend',   rarity:'common', spec:'acolyte', cost:1, sanityCost:4, type:'attack', dmg:9, corrupt:1,
    tiers:[[10, {dmg:2}, '+2 damage'], [50, {hits:1}, '+1 hit'], [100, {dmg:4}, '+4 damage']], art:()=>SVG.tentacle},
  unravel:     {name:'Unraveling Mind', rarity:'uncommon', spec:'acolyte', cost:0, sanityCost:6, type:'block', blockAll:6, corrupt:1,
    tiers:[[25, {blockAll:2}, '+2 Block for ALL'], [100, {blockAll:4}, '+4 Block for ALL']], art:()=>SVG.dreammoon},
  glimpse:     {name:'Glimpse Beyond the Veil',rarity:'rare', spec:'acolyte', cost:1, sanityCost:8, type:'skill', draw:2, weakAll:1, corrupt:3,
    tiers:[[50, {vulnAll:1}, '+1 Vulnerable to ALL'], [100, {energy:2}, '+2 Energy']], art:()=>SVG.nightmare},
  ecstasy:     {name:'Abyssal Ecstasy', rarity:'epic', spec:'acolyte', cost:2, sanityCost:12, type:'attack', dmg:7, hits:2, aoe:true, corrupt:3,
    tiers:[[50, {dmg:3}, '+3 damage'], [100, {hits:1}, '+1 hit']], art:()=>SVG.nightmare},
  awakening:   {name:'The Great Awakening',rarity:'legendary', spec:'acolyte', cost:4, type:'attack', dmg:8, aoe:true, corrupt:5,""")
# Werte
rep("corrupt:d.corrupt||0, sanity:d.sanity||0,", "corrupt:d.corrupt||0, sanity:d.sanity||0, sanityCost:d.sanityCost||0,")
rep("""const needsTarget = s =>""", """const sanityOf = h => h.sanity ?? SANITY_MAX;
const lacksSanity = (h, s) => s.sanityCost > 0 && s.sanityCost > sanityOf(h);   // Acolyte: zu wenig Sanity für die Karte
const needsTarget = s =>""")
# Spielbarkeit überall prüfen
rep("""      if(CARDS[c.key].unplayable || s.cost > h.energy || s.depthCost > (h.status.depth || 0)) return;""",
    """      if(CARDS[c.key].unplayable || s.cost > h.energy || s.depthCost > (h.status.depth || 0) || lacksSanity(h, s)) return;""")
rep("""    if(CARDS[c.key].unplayable || stats(c).cost > h.energy || stats(c).depthCost > (h.status.depth || 0)) el.classList.add('unplayable');""",
    """    if(CARDS[c.key].unplayable || stats(c).cost > h.energy || stats(c).depthCost > (h.status.depth || 0) || lacksSanity(h, stats(c))) el.classList.add('unplayable');""")
rep("""  if(d.unplayable || s.cost > h.energy || s.depthCost > (h.status.depth || 0)){
    retrigger($('#hand').children[i], 'nope');""", """  if(d.unplayable || s.cost > h.energy || s.depthCost > (h.status.depth || 0) || lacksSanity(h, s)){
    retrigger($('#hand').children[i], 'nope');
    if(lacksSanity(h, s)) toast(`Not enough Sanity (${sanityOf(h)}/${s.sanityCost})`);""")
rep("""  if(d.unplayable || st.cost > h.energy) return;           // Klick zeigt dann "nope\"""",
    """  if(d.unplayable || st.cost > h.energy || lacksSanity(h, st)) return;           // Klick zeigt dann "nope\"""")
# Bezahlen beim Ausspielen
rep("""  h.energy -= s.cost; updateUnit(h);
  await sleep(160);""", """  h.energy -= s.cost;
  if(s.sanityCost){ h.sanity = Math.max(0, sanityOf(h) - s.sanityCost); floatText(h, `-${s.sanityCost} Sanity`, 'status-f'); }
  updateUnit(h);
  await sleep(160);""")
# Beschreibung + Abzeichen
rep("""  if(s.sanity) L.push(`Restore <b>${s.sanity}</b> Sanity.`);""",
    """  if(s.sanity) L.push(`Restore <b>${s.sanity}</b> Sanity.`);
  if(s.sanityCost) L.unshift(`<span class="sancostl">Costs <b>${s.sanityCost}</b> Sanity.</span>`);""")
rep("""  el.innerHTML = `<div class="cost ${s.cost < d.cost ? 'down' : s.cost > d.cost ? 'more' : ''}">${s.cost}</div>""",
    """  el.innerHTML = `<div class="cost ${s.cost < d.cost ? 'down' : s.cost > d.cost ? 'more' : ''}">${s.cost}</div>${s.sanityCost ? `<div class="sancost" title="Sanity cost">${s.sanityCost}</div>` : ''}""")
rep(".card.curse .cost{display:none}", """.card.curse .cost{display:none}
.card .sancost{position:absolute;top:24px;left:-10px;width:28px;height:28px;border-radius:50%;z-index:2;display:grid;place-items:center;
  font:800 13px/1 Inter,sans-serif;color:#fff;background:radial-gradient(circle at 35% 30%,#d8b4ff,#8a4ad0 45%,#3a1a6a 80%);border:2px solid #1a0a2a;box-shadow:0 2px 6px #000;text-shadow:0 1px 2px #000}
.sancostl{color:#c8a4ff}""")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
