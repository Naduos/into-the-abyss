"""Videos der Citadel-Elites/Boss/Grimhorn (citadel_p3atk.js): alle Angriffe + Tod, Bild für Bild mit virtueller Uhr (wie shoot.py).
python3 tools/eliteatk/cit_shoot.py <name> [still js...]  -> /tmp/cit_anim/<name>.mp4   (GAME=/tmp/cit_anim/g.html private Kopie)
Schritte: {it, e, pre, wait, after} Absicht ausführen · {kill:i, after} Gegner i töten · {js, after} beliebiges JS (async erlaubt) · {hold}."""
import asyncio, sys, os, json, subprocess, base64, shutil
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = '/tmp/cit_anim/'; GAME = os.environ.get('GAME', OUT + 'g.html')
VCLOCK = open(D + '../biome_draft/citadel/vclock.js').read(); STEP = open(D + 'step.js').read()
P = lambda n: f"(BE.{n}.parts||[BE.{n}]).map(p=>makeEnemy(p,1))"
A = lambda e, it, **k: dict(dict(e=e, it=it, wait=500, after=650), **k)
BOSS = "(()=>{ S.biome='citadel'; return spawnBiome('boss').list; })()"
SPEC = {
 'twins': {'biome':'citadel', 'spawn':P('gearworktwins'), 'seq':[
   A(0, {'atk':'front','dmg':9,'elx':'pincer','name':'Pincer'}), A(1, {'atk':'back','dmg':9,'elx':'pincer','name':'Pincer'}),
   A(0, {'atk':'pierce','dmg':7,'elx':'crossfire','name':'Crossfire'}), A(1, {'atk':'pierce','dmg':7,'elx':'crossfire','name':'Crossfire'}),
   A(0, {'block':8,'elx':'mainspring','name':'Mainspring'}), {'kill':0,'after':1500}, {'kill':0,'after':1500}]},
 'greatclock': {'biome':'citadel', 'spawn':P('greatclock'), 'seq':[
   A(0, {'atk':'front','dmg':15,'elx':'pendulum','name':'Pendulum Swing'}), A(0, {'atk':'splash','dmg':9,'elx':'cogspit','name':'Cog Spit'}),
   A(0, {'block':12,'elx':'chime','name':'Chime'}), A(0, {'atk':'aoe','dmg':22,'elx':'toll','name':'Midnight Toll'}, pre="e.elv.h=0;"), {'kill':0,'after':1600}]},
 'marionettist': {'biome':'citadel', 'spawn':P('marionettist'), 'seq':[
   A(0, {'atk':'normal','dmg':7,'elx':'tangle','name':'Tangle'}, pre="e.intent.tg=heroList().slice(0,2).map(h=>h.id);"),
   A(0, {'atk':'front','dmg':14,'block':8,'elx':'jig','name':'Jig'}),
   A(0, {'elx':'curtain','name':'Curtain Call'}, pre="const L=formationLiving(); L.forEach(h=>h.status.strings=2); e.intent.cc=[[L[0].id,L[1].id],[L[1].id,L[0].id]]; updateUnit(e); L.forEach(updateUnit);", after=900),
   {'kill':0,'after':1700}]},
 'gearheart': {'biome':'citadel', 'spawn':BOSS, 'np':3, 'seq':[
   A(2, {'name':'Directing','elx':'direct'}), A(0, {'atk':'front','dmg':20,'elx':'buzzsaw','name':'Buzzsaw'}),
   A(3, {'atk':'back','dmg':17,'elx':'shell','name':'Back-Row Shell'}),
   A(1, {'atk':'back','dmg':10,'elx':'haul','name':'Haul In'}, after=900), A(4, {'elx':'patch','name':'Patch Up','block':10}, pre="S.enemies.find(o=>o.elk==='armsaw').hp-=10;"),
   {'kill':0,'after':1100}, A(1, {'atk':'normal','dmg':8,'elx':'jet','name':'Steam Jet'}),
   {'js':"(async()=>{ const b=S.enemies.find(o=>o.elk==='gearheart'); b.phase=2; await BOSS_PHASES.b_gearheart[2].enter(b); updateUnit(b); })()", 'after':1200},
   A(1, {'atk':'aoe','dmg':6,'elx':'pulse','name':'Dome Pulse'}),
   {'js':"(async()=>{ const b=S.enemies.find(o=>o.elk==='gearheart'); b.phase=3; await BOSS_PHASES.b_gearheart[3].enter(b); updateUnit(b); })()", 'after':1300},
   A(1, {'atk':'aoe','dmg':6,'elx':'spark','name':'Spark Spray'}), A(1, {'atk':'front','dmg':14,'elx':'flail','name':'Flail'}),
   A(1, {'atk':'aoe','dmg':24,'elx':'meltdown','name':'Meltdown'}, after=1000), {'killk':'gearheart','after':2300}]},
 'dreadnought': {'biome':'citadel', 'spawn':P('juggernaut'), 'seq':[
   A(0, {'block':14,'atk':'normal','dmg':7,'name':'Grind'}), A(0, {'atk':'pierce','dmg':8,'brittle':1,'elx':'pw','name':'Piston Punch'}),
   A(0, {'atk':'front','dmg':14,'elx':'pw','name':'Steamroll'}), A(0, {'atk':'pierce','dmg':12,'elx':'fs','name':'Full Steam!'}),
   A(0, {'elx':'vent','name':'Venting'}, pre="e.passive.overheated=1;updateUnit(e);"), {'kill':0,'after':1600}]},
 'grimhorn': {'biome':'mountain', 'spawn':P('grimhorn'), 'seq':[
   A(0, {'atk':'front','dmg':12,'elx':'trample','name':'Trample'}), A(1, {'atk':'normal','dmg':6,'elx':'spot','name':'Spot Prey'}),
   A(1, {'atk':'pierce','dmg':8,'elx':'spear','name':'Spear Toss'}), A(0, {'atk':'splash','dmg':8,'elx':'sweep','name':'Tusk Sweep'}),
   A(1, {'elx':'horn','name':'War Horn'}), A(0, {'block':12,'elx':'bellow','name':'Bellow'}),
   A(0, {'atk':'front','dmg':6,'hits':2,'elx':'gore','name':'Gore'}), {'kill':0,'after':1800},
   A(0, {'block':10,'elx':'shield','name':'Shield Up'}), A(0, {'atk':'front','dmg':10,'elx':'axe','name':'Axe Chop'}), {'kill':0,'after':1500}]},
}
async def setup(pg, sp):
  await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:')) else r.abort())
  await pg.add_init_script(VCLOCK)
  await pg.goto('file://' + GAME, wait_until='domcontentloaded', timeout=120000)
  for _ in range(30): await pg.evaluate("__vc.tick(100)")
  party = await pg.evaluate("""(want)=>{ const out={}; for(const [h,L] of Object.entries(SPECS)) for(const s of L) if(want.includes(s.id) && !out[h]) out[h]=s.id; return out; }""", ['druid', 'deadeye', 'tidecaller', 'stormweaver'])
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
  await pg.evaluate("(b)=>{ try { if(S.biome!==b){ S.biome=b; setBiomeBg(b); } } catch(x){ console.error(x); } }", sp.get('biome', 'forest'))
  for _ in range(30): await pg.evaluate("__vc.tick(50)")

