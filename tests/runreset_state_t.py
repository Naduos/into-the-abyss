#!/usr/bin/env python3
"""Regression (23.12.): Ein Run, der im selben Fenster auf einen (mitten im Kampf verlassenen) Solo-Run folgt, muss exakt so starten und laufen
wie nach frischem Laden. Vergleicht alle Felder von S direkt nach dem Start, den Koop-Pruefwert (stateStr) und danach jede Bot-Aktion.
usage: GAME=/tmp/x/g.html python3 tests/runreset_state_t.py [Sekunden Bot je Durchgang, Standard 15]"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/x/g.html'); SECS = float(sys.argv[1]) if len(sys.argv) > 1 else 15
BOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools', 'sim_bot.js')
START = "dispatch({t:'start', seed:%d, roles:{knight:'host',ranger:'host',soulbinder:'host'}, party:['knight','ranger','soulbinder'], specs:{knight:'templar',ranger:'deadeye',soulbinder:'%s'}, mode:'solo'})"
# reine Anzeige-/Fensterfelder, die nicht zum Spielzustand gehoeren (wie C3_SNAP_SKIP); rs = Laufstatistik mit Uhrzeit
FIELDS = """(()=>{ const o={}; for(const k of Object.keys(S)) if(!C3_SNAP_SKIP.has(k) && k!=='rs'){ let v; try{ v=JSON.stringify(c3SnapEnc(S[k]).data); }catch(e){ v='?'; } if(v!==undefined && v!=='null') o[k]=v; } return {S:o, str:stateStr(), bud:Object.keys(CARDS).filter(k=>/^buddy\\d+$/.test(k))}; })()"""
STEP = "(()=>{ if(busy()) return null; const a=botStep(0); if(!a) return null; const d=stateStr()+botDigest(), j=JSON.stringify(Object.assign({}, a, {ts:0})); botApply(a); return [j, d]; })()"
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 1280, 'height': 720}); pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:', 'blob:')) else r.abort())
        async def load():
            await pg.goto('file://' + GAME); await pg.wait_for_function("typeof HSEL!=='undefined' && typeof c3SnapEnc==='function'", timeout=60000)
            await pg.wait_for_timeout(1000); await pg.add_script_tag(path=BOT); await pg.evaluate("OPT.speed=25")
        async def play(secs, stop=None):
            L = []; t = time.time()
            while time.time() - t < secs:
                r = await pg.evaluate(STEP)
                if r: L.append(r)
                elif stop and await pg.evaluate(stop): break
                await pg.wait_for_timeout(30)
            return L
        async def second():
            await pg.evaluate(START % (7, 'chainweaver')); await pg.wait_for_function("S.runActive && !busy()"); await pg.wait_for_timeout(300)
            await pg.evaluate("BOTSTATE={stuck:{}}")
            f = await pg.evaluate(FIELDS); return f, await play(SECS)
        await load(); f0, l0 = await second()
        await load(); await pg.evaluate(START % (11, 'chainweaver'))
        await play(60, "S.phase==='hero' && S.round>=2 && !!S.sb")
        print('Vorlauf: Raum', await pg.evaluate("S.room"), 'Runde', await pg.evaluate("S.round"), 'sb', await pg.evaluate("!!S.sb"))
        # seltene Reste nachstellen, die der kurze Vorlauf nicht sicher erzeugt (Rockslide-Runde des Soulforgers, Buddy-Karte aus dem Event)
        await pg.evaluate("S.sfResR='1:3'; CARDS.buddy40={name:'Buddy',rarity:'rare',cost:1,custom:true,buddy:true,char:'knight',type:'skill',art:()=>''}; dynCardRecord('buddy40')")
        await pg.evaluate("(()=>{ resetRunState(); $('#playerSide').innerHTML=''; S.runActive=false; S.mode='solo'; showTitle(); })()"); await pg.wait_for_timeout(600)
        f1, l1 = await second()
        for k in sorted(set(f0['S']) | set(f1['S'])):
            a, c = f0['S'].get(k), f1['S'].get(k)
            if a != c: bad += 1; print(f'  Feld {k}: frisch={str(a)[:110]}  nach Solo={str(c)[:110]}')
        if f0['str'] != f1['str']: bad += 1; print('  stateStr verschieden:', f0['str'][-40:], '|', f1['str'][-40:])
        if f1['bud'] != f0['bud']: bad += 1; print('  Buddy-Karten aus dem alten Run:', f1['bud'])
        n = min(len(l0), len(l1)); i = next((i for i in range(n) if l0[i] != l1[i]), None)
        print(f'Bot-Aktionen verglichen: {n}, erste Abweichung: {i}')
        if i is not None:
            bad += 1; print('   frisch:', l0[i][0][:150], '\n   danach:', l1[i][0][:150]); x, y = l0[i][1], l1[i][1]; j = next((j for j in range(min(len(x), len(y))) if x[j] != y[j]), 0); print('   ', x[max(0, j-60):j+60], '\n   ', y[max(0, j-60):j+60])
        if n < 10: bad += 1; print('  zu wenige Aktionen')
        if errs: bad += 1; print('  Fehler:', errs[:3])
        await b.close()
    print('OK' if not bad else f'FEHLER ({bad})'); sys.exit(1 if bad else 0)
asyncio.run(main())
