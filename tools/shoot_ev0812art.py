import asyncio, sys, os, json
from playwright.async_api import async_playwright
GAME = '/tmp/ev0812w/g.html'; OUT = '/tmp/ev0812art'; BOT = open('/home/claude/dev/tools/sim_bot.js').read()
PARTY = ['knight', 'mage', 'brawler']
async def boot(p, video=False, hard=False):
  b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'])
  ctx = await b.new_context(viewport={'width':1280,'height':720}, **({'record_video_dir':'/tmp/ev0812w/vid', 'record_video_size':{'width':1280,'height':720}} if video else {}))
  pg = await ctx.new_page(); pg.errs = []
  pg.on('pageerror', lambda e: pg.errs.append(str(e)[:300]))
  pg.on('console', lambda m: pg.errs.append('console: ' + m.text[:200]) if m.type == 'error' else None)
  await pg.route('**/*', lambda r: r.abort() if r.request.url.startswith('http') else r.continue_()); pg.set_default_timeout(180000)
  await pg.goto('file://' + GAME, wait_until='domcontentloaded'); await pg.wait_for_timeout(1500)
  roles = {k:'host' for k in PARTY}
  await pg.evaluate(f"hideTitle&&hideTitle(); OPT.speed=20; dispatch({{t:'start',seed:7,roles:{json.dumps(roles)},party:{json.dumps(PARTY)},mode:'solo'{",difficulty:'hard'" if hard else ''},specs:{{knight:'templar',mage:'elemental',brawler:'knockout'}}}})")
  await pg.add_script_tag(content=BOT)
  for _ in range(400):
    if await pg.evaluate("S.phase==='hero'||S.phase==='map'"): break
    if not await pg.evaluate('busy()'):
      a = await pg.evaluate('JSON.stringify(botStep(0))')
      if a != 'null': await pg.evaluate(f'botApply({a})')
    await pg.wait_for_timeout(60)
  if hard: await pg.evaluate("S.difficulty='hard'")
  return b, ctx, pg
async def event(pg, t, biome):
  await pg.evaluate(f"""(() => {{ S.biome = '{biome}'; S.biomeIdx = 1; S.room = 2; S.evFight = null; S.enemies.forEach(e => e.dead = true);
    heroList().forEach((h, i) => {{ h.dead = false; h.hp = Math.round(h.maxHp * [1, .86, .7][i]); h.gold = [140, 95, 210][i]; updateUnit(h); }});
    S.phase = 'map'; S.mapOpts = ['event']; hideAllScreens(); dispatch({{t:'room', type:'event'}}); }})()""")
  for _ in range(100):
    if await pg.evaluate("S.phase==='event' && !!S.event"): break
    await pg.wait_for_timeout(100)
  await pg.evaluate(f"""(() => {{ S.event = {{type:'{t}', upgrades:0, tries:0, stage:'roll', mods:[]}}; if(EV2['{t}']) ev2Init(S.event);
    if(typeof evUi !== 'undefined') evUi.ev = null; roomScreen.innerHTML = ''; showEvent(); }})()""")
  await pg.wait_for_timeout(2500)
async def fight(pg):
  await pg.evaluate("""(() => { S.biome='night'; setBiomeBg && setBiomeBg('night'); heroList().forEach(h => { h.dead=false; h.hp=h.maxHp; }); S.phase='event'; ev2Fight({ev:'bell', list:[{be:'bellwarden'}, {be:'thebell'}], special:{name:'The Bell Warden', desc:''}, elite:true}); })()""")
  for _ in range(200):
    if await pg.evaluate("S.phase==='fight' && S.enemies.some(e=>e.elk==='thebell') && !busy()"): break
    await pg.wait_for_timeout(100)
  await pg.evaluate("document.querySelectorAll('.banner,.gxtop,#bossIntro').forEach(x => x.remove())")
  await pg.wait_for_timeout(800)
J_SUMMON = "(async()=>{ const b=S.enemies.find(e=>e.elk==='thebell'); await summonMinion(b,'restlessdead'); })()"
J_TOLL = """(async()=>{ const b=S.enemies.find(e=>e.elk==='thebell'), w=S.enemies.find(e=>e.elk==='bellwarden'); heroList().forEach((h,i)=>{ h.block=[12,8,15][i]; updateUnit(h); });
  b.intent={elx:'toll', name:'Toll'}; b.intentDone=false; window.__t = enemyAction(w); })()"""
