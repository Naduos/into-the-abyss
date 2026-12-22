# Elite ohne Banner, Boss behaelt Intro. usage: python3 tests/elitebanner_t.py game.html [video]   (Ausgabe /tmp/elitebanner/)
import asyncio, sys, json, os
from playwright.async_api import async_playwright
GAME = sys.argv[1]; VID = len(sys.argv) > 2; OUT = '/tmp/elitebanner/'
PARTY = ['knight', 'mage']
OBS = """(()=>{ window.__bn=[]; const b=document.getElementById('banner'); if(window.__mo) window.__mo.disconnect();
 window.__mo = new MutationObserver(()=>{ if(b.classList.contains('show') && b.textContent) __bn.push(b.textContent.slice(0,40)); }); __mo.observe(b,{attributes:true,childList:true,subtree:true,attributeFilter:['class']});
 window.__gb=0; const gb=document.body; new MutationObserver(()=>{ if(document.querySelector('.gxboss, .gxbi, [class*=bossintro]')) __gb++; }).observe(gb,{childList:true,subtree:true}); })()"""
async def newgame(p, rec):
  b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
  ctx = await b.new_context(viewport={'width':1280,'height':720}, **({'record_video_dir':OUT+'vid','record_video_size':{'width':1280,'height':720}} if rec else {}))
  pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
  await pg.add_init_script("try{ localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true})); }catch(e){}")
  await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
  await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js')
  await pg.evaluate("OPT.tips=0; OPT.speed=8; dispatch({t:'start', seed:5, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:Object.fromEntries(%s.map(i=>[i,SPECS[i][0].id])), mode:'solo'})" % (json.dumps(PARTY), json.dumps(PARTY), json.dumps(PARTY)))
  for k in range(300):
    if await pg.evaluate("S.phase==='map'"): break
    await pg.evaluate("(()=>{ const a = botStep(0); if(a) botApply(a); })()"); await pg.wait_for_timeout(100)
  await pg.evaluate("OPT.tips=0; OPT.speed=1"); await pg.wait_for_timeout(800); await pg.evaluate(OBS)
  return b, ctx, pg, errs
async def waitfight(pg):
  for i in range(150):
    if await pg.evaluate("S.phase==='hero' && !busy()"): return True
    await pg.wait_for_timeout(100)
  return False
