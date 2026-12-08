# Regressionstest 08.12.: Run-Zustaende (S.totems, Embrace, Hydrated, Golem, Djinn, Abyss-Curse …) duerfen nicht in den naechsten Run haengen.
# Echter Weg: Run 1 ueber Heldenwahl (#hsStart), Zustaende wie nach den Events setzen, Niederlage, "New Run", Heldenwahl, #hsStart -> pruefen.
# Aufruf: GAME=/tmp/x/g.html python3 tests/runreset_t.py
import asyncio, os, sys, json
sys.path.insert(0, '/home/claude/dev/tests')
from ach_lib import launch
KEYS = ['totems', 'embraced', 'hydrated', 'markedForest', 'stagBlessing', 'allyGolem', 'bossHp', 'swift', 'swiftVuln', 'protect', 'djinnFire',
        'scoutLeft', 'mapThree', 'forcedElite', 'hiredBlades', 'dmCurse', 'efUp', 'c30Perm']
START = """async () => { HSEL.team = {knight:SPECS.knight[0].id, ranger:SPECS.ranger[0].id}; HSEL.starting = false; showSoloSelect(); await sleep(300);
  document.querySelector('#hsStart').click(); for(let i = 0; i < 300 && !['map','hero'].includes(S.phase); i++){ const a = botStep(0); if(a && !busy()) botApply(a); await sleep(50); } return S.phase; }"""
async def main():
    p, b, pg, errs = await launch(); ok = True
    print('run1', await pg.evaluate(START))
    await pg.evaluate("""() => { S.totems = ['wolf', 'bear']; S.embraced = 'knight'; S.hydrated = 2; S.markedForest = 3; S.stagBlessing = 0;
      S.allyGolem = {tier:1, owner:'knight', fights:3, hp:40, maxHp:40}; S.bossHp = .2; S.swift = 0; S.swiftVuln = 4; S.protect = 5; S.djinnFire = {n:2, burn:5};
      S.scoutLeft = 3; S.mapThree = 3; S.forcedElite = true; S.hiredBlades = true; S.dmCurse = 1; S.efUp = {knight:2}; S.c30Perm = {knight:1}; }""")
    await pg.evaluate("TT.loseRun()"); await pg.wait_for_timeout(3500)
    await pg.evaluate("() => { const b = document.querySelector('#ovBtn'); if(b) b.click(); else restartRun(); }"); await pg.wait_for_timeout(800)
    print('run2', await pg.evaluate(START))
    left = await pg.evaluate("ks => ks.filter(k => S[k] !== undefined && S[k] !== null && S[k] !== 0 && S[k] !== false && !(Array.isArray(S[k]) && !S[k].length))", KEYS)
    print('stale after new run:', left or 'none'); ok &= not left
    # Totem-Anzeige am Helden darf im neuen Run nicht erscheinen
    tot = await pg.evaluate("document.querySelectorAll('#playerSide .totems *').length"); print('totem icons:', tot); ok &= tot == 0
    # Abyss Curse (Hard-Modifier) wirkt auch im zweiten Run: Hex im Deck
    if await pg.evaluate("typeof DIFF_MODS !== 'undefined' && !!DIFF_MODS.abyssCurse"):
        await pg.evaluate("S.dmCurse = 1")
        await pg.evaluate("""() => dispatch({t:'start', seed:5, roles:{knight:'host'}, party:['knight'], specs:{knight:SPECS.knight[0].id}, mode:'solo', difficulty:'hard', diffMods:['abyssCurse'], dm:diffScoreMult('hard', ['abyssCurse'])})""")
        await pg.wait_for_timeout(1500)
        hx = await pg.evaluate("S.heroes.knight.deck.filter(c => c.key === 'hex').length"); print('abyss curse hex in run 2:', hx); ok &= hx >= 1
    # Upgrade-Vorschau stapelt nicht (Knoten + Escape-Listener)
    n = await pg.evaluate("() => { const c = S.heroes.knight.deck[0]; for(let i = 0; i < 3; i++) showUpgradePreview(c, () => {}); return document.querySelectorAll('#upPreview').length; }")
    print('upgrade previews after 3 opens:', n); ok &= n == 1
    print('errors:', errs[:3]); ok &= not errs
    print('OK' if ok else 'FAIL'); await b.close(); await p.stop()
asyncio.run(main())
