"""Entwurfs-Vorschau Clockwork Citadel: Kampfszene in der echten (kopierten) Spieldatei.
python3 shoot_bg.py [video|frames]  -> $DIR/bg.png (DIR Standard /tmp/citadel3; + $DIR/bg_anim.mp4; frames = Bild für Bild, lastunabhängig)"""
import asyncio, sys, os, time, subprocess, glob
sys.path.insert(0, '/tmp'); import r40
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)); GAME = os.environ.get('GAME', '/tmp/citadel2/x/g.html')
START = "{t:'start', seed:7, roles:{knight:'host',mage:'host',brawler:'host'}, party:['knight','mage','brawler'], mode:'solo', specs:{knight:'templar',mage:'elemental',brawler:'knockout'}}"
DIR = os.environ.get('DIR', '/tmp/citadel3'); OUT = os.environ.get('OUT', f'{DIR}/bg.png')
INJ = open(os.environ.get('BGJS', f'{D}/citadel_bg.js')).read() + """
BIOME_BG.citadel = CITADEL_BG; BIOME_FLOOR.citadel = 'bf-citadel';
{ const st = document.createElement('style'); st.textContent = CITADEL_FLOOR_CSS; document.head.appendChild(st); }
const _w = document.querySelector('#wall'); _w.dataset.biome = ''; _w.innerHTML = ''; setBiomeBg('citadel');
"""
async def main():
  vid = len(sys.argv) > 1
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage'])
    kw = {'viewport': {'width': 1280, 'height': 720}}
    if vid and sys.argv[1] != 'frames': kw.update(record_video_dir=f'{DIR}/vid', record_video_size={'width': 1280, 'height': 720})
    ctx = await b.new_context(**kw); pg = await ctx.new_page(); t0 = time.time(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort()); pg.set_default_timeout(120000)
    await pg.goto('file://' + GAME, timeout=120000); await pg.wait_for_timeout(1000)
    await pg.evaluate("OPT.speed=3; dispatch(" + START + ")")
    for k in range(300):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(40)
    await pg.add_script_tag(content=INJ)
    await pg.wait_for_timeout(2500)
    await pg.screenshot(path=OUT)
    ts = time.time() - t0
    if vid and sys.argv[1] == 'frames':
      # Bild für Bild: alle SVG-Uhren anhalten und je Bild weiterstellen (CSS-Animationen ebenso), unabhängig von der Rechnerlast
      import shutil; FPS = 20; FD = f'{DIR}/fr_bg'; shutil.rmtree(FD, ignore_errors=True); os.makedirs(FD)
      await pg.evaluate("() => { window.__svgs = [...document.querySelectorAll('#wall svg')]; window.__t0 = __svgs.map(s => s.getCurrentTime()); __svgs.forEach(s => s.pauseAnimations());"
                        " window.__an = document.getAnimations().map(a => [a, a.currentTime || 0]); __an.forEach(([a]) => a.pause()); }")
      for n in range(7 * FPS):
        await pg.evaluate(f"() => {{ const t = {n / FPS}; __svgs.forEach((s, i) => s.setCurrentTime(__t0[i] + t)); __an.forEach(([a, c]) => a.currentTime = c + t * 1000); }}")
        open(f'{FD}/{n:05d}.jpg', 'wb').write(await pg.screenshot(type='jpeg', quality=90))
      subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{FD}/%05d.jpg', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', f'{DIR}/bg_anim.mp4'], check=True)
      vid = False
    elif vid: await pg.wait_for_timeout(7500)
    print('ERRS', errs[:5])
    path = await pg.video.path() if vid else None
    await ctx.close(); await b.close()
    if vid:
      subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{ts:.2f}', '-i', path, '-t', '7', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', f'{DIR}/bg_anim.mp4'], check=True)
asyncio.run(main())
