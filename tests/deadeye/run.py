"""Deadeye-Tests (Archer-Umbau 03.12.). Aufruf auf einer privaten Kopie der Spieldatei:
  GAME_URL=file:///tmp/p1t/g.html python3 tests/deadeye/run.py mech      # Cover/Mark/Fallen/Momentum/Interaktionen, je Gruppe frische Seite
  GAME_URL=... python3 tests/deadeye/run.py audit                         # alle 61 Karten x 4 Varianten: Text gegen gemessene Wirkung -> /tmp/dt_audit.json
  GAME_URL=... python3 tests/deadeye/run.py gems                          # Edelsteine je Karte -> /tmp/dt_gems.json
  GAME_URL=... python3 tests/deadeye/run.py render                        # Kartenbilder /tmp/de_cards_NN.png + Ueberlauf-Check
Ergebnis: Zeilen 'OK/FAIL Bereich | Fall | exp | act'."""
import asyncio, sys, os, json, re, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
import r40
from playwright.async_api import async_playwright
os.environ.setdefault('GAME_URL', 'file:///home/claude/src/game.html')
PARTY = ['knight', 'mage', 'assassin', 'ranger']
GROUPS = [['cover.js'], ['mark.js'], ['traps_momentum.js'], ['interact.js'], ['taunt.js']]   # eine Gruppe = eine frische Seite (Tests toeten Gegner)
async def page(p, speed=8):
    b, pg, errs = await r40.boot(p, PARTY, 21)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.evaluate(f'OPT.speed={speed}'); await pg.evaluate(open(os.path.join(HERE, 'lib.js')).read())
    return b, pg, errs
async def mech():
    bad = 0
    async with async_playwright() as p:
        for g in GROUPS:
            b, pg, errs = await page(p)
            for f in g:
                try: rows = await asyncio.wait_for(pg.evaluate(open(os.path.join(HERE, f)).read()), 600)
                except Exception as e: rows = []; print('EXC', f, str(e)[:200]); bad += 1
                for x in rows:
                    print('OK  ' if x['ok'] else 'FAIL', x['area'], '|', x['name'], '| exp', x['exp'], 'act', x['act'], '|', x['note']); bad += 0 if x['ok'] else 1
            if errs: print('PAGEERRORS', errs[:3]); bad += len(errs)
            await b.close()
    print('FEHLER', bad)
async def audit():
    keys = json.load(open('/tmp/dt/keys.json')) if os.path.exists('/tmp/dt/keys.json') else None
    res = []
    async with async_playwright() as p:
        b, pg, errs = await page(p)
        if keys is None:
            keys = await pg.evaluate("Object.keys(CARDS).filter(k => /^(de_|ar_)/.test(k))")
        await pg.evaluate(open(os.path.join(HERE, 'audit_def.js')).read())
        for k in keys:
            for vl in ['N', 'U', 'F', 'FU']:
                txt = await pg.evaluate("([k,v])=>AU.txt(k,v)", [k, vl])
                for mk in ([0, 20] if any(w in txt for w in ['Mark', 'Crit', 'Detonate', 'Trap', 'Cover']) else [0]):
                    try: r = await asyncio.wait_for(pg.evaluate("([k,v,m])=>AU.one(k,v,m)", [k, vl, mk]), 20)
                    except Exception as e: r = {'k': k, 'v': vl, 'mk': mk, 'err': 'TIMEOUT ' + str(e)[:80]}
                    res.append(r)
        json.dump({'res': res, 'errs': errs}, open('/tmp/dt_audit.json', 'w'), ensure_ascii=False)
        await b.close()
    print('Zeilen', len(res), 'Probleme', sum(1 for r in res if r.get('err') or r.get('busy')))
async def gems():
    async with async_playwright() as p:
        b, pg, errs = await page(p, 12)
        r = await asyncio.wait_for(pg.evaluate(open(os.path.join(HERE, 'gems.js')).read()), 3000)
        json.dump(r, open('/tmp/dt_gems.json', 'w'), ensure_ascii=False); print('Zeilen', len(r), errs[:3]); await b.close()
if __name__ == '__main__':
    asyncio.run({'mech': mech, 'audit': audit, 'gems': gems}[sys.argv[1] if len(sys.argv) > 1 else 'mech']())
