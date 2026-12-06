"""Vorschau The Grand Marionettist (Entwurf in citadel.js, nichts eingebaut) in der echten Arena mit Citadel-Hintergrund.
python3 marionettist_shot.py [arena|states|heroes|icon|video|zoom] …  -> /tmp/citadel_art3/…
  arena   marionettist.png       Idle, 2 Helden mit Strings (Fäden-Overlay Kreuz → Held, Status-Kachel „Strings“)
  states  marionettist_states.png Zustandsbogen (EBA_STATES.marionettist)
  heroes  strings_heroes.png     4 Helden mit Strings 1–4
  icon    strings_icon.png       Status-Symbol in echten Kacheln + Randmessung wie tests/stfit_measure.py (strings_icon.json)
  video   marionettist.mp4       Idle → Tangle (Fäden schießen zu 2 Helden) → Idle → Curtain Call → Idle"""
import asyncio, sys, os, json, re, subprocess, time, base64
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = '/tmp/citadel_art3/'; GAME = os.environ.get('GAME', '/tmp/citadel_art/x/g.html')
BG = '/home/claude/dev/tools/biome_draft/citadel/citadel_bg.js'
STEP = open('/tmp/eld/step.js').read()
TIP = "Strings N: at the Curtain Call, you strike the ally with the most HP for 6 damage per String. Alone, you strike yourself. Cleanse cuts all Strings."

# Status „Strings“ + Fäden-Overlay (Seitenkoordinaten, über allen Einheiten, unter Karten/HUD-Overlays)
JS_HELP = r"""
window.mrInit = () => { SVG.stringsIcon = MARIO_STRINGS.icon(); STATUS.strings = {icon:'stringsIcon', tip:n => `%TIP%`.replace('N', n)}; DEBUFF_SET.add('strings');
  let ov = document.getElementById('mrOv'); if(!ov){ ov = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ov.id = 'mrOv';
    ov.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:40;overflow:visible'; document.body.appendChild(ov); }
  /* hintere Ebene: in den Einheiten-Container, vor allen Einheiten im DOM (Fäden laufen hinter fremden Helden durch) */
  let bk = document.getElementById('mrBk'); if(!bk && S.enemies && S.enemies[0]){ const par = S.enemies[0].el.parentElement; bk = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); bk.id = 'mrBk';
    bk.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:1px;pointer-events:none;overflow:visible;z-index:0'; par.insertBefore(bk, par.firstChild); } };
window.mrSet = (st, strings, mode) => {  /* st = Sprite-Zustand, strings = {heroIndex: n}, mode = idle|shoot|taut */
  const boss = S.enemies[0], hs = S.formation.map(id => S.heroes[id]).filter(Boolean);
  const keys = Object.keys(strings).map(Number);
  hs.forEach((h, i) => { if(strings[i]) h.status.strings = strings[i]; else delete h.status.strings; });
  try { refreshUI(); } catch(e){}
  boss.el.querySelector('.sprite').innerHTML = EBA_ART.marionettist({...st, used:keys.map((_, j) => j)});
  const ov = document.getElementById('mrOv'), bk = document.getElementById('mrBk'), br = bk.getBoundingClientRect(); let s = '', sb = '';
  keys.forEach((hi, j) => { const h = hs[hi]; const sp = h.el.querySelector('.sprite svg') || h.el.querySelector('.sprite'), r = sp.getBoundingClientRect();
    const a = boss.el.querySelector(`.ebaAnc[data-k=s${j}]`).getBoundingClientRect(), from = [a.x + a.width / 2, a.y + a.height / 2];
    const pts = [[r.x + r.width * .5, r.y + r.height * .12], [r.x + r.width * .8, r.y + r.height * .5], [r.x + r.width * .22, r.y + r.height * .48], [r.x + r.width * .42, r.y + r.height * .8]];
    const top = [r.right + 8, r.y + r.height * .3];
    s += MARIO_STRINGS.overlay(from, top, pts, strings[hi], mode, 'fan'); sb += MARIO_STRINGS.overlay(from, top, pts, strings[hi], mode, 'back'); });
  ov.innerHTML = s; bk.innerHTML = `<g transform="translate(${-br.x} ${-br.y})">${sb}</g>`; };
window.mrJerk = on => S.formation.map(id => S.heroes[id]).forEach(h => { if(!h || !h.status.strings) return; const sp = h.el.querySelector('.sprite');
  sp.style.transition = 'translate .18s ease-out, rotate .18s ease-out'; sp.style.translate = on ? '4px -7px' : ''; sp.style.rotate = on ? '4deg' : ''; });
""".replace('%TIP%', TIP)

