# Kosmetik im Koop (cosm.js, cosmnet.js): jeder sieht in der Lobby und im Ergebnisbildschirm Bild/Rahmen/Titel aller Spieler, keine Rahmen an Heldenbildern. Aufruf: GAME=/tmp/cz/g.html python3 tests/cosm_coop_t.py
#!/usr/bin/env python3
"""Regression (08.12.): Host spielt vorher solo (PRE=3), dann Koop mit 2 Gaesten (je eigener Browser-Kontext/localStorage). Erwartet: abweichend=0, keine "sync problem"-Meldung.
usage: GAME=/tmp/x/g.html PRE=3 python3 tests/coop_prerun_t.py hostach 1  (Szenarien: none, hostach, guestach, seen)
Lobby-Protokoll, Run starten, Raeume spielen, STATE_HASH vergleichen, Desync-Meldungen protokollieren.
usage: GAME=... python3 t3.py SZENARIO [rooms]"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
GAME = os.environ.get("GAME", "/tmp/cz/g.html")
SEED = int(os.environ.get('SEED', '7'))
INIT = """
window.__h = {}; window.__peers=[];
window.__recv = (m) => { (window.__h[m.topic]||[]).forEach(f=>{ try{ f({topic:m.topic, data:m.data, peer:m.from, isMe:false, sameTab:false}); }catch(e){ console.error(e); } }); };
window.claude = { use: async () => ({ join: async name => ({ name,
   emit: async (t,d) => { window.relay(JSON.stringify({from:window.__me, topic:t, data:d})); },
   on: (t,f) => { (window.__h[t]=window.__h[t]||[]).push(f); return () => { window.__h[t]=window.__h[t].filter(x=>x!==f); }; },
   onPeers: f => { window.__peers.push(f); return ()=>{}; }, peers: () => [], connected: () => true, leave: async () => {} }) }) };
