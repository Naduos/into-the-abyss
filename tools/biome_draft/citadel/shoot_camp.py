"""Entwurfs-Vorschau Clockwork Citadel: Lagerfeuer + mechanische Tiere in der echten (kopierten) Spieldatei.
python3 shoot_camp.py            -> /tmp/citadel2/campfire.png
python3 shoot_camp.py video      -> /tmp/citadel2/animals.mp4 (alle Tiere nacheinander, beschriftet)
python3 shoot_camp.py feet       -> /tmp/citadel2/feet_sheet.png (Füße vergrößert) + Lückenmessung je Tier"""
import asyncio, sys, os, time, subprocess, json
sys.path.insert(0, '/tmp'); import r40
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)); GAME = os.environ.get('GAME', '/tmp/citadel2/x/g.html')
START = "{t:'start', seed:7, roles:{knight:'host',mage:'host',brawler:'host'}, party:['knight','mage','brawler'], mode:'solo', specs:{knight:'templar',mage:'elemental',brawler:'knockout'}}"
SRC = ''.join(open(f'{D}/{f}').read() + '\n' for f in ['citadel_bg.js', 'citadel_camp.js', 'citadel_fauna.js'])
INJ = SRC + """
window.CFM = CFM; window.cfmSpawn = cfmSpawn; window.CIT_CAMP_SPOTS = CIT_CAMP_SPOTS; window.citCampGroundY = citCampGroundY; window.CFM_FOOT = CFM_FOOT;
S.phase='post'; S.post={knight:{kind:'camp',ready:true},mage:{kind:'camp'},brawler:{kind:'camp',ready:true}}; c3CampWait();
roomScreen.querySelector('.shx-bg').innerHTML = CAMPBG_CITADEL();
{ const f = roomScreen.querySelector('.cpx-fire'); f.outerHTML = CAMP_FIRE_CITADEL(); }
CFA_ST.on = true; CFA_ST.next = performance.now() + 1e9; CFA_ST.layer = cfaLayer();
"""
# Tier, Optionen (SVG-Koordinaten = Bildschirm bei 1280x720)
SEQ = [('windbird', {'x': 996, 'dir': 1}), ('cat', {'x': 1190, 'dir': -1}), ('butterflies', {'x': 560, 'y': 430, 'dir': 1}),
       ('mouse', {'x': 150, 'dir': 1}), ('owl', {'perch': 'OWL'}), ('spider', {'anchor': 'SPI'}), ('beetle', {'x': 1000, 'dir': 1})]
