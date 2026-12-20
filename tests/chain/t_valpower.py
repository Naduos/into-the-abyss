"""Value-/Protection-Gem auf Block-Powers der Tabellen-Karten (Steady Weave u. a.): Sockel erlaubt, Wert steigt, Wirkung im Kampf."""
import asyncio
from cwlib import *
from cwj import HELP
R = []
def rec(n, ok, d=''):
    R.append((n, bool(ok), str(d)[:300])); print(('PASS ' if ok else 'FAIL ') + n, '' if ok else str(d)[:300])
async def main():
    async with async_playwright() as p:
        b, pg, errs = await boot(p); await pg.evaluate(HELP)
        r = await pg.evaluate("""() => { const o = {}; for(const k of ['cw_steadyweave', 'cw_livingweave', 'cw_guardiannetwork', 'sb_sharedinsight']){ const c = newCard(k); o[k] = canSocket(c, {type:'damage', tier:2}); } return o; }""")
        rec('Value-Gem auf Block-Powers einsetzbar', all(v == '' for v in r.values()), r)
        r = await pg.evaluate("""() => { const c = newCard('cw_steadyweave'), o = {}; for(const [up, foil] of [[0,0],[1,0],[0,1],[1,1]]){ const x = {...c, upgraded:!!up, foil:!!foil, gems:[]}, y = {...x, gems:[{type:'damage', tier:2, id:1}]}; o[up + '' + foil] = [cardDesc(x).match(/gains (?:<[^>]*>)*\\s*(\\d+)/), cardDesc(y).match(/gains (?:<[^>]*>)*\\s*(\\d+)/)].map(m => m && +m[1]); } return o; }""")
        rec('Anzeige: Wert +2 in allen 4 Varianten', all(v[0] and v[1] == v[0] + 2 for v in r.values()), r)
        async def run(gems):
            return await pg.evaluate("""async (gems) => { T.clean(); const sb = S.heroes.soulbinder; const a = T.put('soulbinder', 'cw_steadyweave', {gems}), c = T.put('soulbinder', 'sb_soullash'), d = T.put('soulbinder', 'sb_soullash');
              await T.play('soulbinder', a); T.edge(c, d); sb.block = 0; await T.play('soulbinder', c); await T.play('soulbinder', d); return {block:sb.block, buff:sb.status.cwSteady}; }""", gems)
        r0 = await run([]); r1 = await run([{'type': 'damage', 'tier': 2, 'id': 1}])
        rec('Kampf: Block je Soulbind vorher/nachher (+2)', r1['buff'] == r0['buff'] + 2, [r0, r1])
        await b.close()
    bad = [n for n, ok, d in R if not ok]; print('FAILED' if bad else 'ALL OK'); raise SystemExit(1 if bad else 0)
asyncio.run(main())
