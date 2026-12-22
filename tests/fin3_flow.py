"""Endboss Paket 3 (Sanctum), Basis fin12: echte Ablaeufe mit Speichern/Laden. Solo und Koop (2 Clients).
usage: GAME=/tmp/fin3/g.html python3 tests/fin12_flow.py [solo|coop]   (Flag abyssFin=1 wird gesetzt)
Zustaende: Abstimmung nach Raum 10 (go/end), Abstimmung nach Raum 40 (leave/descend), Sanctum-Platzhalter, Endboss-Platzhalter-Kampf (Sieg/Niederlage)."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/fin3/g.html'); MODE = sys.argv[1] if len(sys.argv) > 1 else 'solo'; SEL = sys.argv[2] if len(sys.argv) > 2 else 'ABC'
SRC = open('/tmp/load_into_room_src.py').read() if os.path.exists('/tmp/load_into_room_src.py') else open('/home/claude/dev/tests/load_into_room.py').read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP0 = SRC.split('STEP = """')[1].split('"""')[0]
VOTE = "window.__vote"   # 'end' | 'go' | undefined
STEP = STEP0.replace("  return ph; })()", """  if(ph==='deeper'){ if(window.__vote && !(S.deeperVote||{})[myRole()]) dispatch({t:'deeper', h:me[0], go:window.__vote==='go'}); return ph; }
  if(ph==='finsanctum'){ if(window.__sanct && !((S.fin||{}).ready||{})[myRole()]) dispatch({t:'finready', h:me[0]}); return ph; }
  return ph; })()""")
FP = "JSON.stringify({ph:S.phase, room:S.room, hash:stateHash(), fin:S.fin||null, vote:S.deeperVote||{}, fight:S.fight})"
OUT = '/tmp/fin3'
res = []
def chk(name, ok, extra=''):
    res.append(ok); print(('OK   ' if ok else 'FAIL ') + name, extra, flush=True)
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        errs = []; pages = {}
        async def mk(ctx, name):
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:200]))
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__peer='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500);
            await pg.evaluate("localStorage.setItem('abyssFin','1'); localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true}))"); await pg.reload(); await pg.wait_for_timeout(1500)   # nie per Init-Skript: dann verliert Chrome beim Neuladen manchmal den ganzen Speicher
            await pg.add_style_tag(content='#tipLayer,#tutLayer{display:none!important}')
            pages[name] = pg; return pg
        async def idle(*pgs):
            for pg in pgs:
                for i in range(200):
                    if not await pg.evaluate("busy()"): break
                    await pg.wait_for_timeout(100)
        async def drive(pgs, until, n=500):
            for i in range(n):
                for pg in pgs:
                    try: await pg.evaluate(STEP)
                    except Exception: pass
                await pgs[0].wait_for_timeout(100)
                if await pgs[0].evaluate(until): return True
            return False
        async def setv(pgs, **kw):
            for pg in pgs:
                for k, v in kw.items(): await pg.evaluate(f"window.__{k}={json.dumps(v)}")
        async def resume(pg):
            print('VOR NEULADEN', await pg.evaluate("JSON.stringify([Object.keys(localStorage).map(k=>k+':'+localStorage[k].length), C3SV.slot, S.phase])"))
            await pg.reload(timeout=90000); await pg.wait_for_timeout(1800)
            await pg.add_style_tag(content='#tipLayer,#tutLayer{display:none!important}')   # Hinweisblasen verdecken sonst die Knoepfe
            if not await pg.evaluate("!!document.querySelector('#tiCont')"): print('KEIN CONTINUE', await pg.evaluate("JSON.stringify({k:Object.keys(localStorage).map(k=>k+':'+localStorage[k].length), note:C3SV.note, slots:c3SlotList().map(x=>[x.n,!!x.sv]), title:(document.querySelector('#title,#titleScreen')||{}).innerText, log:(localStorage.abyssLog||'').slice(-1600), keep:window.__before})"))
            await pg.click('#tiCont'); await pg.wait_for_timeout(400); await pg.click('.c3slot[data-n="1"]')
            for i in range(600):
                if await pg.evaluate("!document.getElementById('c3Load') && !C3SV.resuming"): break
                await pg.wait_for_timeout(100)
            await idle(pg); await pg.wait_for_timeout(900)
        async def scenario(tag, room, bio, vote, then, weak=False):
            pages.clear(); ctx = await br.new_context(viewport={'width':1280, 'height':720}); H = await mk(ctx, 'host'); pgs = [H]
            await H.evaluate("c3SlotUse(1)")
            if MODE == 'coop':
                await H.evaluate("OPT.name='Anna'; hostGame()"); await H.wait_for_timeout(1000)
                gctx = await br.new_context(viewport={'width':1280, 'height':720}); G = await mk(gctx, 'Ben'); await G.evaluate("OPT.name='Ben'")
                await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(4000)
                await H.evaluate("hostCommit({t:'start', tokens:lobbyData().tokens, seed:5, roles:{knight:'host',mage:'g1'}, party:['knight','mage'], mode:'coop', specs:{knight:'templar',mage:'elemental'}, formation:['knight','mage']})")
                await H.wait_for_timeout(1500); pgs = [H, G]
            else:
                await H.evaluate("dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:{knight:'templar',mage:'elemental'}, mode:'solo'})")
            await setv(pgs, vote=None, sanct=False)
            ok = await drive(pgs, "S.phase==='map' && !busy()"); await idle(*pgs)
            hack = "(()=>{ S.room=%d; S.biome='%s'; S.biomeIdx=%d; S.biomeFor=%d; heroList().forEach(h=>{ h.maxHp=%s; h.hp=h.maxHp; h.deck.forEach(c=>{ c.bonusDmg=%s; }); }); })()" % (room - 1, bio, room // 10 - 1, room - 10 if room > 10 else 0, '1' if weak else '9000', '0' if weak else '300')
            for q in pgs: await q.evaluate(hack)
            await H.evaluate("S.mapOpts=['boss']; C3SV.snapRoom=null; dispatch({t:'room', type:'boss', h:S.party.filter(mine)[0]})")
            await H.wait_for_timeout(800)
            ok = await drive(pgs, "S.phase==='deeper' || S.phase==='lost'", 900)
            await idle(*pgs); await H.wait_for_timeout(1500)
            return pgs, H, (G if MODE == 'coop' else None), ctx
        async def vote_screens(pgs, name):
            for i, pg in enumerate(pgs): await pg.screenshot(path=f'{OUT}/{name}_{i}.png')
        shot = lambda pg, n: pg.screenshot(path=f'/tmp/fin3_{MODE}_{n}.png')
        FS = "JSON.stringify({ph:S.phase, hash:stateHash(), fin:S.fin&&{st:S.fin.st,ready:S.fin.ready,hero:S.fin.hero}, view:fin3View})"
        pgs, H, G, ctx = await scenario('fin', 40, 'desert', 'go', None)
        await setv(pgs, vote='go', sanct=False); await drive(pgs, "S.phase==='finsanctum'", 100); await idle(*pgs); await H.wait_for_timeout(1200)
        chk('Sanctum erreicht', all([await q.evaluate("S.phase+'/'+S.fin.st") == 'finsanctum/sanctum' for q in pgs]))
        # genug Gold und ein paar Gems, realistisch
        me = await H.evaluate("fin3Mine()[0]"); hid = me
        await shot(H, 'overview')
        if MODE == 'coop': await shot(G, 'overview_guest')
        # Upgrade
        await H.click('.ev2-obj[data-v="up"]'); await H.wait_for_timeout(1500); await shot(H, 'up')
        n0 = await H.evaluate(f"S.heroes['{me}'].deck.filter(c=>c.upgraded).length")
        await H.click('#sncGrid .ev-card .card >> nth=0'); await H.wait_for_timeout(500); await shot(H, 'up_preview')
        await H.click('#uppYes'); await H.wait_for_timeout(2500); await idle(*pgs)
        n1 = await H.evaluate(f"S.heroes['{me}'].deck.filter(c=>c.upgraded).length")
        chk('Upgrade: 1 Karte upgegradet, Station erledigt', n1 == n0 + 1 and await H.evaluate(f"S.fin.hero['{me}'].up===1"), f'{n0}->{n1}')
        chk('Upgrade zweites Mal nicht moeglich', await H.evaluate(f"document.querySelector('.ev2-obj[data-v=up]').disabled"))
        await H.evaluate(f"dispatch({{t:'finready', op:'up', h:'{me}', card:S.heroes['{me}'].deck.find(c=>!c.upgraded&&canUpgrade(c)).id}})"); await H.wait_for_timeout(600)
        chk('Upgrade per Aktion zweimal wird ignoriert', await H.evaluate(f"S.heroes['{me}'].deck.filter(c=>c.upgraded).length") == n1)
        # Remove
        d0 = await H.evaluate(f"S.heroes['{me}'].deck.length"); g0 = await H.evaluate(f"S.heroes['{me}'].gold")
        await H.click('.ev2-obj[data-v="rm"]'); await H.wait_for_timeout(1500); await shot(H, 'rm')
        await H.click('#sncGrid .ev-card .card >> nth=0'); await H.wait_for_timeout(500); await shot(H, 'rm_confirm')
        await H.click('#uppYes'); await H.wait_for_timeout(2500); await idle(*pgs)
        d1 = await H.evaluate(f"S.heroes['{me}'].deck.length"); g1 = await H.evaluate(f"S.heroes['{me}'].gold")
        chk('Remove: 1 Karte weg, kostenlos, Station erledigt', d1 == d0 - 1 and await H.evaluate(f"S.fin.hero['{me}'].rm===1"), f'{d0}->{d1} gold {g0}->{g1}')
        await shot(H, 'after_up_rm')
        # echter Kauf (erstes bezahlbares Angebot), dann Laden mitten im Sanctum
        await H.click('.ev2-obj[data-v="shop"]'); await H.wait_for_timeout(1500); await shot(H, 'shop')
        bk = await H.evaluate(f"(()=>{{ const h=S.heroes['{me}'], sh=S.post['{me}'].shop; for(const k of ['gems','cards']){{ const i=sh[k].findIndex(o=>!o.sold&&o.price<=h.gold); if(i>=0) return k.slice(0,-1)+':'+i; }} return ''; }})()")
        if bk:
            k, i = bk.split(':'); gb = await H.evaluate(f"S.heroes['{me}'].gold")
            await H.evaluate(f"dispatch({{t:'buy', h:'{me}', kind:'{k}', idx:{i}}})"); await H.wait_for_timeout(800)
            chk('Shop: echter Kauf', await H.evaluate(f"S.heroes['{me}'].gold") < gb, bk)
        await H.click('#shopLeave'); await H.wait_for_timeout(800)
        # Laden mitten im Sanctum (nur solo: ein Client)
        await H.evaluate("c3SaveNow()"); await H.wait_for_timeout(300); before = json.loads(await H.evaluate(FS))
        if MODE == 'solo':
            await resume(H); after = json.loads(await H.evaluate(FS)); print('AFTER', after, before)
            await shot(H, 'loaded')
            after.setdefault('fin', {'hero':None})
            chk('Laden im Sanctum: Hash, Stationen, Ansicht', before['hash'] == after['hash'] and after['fin']['hero'] == before['fin']['hero'] and after['ph'] == 'finsanctum', str(after['fin']))
            chk('Laden: Bildschirm da, Stationen erledigt', await H.evaluate("!!document.querySelector('#sncReady') && !!document.querySelector('.snc-done')"))
            await shot(H, 'loaded')
        # Shop kaufen
        await H.click('.ev2-obj[data-v="shop"]'); await H.wait_for_timeout(1500)
        gem0 = await H.evaluate(f"S.heroes['{me}'].gems.length")
        await H.evaluate(f"(()=>{{ const p=S.post['{me}']; const sh=p.shop; for(let i=0;i<3;i++) sh.gems.push({{gem:{{id:uid++,type:'damage',tier:1,fleeting:false}},price:1,sold:false}}); }})()") if False else None
        # drei gleiche Gems kaufen: Angebot direkt im Zustand praeparieren (Gleichschritt: Aktion kaufen ist echt)
        await H.evaluate(f"S.heroes['{me}'].gold=120")
        await H.evaluate(f"(()=>{{ const sh=S.post['{me}'].shop; sh.gems=[0,1,2].map(()=>({{gem:{{id:uid++,type:'damage',tier:1,fleeting:false}},price:20,sold:false}})); }})()")
        if G: await G.evaluate(f"(()=>{{ const sh=S.post['{me}'].shop; }})()")
        for i in range(3): await H.evaluate(f"dispatch({{t:'buy', h:'{me}', kind:'gem', idx:{i}}})"); await H.wait_for_timeout(300)
        await H.wait_for_timeout(600); await shot(H, 'shop_bought')
        gem1 = await H.evaluate(f"S.heroes['{me}'].gems.length")
        chk('Shop: 3 Gems gekauft', gem1 == gem0 + 3 and await H.evaluate(f"S.heroes['{me}'].gold") == 60, f'{gem0}->{gem1}')
        await H.click('#shopLeave'); await H.wait_for_timeout(1000)
        chk('Shop verlassen: zurueck im Sanctum', await H.evaluate("S.phase==='finsanctum' && !!document.querySelector('#sncReady')"))
        # Gem Bench: fusen
        await H.click('.ev2-obj[data-v="gem"]'); await H.wait_for_timeout(1500); await shot(H, 'gem')
        chk('Gem Bench: Remove-Tab versteckt', await H.evaluate("getComputedStyle(document.querySelector('#gsTabs .gxtab[data-m=remove]')).display==='none'"))
        await H.click('#gsTabs .gxtab[data-m="fuse"]'); await H.wait_for_timeout(600); await shot(H, 'gem_fuse')
        t1 = await H.evaluate(f"S.heroes['{me}'].gems.filter(g=>g.tier===2).length")
        await H.evaluate(f"dispatch({{t:'fuse', h:'{me}', gems:S.heroes['{me}'].gems.filter(g=>g.tier===1).slice(0,3).map(g=>g.id)}})"); await H.wait_for_timeout(2500); await idle(*pgs); await shot(H, 'gem_fused')
        t2 = await H.evaluate(f"S.heroes['{me}'].gems.filter(g=>g.tier===2).length")
        chk('Gem Bench: Fusion', t2 == t1 + 1, f'{t1}->{t2}')
        # einsetzen
        await H.click('#gsTabs .gxtab[data-m="socket"]'); await H.wait_for_timeout(500)
        cid = await H.evaluate(f"(()=>{{ const h=S.heroes['{me}']; const g=h.gems.find(x=>x.tier===2); const c=h.deck.find(c=>!canSocket(c,g)); return c?c.id:-1; }})()")
        sg = await H.evaluate(f"S.heroes['{me}'].gems.find(x=>x.tier===2).id")
        await H.evaluate(f"dispatch({{t:'socket', h:'{me}', card:{cid}, gem:{sg}}})"); await H.wait_for_timeout(1500); await idle(*pgs)
        chk('Gem eingesetzt', await H.evaluate(f"S.heroes['{me}'].deck.find(c=>c.id=={cid}).gems.some(g=>g.id=={sg})"), f'card {cid}')
        await shot(H, 'gem_socketed')
        chk('Gem Bench ist noch offen', await H.evaluate("document.querySelector('#gemScreen').classList.contains('show')"))
        await H.click('#gsContinue'); await H.wait_for_timeout(1000)
        chk('Zurueck im Sanctum, Stationen Upgrade/Remove erledigt', await H.evaluate("!!document.querySelector('.snc-done')") and await H.evaluate("S.phase==='finsanctum'"))
        await shot(H, 'overview_done')
        # Ready-Logik
        if MODE == 'solo':
            await H.click('#sncReady'); await H.wait_for_timeout(600); await shot(H, 'ready_confirm_or_go')
            if await H.evaluate("!!document.querySelector('#upPreview')"):
                await H.click('#uppYes')
            await drive(pgs, "S.fin && S.fin.st==='boss'", 60); await idle(*pgs); await H.wait_for_timeout(1500)
            chk('Ready -> Endkampf (Platzhalter)', await H.evaluate("S.fin.st==='boss'"), await H.evaluate("S.phase"))
        else:
            await H.evaluate("(()=>{ })()"); 
            await H.click('#sncReady'); await H.wait_for_timeout(800)
            if await H.evaluate("!!document.querySelector('#upPreview')"): await H.click('#uppYes'); await H.wait_for_timeout(1000)
            await shot(H, 'ready_host'); await shot(G, 'ready_guest')
            chk('Koop: ein Ready startet den Kampf nicht', await H.evaluate("S.phase==='finsanctum'") and await G.evaluate("S.phase==='finsanctum' && S.fin.ready.host===true"))
            chk('Koop: Station nach Ready gesperrt', await H.evaluate("document.querySelector('.ev2-obj[data-v=shop]').disabled"))
            # Gast arbeitet unabhaengig: Upgrade
            gm = await G.evaluate("fin3Mine()[0]")
            await G.click('.ev2-obj[data-v="up"]'); await G.wait_for_timeout(1500); await G.click('#sncGrid .ev-card .card >> nth=0'); await G.wait_for_timeout(500); await G.click('#uppYes'); await G.wait_for_timeout(2500)
            chk('Koop: Gast upgradet unabhaengig, Host sieht es', await H.evaluate(f"S.fin.hero['{gm}'].up===1") and await G.evaluate(f"S.fin.hero['{gm}'].up===1"))
            await shot(H, 'coop_host_sees'); await shot(G, 'coop_guest_work')
            await G.click('#sncReady'); await G.wait_for_timeout(600)
            if await G.evaluate("!!document.querySelector('#upPreview')"): await G.click('#uppYes')
            await drive(pgs, "S.fin && S.fin.st==='boss'", 60); await idle(*pgs); await H.wait_for_timeout(1500)
            chk('Koop: alle Ready -> Endkampf auf beiden', all([await q.evaluate("S.fin.st==='boss'") for q in pgs]))
            h1, h2 = await H.evaluate("stateHash()"), await G.evaluate("stateHash()")
            chk('Koop: kein Desync', h1 == h2)
        await ctx.close()
        print('errs', errs[:6]); print('FIN3', MODE, 'OK' if all(res) and not errs else 'FAIL')
        await br.close()
asyncio.run(main())
