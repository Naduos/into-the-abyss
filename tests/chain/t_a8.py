import asyncio, json, re
from cwlib import *
from cwj import HELP
R = []
def rec(n, ok, d=''):
    R.append((n, bool(ok), str(d)[:300])); print(('PASS ' if ok else 'FAIL ') + n, '' if ok else str(d)[:300])
async def main():
    # Alter Code entfernt?
    src = open('/tmp/cwx/g.html', encoding='utf8').read()
    old = ['soulLinkTrigger', 'linkPartner', 'activeLinks', 'SURGE_MULT', 'perLinkBlock', 'resonateAll', 'LINK_HUES', 'showLinkGhost', 'S.links', 'c.resonant', 'linkResonant', 'tethergem']
    found = {k: src.count(k) for k in old if src.count(k)}
    rec('Alter Link-Code im gebauten Spiel nicht mehr vorhanden', not found, found)
    async with async_playwright() as p:
        b, pg, errs = await boot(p); await pg.evaluate(HELP)
        r = await pg.evaluate("""async () => { T.clean(); for(const h of heroList()) h.turnDone = false; const sb = S.heroes.soulbinder;
          const u1 = T.put('soulbinder', 'cw_perfectunion', {gems:[{type:'echogem', tier:4, id:1}]}), u2 = T.put('soulbinder', 'cw_perfectunion'), x = T.put('knight', 'sb_soullash'), y = T.put('mage', 'sb_soullash'), z = T.put('ranger', 'sb_soullash');
          await T.play('soulbinder', u1, undefined, {cwp:[x.id, y.id]}); const n1 = Object.keys(S.sb.edges).length, man1 = Object.values(S.sb.edges).filter(e => e.src === 'manual').length;
          const why = cwPickCheck(sb, u2, 'union', [y.id, z.id]); await T.play('soulbinder', u2, undefined, {cwp:[y.id, z.id]});
          const man2 = Object.values(S.sb.edges).filter(e => e.src === 'manual').length; return {n1, man1, why, man2, pct:Object.values(S.sb.edges)[0].pct}; }""")
        rec('A8: Perfect Union (mit Echo-Gem) erzeugt genau 1 manuelle Kante, zweites Mal gesperrt (1 je Runde und Weber)', r['man1'] == 1 and r['man2'] == 1 and r['pct'] == 75, r)
        r = await pg.evaluate("""async () => { T.clean(); for(const h of heroList()) h.turnDone = false; const sb = S.heroes.soulbinder; const n = T.put('soulbinder', 'cw_threadneedle'), x = T.put('knight', 'sb_soullash'), y = T.put('mage', 'sb_soullash'); T.edge(y, x); S.sb.edges.E1.state = 'primed'; S.sb.edges.E1.res = [x.id];
          const c0 = stats(x).cost; await T.play('soulbinder', n, undefined, {cwp:[x.id]}); return {c0, c1:stats(x).cost}; }""")
        rec('Thread the Needle: Resonating-Karte kostet 1 weniger', r['c1'] == r['c0'] - 1, r)
        # Pick mit ungueltiger Karte: vor Energieabzug verworfen
        r = await pg.evaluate("""async () => { T.clean(); for(const h of heroList()) h.turnDone = false; const sb = S.heroes.soulbinder; const pl = T.put('soulbinder', 'cw_pluckthread'), x = T.put('knight', 'sb_soullash'); sb.energy = 3; const e0 = sb.energy;
          await dispatch({t:'play', h:'soulbinder', card:pl.id, opt:'off', cwp:[x.id]}); for(let i=0;i<60&&busy();i++) await sleep(40); return {e0, e1:sb.energy, inHand:sb.hand.includes(pl)}; }""")
        rec('Pluck mit ungueltiger Wahl: Karte bleibt, keine Energie weg', r['e1'] == r['e0'] and r['inHand'], r)
        json.dump(R, open('/tmp/chainweaver/t_a8.json', 'w'), indent=1); await b.close()
asyncio.run(main())
