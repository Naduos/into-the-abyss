# Regression (20.12.): Celestial im Wrath, HANDKARTE (renderHand mit stats-Zwischenspeicher perf1220) zeigt den Wrath-Wert,
# Text == cardDesc == echter Schaden. Solo und 4 Helden (2 eigene), ohne/mit Meta-Talent MCR (+60 %).
# Aufruf: GAME=/tmp/x/g.html python3 tests/celwrath_hand_t.py [bild.png]   (nie auf src/game.html)
import asyncio, sys, re, json
sys.path.insert(0, '/home/claude/dev/tests'); import ach_lib as A
KEYS = ['sacredflame', 'holyspark', 'celmend', 'wrathheaven', 'divineinterv']
JS = r"""async ([party, specs, meta, keys]) => {
  await TT.boot(party, {specs, seed:5}); await TT.fight('normal'); await TT.idle();
  S.meta = meta ? {mage:['MCR']} : {};
  const h = S.heroes.mage, num = t => { const m = /Deal (\d+) damage/.exec(t); return m ? +m[1] : null; };
  const strip = s => String(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), R = [];
  for(const k of keys){
    h.m2.wrath = 1; h.m2.heals = 0; h.energy = 10; h.hand = h.hand.filter(c => !keys.includes(c.key)); const c = newCard(k); h.hand.push(c);
    S.active = h.id; S.selected = null; document.getElementById('hand')._sig = null; renderHand();
    const el = [...document.querySelectorAll('#hand .card')].find(e => e._card === c), hand = el ? strip(el.querySelector('.cdesc').innerHTML) : '';
    const desc = strip(cardDesc(c));
    const e = S.enemies.find(x => !x.dead); e.hp = e.maxHp = 500; e.block = 0; e.status = {}; h.status = {}; const hp0 = e.hp, crit = /Crit in Wrath/.test(desc);
    dispatch({t:'play', h:h.id, card:c.id, target:e.id}); await TT.idle();
    R.push({k, hand, desc, nh:num(hand), nd:num(desc), dealt:crit ? (hp0 - e.hp) / 2 : hp0 - e.hp, ename:e.name, pas:JSON.stringify(e.passive || {}), wr:!!h.m2.wrath}); }
  return R; }"""
async def main():
    p, b, pg, errs = await A.launch(); bad = []
    for party, specs, own in [(['mage'], ['celestial'], 'solo'), (['mage', 'singer', 'ranger', 'brawler'], ['celestial', 'melody', 'deadeye', 'knockout'], '4 Helden')]:
        for meta in (0, 1):
            await pg.goto('file://' + A.GAME); await pg.wait_for_timeout(1000)
            await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js'); await pg.evaluate(A.JS)
            r = await pg.evaluate(JS, [party, specs, meta, KEYS])
            for x in r:
                ok = x['nh'] is not None and x['nh'] == x['nd'] and x['nh'] == x['dealt'] and 'additional damage' not in x['hand']
                print(('OK  ' if ok else 'FAIL'), own, 'MCR' if meta else '-  ', x['k'], 'Hand', x['nh'], 'Desc', x['nd'], 'echt', x['dealt'], '|', x['hand'][:60], x['ename'], x['pas'][:60])
                if not ok: bad.append(x)
    if len(sys.argv) > 1:
        await pg.evaluate("""() => { const h = S.heroes.mage; h.m2.wrath = 1; h.energy = 5; const c = newCard('sacredflame'); h.hand.push(c); S.active = h.id; document.getElementById('hand')._sig = null; renderHand(); heroList().forEach(updateUnit); }""")
        await pg.wait_for_timeout(600); await pg.locator('#hand .card').last.hover(); await pg.wait_for_timeout(700); await pg.screenshot(path=sys.argv[1])
    print('Fehler:', len(bad), errs[:3]); await b.close(); await p.stop(); sys.exit(1 if bad or errs else 0)
asyncio.run(main())
