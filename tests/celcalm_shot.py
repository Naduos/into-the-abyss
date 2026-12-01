import asyncio, sys
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
from PIL import Image
SETUP = """(ks, wr, heals) => { const h = S.heroes.mage, k = S.heroes.knight; for(const u of [h,k]){ u.dead=false; u.maxHp=100; u.hp=45; u.block=0; u.status={}; u.energy=10; u.discard=[]; u.hand=[]; }
  h.m2 = {els:{}, lq:[], bond:{}, conduit:0, heals:heals, haloHeals:heals, wrath:wr, haloThr:3, lcount:0, spirit:null};
  S.enemies.forEach(e=>{e.dead=false;e.maxHp=300;e.hp=300;e.block=0;e.status={};e.frozen=false;});
  for(const [key, v] of ks){ const c={...newCard(key), ...v}; h.hand.push(c); h.deck.push(c); } S.phase='hero'; S.active=h.id; renderHand(); heroList().forEach(updateUnit); try{ m2Hud(h);}catch(e){} return h.hand.map(c=>c.id); }"""
SHEET = """(wr) => { const h = S.heroes.mage; h.m2.wrath = wr; let o = document.getElementById('qvsheet'); if(o) o.remove(); o = document.createElement('div'); o.id='qvsheet';
  o.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#14101c;padding:14px;display:grid;grid-template-columns:repeat(4,max-content);gap:12px';
  for(const key of ['quietvespers','atonement','reforgedhalo']) for(const v of [{}, {upgraded:true}, {foil:true}, {foil:true, upgraded:true}]){ const c={...newCard(key), ...v}; c.gems=[]; o.appendChild(makeCard(c)); }
  document.body.appendChild(o); return o.getBoundingClientRect().toJSON(); }"""
async def boot(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':900}, device_scale_factor=2)
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///tmp/qv_game.html'); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:9, roles:{mage:'host',knight:'host'}, party:['mage','knight'], specs:{mage:'celestial',knight:'templar'}, formation:['knight','mage'], mode:'solo'})")
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    return b, pg
async def main():
  async with async_playwright() as p:
    b, pg = await boot(p)
    await pg.evaluate("("+SETUP+")([['quietvespers',{}]], 0, 2)")
    await pg.evaluate("("+SHEET+")(0)"); await pg.wait_for_timeout(500)
    await pg.locator('#qvsheet').screenshot(path='/tmp/qv_cards.png')
    await pg.evaluate("("+SHEET+")(1)"); await pg.wait_for_timeout(500)
    await pg.locator('#qvsheet').screenshot(path='/tmp/qv_wrath_sheet.png')
    await pg.evaluate("document.getElementById('qvsheet').remove()")
    # Hand in Wrath
    await pg.evaluate("("+SETUP+")([['quietvespers',{}],['atonement',{}],['reforgedhalo',{}]], 1, 3)"); await pg.wait_for_timeout(600)
    await pg.screenshot(path='/tmp/qv_wrath_full.png'); await pg.locator('#hand').screenshot(path='/tmp/qv_wrath_hand.png')
    # Fight: Atonement in Wrath
    ids = await pg.evaluate("("+SETUP+")([['atonement',{}]], 1, 3)"); await pg.wait_for_timeout(600)
    await pg.screenshot(path='/tmp/qv_f1.png')
    await pg.evaluate("OPT.speed=1")
    await pg.evaluate(f"dispatch({{t:'play', h:S.heroes.mage.id, card:{ids[0]}}})")
    await pg.wait_for_timeout(450); await pg.screenshot(path='/tmp/qv_f2.png')
    await pg.wait_for_timeout(1500); await pg.screenshot(path='/tmp/qv_f3.png')
    print(await pg.evaluate("[S.heroes.mage.hp,S.heroes.knight.hp,S.heroes.mage.m2.wrath,S.heroes.mage.m2.haloHeals]"))
    await b.close()
asyncio.run(main())
