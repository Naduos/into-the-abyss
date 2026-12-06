"""Vorschau der normalen Citadel-Gegner (citadel_normals.js) – nichts eingebaut.
python3 citadel_normals_shot.py sheet [zoom]  -> /tmp/citadel_art2/normals_overview.png (alle 16, Arena-Größe, Name + Rolle)
python3 citadel_normals_shot.py arena [name…] -> /tmp/citadel_art2/<name>.png (je Gegner allein in der Kampf-Arena, Citadel-Hintergrund-Entwurf)
python3 citadel_normals_shot.py boss          -> gearheart_phases.png (P1/P2/P3 in der Arena, nebeneinander) + gearheart.mp4"""
import asyncio, sys, os, subprocess, time
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = '/tmp/citadel_art2/'; GAME = os.environ.get('GAME', OUT + 'x/g.html')
BG = '/home/claude/dev/tools/biome_draft/citadel/citadel_bg.js'
STEP = open('/tmp/eld/step.js').read()
ORDER = ['brassgolem', 'gatehouse', 'sawrunner', 'pistonbrute', 'clockspider', 'springheel', 'rivetgunner', 'harpooner',
         'rustalchemist', 'smogweaver', 'teslacoil', 'boilerimp', 'workmaster', 'assemblyline', 'oilcan', 'steammedic']
PLACE = {'elite': "(BE.juggernaut.parts||[BE.juggernaut])[0]", 'boss': "BIOME_BOSS_T.khepri", 'min': "MINIONS.pebble", 'norm': "BIOME_ENEMIES.oakshield"}

async def load(pg):
  await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME, wait_until='domcontentloaded', timeout=120000); await pg.wait_for_timeout(1500)
  for f in ['citadel.js', 'citadel_normals.js']: await pg.add_script_tag(content=open(D + f).read())

async def arena(pg, units):
  await load(pg)
  await pg.evaluate("""([units,PL])=>{ OPT.speed=50; const want=['druid','deadeye','tidecaller'], party={}; for(const [h,L] of Object.entries(SPECS)) for(const s of L) if(want.includes(s.id) && !party[h]) party[h]=s.id;
    const ids=Object.keys(party); spawnEnemies = kind => ({list: units.map(u => makeEnemy(eval(PL[u[0]]), 1)), special:null});
    const _cb=chooseBiome; chooseBiome=function(){ S.biomesSeen=BIOME_KEYS.filter(k=>k!=='desert'); const r=_cb(); S.biomesSeen=['desert']; S.biomeIdx=0; return r; };
    dispatch({t:'start', seed:7, roles:Object.fromEntries(ids.map(id=>[id,'host'])), party:ids, specs:party, formation:ids, mode:'solo'}); }""", [units, PLACE])
  for i in range(150):
    if await pg.evaluate("S.phase==='hero' && !busy()"): break
    await pg.evaluate(STEP); await pg.wait_for_timeout(120)
  if os.path.exists(BG):
    await pg.add_script_tag(content=open(BG).read() + """
BIOME_BG.citadel = CITADEL_BG; BIOME_FLOOR.citadel = 'bf-citadel';
{ const st = document.createElement('style'); st.textContent = CITADEL_FLOOR_CSS; document.head.appendChild(st); }
const _w = document.querySelector('#wall'); _w.dataset.biome = ''; _w.innerHTML = ''; setBiomeBg('citadel');""")
  await pg.evaluate("document.querySelectorAll('#overlay,#specScreen,#banner').forEach(e=>e.classList.remove('show'))")
  await swap(pg, units)

async def swap(pg, units):
  await pg.evaluate("""([units])=>{ S.enemies.forEach((e,i)=>{ const U=units[i]; if(!U) return; e.el.querySelector('.sprite').innerHTML=eval(U[2]);
    const nm=e.el.querySelector('.uname'); if(nm) nm.textContent=U[1]; e.el.classList.toggle('elite', U[0]==='elite'); e.el.classList.toggle('boss', U[0]==='boss'); }); try{ fieldGapFit(); }catch(x){} }""", [units])
  await pg.wait_for_timeout(1200)

def nu(k): return ['norm', k, f"EBA_ART.{k}()"]

