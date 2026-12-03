"""Koop-Rejoin: Gast verbindet sich neu, WÄHREND sein alter (absichtlich verfälschter) Run noch geladen ist.
Erwartung: der Gast verwirft seinen lokalen Stand und übernimmt den aktuellen Host-Stand (Phase, Kampf, Map, Belohnung).
Rejoin in mehreren Phasen. Aufruf: GAME=/pfad/game.html python3 tests/rejoin_t.py"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
INIT = """
window.__h = {}; window.__peers=[];
window.__recv = (m) => { (window.__h[m.topic]||[]).forEach(f=>{ try{ f({topic:m.topic, data:m.data, peer:m.from, isMe:false, sameTab:false}); }catch(e){ console.error(e); } }); };
window.claude = { use: async () => ({ join: async name => ({ name,
   emit: async (t,d) => { window.relay(JSON.stringify({from:window.__me, topic:t, data:d})); },
   on: (t,f) => { (window.__h[t]=window.__h[t]||[]).push(f); return () => { window.__h[t]=window.__h[t].filter(x=>x!==f); }; },
   onPeers: f => { window.__peers.push(f); return ()=>{}; }, peers: () => [], connected: () => true, leave: async () => {} }) }) };
"""
STEP = """(()=>{ const ph=S.phase; if(busy()) return 'busy'; const me=S.party.filter(mine); if(!me.length) return 'none';
          if(ph==='spec'){ me.filter(id=>!S.heroes[id].spec).forEach(id=>dispatch({t:'spec', h:id, spec:SPECS[id][0].id})); return ph; }
          if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); return ph; }
          if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); return ph; }
          if(ph==='map'){ if(myRole()==='host') dispatch({t:'room', type:S.mapOpts.includes('normal')?'normal':S.mapOpts[0], h:me[0]}); return ph; }
          if(ph==='event'){ dispatch({t:'ev', op:'leave', h:me[0]}); return ph; }
          if(ph==='post'){ for(const id of me){ const p=S.post[id]; if(!p||p.ready) continue; if(p.kind==='reward'&&!p.picked){ dispatch({t:'pick', h:id, key:(p.cards||[])[0]||null}); return ph; } if(p.kind==='camp'&&!p.campDone){ dispatch({t:'campdone', h:id}); return ph; } dispatch({t:'ready', h:id}); return ph; } return ph; }
          if(ph==='hero'){ const h=heroList().find(x=>mine(x.id)&&!x.dead&&!x.turnDone); if(!h) return ph; const e=alive()[0];
            const c=h.hand.find(c=>{const s=stats(c); return s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e);});
            if(c) dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg?e.id:h.id}); else dispatch({t:'end', h:h.id}); return ph; }
          return ph; })()"""
SNAP = "JSON.stringify([S.phase, S.room, S.round, stateStr().split('|').slice(2,4).join('|'), heroList().map(h=>h.deck.length).join(',')])"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name+': '+str(e)[:200]))
            async def relay(m):
                for n, o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://'+os.environ.get('GAME','/home/claude/src/game.html')); await pg.wait_for_timeout(1500)
            pages[name] = pg; return pg
        async def drive(pg, n):
            for i in range(n): await pg.evaluate(STEP); await pg.wait_for_timeout(150)
        async def idle():
            for i in range(100):
                if not await H.evaluate("busy()") and not await G.evaluate("busy() || NET.lateJoin"): return
                await H.wait_for_timeout(100)
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=3")
        await H.evaluate("dispatch({t:'start', seed:5, roles:{knight:'host',mage:'host',brawler:'host'}, party:['knight','mage','brawler'], specs:{knight:'barbarian',mage:'druid',brawler:'drunkmaster'}, mode:'solo'})")
        await H.wait_for_timeout(800); await drive(H, 30)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.wait_for_timeout(200); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        code = await H.evaluate("NET.code")
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=3")
        await G.evaluate(f"joinGame('{code}')"); await G.wait_for_timeout(5000)
        await H.click('.mphero button[data-h="mage"][data-s="g1"]'); await H.wait_for_timeout(800); await H.evaluate("closeMenu()")
        res = []; seen = set()
        for r in range(int(os.environ.get('RUNDEN', '25'))):
            for k in range(3): await drive(H, 3); await drive(G, 3)
            await idle(); ph = await H.evaluate("S.phase"); print('runde', r, ph, flush=True)
            if ph in seen or ph not in ('hero', 'post', 'map', 'event', 'shop'): continue
            seen.add(ph)
            # alter, verfälschter Stand beim Gast (wie "dort, wo es bei ihm vorher schon buggy war"), dann Rejoin ohne Neustart
            await G.evaluate("(()=>{ const h=heroList()[0]; h.hp=Math.max(1,h.hp-9); h.gold=(h.gold||0)+33; if(S.enemies[0]) S.enemies[0].hp+=11; })()")
            await G.evaluate(f"joinGame('{code}')")
            for i in range(150):
                await G.wait_for_timeout(200)
                if await G.evaluate("S.runActive && !NET.lateJoin && !busy()"): break
            await idle(); await H.wait_for_timeout(500)
            a = await H.evaluate(SNAP); c = await G.evaluate(SNAP)
            ok = a == c; res.append(ok); print('Rejoin in', ph, 'SAME' if ok else 'DIFF'); 
            if not ok: print('  H', a[:200]); print('  G', c[:200])
            if len(seen) >= 3: break
        print('Phasen', sorted(seen), 'Ergebnis', 'ALLE SAME' if res and all(res) else 'FEHLER'); print('Fehler', errs[:4])
        await b.close(); sys.exit(0 if res and all(res) else 1)
asyncio.run(main())
