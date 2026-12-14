"""Kern-Tests Soulbind (kern.md Abschnitt 2/3): regulaeres Ausspielen, Kopien, Auto-Plays, A1 bis A9. Privates Spielkopie via GAME_URL."""
import asyncio, json, sys
from cwlib import *
from cwj import HELP
R = []
def rec(name, ok, det=''):
    R.append((name, bool(ok), str(det)[:300])); print(('PASS ' if ok else 'FAIL ') + name, ('' if ok else str(det)[:300]))
async def ev(pg, js, *a): return await pg.evaluate(js, *a) if a else await pg.evaluate(js)
async def fresh(p, party=('knight', 'mage', 'soulbinder', 'ranger'), seed=21):
    b, pg, errs = await boot(p, party, seed); await pg.evaluate(HELP); return b, pg, errs
async def main():
    async with async_playwright() as p:
        b, pg, errs = await fresh(p)
        # ---- Grundablauf ----
        r = await ev(pg, """async () => { T.clean(); const a = T.put('soulbinder', 'sb_soullash'), c = T.put('knight', 'sb_soullash'); const e = T.edge(a, c);
          const hp0 = T.ehp(); await T.play('soulbinder', a); const s1 = T.edges(), hpA = hp0 - T.ehp(), res = sbResonance(c), dm = stats(c).dmg;
          const hp1 = T.ehp(); await T.play('knight', c); const s2 = T.edges(); const hpC = hp1 - T.ehp();
          return {s1, s2, hpA, hpC, res, dm, done:S.sb.done, ess:S.sb.essence, loc:T.loc(a)}; }""")
        rec('Grundablauf: A spielen -> B resoniert (+50 %), B spielen -> done, 1 Essence', r['s1'][0].endswith(':primed:%d' % 0) or ':primed:' in r['s1'][0], r)
        rec('Resonating Schaden 8 statt 5 (aufgerundet)', r['dm'] == 8 and r['hpC'] - r['hpA'] == 3, r)
        rec('Abschluss: done=1, Essence 1 beim Weber', r['done'] == 1 and r['ess'].get('soulbinder') == 1 and ':done:' in r['s2'][0], r)
        # ---- A1: Auto-Plays spannen/vollenden nichts ----
        r = await ev(pg, """async () => { T.clean(); const a = T.put('soulbinder', 'sb_soullash'), c = T.put('knight', 'sb_soullash'); T.edge(a, c);
          const h = S.heroes.soulbinder; const i = h.hand.indexOf(a);
          h.energy = 10; await playCardInner(h, i, S.enemies[0]);                  // Auto-Play ohne Token
          const s1 = T.edges(); S.sbTok = null;
          return {s1, ess:S.sb.essence}; }""")
        rec('A1: Ausspielen ohne Token (Replay/Auto) aendert keine Kante', r['s1'][0].endswith(':open:'), r)
        # A1 zweiter Weg: waehrend eines regulaeren Spiels ruft der Effekt verschachtelt ein weiteres Ausspielen (c3depth)
        r = await ev(pg, """async () => { T.clean(); const a = T.put('soulbinder', 'sb_soullash'), c = T.put('knight', 'sb_soullash'), x = T.put('soulbinder', 'sb_soullash'); T.edge(a, c);
          const h = S.heroes.soulbinder; S.sbTok = {hero:'soulbinder', card:x.id, pick:null}; S.c3depth = 1;
          await playCardInner(h, h.hand.indexOf(a), S.enemies[0]); S.c3depth = 0; S.sbTok = null; return {s1:T.edges(), tok:S.sbTok}; }""")
        rec('A1b: verschachteltes Ausspielen (c3depth>0, fremdes Token) aendert nichts', r['s1'][0].endswith(':open:'), r)
        # ---- A2: Kopien erben nichts ----
        r = await ev(pg, """async () => { T.clean(); const a = T.put('soulbinder', 'sb_soullash'), c = T.put('knight', 'sb_soullash'); T.edge(a, c);
          const keys = Object.keys(a); const cp = {...a, id:9999}; S.heroes.soulbinder.hand.push(cp);
          await T.play('soulbinder', cp); const s1 = T.edges(); return {keys, s1, res:sbResonance(c)}; }""")
        rec('A2: Karten tragen keine Link-Felder, Kopie (neue ID) spannt den Partner nicht', not any(k in ('link','resonant') for k in r['keys']) and r['s1'][0].endswith(':open:') and r['res'] == 0, r)
        # ---- A3: done ist endgueltig ----
        r = await ev(pg, """async () => { T.clean(); const a = T.put('soulbinder', 'sb_soullash'), c = T.put('knight', 'sb_soullash'); T.edge(a, c);
          await T.play('soulbinder', a); await T.play('knight', c); const h = S.heroes.soulbinder;
          const i = h.discard.findIndex(x => x.id === a.id); if(i >= 0) h.hand.push(h.discard.splice(i, 1)[0]);
          const j = S.heroes.knight.discard.findIndex(x => x.id === c.id) ; if(j >= 0) S.heroes.knight.hand.push(S.heroes.knight.discard.splice(j, 1)[0]);
          await T.play('soulbinder', a); const s = T.edges(), rc = sbResonance(c); return {s, rc, done:S.sb.done, ess:S.sb.essence}; }""")
        rec('A3: nach done spannt erneutes Spielen von A den Partner nicht wieder', r['s'][0].count(':done:') == 1 and r['rc'] == 0 and r['done'] == 1, r)
        await b.close()
        # ---- A4: Verbannter Partner / toter Held, kein Schaden-Passiv ----
        b, pg, errs = await fresh(p); 
        r = await ev(pg, """async () => { T.clean(); const a = T.put('soulbinder', 'sb_soullash'), c = T.put('knight', 'sb_soullash'); T.edge(a, c);
          const hp0 = S.enemies.map(e => e.hp).join(','); typeof activeLinks; const kn = S.heroes.knight; kn.hand.splice(kn.hand.indexOf(c), 1); kn.exhaust = kn.exhaust || []; kn.exhaust.push(c);   // Partner verbannt
          S.sbCtx = null; sbValidate(); const s = T.edges(); return {s, al:typeof activeLinks, sl:typeof soulLinkTrigger, hp0}; }""")
        rec('A4: Partner verbannt -> Kante broken; activeLinks/soulLinkTrigger existieren nicht', ':broken:' in r['s'][0] and r['al'] == 'undefined' and r['sl'] == 'undefined', r)
        r = await ev(pg, """async () => { T.clean(); const a = T.put('soulbinder', 'sb_soullash'), c = T.put('knight', 'sb_soullash'); T.edge(a, c);
          await T.play('soulbinder', a); const kn = S.heroes.knight; kn.hp = 0; kn.dead = true; sbValidate(); return {s:T.edges(), rc:sbResonance(c)}; }""")
        rec('A4b: Partner-Held tot -> Kante broken, keine Resonanz', ':broken:' in r['s'][0] and r['rc'] == 0, r)
        await b.close()
        # ---- A5: nur Schaden/Block/Heilung resonieren ----
        b, pg, errs = await fresh(p)
        r = await ev(pg, """async () => { T.clean(); const a = T.put('soulbinder', 'sb_soullash'), g = T.put('knight', 'cw_gatherthreads'), n = T.put('knight', 'cw_threadsense'); T.edge(a, g); T.edge(a, n);
          await T.play('soulbinder', a); const sg = stats(g), sn = stats(n), base = stats({...g, id:12345}), bn = stats({...n, id:12346});
          const kn = S.heroes.knight, h0 = kn.hand.length, e0 = cwEssence(S.heroes.soulbinder); await T.play('knight', g);
          return {draw:[sg.draw, base.draw], nd:[sn.draw, bn.draw], en:[sn.energy, bn.energy], ess:cwEssence(S.heroes.soulbinder) - e0, hl:kn.hand.length - h0}; }""")
        rec('A5: Resonating veraendert Draw/Energy/Essence nicht', r['draw'][0] == r['draw'][1] and r['nd'][0] == r['nd'][1] and r['ess'] == 1, r)
        # ---- A6: Partner im Nachziehstapel ----
        r = await ev(pg, """async () => { T.clean(); const a = T.put('soulbinder', 'sb_soullash'); const kn = S.heroes.knight; const c = {...newCard('sb_soullash')}; kn.draw.push(c); T.edge(a, c);
          const d0 = kn.hand.length, dr0 = kn.draw.length; await T.play('soulbinder', a);
          const s1 = T.edges(), flagged = Object.keys(c).filter(k => /link|reson/i.test(k)), res = stats(c).dmg - stats({...c, id:777777}).dmg;
          return {s1, flagged, res, dr:[dr0, kn.draw.length], hand:[d0, kn.hand.length]}; }""")
        rec('A6: Partner im Nachziehstapel resoniert nicht, kein Fremdziehen, keine Kartenfelder', r['res'] == 0 and not r['flagged'] and r['dr'][0] == r['dr'][1] and r['hand'][0] == r['hand'][1], r)
        # Rundenwechsel leert das Register
        r = await ev(pg, """async () => { const n = Object.keys(S.sb.edges).length; await dispatch({t:'end', h:'soulbinder'}); return {n}; }""")
        await pg.evaluate("""async () => { for(const h of heroList()) if(!h.ended && !h.dead) await dispatch({t:'end', h:h.id}); for(let i = 0; i < 200 && (busy() || S.phase !== 'hero' || S.round < 2); i++) await sleep(60); }""")
        r2 = await ev(pg, "() => ({round:S.round, edges:Object.values(S.sb.edges).map(e => e.id + ':' + e.state), ids:Object.values(S.sb.edges).map(e => e.a + '-' + e.b)})")
        rec('A6b: Rundenwechsel: Register neu (nur neue Auto-Kanten, keine alten Zustaende)', r2['round'] >= 2 and all(s.endswith(':open') for s in r2['edges']), r2)
        await b.close()
        # ---- A7: playPick wird nicht ueber das Spiel hinaus getragen ----
        b, pg, errs = await fresh(p)
        r = await ev(pg, """async () => { T.clean(); const a = T.put('soulbinder', 'sb_soullash'), c = T.put('knight', 'sb_soullash'), pl = T.put('soulbinder', 'cw_pluckthread'); T.edge(a, c);
          await T.play('soulbinder', pl, undefined, {cwp:[a.id]}); const after = S.playPick, s1 = T.edges();
          const pl2 = T.put('soulbinder', 'cw_pluckthread'); S.playPick = [a.id]; const h = S.heroes.soulbinder; const s0 = T.edges().join();
          await playCardInner(h, h.hand.indexOf(pl2), undefined);                      // Auto-Play mit stale Pick
          return {after:after === null || after === undefined, s1, same:T.edges().join() === s0}; }""")
        rec('A7: S.playPick nach dem Spielen leer; Auto-Play liest keine alte Auswahl', r['after'] and r['same'], r)
        # ---- A9: zwei Kanten pro Karte, Richtung ueber res ----
        r = await ev(pg, """async () => { T.clean(); const a = T.put('soulbinder', 'sb_soullash'), c = T.put('knight', 'sb_soullash'), d = T.put('ranger', 'sb_soullash'); const e1 = T.edge(a, c), e2 = T.edge(d, a);
          await T.play('soulbinder', a); const s1 = T.edges(), rc = sbResonance(c), rd = sbResonance(d), ra = sbResonance(a);
          await T.play('knight', c); const s2 = T.edges(); return {s1, rc, rd, ra, s2, done:S.sb.done}; }""")
        rec('A9: zwei Kanten an einer Karte: beide Partner resonieren, A nicht', r['rc'] == 50 and r['rd'] == 50 and r['ra'] == 0 and r['done'] == 1, r)
        await b.close()
        json.dump(R, open('/tmp/chainweaver/t_core.json', 'w'), indent=1)
        bad = [x for x in R if not x[1]]; print('CORE:', len(R), 'Tests,', len(bad), 'Fehler'); print(errs[:5])
asyncio.run(main())