async def main(mode):
  async with async_playwright() as p:
    if mode == 'shots':
      b, ctx, pg = await boot(p)
      for t, bi in [('fairyring','forest'), ('sleeplessbell','night'), ('glassstorm','desert')]:
        await event(pg, t, bi); await pg.evaluate("document.querySelectorAll('.banner,.gxtop').forEach(x => x.remove())"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=f'{OUT}/{t}_start.png')
        btn = await pg.query_selector('#roomScreen button, .ev2-start, .ev-go')
        txt = await pg.evaluate("[...document.querySelectorAll('#roomScreen button')].map(b=>b.textContent.trim()).slice(0,6).join('|')")
        print(t, 'buttons:', txt)
        ok = await pg.evaluate("(()=>{ const b=[...document.querySelectorAll('#roomScreen button')].find(b=>/continue|begin|enter|step|approach|choose|go on|read/i.test(b.textContent)); if(b){ b.click(); return b.textContent; } return ''; })()")
        await pg.wait_for_timeout(1500); await pg.evaluate("document.querySelectorAll('.banner,.gxtop').forEach(x => x.remove())")
        await pg.screenshot(path=f'{OUT}/{t}_options.png'); print(' clicked', ok)
      await fight(pg)
      await pg.evaluate("OPT.speed=1"); await pg.evaluate(J_SUMMON); await pg.wait_for_timeout(2500)
      await pg.screenshot(path=f'{OUT}/bell_fight.png')
      await pg.evaluate(J_TOLL); await pg.wait_for_timeout(600); await pg.screenshot(path=f'{OUT}/bell_toll.png')
      await pg.wait_for_timeout(5000)
      await pg.evaluate("(()=>{ const b=S.enemies.find(e=>e.elk==='thebell'); b.hp=Math.round(b.maxHp*.4); updateUnit(b); const w=S.enemies.find(e=>e.elk==='bellwarden'); w.hp=Math.round(w.maxHp*.45); updateUnit(w); })()")
      await pg.wait_for_timeout(400); await pg.screenshot(path=f'{OUT}/bell_hurt.png')
      await pg.evaluate("(()=>{ const b=S.enemies.find(e=>e.elk==='thebell'); b.hp=0; killEnemy(b); })()"); await pg.wait_for_timeout(750)
      await pg.screenshot(path=f'{OUT}/bell_break_mid.png'); await pg.wait_for_timeout(2000)
      await pg.screenshot(path=f'{OUT}/bell_destroyed.png')
      await pg.evaluate("(()=>{ const w=S.enemies.find(e=>e.elk==='bellwarden'); w.hp=0; killEnemy(w); })()"); await pg.wait_for_timeout(800)
      await pg.screenshot(path=f'{OUT}/warden_death_mid.png')
      print('ERRS', pg.errs[:6]); await b.close()
      b, ctx, pg = await boot(p, hard=True); await fight(pg)
      await pg.evaluate("S.enemies.forEach(e=>updateUnit(e))"); await pg.wait_for_timeout(500)
      await pg.screenshot(path=f'{OUT}/bell_fight_hard.png')
      await pg.hover('.unit.enemy .status.s-hpFuneralToll') if await pg.query_selector('.unit.enemy .status.s-hpFuneralToll') else None
      await pg.wait_for_timeout(500); await pg.screenshot(path=f'{OUT}/bell_hard_tip.png')
      print('ERRS', pg.errs[:6]); await b.close()
    else:
      b, ctx, pg = await boot(p, video=True); await fight(pg)
      await pg.evaluate("OPT.speed=1"); await pg.wait_for_timeout(700)
      await pg.evaluate(J_SUMMON); await pg.wait_for_timeout(2200)
      await pg.evaluate(J_TOLL); await pg.wait_for_timeout(6500)
      await pg.evaluate("(()=>{ const b=S.enemies.find(e=>e.elk==='thebell'); b.hp=0; killEnemy(b); })()"); await pg.wait_for_timeout(2600)
      await pg.evaluate("(()=>{ const d=S.enemies.find(e=>e.key==='b_restlessdead'&&!e.dead); if(d){ d.hp=0; killEnemy(d); } })()"); await pg.wait_for_timeout(1500)
      await pg.evaluate("(()=>{ const w=S.enemies.find(e=>e.elk==='bellwarden'); w.hp=0; killEnemy(w); })()"); await pg.wait_for_timeout(2500)
      print('ERRS', pg.errs[:6]); vp = await pg.video.path(); await ctx.close(); await b.close(); print('video', vp)
asyncio.run(main(sys.argv[1]))
