"""Koop-Determinismus: Barbarian-Heilungen (Avatar of Rage / The Last Drop) live vs. Nachspielen (Rejoin/Resync).
A spielt live (mit menschlichen Pausen zwischen den Aktionen), B spielt das Log wie ein Gast per replaySync (FASTFWD) nach.
Verglichen wird der Zustand nach jeder Aktion (wie STATE_HASH im Koop). Aufruf: GAME=/pfad/game.html python3 tests/desync_avrage.py [seed]"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); SEED = sys.argv[1] if len(sys.argv) > 1 else '3'
HOOK = r"""window.__dbgState=1; OPT.speed=3;
window.__setup=()=>{ const k=S.heroes.knight; k.status.avatarRage=1; k.status.lastDrop=1; k.hp=Math.floor(k.maxHp*0.3); k.energy=6;
  for(let i=0;i<3;i++) k.hand.push(newCard('bbloodpact')); };   // fester Aufbau: in A und B nach derselben Aktion
{ const _ex=execute; execute=async function(a){ const r=await _ex.apply(this,arguments);
    try{ const L=(window.__ss2=window.__ss2||[]); L.push([JSON.stringify(a).slice(0,120), stateStr()]); if(window.__setupAt && L.length===window.__setupAt) window.__setup(); }catch(e){}
    return r; }; } 0;"""
SETUP = """(()=>{ const ph=S.phase; if(busy()) return 'busy'; const me=S.party;
  if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); return ph; }
  if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); return ph; }
  if(ph==='map'){ dispatch({t:'room', type:'fight', h:me[0]}); return ph; }
  return ph; })()"""
PACT = """(()=>{ const k=S.heroes.knight; const c=k&&!k.dead&&k.hand.find(c=>c.key==='bbloodpact'&&stats(c).cost<=k.energy);
  if(!c) return 'none'; dispatch({t:'play', h:'knight', card:c.id, target:'knight'}); return 'pact'; })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs = []
        async def page():
            pg = await b.new_page(viewport={'width':1280, 'height':720}); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
            await pg.evaluate(HOOK); return pg
        async def idle(pg):
            for j in range(80):
                if await pg.evaluate("!busy()"): return
                await pg.wait_for_timeout(100)
        A = await page()
        await A.evaluate("dispatch({t:'start', seed:%s, roles:{mage:'host',knight:'host',brawler:'host',eldritch:'host'}, party:['brawler','knight','mage','eldritch'], specs:{brawler:'drunkmaster',knight:'barbarian',mage:'druid',eldritch:'tidecaller'}, mode:'solo'})" % SEED)
        await A.wait_for_timeout(600)
        for i in range(60):
            if await A.evaluate("S.phase==='hero' && !busy()"): break
            await A.evaluate(SETUP); await A.wait_for_timeout(300)
        await A.evaluate("window.__setup(); window.__setupAt=window.__ss2.length")
        plays = 0
        for i in range(3):                                                 # Blood Pact über die 25-%-Schwelle, dann wie ein Mensch kurz warten
            if await A.evaluate(PACT) == 'pact': plays += 1
            await A.wait_for_timeout(700); await idle(A)
        await A.wait_for_timeout(800)
        log = await A.evaluate("JSON.stringify(NET.log)"); ssA = json.loads(await A.evaluate("JSON.stringify(window.__ss2)"))
        B = await page()
        await B.evaluate("n=>window.__setupAt=n", await A.evaluate("window.__setupAt"))
        await B.evaluate("""(L)=>{ const log=JSON.parse(L); const ks=Object.keys(log).map(Number).filter(x=>x>0).sort((a,b)=>a-b);
            NET.sync={from:ks[0], total:ks.length, got:log}; NET.expect=ks[0]; NET.lateJoin=true; NET.pend={}; replaySync(); }""", log)
        for k in range(120):
            await B.wait_for_timeout(250)
            if await B.evaluate("!NET.lateJoin && !qRunning && !Q.length"): break
        await B.wait_for_timeout(800)
        ssB = json.loads(await B.evaluate("JSON.stringify(window.__ss2||[])"))
        bad = next((i for i in range(min(len(ssA), len(ssB))) if ssA[i][1] != ssB[i][1]), None)
        endA = await A.evaluate("stateStr()"); endB = await B.evaluate("stateStr()")
        print('Aktionen', len(ssA), len(ssB), 'Blood Pacts', plays, '| Knight A/B', await A.evaluate("S.heroes.knight.hp"), await B.evaluate("S.heroes.knight.hp"))
        if bad is not None: print('ABWEICHUNG bei Aktion', bad, ssA[bad][0]); print(' A', ssA[bad][1][:120]); print(' B', ssB[bad][1][:120])
        ok = bad is None and len(ssA) == len(ssB) and endA == endB and plays >= 2
        print('SAME' if ok else 'DIFF'); print('Fehler', errs[:3])
        await b.close(); sys.exit(0 if ok else 1)
asyncio.run(main())
