"""Regressionstest 12.12. (Stage Presence): Stufen-Buffs mit Gem-Wert wirken wie im Text angezeigt.
Spielt im echten Kampf Stage Presence, Chart Topper, Prismatic Stage, Superstar, Golden Empire, Lady Luck,
Infinite Circuit, Storm Engine, Avatar of Rage (N/U/F/FU x alle sockelbaren Gems, Stufe 3/6) und misst die
nachgelagerte Wirkung (Star Power bei 14 Cheer, Cheer pro Zug, Spotlight-Plaetze, Encore-Kosten, Gold, Wuerfel, Treffer, Schwellen).
Nutzung: python3 tests/lvgem_t.py [game.html]   (Opener = bedingter +15 %-Bonus, Cuts = 3 Kopien: nicht gewertet)"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv) > 1: os.environ['GAME_URL'] = 'file://' + os.path.abspath(sys.argv[1])
import r40
from playwright.async_api import async_playwright
JS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lvgem_t.js')).read()
GROUPS = [(['singer', 'knight', 'mage', 'assassin'], {'singer':'popidol', 'knight':'templar', 'mage':'elemental', 'assassin':'thief'}, 'singer', ['sgstagepres', 'sgcharttopper', 'sgprismatic', 'sgsuperstar']),
          (['assassin', 'knight'], {'assassin':'thief', 'knight':'templar'}, 'assassin', ['goldenempire', 'th2_ladyluck']),
          (['mage', 'knight'], {'mage':'elemental', 'knight':'templar'}, 'mage', ['infcircuit', 'stormengine']),
          (['knight', 'mage'], {'knight':'barbarian', 'mage':'elemental'}, 'knight', ['avatarrage'])]
async def main():
    bad = n = 0
    async with async_playwright() as p:
        for party, specs, ch, keys in GROUPS:
            b, pg, errs = await r40.boot(p, party=party, seed=21, specs=specs)
            rows = await pg.evaluate(JS, {'char':ch, 'keys':keys}); await b.close()
            for r in rows:
                if r['v'].startswith('stack') or r.get('ok') == 'cuts' or 'opener' in r.get('gem', '') or 'bleedgem' in r.get('gem', ''): continue
                n += 1
                if r.get('ok') is not True: bad += 1; print('FAIL', json.dumps(r)[:300])
    print(f'lvgem: {n} Messungen, {bad} Abweichungen'); sys.exit(1 if bad else 0)
asyncio.run(main())
