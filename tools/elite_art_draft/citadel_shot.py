"""Vorschau der Citadel-Entwürfe (citadel.js) in der echten Kampf-Arena (private Kopie der gebauten HTML).
python3 citadel_shot.py [shot …]   -> /tmp/citadel_art/<shot>.png ;  python3 citadel_shot.py video -> /tmp/citadel_art/gearheart.mp4
Platzhalter-Gegner werden gespawnt und ihre Sprites durch EBA_ART[...] ersetzt (nichts eingebaut).
Hintergrund: Entwurf tools/biome_draft/citadel/citadel_bg.js (falls vorhanden), Grimhorn im Berge-Biom."""
import asyncio, sys, os, json, subprocess, time
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = '/tmp/citadel_art/'; GAME = os.environ.get('GAME', OUT + 'x/g.html')
BG = '/home/claude/dev/tools/biome_draft/citadel/citadel_bg.js'
STEP = open('/tmp/eld/step.js').read()
# Einheit: (Platzhalter-Art, Name, JS-Ausdruck für das Sprite)
def u(kind, name, art): return [kind, name, art]
SHOTS = {
  'grimhorn':   ('mountain', [u('elite', 'Grimhorn', "EBA_ART.grimhorn()"), u('elite', 'Brann Frostbeard', "EBA_ART.grimrider({mounted:1})")], 'ride'),
  'grimhorn_states': ('mountain', [u('elite', 'Grimhorn', "EBA_ART.grimhorn({stampede:1})"), u('elite', 'Brann Frostbeard', "EBA_ART.grimrider({dismounted:1})")], None),
  'brasshydra': ('citadel', [u('min', 'Saw Head', "EBA_ART.hydrahead({kind:'saw'})"), u('min', 'Furnace Head', "EBA_ART.hydrahead({kind:'furnace'})"), u('min', 'Drill Head', "EBA_ART.hydrahead({kind:'drill'})"), u('elite', 'Brass Hydra', "EBA_ART.brasshydra()")], None),
  'brasshydra_4': ('citadel', [u('min', 'Saw Head', "EBA_ART.hydrahead({kind:'saw', loose:1})"), u('min', 'Furnace Head', "EBA_ART.hydrahead({kind:'furnace'})"), u('min', 'Drill Head', "EBA_ART.hydrahead({kind:'drill'})"), u('min', 'Clamp Head', "EBA_ART.hydrahead({kind:'clamp'})"), u('elite', 'Brass Hydra', "EBA_ART.brasshydra({heads:4, hurt:1})")], None),
  'gearworktwins': ('citadel', [u('elite', 'Tick', "EBA_ART.ticktwin()"), u('elite', 'Tock', "EBA_ART.tocktwin()")], None),
  'gearworktwins_states': ('citadel', [u('elite', 'Tick', "EBA_ART.ticktwin({out:1})"), u('elite', 'Tock', "EBA_ART.tocktwin({out:1})"), u('elite', 'Tock', "EBA_ART.tocktwin({offbeat:1})")], None),
  'greatclock': ('citadel', [u('elite', 'The Great Clock', "EBA_ART.greatclock({hours:4})")], None),
  'greatclock_states': ('citadel', [u('elite', 'Hours 2', "EBA_ART.greatclock({hours:2})"), u('elite', 'Hours 1', "EBA_ART.greatclock({hours:1})"), u('elite', 'Midnight Toll', "EBA_ART.greatclock({toll:1})")], None),
  'gearheart':  ('citadel', [u('min', 'Saw Arm', "EBA_ART.gearArm({kind:'saw'})"), u('min', 'Grabber Arm', "EBA_ART.gearArm({kind:'grabber'})"), u('boss', 'Archimedes Gearheart', "EBA_ART.gearheart({phase:1})"), u('min', 'Cannon Arm', "EBA_ART.gearArm({kind:'cannon'})"), u('min', 'Repair Arm', "EBA_ART.gearArm({kind:'repair'})")], None),
  'gearheart_p2': ('citadel', [u('min', 'Saw Arm', "EBA_ART.gearArm({kind:'saw', weld:1, mk2:1})"), u('min', 'Grabber Arm', "EBA_ART.gearArm({kind:'grabber', weld:1, dmg:1})"), u('boss', 'Archimedes Gearheart', "EBA_ART.gearheart({phase:2, dome:50})"), u('min', 'Cannon Arm', "EBA_ART.gearArm({kind:'cannon', weld:1})"), u('min', 'Repair Arm', "EBA_ART.gearArm({kind:'repair', weld:1})")], None),
  'gearheart_p3': ('citadel', [u('min', 'Saw Arm', "EBA_ART.gearArm({kind:'saw', weld:1, mk2:1})"), u('min', 'Grabber Arm', "EBA_ART.gearArm({kind:'grabber', weld:1, dmg:1})"), u('boss', 'Archimedes Gearheart', "EBA_ART.gearheart({phase:3})"), u('min', 'Cannon Arm', "EBA_ART.gearArm({kind:'cannon', weld:1})"), u('min', 'Reactor Core', "EBA_ART.reactorcore({ice:2})")], None),
  'drone':      ('citadel', [u('min', 'Drone', "EBA_ART.drone()"), u('min', 'Drone', "EBA_ART.drone()"), u('min', 'Drone', "EBA_ART.drone()")], None),
  'juggernaut': ('citadel', [u('elite', 'Iron Juggernaut (alt)', "EBA_ART.juggernaut({p:1})"), u('elite', 'Iron Juggernaut (Citadel)', "EBA_ART.juggernautBrass({p:1})")], None),
}
PLACE = {'elite': "(BE.juggernaut.parts||[BE.juggernaut])[0]", 'boss': "BIOME_BOSS_T.khepri", 'min': "MINIONS.pebble"}

