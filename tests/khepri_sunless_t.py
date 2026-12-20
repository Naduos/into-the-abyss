# Khepri Sunless (21.12.): Sunless gilt genau im Heldenzug nach "Sunset/Sand Tomb" (Sonne optisch unten, sunStage night)
# und endet mit der Dawn-Aktion bei Boss UND allen Sun-Rollern (auch spaeter erschienenen), Schaden danach wieder normal.
# Phase 3 (Eclipse) raeumt Sunless der Roller ebenfalls ab. Bild: bilder/fixes/khepri_sunless.png
# usage: GAME=/tmp/x/g.html python3 tests/khepri_sunless_t.py
import asyncio, os, json
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); SHOT = '/home/claude/dev/bilder/fixes/khepri_sunless.png'
P = ['knight', 'mage']
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []; fails = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
    await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js')
    await pg.evaluate("OPT.speed=8; dispatch({t:'start', seed:5, roles:{knight:'host',mage:'host'}, party:%s, specs:Object.fromEntries(%s.map(i=>[i,SPECS[i][0].id])), mode:'solo'})" % (json.dumps(P), json.dumps(P)))
    for k in range(200):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate("(()=>{ const a = botStep(0); if(a) botApply(a); })()"); await pg.wait_for_timeout(100)
    await pg.evaluate("(async()=>{ S.biome='desert'; BIOMES[S.biome].boss='khepri'; S.biomeIdx=0; S.room=8; await startFight('boss'); })()"); await pg.wait_for_timeout(5000)
    async def hero_turn():
      for k in range(300):
        if await pg.evaluate("S.phase==='hero' && !busy()"): return
        await pg.wait_for_timeout(150)
    async def end_turn():
      await pg.evaluate("heroList().forEach(h=>{h.maxHp=9999; h.hp=9999; h.dead=false;})")
      for h in P: await pg.evaluate("botApply({t:'end', h:'%s'})" % h); await pg.wait_for_timeout(300)
      await hero_turn()
    INFO = """(async()=>{ const e=S.enemies.find(x=>x.boss), R=S.enemies.filter(x=>x.roller&&!x.dead);
      const dmg = async u => { const h0=u.hp, b0=u.block; u.block=0; await dealDamage(u, 10); const d=h0-u.hp; u.hp=h0; u.block=b0; return d; };
      return {ph:e.phase, st:e.intent&&e.intent.st, stage:e.sunStage, bossSl:!!e.status.sunless, bossDmg:await dmg(e),
        rl:await Promise.all(R.map(async x=>({sl:!!x.status.sunless, d:await dmg(x)})))}; })()"""
    await hero_turn()
    await pg.evaluate("(()=>{ const e=S.enemies.find(x=>x.boss); e.maxHp=99999; e.hp=99999; })()")
    # Phase 1: bis zur Dawn-Absicht nach Sunset
    seen = False
    for r in range(6):
      i = await pg.evaluate(INFO)
      if i['bossSl']:
        seen = True
        if i['st'] != 0 or i['stage'] != 'night' or i['bossDmg'] != 13: fails.append('P1 Fenster ' + json.dumps(i))
        await end_turn(); j = await pg.evaluate(INFO)
        if j['bossSl'] or j['bossDmg'] != 10 or j['stage'] == 'night': fails.append('P1 nach Dawn ' + json.dumps(j))
        break
      await end_turn()
    if not seen: fails.append('P1: kein Sunless-Fenster')
    # Phase 2: Roller rufen, Zug auf Sand Tomb ausrichten
    await pg.evaluate("(async()=>{ const e=S.enemies.find(x=>x.boss); e.phase=2; await BOSS_PHASES.khepri[2].enter(e); })()"); await pg.wait_for_timeout(1500)
    seen = False
    for r in range(6):
      i = await pg.evaluate(INFO)
      if any(x['sl'] for x in i['rl']):
        seen = True
        # waehrend des dunklen Fensters erscheint ein weiterer Roller (Sunless wie die anderen)
        await pg.evaluate("(async()=>{ const e=S.enemies.find(x=>x.boss); const o=alive().find(u=>!u.boss&&!u.roller); if(o){ o.hp=0; o.dead=true; if(o.el) o.el.style.display='none'; } await summonMinion(e,'scarab'); const x=alive().find(u=>/scarab$/.test(u.key)&&!u.roller); if(!x) throw new Error('kein Platz '+alive().map(u=>u.key+(u.roller?'R':'')).join(',')); { x.roller=true; x.name='Sun-Roller'; x.status.sunless=1; updateUnit(x); } })()"); await pg.wait_for_timeout(800)
        i = await pg.evaluate(INFO)
        if len(i['rl']) < 3: fails.append('P2: spaeter Roller fehlt')
        if i['stage'] != 'night' or not all(x['sl'] and x['d'] == 13 for x in i['rl']) or i['bossSl']: fails.append('P2 Fenster ' + json.dumps(i))
        await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove()); for(let i=0;i<4;i++) document.querySelectorAll('button').forEach(x=>{ if(/^(No thanks|Got it)$/.test(x.textContent.trim())) x.click(); })"); await pg.screenshot(path=SHOT.replace('.png', '_vorher.png'))
        await end_turn(); j = await pg.evaluate(INFO)
        if any(x['sl'] or x['d'] != 10 for x in j['rl']) or j['stage'] == 'night': fails.append('P2 nach Dawn ' + json.dumps(j))
        await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove()); for(let i=0;i<4;i++) document.querySelectorAll('button').forEach(x=>{ if(/^(No thanks|Got it)$/.test(x.textContent.trim())) x.click(); })"); await pg.screenshot(path=SHOT)
        print('P2 Fenster', json.dumps(i)); print('P2 Dawn  ', json.dumps(j))
        break
      await end_turn()
    if not seen: fails.append('P2: kein Sunless-Fenster')
    # Phase 3 mitten im Fenster: Roller verlieren Sunless
    await pg.evaluate("(async()=>{ const e=S.enemies.find(x=>x.boss); for(const x of S.enemies) if(x.roller&&!x.dead) x.status.sunless=1; e.phase=3; await BOSS_PHASES.khepri[3].enter(e); })()"); await pg.wait_for_timeout(800)
    k = await pg.evaluate("S.enemies.filter(x=>x.roller&&x.status.sunless).length")
    if k: fails.append('P3: %d Roller noch Sunless' % k)
    print('ERRS', errs[:3]); print('FAIL', fails) if fails else print('OK khepri sunless'); await b.close()
asyncio.run(main())
