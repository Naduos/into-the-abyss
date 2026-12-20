"""Value-Gem auf Karten mit eigenem Code (valcards.js): Sockel erlaubt, Anzeige (Text) und reale Wirkung im Kampf, vorher/nachher.
Aufruf: GAME_URL=file:///tmp/cwx/g.html python3 tests/valcards_t.py  (private Kopie der gebauten HTML)"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chain'))
from cwlib import *
from cwj import HELP
R = []
def rec(n, ok, d=''):
    R.append((n, bool(ok), str(d))); print(('PASS ' if ok else 'FAIL ') + n, '' if ok else str(d)[:400])
GV = [{'type': 'damage', 'tier': 2, 'id': 77}]
# pro Karte: JS, das vorbereitet, die Karte spielt und eine Zahl liefert (reale Wirkung)
RUN = r"""async ([hid, key, gems, setup, meas]) => { T.clean(); const h = S.heroes[hid]; for(const u of heroList()){ u.maxHp = 200; u.hp = 20; u.block = 0; u.dead = false; }
  const c = T.put(hid, key, {gems}); eval(setup); const before = eval(meas);
  await T.play(hid, c, (CARDS[key].allyTarget || CARDS[key].selfOnly || !CARDS[key].spec) ? (CARDS[key].allyTarget ? 'knight' : undefined) : undefined);
  for(let i = 0; i < 40 && busy(); i++) await sleep(40);
  return {d:eval(meas) - before, txt:cardDesc({...c}).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '), cls:(cardDesc({...c}).match(/class="up"/g) || []).length}; }"""
SUM_HP = "heroList().reduce((a, u) => a + u.hp, 0)"
SUM_BLK = "heroList().reduce((a, u) => a + u.block, 0)"
CASES = [  # (Held, Spec, Karte, setup, Messung)
 ('singer', 'melody', 'sgsonata', "", SUM_HP),
 ('singer', 'melody', 'sgreverb', "", SUM_HP),
 ('singer', 'melody', 'sgrequiem', "delete S.heroes.knight.status.sgReqT", "(S.heroes.knight.status.sgReqT||0)"),
 ('singer', 'popidol', 'sgmeetgreet', "sgS(h).cheer = 5", SUM_HP),
 ('singer', 'dissrapper', 'sgroast', "", SUM_BLK),
 ('eldritch', 'tidecaller', 'deeptribute', "summonServant(h, Object.keys(SERVANTS)[0])", SUM_BLK),
 ('eldritch', 'tidecaller', 'tidaloffering', "summonServant(h, Object.keys(SERVANTS)[0])", SUM_BLK),
 ('eldritch', 'dreamweaver', 'c3_dreamcatcher', "", "(h.status.c3dcatch||0)"),
 ('mage', 'druid', 'c3_whitehart', "", "(h.status.whiteHart||0)"),
 ('brawler', 'knockout', 'planahead', "", "(S.pendingFx||[]).filter(f => f.kind === 'heal').reduce((a, f) => a + f.n, 0)"),
 ('soulbinder', 'chainweaver', 'cw_heartofnetwork', "", "(h.status.cwHeart||0)"),
]
async def main():
    async with async_playwright() as p:
        for hid, spec, key, setup, meas in [x for x in CASES if not os.environ.get('ONLY') or x[2] in os.environ['ONLY'].split(',')]:
            party = [hid] + [x for x in ('knight', 'mage', 'ranger') if x != hid][:2]
            b, pg, errs = await boot(p, tuple(party), 21, extra={hid: spec}); await pg.evaluate(HELP)
            try:
                sock = await pg.evaluate("([k]) => canSocket(newCard(k), {type:'damage', tier:2})", [key])
                rec(f'{key}: Value-Sockel erlaubt', sock == '', sock)
                a = await pg.evaluate(RUN, [hid, key, [], setup, meas]); g = await pg.evaluate(RUN, [hid, key, GV, setup, meas])
                rec(f'{key}: reale Wirkung vorher/nachher ({a["d"]} -> {g["d"]})', g['d'] > a['d'], [a, g])
                rec(f'{key}: Anzeige gruen', g['cls'] > a['cls'], [a['txt'], g['txt']])
                for up, foil in [(1, 0), (0, 1), (1, 1)]:
                    t = await pg.evaluate("([k, up, foil]) => { const c = {...newCard(k), upgraded:!!up, foil:!!foil}; const a = JSON.stringify(stats(c)), b = JSON.stringify(stats({...c, gems:[{type:'damage', tier:2, id:5}]})); return a !== b; }", [key, up, foil])
                    rec(f'{key}: Wert steigt (Upgrade={up}, Foil={foil})', t)
            except Exception as e:
                rec(f'{key}: Fehler', False, e)
            await b.close()
    bad = [n for n, ok, d in R if not ok]; print('FAILED' if bad else 'ALL OK', len(bad)); raise SystemExit(1 if bad else 0)
asyncio.run(main())
