# Koop mit Spielern, die 2 Helden steuern ("Ribi"-Haenger: "Waiting… X is not done yet")
# Aufruf: GAME=/tmp/x/game.html python3 tests/coop2h.py [setup] [rooms] [drop]
#   setup: 2x2 (Host 2 + Ribi 2) | 1x2+2x1 (Host 1, Ribi 2, Ben 1)
#   drop:  none | ready1  (verliert die erste 'ready'-Anfrage von Ribi -> Netz-Haenger)
# Treibt alles ueber die echte Oberflaeche (Belohnung anklicken, Gem-Screen "Continue", Shop "Leave", Lagerfeuer).
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
INIT = open(os.path.join(os.path.dirname(__file__), 'coop_desync.py')).read().split('INIT = """')[1].split('"""')[0]
SETUP = sys.argv[1] if len(sys.argv) > 1 else '2x2'
ROOMS = int(sys.argv[2]) if len(sys.argv) > 2 else 6
DROP = sys.argv[3] if len(sys.argv) > 3 else 'none'
OUT = '/tmp/coop2h'; os.makedirs(OUT, exist_ok=True)
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
HERO = """(()=>{ if(busy()||S.phase!=='hero') return; const h=heroList().find(x=>mine(x.id)&&!x.dead&&!x.turnDone); if(!h) return; const e=alive()[0];
  const c=h.hand.find(c=>{const s=stats(c); return s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e);});
  if(c) dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg?e.id:h.id}); else dispatch({t:'end', h:h.id}); })()"""
# Oberflaeche bedienen wie ein Spieler (klickt, was sichtbar ist)
UI = """(()=>{ const vis = s => { const e=document.querySelector(s); return e && e.offsetParent !== null ? e : null; };
  if(S.phase==='spec'){ S.party.filter(mine).filter(id=>!S.heroes[id].spec).forEach(id=>dispatch({t:'spec',h:id,spec:SPECS[id][0].id})); return 'spec'; }
  if(S.phase==='formation'){ const me=S.party.filter(mine); if(!me.length) return 'form'; const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length && o.includes(null)){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready',h:me[0]}); return 'form'; }
  if(S.phase==='biome'){ const me=S.party.filter(mine); if(me.length && !(S.biomeOk||{})[myRole()]) dispatch({t:'biomego',h:me[0]}); return 'biome'; }
  if(S.phase==='event'){ const me=S.party.filter(mine); for(const id of me) dispatch({t:'ev',op:'leave',h:id}); return 'event'; }
  if(S.phase==='deeper'){ const me=S.party.filter(mine); if(me.length) dispatch({t:'deeper',h:me[0],go:true}); return 'deeper'; }
  if(S.phase!=='post' || busy()) return 'x';
  let b;
  if((b=vis('#gemScreen.show #gsContinue'))){ b.click(); return 'gem'; }
  if((b=vis('#overlay.show #reward .card'))){ b.click(); return 'card'; }
  if((b=vis('#overlay.show #ovBtn'))){ b.click(); return 'ov'; }
  if((b=vis('#shopLeave'))){ b.click(); return 'shop'; }
  if((b=vis('#campLeave'))){ b.click(); return 'campleave'; }
  const rest = [...document.querySelectorAll('#roomScreen button, #roomScreen .cpx-opt, #roomScreen [data-act]')].find(x=>x.offsetParent && /rest|heal/i.test(x.textContent+x.dataset.act));
  if(rest){ rest.click(); return 'rest'; }
  return 'idle'; })()"""
STATE = """(()=>({ph:S.phase, room:S.room, seq:S.mode==='host'?NET.seq:NET.expect-1, me:myRole(),
  post:Object.fromEntries(S.party.map(id=>[id, S.post[id] ? [S.roles[id], S.post[id].kind, S.post[id].picked?1:0, S.post[id].gemsDone?1:0, S.post[id].ready?1:0, S.post[id].readySent?1:0] : null])),
  wait:(()=>{ const o=document.getElementById('overlay'); const h=o&&o.classList.contains('show')&&o.querySelector('h1'); return h&&h.textContent==='Waiting…' ? o.querySelector('p').textContent : ''; })(),
  hash:stateHash()}))()"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
        pages = {}; errs = []
        async def mk(name):
            pg = await (await b.new_context(viewport={'width':1280,'height':720})).new_page()
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)[:200]))
            async def relay(m):
                d = json.loads(m)
                for n, o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", d))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}'; window.__ks=0; new MutationObserver(()=>{{ if(document.getElementById('koStyle')) window.__ks++; }}).observe(document,{{childList:true,subtree:true}});")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://' + GAME, timeout=180000); await pg.wait_for_timeout(1500)
            pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=3")
        party = ['knight', 'mage', 'assassin', 'brawler']
        await H.evaluate(f"dispatch({{t:'start', seed:11, roles:{{knight:'host',mage:'host',assassin:'host',brawler:'host'}}, party:{json.dumps(party)}, mode:'solo', specs:{{knight:'templar',mage:'elemental',assassin:'thief',brawler:'knockout'}}}})")
        for i in range(80):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(UI); await H.wait_for_timeout(200)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        code = await H.evaluate('NET.code')
        R = await mk('ribi'); await R.evaluate("OPT.name='Ribi'; OPT.speed=3"); await R.evaluate(f"joinGame('{code}')"); await R.wait_for_timeout(4000)
        B = await mk('ben'); await B.evaluate("OPT.name='Ben'; OPT.speed=3"); await B.evaluate(f"joinGame('{code}')"); await B.wait_for_timeout(4000)
        await H.evaluate("hostCommit({t:'assign', roles:{mage:'g1', assassin:'g1', brawler:'g2'}}); closeMenu()"); await H.wait_for_timeout(1500)
        print('slots', {n: await pg.evaluate('myRole()') for n, pg in pages.items()})
        info = {n: await pg.evaluate("({me:myRole(), owns:mine('brawler'), card:!!S.heroes.brawler.hand.find(c=>c.key==='ko_entrance'), ph:S.phase})") for n, pg in pages.items()}
        print('info', info)
        # Besitzer spielt
        await B.evaluate("(()=>{ const c=S.heroes.brawler.hand.find(c=>c.key==='ko_entrance'); playDispatch({t:'play', h:'brawler', card:c.id, target:'brawler'}); })()")
        await B.wait_for_timeout(1500)
        seen = {n: await pg.evaluate("({ks:window.__ks, win:!!document.getElementById('koStyle')})") for n, pg in pages.items()}
        print('Fenster nach Besitzer-Spiel', seen)
        await B.screenshot(path='/tmp/kow/coop_owner.png'); await H.screenshot(path='/tmp/kow/coop_host.png')
        await B.click('#koStyle .ks-opt[data-id="def"]'); await B.wait_for_timeout(4000)
        fin = {n: await pg.evaluate("({win:!!document.getElementById('koStyle'), style:S.heroes.brawler.koStyle||null, ks:window.__ks, hash:stateHash(), gone:!S.heroes.brawler.hand.some(c=>c.key==='ko_entrance'), toast:[...document.querySelectorAll('.toast,#toast')].map(t=>t.textContent).join('|').slice(0,80)})") for n, pg in pages.items()}
        print('final', json.dumps(fin)); print('hash gleich', len({f['hash'] for f in fin.values()})==1, 'style gleich', len({f['style'] for f in fin.values()})==1)
        print('ERRS', errs[:5]); await b.close()
asyncio.run(main())
