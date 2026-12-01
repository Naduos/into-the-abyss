import asyncio, sys, json
from playwright.async_api import async_playwright
HTML = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/src/game.html'; SHOT = sys.argv[2] if len(sys.argv) > 2 else None
# Regression: Hover einer Soulcrafted-Karte in der Hand darf keinen orangen Kasten darunter zeigen
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://'+HTML); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:7, roles:{knight:'host', mage:'host'}, party:['knight','mage'], specs:{knight:'templar',mage:'elemental'}, mode:'solo'})")
    await pg.wait_for_timeout(1500)
    await pg.evaluate("(async()=>{ S.biome='night'; S.affix=null; S.eliteBag=['necromancer']; await startFight('elite'); })()")
    for k in range(80):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.wait_for_timeout(200)
    await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
    await pg.evaluate("""(()=>{ const h=S.heroes[S.active]; const o=heroList().find(x=>x!==h)||h;
      h.hand.splice(2,0,{...newCard('spiritward'), tmp:true, by:o.id}); renderHand(); })()""")
    await pg.wait_for_timeout(600)
    await pg.evaluate("""(()=>{ const h=[...document.querySelectorAll('body *')].find(x=>x.children.length===0&&/choose a Specialization/.test(x.textContent)); let p=h; while(p&&p.parentElement&&p.parentElement!==document.body&&getComputedStyle(p).position!=='fixed'&&getComputedStyle(p).position!=='absolute') p=p.parentElement; if(p) p.style.display='none'; document.querySelectorAll('#playerSide,#arena').forEach(x=>x.style.filter='none'); })()""")
    bb = await pg.locator('#hand .card.crafted').first.bounding_box()
    await pg.mouse.move(bb['x']+bb['width']/2, bb['y']+bb['height']/2); await pg.wait_for_timeout(800)
    print('top', await pg.evaluate("(()=>{const r=document.querySelector('#hand .card.crafted').getBoundingClientRect(); const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2); return e&&e.className})()"))
    info = await pg.evaluate("""(()=>{ const c=document.querySelector('#hand .card.crafted'); const s=getComputedStyle(c,'::after'), t=getComputedStyle(c,'::before');
      return {after:{content:s.content, h:s.height, border:s.borderTopStyle+' '+s.borderTopColor, bg:s.backgroundColor},
              before:{content:t.content, top:t.top, border:t.borderTopStyle}}; })()""")
    print(json.dumps(info))
    if SHOT: await pg.screenshot(path=SHOT)
    ok = info['after']['border'].startswith('none') and info['after']['bg'] == 'rgba(0, 0, 0, 0)' and 'Soulcrafted' in info['before']['content']
    print('OK' if ok and not errs else 'FAIL')
    print('ERRS', errs[:5]); await b.close()
asyncio.run(main())