async def main():
  os.makedirs(OUT+'vid', exist_ok=True); res = {}; fails = []
  async with async_playwright() as p:
    # 1) Conductor ueber Tram-Event
    b, ctx, pg, errs = await newgame(p, VID)
    await pg.evaluate("(()=>{ S.eventsSeen=[...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(t=>t!=='tram'); S.biome='citadel'; setBiomeBg('citadel'); S.mapOpts=['event']; dispatch({t:'room', type:'event'}); })()")
    await pg.wait_for_timeout(2500); await pg.click('#roomScreen [data-v="tunnel"]', timeout=8000)
    ok = await waitfight(pg); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT+'conductor_start.png')
    res['conductor_fightstart'] = {'ok':ok, 'banners':await pg.evaluate("__bn.splice(0)")}
    await pg.evaluate("(()=>{ const e=S.enemies[0]; e.hp=e.maxHp=Math.max(e.maxHp,150); updateUnit(e); for(const h of heroList()){h.hp=h.maxHp;updateUnit(h);} })()")
    for r in range(1,6):
      for i in range(200):
        if await pg.evaluate("S.phase==='hero' && !busy() && heroList().some(h=>!h.dead&&!h.turnDone)"): break
        await pg.wait_for_timeout(100)
      lb = await pg.evaluate("heroList().some(h=>h.status.lowBridge)")
      if lb:
        await pg.wait_for_timeout(700); await pg.screenshot(path=OUT+'conductor_bridge.png')
        res['conductor_bridge'] = {'round':await pg.evaluate("S.round"), 'banners':await pg.evaluate("__bn.slice()"), 'icons':await pg.evaluate("[...document.querySelectorAll('.status')].map(s=>s.dataset.tip||s.title||'').filter(t=>/Low Bridge|Timetable/.test(t)).map(t=>t.slice(0,40))")}
        break
      for hid in PARTY: await pg.evaluate("(h)=>{ if(!S.heroes[h].dead && !S.heroes[h].turnDone) dispatch({t:'end', h}); }", hid)
      for i in range(200):
        await pg.wait_for_timeout(100)
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
    res['conductor_all_banners'] = await pg.evaluate("__bn.slice()")
    res['conductor_errs'] = errs
    await ctx.close(); await b.close()
    vs = sorted(os.listdir(OUT+'vid'), key=lambda f: os.path.getmtime(OUT+'vid/'+f)) if VID else []
    if vs: os.rename(OUT+'vid/'+vs[-1], OUT+'conductor.webm')
    # 2) Bell Warden ueber Event
    b, ctx, pg, errs = await newgame(p, False)
    await pg.evaluate("(()=>{ S.eventsSeen=[...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(t=>t!=='sleeplessbell'); S.biome='night'; setBiomeBg('night'); S.mapOpts=['event']; dispatch({t:'room', type:'event'}); })()")
    await pg.wait_for_timeout(2500)
    try:
      await pg.click('#roomScreen [data-v="silence"]', timeout=6000)
      ok = await waitfight(pg); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT+'bellwarden_start.png')
      res['bellwarden'] = {'ok':ok, 'banners':await pg.evaluate("__bn.slice()"), 'special':await pg.evaluate("S.special&&S.special.name")}
    except Exception as e: res['bellwarden'] = {'err':str(e)[:150]}
    await ctx.close(); await b.close()
    # 3) Elite je Biom + Great Clock + Granite Titan, Boss
    for bio, el in [('forest', None), ('night', None), ('mountain', 'granitetitan'), ('desert', None), ('citadel', 'greatclock')]:
      b, ctx, pg, errs = await newgame(p, False)
      info = await pg.evaluate("""(async ([bio, el])=>{ if(!BIOMES[bio]) return 'nobiome'; S.biome=bio; setBiomeBg(bio); S.room=5; S.eliteBag=[el || BIOMES[bio].elites[0]]; startFight('elite'); return 'go'; })""", [bio, el]) if False else None
      await pg.evaluate("([bio, el])=>{ S.biome=bio; setBiomeBg(bio); S.room=5; S.eliteBag=[el || BIOMES[bio].elites[0]]; startFight('elite'); }", [bio, el])
      ok = await waitfight(pg); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT+'elite_%s.png' % bio)
      res['elite_'+bio] = {'ok':ok, 'name':await pg.evaluate("S.special&&S.special.name"), 'banners':await pg.evaluate("__bn.slice()"), 'errs':errs}
      if bio == 'forest':   # Rundenbanner muessen im Elitekampf bleiben
        await pg.evaluate("heroList().forEach(h=>dispatch({t:'end', h:h.id}))"); await pg.wait_for_timeout(3000)
        res['elite_forest']['turnbanners'] = await pg.evaluate("__bn.slice()")
      await ctx.close(); await b.close()
    b, ctx, pg, errs = await newgame(p, False)
    await pg.evaluate("()=>{ S.biome='night'; setBiomeBg('night'); S.room=8; startFight('boss'); }"); await pg.wait_for_timeout(2500)
    await pg.screenshot(path=OUT+'boss_intro.png')
    res['boss'] = {'banners':await pg.evaluate("__bn.slice()"), 'gxboss':await pg.evaluate("__gb"), 'html':await pg.evaluate("[...document.querySelectorAll('[class*=gxboss],[class*=gxb]')].map(x=>x.className).slice(0,4)")}
    await ctx.close(); await b.close()
  json.dump(res, open(OUT+'res.json','w'), indent=1)
  for k,v in res.items(): print(k, json.dumps(v)[:260])
  bad = [k for k,v in res.items() if k.startswith(('elite_','conductor_fightstart','bellwarden')) and isinstance(v, dict) and ([t for t in v.get('banners') or [] if not t.startswith(('Your Turn','Enemy Turn'))] or v.get('err') or not v.get('ok', True))]
  print('FAIL' if bad else 'OK', bad)
asyncio.run(main())
