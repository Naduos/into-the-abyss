"""Koop-Replay-Test (05.12.): langer Koop-Lauf Host + 2 Gaeste (4 Helden wie im Fehlerbericht: Thornwarden, Elemental Mage,
Celestial Mage, Pop Idol), Radius-Arcane-Overload und Hand of the Divine in den Decks, Rejoin mitten im Run.
Prueft:  1) Gaeste == Host (stateStr je Aktion)   2) Gast-Rejoin landet beim Host-Stand (nicht in Akt 1)
         3) Host "Continue" (Save = Seed + Aktionsliste) spielt fehlerfrei auf denselben Stand nach.
Aufruf: python3 tests/replay_coop.py [steps] [seed]   (GAME=/pfad/game.html, Standard /home/claude/src/game.html)
Lange Ausgaben nach /tmp/replay_coop/, am Ende eine Zeile REPLAY OK / REPLAY FAIL."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
STEPS = int(sys.argv[1]) if len(sys.argv) > 1 else 500
SEED = int(sys.argv[2]) if len(sys.argv) > 2 else 11
FAST = int(os.environ.get('FAST', '30'))
INIT_FAST = None
OUT = '/tmp/replay_coop'; os.makedirs(OUT, exist_ok=True)
INIT = """
window.__h = {}; window.__peers=[]; window.__fast = FASTHP;
window.__recv = (m) => { (window.__h[m.topic]||[]).forEach(f=>{ try{ f({topic:m.topic, data:m.data, peer:m.from, isMe:false, sameTab:false}); }catch(e){ console.error(e); } }); };
window.claude = { use: async () => ({ join: async name => ({ name,
   emit: async (t,d) => { window.relay(JSON.stringify({from:window.__peer, topic:t, data:d})); },
   on: (t,f) => { (window.__h[t]=window.__h[t]||[]).push(f); return () => { window.__h[t]=window.__h[t].filter(x=>x!==f); }; },
   onPeers: f => { window.__peers.push(f); return ()=>{}; }, peers: () => [], connected: () => true, leave: async () => {}, kick: () => {} }) }) };
