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
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        pages = {}; errs = []; dropped = []
        async def mk(name):
            pg = await (await b.new_context(viewport={'width':1280,'height':720})).new_page()   # eigene Spieler-ID je Spieler
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)[:200]))
            async def relay(m):
                d = json.loads(m)
                if DROP == 'ready1' and name == 'ribi' and d['topic'] == 'req' and d['data']['a'].get('t') == 'ready' and not dropped:
                    dropped.append(d['data']['a']); return
                for n, o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", d))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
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
        guests = {'ribi': R}
        if SETUP == '2x2': roles = {'mage':'g1', 'assassin':'g1'}
        else:
            B = await mk('ben'); await B.evaluate("OPT.name='Ben'; OPT.speed=3"); await B.evaluate(f"joinGame('{code}')"); await B.wait_for_timeout(4000)
            guests['ben'] = B; roles = {'mage':'g1', 'assassin':'g1', 'brawler':'g2'}
        await H.evaluate(f"hostCommit({{t:'assign', roles:{json.dumps(roles)}}}); closeMenu()"); await H.wait_for_timeout(1500)
        print('slots', {n: await pg.evaluate('myRole()') for n, pg in pages.items()})
        tally = {}; fights = 0; lastprog = time.time(); lastsig = None; bug = None; mapc = 0
        kinds = ['normal', 'shop', 'normal', 'camp', 'normal', 'event', 'elite', 'normal']
        t0 = time.time()
        while time.time() - t0 < int(os.environ.get("TMAX", "500")):
            st = {n: await pg.evaluate(STATE) for n, pg in pages.items()}
            # Fehlerbild A: eigener Held offen, trotzdem Waiting-Overlay
            for n, s in st.items():
                if s['wait'] and s['ph'] == 'post' and any(v and v[0] == s['me'] and not v[4] for v in s['post'].values()):
                    bug = bug or ('OWN-BLOCK', n, s)
            sig = json.dumps([(s['ph'], s['room'], s['seq']) for s in st.values()])
            if sig != lastsig: lastsig = sig; lastprog = time.time()
            if time.time() - lastprog > int(os.environ.get("STALL", "20")):
                bug = bug or ('STALL', st); break
            if bug: break
            h = st['host']
            if h['ph'] == 'map' and all(s['ph'] == 'map' and s['seq'] == h['seq'] for s in st.values()):
                if mapc >= ROOMS: break
                opts = await H.evaluate('S.mapOpts'); want = kinds[mapc % len(kinds)]; mapc += 1
                await H.evaluate(f"dispatch({{t:'room', type:{json.dumps(want if want in opts else opts[0])}, h:'knight'}})"); await H.wait_for_timeout(500); continue
            if h['ph'] == 'hero' and all(s['ph'] == 'hero' and s['seq'] == h['seq'] for s in st.values()) and await H.evaluate("S.round===1 && !window.__cut"):
                for pg in pages.values(): await pg.evaluate("window.__cut=1; S.enemies.forEach(e=>{ if(!e.dead) e.hp=Math.min(e.hp,4); })")
            if h['ph'] != 'hero':
                for pg in pages.values(): await pg.evaluate("window.__cut=0")
            for n, pg in pages.items():
                await pg.evaluate(HERO); r = await pg.evaluate(UI)
                if r not in ('x', 'idle'): tally[n + ':' + r] = tally.get(n + ':' + r, 0) + 1
            await H.wait_for_timeout(150)
        st = {n: await pg.evaluate(STATE) for n, pg in pages.items()}
        for n, pg in pages.items(): await pg.screenshot(path=f'{OUT}/{SETUP}_{DROP}_{n}.png')
        hs = {n: s['hash'] for n, s in st.items()}
        print('rooms', mapc, 'phases', {n: (s['ph'], s['room'], s['seq']) for n, s in st.items()})
        print('hash', 'SAME' if len(set(hs.values())) == 1 else 'DIFF', 'dropped', len(dropped))
        print('RESULT', 'FAIL' if bug else 'OK', json.dumps(bug)[:900] if bug else '')
        print('UI', tally); print('ERRS', errs[:6])
        await b.close()
asyncio.run(main())