async def main():
  mode = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    if mode == 'arena':
      names = sys.argv[2:] or ORDER + ['drone']
      await arena(pg, [nu(names[0])])
      if not os.environ.get('NOSCALE'):   # Maßstab einer echten Normal-Figur (Oakshield) messen
        sc = await pg.evaluate("(()=>{ const s=S.enemies[0].el.querySelector('.sprite svg'); return s.getBoundingClientRect().width / s.width.baseVal.value; })()")
        open(OUT + 'scale.txt', 'w').write(str(sc))
      for k in names:
        nm = await pg.evaluate(f"(EBA.citNormals['{k}']||['{k}'])[0]")
        await swap(pg, [['min' if k == 'drone' else 'norm', nm, f"EBA_ART.{k}()"]]); await pg.screenshot(path=OUT + k + '.png')
    elif mode == 'sheet':
      z = float(sys.argv[2]) if len(sys.argv) > 2 else float(open(OUT + 'scale.txt').read()) if os.path.exists(OUT + 'scale.txt') else 1
      await load(pg); await pg.set_viewport_size({'width':1600, 'height':1200})
      await pg.evaluate("""([order, z])=>{ const o=document.createElement('div'); o.id='sh'; o.style.cssText='position:fixed;left:0;top:0;z-index:99999;display:grid;grid-template-columns:repeat(8,auto);gap:8px;padding:10px;font:600 13px sans-serif;color:#eee;background:linear-gradient(#3a2e26,#1e1814)';
        for(const k of order){ const [nm, role] = EBA.citNormals[k]; const c=document.createElement('div'); c.style.cssText='background:#4a3c30;border:1px solid #6a5440;border-radius:6px;padding:6px 4px 4px;text-align:center;display:flex;flex-direction:column;justify-content:flex-end';
          c.innerHTML='<div style="zoom:'+z+';padding-top:14px">'+EBA_ART[k]({anim:0})+'</div><div style="margin-top:4px">'+nm+'</div><div style="color:#f0c060;font-weight:400">'+role+'</div>'; o.appendChild(c); }
        document.body.appendChild(o); }""", [ORDER, z])
      await pg.wait_for_timeout(300); await pg.locator('#sh').screenshot(path=OUT + 'normals_overview.png')
    elif mode == 'boss':
      B = lambda ph, extra='': [['min', 'Saw Arm', f"EBA_ART.gearArm({{kind:'saw'{extra}}})"], ['min', 'Grabber Arm', f"EBA_ART.gearArm({{kind:'grabber'{extra}}})"],
        ['boss', 'Archimedes Gearheart', f"EBA_ART.gearheart({{phase:{ph}{', dome:50' if ph == 2 else ''}}})"], ['min', 'Cannon Arm', f"EBA_ART.gearArm({{kind:'cannon'{extra}}})"],
        ['min', 'Reactor Core' if ph == 3 else 'Repair Arm', "EBA_ART.reactorcore({ice:2})" if ph == 3 else f"EBA_ART.gearArm({{kind:'repair'{extra}}})"]]
      ctx = await b.new_context(viewport={'width':1280, 'height':720}, record_video_dir=OUT + 'vid', record_video_size={'width':1280, 'height':720})
      vp = await ctx.new_page(); vp.on('pageerror', lambda e: errs.append(str(e)[:200])); t0 = time.time()
      await arena(vp, B(1)); ts = time.time() - t0
      shots = []
      for ph, ex in [(1, ''), (2, ', weld:1'), (3, ', weld:1')]:
        if ph > 1: await swap(vp, B(ph, ex))
        f = OUT + f'_p{ph}.png'; await vp.screenshot(path=f, clip={'x':560, 'y':120, 'width':720, 'height':400}); shots.append(f); await vp.wait_for_timeout(2600)
      v = vp.video; await ctx.close(); path = await v.path()
      subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{ts:.2f}', '-i', path, '-t', '11', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', OUT + 'gearheart.mp4'], check=True)
      subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + sum([['-i', f] for f in shots], []) + ['-filter_complex', 'hstack=inputs=3', OUT + 'gearheart_phases.png'], check=True)
    print('errors:', errs[:3]); await b.close()
asyncio.run(main())
