"""Knockout Punch: Buff-Karte (verschwindet nach dem Ausspielen für den Kampf);
der Fury-Schlag nutzt die Edelsteine der Karte (Schaden, Treffer, Status, Blitz)."""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
def rep(a, b, c=1):
    global s
    assert s.count(a) == c, (s.count(a), a[:80])
    s = s.replace(a, b)

rep("knockout:    {name:'Knockout Punch',  rarity:'legendary', spec:'knockout', basic:true, cost:0, type:'skill', punchCard:true,",
    "knockout:    {name:'Knockout Punch',  rarity:'legendary', spec:'knockout', basic:true, cost:0, type:'buff', punchCard:true,")
punch_old = """  if(d.punchCard){                                                      // Knockout Punch: Werte gelten für den Schlag, nicht fürs Ausspielen
    s.punchDmg = s.dmg; s.punchHits = s.hits;
    s.punchFx = {poison:s.poison, burn:s.burn, weak:s.weak, vuln:s.vuln, ice:s.ice};
    s.dmg = 0; s.hits = 1; s.aoe = false; s.random = false; s.crit = false; s.poison = s.burn = s.weak = s.vuln = s.ice = 0;
  }
"""
rep(punch_old, "")
rep("""  s.cost = Math.max(0, s.cost);
  return s;
}
const needsTarget""", """  if(d.punchCard){                                                      // Knockout Punch: Werte (inkl. Edelsteine) gelten für den Fury-Schlag, nicht fürs Ausspielen
    s.punchDmg = s.dmg; s.punchHits = s.hits; s.punchRange = s.bonusRange;
    s.punchFx = {poison:s.poison, burn:s.burn, weak:s.weak, vuln:s.vuln, ice:s.ice};
    s.dmg = 0; s.hits = 1; s.aoe = false; s.random = false; s.crit = false; s.poison = s.burn = s.weak = s.vuln = s.ice = 0;
    s.bonusRange = 0; s.extra = 0; s.leech = 0; s.dmgMin = s.dmgMax = 0;
  }
  s.cost = Math.max(0, s.cost);
  return s;
}
const needsTarget""")
rep("""      let amount = s.punchDmg + (h.status.training || 0) + (h.status.might || 0);""",
    """      let amount = s.punchDmg + (h.status.training || 0) + (h.status.might || 0);
      if(s.punchRange) amount += h.status.maxRange ? s.punchRange : rand(0, s.punchRange);   // Blitz-Edelstein""")
rep("""    L.push(`<b class="crit">Knockout Punch:</b> <b>${s.punchDmg}</b> damage${s.punchHits > 1 ? ` ×${s.punchHits}` : ''} to the strongest enemy.`);""",
    """    L.push(`<b class="crit">Knockout Punch:</b> <b>${s.punchDmg}${s.punchRange ? `–${s.punchDmg + s.punchRange}` : ''}</b> damage${s.punchHits > 1 ? ` ×${s.punchHits}` : ''} to the strongest enemy.`);""")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
