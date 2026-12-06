"""Entwurfs-Vorschau Citadel-Events (buddy, pawn, tram, replicator) in einer Kopie der echten Spieldatei.
python3 shoot_events.py ref|shots|video   (GAME=/tmp/citadel_events/g.html, Ausgabe /tmp/citadel_events)
ref   = bestehende Events als Stil-Vorlage (ref/*.png)
shots = <ev>_scene.png, <ev>_cards.png, <ev>_screen.png
video = tram_tunnel.mp4 (Bild für Bild: Uhren der Animationen werden je Bild weitergestellt, lastunabhängig)"""
import asyncio, sys, os, json, shutil, subprocess
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)); GAME = os.environ.get('GAME', '/tmp/citadel_events/g.html'); OUT = '/tmp/citadel_events'
BOT = open(os.path.join(D, '..', '..', 'sim_bot.js')).read()
ART = open(os.path.join(D, 'events_art.js')).read()
PARTY = ['knight', 'mage', 'brawler', 'assassin']
async def boot(p, n=4):
  b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage'])
  pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.errs = []
  pg.on('pageerror', lambda e: pg.errs.append(str(e)[:300]))
  await pg.route('**/*', lambda r: r.abort() if r.request.url.startswith('http') else r.continue_()); pg.set_default_timeout(180000)
  await pg.goto('file://' + GAME, wait_until='domcontentloaded', timeout=180000); await pg.wait_for_timeout(1500)
  party = PARTY[:n]; roles = {k: 'host' for k in party}
  await pg.evaluate(f"hideTitle&&hideTitle(); OPT.speed=20; dispatch({{t:'start',seed:5,roles:{json.dumps(roles)},party:{json.dumps(party)},mode:'solo',specs:{{knight:'templar',mage:'elemental',brawler:'knockout',assassin:'thief'}}}})")
  await pg.add_script_tag(content=BOT)
  for _ in range(400):
    if await pg.evaluate("S.phase==='hero'||S.phase==='map'"): break
    if not await pg.evaluate('busy()'):
      a = await pg.evaluate('JSON.stringify(botStep(0))')
      if a != 'null': await pg.evaluate(f'botApply({a})')
    await pg.wait_for_timeout(60)
  return b, pg
async def event(pg, t, biome='forest'):
  await pg.evaluate(f"""(() => {{ S.biome = '{biome}'; S.biomeIdx = 2; S.room = 2; S.sinceElite = 0; S.evFight = null; S.enemies.forEach(e => e.dead = true);
    heroList().forEach((h, i) => {{ h.dead = false; h.hp = Math.round(h.maxHp * [1, .86, .7, .93][i]); h.gold = [140, 95, 210, 60][i]; updateUnit(h); }});
    S.phase = 'map'; S.mapOpts = ['event']; hideAllScreens(); dispatch({{t:'room', type:'event'}}); }})()""")
  for _ in range(100):
    if await pg.evaluate("S.phase==='event' && !!S.event"): break
    await pg.wait_for_timeout(100)
  await pg.evaluate(f"""(() => {{ S.event = {{type:'{t}', upgrades:0, tries:0, stage:'roll', mods:[]}}; if(EV2['{t}']) ev2Init(S.event);
    if(typeof evUi !== 'undefined') evUi.ev = null; roomScreen.innerHTML = ''; showEvent(); }})()""")
  await pg.wait_for_timeout(2500)
async def ref(p):
  b, pg = await boot(p, 2)
  for t, bi in [('stag', 'forest'), ('spring', 'forest'), ('buddy', 'forest'), ('ferry', 'night')]:
    await event(pg, t, bi); await pg.screenshot(path=f'{OUT}/ref/{t}.png')
  print('ERRS', pg.errs[:4]); await b.close()
EVS = ['buddy', 'pawn', 'tram', 'replicator']
async def shots(p):
  b, pg = await boot(p, 4)
  await pg.add_script_tag(content=ART); await pg.evaluate('citDraftInstall()')
  for t in (sys.argv[2:] or EVS):
    # Szenenbild allein
    await pg.evaluate(f"(() => {{ hideAllScreens(); const d = document.createElement('div'); d.id = 'citShot'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000'; d.innerHTML = CIT_EVBG['{t}'](); document.body.appendChild(d); d.querySelector('svg').style.cssText = 'width:100%;height:100%;display:block'; }})()")
    await pg.wait_for_timeout(900); await pg.screenshot(path=f'{OUT}/{t}_scene.png')
    # Optionskarten im echten ev2-Objekt-Stil, groß nebeneinander
    await pg.evaluate(f"(() => {{ const d = document.getElementById('citShot'); d.innerHTML = citCardSheet('{t}'); }})()")
    await pg.wait_for_timeout(700); await pg.screenshot(path=f'{OUT}/{t}_cards.png')
    await pg.evaluate("document.getElementById('citShot').remove()")
    # echtes Event-Layout
    await event(pg, t); await pg.evaluate("document.querySelectorAll('.banner,.gxtop').forEach(x => x.remove())")
    await pg.wait_for_timeout(600); await pg.screenshot(path=f'{OUT}/{t}_screen.png')
  print('ERRS', pg.errs[:4]); await b.close()
