"""Vorher/nachher-Kopfvergleich Archimedes Gearheart: python3 citadel_headcmp.py <alt.js> <out.png>  (alt = frühere citadel.js, neu = citadel.js daneben)"""
import asyncio, sys, os
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)) + '/'
GAME = os.environ.get('GAME', '/tmp/citadel_art2/x/g.html')
JS = """([lab])=>{ const crop = s => s.replace(/width="\\d+" height="\\d+" viewBox="[^"]*"/, 'width="300" height="330" viewBox="66 22 112 124" style="overflow:hidden"');
  const st = [['Phase 1', {phase:1, anim:0}], ['Phase 2', {phase:2, dome:60, anim:0}], ['Phase 3 (lacht)', {phase:3, anim:0}]];
  return st.map(([l, s]) => '<div style="background:#3a3546;border-radius:6px;padding:6px;text-align:center">' + crop(EBA_ART.gearheart(s)) + '<div>' + lab + ': ' + l + '</div></div>').join(''); }"""
async def main():
  old, out = sys.argv[1], sys.argv[2]
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1100, 'height':900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME, wait_until='domcontentloaded', timeout=120000); await pg.wait_for_timeout(1500)
    await pg.add_script_tag(content=open(old).read()); a = await pg.evaluate(JS, ['vorher'])
    await pg.add_script_tag(content=open(D + 'citadel.js').read()); c = await pg.evaluate(JS, ['nachher'])
    await pg.evaluate("""([a,c])=>{ const o=document.createElement('div'); o.id='sh'; o.style.cssText='position:fixed;left:0;top:0;z-index:99999;display:inline-flex;flex-direction:column;gap:8px;padding:10px;font:15px sans-serif;color:#ddd;background:#1e1b26';
      o.innerHTML='<div style="display:flex;gap:8px">'+a+'</div><div style="display:flex;gap:8px">'+c+'</div>'; document.body.appendChild(o); }""", [a, c])
    await pg.wait_for_timeout(300); bb = await pg.evaluate("(()=>{const r=document.querySelector('#sh').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};})()"); await pg.screenshot(path=out, clip=bb, timeout=120000); print(errs[:3]); await b.close()
asyncio.run(main())
