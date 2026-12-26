#!/usr/bin/env python3
"""Nightmare-Freischaltung in der Lobby (26.12., Nutzer: Nachricht nannte den falschen Spieler). Host und Bea haben Nightmare, Cem nicht.
Erwartet: Beitritt von Bea ohne Meldung, Nightmare bleibt; Cem wird genannt, nur Cem; geht Cem und nimmt Dora (frei) seinen Platz, ist Nightmare wieder waehlbar.
usage: GAME=/tmp/x/g.html python3 tests/nm_lobby_t.py"""
import asyncio, json, os, re, sys
from playwright.async_api import async_playwright
GAME = os.environ['GAME']; sys.argv = sys.argv[:1]
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_prerun_t.py')).read(); INIT = re.search(r'INIT = """(.*?)"""', SRC, re.S).group(1); WATCH = re.search(r'WATCH = """(.*?)"""', SRC, re.S).group(1)
FAIL = []
def chk(n, ok, info=''): print('OK  ' if ok else 'FAIL', n, '' if ok else str(info)[:400]); ok or FAIL.append(n)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pages = {}; errs = []
        async def mk(name, frei):
            pg = await (await b.new_context(viewport={'width':1280, 'height':720})).new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:200]))
            async def relay(m):
                for n, o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';localStorage.setItem('dc-tips', JSON.stringify({{v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}}));" + ("localStorage.setItem('abyssNmUnlock','1');" if frei else ''))
            await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500); await pg.evaluate(f"OPT.name='{name}'"); await pg.evaluate(WATCH); pages[name] = pg; return pg
        H, B, C, D = await asyncio.gather(mk('Anna', 1), mk('Bea', 1), mk('Cem', 0), mk('Dora', 1))
        await H.evaluate("hostGame()"); await H.wait_for_timeout(800); code = await H.evaluate("NET.code"); await H.evaluate("HSEL.diff='nightmare'; drawDiff()")
        async def join(G, w=1500):
            await G.evaluate(f"joinGame('{code}')")
            for i in range(40):
                if await G.evaluate("!!(NET.mySlot && HSEL.ctx)"): break
                await G.wait_for_timeout(150)
            await H.wait_for_timeout(w)
        T = "window.__toasts.filter(t=>/Nightmare/.test(t))"; ST = "[HSEL.diff, nmBlock(HSEL.ctx), diffCur()]"
        await join(B); t = await H.evaluate(T); s = await H.evaluate(ST); chk('Bea (frei) kommt: keine Meldung, Nightmare bleibt', not t and s[0] == 'nightmare' and s[2] == 'nightmare', (t, s))
        await H.evaluate("HSEL.diff='nightmare'; window.__toasts.length=0"); await join(C); t = await H.evaluate(T); s = await H.evaluate(ST)
        chk('Cem (nicht frei) kommt: genau er wird genannt', len(t) == 1 and t[0].startswith('Cem has not') and s[0] == 'hard', (t, s)); chk('Sperrgrund nennt nur Cem', 'Cem' in s[1] and 'Bea' not in s[1], s)
        await H.evaluate("partnerLeft(Object.keys(NET.guests).find(k=>NET.guests[k].name==='Cem'))"); pages.pop('Cem'); await H.wait_for_timeout(500); await H.evaluate("HSEL.diff='nightmare'; window.__toasts.length=0; drawDiff()")
        await join(D); t = await H.evaluate(T); s = await H.evaluate(ST); chk('Dora (frei) auf dem Platz von Cem: keine Meldung', not t and s[0] == 'nightmare' and s[1] == '', (t, s))
        chk('keine Seitenfehler', not errs, errs); await b.close()
    print('nm_lobby', 'ok' if not FAIL else 'FEHLER'); sys.exit(bool(FAIL))
asyncio.run(main())
