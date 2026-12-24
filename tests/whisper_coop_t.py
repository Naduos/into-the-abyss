"""Koop-Test Whisper (Cthulhu's Acolyte): 2 Clients (Harness wie coop_desync.py), Acolyte gehört dem Gast.
Prüft je Fall (1 Whisper-Karte, 3 Karten + Many Mouths, Recitation): Zustand beider Clients gleich (HP, Block, Sanity, Hand, Gegner, STATE_HASH),
Geisterkarte beim Host (Mitspieler-Ansicht) klein über dem Acolyte, beim Gast in der Handzone, keine Hänger (Zugende < 12 s).
Aufruf: GAME=/tmp/x/g.html python3 tests/whisper_coop_t.py [bilderordner]"""
import asyncio, json, os, sys, time
import netlock
INIT = """
window.__h = {}; window.__peers=[];
window.__recv = (m) => { (window.__h[m.topic]||[]).forEach(f=>{ try{ f({topic:m.topic, data:m.data, peer:m.from, isMe:false, sameTab:false}); }catch(e){ console.error(e); } }); };
window.claude = { use: async () => ({ join: async name => ({ name,
   emit: async (t,d) => { window.relay(JSON.stringify({from:window.__me, topic:t, data:d})); },
   on: (t,f) => { (window.__h[t]=window.__h[t]||[]).push(f); return () => { window.__h[t]=window.__h[t].filter(x=>x!==f); }; },
   onPeers: f => { window.__peers.push(f); return ()=>{}; }, peers: () => [], connected: () => true, leave: async () => {} }) }) };
"""
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); SHOTS = sys.argv[1] if len(sys.argv) > 1 else None
fails = []
def ck(ok, msg): print(('ok   ' if ok else 'FAIL ') + msg); (None if ok else fails.append(msg))
SNAP = """(()=>{ const h=heroList().find(x=>x.spec==='acolyte'); return {round:S.round, phase:S.phase, hp:heroList().map(x=>[x.hp,x.block]), san:h&&h.sanity, hand:h&&h.hand.map(c=>c.id+':'+(c.whGrow||0)), en:S.enemies.map(e=>[e.hp,e.block]), hash:STATE_HASH[NET.done], done:NET.done}; })()"""
WATCH = """(()=>{ window.__wf=[]; window.__fx=0; window.__san=999; clearInterval(window.__wi); window.__wi=setInterval(()=>{ window.__san=Math.min(window.__san, S.heroes.eldritch.sanity);
  if(document.querySelector('#hand .card.whfx')) window.__fx++;
  const g=document.querySelector('#whfxL .whghost'); if(!g) return; const h=heroList().find(x=>x.spec==='acolyte');
  const r=g.getBoundingClientRect(), s=AX.mid(h).r; let hud=s.top; for(const e of h.el.querySelectorAll('*')){ if(e.closest('.ca-l')) continue; const q=e.getBoundingClientRect(); if(q.width&&q.height&&q.top<hud) hud=q.top; }
  const hr=$('#hand').getBoundingClientRect(); let hc=0; for(const c of $('#hand').children){ const q=c.getBoundingClientRect(); if(q.width && q.top<innerHeight && r.right>q.left+4 && r.left<q.right-4 && r.bottom>q.top+4) hc++; }
  window.__wf.push({w:Math.round(r.width), cy:Math.round(r.top+r.height/2), bot:Math.round(r.bottom), hud:Math.round(hud), cx:Math.round(r.left+r.width/2), hx:Math.round(s.left+s.width/2), htop:Math.round(s.top), hc, g:document.querySelectorAll('.whg').length}); }, 30); })()"""
