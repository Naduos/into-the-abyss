"""Endboss Paket 1+2: echte Ablaeufe mit Speichern/Laden. Solo und Koop (2 Clients).
usage: GAME=/tmp/fin12/g.html python3 tests/fin12_flow.py [solo|coop]   (Flag abyssFin=1 wird gesetzt)
Zustaende: Abstimmung nach Raum 10 (go/end), Abstimmung nach Raum 40 (leave/descend), Sanctum-Platzhalter, Endboss-Platzhalter-Kampf (Sieg/Niederlage)."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/fin12/g.html'); MODE = sys.argv[1] if len(sys.argv) > 1 else 'solo'; SEL = sys.argv[2] if len(sys.argv) > 2 else 'ABC'
SRC = open('/tmp/load_into_room_src.py').read() if os.path.exists('/tmp/load_into_room_src.py') else open('/home/claude/dev/tests/load_into_room.py').read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP0 = SRC.split('STEP = """')[1].split('"""')[0]
VOTE = "window.__vote"   # 'end' | 'go' | undefined
STEP = STEP0.replace("  return ph; })()", """  if(ph==='deeper'){ if(window.__vote && !(S.deeperVote||{})[myRole()]) dispatch({t:'deeper', h:me[0], go:window.__vote==='go'}); return ph; }
  if(ph==='finsanctum'){ if(window.__sanct && !((S.fin||{}).ready||{})[myRole()]) dispatch({t:'finready', h:me[0]}); return ph; }
  return ph; })()""")
FP = "JSON.stringify({ph:S.phase, room:S.room, hash:stateHash(), fin:S.fin||null, vote:S.deeperVote||{}, fight:S.fight})"
OUT = '/tmp/fin12'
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
            await pg.goto('file://' + GAME); await pg.evaluate("localStorage.setItem('abyssFin','1')"); await pg.reload(); await pg.wait_for_timeout(1500)   # nie per Init-Skript (siehe tests/runner/sitecustomize.py)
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
            await pg.reload(timeout=90000); await pg.wait_for_timeout(1800)
            await pg.add_style_tag(content='#tipLayer,#tutLayer{display:none!important}')   # Hinweisblasen verdecken sonst die Knoepfe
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
        # ---- A: Biom-Abstimmung (Raum 10), Speichern/Laden im Zustand deeper, dann 'go' und in einem zweiten Lauf 'end'
        for vote in (['go', 'end'] if 'A' in SEL else []):
            pgs, H, G, ctx = await scenario('bio', 10, 'forest', vote, None)
            ph = await H.evaluate("S.phase"); chk(f'A[{vote}] Abstimmung nach Raum 10 erreicht', ph == 'deeper', ph)
            await H.screenshot(path=f'/tmp/fin12_{MODE}_bio_vote.png')
            if MODE == 'coop':
                await setv(pgs, vote=vote); await H.evaluate(STEP); await H.wait_for_timeout(1200); await G.wait_for_timeout(500)
                await H.screenshot(path=f'/tmp/fin12_{MODE}_bio_vote_marks.png'); await G.screenshot(path=f'/tmp/fin12_{MODE}_bio_vote_marks_guest.png')
                chk('A coop: eine Stimme loest nicht auf', await H.evaluate("S.phase==='deeper'") and await G.evaluate("S.phase==='deeper'"))
                await setv(pgs, vote=None)
            await H.evaluate("c3SaveNow()"); await H.wait_for_timeout(300); before = json.loads(await H.evaluate(FP))
            if MODE == 'solo':
                await resume(H); after = json.loads(await H.evaluate(FP))
                chk(f'A[{vote}] Laden: gleiche Phase/Raum/Hash', before['ph'] == after['ph'] == 'deeper' and before['hash'] == after['hash'], str(after['ph']))
                await H.screenshot(path=f'/tmp/fin12_{MODE}_bio_vote_loaded.png')
            await setv(pgs, vote=vote); await drive(pgs, "S.phase!=='deeper'", 60); await idle(*pgs); await H.wait_for_timeout(1500)
            if MODE == 'coop': await drive(pgs, "S.phase!=='deeper'", 60)
            ph = [await q.evaluate("S.phase") for q in pgs]
            exp = 'won' if vote == 'end' else 'biome'
            chk(f'A[{vote}] Ergebnis {exp}', all(x in ((exp,) if vote == 'end' else ('biome', 'map')) for x in ph), str(ph))
            await ctx.close()
        # ---- B: Raum 40: leave / descend
        for vote in (['end', 'go'] if 'B' in SEL else []):
            pgs, H, G, ctx = await scenario('fin', 40, 'desert', vote, None)
            ph = await H.evaluate("S.phase"); chk(f'B[{vote}] Abstimmung nach Raum 40 erreicht', ph == 'deeper' and await H.evaluate("finRoom()"), ph)
            await H.screenshot(path=f'/tmp/fin12_{MODE}_fin_vote.png')
            if MODE == 'coop':
                await setv(pgs, vote='end'); await H.evaluate(STEP); await H.wait_for_timeout(1200)
                await H.screenshot(path=f'/tmp/fin12_{MODE}_fin_vote_marks.png')
                await setv(pgs, vote=None)   # gemischt: Run endet nicht
            await H.evaluate("c3SaveNow()"); await H.wait_for_timeout(300); before = json.loads(await H.evaluate(FP))
            if MODE == 'solo':
                await resume(H); after = json.loads(await H.evaluate(FP))
                chk(f'B[{vote}] Laden in Abstimmung Raum 40', before['ph'] == after['ph'] == 'deeper' and before['hash'] == after['hash'])
            if MODE == 'coop':
                if vote == 'go':     # einstimmig Leave -> Sieg
                    await setv(pgs, vote='end'); await G.evaluate(STEP); await H.wait_for_timeout(1800); await idle(*pgs)
                    ph = [await q.evaluate("S.phase+'/'+(S.fin?S.fin.st:'-')") for q in pgs]
                    chk('B coop: einstimmig Leave -> Run gewonnen', all(x == 'won/left' for x in ph), str(ph))
                else:
                    await setv(pgs, vote=None); await G.evaluate(STEP.replace('window.__vote', "'go'"))
                    await H.wait_for_timeout(1500); await idle(*pgs)
                    ph = [await q.evaluate("S.phase+'/'+(S.fin?S.fin.st:'-')") for q in pgs]
                    chk('B coop: gemischte Stimmen -> Run geht weiter (Sanctum)', all(x == 'finsanctum/sanctum' for x in ph), str(ph))
                await ctx.close(); continue
            await setv(pgs, vote=vote); await drive(pgs, "S.phase!=='deeper'", 60); await idle(*pgs); await H.wait_for_timeout(1500)
            ph = await H.evaluate("S.phase+'/'+(S.fin?S.fin.st:'-')")
            chk(f'B[{vote}] Ergebnis', ph == ('won/left' if vote == 'end' else 'finsanctum/sanctum'), ph)
            if vote == 'go':
                await H.screenshot(path=f'/tmp/fin12_{MODE}_sanctum.png')
                await H.evaluate("c3SaveNow()"); await H.wait_for_timeout(300); before = json.loads(await H.evaluate(FP))
                await resume(H); after = json.loads(await H.evaluate(FP))
                chk('B Laden im Sanctum', after['ph'] == 'finsanctum' and before['hash'] == after['hash'] and after['fin']['st'] == 'sanctum')
                await setv(pgs, sanct=True); await drive(pgs, "S.fin && S.fin.st==='boss'", 60); await idle(*pgs); await H.wait_for_timeout(2500)
                ph = await H.evaluate("S.phase+'/'+S.fin.st"); chk('B Ready -> Platzhalter-Endbosskampf', ph in ('fight/boss', 'hero/boss'), ph)
                await H.evaluate("c3SaveNow()"); await H.wait_for_timeout(300); before = json.loads(await H.evaluate(FP))
                await resume(H); after = json.loads(await H.evaluate(FP))
                chk('B Laden im Endbosskampf', after['ph'] in ('fight', 'hero') and after['fin']['st'] == 'boss', str(after['ph']))
                await H.screenshot(path=f'/tmp/fin12_{MODE}_finfight.png')
                await drive(pgs, "S.phase==='won'", 700); await idle(*pgs)
                ph = await H.evaluate("S.phase+'/'+S.fin.st"); chk('B Sieg im Endbosskampf -> Run gewonnen', ph == 'won/won', ph)
            await ctx.close()
        # ---- C: Niederlage im Endbosskampf
        if MODE == 'solo' and 'C' in SEL:
            pgs, H, G, ctx = await scenario('fin', 40, 'desert', 'go', None)
            # Helden schwach machen, dann Descend -> Sanctum -> Kampf
            await setv(pgs, vote='go', sanct=False)
            await drive(pgs, "S.phase==='finsanctum'", 100); await idle(*pgs)
            await H.evaluate("heroList().forEach(h=>{ h.maxHp=1; h.hp=1; h.deck.forEach(c=>{ c.bonusDmg=0; }); })")
            await setv(pgs, sanct=True); await drive(pgs, "S.fin && S.fin.st==='boss'", 100); await idle(*pgs)
            await drive(pgs, "S.phase==='lost'", 400); await H.wait_for_timeout(2500)
            ph = await H.evaluate("S.phase+'/'+S.fin.st"); chk('C Niederlage im Endbosskampf -> Run verloren', ph == 'lost/lost', ph)
            lb = await H.evaluate("(()=>{ try { const q = LB.queue[LB.queue.length-1]; return q ? JSON.stringify({won:q.run.won, room:q.run.room, score:q.run.score}) : 'none'; } catch(e){ return 'err ' + e; } })()")
            print('     LB:', lb)
            await H.screenshot(path=f'/tmp/fin12_{MODE}_lost.png'); await ctx.close()
        print('errs', errs[:6]); print('FIN12', MODE, 'OK' if all(res) and not errs else 'FAIL')
        await br.close()
asyncio.run(main())
