"""Entwurfs-Vorschau Clockwork Citadel: Lagerfeuer + mechanische Tiere in der echten (kopierten) Spieldatei.
python3 shoot_camp.py            -> /tmp/citadel/campfire.png
python3 shoot_camp.py video      -> /tmp/citadel/animals.mp4 (alle Tiere nacheinander, beschriftet)"""
import asyncio, sys, os, time, subprocess, json
sys.path.insert(0, '/tmp'); import r40
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)); GAME = os.environ.get('GAME', '/tmp/citadel/x/g.html')
START = "{t:'start', seed:7, roles:{knight:'host',mage:'host',brawler:'host'}, party:['knight','mage','brawler'], mode:'solo', specs:{knight:'templar',mage:'elemental',brawler:'knockout'}}"
SRC = ''.join(open(f'{D}/{f}').read() + '\n' for f in ['citadel_bg.js', 'citadel_camp.js', 'citadel_fauna.js'])
INJ = SRC + """
window.CFM = CFM; window.cfmSpawn = cfmSpawn; window.CIT_CAMP_SPOTS = CIT_CAMP_SPOTS;
S.phase='post'; S.post={knight:{kind:'camp',ready:true},mage:{kind:'camp'},brawler:{kind:'camp',ready:true}}; c3CampWait();
roomScreen.querySelector('.shx-bg').innerHTML = CAMPBG_CITADEL();
{ const f = roomScreen.querySelector('.cpx-fire'); f.outerHTML = CAMP_FIRE_CITADEL(); }
CFA_ST.on = true; CFA_ST.next = performance.now() + 1e9; CFA_ST.layer = cfaLayer();
"""
# Tier, Optionen (SVG-Koordinaten = Bildschirm bei 1280x720)
SEQ = [('windbird', {'x': 996, 'dir': 1}), ('cat', {'x': 1190, 'dir': -1}), ('butterflies', {'x': 560, 'y': 430, 'dir': 1}),
       ('mouse', {'x': 150, 'dir': 1}), ('owl', {'perch': 'OWL'}), ('spider', {'anchor': 'SPI'}), ('beetle', {'x': 1000, 'dir': 1})]
async def main():
  vid = len(sys.argv) > 1 and sys.argv[1] == 'video'
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    kw = {'viewport': {'width': 1280, 'height': 720}}
    if vid: kw.update(record_video_dir='/tmp/citadel/vid', record_video_size={'width': 1280, 'height': 720})
    ctx = await b.new_context(**kw); pg = await ctx.new_page(); t0 = time.time(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:300]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + GAME); await pg.wait_for_timeout(1000)
    await pg.evaluate("OPT.speed=3; dispatch(" + START + ")")
    for k in range(300):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(40)
    await pg.add_script_tag(content=INJ)
    await pg.evaluate("""() => { const d = document.createElement('div'); d.id = 'cfmLbl';
      d.style.cssText = 'position:fixed;left:50%;top:300px;transform:translateX(-50%);padding:6px 18px;border-radius:10px;background:rgba(20,12,16,.82);border:1px solid #c8903a;color:#ffe08a;font:600 22px Georgia,serif;z-index:99999;opacity:0;transition:opacity .4s';
      document.body.appendChild(d); }""")
    await pg.wait_for_timeout(800)
    if len(sys.argv) > 1 and sys.argv[1] == 'sheet':
      from PIL import Image; import io
      tiles = []
      for k, o in SEQ:
        js = json.dumps(o).replace('"OWL"', 'CIT_CAMP_SPOTS.owl').replace('"SPI"', 'CIT_CAMP_SPOTS.spider')
        for frac in (.3, .55):
          await pg.evaluate(f"cfmSpawn('{k}', {js})")
          T = await pg.evaluate("CFA_ST.cur.T"); await pg.wait_for_timeout(int(T * frac * 1000))
          r = await pg.evaluate("(() => { const b = CFA_ST.cur.el.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; })()")
          cx, cy = r[0] + r[2] / 2, r[1] + r[3] / 2
          png = await pg.screenshot(clip={'x': max(0, cx - 70), 'y': max(0, cy - 55), 'width': 140, 'height': 110})
          tiles.append(Image.open(io.BytesIO(png)).resize((280, 220)))
      sh = Image.new('RGB', (280 * 4, 220 * 4))
      for i, t in enumerate(tiles): sh.paste(t, ((i % 4) * 280, (i // 4) * 220))
      sh.save('/tmp/citadel/animals_sheet.png')
    elif not vid:
      await pg.evaluate("cfmSpawn('cat', {x:1190, dir:-1})"); await pg.wait_for_timeout(3600)
      await pg.screenshot(path='/tmp/citadel/campfire.png')
    else:
      ts = time.time() - t0
      for i, (k, o) in enumerate(SEQ):
        js = json.dumps(o).replace('"OWL"', 'CIT_CAMP_SPOTS.owl').replace('"SPI"', 'CIT_CAMP_SPOTS.spider')
        T = await pg.evaluate(f"""() => {{ const l = document.getElementById('cfmLbl'); l.textContent = '{i + 1}/{len(SEQ)}  ' + CFM['{k}'].name; l.style.opacity = 1;
          const a = cfmSpawn('{k}', {js}); return a ? a.T : -1; }}""")
        await pg.wait_for_timeout(int(T * 1000) - 300)
        await pg.evaluate("document.getElementById('cfmLbl').style.opacity = 0")
        await pg.wait_for_timeout(700)
      te = time.time() - t0
    print('ERRS', errs[:5])
    path = await pg.video.path() if vid else None
    await ctx.close(); await b.close()
    if vid:
      subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{ts:.2f}', '-i', path, '-t', f'{te - ts:.2f}', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', '/tmp/citadel/animals.mp4'], check=True)
      print('dur', round(te - ts, 1))
asyncio.run(main())
