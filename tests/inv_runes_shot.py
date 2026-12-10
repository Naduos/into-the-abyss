# Inventar des Rift Architect mit Runen/Gems; Aufruf: GAME_URL=file:///tmp/ts/g.html python3 tests/inv_runes_shot.py
import asyncio, sys, os
sys.path.insert(0,'/home/claude/dev/tests')
import r40
SETUP = """()=>{ const id=Object.keys(S.heroes)[0], h=S.heroes[id];
  const R=['rn_wide','rn_focus','rn_shelter','rn_mend','rn_relay','rn_still','rn_twin','rn_impact','rn_hinder','rn_valor'];
  const gems=Object.keys(GEM_TYPES).filter(k=>!GEM_TYPES[k].spec||GEM_TYPES[k].spec==='rift').slice(0,5).map((k,i)=>({id:900+i,type:k,tier:2+i,fleeting:false}));
  const runes=R.map((k,i)=>rfNewRune(i%3===1?k+'@'+(i%5):k));
  h.gems=[...gems.slice(0,2),...runes.slice(0,6),...gems.slice(2),...runes.slice(6)];
  const cs=h.deck.filter(c=>!c.rune).slice(0,3); cs.forEach((c,i)=>{ c.rune=rfNewRune(R[i*3%10]); });
  window.__cs=cs.map(c=>c.id); return [h.spec, h.gems.length, cs.length]; }"""
async def main():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['ranger'], specs={'ranger':'rift'})
        print(await pg.evaluate("()=>{const h=Object.values(S.heroes)[0]; return [h.spec,h.cls]}"))
        print(await pg.evaluate(SETUP))
        for (w,h,tag) in [(1280,720,'1280'),(960,540,'960')]:
            await pg.set_viewport_size({'width':w,'height':h}); await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{const id=Object.keys(S.heroes)[0];showInventory(id)}"); await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'/tmp/inv_runes_{tag}_full.png')
            await pg.locator('.tpl-left').screenshot(path=f'/tmp/inv_runes_{tag}_left.png')
            print(tag, await pg.evaluate("()=>{const L=document.querySelector('.tpl-left'); return [L.scrollHeight,L.clientHeight,[...document.querySelectorAll('.tpl-left .gemtile')].map(t=>[t.className.includes('rune'),t.scrollWidth>t.clientWidth,t.scrollHeight>t.clientHeight,Math.round(t.getBoundingClientRect().height)]), (document.querySelector('.tpl-left').innerText.match(/Gem Bag[^\\n]*/)||[''])[0]]}"))
            await pg.evaluate("()=>{const id=Object.keys(S.heroes)[0]; showDeckViewer(S.heroes[id])}"); await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'/tmp/inv_runes_{tag}_deck.png')
            await pg.evaluate("()=>{document.querySelector('.overlay,.modal')&&0; if(typeof closeOverlay==='function')closeOverlay();}")
        print(errs[:5]); await b.close()
asyncio.run(main())