async def setup(pg, party_ids=('druid', 'deadeye', 'tidecaller')):
  await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:')) else r.abort())
  await pg.goto('file://' + GAME, wait_until='domcontentloaded', timeout=90000); await pg.wait_for_timeout(900)
  await pg.add_script_tag(content=open(D + 'citadel.js').read() + JS_HELP)
  party = await pg.evaluate("""(want)=>{ const out={}; for(const [h,L] of Object.entries(SPECS)) for(const s of L) if(want.includes(s.id) && !out[h]) out[h]=s.id; return out; }""", list(party_ids))
  await pg.evaluate("""([party])=>{ OPT.speed=50; const ids=Object.keys(party);
    spawnEnemies = kind => ({list: [makeEnemy((BE.juggernaut.parts||[BE.juggernaut])[0], 1)], special:null});
    const _cb=chooseBiome; chooseBiome=function(){ S.biomesSeen=BIOME_KEYS.filter(k=>k!=='desert'); const r=_cb(); S.biomesSeen=['desert']; S.biomeIdx=0; return r; };
    dispatch({t:'start', seed:7, roles:Object.fromEntries(ids.map(id=>[id,'host'])), party:ids, specs:party, formation:ids, mode:'solo'}); }""", [party])
  for i in range(150):
    if await pg.evaluate("S.phase==='hero' && !busy()"): break
    await pg.evaluate(STEP); await pg.wait_for_timeout(120)
  if os.path.exists(BG):
    await pg.add_script_tag(content=open(BG).read() + """
BIOME_BG.citadel = CITADEL_BG; BIOME_FLOOR.citadel = 'bf-citadel';
{ const st = document.createElement('style'); st.textContent = CITADEL_FLOOR_CSS; document.head.appendChild(st); }
const _w = document.querySelector('#wall'); _w.dataset.biome = ''; _w.innerHTML = ''; setBiomeBg('citadel');""")
  await pg.evaluate("""()=>{ document.querySelectorAll('#overlay,#specScreen,#banner').forEach(e=>e.classList.remove('show'));
    const e=S.enemies[0]; e.el.querySelector('.sprite').innerHTML=EBA_ART.marionettist(); const nm=e.el.querySelector('.uname'); if(nm) nm.textContent='The Grand Marionettist';
    e.el.classList.add('elite'); try{ fieldGapFit(); }catch(x){} mrInit(); }""")
  await pg.wait_for_timeout(1200)

async def arena(b):
  pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
  await setup(pg); await pg.evaluate("mrSet({}, {0:2, 1:3}, 'idle')"); await pg.wait_for_timeout(600)
  await pg.screenshot(path=OUT + 'marionettist.png'); print('arena', errs[:3]); await pg.close()

async def heroes(b):
  pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
  await setup(pg, ('druid', 'deadeye', 'tidecaller', 'thornwarden', 'templar'))
  await pg.evaluate("mrSet({}, {0:1, 1:2, 2:3, 3:4}, 'idle')"); await pg.wait_for_timeout(600)
  await pg.screenshot(path=OUT + 'strings_heroes.png'); print('heroes', errs[:3]); await pg.close()

async def states(b, zoom=1.7, scale=1, out='marionettist_states.png'):
  pg = await b.new_page(viewport={'width':2000, 'height':1000}, device_scale_factor=scale); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
  await pg.set_content('<html><body style="margin:0;background:#1e1b26"></body></html>')   # leichtgewichtig: nur Renderer, kein Spiel
  await pg.add_script_tag(content=open(D + 'common.js').read() + open(D + 'citadel.js').read())
  await pg.evaluate("""(z)=>{ const o=document.createElement('div'); o.id='sh'; o.style.cssText='position:fixed;left:0;top:0;z-index:99999;display:flex;gap:8px;padding:10px;font:14px sans-serif;color:#ddd;background:#1e1b26';
      for(const [l,st] of EBA_STATES.marionettist){ const c=document.createElement('div'); c.style.cssText='background:#3a3546;border-radius:6px;padding:6px 6px 6px 40px;text-align:center';
        c.innerHTML='<div style="zoom:'+z+'">'+EBA_ART.marionettist({...st, anim:0})+'</div><div>'+l+'</div>'; o.appendChild(c); }
      document.body.appendChild(o); }""", zoom)
  await pg.wait_for_timeout(300); await pg.locator('#sh').screenshot(path=OUT + out); print('states', errs[:3]); await pg.close()

