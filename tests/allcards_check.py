#!/usr/bin/env python3
"""Alle Karten (CARDS) in 4 Varianten (normal, Upgrade, Foil, Foil+Upgrade) im Testkampf spielen und echte Wirkung messen.
Aufruf: python3 tests/allcards_check.py [char ...]   (ohne Argument: alle Klassen); ACKEYS=k1,k2 ACOUT=/tmp/x: nur diese Karten
Ausgabe: /tmp/allcards/raw_<char>_<spec>.jsonl (Rohdaten, eine Zeile je Karte), Auswertung: tests/allcards_analyze.py
Nur ein Browser gleichzeitig. Energie nie über 10."""
import asyncio, sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
JS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'allcards_check.js'), encoding='utf8').read()
OUT = os.environ.get('ACOUT', '/tmp/allcards'); os.makedirs(OUT, exist_ok=True)
ONLYK = set(filter(None, os.environ.get('ACKEYS', '').split(',')))     # nur diese Karten (Nachpruefung nach einer Korrektur)
async def setup(p, char, spec, seed=21):
    b, pg, errs = await r40.boot(p, party=[char], seed=seed, specs={char: spec})
    await pg.add_script_tag(content='(()=>{' + JS + '})()')
    return b, pg, errs
async def main():
    only = sys.argv[1:]
    async with async_playwright() as p:
        b, pg, errs = await setup(p, 'knight', 'templar')
        plan = await pg.evaluate("""() => { const o = []; for(const ch of Object.keys(SPECS)) for(const s of SPECS[ch]) o.push([ch, s.id]); return o; }""")
        allk = await pg.evaluate("Object.keys(CARDS).filter(k => !k.startsWith('__')).map(k => [k, CARDS[k].char || '', CARDS[k].spec || '', !!(CARDS[k].curse || CARDS[k].type === 'curse')])")
        await b.close()
        seen = set(); t0 = time.time(); stat = {'cards': 0, 'timeouts': 0, 'errs': 0}
        for ch in dict.fromkeys(c for c, _ in plan):
            if only and ch not in only: continue
            specs = [s for c, s in plan if c == ch]
            for si, sp in enumerate(specs):
                keys = [k for k, c, s, cu in allk if not cu and k not in seen and c == ch and (s == sp or (not s and si == 0)) and (not ONLYK or k in ONLYK)]
                if si == 0 and ch == plan[0][0]: keys += [k for k, c, s, cu in allk if not cu and not c and k not in seen and (not ONLYK or k in ONLYK)]     # Karten ohne Klasse beim ersten Helden
                if not keys: continue
                b, pg, errs = await setup(p, ch, sp)
                base = await pg.evaluate("__acBase()")
                f = open(f'{OUT}/raw_{ch}_{sp}.jsonl', 'w', encoding='utf8')
                f.write(json.dumps({'base': base, 'spec': await pg.evaluate("__acSpecInfo()"), 'sn': await pg.evaluate("__acStatusNames()")}) + '\n')
                for k in keys:
                    seen.add(k)
                    row = {'k': k, 'ch': ch, 'spec': sp, 'static': await pg.evaluate("k => __acStatic(k)", k), 'play': []}
                    for v in range(4):
                        try: r = await pg.evaluate("([k,v]) => __acPlay(k, v)", [k, v])
                        except Exception as e: r = {'k': k, 'v': v, 'err': 'PW ' + str(e)[:200], 'crash': True}
                        row['play'].append(r)
                        if r.get('timeout') or r.get('crash'):
                            stat['timeouts'] += 1
                            try: await b.close()
                            except Exception: pass
                            b, pg, errs = await setup(p, ch, sp); break
                    row['pageerrs'] = errs[:]; errs.clear()
                    f.write(json.dumps(row, ensure_ascii=False) + '\n'); f.flush(); stat['cards'] += 1
                f.close(); await b.close()
                print(ch, sp, len(keys), 'Karten', f'{time.time()-t0:.0f}s', stat, flush=True)
asyncio.run(main())
