"""25.12.: Edelstein-Bildschirm, Beutel links: Wirkung steht bei jedem Edelstein; nichts ueberlappt oder ragt heraus, Auswaehlen verschiebt nichts, 5 Karten pro Reihe.
Seit 26.12.: Kurztext hoechstens zwei Zeilen (gemshort.js), alles im Tooltip rechts neben dem Beutel, keine Tafel rechts.
Aufruf: GAME=/tmp/x/g.html [OUT=ordner] python3 tests/gembeutel_t.py [1280x720,1920x1080]"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); OUT = os.environ.get('OUT'); SZ = (sys.argv[1] if len(sys.argv) > 1 else '1280x720,1366x768,1920x1080').split(','); bad = []
START = "() => { window._h = S.heroes.knight; document.querySelectorAll('.biomeintro,#biomeIntro').forEach(e => e.remove()); try { OPT.tips = false; } catch(e){} }"
OPEN = """list => { const h = window._h; h.gems = list.map((q, i) => ({id:9000 + i, type:q[0], tier:q[1], ...(q[2] || {})})); S.post = {knight:{gem:h.gems[0], picked:true}}; gsKey = null; showGemScreen(h, S.post.knight, 'socket'); document.querySelectorAll('#tipCoach,.coach,.tc-box').forEach(e => e.remove()); }"""
CHECK = """async () => { const w = ms => new Promise(r => setTimeout(r, ms)), out = [], bag = document.getElementById('gsBag'), T = () => [...bag.querySelectorAll('.gxt')], q = e => e.getBoundingClientRect(); await w(700);
  const box = q(document.querySelector('#gemScreen .gx-bag')), deck = q(document.querySelector('#gemScreen .gs-deck')), Z = box.width / 234;
  if(box.right > deck.left) out.push('Beutel ragt in die Karten'); if(document.querySelector('.gv-plate')) out.push('Tafel rechts noch da');
  T().forEach((t, i) => { const r = q(t), fx = t.querySelector('.gxt-fx'); if(!fx || !fx.textContent.trim()) return out.push('ohne Wirkung: ' + t.textContent); { const a = document.createRange(); a.selectNodeContents(fx); const z = Math.round(q(a).height / (parseFloat(getComputedStyle(fx).lineHeight) * Z)); if(z > 2) out.push(z + ' Zeilen: ' + fx.textContent); } if(!t.dataset.tiph) out.push('ohne Tooltip'); const n = T()[i + 1]; if(n && q(n).top < r.bottom + 2) out.push('ueberlappt: ' + t.textContent);
    if(r.right > box.right - 6 * Z || r.left < box.left + 6 * Z) out.push('ragt aus dem Beutel'); const nw = t.querySelector('.gxt-new'), nb = document.createRange(); nb.selectNodeContents(t.querySelector('.gxt-t b')); if(nw){ const a = q(nw), c = q(nb); if(a.left < c.right && a.bottom > c.top + 3 * Z) out.push('NEW verdeckt den Namen'); } const sv = q(t.querySelector('svg')), rows = [...t.querySelectorAll('.gxt-t>*')];
    rows.forEach((e, k) => { const a = document.createRange(); a.selectNodeContents(e); const c = q(a); if(c.right > r.right - 3 * Z || c.bottom > r.bottom - 2 * Z || (k < 2 && c.left < sv.right) || (k >= 2 && c.top < sv.bottom - 1)) out.push('Text ragt heraus: ' + e.textContent); if(rows[k + 1] && q(rows[k + 1]).top < q(e).bottom - .6) out.push('Zeilen ueberlappen: ' + e.textContent); }); });
  const bar = document.querySelector('#gemScreen .gx-bag .hsbar, #gemScreen .hsbar'); const cards = [...document.querySelectorAll('#gsDeck .gs-wrap')].map(e => Math.round(q(e).top)), row = cards.filter(y => y === cards[0]).length; if(row !== 5) out.push(row + ' Karten pro Reihe');
  const pos = () => T().map(t => [q(t).top, q(t).height].map(v => v.toFixed(1)).join()).join('|'), sc = bag.scrollHeight > bag.clientHeight + 4; let jump = 0;
  for(const at of [0, .5, 1]){ bag.scrollTop = at * (bag.scrollHeight - bag.clientHeight); await w(120); const b = q(bag), k = T().findIndex(t => q(t).top >= b.top && q(t).bottom <= b.bottom && !t.classList.contains('sel')); if(k < 0) continue; const p0 = pos(); T()[k].click(); for(let i = 0; i < 14; i++){ await new Promise(requestAnimationFrame); if(pos() !== p0) jump++; } }
  if(jump) out.push('Liste springt beim Auswaehlen: ' + jump); bag.scrollTop = 0; await w(100); return {n:T().length, scroll:sc, out:[...new Set(out)]}; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
        async def one(sz):
            w, h = map(int, sz.split('x')); pg = await b.new_page(viewport={'width':w, 'height':h}); pg.on('pageerror', lambda e: bad.append(sz + ' ' + str(e)[:200]))
            await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))")
            await pg.goto('file://' + GAME); await pg.wait_for_timeout(3000); await pg.evaluate("dispatch({t:'start', seed:21, roles:{knight:'host'}, party:['knight'], mode:'solo', specs:{knight:'gladiator'}})"); await pg.wait_for_function("S.heroes && S.heroes.knight && S.heroes.knight.gems", timeout=15000); await pg.wait_for_timeout(2500); await pg.evaluate(START)
            alle = await pg.evaluate("Object.keys(GEM_TYPES).flatMap(k => { const t = GEM_TYPES[k], a = Math.max(1, t.minTier || 1), z = t.maxTier || (t.prism ? 6 : 5); return Array.from({length:z - a + 1}, (_, i) => [k, a + i]); })")
            runen = await pg.evaluate("typeof RUNE_TYPES === 'undefined' ? [] : Object.keys(RUNE_TYPES).map(k => [k, 3, {rune:true}])")
            sets = {'freund':[['finalegem',3],['radius',3],['finalegem',3],['poison',2],['burn',2],['wardinggem',2],['bolstergem',1]], 'wenig':[['damage',1]], 'fleeting':[['damage',2,{'fleeting':True}],['poison',6],['burn',6,{'fleeting':True}]], 'alle':alle, 'runen':runen}
            for n, l in sets.items():
                l = [q for q in l if q[0] in {a[0] for a in alle + runen}]
                if not l: continue
                await pg.evaluate(OPEN, l); r = await pg.evaluate(CHECK); print(sz, n, r['n'], 'Steine, Leiste', r['scroll'], 'ok' if not r['out'] else 'FEHLER')
                bad.extend(f'{sz} {n}: {x}' for x in r['out'])
                if n in ('freund', 'fleeting'):
                    await pg.hover('#gsBag .gxt:nth-child(2)'); await pg.wait_for_timeout(500)
                    o = await pg.evaluate("() => { const t = document.getElementById('tip'), r = t.getBoundingClientRect(), b = document.querySelector('.gx-bag').getBoundingClientRect(); return [t.classList.contains('show'), r.left >= b.right, r.right <= innerWidth && r.bottom <= innerHeight, t.textContent.length > 40]; }")
                    if o != [True] * 4: bad.append(f'{sz} {n}: Tooltip {o}')
                    if OUT: await pg.screenshot(path=f'{OUT}/gem_{n}_tip_{sz}.png')
                if OUT: await pg.mouse.move(5, 5); await pg.screenshot(path=f'{OUT}/gem_{n}_{sz}.png')
        await asyncio.gather(*map(one, SZ)); await b.close()
    print('\n'.join('FAIL ' + x for x in bad[:25]) or 'gembeutel ok'); sys.exit(bool(bad))
asyncio.run(main())
