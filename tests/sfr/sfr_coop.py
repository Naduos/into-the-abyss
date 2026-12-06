"""Soulforger Koop: Host = Soulforger, Gast = Thornwarden. Gegenstaende an Mitspieler, Durability, Soul Interception/Guardian; stateHash Host = Gast.
Aufruf: GAME=/pfad/game.html python3 tests/sfr/sfr_coop.py [guest]"""
import asyncio, sys, json
sys.path.insert(0, '/home/claude/dev/tests/sfr')
from coop_harness import *
R = []
def rec(n, ok, info=''): R.append((n, bool(ok), str(info))); print(('PASS ' if ok else 'FAIL ') + n, '|', info, flush=True)
async def main():
    G = len(sys.argv) > 1 and sys.argv[1] == 'guest'   # 'guest': Soulforger gehoert dem Gast
    c = Coop(); c.guestHeroes = ['soulbinder'] if G else ['knight']
    await c.start(['soulbinder', 'knight'], {'soulbinder': 'soulforger', 'knight': 'templar'}, ['knight'] if G else ['soulbinder'], c.guestHeroes, seed=21)
    ok = await c.hashes('Start'); rec('Koop-Start: stateHash Host = Gast', ok)
    for k in ['soul_interception', 'guardian_of_souls', 'legendary_forge', 'personal_commission', 'enduring_forge', 'emergency_forge']:
        await c.act('soulbinder', {'t': 'tgive', 'key': k}, 300)
    await c.H.evaluate("S.heroes.soulbinder.energy=10")  # nur Testenergie; wird auf beiden per Host-Aktion gespiegelt? -> unten per Hash geprueft
    await c.H.evaluate("S.heroes.soulbinder.energy=S.heroes.soulbinder.energy"); await c.settle(500)
    ids = await c.H.evaluate("Object.fromEntries(S.heroes.soulbinder.hand.map(x=>[x.key,x.id]))")
    def hand(pg): return pg.evaluate("S.heroes.soulbinder.hand.map(x=>x.key).sort().join(',')")
    rec('Gast sieht dieselbe Soulforger-Hand', await hand(c.H) == await hand(c.G), await hand(c.G))
    # Gegenstaende an Mitspieler: Forge Ward auf den Gast-Helden
    fw = await c.H.evaluate("(S.heroes.soulbinder.hand.find(x=>x.key==='sf_forgeward')||{}).id")
    await c.act('soulbinder', {'t': 'play', 'card': fw, 'target': 'knight'}, 1000)
    g1 = await c.G.evaluate("S.heroes.knight.hand.filter(x=>x.key==='spirit_ward').length"); h1 = await c.H.evaluate("S.heroes.knight.hand.filter(x=>x.key==='spirit_ward').length")
    rec('Geschmiedete Spirit Ward erscheint beim Gast-Helden (Host und Gast gleich)', g1 >= 1 and g1 == h1, [g1, h1]); await c.hashes('nach Forge Ward')
    # Gast spielt den geschmiedeten Gegenstand selbst
    wid = await c.G.evaluate("(S.heroes.knight.hand.find(x=>x.key==='spirit_ward')||{}).id")
    b0 = await c.H.evaluate("S.heroes.knight.block")
    await c.act('knight', {'t': 'play', 'card': wid, 'target': 'knight'}, 1000)
    b1 = await c.G.evaluate("S.heroes.knight.block"); b2 = await c.H.evaluate("S.heroes.knight.block")
    rec('Gast spielt Equipment: Block auf beiden Clients gleich', b1 == b2 and b2 > b0, [b0, b1, b2]); await c.hashes('nach Gast-Spielzug')
    # Enduring Forge (Auswahl per opt) auf den Gast, Soul Interception auf den Gast
    ef = ids['enduring_forge']
    await c.act('soulbinder', {'t': 'play', 'card': ef, 'target': 'knight', 'opt': 'eternal_armor'}, 1000)
    d = [await p.evaluate("S.heroes.knight.hand.filter(x=>x.durMax).map(x=>x.key+':'+x.dur).join()") for p in (c.H, c.G)]
    rec('Enduring Forge: Gast bekommt Eternal Armor mit Durability, beide gleich', d[0] == d[1] == 'eternal_armor:3', d); await c.hashes('nach Enduring Forge')
    await c.act('soulbinder', {'t': 'play', 'card': ids['soul_interception'], 'target': 'knight'}, 1000)
    r = [await p.evaluate("[S.heroes.knight.status.sfRedir||0, S.heroes.soulbinder.block]") for p in (c.H, c.G)]
    rec('Soul Interception: Umleitung beim Gast-Helden, Block beim Soulforger, beide gleich', r[0] == r[1] and r[0][0] == 1 and r[0][1] > 0, r); await c.hashes('nach Soul Interception')
    await c.act('soulbinder', {'t': 'play', 'card': ids['guardian_of_souls']}, 800)
    # Runden beenden, Durability-Gegenstand kehrt beim Gast zurueck
    for rnd in range(3):
        for hid in ('soulbinder', 'knight'):
            await c.act(hid, {'t': 'end'}, 400)
        for i in range(120):
            if await c.H.evaluate("S.phase==='hero'&&!busy()") and await c.G.evaluate("S.phase==='hero'&&!busy()"): break
            await c.H.wait_for_timeout(250)
        await c.settle(800)
    ok = await c.hashes('nach 3 Runden'); rec('Nach 3 Runden: stateHash Host = Gast', ok)
    d = [await p.evaluate("JSON.stringify([S.heroes.knight.hand.filter(x=>x.durMax).map(x=>x.key+':'+x.dur), Object.keys(S.heroes.soulbinder.status).filter(k=>/^sf/.test(k)).sort(), S.heroes.soulbinder.hp, S.heroes.knight.hp])") for p in (c.H, c.G)]
    rec('Zustand (Durability, sf-Status, HP) auf Host und Gast gleich', d[0] == d[1], d)
    errs = [e for e in c.errs if 'ERR_FAILED' not in e]; rec('Keine JS-Fehler', not errs, errs[:3])
    json.dump(R, open('/tmp/sfr/sfr_coop_%s.json' % ('guest' if G else 'host'), 'w'), indent=1)
    await c.b.close()
asyncio.run(main())
