"""Soulforger Spec-Gems Quenching/Gilding: Sockelregeln, Text, Wirkung, Deckeffekt. GAME_URL=... python3 tests/sforge_gems_t.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
JS_SOCKET = """() => {
  const out = {}, sf = S.heroes.soulbinder; let n = 0;
  for(const k of Object.keys(CARDS).filter(k => /^s[bf]_/.test(k) && CARDS[k].sf)){
    const r = {}; for(const gt of ['quenchgem', 'gildgem']){
      const c = {...newCard(k), gems:[]}; sf.deck.push(c); const g = {id:'t' + (++n), type:gt, tier:6};
      try { r[gt] = canSocket(c, g) || 'OK'; } catch(e){ r[gt] = 'ERR ' + e; } sf.deck.pop(); }
    out[k] = r; }
  return out; }"""
JS_TEXT = """() => {
  const sf = S.heroes.soulbinder, out = {};
  const mk = (k, gems, v) => { const c = {...newCard(k), gems, ...(v || {})}; sf.deck.push(c); return c; };
  const G = (type, tier, fl) => ({id:'x' + Math.random(), type, tier, fleeting:!!fl});
  const strip = h => h.replace(/<[^>]+>/g, '');
  for(const [k, gt] of [['sf_ironinstinct', 'quenchgem'], ['sf_anvilguard', 'quenchgem'], ['sf_sentinelsvigil', 'quenchgem'], ['sf_anvilstrike', 'quenchgem'], ['sf_answeringsteel', 'quenchgem'], ['sf_giftofpower', 'gildgem'], ['sf_foreseenneed', 'gildgem'], ['sf_soulcontingency', 'gildgem'], ['sf_echoinganvil', 'gildgem'], ['sf_masteroftheforge', 'gildgem'], ['sf_undyingforge', 'gildgem'], ['sf_perfectbalance', 'gildgem'], ['sf_personalprotection', 'quenchgem']]){
    for(const tier of gt === 'quenchgem' ? [3, 4, 5, 6] : [4, 5, 6]) for(const [vn, v] of [['N', {}], ['U', {upgraded:true}], ['F', {foil:true}], ['FU', {upgraded:true, foil:true}]]){
      const c = mk(k, [G(gt, tier)], v); let d = ''; try { d = strip(cardDesc(c)); } catch(e){ d = 'ERR ' + e; } out[`${k} ${gt}${tier} ${vn}`] = d; sf.deck.pop(); } }
  for(const [gt, tier] of [['quenchgem', 3], ['quenchgem', 4], ['quenchgem', 5], ['gildgem', 4], ['gildgem', 5], ['quenchgem', 6], ['gildgem', 6]]){ out['gemFx ' + gt + tier] = gemFx(G(gt, tier)); out['gemFx fleet ' + gt + tier] = tier < 6 ? gemFx(G(gt, tier, true)) : ''; }
  return out; }"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['knight','mage','soulbinder','ranger'], 21, {'soulbinder':'soulforger'})
        so = await pg.evaluate(JS_SOCKET)
        qok = [k for k, v in so.items() if v['quenchgem'] == 'OK']; gok = [k for k, v in so.items() if v['gildgem'] == 'OK']
        print('QUENCH OK', len(qok), qok); print('GILD OK', len(gok), gok)
        for k, v in so.items():
            if v['quenchgem'] != 'OK' or v['gildgem'] != 'OK': print(' ', k.ljust(24), v['quenchgem'].ljust(30), v['gildgem'])
        tx = await pg.evaluate(JS_TEXT)
        for k, v in tx.items(): print(k.ljust(40), v)
        print('errs', errs[:3]); await b.close()
asyncio.run(main())