async def setup(pg, biome, units, overlay):
  await pg.route('**/unpkg.com/**', lambda r: r.abort())
  await pg.goto('file://' + GAME); await pg.wait_for_timeout(900)
  await pg.add_script_tag(content=open(D + 'citadel.js').read())
  party = await pg.evaluate("""()=>{ const want=['druid','deadeye','tidecaller']; const out={}; for(const [h,L] of Object.entries(SPECS)) for(const s of L) if(want.includes(s.id) && !out[h]) out[h]=s.id; return out; }""")
  b0 = 'mountain' if biome == 'mountain' else 'desert'
  await pg.evaluate("""([party,units,b0,PL])=>{ OPT.speed=50; const ids=Object.keys(party);
    spawnEnemies = kind => ({list: units.map(u => { const t = eval(PL[u[0]]); return makeEnemy(t, 1); }), special:null});
    const _cb=chooseBiome; chooseBiome=function(){ S.biomesSeen=BIOME_KEYS.filter(k=>k!==b0); const r=_cb(); S.biomesSeen=[b0]; S.biomeIdx=0; return r; };
    dispatch({t:'start', seed:7, roles:Object.fromEntries(ids.map(id=>[id,'host'])), party:ids, specs:party, formation:ids, mode:'solo'}); }""", [party, units, b0, PLACE])
  for i in range(150):
    if await pg.evaluate("S.phase==='hero' && !busy()"): break
    await pg.evaluate(STEP); await pg.wait_for_timeout(120)
  if biome == 'citadel' and os.path.exists(BG):
    try:
      await pg.add_script_tag(content=open(BG).read() + """
BIOME_BG.citadel = CITADEL_BG; BIOME_FLOOR.citadel = 'bf-citadel';
{ const st = document.createElement('style'); st.textContent = CITADEL_FLOOR_CSS; document.head.appendChild(st); }
const _w = document.querySelector('#wall'); _w.dataset.biome = ''; _w.innerHTML = ''; setBiomeBg('citadel');""")
    except Exception as e: print('bg', e)
  await pg.evaluate("""([units])=>{ document.querySelectorAll('#overlay,#specScreen,#banner').forEach(e=>e.classList.remove('show'));
    S.enemies.forEach((e,i)=>{ const U=units[i]; if(!U) return; const sp=e.el.querySelector('.sprite'); sp.innerHTML=eval(U[2]); const nm=e.el.querySelector('.uname'); if(nm) nm.textContent=U[1];
      e.el.classList.toggle('elite', U[0]==='elite'); e.el.classList.toggle('boss', U[0]==='boss'); });
    try{ fieldGapFit(); }catch(x){} }""", [units])
  if overlay == 'ride':   # Reiter-Sprite auf den Sattel des Mammuts (Anker saddle ↔ seat)
    await pg.evaluate("""()=>{ const [m,r]=S.enemies; const a=m.el.querySelector('.ebaAnc[data-k=saddle]').getBoundingClientRect(), b=r.el.querySelector('.ebaAnc[data-k=seat]').getBoundingClientRect();
      const sp=r.el.querySelector('.sprite'); sp.style.translate=(a.x-b.x)+'px '+(a.y-b.y)+'px'; sp.style.position='relative'; sp.style.zIndex=5; }""")
  await pg.wait_for_timeout(1500)

async def shot(b, name):
  biome, units, ov = SHOTS[name]
  pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
  await setup(pg, biome, units, ov)
  await pg.screenshot(path=OUT + name + '.png'); print(name, errs[:3]); await pg.close()

async def video(b):
  ctx = await b.new_context(viewport={'width':1280,'height':720}, record_video_dir=OUT + 'vid', record_video_size={'width':1280,'height':720})
  pg = await ctx.new_page(); t0 = time.time()
  await setup(pg, 'citadel', SHOTS['gearheart'][1], None); ts = time.time() - t0
  W = pg.wait_for_timeout
  await W(3500)
  for k in ['gearheart_p2', 'gearheart_p3']:
    await pg.evaluate("""([units])=>{ S.enemies.forEach((e,i)=>{ const U=units[i]; const sp=e.el.querySelector('.sprite'); sp.innerHTML=eval(U[2]); const nm=e.el.querySelector('.uname'); if(nm) nm.textContent=U[1]; }); }""", [SHOTS[k][1]])
    await W(3500)
  vp = pg.video; await ctx.close(); path = await vp.path()
  subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{ts:.2f}', '-i', path, '-t', '10.5', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', OUT + 'gearheart.mp4'], check=True)

async def main():
  names = sys.argv[1:] or list(SHOTS)
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for nm in names:
      if nm == 'video': await video(b)
      else: await shot(b, nm)
    await b.close()
asyncio.run(main())
