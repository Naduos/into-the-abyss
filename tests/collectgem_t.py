# Collector-Edelstein nur in Einloese-Karten
import asyncio, sys, json
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
JS = r'''(async () => {
  FASTFWD = true; OPT.speed = 50; const out = {};
  const h = Object.values(S.heroes)[0]; h.spec = 'nightfighter';
  const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  const strip = x => String(x).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  const g = t => ({type:'collectgem', tier:t});
  const mk = (key, up) => { const c = newCard(key); if(up) c.upgraded = true; c.gems = []; h.deck.push(c); return c; };
  out.cashIn = Object.keys(CARDS).filter(k => CARDS[k].consumeOwed || (CARDS[k].up && CARDS[k].up.consumeOwed)).map(k => k + (CARDS[k].consumeOwed ? '' : '(up only)'));
  const bb = mk('briefcasebonk'), bbu = mk('briefcasebonk', true), sp = mk('suckerpunch'), at = mk('strike' in CARDS ? 'strike' : Object.keys(CARDS).find(k => CARDS[k].spec === 'nightfighter' && CARDS[k].type === 'attack' && !CARDS[k].consumeOwed && !(CARDS[k].up && CARDS[k].up.consumeOwed)));
  out.atKey = at.key;
  out.sock = {bb:canSocket(bb, g(3)), bbUp:canSocket(bbu, g(3)), suckerpunch:canSocket(sp, g(3)), other:canSocket(at, g(3)), prism:canSocket(at, g(6)), prismBBUp:canSocket(bbu, g(6))};
  out.tip = strip(gemFx(g(3)));
  bbu.gems = [g(3)]; out.txt = strip(cardDesc(bbu)); out.owedGold = stats(bbu).owedGold;
  // Sweep: Collector in Nicht-Einloese-Karte -> Beutel
  at.gems = [g(3)]; bb.gems = [g(3)]; h.gems = []; collectSweep();
  out.sweep = {atGems:at.gems.length, bbGems:bb.gems.length, bag:h.gems.length, bbuKept:bbu.gems.length};
  return out; })()'''
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720})
    await pg.add_init_script("window.__errs=[]; addEventListener('error', e => window.__errs.push(String(e.message)));")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///tmp/cg_game.html'); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:9, roles:{brawler:'host'}, party:['brawler'], specs:{brawler:'nightfighter'}, formation:['brawler'], mode:'solo'})")
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    print(json.dumps(await pg.evaluate(JS), indent=1)); print(await pg.evaluate("window.__errs.slice(0,4)"))
    await b.close()
asyncio.run(main())