"""
# deterministische Test-Ausstattung (in jedem Client an derselben Stelle: vor der ersten 'room'-Aktion) + Aufzeichnung je Aktion
HOOK = """(()=>{ if(window.__hooked) return; window.__hooked=1; window.__H={};
  const _ex=execute; execute=async function(a){
    try{ if(a && a.t==='room') for(const h of heroList()) if(!h.__inj){ h.__inj=1; h.maxHp=h.hp=500;
      if(h.spec==='elemental') for(let i=0;i<3;i++){ const c=newCard('arcaneoverload'); c.gems.push({id:uid++, type:'radius', tier:3, fleeting:false}); h.deck.push(c); }
      if(h.spec==='templar') for(let i=0;i<2;i++) h.deck.push(newCard('handdivine'));
      if(h.spec==='celestial'){ const c=newCard('arcaneoverload'); c.gems.push({id:uid++, type:'radius', tier:4, fleeting:false}); h.deck.push(c); } } }catch(e){ console.error('inj', e); }
    const r=await _ex.apply(this,arguments);
    try{ if(a && a.t==='room' && window.__fast) for(const e of S.enemies||[]) e.hp=e.maxHp=Math.min(e.maxHp||e.hp, window.__fast); }catch(e){}
    try{ const q=SEQ_OF.get(a); if(q) window.__H[q]=[a.t, stateStr()]; }catch(e){}
    return r; }; })()"""
STEP = """(()=>{ const ph=S.phase; if(busy()) return 'busy'; const me=S.party.filter(mine); if(!me.length) return 'none';
  if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length && o.includes(null)){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); return ph; }
  if(ph==='deeper'){ if(!(S.deeperVote||{})[myRole()]) dispatch({t:'deeper', h:me[0], go:true}); return ph; }
  if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); return ph; }
  if(ph==='map'){ if(myRole()==='host') dispatch({t:'room', type:S.mapOpts[(S.room||0)%S.mapOpts.length], h:me[0]}); return ph; }
  if(ph==='event'){ window.__evn=(window.__evn||0)+1; const ev=S.event||{}; for(const id of me){ if(window.__evn%3===0) dispatch({t:'ev', op:'vote', h:id, v:'leave'}); dispatch({t:'ev', op:'leave', h:id}); } return ph; }
  if(ph==='post'){ for(const id of me){ const p=S.post[id]; if(!p||p.ready||p.readySent) continue; if(p.kind==='reward'&&!p.picked){ dispatch({t:'pick', h:id, key:(p.cards||[])[0]||null}); return ph; } if(p.kind==='camp'&&!p.campDone&&!p.restDone){ dispatch({t:'rest', h:id}); return ph; } if(p.kind==='camp'&&!p.campDone){ dispatch({t:'campdone', h:id}); return ph; } dispatch({t:'ready', h:id}); return ph; } return ph; }
  if(ph==='hero'){ const h=heroList().find(x=>mine(x.id)&&!x.dead&&!x.turnDone); if(!h) return ph; const e=alive()[0];
    const ok=c=>{const s=stats(c); return s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e);};
    const c=h.hand.find(c=>ok(c)&&(c.key==='arcaneoverload'||c.key==='handdivine')) || h.hand.find(ok);
    if(c) dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg?e.id:h.id}); else dispatch({t:'end', h:h.id}); return ph; }
  return ph; })()"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pages, errs, logs, info, ctxs = {}, [], [], [], {}
        def note(x): info.append(x); print(x[:700], flush=True)
        async def mk(name, peer):
            if name not in ctxs: ctxs[name] = await b.new_context(viewport={'width':1280,'height':720})
            pg = await ctxs[name].new_page()
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)[:200]))
            pg.on('console', lambda m: logs.append(name+': '+m.text[:300]) if ('Koop' in m.text or 'action failed' in m.text or 'Desync' in m.text) else None)
            async def relay(m):
                for n, o in list(pages.items()):
                    if n != peer and not o.is_closed(): asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT.replace('FASTHP', str(FAST)) + f"window.__peer='{peer}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://' + GAME); await pg.evaluate(f"localStorage.setItem('abyssMe','{name}')"); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)   # nicht per Init-Skript: Chrome verliert sonst beim Neuladen den Speicher
            await pg.evaluate(HOOK + "; OPT.speed=4")
            pages[peer] = pg; return pg
        async def drive(pgs, n):
            for i in range(n):
                for pg in pgs:
                    try: await pg.evaluate(STEP)
                    except Exception as e: pass
                await asyncio.sleep(0.04)
        async def settle(pgs):
            for i in range(120):
                st = [await pg.evaluate("[qRunning||Q.length>0, NET.lateJoin]") for pg in pgs]
                if not any(x[0] or x[1] for x in st): return
                await asyncio.sleep(0.25)
        async def check(tag, pgs):
            await settle(pgs)
            hs = [await pg.evaluate("[stateHash(), S.room, S.phase, S.biome, NET.seq||NET.expect-1]") for pg in pgs]
            same = len(set(h[0] for h in hs)) == 1
            note(f"{tag}: {'SAME' if same else 'DIFF'} {hs}")
            return same
        peerno = [0]
        async def openhost(h):
            await h.evaluate("openMenu(); renderPlayersPage()"); await h.click('#mpOpen'); await h.wait_for_timeout(600)
            return await h.evaluate("NET.code")
        async def join(name, code, host):
            peerno[0] += 1; peer = f'P{peerno[0]}'
            g = await mk(name, peer)
            if os.environ.get('PV'): await g.evaluate("""window.__pvi=setInterval(()=>{ try{ const L=heroList().filter(x=>x.hand&&x.hand.length&&!x.dead); if(!L.length) return; const h=L[(Math.random()*L.length)|0], c=h.hand[(Math.random()*h.hand.length)|0], e=alive()[0]; if(c) simulatePlay(h.id, c.id, stats(c).dmg&&e?e.id:h.id); }catch(e){} }, 11); 0""")
            t0 = await g.evaluate("performance.now()"); await g.evaluate(f"joinGame('{code}')")
            for i in range(240):
                await g.wait_for_timeout(250)
                if await g.evaluate("S.runActive && !NET.lateJoin"): break
            r = await g.evaluate(f"[Math.round(performance.now()-{t0}), Q.length, qRunning, S.room, S.biome, S.phase, FASTFWD]")
            hr = await host.evaluate("[S.room, S.biome, S.phase, NET.seq]")
            note(f"join {name}: ms/Qleft/run/room/biome/phase {r} host {hr}")
            note('   host: ' + str(await host.evaluate("ALOG.sess.l.filter(x=>/coop: (send|state|player asked)/.test(x)).slice(-2)")) + ' guest: ' + str(await g.evaluate("ALOG.sess.l.filter(x=>/coop: (took|catching|caught)/.test(x)).slice(-2)")))
            return g, peer
        async def leave(pg, peer, host):
            await pg.close(); del pages[peer]; await host.evaluate(f"partnerLeft('{peer}')")
        async def cont(tag):
            R, _ = await mk('host', 'P0'), None
            await R.evaluate("c3ResumeRun()")
            for i in range(800):
                await R.wait_for_timeout(250)
                if await R.evaluate("!C3SV.resuming && !document.getElementById('c3Load')"): break
            rep = await R.evaluate("({h:stateHash(), room:S.room, run:S.runActive, H:window.__H, alog:ALOG.sess.l.slice(-4)})")
            return R, rep
        def firstdiff(A, B):
            for q in sorted(map(int, A)):
                a, bq = A.get(str(q)), B.get(str(q))
                if bq is None: continue                          # aus dem Raum-Schnappschuss, nicht nachgespielt
                if a[1] != bq[1]: return (q, a, bq)
        ok = True
        H = await mk('host', 'P0')
        await H.evaluate(f"dispatch({{t:'start', seed:{SEED}, roles:{{knight:'host',mage:'host',mage2:'host',singer:'host'}}, party:['knight','mage','mage2','singer'], specs:{{knight:'templar',mage:'elemental',mage2:'celestial',singer:'popidol'}}, mode:'solo'}})")
        await drive([H], 20)
        code = await openhost(H)
        G1, p1 = await join('ben', code, H); G2, p2 = await join('cara', code, H)
        await H.evaluate("hostCommit({t:'assign', roles:{mage:'g1', singer:'g2'}}); closeMenu()"); await H.wait_for_timeout(500)
        seg = STEPS // 5
        if os.environ.get('PV'):                                         # Vorschau-Stress: alle Seiten "hovern" laufend Karten (auch fremde Helden)
            for pg in (H, G1, G2):
                await pg.evaluate("""window.__pvi=setInterval(()=>{ try{ const L=heroList().filter(x=>x.hand&&x.hand.length&&!x.dead); if(!L.length) return; const h=L[(Math.random()*L.length)|0], c=h.hand[(Math.random()*h.hand.length)|0], e=alive()[0]; if(c) simulatePlay(h.id, c.id, stats(c).dmg&&e?e.id:h.id); }catch(e){} }, 11); 0""")
        await drive([H, G1, G2], seg); ok &= await check('seg1', [H, G1, G2])
        # Session-Ende wie im Log: Gaeste weg, Host zu, Continue
        await leave(G1, p1, H); await leave(G2, p2, H); await H.wait_for_timeout(1200)
        live = await H.evaluate("({h:stateHash(), H:window.__H, n:NET.seq})"); await H.evaluate("c3SaveNow()")
        note('host save log: ' + str(await H.evaluate("ALOG.sess.l.filter(x=>/save|snapshot|storage/.test(x)).slice(-5)")))
        await H.close(); del pages['P0']
        H, rep = await cont('cont1')
        d = firstdiff(live['H'], rep['H']); ok &= bool(rep['run'] and rep['h'] == live['h'] and not d)
        note(f"continue1: n {live['n']} run {rep['run']} hash {'SAME' if rep['h']==live['h'] else 'DIFF'} diff {d and (d[0], d[1][0])} {rep['alog']}")
        code = await openhost(H)
        G2, p2 = await join('cara', code, H); await drive([H, G2], 10)
        G1, p1 = await join('ben', code, H); await H.evaluate("closeMenu()")
        ok &= await check('after rejoin', [H, G1, G2])
        await drive([H, G1, G2], seg); ok &= await check('seg2', [H, G1, G2])
        # absichtliche Abweichung beim Gast: muss automatisch durch den Stand des Hosts ersetzt werden
        await settle([H, G1, G2])
        await G1.evaluate("(()=>{ const h=heroList().find(x=>!x.dead); if(h){ h.hp=Math.max(1,h.hp-3); h.gold+=7; } })()")
        await drive([H, G1, G2], 6); await asyncio.sleep(8); await settle([H, G1, G2])
        r = await G1.evaluate("ALOG.sess.l.filter(x=>/desync|took over|resync/i.test(x)).slice(-3)")
        note(f"forced desync: {r}"); ok &= await check('after forced desync', [H, G1, G2])
        await leave(G1, p1, H); await drive([H, G2], 10); G1, p1 = await join('ben', code, H)
        await drive([H, G1, G2], seg); ok &= await check('seg3', [H, G1, G2])
        await leave(G2, p2, H); G2, p2 = await join('cara', code, H)
        await drive([H, G1, G2], seg); ok &= await check('seg4', [H, G1, G2])
        await leave(G1, p1, H); await leave(G2, p2, H); await H.wait_for_timeout(1200)
        live = await H.evaluate("({h:stateHash(), H:window.__H, n:NET.seq, room:S.room, biome:S.biome})"); await H.evaluate("c3SaveNow()"); await H.close(); del pages['P0']
        H, rep = await cont('cont2')
        # Aufzeichnung des Hosts besteht aus 2 Sessions: Session 2 hat nach dem Continue alle Aktionen nochmals, das reicht als Referenz
        d = firstdiff(live['H'], rep['H']); ok &= bool(rep['run'] and rep['h'] == live['h'] and not d)
        note(f"continue2: room {live['room']} {live['biome']} n {live['n']} run {rep['run']} hash {'SAME' if rep['h']==live['h'] else 'DIFF'} {rep['alog']}")
        if d: note(f"first diff at action {d[0]}: live {d[1]} | replay {d[2]}")
        with open(f'{OUT}/result.txt', 'w') as f: f.write('\n'.join(info + ['--- console'] + logs[-120:] + ['--- errors'] + errs[:40]))
        note(f"errors {len(errs)} {errs[:3]}")
        print('REPLAY OK' if ok else 'REPLAY FAIL')
        await b.close()
asyncio.run(main())
