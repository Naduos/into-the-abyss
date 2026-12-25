# Conductor: Banner nach HP-Animation (Tunnel-Event) + Decke (Low Bridge) nur in Brueckenrunde bei Attack.
# Regression 08.12. usage: python3 tests/conductor_t.py game.html [video]  (privat kopierte game.html; Ergebnis /tmp/conductor/res.json)
import asyncio, sys, json, time, os, subprocess
from playwright.async_api import async_playwright
GAME = sys.argv[1]; VID = len(sys.argv) > 2
OUT = '/tmp/conductor/'
PARTY = ['knight', 'mage']
MON = r"""(()=>{ window.__log=[]; window.__bh=[]; let lastBh=0;
  const _fx = EATK_LIB.fx; EATK_LIB.fx = function(d, f){ try { if(String(f).includes('bridgeHit')) __bh.push({r:S.round, t:Math.round(performance.now())}); } catch(x){} return _fx.apply(this, arguments); };
  const _bb = CONDUCTOR_FX.bridgeBand; window.__band=new Set(); CONDUCTOR_FX.bridgeBand = function(t,en){ if(en>0.05) __band.add(S.round); return _bb.apply(this, arguments); };
  const _bn = banner; banner = async function(t, s, ms){ const L=typeof gxEvLayer!=='undefined'?gxEvLayer:null; __log.push({ev:'banner', txt:t, t:Math.round(performance.now()), gx:!!(L&&L.isConnected), gxLeft:typeof gxEvUntil!=='undefined'?Math.round(gxEvUntil-performance.now()):0}); return _bn.apply(this, arguments); };
  const _lh = loseHP; window.__dmg=[]; loseHP = function(u, x, k){ if(u && u.hero && S.phase==='hero') __dmg.push({r:S.round, h:u.id, x}); return _lh.apply(this, arguments); };
})()"""
async def main():
  os.makedirs(OUT + 'vid', exist_ok=True)
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width':1280, 'height':720}, **({'record_video_dir':OUT + 'vid', 'record_video_size':{'width':1280, 'height':720}} if VID else {}))
    T0 = time.time(); pg = await ctx.new_page(); errs = []; marks = {}
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.add_init_script("try{ localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true})); }catch(e){}")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
    await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js')
    await pg.evaluate("OPT.tips=0; OPT.speed=8; dispatch({t:'start', seed:5, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:Object.fromEntries(%s.map(i=>[i,SPECS[i][0].id])), mode:'solo'})" % (json.dumps(PARTY), json.dumps(PARTY), json.dumps(PARTY)))
    for k in range(300):
      if await pg.evaluate("S.phase==='map'"): break
      await pg.evaluate("(()=>{ const a = botStep(0); if(a) botApply(a); })()"); await pg.wait_for_timeout(100)
    await pg.evaluate("OPT.tips=0; OPT.speed=1"); await pg.wait_for_timeout(1200)
    await pg.evaluate(MON)
    await pg.evaluate("(()=>{ S.eventsSeen=[...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(t=>t!=='tram'); S.biome='citadel'; setBiomeBg('citadel'); S.mapOpts=['event']; dispatch({t:'room', type:'event'}); })()")
    await pg.wait_for_timeout(2500)
    marks['banner0'] = time.time() - T0
    await pg.click('#roomScreen [data-v="tunnel"]', timeout=8000)
    # Zeitachse: GX-Ergebnisfenster und Banner abfragen
    tl = []
    for i in range(240):
      r = await pg.evaluate("(()=>{ const L=typeof gxEvLayer!=='undefined'?gxEvLayer:null, bn=document.getElementById('banner'); return [Math.round(performance.now()), !!(L&&L.isConnected), bn.classList.contains('show') ? bn.textContent.slice(0,30) : '', S.phase]; })()")
      tl.append(r)
      if r[3] == 'hero' and not r[1] and not r[2]: break
      await pg.wait_for_timeout(50)
    marks['banner1'] = time.time() - T0
    overlap = [x for x in tl if x[1] and x[2]]
    for i in range(200):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.wait_for_timeout(100)
    blog = await pg.evaluate("__log")
    await pg.evaluate("(()=>{ const e=S.enemies[0]; e.hp=e.maxHp=Math.max(e.maxHp, 140); updateUnit(e); for(const h of heroList()){ h.hp=h.maxHp; updateUnit(h); } })()")   # Kampf soll bis Runde 5 laufen
    marks['decke0'] = time.time() - T0
    rounds = []
    for rnd in range(1, 7):
      for i in range(300):
        if await pg.evaluate("S.phase==='hero' && !busy() && heroList().some(h=>!h.dead&&!h.turnDone)"): break
        await pg.wait_for_timeout(100)
      st = await pg.evaluate("(()=>{ const e=S.enemies.find(o=>o.elk==='conductor'); return {round:S.round, tt:e&&e.elv.tt, timetable:e&&e.status.timetable, lb:heroList().map(h=>!!h.status.lowBridge), intent:e&&e.intent&&e.intent.name}; })()")
      plays = []
      bridgeRound = any(st['lb'])
      for hid in PARTY:
        # pro Held: 1 Attack, 1 Skill/Block (wenn vorhanden)
        for want in (['skill', 'block', 'buff'], ['attack']):
          c = await pg.evaluate("""([hid, want])=>{ const h=S.heroes[hid]; if(!h||h.dead) return null; const c=h.hand.find(c=>want.includes(cardD(c).type) && stats(c).cost<=h.energy && !CARDS[c.key].unplayable); if(!c) return null;
            const e=alive()[0]; dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg||cardD(c).type==='attack'?e.id:h.id}); return c.key+':'+cardD(c).type; }""", [hid, want])
          if c:
            n0 = await pg.evaluate("__bh.length")
            for i in range(80):
              await pg.wait_for_timeout(100)
              if await pg.evaluate("!busy()"): break
            await pg.wait_for_timeout(500)
            plays.append({'h':hid, 'card':c, 'decke':(await pg.evaluate("__bh.length")) - n0})
        await pg.evaluate("(h)=>{ if(!S.heroes[h].dead && !S.heroes[h].turnDone) dispatch({t:'end', h}); }", hid)
      st['plays'] = plays; rounds.append(st)
      if await pg.evaluate("S.phase!=='hero' && !alive().length || allHeroesDead()"): break
      for i in range(200):
        await pg.wait_for_timeout(100)
        if await pg.evaluate("S.phase==='hero' && !busy()") : break
    marks['decke1'] = time.time() - T0
    res = await pg.evaluate("({bh:__bh, band:[...__band], dmg:__dmg})")
    await ctx.close(); await b.close()
    vp = None
    if VID:
      vs = sorted(os.listdir(OUT + 'vid'), key=lambda f: os.path.getmtime(OUT + 'vid/' + f)); vp = OUT + 'vid/' + vs[-1]
    json.dump({'tl':tl, 'overlap':len(overlap), 'banners':blog, 'rounds':rounds, 'res':res, 'marks':marks, 'vid':vp, 'errs':errs}, open(OUT + 'res.json', 'w'), indent=1)
    print('overlap(gx+banner frames)', len(overlap), 'banners', [(x['txt'], x['gx'], x['gxLeft']) for x in blog])
    for r in rounds: print('R', r['round'], 'tt', r['tt'], 'lb', r['lb'], r['intent'], [(x['card'], x['decke']) for x in r['plays']])
    print('bridgeHit', res['bh'], 'band rounds', res['band'], 'errs', errs[:3])
    # Pruefungen: (1) kein Banner "The Conductor"; (2) Decke nur bei Attack in der Brueckenrunde; (3) Brueckenband nur um die Brueckenrunde
    first = next((x for x in tl if x[2].startswith('The Conductor')), None)
    ok1 = first is None   # Regel 17c (08.12.): Elites haben kein Namensbanner mehr
    ok2 = all((x['decke'] == 1) == (any(r['lb']) and x['card'].endswith(':attack')) for r in rounds for x in r['plays']) and any(any(r['lb']) for r in rounds)
    ok3 = all(r % 4 in (0, 3) for r in res['band'])
    ok = ok1 and ok2 and ok3 and not errs
    print('conductor', 'ok' if ok else 'FAIL', {'kein_namensbanner':ok1, 'decke_regel':ok2, 'band_nur_bruecke':ok3}); sys.exit(0 if ok else 1)
asyncio.run(main())
