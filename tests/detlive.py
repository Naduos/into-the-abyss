"""Koop-Determinismus für viele Klassen/Specs: LIVE-Spiel (mit menschlichen Pausen, echte Timer/Animationen) gegen
Nachspielen wie beim Rejoin/Resync (replaySync, FASTFWD). Vergleicht den Zustand nach jeder Aktion.
Findet Fehler der Klasse „Spielzustand wird per setTimeout/Animation verzögert geändert“ (siehe tools/timer_audit.md).
Aufruf: GAME=/pfad/game.html python3 tests/detlive.py [Konfig-Nummern, z. B. 1 3] [AKTIONEN=70]
Ergänzt tests/desync_avrage.py (gezielter Barbarian-Fall)."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); N = int(os.environ.get('AKTIONEN', '70'))
CONF = [
    {'knight':'barbarian', 'mage':'druid', 'brawler':'drunkmaster', 'eldritch':'tidecaller'},
    {'knight':'templar', 'mage':'elemental', 'assassin':'thief', 'singer':'melody'},
    {'knight':'gladiator', 'mage':'celestial', 'assassin':'assassin', 'singer':'dissrapper'},
    {'brawler':'knockout', 'soulbinder':'soulforger', 'eldritch':'acolyte', 'singer':'popidol'},
    {'brawler':'nightfighter', 'soulbinder':'soulforger', 'eldritch':'dreamweaver', 'assassin':'deathbringer'},
    {'soulbinder':'soulforger', 'ranger':'deadeye', 'knight':'barbarian', 'singer':'melody'},
]
HOOK = r"""window.__dbgState=1; OPT.speed=3;
window.__setup=()=>{ for(const h of heroList()){ h.hp=Math.max(1,Math.floor(h.maxHp*0.3));            // Stress: alle Helden knapp über der 25-%-Schwelle
    if(h.spec==='barbarian'){ h.status.avatarRage=1; h.status.lastDrop=1; h.status.reservoir=50; } } };   // Barbarian-Auslöser (Heilung/Überheilung)
{ const _ex=execute; execute=async function(a){ const r=await _ex.apply(this,arguments);
    try{ const L=(window.__ss2=window.__ss2||[]); L.push([JSON.stringify(a).slice(0,120), 'uid'+uid+'|'+stateStr()+'|'+heroList().map(h=>(h.hand||[]).map(c=>c.id).join(',')+'/'+h.energy+'/'+Object.keys(h.status||{}).sort().join(',')).join(';')]); if(window.__setupAt && L.length===window.__setupAt) window.__setup(); }catch(e){}
    return r; }; } 0;"""
STEP = """(()=>{ const ph=S.phase; if(busy()) return 'busy'; const me=S.party.filter(mine); if(!me.length) return 'none';
  if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); return 'act'; }
  if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); return 'act'; }
  if(ph==='map'){ dispatch({t:'room', type:S.mapOpts.includes('fight')?'fight':S.mapOpts[(S.room||0)%S.mapOpts.length], h:me[0]}); return 'act'; }
  if(ph==='event'){ dispatch({t:'ev', op:'leave', h:me[0]}); return 'act'; }
  if(ph==='post'){ for(const id of me){ const p=S.post[id]; if(!p||p.ready) continue; if(p.kind==='reward'&&!p.picked){ dispatch({t:'pick', h:id, key:(p.cards||[])[0]||null}); return 'act'; } if(p.kind==='camp'&&!p.campDone&&!p.restDone){ dispatch({t:'rest', h:id}); return 'act'; } if(p.kind==='camp'&&!p.campDone){ dispatch({t:'campdone', h:id}); return 'act'; } dispatch({t:'ready', h:id}); return 'act'; } return ph; }
  if(ph==='hero'){ const h=heroList().find(x=>mine(x.id)&&!x.dead&&!x.turnDone); if(!h) return ph; const e=alive()[0];
    const c=h.hand.find(c=>{const s=stats(c); return s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e);});
    if(c) dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg?e.id:h.id}); else dispatch({t:'end', h:h.id}); return 'act'; }
  return ph; })()"""
async def run(b, k, specs, errs):
    async def page():
        pg = await b.new_page(viewport={'width':1280, 'height':720}); pg.on('pageerror', lambda e: errs.append(f'{k}: ' + str(e)[:160]))
        await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
        await pg.evaluate(HOOK); return pg
    party = list(specs); A = await page()
    await A.evaluate("a=>dispatch(a)", {'t':'start', 'seed':11 + k, 'roles':{h:'host' for h in party}, 'party':party, 'specs':specs, 'mode':'solo'})
    await A.wait_for_timeout(600)
    for i in range(300):                                                   # bis zum ersten Heldenzug, dann Stress-Aufbau (in B nach derselben Aktion)
        if await A.evaluate("S.phase==='hero' && !busy()"): break
        await A.evaluate(STEP); await A.wait_for_timeout(300)
    await A.evaluate("window.__setup(); window.__setupAt=window.__ss2.length")
    for i in range(N * 6):
        r = await A.evaluate(STEP)
        await A.wait_for_timeout(450 if r == 'act' else 80)               # live: Pause wie ein Mensch, Timer laufen dazwischen
        if await A.evaluate("S.phase==='lost' || (window.__ss2||[]).length >= %d" % N): break
    await A.wait_for_timeout(1500)
    log = await A.evaluate("JSON.stringify(NET.log)"); ssA = json.loads(await A.evaluate("JSON.stringify(window.__ss2||[])"))
    B = await page()
    await B.evaluate("n=>window.__setupAt=n", await A.evaluate("window.__setupAt"))
    await B.evaluate("""(L)=>{ const log=JSON.parse(L); const ks=Object.keys(log).map(Number).filter(x=>x>0).sort((a,b)=>a-b);
        NET.sync={from:ks[0], total:ks.length, got:log}; NET.expect=ks[0]; NET.lateJoin=true; NET.pend={}; replaySync(); }""", log)
    for i in range(240):
        await B.wait_for_timeout(250)
        if await B.evaluate("!NET.lateJoin && !qRunning && !Q.length"): break
    await B.wait_for_timeout(1500)
    ssB = json.loads(await B.evaluate("JSON.stringify(window.__ss2||[])"))
    bad = next((i for i in range(min(len(ssA), len(ssB))) if ssA[i][1] != ssB[i][1]), None)
    ok = bad is None and len(ssA) == len(ssB) and len(ssA) >= 10
    print(f'Konfig {k + 1} {specs}: {len(ssA)}/{len(ssB)} Aktionen ->', 'SAME' if ok else 'DIFF', flush=True)
    if bad is not None:
        print('  erste Abweichung bei Aktion', bad, ssA[bad][0]); a, b_ = ssA[bad][1], ssB[bad][1]; n = next((i for i in range(min(len(a), len(b_))) if a[i] != b_[i]), 0); print('   A', a[max(0, n - 160):n + 160]); print('   B', b_[max(0, n - 160):n + 160])
        if bad: print('   davor', ssA[bad - 1][0])
    await A.close(); await B.close(); return ok
async def main():
    sel = [int(x) - 1 for x in sys.argv[1:]] or list(range(len(CONF)))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs = []
        res = [await run(b, k, CONF[k], errs) for k in sel]
        print('ERGEBNIS', 'ALLE SAME' if all(res) else 'DESYNC GEFUNDEN', '| Fehler', errs[:3])
        await b.close(); sys.exit(0 if all(res) else 1)
asyncio.run(main())
