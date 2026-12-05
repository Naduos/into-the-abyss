"""Zustands-Bogen der Citadel-Entwürfe: python3 citadel_sheet.py <out.png> <zoom> name[,name…]  (alle EBA_STATES der Namen, auf der Spielseite gerendert)"""
import asyncio, sys, os
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)) + '/'
GAME = os.environ.get('GAME', '/tmp/citadel_art/x/g.html')
async def main():
  out, zoom, names = sys.argv[1], float(sys.argv[2]), sys.argv[3].split(',')
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':2400, 'height':1600}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + GAME); await pg.wait_for_timeout(800)
    await pg.add_script_tag(content=open(D + 'citadel.js').read())
    await pg.evaluate("""([names, z])=>{ const o=document.createElement('div'); o.id='sh'; o.style.cssText='position:fixed;left:0;top:0;z-index:99999;display:inline-flex;flex-direction:column;gap:8px;padding:10px;font:14px sans-serif;color:#ddd;background:#1e1b26';
      for(const nm of names){ const row=document.createElement('div'); row.style.cssText='display:flex;gap:8px;align-items:flex-end';
        for(const [l,st] of (EBA_STATES[nm]||[[nm,{}]])){ const c=document.createElement('div'); c.style.cssText='background:#3a3546;border-radius:6px;padding:6px;text-align:center';
          c.innerHTML='<div style="zoom:'+z+'">'+EBA_ART[nm]({...st, anim:0})+'</div><div>'+l+'</div>'; row.appendChild(c); }
        o.appendChild(row); } document.body.appendChild(o); }""", [names, zoom])
    await pg.wait_for_timeout(300); await pg.locator('#sh').screenshot(path=out); print(errs[:3]); await b.close()
asyncio.run(main())
