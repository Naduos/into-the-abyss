"""Videos der Elite-/Boss-Angriffe (eliteatk.js) im echten Kampf, Bild für Bild mit virtueller Uhr.
python3 tools/eliteatk/shoot.py <name> [still]   (Spezifikation in SPEC unten) -> /tmp/eliteatk/<name>.mp4
GAME=/tmp/eliteatk/g.html (private Kopie der gebauten HTML)."""
import asyncio, sys, os, json, subprocess, base64, shutil
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = '/tmp/eliteatk/'; GAME = os.environ.get('GAME', OUT + 'g.html')
VCLOCK = open(D + '../biome_draft/citadel/vclock.js').read()
STEP = open(D + 'step.js').read()
SPEC = json.load(open(D + 'spec.json'))

async def setup(pg, sp):
  await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:')) else r.abort())
  await pg.add_init_script(VCLOCK)
  await pg.goto('file://' + GAME, wait_until='domcontentloaded', timeout=120000)
  for _ in range(30): await pg.evaluate("__vc.tick(100)")
  party = await pg.evaluate("""(want)=>{ const out={}; for(const [h,L] of Object.entries(SPECS)) for(const s of L) if(want.includes(s.id) && !out[h]) out[h]=s.id; return out; }""", sp.get('party', ['druid', 'deadeye', 'tidecaller', 'stormweaver']))
  party = dict(list(party.items())[:sp.get('np', 3)])
  await pg.evaluate("""([party, spawn, biome])=>{ OPT.speed=8; const ids=Object.keys(party);
    spawnEnemies = kind => { const list = (new Function('return (' + spawn + ')'))(); return {list, special:null}; };
    const _cb=chooseBiome; chooseBiome=function(){ S.biomesSeen=BIOME_KEYS.filter(k=>k!==biome); const r=_cb(); S.biomesSeen=[biome]; S.biomeIdx=0; return r; };
    dispatch({t:'start', seed:7, roles:Object.fromEntries(ids.map(id=>[id,'host'])), party:ids, specs:party, formation:ids, mode:'solo'}); }""", [party, sp['spawn'], sp.get('biome', 'forest')])
  for i in range(400):
    if await pg.evaluate("S.phase==='hero' && !busy()"): break
    await pg.evaluate(STEP); await pg.evaluate("__vc.tick(250)")
  await pg.evaluate("""()=>{ document.querySelectorAll('#overlay,#specScreen,#banner').forEach(e=>e.classList.remove('show')); OPT.speed=1;
    heroList().forEach(h=>{ h.maxHp=Math.max(h.maxHp,150); h.hp=h.maxHp; updateUnit(h); }); refreshUI(); }""")
  if sp.get('post'): await pg.evaluate(sp['post'])
  for _ in range(30): await pg.evaluate("__vc.tick(50)")

async def run(name, still=False):
  sp = SPEC[name]
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage'])
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('C ' + m.text[:300]) if m.type == 'error' else None)
    await setup(pg, sp)
    if still:
      for js in sys.argv[2:]:
        print('>>', await pg.evaluate(js))
        for _ in range(4): await pg.evaluate("__vc.tick(40)")
      await pg.screenshot(path=OUT + 'probe.png'); await b.close(); return
    fr = OUT + 'fr_' + name + '/'; shutil.rmtree(fr, ignore_errors=True); os.makedirs(fr)
    cdp = await pg.context.new_cdp_session(pg); idx = [0]
    async def snap():
      r = await cdp.send('Page.captureScreenshot', {'format':'jpeg', 'quality':88})
      open(fr + f'{idx[0]:04d}.jpg', 'wb').write(base64.b64decode(r['data'])); idx[0] += 1
    FPS = 25; DT = 1000 / FPS
    async def hold(ms):
      for _ in range(int(ms / DT)): await pg.evaluate(f"__vc.tick({DT})"); await snap()
    await hold(400)
    for st in sp['seq']:
      ei = st.get('e', 0)
      await pg.evaluate("""([ei, it, pre])=>{ const e=S.enemies.filter(o=>!o.dead && !o.minion)[ei]; window.__E=e; e.intent=Object.assign({}, it); e.intentDone=false; if(pre) (new Function('e', pre))(e);
        heroList().forEach(h=>{ if(!h.dead){ h.hp=h.maxHp; h.block=0; updateUnit(h); } }); updateUnit(e); refreshUI(); }""", [ei, st['it'], st.get('pre')])
      await hold(st.get('wait', 500))
      await pg.evaluate("()=>{ window.__done=false; S.phase='enemy'; S.actor=__E; enemyAct(__E).catch(x=>console.error(x)).finally(()=>{ S.actor=null; window.__done=true; }); }")
      for _ in range(200):
        await pg.evaluate(f"__vc.tick({DT})"); await snap()
        if await pg.evaluate("window.__done"): break
      await pg.evaluate("S.phase='hero'; refreshUI()")
      await hold(st.get('after', 450))
    print(name, 'frames', idx[0], 'errs', errs[:4])
    await b.close()
  subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', fr + '%04d.jpg', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', OUT + name + '.mp4'], check=True)
  print('video', OUT + name + '.mp4')

asyncio.run(run(sys.argv[1], len(sys.argv) > 2))
