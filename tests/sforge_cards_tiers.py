"""Soulforger Phase 2: Stufen (Anticipation) mit gesetztem Snapshot, mit und ohne Master of Contingencies. GAME_URL=... python3 tests/sforge_cards_tiers.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
JS = """async () => {
  const sf = S.heroes.soulbinder, T = S.heroes.knight, out = [];
  const M = (dmg, o) => Object.assign({dmg, hits:1, attacks:1, maxHit:dmg, deb:false, hp:T.hp, maxHp:T.maxHp, pct:Math.round(dmg*1000/T.maxHp)/10, inDanger:dmg*100 >= 40*T.maxHp, top:true}, o || {});
  const run = async (key, m, moc, v) => {
    for(const h of heroList()){ h.sfPrep = []; h.block = 0; h.hand = []; h.energy = 10; for(const k of ['empower','thorns','gmWard','weak','sfTitan','sfSurvive']) delete h.status[k]; }
    sf.sfMoCf = moc; const c = {...newCard(key), ...(v || {})}; c.gems = []; sf.hand.push(c); S.active = sf.id;
    await dispatch({t:'play', h:sf.id, card:c.id, target:CARDS[key].allyTarget ? T.id : undefined, opt:'def'});
    for(let i = 0; i < 40 && busy(); i++) await sleep(50);
    S.sfSnap = {round:S.round, h:{}}; for(const h of heroList()) S.sfSnap.h[h.id] = M(0); S.sfSnap.h.knight = m;
    heroList().forEach(h => (h.sfPrep || []).forEach(e => e.due = S.round));
    const acc = sfResolveHero(T); return acc ? {b:acc.block||0, t:acc.thorns||0, em:acc.empower||0, en:acc.energy||0, ward:acc.ward||0, dr:acc.dr||0, wk:acc.weakAtk||0, sv:acc.survive||0, g:acc.gifts.map(x => x.kind+x.v).join(',')} : null; };
  const cases = [
    ['sf_ironinstinct', [M(10), M(15)]], ['sf_seizethelull', [M(0), M(5)]], ['sf_calmstorm', [M(0), M(5)]], ['sf_bitterforesight', [M(5), M(5, {deb:true})]],
    ['sf_braceforimpact', [M(14), M(15)]], ['sf_lastline', [M(29), M(30)]], ['sf_countblows', [M(10,{hits:1}), M(10,{hits:3}), M(10,{hits:5})]],
    ['sf_measuredbulwark', [M(5,{maxHit:9}), M(5,{maxHit:10}), M(30,{maxHit:25})]], ['sf_adaptiveprep', [M(0), M(5), M(15), M(30)]],
    ['sf_answeringsteel', [M(5), M(10), M(20), M(35)]], ['sf_flashpoint', [M(0), M(3)]], ['sf_foreseenneed', [M(14), M(15)]],
    ['sf_soulcontingency', [M(2), M(40)]], ['sf_dauntingvigil', [M(1), M(0.25*T.maxHp), M(0.5*T.maxHp)]], ['sf_againstallodds', [M(5), M(T.hp+1)]], ['sf_sentinelsvigil', [M(1), M(0.5*T.maxHp)]],
    ['sf_revengeprotocol', [M(5,{attacks:1}), M(5,{attacks:3}), M(5,{attacks:6})]], ['sf_forewarning', [M(5)]]];
  for(const [k, L] of cases) for(const m of L) for(const moc of [0, 1]) out.push([k, 'dmg' + m.dmg + ' h' + m.hits + ' a' + m.attacks + ' mx' + m.maxHit + (m.deb ? ' deb' : '') + ' moc' + moc, await run(k, m, moc)]);
  out.push(['MoC F x1.5 ironinstinct', '', await run('sf_ironinstinct', M(20), 1.5)]);
  return out; }"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['knight','mage','soulbinder','ranger'], 21, {'soulbinder':'soulforger'})
        R = await pg.evaluate(JS)
        for r in R: print(r[0][:22].ljust(22), r[1].ljust(30), json.dumps(r[2], separators=(',',':')))
        print('errs', errs[:3]); await b.close()
asyncio.run(main())