window.__warn = []; { const w = console.warn.bind(console); console.warn = (...a) => { try { const t = a.map(String).join(' '); window.__warn.push(t.slice(0,200)); } catch(e){} w(...a); }; }
"""

STEP = """(()=>{ const ph=S.phase; if(busy()) return 'busy'; const me=S.party.filter(mine); if(!me.length) return 'none';
  if(ph==='formation'){ if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); return ph; }
  if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); return ph; }
  if(ph==='map'){ if(myRole()==='host') dispatch({t:'room', type:S.mapOpts.includes('normal')?'normal':S.mapOpts[0], h:me[0]}); return ph; }
  if(ph==='event'){ dispatch({t:'ev', op:'leave', h:me[0]}); return ph; }
  if(ph==='post'){ for(const id of me){ const p=S.post[id]; if(!p||p.ready) continue; if(p.kind==='reward'&&!p.picked){ dispatch({t:'pick', h:id, key:(p.cards||[])[0]||null}); return ph; } if(p.kind==='camp'&&!p.campDone){ dispatch({t:'campdone', h:id}); return ph; } dispatch({t:'ready', h:id}); return ph; } return ph; }
  if(ph==='hero'){ const h=heroList().find(x=>mine(x.id)&&!x.dead&&!x.turnDone); if(!h) return ph; const e=alive()[0];
    const c=h.hand.find(c=>{const s=stats(c); return s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e);});
    if(c) dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg?e.id:h.id}); else dispatch({t:'end', h:h.id}); return ph; }
  return ph; })()"""
OUT = os.environ.get('OUT', '/home/claude/dev/bilder/cosmetics_ui/')
LOOKS = {'host':{'icon':'crowned','frame':'gold','title':'t50'}, 'g1':{'icon':'moonfang','frame':'silver','title':'t40'}, 'g2':{'icon':'ember','frame':'bronze','title':'t30'}}
fails = []
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pages = {}; errs = []
        async def mk(name):
            ctx = await b.new_context(viewport={'width':int(os.environ.get('VW', 1280)),'height':int(os.environ.get('VH', 720))}); pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:200]))
            async def relay(m):
                for n, o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            meta = {'v':1, 'xp':0, 'lvl':0, 'alloc':{}, 'retro':True, 'ach':{}, 'runs':3, 'uiSeen':99, 'look':LOOKS[name]}
            await pg.add_init_script(INIT + f"window.__me='{name}';try{{ localStorage.setItem('dc-tips', JSON.stringify({{v:1,seen:[],intro:[],tutAsked:true,tutDone:true}})); localStorage.setItem('abyssMeta', JSON.stringify({json.dumps(meta)})); }}catch(e){{}}")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://' + GAME); await pg.wait_for_timeout(2500); print(name, errs[:2])
            await pg.evaluate(f"(()=>{{ const d = metaLoad(); d.xp = metaXpForLevel(65); d.lvl = 65; metaFlush(); OPT.name='{name}'; OPT.speed=25; window.muFreeOwn = () => []; }})()")
            pages[name] = pg; return pg
        H = await mk('host'); G1 = await mk('g1'); G2 = await mk('g2')
        await H.evaluate("hostGame()"); await H.wait_for_timeout(800)
        code = await H.evaluate("NET.code")
        for G in (G1, G2):
            await G.evaluate(f"joinGame('{code}')")
            for i in range(60):
                if await G.evaluate("!!(NET.mySlot && HSEL.ctx)"): break
                await G.wait_for_timeout(200)
        await H.wait_for_timeout(600)
        await H.evaluate("HSEL.ctx.onPick('knight','templar')"); await H.wait_for_timeout(500)
        await G1.evaluate("HSEL.ctx.onPick('mage','elemental')"); await H.wait_for_timeout(500)
        await G2.evaluate("HSEL.ctx.onPick('ranger','deadeye')"); await H.wait_for_timeout(2500)
        for n, pg in pages.items():
            ck = await pg.evaluate("[...document.querySelectorAll('.lobbyroster > span')].map(x => x.querySelectorAll(':scope > .ck-lo').length === 1 && x.dataset.ck ? JSON.parse(x.dataset.ck) : null)")
            want = [[k, [v['icon'], v['frame'], None, v['title'], 65]] for k, v in LOOKS.items()]
            for c in ck:
                if c and c[1]: c[1][2] = None
            print(n, 'Lobby:', ck)
            if ck != want: fails.append(f'{n}: Lobby-Bilder falsch: {ck}')
            ov = await pg.evaluate("(()=>{ const R=[...document.querySelectorAll('.lobbyroster > span')].map(x=>x.getBoundingClientRect()); return R.some((a,i)=>R.some((b,k)=>k>i&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)); })()")
            if ov: fails.append(n + ': Lobby-Eintraege ueberlappen')
            if await pg.evaluate("typeof cosmCoopUi !== 'undefined' || typeof cosmPortraitFrames !== 'undefined' || typeof CZ_NET !== 'undefined'"): fails.append(n + ': Portrait-/Koop-Reste im Code')
            await pg.screenshot(path=f'{OUT}koop_lobby_{n}.png') if n in ('host', 'g1') else None
        await H.hover('.lobbyroster > span:nth-child(2)'); await H.wait_for_timeout(400)
        cd = await H.evaluate("(document.getElementById('ckCard') || {}).innerText || ''"); print('Lobby-Hover:', repr(cd))
        if 'g1' not in cd or 'Level 65' not in cd: fails.append('Lobby-Hover: ' + repr(cd))
        await H.screenshot(path=OUT + 'koop_lobby_hover.png'); await H.mouse.move(5, 5)
        await G1.evaluate("HSEL.ctx.onGo()"); await G2.evaluate("HSEL.ctx.onGo()"); await H.wait_for_timeout(800)
        await H.evaluate("(()=>{ try{ HSEL.seed=7; }catch(e){} HSEL.ctx.onGo(); })()")
        for i in range(60):
            if all([await pg.evaluate("!!S.runActive") for pg in (H, G1, G2)]): break
            await H.wait_for_timeout(250)
        await H.wait_for_timeout(500)
        for i in range(120):
            ph = [await pg.evaluate(STEP) for pg in (H, G1, G2)]
            if all(x == 'hero' for x in ph): break
            await H.wait_for_timeout(250)
        await H.wait_for_timeout(1200)
        for n, pg in pages.items():
            await pg.evaluate("document.querySelectorAll('button').forEach(b => { if(/No thanks|Got it/.test(b.textContent)) b.click(); })"); await pg.wait_for_timeout(500)
            await pg.evaluate("document.getElementById('invBtn').click()"); await pg.wait_for_timeout(1500)
            fr = await pg.evaluate("document.querySelectorAll('.cz-hf, .cz-pf').length")
            print(n, 'Portraetrahmen im Spiel:', fr, 'Phase', await pg.evaluate('S.phase'))
            if fr: fails.append(f'{n}: Heldenportraets haben Rahmen ({fr})')
            if await pg.evaluate("document.querySelectorAll('.unit.player .cz-hf').length"): fails.append(n + ': Rahmen um die Kampffigur')
        await H.screenshot(path=OUT + 'koop_inventar_host.png')
        await H.evaluate("document.getElementById('invBtn').click()")
        await H.screenshot(path=OUT + 'koop_kampf_host.png'); await G1.screenshot(path=OUT + 'koop_kampf_g1.png')
        # Ergebnisbildschirm: jeder Held zeigt Bild + Name seines Spielers, auf allen Rechnern gleich
        rs = {}
        for n, pg in pages.items():
            await pg.evaluate("recapShow(true, true)"); await pg.wait_for_timeout(1200)
            rs[n] = await pg.evaluate("[...document.querySelectorAll('.rc-hero')].map(x => { const a = x.querySelector('.ck-rc'), d = a && JSON.parse(a.dataset.ck), t = x.querySelector('.ck-rn'), r = x.getBoundingClientRect(), q = a && a.getBoundingClientRect(); return [d && d[0], d && d[1] && d[1][0], d && d[1] && d[1][1], t && t.innerText, !!q && q.right <= r.right + 1 && q.left >= r.left]; })")
            await pg.screenshot(path=f'{OUT}koop_ergebnis_{n}.png')
        print('Ergebnis:', rs['host'])
        if not (rs['host'] == rs['g1'] == rs['g2']) or len(rs['host']) != 3 or not all(r[0] and r[1] == LOOKS[r[0]]['icon'] and r[2] == LOOKS[r[0]]['frame'] and r[4] for r in rs['host']): fails.append('Ergebnisbildschirm: ' + str(rs))
        lk = await H.evaluate("JSON.stringify(lbBuild(true))"); print('lbBuild look:', lk[lk.find('"look"'):][:260] if '"look"' in lk else lk[:200])
        if '"look":[[' not in lk: fails.append('lbBuild ohne look')
        if errs: fails.append('Fehler: ' + '; '.join(errs[:4]))
        await b.close()
    print('cosm_coop:', 'OK' if not fails else f'{len(fails)} Fehler')
    for f in fails: print(' -', f)
asyncio.run(main())
