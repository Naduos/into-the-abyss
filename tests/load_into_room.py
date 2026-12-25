"""Laden mitten im Raum (08.12.): Speichern mitten im Kampf (2. Zug, Karten gespielt), im Event, im Shop, am Lagerfeuer,
dann Seite neu laden und "Continue" -> man muss direkt im Raum weiterspielen (nicht auf der Karte davor), Zustand gleich.
Varianten: solo, "broken" (gleiche Version, Nachspielen weicht ab -> Raumbeginn), "nach Update" (andere Build-Nummer + abweichender Pruefwert wie nach einer Wertaenderung), Koop (Host + Gast, Kampf).
Aufruf: GAME=/tmp/x/g.html python3 tests/load_into_room.py [szenario ...]   (fight event shop camp update broken coop)
Bilder: /tmp/loadroom/<szenario>_before.png / _after.png, Protokoll /tmp/loadroom/log.txt, letzte Zeile LOADROOM OK/FAIL"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
OUT = '/tmp/loadroom'; os.makedirs(OUT, exist_ok=True)
WANT = sys.argv[1:] or ['fight', 'event', 'shop', 'camp', 'update', 'broken', 'coop']
INIT = """
window.__h = {}; window.__peers=[];
window.__recv = (m) => { (window.__h[m.topic]||[]).forEach(f=>{ try{ f({topic:m.topic, data:m.data, peer:m.from, isMe:false, sameTab:false}); }catch(e){ console.error(e); } }); };
window.claude = { use: async () => ({ join: async name => ({ name,
   emit: async (t,d) => { window.relay(JSON.stringify({from:window.__peer, topic:t, data:d})); },
   on: (t,f) => { (window.__h[t]=window.__h[t]||[]).push(f); return () => { window.__h[t]=window.__h[t].filter(x=>x!==f); }; },
   onPeers: f => { window.__peers.push(f); return ()=>{}; }, peers: () => [], connected: () => true, leave: async () => {}, kick: () => {} }) }) };
