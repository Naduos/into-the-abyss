"""Entwurfs-Vorschau Clockwork Citadel: Kampfszene in der echten (kopierten) Spieldatei.
python3 shoot_bg.py [video]  -> /tmp/citadel/bg.png (+ /tmp/citadel/bg_anim.mp4)"""
import asyncio, sys, os, time, subprocess, glob
sys.path.insert(0, '/tmp'); import r40
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)); GAME = os.environ.get('GAME', '/tmp/citadel/x/g.html')
START = "{t:'start', seed:7, roles:{knight:'host',mage:'host',brawler:'host'}, party:['knight','mage','brawler'], mode:'solo', specs:{knight:'templar',mage:'elemental',brawler:'knockout'}}"
INJ = open(f'{D}/citadel_bg.js').read() + """
BIOME_BG.citadel = CITADEL_BG; BIOME_FLOOR.citadel = 'bf-citadel';
{ const st = document.createElement('style'); st.textContent = CITADEL_FLOOR_CSS; document.head.appendChild(st); }
const _w = document.querySelector('#wall'); _w.dataset.biome = ''; _w.innerHTML = ''; setBiomeBg('citadel');
"""
async def main():
  vid = len(sys.argv) > 1
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    kw = {'viewport': {'width': 1280, 'height': 720}}
    if vid: kw.update(record_video_dir='/tmp/citadel/vid', record_video_size={'width': 1280, 'height': 720})
    ctx = await b.new_context(**kw); pg = await ctx.new_page(); t0 = time.time(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + GAME); await pg.wait_for_timeout(1000)
    await pg.evaluate("OPT.speed=3; dispatch(" + START + ")")
    for k in range(300):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(40)
    await pg.add_script_tag(content=INJ)
    await pg.wait_for_timeout(2500)
    await pg.screenshot(path='/tmp/citadel/bg.png')
    ts = time.time() - t0
    if vid: await pg.wait_for_timeout(7500)
    print('ERRS', errs[:5])
    path = await pg.video.path() if vid else None
    await ctx.close(); await b.close()
    if vid:
      subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{ts:.2f}', '-i', path, '-t', '7', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', '/tmp/citadel/bg_anim.mp4'], check=True)
asyncio.run(main())