async def icon(b):
  src = open(D + '../../tests/stfit_measure.py').read(); js = re.search(r'JS = r"""(.*?)"""', src, re.S).group(1)
  js = js.replace("const keys = Object.keys(STATUS).filter(k=>STATUS[k] && (STATUS[k].icon || STATUS[k].iconFor));", "const keys = ['strings','weak','vulnerable'];")
  pg = await b.new_page(viewport={'width':1200, 'height':300}, device_scale_factor=4); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
  await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:')) else r.abort()); await pg.goto('file://' + GAME, wait_until='domcontentloaded', timeout=90000); await pg.wait_for_timeout(1200)
  await pg.add_script_tag(content=open(D + 'citadel.js').read() + JS_HELP); await pg.evaluate("mrInit()")
  res = await pg.evaluate(js); json.dump(res, open(OUT + 'strings_icon.json', 'w'), indent=0)
  await pg.evaluate("document.getElementById('icw').style.width='420px'")
  await pg.locator('#icw').screenshot(path=OUT + 'strings_icon.png')
  for r in res: print(r['k'], r['mode'], {k: round(v, 2) for k, v in r['o'].items()})
  print('icon', errs[:3]); await pg.close()

async def video(b, fps=15):
  """Bild für Bild mit angehaltener Zeit (SMIL setCurrentTime, Web-Animations currentTime) – unabhängig von Rechnerlast."""
  pg = await b.new_page(viewport={'width':1280, 'height':720}); await setup(pg)
  fr = OUT + 'vframes/'; os.makedirs(fr, exist_ok=True)
  for x in os.listdir(fr): os.remove(fr + x)
  await pg.evaluate("""()=>{ window.mrNow = 0; const _set = window.mrSet; window.mrSet = (...a) => { _set(...a);
      [S.enemies[0].el.querySelector('.sprite svg'), document.getElementById('mrOv'), document.getElementById('mrBk')].forEach(e => e && (e.dataset.t0 = mrNow)); };
    window.mrFrame = t => { mrNow = t; document.querySelectorAll('svg').forEach(e => { if(e.ownerSVGElement || !e.pauseAnimations) return; e.pauseAnimations(); e.setCurrentTime(Math.max(0, t - (+e.dataset.t0 || 0))); });
      document.getAnimations().forEach(a => { try { a.pause(); a.currentTime = t * 1000; } catch(x){} }); };
    window.mrJerk = on => S.formation.map(id => S.heroes[id]).forEach(h => { if(!h || !h.status.strings) return; const sp = h.el.querySelector('.sprite'); sp.style.translate = on ? '4px -7px' : ''; sp.style.rotate = on ? '4deg' : ''; }); }""")
  # Ablauf: (Startzeit s, JS)
  plan = [(0, "mrSet({}, {}, 'idle')"), (2.6, "mrSet({tangle:1}, {0:2, 1:2}, 'shoot')"), (4.0, "mrSet({}, {0:2, 1:2}, 'idle')"),
          (6.4, "mrSet({curtain:1}, {0:2, 1:2}, 'taut'); mrJerk(1)"), (8.4, "mrJerk(0); mrSet({}, {0:2, 1:2}, 'idle')")]
  T = 10.0; k = 0; cdp = await pg.context.new_cdp_session(pg); t0 = time.time()
  for i in range(int(T * fps)):
    t = i / fps
    while k < len(plan) and plan[k][0] <= t + 1e-6:
      await pg.evaluate(f"mrNow = {t}; " + plan[k][1]); k += 1
    await pg.evaluate(f"mrFrame({t})")
    for _ in range(5):
      try: r = await cdp.send('Page.captureScreenshot', {'format':'jpeg', 'quality':92}); break
      except Exception as e: print('retry', i, str(e)[:60]); await pg.wait_for_timeout(1500)
    open(fr + f'{i:04d}.jpg', 'wb').write(base64.b64decode(r['data']))
  await pg.close()
  subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', fr + '%04d.jpg', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', OUT + 'marionettist.mp4'], check=True)
  print('video ok')

def mark_end(path):
  """Zeit (s) direkt nach dem letzten Magenta-Bild der Startmarke."""
  raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', 'fps=25,scale=8:8', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
  last = 0
  for i in range(len(raw) // 192):
    r, g, b = raw[i * 192 + 96: i * 192 + 99]
    if r > 200 and g < 60 and b > 200: last = i
  return (last + 2) / 25

async def main():
  os.makedirs(OUT, exist_ok=True)
  names = sys.argv[1:] or ['arena', 'states', 'heroes', 'icon', 'video']
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for nm in names:
      if nm == 'zoom': await states(b, 1.7, 2, 'zoom.png')
      else: await globals()[nm](b)
    await b.close()
asyncio.run(main())
