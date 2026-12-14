"""Bild der echten Soulforger-Gems und Karten: GAME_URL=... python3 tests/sforge_gems_img.py /tmp/soulforger/ingame_gems.png"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
OUT = sys.argv[1]
JS = r"""() => {
  const sf = S.heroes.soulbinder;
  const mk = (k, gems, v) => { const c = {...newCard(k), ...(v || {}), gems:(gems || []).map(([t, n, f]) => ({id:'g' + Math.random(), type:t, tier:n, fleeting:!!f}))}; sf.deck.push(c);
    const el = makeCard(c); el.style.position = 'relative'; el.style.margin = '0'; el.style.left = el.style.top = 'auto'; el.style.transform = 'none'; return el; };
  const tile = (type, tier) => gemTileHTML({id:'t' + Math.random(), type, tier, fleeting:false}, 'big');
  const big = (type, tier) => { const g = {id:'b' + Math.random(), type, tier, fleeting:false}; return `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;width:110px"><div style="background:#221c2e;border-radius:10px;padding:8px">${gemSVG(g, 84)}</div><div style="font:bold 12px sans-serif;color:${tier >= 6 ? '#f4f0ff' : gemColor(g)}">${tier >= 6 ? 'Prismatic' : RARITY[gemRarity(g)].name}</div></div>`; };
  const o = document.createElement('div'); o.id = 'gq'; o.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#14121c;padding:16px;display:flex;flex-direction:column;gap:12px;width:1500px;font:13px sans-serif;color:#e8e0f0';
  const h = (t, s) => `<div style="font:bold 17px sans-serif;color:#ffd890;margin-top:4px">${t}<span style="font:12px sans-serif;color:#a89ab8;margin-left:10px">${s || ''}</span></div>`;
  const row = items => `<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start">${items.map(x => `<div style="width:340px">${x}</div>`).join('')}</div>`;
  o.innerHTML = h('Quenching', 'Soulforger, ab Rare') + `<div style="display:flex;gap:10px">${[3,4,5,6].map(t => big('quenchgem', t)).join('')}</div>` + row([3,4,5,6].map(t => tile('quenchgem', t)))
    + h('Gilding', 'Soulforger, ab Epic') + `<div style="display:flex;gap:10px">${[4,5,6].map(t => big('gildgem', t)).join('')}</div>` + row([4,5,6].map(t => tile('gildgem', t)));
  const cr = document.createElement('div'); cr.style.cssText = 'display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap';
  const L = [['Iron Instinct, ohne Gem', 'sf_ironinstinct', []], ['Quenching Epic', 'sf_ironinstinct', [['quenchgem', 4]]], ['Quenching Prismatic', 'sf_ironinstinct', [['quenchgem', 6]]], ['Quenching Prismatic FU', 'sf_ironinstinct', [['quenchgem', 6]], {upgraded:true, foil:true}],
    ['Sentinel Vigil Quenching Legendary', 'sf_sentinelsvigil', [['quenchgem', 5]]], ['Gift of Power, ohne Gem', 'sf_giftofpower', []], ['Gilding Epic', 'sf_giftofpower', [['gildgem', 4]]], ['Gilding Prismatic', 'sf_giftofpower', [['gildgem', 6]]], ['Gilding Prismatic FU', 'sf_giftofpower', [['gildgem', 6]], {upgraded:true, foil:true}],
    ['Soul Contingency Gilding Legendary', 'sf_soulcontingency', [['gildgem', 5]]], ['Master of the Forge Gilding Prismatic', 'sf_masteroftheforge', [['gildgem', 6]]], ['Undying Forge Gilding Epic', 'sf_undyingforge', [['gildgem', 4]]],
    ['Anvil Strike Quenching + Gilding?', 'sf_personalprotection', [['quenchgem', 4], ['gildgem', 4]]], ['Quenching fleeting Rare', 'sf_ironinstinct', [['quenchgem', 3, true]]]];
  for(const [lab, k, g, v] of L){ const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;width:200px'; const l = document.createElement('div'); l.textContent = lab; l.style.cssText = 'font:bold 12px sans-serif;text-align:center'; w.append(l, mk(k, g, v)); cr.append(w); }
  o.append(cr); document.body.append(o);
  return 1; }"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['knight','mage','soulbinder','ranger'], 21, {'soulbinder':'soulforger'})
        await pg.set_viewport_size({'width':1540, 'height':1700})
        await pg.evaluate(JS); await pg.wait_for_timeout(500)
        await (await pg.query_selector('#gq')).screenshot(path=OUT)
        print('errs', errs[:3]); await b.close()
asyncio.run(main())
