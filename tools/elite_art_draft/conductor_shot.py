"""Vorschau The Conductor (Entwurf citadel_conductor.js, nichts eingebaut) in der echten Arena auf dem Tram-Dach.
python3 conductor_shot.py [arena|states|icons|video] …  -> /tmp/citadel_art4/conductor*.png / conductor.mp4"""
import asyncio, sys, os, json, re, subprocess, base64
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = '/tmp/citadel_art4/'; GAME = os.environ.get('GAME', '/tmp/citadel_art4/x/g.html')
STEP = open('/tmp/eld/step.js').read()
TT = "Timetable N: the tram passes under a low bridge in N rounds. In that round, every Attack card a hero plays strikes that hero for 7 damage, ignoring Block. Unremovable."
LB = "Low Bridge: every Attack card you play this round strikes you for 7 damage. Ignores Block. Skills, Block and Power cards are safe. Unremovable."
JS_HELP = r"""
window.cdInit = () => { for(let k = 0; k <= 3; k++) SVG['timetable' + k] = CONDUCTOR_FX.timetable(k); SVG.lowBridgeIcon = CONDUCTOR_FX.lowBridge();
  STATUS.timetable = {icon:'timetable3', iconFor:u => 'timetable' + Math.min(3, (u.status && u.status.timetable) || 0), tip:n => `%TT%`.replace('N', n), locked:true};
  STATUS.lowBridge = {icon:'lowBridgeIcon', tip:() => `%LB%`, locked:true}; };
""".replace('%TT%', TT).replace('%LB%', LB)
BGJS = """
document.getElementById('wall').innerHTML = '<svg viewBox="0 0 1280 470" preserveAspectRatio="xMidYMax slice" style="position:absolute;inset:0;width:100%;height:100%"><g id="cdBg">' + CONDUCTOR_FX.tramBg() + '</g><g id="cdBridge"></g></svg>';
{ const st = document.createElement('style'); st.textContent = TRAM_FLOOR_CSS; document.head.appendChild(st); const f = document.getElementById('floor'); f.className = (f.className || '').replace(/bf-\\S+/g, '') + ' bf-tram'; }
"""

async def setup(pg, party_ids=('druid', 'deadeye', 'tidecaller')):
  await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:')) else r.abort())
  await pg.goto('file://' + GAME, wait_until='domcontentloaded', timeout=90000); await pg.wait_for_timeout(900)
  await pg.add_script_tag(content=open(D + 'citadel_conductor.js').read() + JS_HELP)
  party = await pg.evaluate("""(want)=>{ const out={}; for(const [h,L] of Object.entries(SPECS)) for(const s of L) if(want.includes(s.id) && !out[h]) out[h]=s.id; return out; }""", list(party_ids))
  await pg.evaluate("""([party])=>{ OPT.speed=50; const ids=Object.keys(party);
    spawnEnemies = kind => ({list: [makeEnemy((BE.juggernaut.parts||[BE.juggernaut])[0], 1)], special:null});
    const _cb=chooseBiome; chooseBiome=function(){ S.biomesSeen=BIOME_KEYS.filter(k=>k!=='desert'); const r=_cb(); S.biomesSeen=['desert']; S.biomeIdx=0; return r; };
    dispatch({t:'start', seed:7, roles:Object.fromEntries(ids.map(id=>[id,'host'])), party:ids, specs:party, formation:ids, mode:'solo'}); }""", [party])
  for i in range(150):
    if await pg.evaluate("S.phase==='hero' && !busy()"): break
    await pg.evaluate(STEP); await pg.wait_for_timeout(120)
  await pg.add_script_tag(content=BGJS)
  await pg.evaluate("""()=>{ document.querySelectorAll('#overlay,#specScreen,#banner').forEach(e=>e.classList.remove('show'));
    const e=S.enemies[0]; e.maxHp=e.hp=Math.round(90*1.0); e.block=0; e.el.querySelector('.sprite').innerHTML=EBA_ART.conductor(); const nm=e.el.querySelector('.uname'); if(nm) nm.textContent='The Conductor';
    e.el.classList.add('elite'); if(!e.el.querySelector('.regrowTag')){ const rt=document.createElement('div'); rt.className='regrowTag'; rt.style.display='none'; e.el.appendChild(rt); } cdInit(); e.status={timetable:3}; e.intent={name:'Ticket Punch', dmg:11, hits:1}; try{ fieldGapFit(); updateUnit(e); refreshUI(); }catch(x){ console.log('uu0', x.stack.split(String.fromCharCode(10)).slice(0,3).join('|')); } }""")
  await pg.wait_for_timeout(1200)

async def arena(b):
  pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
  pg.on('console', lambda m: print('LOG', m.text[:300]) if m.text.startswith('uu') else None)
  await setup(pg); await pg.wait_for_timeout(400)
  await pg.screenshot(path=OUT + 'conductor.png')
  # Brückenrunde als zweites Bild
  await pg.evaluate("""()=>{ const e=S.enemies[0]; e.status={timetable:0}; e.block=16; e.intent={name:'All Aboard!', dmg:10, hits:1, atk:'area'}; e.el.querySelector('.sprite').innerHTML=EBA_ART.conductor({bridge:1});
    heroList().forEach(h=>h.status.lowBridge=1); document.getElementById('cdBridge').innerHTML=CONDUCTOR_FX.bridgeBand(.4,1); try{ updateUnit(e); }catch(x){ console.log('uu', x.stack.split(String.fromCharCode(10))[1]); } refreshUI(); }""")
  await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + 'conductor_bridge.png'); print('arena', errs[:3]); await pg.close()

