# Regression 06.12.: Event-Banner nach Optionswahl muss UEBER dem Event-Fenster liegen (sonst 1,4 s scheinbar keine Reaktion).
# usage: python3 tests/evbanner_t.py [game.html]
import asyncio, sys, json
from playwright.async_api import async_playwright
GAME = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/src/game.html'
PARTY = ['knight', 'mage', 'assassin']
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
    await pg.add_style_tag(content='#tipLayer,#tutLayer{display:none!important}')
    await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js')
    await pg.evaluate("OPT.speed=8; dispatch({t:'start', seed:5, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:Object.fromEntries(%s.map(i=>[i,SPECS[i][0].id])), mode:'solo'})" % (json.dumps(PARTY), json.dumps(PARTY), json.dumps(PARTY)))
    for k in range(300):
      if await pg.evaluate("S.phase==='map'"): break
      await pg.evaluate("(()=>{ const a = botStep(0); if(a) botApply(a); })()"); await pg.wait_for_timeout(100)
    await pg.evaluate("OPT.speed=1"); await pg.wait_for_timeout(1500)
    await pg.evaluate("(()=>{ S.eventsSeen=[...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(t=>t!=='hunt'); S.biome='forest'; S.mapOpts=['event']; dispatch({t:'room', type:'event'}); })()")
    await pg.wait_for_timeout(2000)
    await pg.click('#roomScreen [data-v="wolf"]', timeout=5000); await pg.wait_for_timeout(250)
    r = await pg.evaluate("(()=>{ const bn=document.getElementById('banner'), rs=document.getElementById('roomScreen'); return {room:rs.classList.contains('show'), show:bn.classList.contains('show') && +getComputedStyle(bn).opacity > 0.05, zb:+getComputedStyle(bn).zIndex, zr:+getComputedStyle(rs).zIndex, txt:bn.textContent}; })()")
    ok = not (r['show'] and 'Wolf' in r['txt']) and not errs   # Regel 17c (08.12.): vor Event-Kaempfen kein Banner
    print('evbanner', 'ok' if ok else 'FAIL', r, errs[:2]); await b.close(); sys.exit(0 if ok else 1)
asyncio.run(main())
