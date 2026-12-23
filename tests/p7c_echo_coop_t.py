"""Endboss Paket 7c: Echoes im echten 2er-Koop (Host + Gast ueber Relay), stateHash-Vergleich nach jedem Schritt.
usage: GAME=/tmp/p7c/g.html python3 tests/p7c_echo_coop_t.py [hard] [lock]   (lock: zuerst Lock 50 % -> Phase 3 mit Kristallen im Koop)"""
import re, asyncio, json, os, sys
from playwright.async_api import async_playwright
T = '/home/claude/dev/tests/'
INIT = open(T + 'coop_desync.py').read().split('INIT = """')[1].split('"""')[0]
UI = open(T + 'coop2h.py').read().split('UI = """')[1].split('"""')[0]
GAME = os.environ.get('GAME', '/tmp/p7c/g.html')
HARD = 'hard' in sys.argv[1:]
LOCK = 'lock' in sys.argv[1:]
MIX = 'mix' in sys.argv[1:]   # Taunt, Fallen, Cover, Diss Rapper im Koop (Held greift jede Runde an)
STATE = """(()=>({ph:S.phase, rd:S.round, seq:S.mode==='host'?NET.seq:NET.expect-1, busy:busy(), hash:stateHash(), hp:heroList().map(h=>h.hp+'/'+h.block), en:(S.enemies||[]).map(e=>e.key+':'+e.hp+'/'+(e.block|0)+(e.dead?'x':'')),
  ech:(typeof OMECHO!=='undefined'?OMECHO.echoes():[]).map(e=>e.echo.spec+':'+e.intent.cards.map(k=>k.k).join(',')+':'+JSON.stringify(e.status))}))()"""
