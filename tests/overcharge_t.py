# Overcharge (Knockout Champion): Buff bleibt, bis der Counter Punch bei 10 Fury ausloesen wuerde; dann Schlag 1 Runde verzoegert (Bonus +10 %/Fury ueber 10), Buff verbraucht. 4 Varianten.
import asyncio, sys, json
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
JS = r"""
async () => {
  const h = S.heroes.knockout, out = [];
  const E = () => S.enemies.filter(e => !e.dead), tot = () => E().reduce((a, e) => a + e.hp, 0);
  const VV = [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]];
  const ck = (n, ok, x) => out.push({n, ok:!!ok, x});
  for(const [lab, v] of VV){
    h.status.fury = 0; h.energy = 10; h.koOver = false; h.koOverD = false; h.koDelayR = null; for(const e of E()){ e.hp = e.maxHp = 9999; e.block = 0; }
    const c = {...newCard('ko_overcharge'), ...v, gems:[]}; h.hand.push(c); h.deck.push(c);
    const f0 = h.status.fury || 0; await playCard(h, h.hand.indexOf(c), null); await sleep(100);
    const gained = (h.status.fury || 0) - f0;
    ck(lab+' armed after play', h.koOver && !h.koOverD && h.status.koOver === 1 && h.koDelayR == null, [h.koOver, h.koOverD, h.status.koOver]);
    ck(lab+' fury gain', gained === (v.upgraded ? 2 : 0), gained);
    // Fury unter 10: nichts, Buff bleibt ueber Zuege hinweg
    h.status.fury = 6; S._koEnd = true; await checkPunch(h); S._koEnd = false; ck(lab+' kept below 10', h.koOver && !h.koOverD && h.status.koOver === 1);
    ck(lab+' preview not punching while armed', (h.status.fury = 10, !koWillPunch(h)));
    // 10 Fury erreicht: Schlag wird verzoegert
    h.status.fury = 10; const hp0 = tot(), r0 = S.round; await checkPunch(h);
    ck(lab+' delayed at 10', tot() === hp0 && h.koOverD && h.koDelayR === r0 && h.status.koOver === 2 && h.status.fury === 10, [tot()-hp0, h.koOverD, h.koDelayR, h.status.fury]);
    h.status.fury = 15; S._koEnd = true; await checkPunch(h); S._koEnd = false; ck(lab+' still delayed end of same turn', tot() === hp0 && h.status.fury === 15);
    S.round = r0 + 1; await checkPunch(h); ck(lab+' still delayed during next turn', tot() === hp0);
    S._koEnd = true; await checkPunch(h); S._koEnd = false;
    ck(lab+' fires end of next turn, all fury used, buff gone', tot() < hp0 && !h.status.fury && !h.koOver && !h.koOverD && !h.status.koOver && h.koDelayR == null, [hp0 - tot(), h.status.fury, h.status.koOver]);
    S.round = r0; h.hand = h.hand.filter(x => x !== c);
  }
  // Bonus: 20 Fury verzoegert schlaegt staerker als 10 Fury verzoegert (+10 % je Fury ueber 10)
  const run = async f => { h.koOver = true; h.koOverD = false; h.koDelayR = null; for(const e of E()){ e.hp = e.maxHp = 9999; e.block = 0; } h.status.fury = 10; const r0 = S.round; await checkPunch(h); h.status.fury = f; S.round = r0 + 1; S._koEnd = true; const hp0 = tot(); await checkPunch(h); S._koEnd = false; S.round = r0; return hp0 - tot(); };
  const d10 = await run(10), d20 = await run(20); ck('bonus scales with fury', d20 > d10 * 1.7, [d10, d20]);
  // ohne Overcharge: sofort
  h.koOver = false; h.koOverD = false; h.koDelayR = null; for(const e of E()){ e.hp = e.maxHp = 9999; } h.status.fury = 10; const hp1 = tot(); await checkPunch(h); ck('no overcharge fires at once', tot() < hp1 && !h.status.fury);
  const txt = {}; for(const [lab, v] of VV) txt[lab] = cardDesc({...newCard('ko_overcharge'), ...v, gems:[]}).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return {out, txt, h1: stateHash()};
}
"""
async def main():
  async with async_playwright() as p:
    b, pg, errs = await r40.boot(p, party=['knight','brawler'], seed=21, specs={'knight':'templar','brawler':'knockout'})
    r = await pg.evaluate(JS.replace('S.heroes.knockout', 'S.heroes.brawler'))
    bad = [x for x in r['out'] if not x['ok']]
    print('Faelle', len(r['out']), 'Fehler', len(bad)); print(json.dumps(bad[:8])); print(json.dumps(r['txt'], indent=1)); print('errs', errs[:3])
    await b.close()
asyncio.run(main())
