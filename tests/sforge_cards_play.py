"""Soulforger Phase 2: jede Karte in N/U/F/FU im echten Kampf ausspielen (Fehler, Vorbereitung, sofortige Wirkung, Aufloesung). GAME_URL=... python3 tests/sforge_cards_play.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
K = [e['key'] for e in json.load(open('/tmp/soulforger/kern.json')) if e['group'] != 'passive']
JS = """async (keys) => {
  const out = {}; const sf = S.heroes.soulbinder; const T = S.heroes.knight;
  const reset = () => { for(const h of heroList()){ h.sfPrep = []; h.sfGiftQ = []; h.block = 0; h.thorns = 0; for(const k of ['sfPrep','sfSpite','sfMoC','sfNW','sfAtt','sfRoutine','sfUndying','sfTitan','sfSurvive','thorns','empower','gmWard','weak']) delete h.status[k]; h.hp = h.maxHp; h.hand = []; h.energy = 10; h.sfMoCf = 0; h.sfNWc = 0; h.sfRtB = 0; h.sfUndF = 0; h.sfMade = []; h.sfGiftRound = 0; }
    for(const e of S.enemies){ e.hp = e.maxHp; e.status = {}; } };
  for(const k of keys){ out[k] = {};
    for(const [l, v] of [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]]){
      reset(); const errs = []; const oe = console.error; console.error = (...a) => { errs.push(a.join(' ').slice(0, 160)); };
      try {
        const c = {...newCard(k), ...v}; c.gems = []; sf.hand.push(c); S.active = sf.id; S.sfSnap = sfSnapTake();
        const d = CARDS[k]; const tgt = (d.allyTarget ? T.id : (!d.selfOnly && (d.dmg || stats(c).dmg) ? S.enemies[0].id : undefined));
        if(S.playOpt === undefined) S.playOpt = null;
        const e0 = S.enemies[0].hp, b0 = heroList().map(h => h.block);
        await dispatch({t:'play', h:sf.id, card:c.id, target:tgt, opt:'off'});
        for(let i = 0; i < 40 && busy(); i++) await sleep(50);
        const prep = heroList().map(h => (h.sfPrep || []).length), blocks = heroList().map((h, i) => h.block - b0[i]);
        // Aufloesung
        const m = {}; heroList().forEach(h => (h.sfPrep || []).forEach(e => e.due = S.round));
        const res = {}; for(const h of heroList()){ const b1 = h.block, thr = h.status.thorns || 0, em = h.status.empower || 0; const acc = sfResolveHero(h); if(acc) res[h.id] = {b:h.block - b1, t:(h.status.thorns || 0) - thr, em:(h.status.empower || 0) - em, g:(acc.gifts || []).map(x => x.kind + x.v).join(','), en:acc.energy || 0, ward:h.status.gmWard || 0, dr:acc.dr || 0, surv:h.status.sfSurvive || 0, titan:h.status.sfTitan || 0}; }
        out[k][l] = {c:stats(c).cost, dmg:e0 - S.enemies[0].hp, now:blocks.join(','), prep:prep.join(''), res, st:Object.fromEntries(Object.entries(sf.status).filter(([x]) => /^sf/.test(x))), errs};
      } catch(e){ out[k][l] = {err:String(e)}; }
      console.error = oe; }
  }
  return out; }"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['knight','mage','soulbinder','ranger'], 21, {'soulbinder':'soulforger'})
        R = await pg.evaluate(JS, K)
        json.dump(R, open('/tmp/soulforger/cards_play.json','w'), indent=1)
        bad = [(k, l, r.get('err') or r.get('errs')) for k in R for l, r in R[k].items() if r.get('err') or r.get('errs')]
        print('cards', len(R), 'with errors', len(bad)); [print(x) for x in bad[:15]]; print('pageerrors', errs[:5]); await b.close()
asyncio.run(main())
