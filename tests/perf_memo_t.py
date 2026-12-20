"""Leistung 20.12. (ev2/c30/perf1220.js): stats-Zwischenspeicher waehrend renderHand darf die Hand nicht veraendern.
Spielt mit 4 Helden (mehrere Klassen-Kombis) Karten und vergleicht nach jedem Spiel fuer jeden Helden das Hand-HTML
mit Zwischenspeicher gegen ohne (PF_NOMEMO). Dazu: keine Seitenfehler.
usage: GAME=/tmp/x/g.html python3 tests/perf_memo_t.py"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
COMBOS = [{'knight':'templar','mage':'elemental','assassin':'thief','ranger':'deadeye'}, {'brawler':'knockout','eldritch':'acolyte','singer':'melody','knight':'barbarian'},
  {'mage':'druid','assassin':'assassin','ranger':'stormweaver','brawler':'drunkmaster'}, {'eldritch':'dreamweaver','singer':'dissrapper','knight':'gladiator','mage':'celestial'},
  {'assassin':'deathbringer','ranger':'rift','brawler':'nightfighter','eldritch':'tidecaller'}, {'singer':'popidol','knight':'templar','mage':'druid','brawler':'knockout'}]
CMP = """(()=>{ const out = {}; const hand = document.getElementById('hand'); const p0 = S.peek;
  for(const h of heroList()){ if(h.dead) continue; S.peek = h.id;
    window.PF_NOMEMO = false; hand._sig = null; renderHand(); const a = hand.innerHTML;
    window.PF_NOMEMO = true; hand._sig = null; renderHand(); const b = hand.innerHTML;
    hand._sig = null; renderHand(); const c = hand.innerHTML; window.PF_NOMEMO = false;
    out[h.id] = {same: a === b, stable: b === c, n: h.hand.length}; }
  S.peek = p0; hand._sig = null; renderHand(); return out; })()"""
PICK = """(()=>{ const h = heroList().find(x => !x.dead && !x.turnDone); if(!h) return null; const al = alive(); const e = al.find(x => !x.untargetable) || al[0];
  const c = h.hand.find(c => { const s = stats(c); return s.cost <= h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e); });
  if(!c) return {end:h.id}; return {t:'play', h:h.id, card:c.id, target:stats(c).dmg ? e.id : h.id}; })()"""
NAV = """(()=>{ const ph = S.phase; if(busy()) return; const me = S.party;
  if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); return; }
  if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); return; }
  if(ph==='map'){ dispatch({t:'room', type:S.mapOpts.includes('normal')?'normal':S.mapOpts[0], h:me[0]}); return; }
  if(ph==='event'){ dispatch({t:'ev', op:'leave', h:me[0]}); return; }
  if(ph==='post'){ for(const id of me){ const p=S.post[id]; if(!p||p.ready) continue; if(p.kind==='reward'&&!p.picked){ dispatch({t:'pick', h:id, key:(p.cards||[])[0]||null}); return; } if(p.kind==='camp'&&!p.campDone){ dispatch({t:'campdone', h:id}); return; } dispatch({t:'ready', h:id}); return; } } })()"""
async def main():
    ok = 0; bad = []; errs = []; unstable = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for ci, specs in enumerate(COMBOS):
            pg = await b.new_page(viewport={'width':1280, 'height':720}); pg.set_default_timeout(180000)
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.add_init_script("localStorage.setItem('abyssFin','1')")
            await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
            party = list(specs)
            await pg.evaluate("OPT.speed=6; dispatch({t:'start', seed:%d, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:%s, mode:'solo'})" % (11 + ci, json.dumps(party), json.dumps(party), json.dumps(specs)))
            plays = 0
            for k in range(70):
                if plays >= 14: break
                for i in range(600):
                    if await pg.evaluate("S.phase==='hero' && !busy()"): break
                    await pg.evaluate(NAV)
                    if await pg.evaluate("S.phase") in ('lost', 'won'): break
                    await pg.wait_for_timeout(100)
                if await pg.evaluate("S.phase") != 'hero': print('  Kombi', ci, 'Phase', await pg.evaluate("S.phase"), 'nach', plays, 'Spielen'); break
                r = await pg.evaluate(CMP)
                for hid, v in r.items():
                    if v['same']: ok += 1
                    elif v['stable']: bad.append((ci, plays, hid))
                    if not v['stable']: unstable += 1
                a = await pg.evaluate(PICK)
                if not a: break
                if 'end' in a: await pg.evaluate("dispatch({t:'end', h:'%s'})" % a['end']); continue
                await pg.evaluate("a=>dispatch(a)", a); plays += 1
            await pg.close()
        await b.close()
    print('Vergleiche gleich:', ok, ' abweichend:', len(bad), bad[:6], ' instabil (auch ohne Speicher):', unstable)
    print('Seitenfehler:', errs[:3])
    print('OK' if not bad and not errs and ok > 50 else 'FAIL')
asyncio.run(main())
