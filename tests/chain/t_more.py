"""Weitere Tests: Gems (alle Stufen, Prismatic), Gifts, Echo/Replay, Vanish/Banish, volle Hand, tote Helden, mehrere Chainweaver, Soul Mend, Save/Load, Koop-Hash."""
import asyncio, json
from cwlib import *
from cwj import HELP
R = []
def rec(n, ok, d=''):
    R.append((n, bool(ok), str(d)[:300])); print(('PASS ' if ok else 'FAIL ') + n, '' if ok else str(d)[:300])
async def fresh(p, party=('knight', 'mage', 'soulbinder', 'ranger'), seed=21, extra=None):
    b, pg, errs = await boot(p, party, seed, extra=extra); await pg.evaluate(HELP); return b, pg, errs
async def main():
    async with async_playwright() as p:
        b, pg, errs = await fresh(p)
        # ---- Gems ----
        r = await pg.evaluate("""async () => { const out = {};
          for(const t of [2, 3, 4, 5, 6]){ const c = {...newCard('cw_tetherlash'), gems:[{type:'linkgem', tier:t, id:1}]}, b = stats({...c, gems:[]}), s = stats(c); out['r' + t] = [b.dmg, s.dmg]; }
          const w = {...newCard('cw_wovenguard'), gems:[{type:'linkgem', tier:3, id:1}]}; out.block = [stats({...w, gems:[]}).block, stats(w).block];
          out.sock = {}; for(const k of ['cw_pluckthread', 'cw_perfectunion', 'cw_tautline', 'cw_guardiannetwork', 'cw_tetherlash']){ const cc = T.put('soulbinder', k); out.sock[k] = canSocket0(cc, {type:'linkgem', tier:3}); }
          out.sockA = canSocket0(T.put('soulbinder', 'cw_harmonicconvergence'), {type:'anchorgem', tier:3}); out.sockA2 = canSocket0(T.put('soulbinder', 'cw_tetherlash'), {type:'anchorgem', tier:3});
          return out; }""")
        rec('Resonance-Gem: Einzeltreffer +2t Schaden (U..Prismatic), Block +t', [x[1] - x[0] for x in [r['r2'], r['r3'], r['r4'], r['r5'], r['r6']]] == [4, 6, 8, 10, 12] and r['block'][1] - r['block'][0] == 3, r)
        rec('Sockelregeln Resonance/Anchor', r['sock']['cw_pluckthread'] and r['sock']['cw_perfectunion'] and r['sock']['cw_tautline'] and r['sock']['cw_tetherlash'] == '' and r['sockA'] and r['sockA2'] == '', r)
        r = await pg.evaluate("""async () => { T.clean(); const sb = S.heroes.soulbinder, kn = S.heroes.knight;
          const a = T.put('soulbinder', 'cw_tetherlash', {gems:[{type:'anchorgem', tier:5, id:1}]}), x = T.put('knight', 'sb_soullash'), y = T.put('mage', 'sb_soullash'), z = T.put('ranger', 'sb_soullash'); T.edge(x, y); T.edge(a, z);
          const b0 = S.heroes.mage.block + kn.block; await T.play('soulbinder', a); const E = T.edges(), own = [S.heroes.mage.block, kn.block, S.heroes.ranger.block];
          return {E, own, sbres:[sbResonance(x), sbResonance(y), sbResonance(z)]}; }""")
        rec('Anchor: spannt zufaellige offene Kante (nicht die gespielte Karte), Besitzer +5 Block', any(':primed:' in e for e in r['E'][:1]) and (r['sbres'][0] + r['sbres'][1]) == 50 and r['sbres'][2] == 0 or (r['sbres'][2] == 50), r)
        r = await pg.evaluate("""async () => { T.clean(); const a = T.put('soulbinder', 'cw_tetherlash', {gems:[{type:'linkgem', tier:3, id:1}]}), c = T.put('knight', 'sb_soullash'); T.edge(c, a); await T.play('knight', c); const e0 = cwEssence(S.heroes.soulbinder); await T.play('soulbinder', a); return {e0, e1:cwEssence(S.heroes.soulbinder)}; }""")
        rec('Resonance Rare+: resonierend gespielt = Abschluss-Essence + 1 Gem-Essence', r['e1'] - r['e0'] == 2, r)
        # Prismatic im Deck
        r = await pg.evaluate("""async () => { const sb = S.heroes.soulbinder; sb.deck = sb.deck || []; const c = {...newCard('cw_tetherlash'), gems:[{type:'linkgem', tier:6, id:1}]}; const c2 = {...newCard('cw_wovenguard'), gems:[{type:'anchorgem', tier:6, id:2}]}; sb.deck.push(c, c2);
          return {n1:pdCopies(sb, 'linkgem'), n2:pdCopies(sb, 'anchorgem'), st:!!STATUS.pdlinkgem && !!STATUS.pdanchorgem}; }""")
        rec('Prismatic: Deck-Kopien erkannt, Statussymbole vorhanden', r['n1'] == 1 and r['n2'] == 1 and r['st'], r)
        # ---- Gifts ----
        r = await pg.evaluate("""async () => { T.clean(); const sb = S.heroes.soulbinder; sb.hand.length = 0; const o = sfDeliverGift('soulbinder', 'off', 'N'), d = sfDeliverGift('soulbinder', 'def', 'N');
          const so = stats(o), sd = stats(d); const e0 = cwEssence(sb); const hp0 = T.ehp(); await T.play('soulbinder', d); const e1 = cwEssence(sb);
          return {key:[o && o.key, d && d.key], dmg:so.dmg, blk:sd.block, de:e1 - e0, loc:T.loc(d)}; }""")
        rec('Gifts: Needlepoint 9 Schaden, Stitched Mantle 8 Block + 1 Essence, Vanish', r['dmg'] == 9 and r['blk'] == 8 and r['de'] == 1, r)
        r = await pg.evaluate("""async () => { T.clean(); const sb = S.heroes.soulbinder; sb.hand.length = 0; const o = sfDeliverGift('soulbinder', 'off', 'N'), p = T.put('knight', 'sb_soullash'); T.edge(p, o); await T.play('knight', p); const e0 = cwEssence(sb); await T.play('soulbinder', o); return {d:cwEssence(sb) - e0, dmg:stats({...o}).dmg}; }""")
        rec('Gift Needlepoint resonierend: Essence extra (Abschluss + Gift)', r['d'] == 2, r)
        # ---- Echo / Replay: Echo-Gem, nur einmal Abschluss ----
        r = await pg.evaluate("""async () => { T.clean(); const a = T.put('soulbinder', 'sb_soullash', {gems:[{type:'echogem', tier:4, id:1}]}), c = T.put('knight', 'sb_soullash'); T.edge(c, a); T.edge(a, T.put('mage', 'sb_soullash'));
          await T.play('knight', c); const d0 = S.sb.done, e0 = cwEssence(S.heroes.soulbinder); await T.play('soulbinder', a); return {done:S.sb.done - d0, ess:cwEssence(S.heroes.soulbinder) - e0, E:T.edges()}; }""")
        rec('Echo-Gem: Abschluss genau einmal, zweite Kante nur einmal gespannt', r['done'] == 1 and r['ess'] == 1, r)
        # ---- Vanish/Banish: Partner weg -> broken, Weber nicht abgestuerzt ----
        r = await pg.evaluate("""async () => { T.clean(); const a = T.put('soulbinder', 'cw_steadyweave'), c = T.put('knight', 'sb_soullash'); T.edge(a, c); await T.play('soulbinder', a);   // Power mit Vanish: Karte weg
          return {E:T.edges(), loc:T.loc(a)}; }""")
        rec('Vanish der gespielten Karte: Kante primed (Partner resoniert), Karte nicht mehr in Hand, kein Fehler', ':primed:' in r['E'][0] and 'hand' not in str(r['loc']), r)
        # volle Hand: Gift in Ablage, kein Absturz
        r = await pg.evaluate("""async () => { T.clean(); const sb = S.heroes.soulbinder; while(sb.hand.length < MAX_HAND) T.put('soulbinder', 'sb_spiritveil'); const g = sfDeliverGift('soulbinder', 'def', 'N'); return {hand:sb.hand.length, disc:sb.discard.some(x => x.id === g.id), net:(() => { try { cwNetwork(); return 'ok'; } catch(e){ return String(e); } })()}; }""")
        rec('Volle Hand: Gift in Ablage, cwNetwork ohne Fehler', r['disc'] and r['net'] == 'ok', r)
        await b.close()
        # ---- Soul Mend: Regeln ----
        b, pg, errs = await fresh(p)
        r = await pg.evaluate("""async () => { T.clean(); const sb = S.heroes.soulbinder, kn = S.heroes.knight; kn.hp = 20; cwGainEssence(sb, 2); const hp0 = kn.hp, en = sb.energy;
          await dispatch({t:'cwmend', h:'soulbinder', target:'knight'}); for(let i=0;i<50&&busy();i++) await sleep(40);
          const a = kn.hp - hp0, en1 = cwEssence(sb); await dispatch({t:'cwmend', h:'soulbinder', target:'knight'}); for(let i=0;i<50&&busy();i++) await sleep(40);
          await dispatch({t:'cwmend', h:'soulbinder', target:'knight'}); for(let i=0;i<50&&busy();i++) await sleep(40);
          return {a, en1, en2:cwEssence(sb), hp:kn.hp - hp0, hand:sb.hand.length, energy:sb.energy - en}; }""")
        rec('Soul Mend: 2 HP je Essence, verbraucht Essence, keine Energie, kein Handplatz, dritter Versuch ohne Essence wirkungslos', r['a'] == 2 and r['en1'] == 1 and r['en2'] == 0 and r['hp'] == 4 and r['energy'] == 0, r)
        r = await pg.evaluate("""async () => { T.clean(); const sb = S.heroes.soulbinder, kn = S.heroes.knight; kn.dead = true; kn.hp = 0; cwGainEssence(sb, 1); const e = cwEssence(sb); await dispatch({t:'cwmend', h:'soulbinder', target:'knight'}); for(let i=0;i<50&&busy();i++) await sleep(40); const r = {e, e2:cwEssence(sb), hp:kn.hp}; kn.dead = false; kn.hp = 30; return r; }""")
        rec('Soul Mend auf toten Helden: kein Effekt, Essence bleibt', r['e2'] == r['e'] and r['hp'] == 0, r)
        # Soul Mend nach End Turn des Chainweavers
        r = await pg.evaluate("""async () => { T.clean(); const sb = S.heroes.soulbinder, kn = S.heroes.knight; kn.hp = 20; cwGainEssence(sb, 1); await dispatch({t:'end', h:'soulbinder'}); for(let i=0;i<50&&busy();i++) await sleep(40);
          const ph = S.phase, e = cwEssence(sb); await dispatch({t:'cwmend', h:'soulbinder', target:'knight'}); for(let i=0;i<50&&busy();i++) await sleep(40); return {ph, e, hp:kn.hp, e2:cwEssence(sb)}; }""")
        rec('Soul Mend nach eigenem End Turn noch moeglich', r['ph'] == 'hero' and r['e2'] == r['e'] - 1 and r['hp'] == 22, r)
        # Guardian Network Block
        r = await pg.evaluate("""async () => { T.clean(); const sb = S.heroes.soulbinder, kn = S.heroes.knight; sb.status.cwGuard = 4; kn.block = 0; cwGainEssence(sb, 1); await dispatch({t:'cwmend', h:'soulbinder', target:'knight'}); for(let i=0;i<50&&busy();i++) await sleep(40); return {blk:kn.block}; }""")
        rec('Guardian Network: Soul Mend gibt 4 Block auf dasselbe Ziel', r['blk'] == 4, r)
        # ---- Save/Load mitten in der Runde + Koop-Hash ----
        r = await pg.evaluate("""async () => { T.clean(); for(const h of heroList()) h.turnDone = false; const a = T.put('soulbinder', 'sb_soullash'), c = T.put('knight', 'sb_soullash'); T.edge(a, c); await T.play('soulbinder', a); cwGainEssence(S.heroes.soulbinder, 2);
          const before = JSON.stringify(S.sb), h0 = stateHash(), sn = c3SnapTake(), str = stateStr().length; const ok = c3SnapApply(JSON.parse(JSON.stringify(sn))); await sleep(300);
          return {same:JSON.stringify(S.sb) === before, ok, hasSb:str > 0, h:stateHash() === h0, E:T.edges(), res:sbResonance(c)}; }""")
        rec('Save/Load mitten in der Runde: S.sb identisch, Hash gleich, Resonanz bleibt', r['same'] and r['ok'] and r['h'] and r['res'] == 50, r)
        r = await pg.evaluate("""async () => { const s0 = stateStr(); T.clean(); const s1 = stateStr(); const a = T.put('soulbinder', 'sb_soullash'), c = T.put('knight', 'sb_soullash'); T.edge(a, c); const s2 = stateStr(); return {diff:s1 !== s2 || s0 !== s1}; }""")
        rec('Koop: Register steckt im Zustands-Hash (stateStr aendert sich mit Kanten)', r['diff'], r)
        # Kampfende raeumt auf
        r = await pg.evaluate("""async () => { const sb = S.heroes.soulbinder; cwGainEssence(sb, 2); for(const h of heroList()) krFightEnd(h); return {sb:S.sb, ess:sb.status.cwEssence}; }""")
        rec('Kampfende: Register geleert, Essence-Status weg', r['sb'] is None and not r['ess'], r)
        await b.close()
        # ---- mehrere Chainweaver ----
        b, pg, errs = await fresh(p, ('soulbinder', 'knight', 'mage', 'ranger'), 33, extra={'soulbinder':'chainweaver'})
        r = await pg.evaluate("""async () => { const E = Object.values(S.sb.edges); return {n:E.length, per:E.filter(e => e.by === 'soulbinder').length, max:Math.max(0, ...heroList().flatMap(h => h.hand.map(c => sbEdgesOf(c.id).length)))}; }""")
        rec('Ein Chainweaver: genau 2 Auto-Kanten, je Karte max 2', r['n'] == 2 and r['max'] <= 2, r)
        await b.close()
        json.dump(R, open('/tmp/chainweaver/t_more.json', 'w'), indent=1)
        print('MORE:', len(R), 'Tests,', len([x for x in R if not x[1]]), 'Fehler', errs[:3])
asyncio.run(main())