P2 = "(async()=>{ const e=S.enemies.find(x=>x.key==='b_ommathra'); S.actor=S.heroes[S.party[0]]; for(let i=0;i<3&&e.phase===1;i++){ dealDamage(e, Math.round(e.maxHp*.3)); await checkBossPhase(e); } S.actor=null; })()"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
        pages = {}; errs = []; log = []
        async def mk(name):
            pg = await (await b.new_context(viewport={'width':1280, 'height':720})).new_page()
            pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:200]))
            async def relay(m):
                d = json.loads(m)
                for n, o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", d))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}'; localStorage.setItem('abyssFin','1');")
            await pg.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort())
            await pg.goto('file://' + GAME, timeout=180000); await pg.wait_for_timeout(1500)
            pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=4")
        PARTY = ['brawler','ranger','singer'] if MIX else ['knight','ranger','eldritch']
        SPECS = {'brawler':'knockout','ranger':'deadeye','singer':'dissrapper'} if MIX else {'knight':'gladiator','ranger':'stormweaver','eldritch':'tidecaller'}
        await H.evaluate("dispatch({t:'start', seed:11, roles:%s, party:%s, mode:'solo', specs:%s%s})" % (json.dumps({k:'host' for k in PARTY}), json.dumps(PARTY), json.dumps(SPECS), ", difficulty:'hard'" if HARD else ''))
        for i in range(80):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(UI); await H.wait_for_timeout(200)
        await H.evaluate("heroList().forEach(h=>{ h.maxHp=140; h.hp=140; })")
        await H.evaluate("(async()=>{ S.fight=39; S.room=40; S.biome='citadel'; S.biomeIdx=3; S.fin={st:'boss',ready:{}}; await startFight('boss'); })()")
        await H.wait_for_timeout(3000)
        for i in range(80):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.wait_for_timeout(200)
        await H.evaluate(P2); await H.wait_for_timeout(5000)
        for i in range(80):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.wait_for_timeout(200)
        n_e = await H.evaluate("OMECHO.echoes().length")
        if MIX:   # Spiegelstapel gezielt: Knockout spielt Taunt, Deadeye Fallen/Cover, Diss Rapper startet mit vollen Schwellen
            await H.evaluate("""(()=>{ const set=(sp,ks)=>{ const e=OMECHO.echoes().find(x=>x.echo.spec===sp); if(!e) return; e.echo.pool=ks.map((k,i)=>({k,u:0,f:0,g:[],r:null,uid:e.echo.hid+':x'+i})); e.echo.gone=[]; e.echo.pile=[]; e.echo.pr=-1; e.intentDone=true; rollIntent(e); };
              set('knockout',['provoke','provoke','grit']); set('deadeye',['de_beartrap','de_overwatch','de_bellwire']); const d=OMECHO.echoes().find(x=>x.echo.spec==='dissrapper'); if(d) d.echo.px.sg={cheer:5,boo:5,turnCheer:0}; queueIncoming(); })()""")
            await H.wait_for_timeout(800)
        # Lock 50 % im Koop: Boss knapp ueber 50 %, ohne Block; nach dem Beitritt schlaegt der Host-Held zu (echte Aktion)
        mem0 = [] if not LOCK else await H.evaluate("(()=>{ const B=S.enemies.find(x=>x.key==='b_ommathra'); B.hp=Math.floor(B.maxHp*.5)+2; B.block=0; B.status.omUnraveling=0; updateUnit(B); return OMMEM.shardHeroes().map(h=>h.id); })()")
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        code = await H.evaluate('NET.code')
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=4"); await G.evaluate(f"joinGame('{code}')"); await G.wait_for_timeout(5000)
        await H.evaluate("hostCommit({t:'assign', roles:{%s:'g1'}}); closeMenu()" % PARTY[-1]); await H.wait_for_timeout(2000)
        async def settle(n=120):
            s = None
            for i in range(n):
                s = {k: await pg.evaluate(STATE) for k, pg in pages.items()}
                if all(not v['busy'] for v in s.values()) and len({v['seq'] for v in s.values()}) == 1 and all(v['ph'] == 'hero' for v in s.values()): return s
                await H.wait_for_timeout(200)
            return s
        async def cmp(tag):
            s = await settle(); h = s['host']; g = s['guest']
            same = h['hash'] == g['hash'] and h['ech'] == g['ech'] and h['hp'] == g['hp']
            log.append({'tag':tag, 'same':same, 'rd':h['rd'], 'host':h, 'guest':g}); print(tag, 'same' if same else 'DIFF', h['rd'], h['hp'], h['en'][:5])
            return same
        await cmp('nach Beitritt')
        lock_ok = True
        if LOCK:
          act = await H.evaluate("""(()=>{ const B=S.enemies.find(x=>x.key==='b_ommathra'); for(const h of heroList().filter(x=>mine(x.id)&&!x.dead)){ const c=h.hand.find(c=>{ const s=stats(c); return s.dmg>0 && s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.aoe) ; }); if(c){ dispatch({t:'play', h:h.id, card:c.id, target:B.id}); return h.id+':'+c.key; } } return null; })()""")
          await H.wait_for_timeout(6000)
          await cmp('Lock 50 %% nach %s' % act)
          ph = {k: await pg.evaluate("(()=>{ const B=S.enemies.find(x=>x.key==='b_ommathra'); return {ph:B.phase, shards:S.enemies.filter(x=>x.omHero&&!x.dead).map(x=>x.omHero), echoes:OMECHO.echoes().length}; })()") for k, pg in pages.items()}
          print('Phase 3', ph, 'erwartete Kristalle', mem0)
          lock_ok = all(v['ph'] == 3 and v['echoes'] == 0 and sorted(v['shards']) == sorted(mem0) for v in ph.values()) and ph['host'] == ph['guest'] and len(mem0) > 0
        for rnd in range(3):
            if MIX and rnd > 0:   # Host-Held greift Ommathra an: loest Fallen/Cover aus, Taunt lenkt um
                act = await H.evaluate("""(()=>{ const B=S.enemies.find(x=>x.key==='b_ommathra'); for(const h of heroList().filter(x=>mine(x.id)&&!x.dead)){ const c=h.hand.find(c=>{ const s=stats(c); return s.dmg>0 && s.cost<=h.energy && !CARDS[c.key].unplayable; }); if(c){ dispatch({t:'play', h:h.id, card:c.id, target:B.id}); return h.id+':'+c.key+':'+(h.c3traps||[]).filter(t=>t.omE).length; } } return null; })()""")
                await H.wait_for_timeout(3000); await cmp(f'Runde {rnd + 1}: Angriff {act}')
            for name, pg in pages.items():
                await pg.evaluate("heroList().filter(x=>mine(x.id)&&!x.dead&&!x.turnDone).forEach(h=>dispatch({t:'end', h:h.id}))")
            await H.wait_for_timeout(3000)
            await cmp(f'Runde {rnd + 1}: Echo-Zuege gespielt')
        bad = [l for l in log if not l['same']]
        json.dump({'log':log, 'errs':errs}, open('/tmp/p7/coop%s%s%s.json' % ('_hard' if HARD else '', '_lock' if LOCK else '', '_mix' if MIX else ''), 'w'), indent=0)
        ok = n_e == 3 and not bad and len(log) == (5 if LOCK else 6 if MIX else 4) and not errs and log[-1]['rd'] > log[0]['rd'] and lock_ok
        print(('OK  ' if ok else 'FAIL'), f'Koop 2 Clients ({"Hard" if HARD else "Normal"}{", Taunt/Fallen/Cover/Diss" if MIX else ""}): {n_e} Echoes, {('Lock 50 %% -> Phase 3 mit %d Kristallen auf beiden Clients, ' % len(mem0)) if LOCK else ''}{len(log)} Vergleiche, {len(bad)} Abweichungen, Seitenfehler {errs[:3]}')
        await b.close()
asyncio.run(main())
