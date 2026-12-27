"""27.12.: Karte mit und ohne Zwischenspeicher (ev2/c30/sparsam.js) muss in ALLEN Kombinationen gleich aussehen: jede Poolkarte x jeder Edelstein-Typ (Stufe 4 und 6) x Variante, Celestial zusaetzlich im Wrath.
Fund damals: Wrath-Schaden und Gamble-Spannen fehlten, weil stats() unter globalen Schaltern andere Werte liefert.
GAME=/pfad/g.html python3 tests/speicher_text_t.py [0/3 [subklasse,...]]   (Teil)"""
import asyncio, sys, re
sys.path.insert(0, '/home/claude/dev/tests'); import ach_lib as A
JS = r"""async ([cls, spec, teil, n]) => { const oth = cls === 'knight' ? 'mage' : 'knight'; await TT.boot([cls, oth], {specs:[spec, SPECS[oth][0].id], seed:7}); await TT.fight('normal'); await TT.idle(); const h = S.heroes[cls]; h.energy = 10; S.active = h.id;
  const G = Object.keys(GEM_TYPES), pool = cardPool(h.id, h.spec).filter(k => CARDS[k]), bad = []; let z = 0, i = 0; const norm = x => svgSig(x).replace(/ data-uq="\d+"/g, '').replace(/--[a-z]+: *[^;"]*;?/g, '').replace(/animation-delay: *[^;"]*;?/g, '');
  const modi = spec === 'celestial' ? [0, 1] : [0];
  for(const w of modi){ if(h.m2) h.m2.wrath = w; for(const k of pool) for(const g of [null, ...G]){ if(i++ % n !== teil) continue; const v = (i / n | 0) % 4, c = newCard(k); c.upgraded = !!(v & 1); c.foil = !!(v & 2); c.gems = g ? [{type:g, tier:i % 2 ? 6 : 4}] : []; h.hand = [c];
      const f = () => { try { const e = makeCard(c), q = e.querySelector('.cdesc'); return norm((q ? q.innerHTML : e.innerHTML) + '|' + cardKeywords(c, cardDesc(c)).map(x => x && x[1] + String(x[2])).join()); } catch(e){ return 'FEHLER ' + e.message; } };
      SPARSAM.on = true; const a = f(); SPARSAM.on = false; const b = f(); SPARSAM.on = true; z++; if(a !== b){ let j = 0; while(a[j] === b[j]) j++; bad.push(k + ' ' + (g || '-') + ' v' + v + (w ? ' wrath' : '') + ' :: ' + a.slice(Math.max(0, j - 40), j + 50) + ' || ' + b.slice(Math.max(0, j - 40), j + 50)); } if(z % 40 === 0) await new Promise(r => setTimeout(r, 0)); } }
  return [z, bad]; }"""
async def main():
    t, n = map(int, (sys.argv[1] if len(sys.argv) > 1 else '0/1').split('/')); p, b, pg, errs = await A.launch(); await pg.goto('file://' + A.GAME); await pg.wait_for_timeout(900)
    L = await pg.evaluate("Object.entries(SPECS).flatMap(([k, v]) => v.map(s => [k, s.id]))"); tot = 0; bad = []; nur = sys.argv[2].split(',') if len(sys.argv) > 2 else None; L = [x for x in L if not nur or x[1] in nur]
    for cls, spec in L:
        await pg.goto('file://' + A.GAME); await pg.wait_for_timeout(700); await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js'); await pg.evaluate(A.JS)
        z, x = await pg.evaluate(JS, [cls, spec, t, n]); tot += z; bad += [spec + ' ' + y for y in x]; print('FAIL' if x else 'OK  ', spec, z, len(x), flush=True); [print('    ', y[:260]) for y in x[:3]]
    print('ERGEBNIS', 'FAIL' if bad else 'alles ok', tot, 'Karten', len(bad), 'Abweichungen'); await b.close(); await p.stop(); sys.exit(1 if bad else 0)
asyncio.run(main())