async def states(b):
  pg = await b.new_page(viewport={'width':1900, 'height':700}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
  await pg.set_content('<html><body style="margin:0;background:#1e1b26"></body></html>')
  await pg.add_script_tag(content=open(D + 'common.js').read() + open(D + 'citadel_conductor.js').read())
  await pg.evaluate("""()=>{ const o=document.createElement('div'); o.id='sh'; o.style.cssText='position:fixed;left:0;top:0;display:flex;gap:8px;padding:10px;font:14px sans-serif;color:#ddd;background:#1e1b26';
      for(const [l,st] of EBA_STATES.conductor){ const c=document.createElement('div'); c.style.cssText='background:#3a3546;border-radius:6px;padding:6px 6px 6px 30px;text-align:center';
        c.innerHTML='<div style="zoom:1.5">'+EBA_ART.conductor({...st, anim:0})+'</div><div>'+l+'</div>'; o.appendChild(c); } document.body.appendChild(o); }""")
  await pg.wait_for_timeout(300); await pg.locator('#sh').screenshot(path=OUT + 'conductor_states.png'); print('states', errs[:3]); await pg.close()

async def icons(b):
  src = open(D + '../../tests/stfit_measure.py').read(); js = re.search(r'JS = r"""(.*?)"""', src, re.S).group(1)
  js = js.replace("const keys = Object.keys(STATUS).filter(k=>STATUS[k] && (STATUS[k].icon || STATUS[k].iconFor));", "const keys = ['timetable','lowBridge','weak','vulnerable'];")
  js = js.replace("status:{}", "status:{timetable:window.__tt ?? 3}")
  pg = await b.new_page(viewport={'width':1200, 'height':300}, device_scale_factor=4); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
  await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:')) else r.abort()); await pg.goto('file://' + GAME, wait_until='domcontentloaded', timeout=90000); await pg.wait_for_timeout(1200)
  await pg.add_script_tag(content=open(D + 'citadel_conductor.js').read() + JS_HELP); await pg.evaluate("cdInit()")
  res = []
  for tt in (3, 0):
    await pg.evaluate(f"window.__tt={tt}; document.getElementById('icw') && document.getElementById('icw').remove()")
    r = await pg.evaluate(js); res += [dict(x, tt=tt) for x in r]
    await pg.evaluate("document.getElementById('icw').style.width='460px'")
    await pg.locator('#icw').screenshot(path=OUT + f'_ic{tt}.png')
  json.dump(res, open(OUT + 'conductor_icons.json', 'w'), indent=0)
  for r in res: print(r['tt'], r['k'], r['mode'], {k: round(v, 2) for k, v in r['o'].items()})
  print('icons', errs[:3]); await pg.close()
  subprocess.run(['python3', '-c', f"from PIL import Image; a=Image.open('{OUT}_ic3.png'); b=Image.open('{OUT}_ic0.png'); c=Image.new('RGB',(max(a.width,b.width),a.height+b.height),'#1a1424'); c.paste(a,(0,0)); c.paste(b,(0,a.height)); c.save('{OUT}conductor_icons.png')"], check=True)

async def video(b, fps=20):
  """Bild für Bild (SMIL angehalten + gesetzt, Web-Animations currentTime) – unabhängig von Rechnerlast."""
  pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
  await setup(pg)
  fr = OUT + 'cframes/'; os.makedirs(fr, exist_ok=True)
  for x in os.listdir(fr): os.remove(fr + x)
  await pg.add_script_tag(path=D + 'conductor_video.js')
  T = 19.0; cdp = await pg.context.new_cdp_session(pg)
  for i in range(int(T * fps)):
    await pg.evaluate(f"cdFrame({i / fps})")
    for _ in range(5):
      try: r = await cdp.send('Page.captureScreenshot', {'format':'jpeg', 'quality':90}); break
      except Exception as e: print('retry', i, str(e)[:60]); await pg.wait_for_timeout(1500)
    open(fr + f'{i:04d}.jpg', 'wb').write(base64.b64decode(r['data']))
  print('video errs', errs[:3]); await pg.close()
  subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', fr + '%04d.jpg', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', OUT + 'conductor.mp4'], check=True)
  print('video ok')

async def measure(b):
  pg = await b.new_page(viewport={'width':1280, 'height':720}); await setup(pg)
  print(await pg.evaluate('''S.formation.map(id=>{const h=S.heroes[id]; const a=h.el.querySelector('.sprite').getBoundingClientRect(), s=h.el.querySelector('.sprite svg'); const b=s?s.getBoundingClientRect():null; return [id,[a.x,a.y,a.width,a.height].map(Math.round), b&&[b.x,b.y,b.width,b.height].map(Math.round)]})'''))
  await pg.close()

async def main():
  os.makedirs(OUT, exist_ok=True)
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage'])
    for nm in sys.argv[1:] or ['arena', 'states', 'icons', 'video']: await globals()[nm](b)
    await b.close()
asyncio.run(main())