"""
# Bot bis zur ersten Wegwahl (Formation, Biom-Intro, Karte)
STEP = """(()=>{ const ph=S.phase; if(busy()) return 'busy'; const me=S.party.filter(mine); if(!me.length) return 'none';
  if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length && o.includes(null)){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); return ph; }
  if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); return ph; }
  if(ph==='post'){ for(const id of me){ const p=S.post[id]; if(!p||p.ready||p.readySent) continue; if(p.kind==='reward'&&!p.picked){ dispatch({t:'pick', h:id, key:(p.cards||[])[0]||null}); return ph; } dispatch({t:'ready', h:id}); return ph; } return ph; }
  if(ph==='hero'){ const h=heroList().find(x=>mine(x.id)&&!x.dead&&!x.turnDone); if(!h) return ph; const e=alive()[0];
    if(window.__stopfight && (S.round||0)>=2 && (window.__played||0)>=2){ return 'stop'; }
    const c=h.hand.find(c=>{const s=stats(c); return s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e);});
    if(c){ if((S.round||0)>=2) window.__played=(window.__played||0)+1; dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg?e.id:h.id}); } else dispatch({t:'end', h:h.id}); return ph; }
  return ph; })()"""
# genauer Fingerabdruck (mehr als stateHash): Phase, Raum, Runde, Hand/Energie/HP/Status je Held, Gegner, Event-Schritt, Shop/Lager
FP = """JSON.stringify({ph:S.phase, room:S.room, round:S.round||0, hash:stateHash(), rng:_seed,
  heroes:heroList().map(h=>({id:h.id, hp:h.hp, blk:h.block, en:h.energy, gold:h.gold, hand:(h.hand||[]).map(c=>c.key), draw:(h.draw||h.drawPile||[]).length, st:JSON.stringify(h.status||h.st||{}), done:!!h.turnDone})),
  enemies:(S.enemies||[]).map(e=>({k:e.key||e.type, hp:e.hp, dead:!!e.dead, int:JSON.stringify(e.intent||null)})),
  ev:S.event?{type:S.event.type, stage:S.event.stage}:null, post:S.post?Object.fromEntries(Object.entries(S.post).map(([k,p])=>[k,{kind:p&&p.kind, ready:p&&!!p.ready, shop:p&&p.shop?JSON.stringify(p.shop).length:0, rest:p&&!!p.restDone}])):null})"""
def diff(a, b):
    a, b = json.loads(a), json.loads(b); out = []
    for k in a:
        if a[k] != b.get(k): out.append(f"{k}: {str(a[k])[:140]} != {str(b.get(k))[:140]}")
    return '; '.join(out)

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        log = open(f'{OUT}/log.txt', 'w'); res = {}
        def note(x): print(x, flush=True); log.write(x + '\n'); log.flush()
        async def mk(ctx, peer, pages, errs):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(peer + ': ' + str(e)[:200]))
            async def relay(m):
                for n, o in list(pages.items()):
                    if n != peer and not o.is_closed(): asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__peer='{peer}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://' + GAME, timeout=90000); await pg.wait_for_timeout(1500)
            await pg.evaluate("OPT.speed=4"); pages[peer] = pg; return pg
        async def idle(*pgs, n=150):
            for i in range(n):
                if all([await pg.evaluate("!busy() && !qRunning && !Q.length") for pg in pgs]): return True
                await pgs[0].wait_for_timeout(100)
            return False
        async def drive(pgs, until, n=400):
            for i in range(n):
                for pg in pgs:
                    try: await pg.evaluate(STEP)
                    except Exception: pass
                await pgs[0].wait_for_timeout(120)
                if await pgs[0].evaluate(until): return True
            return False
        async def resume(pg, pre=None):
            await pg.reload(timeout=90000); await pg.wait_for_timeout(1800)
            if pre: await pg.evaluate(pre)
            # echter Weg: Titel -> Continue -> Speicherplatz 1
            await pg.click('#tiCont'); await pg.wait_for_timeout(400); await pg.click('.c3slot[data-n="1"]')
            for i in range(600):
                if await pg.evaluate("!document.getElementById('c3Load') && !C3SV.resuming"): break
                await pg.wait_for_timeout(100)
            await idle(pg); await pg.wait_for_timeout(900)
        async def to_room(pg, typ, pgs):
            ok = await drive(pgs, "S.phase==='map' && !busy()")
            await idle(*pgs)
            for q in pgs: await q.evaluate("window.__played=0; window.__stopfight=1")
            # Raumtyp erzwingen; der Raum-Schnappschuss wird dann direkt vor der Wegwahl (mit diesen Optionen) neu genommen
            await pg.evaluate(f"S.mapOpts=['{typ}']; C3SV.snapRoom=null; dispatch({{t:'room', type:'{typ}', h:S.party.filter(mine)[0]}})")
            await pg.wait_for_timeout(500); await idle(*pgs); return ok

        async def scenario(name):
            errs = []; pages = {}
            ctx = await br.new_context(viewport={'width':1280, 'height':720})
            typ = {'fight':'normal', 'update':'normal', 'broken':'normal', 'coop':'normal'}.get(name, name)
            H = await mk(ctx, 'host', pages, errs); pgs = [H]
            await H.evaluate("c3SlotUse(1)")
            if name == 'coop':
                await H.evaluate("OPT.name='Anna'; hostGame()"); await H.wait_for_timeout(1000)
                gctx = await br.new_context(viewport={'width':1280, 'height':720})
                G = await mk(gctx, 'Ben', pages, errs); await G.evaluate("OPT.name='Ben'")
                await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(4000)
                await H.evaluate("hostCommit({t:'start', tokens:lobbyData().tokens, seed:5, roles:{knight:'host',mage:'g1'}, party:['knight','mage'], mode:'coop', specs:{knight:'templar',mage:'elemental'}, formation:['knight','mage']})")
                await H.wait_for_timeout(1500); pgs = [H, G]
            else:
                await H.evaluate("dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:{knight:'templar',mage:'elemental'}, mode:'solo'})")
            okm = await to_room(H, typ, pgs)
            note(f"   {name}: Karte erreicht {okm}, jetzt {await H.evaluate('S.phase+\' Raum \'+S.room')}")
            if typ == 'normal':
                await drive(pgs, "(S.round||0)>=2 && (window.__played||0)>=2 && S.phase==='hero'", 600)
            elif typ == 'event':          # einen Schritt im Event machen, wenn es eine Option gibt (sonst Startbildschirm)
                await H.evaluate("(()=>{ try { if(S.event && S.event.stage==='roll' && typeof dispatch==='function') dispatch({t:'ev', op:'roll', h:S.party[0]}); } catch(e){} })()")
            elif typ == 'camp':           # ein Held ruht schon, der andere noch nicht
                await H.evaluate("dispatch({t:'rest', h:S.party[0]})")
                try: await H.wait_for_function("(()=>{ const p=S.post&&S.post[S.party[0]]; return !p||p.ready; })()", timeout=8000)   # der Ruhe-Moment meldet sich nach der Szene selbst fertig
                except Exception: pass
            elif typ == 'shop':
                await H.evaluate("(()=>{ const h=heroList()[0], p=S.post[h.id]; const it=p&&p.shop&&(p.shop.cards||p.shop.items||[]).find(x=>x && (x.price||x.cost||999)<=h.gold); if(it) dispatch({t:'buy', h:h.id, i:(p.shop.cards||p.shop.items).indexOf(it)}); })()")
            await H.wait_for_timeout(600); await idle(*pgs)
            await H.evaluate("c3SaveNow()"); await H.wait_for_timeout(300)
            before = await H.evaluate(FP)
            sv = await H.evaluate("(()=>{const s=c3SaveRead(); return s&&{v:s.v, acts:(s.acts||[]).length, snapRoom:s.snap&&s.snap.room, room:s.room}})()")
            await H.screenshot(path=f'{OUT}/{name}_before.png')
            if name == 'coop':
                await H.evaluate("$('#mQuit') && $('#mQuit').click()"); await H.wait_for_timeout(300)
                await H.evaluate("$('#mcYes') && $('#mcYes').click()"); await H.wait_for_timeout(800)
                await G.close(); del pages['Ben']; await gctx.close()
            pre = None
            if name == 'update':          # Update simulieren (nach dem Neuladen, vor Continue): andere Build-Nummer + Pruefwert passt nicht mehr (wie nach geaenderten Kartenwerten)
                pre = "(()=>{ window.GAME_VER=Object.assign({}, window.GAME_VER||{}, {build:2}); const k=c3SlotKey(1), s=JSON.parse(localStorage.getItem(k)); s.build=1; s.hash=(s.hash^12345)>>>0; (s.cp||[]).forEach(c=>{ c[1]=(c[1]^12345)>>>0; }); localStorage.setItem(k, JSON.stringify(s)); })()"
            if name == 'broken':          # gleiche Version, aber Nachspielen nicht reproduzierbar -> Notloesung: Anfang desselben Raums (Zug 1), nicht die Karte
                pre = "(()=>{ const k=c3SlotKey(1), s=JSON.parse(localStorage.getItem(k)); s.hash=(s.hash^12345)>>>0; localStorage.setItem(k, JSON.stringify(s)); })()"
            await resume(H, pre)
            after = await H.evaluate(FP)
            await H.screenshot(path=f'{OUT}/{name}_after.png')
            A, B = json.loads(before), json.loads(after)
            alog = await H.evaluate("ALOG.sess.l.filter(x=>/continue|replay/.test(x)).slice(-5).join(' | ')")
            inroom = B['ph'] != 'map' and B['room'] == A['room']
            d = diff(before, after)
            extra = ''
            if name == 'coop':            # Gast steigt wieder ein (Menue -> Players)
                await H.evaluate("openMenu(); renderPlayersPage()"); await H.wait_for_timeout(200)
                if await H.query_selector('#mpOpen'): await H.click('#mpOpen'); await H.wait_for_timeout(800)
                gctx = await br.new_context(viewport={'width':1280, 'height':720})
                G = await mk(gctx, 'Ben', pages, errs); await G.evaluate("OPT.name='Ben'")
                await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
                slot = await G.evaluate("NET.mySlot")
                await H.click(f'.mphero button[data-h="mage"][data-s="{slot}"]'); await H.wait_for_timeout(1500)
                await H.evaluate("closeMenu()"); await idle(H, G); await G.wait_for_timeout(1500)
                hg = await G.evaluate(FP); dg = diff(after, hg)
                gui = await G.evaluate("(()=>{ const h=heroList().find(x=>mine(x.id)); return {hero:h&&h.id, hand:h&&h.hand.length, draw:h&&h.draw.length, disc:h&&h.discard.length, done:h&&!!h.turnDone, ui:document.querySelectorAll('#hand .card').length}; })()")
                note(f"     Gast nach Einstieg: {gui}")
                if gui['hand'] and gui['ui'] != gui['hand']: dg = (dg + '; ' if dg else '') + f"Gast-Hand nicht angezeigt ({gui['ui']} von {gui['hand']} Karten)"
                await G.screenshot(path=f'{OUT}/coop_guest_after.png')
                extra = f" guest==host {'ja' if not dg else 'NEIN ' + dg}"
                ok_g = not dg
                # weiterspielen: Gast spielt eine Karte / beendet den Zug, beide bleiben gleich
                await G.evaluate("window.__played=0"); await H.evaluate("window.__played=0")
                for i in range(6):
                    await G.evaluate("(()=>{ if(busy()) return; const h=heroList().find(x=>mine(x.id)&&!x.dead&&!x.turnDone); if(!h) return; const e=alive()[0]; const c=h.hand.find(c=>{const s=stats(c); return s.cost<=h.energy&&!CARDS[c.key].unplayable&&!(s.dmg&&!e);}); if(c) dispatch({t:'play',h:h.id,card:c.id,target:stats(c).dmg?e.id:h.id}); else dispatch({t:'end',h:h.id}); })()")
                    await G.wait_for_timeout(500)
                await idle(H, G); await H.wait_for_timeout(800)
                s1, s2 = await H.evaluate("stateStr()"), await G.evaluate("stateStr()")
                extra += f", nach Gast-Zuegen synchron {'ja' if s1 == s2 else 'NEIN'}"
                ok_g = ok_g and s1 == s2
            else: ok_g = True
            strict = name != 'broken'
            if name == 'broken': inroom = inroom and B['ph'] == 'hero' and B['round'] == 1
            ok = inroom and (not d if strict else True) and ok_g and not [e for e in errs if 'pageerror' in e or ':' in e]
            note(f"{'OK  ' if ok else 'FAIL'} {name}: save {sv} | vorher {A['ph']} Raum {A['room']} Runde {A['round']} | nachher {B['ph']} Raum {B['room']} Runde {B['round']} "
                 f"| Zustand {'gleich' if not d else 'ABWEICHUNG ' + d}{extra}")
            note(f"     log: {alog}")
            if errs: note(f"     errors: {errs[:4]}")
            res[name] = ok
            await ctx.close()
        for n in WANT:
            try: await scenario(n)
            except Exception as e: note(f"FAIL {n}: exception {str(e)[:300]}"); res[n] = False
        note(f"LOADROOM {'OK' if all(res.values()) else 'FAIL'} {sum(res.values())}/{len(res)}")
        await br.close()
asyncio.run(main())
