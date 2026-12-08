"""Hand-Hover im Kampf: Maus fahrt senkrecht (runter und hoch) und waagerecht ueber die Handkarten; zaehlt Wechsel des gehoverten Karten-Elements.
Flackern = Rueckkehr A,B,A (A ist eine Karte) in einer monotonen Mausrichtung.  GAME=/pfad/game.html python3 tests/hover_hand.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
STEP = open('/tmp/latejoin.py').read().split('STEP = """')[1].split('"""')[0]
OWN = "()=>{const e=[...document.querySelectorAll('#hand .card')].findIndex(c=>c.matches(':hover')); return e}"
async def main():
    bad = []; n = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
        await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:21, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:{knight:'templar',mage:'elemental'}, mode:'solo'})")
        for k in range(120):
            if await pg.evaluate("S.phase==='hero' && !busy()"): break
            await pg.evaluate(STEP); await pg.wait_for_timeout(120)
        await pg.evaluate("()=>{const h=S.heroes[S.actor&&S.heroes[S.actor.id]?S.actor.id:'knight']||S.heroes.knight; const ks=Object.keys(CARDS).filter(k=>CARDS[k].char===h.id&&CARDS[k].type==='attack'); while(h.hand.length<5){const c=newCard(ks[h.hand.length%ks.length]); h.deck.push(c); h.hand.push(c);} if(typeof renderHand==='function') renderHand(); else if(typeof render==='function') render();}")
        await pg.wait_for_timeout(1500)
        rects = await pg.evaluate("[...document.querySelectorAll('#hand .card')].map(e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height]})")
        print('Handkarten', len(rects), [[round(v) for v in r] for r in rects], flush=True)
        x0 = int(min(r[0] for r in rects)) - 12; x1 = int(max(r[0] + r[2] for r in rects)) + 12
        ytop = int(min(r[1] for r in rects)) - 130
        async def own(): return await pg.evaluate(OWN)
        async def run(pts, label):
            nonlocal n
            await pg.mouse.move(2, 2); await pg.wait_for_timeout(300)
            seq = []
            for x, y in pts:
                await pg.mouse.move(x, y); await pg.wait_for_timeout(30); seq.append(await own())
            half = len(seq) // 2; fl = 0
            for part in (seq[:half], seq[half:]):                # je Richtung (monoton): Rueckkehr A,B,A mit A>=0 = Flackern
                c = [part[0]]
                for v in part[1:]:
                    if v != c[-1]: c.append(v)
                fl += sum(1 for i in range(len(c) - 2) if c[i] == c[i + 2] and c[i] >= 0)
            ch = fl; n += 1
            if ch > 0: bad.append((label, ch, seq))
            print(('OK  ' if ch == 0 else 'FAIL'), label, ch, flush=True)
        for x in range(x0, x1, 22):                      # senkrechte Passes: runter, dann hoch
            ys = list(range(ytop, 719, 6)); await run([(x, y) for y in ys] + [(x, y) for y in reversed(ys)], f'senkrecht x={x}')
        for y in range(ytop, 719, 40):                  # waagerechte Passes
            xs = list(range(x0, x1, 8)); await run([(x, y) for x in xs] + [(x, y) for x in reversed(xs)], f'waagerecht y={y}')
        await b.close()
    print('Passes', n, 'Fehler im Spiel', errs[:2]); print('GESAMT', 'OK' if not bad else f'{len(bad)} FAIL')
    for l, ch, s in bad[:6]: print(l, ch, ''.join('.' if v < 0 else str(v) for v in s))
    sys.exit(1 if bad else 0)
asyncio.run(main())
