"""Neue Link-Karten (Cross Stitch, Balanced Weave, Barbed Knot, Loom of Souls): Kanten vor/nach dem Ausspielen zaehlen, N/U/F/FU, Gems, Limit 3, Grenzfaelle.
Ausgabe /tmp/chainweaver/links_play.json (Rohdaten), Zusammenfassung auf stdout."""
import asyncio, json, sys
from cwlib import *
from cwj import HELP
JS = r"""async (cfg) => {
  const out = []; const sb = S.heroes.soulbinder;
  const VAR = [['N', {}], ['U', {upgraded:true}], ['F', {foil:true}], ['FU', {foil:true, upgraded:true}]];
  const SETUP = (extra) => { T.clean(); for(const h of heroList()){ h.hand.length = 0; h.status.cwWoven && delete h.status.cwWoven; h.energy = 10; h.hp = h.maxHp; h.dead = false; }
    for(const e of S.enemies){ e.hp = e.maxHp; e.block = 0; }
    const f = {knight:['smite', 'shieldfaith', 'blessedarmor'], mage:['embershot', 'efrostarmor', 'sparkinit'], ranger:['de_steadyshot', 'ar_crouch', 'de_spotglass'], soulbinder:['sb_soullash', 'sb_spiritveil']};
    for(const hid in f) for(const k of f[hid]) T.put(hid, k);
    S.active = 'soulbinder'; };
  const typeOf = id => { const l = cwSbLoc(id); const c = l && l.h[l.p].find(x => x.id === id); return c ? CARDS[c.key].type : '?'; };
  const heroOf = id => { const l = cwSbLoc(id); return l ? l.h.id : '?'; };
  for(const k of cfg.keys) for(const [l, v] of VAR) for(const sc of cfg.scen){
    const errs = []; const oe = console.error; console.error = (...a) => { errs.push(a.join(' ').slice(0, 200)); };
    const rec = {key:k, v:l, sc:sc.name};
    try {
      SETUP(); if(sc.pre) eval(sc.pre);
      const c = {...newCard(k), ...v, gems:(sc.gems || []).map((g, i) => ({...g, id:i + 1}))}; sb.hand.push(c);
      const before = Object.keys(S.sb.edges); const st = stats(c); rec.cost = st.cost; rec.burstStat = st.cwBurst; rec.dmg = st.dmg; rec.block = st.block;
      const es0 = cwEssence(sb); const rngPrev = 0;
      await T.play('soulbinder', c, undefined, {});
      const nw = Object.values(S.sb.edges).filter(e => !before.includes(e.id));
      rec.newEdges = nw.length; rec.cards = nw.flatMap(e => [e.a, e.b]); rec.distinct = new Set(rec.cards).size;
      rec.edgeInfo = nw.map(e => `${heroOf(e.a)}:${typeOf(e.a)}+${heroOf(e.b)}:${typeOf(e.b)}:${e.src}:${e.pct}:b${e.burst || 0}:${e.state}`);
      rec.playedInEdge = nw.some(e => e.a === c.id || e.b === c.id);
      rec.maxK = Math.max(0, ...heroList().flatMap(h => h.hand).map(x => sbEdgesOf(x.id).length));
      
      rec.ess = cwEssence(sb) - es0; rec.loc = T.loc(c);
      rec.dupPairs = (() => { const s = new Set(); let d = 0; for(const e of Object.values(S.sb.edges)){ const kk = [e.a, e.b].sort().join('-'); if(s.has(kk)) d++; s.add(kk); } return d; })();
      if(sc.after) { rec.after = await eval('(async () => {' + sc.after + '})()'); }
    } catch(e){ rec.err = String(e) + ' ' + (e.stack || '').slice(0, 200); }
    console.error = oe; rec.errs = errs; out.push(rec);
  }
  return out; }"""
SCEN = [
  {'name':'plain'},
  {'name':'value+prot', 'gems':[{'type':'damage', 'tier':3}, {'type':'protection', 'tier':3}]},
  {'name':'res+anchor', 'gems':[{'type':'linkgem', 'tier':4}, {'type':'anchorgem', 'tier':4}]},
  {'name':'echo', 'gems':[{'type':'echogem', 'tier':4}]},
  {'name':'cuts+radius', 'gems':[{'type':'cuts', 'tier':4}, {'type':'radius', 'tier':3}]},
  {'name':'bolster+haste', 'gems':[{'type':'bolstergem', 'tier':3}, {'type':'haste', 'tier':5}]},
  {'name':'fewcards', 'pre':"for(const h of heroList()) h.hand.length = 0; T.put('knight', 'smite')"},
  {'name':'solo', 'pre':"for(const h of heroList()) if(h.id !== 'soulbinder') h.hand.length = 0; T.put('soulbinder', 'sb_soullash'); T.put('soulbinder', 'sb_spiritveil')"},
  {'name':'allhave2', 'pre':"{ const L = heroList().flatMap(h => h.hand); L.forEach((x, i) => { for(let j = 1; j <= 2; j++){ const y = L[(i + j) % L.length]; if(y !== x && !Object.values(S.sb.edges).some(e => (e.a === x.id && e.b === y.id) || (e.a === y.id && e.b === x.id)) && sbEdgesOf(x.id).length < 2 && sbEdgesOf(y.id).length < 2) sbAdd(x.id, y.id, 'soulbinder', 'auto', 50); } }); }"},
  {'name':'deadhero', 'pre':"S.heroes.mage.dead = true; S.heroes.mage.hp = 0"},
  {'name':'onlyattacks', 'pre':"for(const h of heroList()) h.hand.length = 0; for(const hid of ['knight','mage','ranger']) T.put(hid, 'smite')"},
]
async def main():
    keys = ['cw_crossstitch', 'cw_balancedweave', 'cw_barbedknot', 'cw_loomofsouls']
    async with async_playwright() as p:
        b, pg, errs = await boot(p)
        await pg.evaluate("window.T = undefined"); await pg.add_script_tag(content=HELP)
        r = await pg.evaluate(JS, {'keys':keys, 'scen':SCEN})
        json.dump(r, open('/tmp/chainweaver/links_play.json', 'w'), indent=0)
        print(len(r), 'Laeufe', 'JS-Fehler:', errs[:5])
        await b.close()
asyncio.run(main())