# video [i,j]: nur diese Tiere (Teilvideo /tmp/citadel2/animals_part<i>.mp4, spart Speicher; danach mit ffmpeg zusammenfügen)
PART = [int(v) for v in sys.argv[2].split(',')] if len(sys.argv) > 2 else None
VOUT = f"/tmp/citadel2/animals_part{sys.argv[2].replace(',', '_')}.mp4" if PART is not None else '/tmp/citadel2/animals.mp4'
async def main():
  vid = len(sys.argv) > 1 and sys.argv[1] == 'video'
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage'])
    kw = {'viewport': {'width': 1280, 'height': 720}}
    if vid: kw.update(record_video_dir='/tmp/citadel2/vid', record_video_size={'width': 1280, 'height': 720})
    ctx = await b.new_context(**kw); pg = await ctx.new_page(); t0 = time.time(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:300]))
    await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort()); pg.set_default_timeout(120000)
    await pg.goto('file://' + GAME, timeout=120000); await pg.wait_for_timeout(1000)
    await pg.evaluate("OPT.speed=3; dispatch(" + START + ")")
    for k in range(300):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(40)
    await pg.add_script_tag(content=INJ)
    await pg.evaluate("""() => { const d = document.createElement('div'); d.id = 'cfmLbl';
      d.style.cssText = 'position:fixed;left:50%;top:300px;transform:translateX(-50%);padding:6px 18px;border-radius:10px;background:rgba(20,12,16,.82);border:1px solid #c8903a;color:#ffe08a;font:600 22px Georgia,serif;z-index:99999;opacity:0;transition:opacity .4s';
      document.body.appendChild(d); }""")
    await pg.wait_for_timeout(800)
    if len(sys.argv) > 1 and sys.argv[1] == 'feet':
      from PIL import Image, ImageDraw; import io
      GROUND = [('windbird', {'x': 560, 'dir': 1}, 'Wind-up Bird'), ('cat', {'x': 860, 'dir': -1}, 'Clockwork Cat'),
                ('mouse', {'x': 150, 'dir': 1}, 'Cogwheel Mouse'), ('beetle', {'x': 600, 'dir': 1}, 'Clockwork Beetle')]
      MEAS = """(() => { const a = CFA_ST.cur; if(!a) return null; const svg = a.el.ownerSVGElement, M = svg.getScreenCTM().inverse();
        let by = -1e9, bx = 0; a.lift.querySelectorAll('path,circle,ellipse,rect').forEach(e => { if(e.closest('[data-tail],[data-tl],[data-wings]')) return; const r = e.getBoundingClientRect(); if(r.y + r.height > by){ by = r.y + r.height; bx = r.x + r.width / 2; } });
        const p = svg.createSVGPoint(); p.x = bx; p.y = by; const q = p.matrixTransform(M);
        return {gap: (citCampGroundY(a.x) + CFM_FOOT) - q.y, k: a.segs ? (a.segs.find(s => a.t < s.t0 + s.d) || {}).k : '', x: a.x, y: a.y, t: a.t, T: a.T}; })()"""
      rows = []; rep = []
      for k, o, nm in GROUND:
        await pg.evaluate(f"cfmSpawn('{k}', {json.dumps(o)})"); T = await pg.evaluate("CFA_ST.cur.T")
        gaps = {}; t0 = time.time(); snaps = []; want = [.15, .3, .45, .6, .75]
        while True:
          m = await pg.evaluate(MEAS)
          if not m: break
          if .5 < m['t'] < m['T'] - .5: gaps.setdefault(m['k'] or '-', []).append(m['gap'])
          if want and m['t'] >= want[0] * T:
            want.pop(0); cw = 180 if k == 'cat' else 120; png = await pg.screenshot(clip={'x': m['x'] - cw / 2, 'y': m['y'] - cw * .4, 'width': cw, 'height': cw * .4667})
            im = Image.open(io.BytesIO(png)).resize((360, 168), Image.NEAREST); d = ImageDraw.Draw(im)
            d.rectangle((0, 0, 360, 18), fill=(20, 12, 16)); d.text((6, 4), f"{nm}  {m['k'] or ''}  t={m['t']:.1f}s  Luecke={m['gap']:.1f}px", fill=(255, 224, 138))
            snaps.append(im)
          await pg.wait_for_timeout(30)
        rows.append(snaps)
        rep.append(nm + ': ' + ', '.join(f"{kk} max {max(v):.1f} / min {min(v):.1f}" for kk, v in gaps.items()))
        await pg.wait_for_timeout(400)
      sh = Image.new('RGB', (360 * 5 + 8 * 4, 168 * len(rows) + 8 * (len(rows) - 1)), (40, 30, 34))
      for j, r in enumerate(rows):
        for i, t in enumerate(r[:5]): sh.paste(t, (i * 368, j * 176))
      sh.save('/tmp/citadel2/feet_sheet.png'); print('\n'.join(rep))
    elif len(sys.argv) > 1 and sys.argv[1] == 'frames':
      # Bild für Bild mit virtueller Uhr (unabhängig von der Rechnerlast): RAF/performance.now übernehmen, je Bild 1/FPS s weiter, Screenshot
      import shutil; FPS = 12; FD = '/tmp/citadel2/fr_anim' + (sys.argv[2].replace(',', '_') if PART is not None else ''); shutil.rmtree(FD, ignore_errors=True); os.makedirs(FD)
      await pg.evaluate("""() => { window.__vt = performance.now(); window.__q = []; performance.now = () => window.__vt;
        window.requestAnimationFrame = cb => (window.__q.push(cb), window.__q.length); window.cancelAnimationFrame = () => {};
        window.__adv = dt => { window.__vt += dt * 1000; const q = window.__q; window.__q = []; q.forEach(cb => cb(window.__vt)); };
        document.getElementById('cfmLbl').style.transition = 'none'; }""")
      n = 0
      async def shot(k=1):
        nonlocal n
        png = await pg.screenshot(type='jpeg', quality=90)
        for _ in range(k): open(f'{FD}/{n:05d}.jpg', 'wb').write(png); n += 1
      await shot(3)
      for i, (k, o) in enumerate(SEQ):
        if PART is not None and i not in PART: continue
        js = json.dumps(o).replace('"OWL"', 'CIT_CAMP_SPOTS.owl').replace('"SPI"', 'CIT_CAMP_SPOTS.spider')
        await pg.evaluate(f"""() => {{ const l = document.getElementById('cfmLbl'); l.textContent = '{i + 1}/{len(SEQ)}  ' + CFM['{k}'].name; l.style.opacity = 1;
          cfmSpawn('{k}', {js}); }}""")
        while True:
          st = await pg.evaluate(f"(() => {{ __adv({1 / FPS}); const a = CFA_ST.cur; if(a && a.t > a.T - .3) document.getElementById('cfmLbl').style.opacity = 0; return !!a; }})()")
          await shot()
          if not st: break
        await shot(3)
      subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{FD}/%05d.jpg', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', VOUT], check=True)
      print('frames', n, 'dur', round(n / FPS, 1))
    elif len(sys.argv) > 1 and sys.argv[1] == 'sheet':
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
      sh.save('/tmp/citadel2/animals_sheet.png')
    elif not vid:
      await pg.evaluate("cfmSpawn('cat', {x:1190, dir:-1})"); await pg.wait_for_timeout(3600)
      await pg.screenshot(path='/tmp/citadel2/campfire.png')
    else:
      await pg.wait_for_timeout(1500); ts = time.time() - t0 - .6
      for i, (k, o) in enumerate(SEQ):
        if PART is not None and i not in PART: continue
        js = json.dumps(o).replace('"OWL"', 'CIT_CAMP_SPOTS.owl').replace('"SPI"', 'CIT_CAMP_SPOTS.spider')
        T = await pg.evaluate(f"""() => {{ const l = document.getElementById('cfmLbl'); l.textContent = '{i + 1}/{len(SEQ)}  ' + CFM['{k}'].name; l.style.opacity = 1;
          const a = cfmSpawn('{k}', {js}); return a ? a.T : -1; }}""")
        for _ in range(600):
          if await pg.evaluate("!CFA_ST.cur || CFA_ST.cur.t > CFA_ST.cur.T - .3"): break
          await pg.wait_for_timeout(100)
        await pg.evaluate("document.getElementById('cfmLbl').style.opacity = 0")
        for _ in range(100):
          if await pg.evaluate("!CFA_ST.cur"): break
          await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(400)
      te = time.time() - t0
    print('ERRS', errs[:5])
    path = await pg.video.path() if vid else None
    await ctx.close(); await b.close()
    if vid:
      subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{ts:.2f}', '-i', path, '-t', f'{te - ts:.2f}', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', VOUT], check=True)
      print('dur', round(te - ts, 1))
asyncio.run(main())