async def video(p):
  b, pg = await boot(p, 4)
  await pg.add_script_tag(content=ART); await pg.evaluate('citDraftInstall()')
  await event(pg, 'tram'); await pg.evaluate("document.querySelectorAll('.banner,.gxtop').forEach(x => x.remove())")
  FPS = 25; FD = f'{OUT}/fr_tram'; shutil.rmtree(FD, ignore_errors=True); os.makedirs(FD)
  # virtuelle Zeit: setTimeout/requestAnimationFrame/performance.now/Web-Animationen laufen nur, wenn wir sie weiterstellen
  await pg.evaluate(open(os.path.join(D, 'vclock.js')).read())
  n = 0
  async def snap(sec):
    nonlocal n
    for _ in range(int(sec * FPS)):
      await pg.evaluate(f'__vc.tick({1000 / FPS})')
      open(f'{FD}/{n:05d}.jpg', 'wb').write(await pg.screenshot(type='jpeg', quality=88)); n += 1
  await snap(1.0)
  box = await pg.evaluate("(() => { const r = document.querySelector('.ev2-obj[data-v=\"tunnel\"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()")
  await pg.mouse.move(box[0], box[1]); await snap(0.5)
  await pg.evaluate("(() => { S.event.votes[myRole()] = 'tunnel'; ev2Show(); })()"); await pg.mouse.move(5, 700); await snap(0.8)
  await pg.evaluate('citTramTunnel()')
  await snap(7.5)
  subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{FD}/%05d.jpg', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', f'{OUT}/tram_tunnel.mp4'], check=True)
  for k, s in [(30, 'a'), (75, 'b'), (110, 'c'), (170, 'd'), (230, 'e')]:
    if k < n: shutil.copy(f'{FD}/{k:05d}.jpg', f'{OUT}/tram_tunnel_{s}.jpg')
  print('frames', n, 'ERRS', pg.errs[:4]); await b.close()
async def rep(p):
  """Replicator: drei Videos (careful, over_ok, over_fail) im echten Event-Layout, Bild für Bild."""
  b, pg = await boot(p, 4)
  await pg.add_script_tag(content=ART); await pg.evaluate('citDraftInstall()')
  FPS = 25
  for kind, name in [(a, b_) for a, b_ in [('careful', 'replicator_careful'), ('ok', 'replicator_over_ok'), ('fail', 'replicator_over_fail')] if len(sys.argv) < 3 or a in sys.argv[2:]]:
    await event(pg, 'replicator'); await pg.evaluate("document.querySelectorAll('.banner,.gxtop').forEach(x => x.remove())")
    FD = f'{OUT}/fr_{name}'; shutil.rmtree(FD, ignore_errors=True); os.makedirs(FD)
    await pg.evaluate(open(os.path.join(D, 'vclock.js')).read()) if not await pg.evaluate('!!window.__vc') else None
    opt = {'careful': 'careful', 'ok': 'over', 'fail': 'over'}[kind]
    n = 0
    async def snap(sec):
      nonlocal n
      for _ in range(int(sec * FPS)):
        await pg.evaluate(f'__vc.tick({1000 / FPS})')
        open(f'{FD}/{n:05d}.jpg', 'wb').write(await pg.screenshot(type='jpeg', quality=88)); n += 1
    await snap(.6)
    box = await pg.evaluate(f"(() => {{ const r = document.querySelector('.ev2-obj[data-v=\"{opt}\"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }})()")
    await pg.mouse.move(box[0], box[1]); await snap(.5)
    # Wahl anzeigen (ohne echte Spiellogik – Entwurf), dann Animation
    await pg.evaluate(f"""(() => {{ const h = heroList()[0]; const ks = Object.keys(CARDS).filter(k => CARDS[k].spec === h.spec);
      const rar = '{kind}' === 'careful' ? 'rare' : 'epic'; const key = ks.find(k => CARDS[k].rarity === rar && CARDS[k].type === 'attack') || ks.find(k => CARDS[k].rarity === rar);
      const c = {{id:9901, key, gems:[evGem(3)], upgraded:'{kind}' !== 'careful', foil:'{kind}' !== 'careful'}};
      if('{kind}' === 'fail') c.gems.push(evGem(2));
      document.querySelector('.ev2-obj[data-v="{opt}"]').classList.add('mine'); window.__rp = citRepAnim('{kind}', h, c); }})()""")
    await pg.mouse.move(5, 700)
    await snap(9.5 if kind == 'fail' else 8.5)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{FD}/%05d.jpg', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', f'{OUT}/{name}.mp4'], check=True)
    for k in [40, 70, 100, 140, 180]:
      if k < n: shutil.copy(f'{FD}/{k:05d}.jpg', f'{OUT}/{name}_{k:03d}.jpg')
    print(name, 'frames', n)
  print('ERRS', pg.errs[:4]); await b.close()
async def main():
  async with async_playwright() as p:
    await {'ref': ref, 'shots': shots, 'video': video, 'rep': rep}[sys.argv[1]](p)
asyncio.run(main())
