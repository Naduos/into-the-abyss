# Night Hag (dreamFirst): erst Dream, dann Reality Distortion mit dem aktuellen Dream, dann Treffer. 4 Varianten, mit/ohne Dream Eater, Koop-Hash.
import asyncio, sys, json
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
JS = r"""
async () => {
  const h = S.heroes.eldritch, e = S.enemies[0], out = [];
  let rec = null; const _dd = dealDamage; dealDamage = function(t, a){ if(rec && t.id === e.id && t.hp > 0 || rec && t.id === e.id) rec.hit.push(a); return _dd.apply(this, arguments); };
  const _nm = nightmare; nightmare = function(t){ if(rec && t.id === e.id) rec.nm++; return _nm.apply(this, arguments); };
  const VV = [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]];
  const bonus = (n, de) => { const r = de ? 2 : 1; return n >= 9*r ? 12 : n >= 6*r ? 9 : n >= 3*r ? 6 : 0; };
  for(const de of [0, 1]){
    if(de) h.status.dreameater = 1; else delete h.status.dreameater;
    for(const [lab, v] of VV) for(const d0 of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 17, 18]){
      const c = {...newCard('nighthag'), ...v, gems:[]}; h.hand.push(c); h.energy = 10; e.hp = e.maxHp = 5000; e.status = {}; if(d0) e.status.dream = d0;
      const st = stats(c), cap = de ? 20 : 10, after = d0 + st.dream, nmFirst = after >= cap, dEff = nmFirst ? 0 : after;
      const exp = st.dmg + bonus(dEff, de), expRdNm = !nmFirst && dEff >= 9 * (de ? 2 : 1);
      rec = {hit:[], nm:0}; await simulatePlay('eldritch', c.id, e.id, 5);
      // simulatePlay setzt S zurueck; die Hooks laufen aber auf dem Klon -> rec zaehlt dort
      const ok = rec.hit.length === 1 && rec.hit[0] === exp && rec.nm === (nmFirst ? 1 : 0) + (expRdNm ? 1 : 0);
      out.push({de, lab, d0, add: st.dream, dmg: st.dmg, exp, got: rec.hit[0], nm: rec.nm, expNm: (nmFirst ? 1 : 0) + (expRdNm ? 1 : 0), ok});
      h.hand = h.hand.filter(x => x !== c);
    }
  }
  dealDamage = _dd; nightmare = _nm; delete h.status.dreameater; rec = null;
  // Texte
  const txt = {}; for(const [lab, v] of VV){ const c = {...newCard('nighthag'), ...v, gems:[]}; txt[lab] = cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
  return {out, txt, kw: cardKeywords ? 1 : 0};
}
"""
async def main():
  async with async_playwright() as p:
    b, pg, errs = await r40.boot(p, party=['eldritch'], seed=21, specs={'eldritch':'dreamweaver'})
    r = await pg.evaluate(JS)
    bad = [x for x in r['out'] if not x['ok']]
    print('Fälle', len(r['out']), 'Fehler', len(bad)); print(json.dumps(bad[:8])); print(json.dumps(r['txt'], indent=1))
    for x in r['out']:
      if x['d0'] in (1,7,8) and x['lab'] in ('N','U'): print(x)
    # Koop-Hash: zwei Laeufe gleiche Eingabe -> gleicher stateHash
    hs = []
    for i in range(2):
      await pg.evaluate("""async () => { const h = S.heroes.eldritch, e = S.enemies[0]; h.hand.push({...newCard('nighthag'), id:'nh_t'}); h.energy = 3; e.status = {dream:7}; e.hp = e.maxHp = 500; }""")
      hs.append(await pg.evaluate("""async () => { const h = S.heroes.eldritch, e = S.enemies[0]; const i = h.hand.findIndex(c => c.id === 'nh_t'); await playCard(h, i, e); return [e.hp, e.status.dream || 0, stateHash()]; }"""))
    print('Echtlauf (Ziel 7 Dream, 500 HP):', hs)
    print('errs', errs[:3])
    await b.close()
asyncio.run(main())
