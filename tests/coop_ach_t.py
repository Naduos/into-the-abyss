# Koop-Kurztest Achievements: Host+Gast (je eigener Browser-Kontext = eigener Speicher), stateHash gleich, Team-Achievements bei beiden, Helden-Zaehler nur eigene Helden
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
        pages = {}; errs = []
        async def mk(name):
            ctx = await b.new_context(viewport={'width':1280,'height':720}); pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)))
            pg.on('console', lambda m: print(name, 'CONSOLE', m.text[:200]) if 'Koop' in m.text else None)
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
        # Solo-Run starten, etwas spielen
        await H.evaluate("""(async()=>{ partySel=['knight','mage','brawler']; dispatch({t:'start', seed:5, roles:{knight:'host',mage:'host',brawler:'host'}, party:['knight','mage','brawler'], specs:{knight:'templar',mage:'elemental',brawler:'knockout'}, mode:'solo'}); })()""")
        await H.wait_for_timeout(800)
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
        async def drive(pg, n=40):
            for i in range(n):
                await pg.evaluate(STEP); await pg.wait_for_timeout(200)
            return await pg.evaluate("S.phase")
        print('host phase', await drive(H, 60))
        # Einladen mitten im Run
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.wait_for_timeout(200)
        await H.click('#mpOpen'); await H.wait_for_timeout(800)
        print('host mode', await H.evaluate("({mode:S.mode, code:NET.code, seq:NET.seq, runStart:NET.runStart})"))
        await H.screenshot(path='/tmp/lj_host_players0.png')
        G = await mk('guest')
        await G.evaluate("OPT.name='Ben'")
        code = await H.evaluate("NET.code")
        await G.evaluate(f"joinGame('{code}')"); await G.wait_for_timeout(5000)
        await H.screenshot(path='/tmp/lj_host_players1.png')
        def snap(pg): return pg.evaluate("({run:S.runActive, phase:S.phase, mode:S.mode, room:S.room, expect:NET.expect, seq:NET.seq, slot:NET.mySlot, late:NET.lateJoin, roles:S.roles, hp:heroList().map(h=>h.hp), deck:heroList().map(h=>h.deck.length), names:NET.names, enemies:S.enemies.map(e=>e.hp)})")
        print('H', await snap(H)); print('G', await snap(G))
        # Host gibt Ben den Magier
        await H.click('.mphero button[data-h="mage"][data-s="g1"]'); await H.wait_for_timeout(800)
        await H.screenshot(path='/tmp/lj_host_players2.png')
        await H.evaluate("closeMenu()")
        print('H', await snap(H)); print('G', await snap(G))
        await G.screenshot(path='/tmp/lj_guest.png')
        for k in range(40):
            await drive(H, 4); await drive(G, 4)
        await H.wait_for_timeout(2500)
        hh = await H.evaluate("({h:stateHash(), room:S.room, ph:S.phase, got:Object.keys(achLoad().got), cards:achLoad().prog.gen_1000cards||0, mine:heroList().filter(h=>mine(h.id)).map(h=>h.id), rs:S.rs&&S.rs.h})")
        gg = await G.evaluate("({h:stateHash(), room:S.room, ph:S.phase, got:Object.keys(achLoad().got), cards:achLoad().prog.gen_1000cards||0, mine:heroList().filter(h=>mine(h.id)).map(h=>h.id)})")
        print('H', hh['h'], hh['room'], hh['ph'], hh['got'], hh['cards'], hh['mine']); print('G', gg['h'], gg['room'], gg['ph'], gg['got'], gg['cards'], gg['mine'])
        ok_hash = hh['h'] == gg['h']
        total = await H.evaluate("Object.values(S.rs.h).reduce((a,o)=>a+o.cards,0)")
        print('stateHash gleich:', ok_hash, '| Team-Achievement (gen_firstwin) bei beiden:', 'gen_firstwin' in hh['got'] and 'gen_firstwin' in gg['got'],
              '| Karten host+gast =', hh['cards'] + gg['cards'], 'gesamt (rs):', total)
        print('errors', errs)
        await b.close()
asyncio.run(main())