async def run(name, still=False):
  sp = SPEC[name]
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage'])
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('C ' + m.text[:300]) if m.type == 'error' else None)
    await setup(pg, sp)
    if still:
      for js in sys.argv[3:]:
        print('>>', await pg.evaluate(js))
        for _ in range(int(os.environ.get('TK', '4'))): await pg.evaluate("__vc.tick(40)")
      await pg.screenshot(path=OUT + sys.argv[2]); print('errs', errs[:4]); await b.close(); return
    fr = OUT + 'fr_' + name + '/'; shutil.rmtree(fr, ignore_errors=True); os.makedirs(fr)
    cdp = await pg.context.new_cdp_session(pg); idx = [0]
    async def snap():
      r = await cdp.send('Page.captureScreenshot', {'format':'jpeg', 'quality':86})
      open(fr + f'{idx[0]:04d}.jpg', 'wb').write(base64.b64decode(r['data'])); idx[0] += 1
    FPS = 25; DT = 1000 / FPS
    async def hold(ms):
      for _ in range(int(ms / DT)): await pg.evaluate(f"__vc.tick({DT})"); await snap()
    await hold(400)
    for st in sp['seq']:
      if 'kill' in st or 'killk' in st:
        await pg.evaluate("""([i,k])=>{ const e = k ? S.enemies.find(o=>o.elk===k) : S.enemies.filter(o=>!o.dead && !o.minion)[i]; e.hp=0; killEnemy(e); refreshUI(); }""", [st.get('kill', 0), st.get('killk')])
        await hold(st.get('after', 1200)); continue
      if 'js' in st:
        await pg.evaluate("(js)=>{ window.__done=false; Promise.resolve((new Function('return ' + js))()).catch(x=>console.error(x)).finally(()=>window.__done=true); }", st['js'])
        for _ in range(200):
          await pg.evaluate(f"__vc.tick({DT})"); await snap()
          if await pg.evaluate("window.__done"): break
        await hold(st.get('after', 600)); continue
      ei = st.get('e', 0)
      await pg.evaluate("""([ei, it, pre])=>{ const e=S.enemies.filter(o=>!o.dead && !o.minion)[ei]; window.__E=e; e.intent=Object.assign({}, it); e.intentDone=false; if(pre) (new Function('e', pre))(e);
        heroList().forEach(h=>{ if(!h.dead){ h.hp=h.maxHp; h.block=0; updateUnit(h); } }); updateUnit(e); refreshUI(); }""", [ei, st['it'], st.get('pre')])
      await hold(st.get('wait', 500))
      await pg.evaluate("()=>{ window.__done=false; S.phase='enemy'; S.actor=__E; enemyAct(__E).catch(x=>console.error(x)).finally(()=>{ S.actor=null; window.__done=true; }); }")
      for _ in range(300):
        await pg.evaluate(f"__vc.tick({DT})"); await snap()
        if await pg.evaluate("window.__done"): break
      await pg.evaluate("S.phase='hero'; refreshUI()")
      await hold(st.get('after', 450))
    print(name, 'frames', idx[0], 'errs', errs[:6])
    await b.close()
  subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', fr + '%04d.jpg', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', OUT + name + '.mp4'], check=True)
  shutil.rmtree(fr, ignore_errors=True); print('video', OUT + name + '.mp4')

asyncio.run(run(sys.argv[1], len(sys.argv) > 2))
