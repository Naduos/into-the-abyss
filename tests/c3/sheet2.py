import asyncio, json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1600,'height':1000})
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
    r = await pg.evaluate("""()=>{ const wrap=document.createElement('div'); wrap.id='sheetw'; wrap.style.cssText='position:fixed;inset:0;z-index:99999;background:#222;display:flex;flex-wrap:wrap;gap:6px;padding:6px;overflow:auto;align-content:flex-start'; document.body.appendChild(wrap);
      const bad=[]; const keys=['c3_overflow','c3_guardsleep','c3_reforge','c3_lifeline','c3_paradox','killingrhythm','undisputed'];
      for(const k of keys) for(const v of [{},{upgraded:true},{foil:true}]){ const c={...newCard(k),...v}; const el=makeCard(c); el.style.position='relative'; el.style.transform='none'; wrap.appendChild(el);
        const d=el.querySelector('.cdesc'); if(d && (d.scrollHeight>d.clientHeight+2 || d.scrollWidth>d.clientWidth+2)) bad.push(k+JSON.stringify(v)+' '+d.scrollHeight+'/'+d.clientHeight+' fs '+d.style.fontSize); }
      return bad; }""")
    print('\n'.join(r) or 'no overflow')
    await pg.evaluate("document.getElementById('sheetw').scrollTop=0")
    await pg.screenshot(path='/tmp/c3/sheet1.png')
    await b.close()
asyncio.run(main())
