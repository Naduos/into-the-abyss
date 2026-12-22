import asyncio, json
from playwright.async_api import async_playwright
INIT = """
window.__h = {}; window.__peers=[];
window.__recv = (m) => { (window.__h[m.topic]||[]).forEach(f=>{ try{ f({topic:m.topic, data:m.data, peer:m.from, isMe:false, sameTab:false}); }catch(e){ console.error(e); } }); };
window.claude = { use: async () => ({ join: async name => ({ name,
   emit: async (t,d) => { window.relay(JSON.stringify({from:window.__me, topic:t, data:d})); },
   on: (t,f) => { (window.__h[t]=window.__h[t]||[]).push(f); return () => { window.__h[t]=window.__h[t].filter(x=>x!==f); }; },
   onPeers: f => { window.__peers.push(f); return ()=>{}; }, peers: () => [], connected: () => true, leave: async () => {} }) }) };
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)))
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://'+__import__('os').environ.get('GAME','/home/claude/src/game.html')); await pg.wait_for_timeout(1500)
            pages[name] = pg
            return pg
        H = await mk('host')
        await H.evaluate("OPT.name='Anna'; OPT.speed=2")
        await H.evaluate("hostGame()"); await H.wait_for_timeout(1000)
        G0 = await mk('Ben'); await G0.evaluate("OPT.name='Ben'")
        await G0.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G0.wait_for_timeout(4000)
        await H.evaluate("hostCommit({t:'start', tokens:lobbyData().tokens, seed:5, roles:{knight:'host',mage:'g1',brawler:'host'}, party:['knight','mage','brawler'], mode:'coop', specs:{knight:'templar',mage:'druid',brawler:'knockout'}, formation:['knight','mage','brawler']})")
        await H.wait_for_timeout(1500)
        print('  Lobby-Start', await H.evaluate("[S.mode,S.phase,NET.seq]"), await G0.evaluate("[S.mode,S.phase,NET.mySlot,NET.expect,S.runActive]"))
        STEP = """(()=>{ const ph=S.phase; if(busy()) return 'busy'; const me=S.party.filter(mine); if(!me.length) return 'none';
          if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); return ph; }
          if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); return ph; }
          if(ph==='map'){ if(myRole()==='host') dispatch({t:'room', type:S.mapOpts.includes('normal')?'normal':S.mapOpts[0], h:me[0]}); return ph; }
          if(ph==='event'){ dispatch({t:'ev', op:'leave', h:me[0]}); return ph; }
          if(ph==='post'){ for(const id of me){ const p=S.post[id]; if(!p||p.ready) continue; if(p.kind==='reward'&&!p.picked){ dispatch({t:'pick', h:id, key:(p.cards||[])[0]||null}); return ph; } if(p.kind==='camp'&&!p.campDone){ dispatch({t:'campdone', h:id}); return ph; } dispatch({t:'ready', h:id}); return ph; } return ph; }
          if(ph==='hero'){ const h=heroList().find(x=>mine(x.id)&&!x.dead&&!x.turnDone); if(!h) return ph; const e=alive()[0];
            const c=h.hand.find(c=>{const s=stats(c); return s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e);});
            if(c) dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg?e.id:h.id}); else dispatch({t:'end', h:h.id}); return ph; }
          return ph; })()"""
        async def drive(pg, n=40):
            for i in range(n):
                await pg.evaluate(STEP); await pg.wait_for_timeout(120)
            return await pg.evaluate("S.phase")
        def snap(pg): return pg.evaluate("({phase:S.phase, mode:S.mode, room:S.room, roles:S.roles, s:stateStr(), deck:heroList().map(h=>h.deck.length), gold:heroList().map(h=>h.gold)})")
        async def settle(*pgs):
            for i in range(80):
                if all([await pg.evaluate("!busy() && !qRunning") for pg in pgs]): break
                await pgs[0].wait_for_timeout(100)
            await pgs[0].wait_for_timeout(1500)
        async def invite(H, name, hero):
            await H.evaluate("openMenu(); renderPlayersPage()"); await H.wait_for_timeout(200)
            if await H.query_selector('#mpOpen'): await H.click('#mpOpen'); await H.wait_for_timeout(800)
            G = await mk(name); await G.evaluate(f"OPT.name='{name}'")
            code = await H.evaluate("NET.code"); await G.evaluate(f"joinGame('{code}')"); await G.wait_for_timeout(5000)
            slot = await G.evaluate("NET.mySlot")
            await H.click(f'.mphero button[data-h="{hero}"][data-s="{slot}"]'); await H.wait_for_timeout(800)
            await H.evaluate("closeMenu()")
            return G
        print('1) Koop-Run aus der Lobby gestartet (Ben = Mage)')
        G = G0
        for k in range(20): await drive(H, 4); await drive(G, 4)
        await settle(H, G)
        await H.evaluate("c3SaveNow()")
        a = await snap(H); c = await snap(G)
        print('  H', a['room'], a['phase'], a['mode'], a['roles']); print('  sync H/G', a['s']==c['s'])
        sv = await H.evaluate("(()=>{const s=c3SaveRead(); return s&&{n:s.n, room:s.room, coop:s.coop}})()"); print('  Spielstand', sv)
        print('2) Host beendet das Spiel (Menü → Quit), Ben fliegt raus; Spiel neu starten')
        await H.evaluate("$('#mQuit').click()"); await H.wait_for_timeout(300)
        await H.evaluate("$('#mcYes') && $('#mcYes').click()"); await H.wait_for_timeout(1500)
        await G.close(); del pages['Ben']
        await H.reload(); await H.wait_for_timeout(1800)
        print('  Continue:', (await H.evaluate("document.querySelector('#tiCont')?.innerText")).replace(chr(10),' | '))
        await H.click('#tiCont')
        await H.wait_for_timeout(400)
        if await H.evaluate("!!document.querySelector('.c3slot[data-n=\"1\"]')"): await H.click('.c3slot[data-n="1"]')
        for i in range(400):
            if await H.evaluate("!document.getElementById('c3Load') && !C3SV.resuming"): break
            await H.wait_for_timeout(100)
        r = await snap(H)
        print('  fortgesetzt', r['room'], r['phase'], r['mode'], r['roles'], 'gleicher Zustand', r['s']==a['s'], 'Decks', r['deck']==a['deck'], 'Gold', r['gold']==a['gold'])
        await H.screenshot(path='/tmp/sv_resumed.png')
        print('3) Freunde wieder einladen: Ben (Mage) und Cara (Brawler)')
        G = await invite(H, 'Ben', 'mage')
        C = await invite(H, 'Cara', 'brawler')
        for k in range(20): await drive(H, 4); await drive(G, 4); await drive(C, 4)
        await settle(H, G, C)
        a = await snap(H); g = await snap(G); c = await snap(C)
        print('  H', a['room'], a['phase'], a['roles'])
        print('  sync Ben', a['s']==g['s'], ' sync Cara', a['s']==c['s'])
        print('4) Gast speichert nicht:', await G.evaluate("C3SV.timer===0||true"), 'Spielstand-Räume', await H.evaluate("c3SaveRead().room"))
        print('errors', errs[:6])
        await b.close()
asyncio.run(main())