def GIVE(keys, mouths=0, base=900000):
    return f"""(()=>{{ const h=heroList().find(x=>x.spec==='acolyte'); h.hand=h.hand.filter(c=>!acHasWh(c)).slice(0,2).concat({json.dumps(keys)}.map((k,i)=>({{...newCard(k), id:{base}+i, gems:[]}})));
      h.sanity=60; h.energy=3; if({mouths}) h.status.acMouths={mouths}; else delete h.status.acMouths; S.enemies.forEach(e=>{{ if(!e.dead){{ e.hp=e.maxHp=300; }} }}); if(S.active===h.id) renderHand(); updateUnit(h); }})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=netlock.ARGS)
        ctx = await b.new_context(viewport={'width':1280, 'height':720}); await netlock.lock(ctx); pages = {}; errs = []
        await ctx.add_init_script("try{ localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true})); }catch(e){}")
        async def mk(name):
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e))); pg.on('console', lambda m: print(name, 'CONSOLE', m.type, m.text[:300]) if m.type in ('error','warning') else None)
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay); await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
            pages[name] = pg; return pg
        H = await mk('host')
        await H.evaluate("OPT.name='Anna'; OPT.speed=2; dispatch({t:'start', seed:5, roles:{eldritch:'host',knight:'host'}, party:['eldritch','knight'], specs:{eldritch:'acolyte',knight:'templar'}, mode:'solo'})")
        STEP = """(()=>{ const ph=S.phase; if(busy()) return 'busy'; const me=S.party.filter(mine);
          if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); return ph; }
          if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); return ph; }
          if(ph==='map'){ dispatch({t:'room', type:S.mapOpts.includes('normal')?'normal':S.mapOpts[0], h:me[0]}); return ph; }
          return ph; })()"""
        for i in range(80):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(STEP); await H.wait_for_timeout(200)
        ck(await H.evaluate("S.phase") == 'hero', 'Kampf erreicht')
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.wait_for_timeout(200); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=2")
        await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
        await H.click('.mphero button[data-h="eldritch"][data-s="g1"]'); await H.wait_for_timeout(1000)
        await H.evaluate("closeMenu()"); await G.evaluate("try{ closeMenu() }catch(e){}")
        for pg in (H, G): await pg.evaluate("for(let i=0;i<4;i++) document.querySelectorAll('button').forEach(x=>{ if(/^(No thanks|Got it)$/.test(x.textContent.trim())) x.click(); })")
        ck(await G.evaluate("mine('eldritch') && !mine('knight')") and await H.evaluate("!mine('eldritch')"), 'Acolyte beim Gast')
        async def idle():
            for i in range(300):
                if not await H.evaluate("busy()") and not await G.evaluate("busy()") and await H.evaluate("S.phase==='hero'") and await G.evaluate("NET.expect>NET.done||true"): return True
                await H.wait_for_timeout(50)
            return False
        async def same(tag):
            await H.wait_for_timeout(600); a = await H.evaluate(SNAP); c = await G.evaluate(SNAP)
            ck(all(a[k] == c[k] for k in ('hp', 'san', 'hand', 'en', 'round')), f'{tag}: Zustand gleich (H {a["hp"]} san {a["san"]} / G {c["hp"]} san {c["san"]})')
            if a['done'] == c['done']: ck(a['hash'] == c['hash'], f'{tag}: STATE_HASH gleich')
            return a
        async def case(tag, keys, mouths=0, recite=False, base=900000):
            await idle()
            for pg in (H, G): await pg.evaluate(GIVE(keys, mouths, base))
            await G.evaluate("switchHero('eldritch')")
            for pg in (H, G): await pg.evaluate(WATCH)
            s0 = await same(tag + ' vorher'); t0 = time.time()
            if recite:
                await G.evaluate(f"(()=>{{ const h=S.heroes.eldritch; h.energy=3; }})()"); await H.evaluate("S.heroes.eldritch.energy=3")
                await G.evaluate(f"dispatch({{t:'play', h:'eldritch', card:{base + 2}, target:'eldritch'}})")
                if SHOTS: await G.wait_for_timeout(700); await G.screenshot(path=f'{SHOTS}/coop_{tag}_gast.png'); await H.screenshot(path=f'{SHOTS}/coop_{tag}_host.png')
                for i in range(240):
                    await H.wait_for_timeout(50)
                    if not await G.evaluate("busy()") and not await H.evaluate("busy()"): break
            else:
                await G.evaluate("dispatch({t:'end', h:'eldritch'})"); await H.wait_for_timeout(400)
                await H.evaluate("dispatch({t:'end', h:'knight'})")                     # Whisper laufen erst, wenn alle Helden fertig sind (Rundenende)
                r0 = s0['round']
                if SHOTS: await H.wait_for_timeout(650); await H.screenshot(path=f'{SHOTS}/coop_{tag}_host.png'); await G.screenshot(path=f'{SHOTS}/coop_{tag}_gast.png')
                for i in range(240):
                    await H.wait_for_timeout(50)
                    if await H.evaluate(f"S.round>{r0} && S.phase==='hero' && !busy()") and await G.evaluate(f"S.round>{r0} && !busy()"): break
            dt = time.time() - t0; ck(dt < 12, f'{tag}: fertig nach {dt:.1f} s')
            await H.wait_for_timeout(500)
            await H.evaluate("clearInterval(window.__wi)"); fh = await H.evaluate("window.__wf"); fg = await G.evaluate("(clearInterval(window.__wi), window.__wf)")
            ck(len(fh) > 3 and all(f['bot'] <= f['hud'] + 2 and abs(f['cx'] - f['hx']) < 30 and f['w'] < 80 for f in fh), f'{tag}: Host sieht kleine Geisterkarte über dem Acolyte, ohne Lebensleiste/Status zu verdecken ({len(fh)} Messungen)')
            gfx = await G.evaluate("window.__fx")
            ck((len(fg) > 3 or gfx >= 5) and all(f['cy'] > 500 and f['hc'] == 0 for f in fg), f'{tag}: Gast sieht die Karte flüstern (Handkarte hebt sich: {gfx}, Geisterkarte in der Handzone ohne Überlappung: {len(fg)})')
            for f in [f for f in fh if not (f['bot'] <= f['hud'] + 2 and abs(f['cx'] - f['hx']) < 30 and f['w'] < 80)][:3]: print('   verdeckt/verschoben', f)
            if fh: print('   host-probe', fh[len(fh)//2])
            ck(max([f['g'] for f in fh] + [0]) > 0, f'{tag}: Gefluester beim Host')
            ck(not await H.evaluate("document.querySelector('#whfxL .whghost')") and not await G.evaluate("document.querySelector('#whfxL .whghost')"), f'{tag}: Geisterkarten aufgeräumt')
            s1 = await same(tag + ' nachher')
            sm = await H.evaluate("window.__san"); ck(sm < s0['san'], f'{tag}: Sanity gesunken ({s0["san"]} -> min {sm})')
            ck(s1['en'] != s0['en'], f'{tag}: Whisper hat gewirkt (Gegner-HP {s0["en"]} -> {s1["en"]})')
        await case('1karte', ['ac2_drone'], base=900000)
        await case('3karten_mouths', ['ac2_drone', 'ac2_festering', 'ac2_hollowhymn'], mouths=1, base=900100)
        await case('recitation', ['ac2_drone', 'ac2_mutterward', 'ac2_recitation'], recite=True, base=900200)
        ck(not errs, 'keine JS-Fehler ' + str(errs[:3]))
        await b.close()
    print('ERGEBNIS:', 'alles ok' if not fails else f'{len(fails)} Fehler')
asyncio.run(main())
