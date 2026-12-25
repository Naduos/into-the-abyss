"""25.12. (ev2/c30/handtakt.js): Handkarten bleiben beim Ausspielen dieselben Elemente, zeigen aber immer genau das, was ein Neuaufbau zeigen wuerde; Klick trifft nach dem Nachruecken die richtige Karte;
Stichwort-Tafel sitzt wie bei direktem Aufruf und erscheint beim schnellen Darueberfahren nicht.   GAME=/tmp/x/g.html python3 tests/handtakt_t.py"""
import asyncio, os, sys
SARG, sys.argv = sys.argv, sys.argv[:1]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
P = {}; exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'perf4h.py')).read().replace('asyncio.run(main())', ''), 'perf4h', 'exec'), P)   # Kampf mit 4 Helden
from playwright.async_api import async_playwright
fails = []
def ck(ok, m): print(('ok   ' if ok else 'FAIL ') + m); (None if ok else fails.append(m))
# lebende Hand gegen vollstaendigen Neuaufbau (Beiwerk mit laufender Zeit und Reste von Animationen weggelassen)
CMP = """(()=>{ const H = document.getElementById('hand'), z = () => [...H.children].filter(e => e._card).map(e => { const k = e.cloneNode(true); k.querySelectorAll('.wfx,.omgx,.cb-hcover,.whp,.cwhl').forEach(x => x.remove()); k.querySelectorAll('.cname,.cdesc,.cdesc *').forEach(x => x.removeAttribute('style'));
    k.classList.remove('keephov', 'cbhid', 'drawn', 'playing', 'whfx'); k.style.animationDelay = ''; k.querySelectorAll('[data-uq]').forEach(x => x.removeAttribute('data-uq')); for(const a of [...k.querySelectorAll('.cname')]){ a.textContent = a.textContent.replace(/\\s+/g, ' ').trim(); for(const n of a.getAttributeNames()) if(n.startsWith('data-')) a.removeAttribute(n); }
    return svgSig(k.outerHTML).replace(/ style=""/g, ''); });
  const a = z(); H.innerHTML = ''; H._sig = null; renderHand(); const b = z(); let d = ''; a.forEach((x, i) => { if(!d && x !== b[i]){ let j = 0; while(x[j] === b[i][j]) j++; d = x.slice(Math.max(0, j - 80), j + 60) + ' <> ' + b[i].slice(Math.max(0, j - 80), j + 60); } });
  return {n:a.length, ok:a.length === b.length && !d, d}; })()"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await P['boot'](p, 'forest'); await pg.wait_for_timeout(1200)
        n = 0; blieb = 0
        for _ in range(9):
            a = await pg.evaluate(P['PICK'])
            if not a or 'end' in a:
                if a: await pg.evaluate("a => dispatch({t:'end', h:a.end})", a); await P['idle'](pg); await pg.wait_for_timeout(500)
                if not await pg.evaluate("S.phase === 'hero'"): break
                continue
            await pg.evaluate("a => { if(S.active !== a.h) switchHero(a.h); }", a); await pg.wait_for_timeout(700)
            a.pop('key', 0); vor = await pg.evaluate("(()=>{ const L = window.zAlt = [...document.querySelectorAll('#hand .card')]; return L.length; })()")
            await pg.evaluate("a => dispatch(a)", a); await P['idle'](pg); await pg.wait_for_timeout(60)
            blieb += await pg.evaluate("[...document.querySelectorAll('#hand .card')].filter(e => zAlt.includes(e)).length"); await pg.wait_for_timeout(900)
            r = await pg.evaluate(CMP); n += 1; ck(r['ok'], f"Karte {n}: Hand wie neu gebaut ({r['n']} Karten) {r['d']}")
        ck(n >= 4 and blieb >= n, f'{blieb} Kartenelemente ueber {n} Karten behalten')
        r = await pg.evaluate("""(async()=>{ const o = onCardClick, L = []; onCardClick = i => L.push(i); [...document.querySelectorAll('#hand .card')].forEach(e => e.click()); const h = activeHero(); onCardClick = o; return [L.join(), h.hand.map((_, i) => i).join()]; })()""")
        ck(r[0] == r[1] and r[0], f'Klick trifft den Platz: {r}')
        await pg.evaluate("(document.getElementById('tutDlgBg') || {remove(){}}).remove()")
        q = await pg.evaluate("[...document.querySelectorAll('#hand .card')].map(e => { const r = e.getBoundingClientRect(); return [r.x + r.width * .4, r.y + Math.min(60, r.height * .4)]; })")
        await pg.mouse.move(640, 120); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{ window.zN = 0; const f = showKeywords; showKeywords = function(){ zN++; return f.apply(this, arguments); }; }")
        for x, y in q: await pg.mouse.move(x, y)
        await pg.mouse.move(640, 120); await pg.wait_for_timeout(200)
        r = await pg.evaluate("[zN, !!document.getElementById('kwPanel')]"); ck(r[0] <= 2 and not r[1], f'schnelles Darueberfahren: {r[0]} Tafeln, keine bleibt stehen')
        G = "(()=>{ const k = document.getElementById('kwPanel'); return k && [k.style.left, k.style.top, k.textContent].join('|'); })()"
        for i, (x, y) in enumerate(q):
            direkt = await pg.evaluate("i => { const e = [...document.querySelectorAll('#hand .card')][i]; showKeywords(e, e._card); const k = document.getElementById('kwPanel'), r = k && [k.style.left, k.style.top, k.textContent].join('|'); hideKeywords(); return r; }", i)
            await pg.mouse.move(x, y); await pg.wait_for_timeout(150); h = await pg.evaluate(G); await pg.mouse.move(640, 120); await pg.wait_for_timeout(300)
            ck(h == direkt, f'Tafel {i}: {str(h)[:60]}' + ('' if h == direkt else f' <> {str(direkt)[:60]}'))
        ck(not errs, f'keine Fehler {errs[:2]}'); await b.close()
    print('FEHLER' if fails else 'alles ok', len(fails)); sys.exit(1 if fails else 0)
asyncio.run(main())
