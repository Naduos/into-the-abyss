"""Endboss Paket 4: Ommathra direkt starten, Phasen durchlaufen. usage: GAME=/tmp/fin4/g.html python3 tests/fin4_t.py N [hard] [lose]
Treibt mit sim_bot; schiebt den Boss per Direktschaden ueber die Locks. Screenshots /tmp/fin4_*.png, Log /tmp/fin4_N.log"""
import asyncio, sys, json, os
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/fin4/g.html'); N = int(sys.argv[1]) if len(sys.argv) > 1 else 2
HARD = 'hard' in sys.argv; LOSE = 'lose' in sys.argv; PARTY = ['knight', 'mage', 'brawler', 'eldritch'][:N]
OUT = '/tmp/fin4_%d%s' % (N, 'h' if HARD else ''); log = []
def L(*a):
    s = ' '.join(str(x) for x in a); log.append(s); print(s, flush=True)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width':1280, 'height':720}, **({'record_video_dir':'/tmp/fin4_vid', 'record_video_size':{'width':1280,'height':720}} if 'video' in sys.argv else {})); pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('C:' + m.text[:200]) if m.type == 'error' else None)
    await pg.add_init_script("localStorage.setItem('abyssFin','1')")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
    await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js')
    await pg.evaluate("OPT.speed=%d; dispatch({t:'start', seed:5, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:Object.fromEntries(%s.map(i=>[i,SPECS[i][0].id])), mode:'solo'%s})" % (6, json.dumps(PARTY), json.dumps(PARTY), json.dumps(PARTY), ", difficulty:'hard'" if HARD else ''))
    for k in range(200):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.wait_for_timeout(150)
    L('pre', await pg.evaluate("JSON.stringify({ph:S.phase,r:S.round,f:S.fight,room:S.room,hp:heroList().map(h=>h.hp+'/'+h.maxHp),en:S.enemies.map(e=>e.name+e.hp)})"))
    await pg.evaluate("heroList().forEach(h=>{ h.maxHp=%d; h.hp=h.maxHp; })" % (30 if LOSE else 140))
    await pg.evaluate("(async()=>{ S.fight=39; S.room=40; S.biome='citadel'; S.biomeIdx=3; S.fin={st:'boss',ready:{}}; await startFight('boss'); })()")
    await pg.wait_for_timeout(2500)
    await pg.screenshot(path=OUT + '_intro.png')
    await pg.wait_for_timeout(5500)
    await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
    shots = set(); phases = set()
    INFO = """(()=>{ const e=S.enemies.find(x=>x.key==='b_ommathra'); if(!e) return null;
      return {r:S.round, ph:e.phase, hp:e.hp+'/'+e.maxHp, blk:e.block, turn:e.turn, it:e.intent&&(e.intent.name+' dmg'+e.intent.dmg+(e.intent.hits?'x'+e.intent.hits:'')+' blk'+(e.intent.block||0)+' tgt'+(e.intent.tgt||'-')),
       st:Object.keys(e.status).map(k=>k+':'+e.status[k]).join(','), watched:heroList().filter(h=>h.status.omWatched).map(h=>h.id).join(','), thr:JSON.stringify(c3BossThr(e)),
       others:S.enemies.filter(x=>x!==e).map(x=>x.name+' '+x.hp+'/'+x.maxHp+(x.dead?' dead':'')).join('; '), heroes:heroList().map(h=>h.hp+'/'+h.maxHp).join(','), ph_s:S.phase}})()"""
    for rd in range(60):
      for k in range(400):
        ph = await pg.evaluate("S.phase")
        if ph == 'hero' and not await pg.evaluate("busy()"): break
        if ph in ('lost', 'won', 'post', 'map'): break
        await pg.wait_for_timeout(150)
      ph = await pg.evaluate("S.phase")
      if ph != 'hero': L('END', ph); break
      await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
      info = await pg.evaluate(INFO); L(json.dumps(info))
      if info and info['ph'] not in shots:
        shots.add(info['ph']); await pg.screenshot(path=OUT + '_p%d.png' % info['ph'])
      # Direktschaden: Boss pro Runde auf die naechste Schwelle druecken (3. Runde je Phase)
      if info and not LOSE and info['ph'] < 4 and info['r'] >= 2 + 2 * info['ph'] - 2:
        await pg.evaluate("(async()=>{ const e=S.enemies.find(x=>x.key==='b_ommathra'); const p0=e.phase; S.actor=heroList()[0]; for(let i=0;i<4&&e.phase===p0;i++){ dealDamage(e, Math.round(e.maxHp*.3)); await checkBossPhase(e); } S.actor=null; })()")
        for j in range(150):
          if not await pg.evaluate("busy()"): break
          await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(600)
        info = await pg.evaluate(INFO); L('  after push', json.dumps(info))
        if info and ('push', info['ph']) not in shots:
          shots.add(('push', info['ph'])); await pg.screenshot(path=OUT + '_push%d.png' % info['ph'])
      if info and info['ph'] == 4: shots.add(('r4', info['r']))
      if info and info['ph'] == 4 and len([x for x in shots if isinstance(x, tuple) and x[0] == 'r4']) >= 4 and not LOSE:
        await pg.evaluate("(()=>{ const e=S.enemies.find(x=>x.key==='b_ommathra'); e.hp=Math.min(e.hp,8); updateUnit(e); })()")
      r0 = await pg.evaluate('S.round')
      for k in range(60):
        if await pg.evaluate('S.round') != r0: break
        a = await pg.evaluate("JSON.stringify(botStep(0))")
        if a == 'null' or not await pg.evaluate("S.phase==='hero'"): break
        await pg.evaluate("botApply(%s)" % a)
        for j in range(40):
          if not await pg.evaluate("busy()"): break
          await pg.wait_for_timeout(60)
        if await pg.evaluate("S.phase!=='hero'"): break
    if not LOSE:
      for q in range(14):
        await pg.wait_for_timeout(2000); await pg.screenshot(path=OUT + '_fin%02d.png' % q)
    ph = await pg.evaluate("S.phase"); L('FINAL', ph, await pg.evaluate("JSON.stringify(S.fin)"))
    if ph == 'won': await pg.wait_for_timeout(16000); await pg.screenshot(path=OUT + '_recap.png')
    if ph == 'won' or LOSE: await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + '_end.png')
    L('ERRS', json.dumps(errs[:8])); open(OUT + '.log', 'w').write('\n'.join(log)); await ctx.close(); await b.close()
asyncio.run(main())
