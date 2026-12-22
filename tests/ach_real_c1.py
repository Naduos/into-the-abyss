# Spielerweg-Pruefung Klassen Nr. 62-73 (Thornwarden, Barbarian, Gladiator, Elemental, Druid, Celestial): echte Karten der Klasse, Kampf ueber echte Raeume.
from ach_real_lib import *
OV = open('/home/claude/dev/tests/ach_real_b.py').read().split('OV = r"""')[1].split('"""')[0]
CJ = r"""
R.cost = (h, k) => { try { return stats(newCard(k)).cost; } catch(e){ return CARDS[k].cost; } };
/* eine Heldenrunde: Karten der Reihe nach (Energie 10 zu Rundenbeginn, nur wenn bezahlbar), Ziel optional; liefert gespielte Schluessel */
R.turn = async function(h, keys, tgt, o = {}){ h.energy = o.energy != null ? o.energy : 10; const done = [];
  for(const k of keys){ if(S.phase !== 'hero' || h.dead) break; const c = newCard(k); if(o.up) c.upgraded = true; const cost = stats(c).cost; if(cost > h.energy){ done.push('!' + k); continue; }
    h.hand.push(c); const t = typeof tgt === 'function' ? tgt(k) : tgt; dispatch({t:'play', h:h.id, card:c.id, target:t ? (t.id || t) : null}); await TT.idle(); await sleep(40); done.push(k); if(o.each) await o.each(k); }
  return done; };
R.big = (n = 5000) => { for(const e of S.enemies){ if(!e.dead){ e.maxHp = Math.max(e.maxHp, n); e.hp = Math.max(e.hp, n); } } };
R.fullhp = () => { for(const h of heroList()){ h.maxHp = Math.max(h.maxHp, 300); h.hp = h.maxHp; h.dead = false; } };
R.live = () => S.enemies.filter(e => !e.dead);
"""
J = {}
# id: (party, specs, js, erwartung) -- js gibt {ok:bool-Bedingung-der-Spielregel, ...}; Pruefung: got == erwartet
J['sp_templar_1'] = (['knight'], ['templar'], """
  R.fullhp(); const h = TT.hero(); R.big(); const log = []; let early = false, peak = 0;
  const seq = [['retribincarn','fortressfaith','fortressfaith'], ['enduringthorns','fortressfaith','spikedfortress','consecground'], ['fortressfaith','fortressfaith','spikedfortress'], ['fortressfaith','fortressfaith','aegiscrusader'], ['fortressfaith','fortressfaith','aegiscrusader']];
  for(const keys of seq){ if(S.phase !== 'hero') break;
    await R.turn(h, keys, null, {each: async k => { await sleep(60); const t = h.status.thorns || 0; peak = Math.max(peak, t); if(achGot('sp_templar_1') && peak < 100) early = true; }});
    log.push('T' + (h.status.thorns || 0)); R.fullhp(); await R.endTurn(); R.big(); }
  await sleep(500); return {peak, got:achGot('sp_templar_1'), want:peak >= 100, early, log};""")
J['sp_templar_2'] = (['knight'], ['templar'], """
  R.fullhp(); const h = TT.hero(); R.big(); h.hp = 40; let ev = [];
  const hp0 = h.hp; await R.turn(h, ['handdivine'], null); ev.push([h.hp - hp0, h.block]); const g1 = achGot('sp_templar_2');
  /* Gegenprobe: bis hierher 15 Heilung + 25 Block */
  await R.turn(h, ['playonhands'], h, {energy:6}); ev.push([h.hp - hp0, h.block]); const g2 = achGot('sp_templar_2');
  await R.turn(h, ['holyrecovery','shieldfaith'], h, {energy:6}); ev.push([h.hp - hp0, h.block]); await sleep(300);
  return {ev, g1, g2, got:achGot('sp_templar_2'), want:ev[2][0] >= 30 && ev[2][1] >= 30};""")
J['sp_barbarian_1'] = (['knight'], ['barbarian'], """
  R.fullhp(); const h = TT.hero(); h.hp = 3; await R.killAll(); await sleep(300); return {got:achGot('sp_barbarian_1'), want:true, hp:h.hp};""")
J['sp_barbarian_1n'] = (['knight'], ['barbarian'], """
  R.fullhp(); const h = TT.hero(); h.hp = 4; await R.killAll(); await sleep(300); return {got:achGot('sp_barbarian_1'), want:false, hp:h.hp};""")
J['sp_barbarian_2'] = (['knight'], ['barbarian'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; const out = []; h.hp = Math.round(h.maxHp * .2);
  const dd = dealDamage; let mx = 0; const o = dealDamage; dealDamage = function(t, a){ const r = o.apply(this, arguments); if(!t.hero) mx = Math.max(mx, r); return r; };
  await R.turn(h, ['brutaldrag'], e); await R.turn(h, ['worldbreaker'], e, {energy:10}); out.push(mx, achGot('sp_barbarian_2'));
  const m1 = mx; const g1 = achGot('sp_barbarian_2');
  await R.endTurn(); R.fullhp(); h.hp = Math.round(h.maxHp * .2); e.status.vulnerable = 2;
  await R.turn(h, ['avatarrage','worldbreaker'], e, {up:false, energy:10}); out.push(mx, achGot('sp_barbarian_2'));
  dealDamage = o; await sleep(300); return {out, m1, g1, mx, got:achGot('sp_barbarian_2'), want:mx >= 150};""")
J['sp_gladiator_1'] = (['knight'], ['gladiator'], """
  R.fullhp(); const h = TT.hero(); R.big(); const out = [];
  await R.turn(h, ['gdefstance','gshieldup','gshieldup','gshieldup','gshieldup','gdefstance'], null); out.push(h.block);
  const b1 = h.block; await R.endTurn(); out.push(h.status.gcounter | 0); const g1 = achGot('sp_gladiator_1');
  R.fullhp(); await R.turn(h, ['gdefstance','gshieldup','gshieldup','gshieldup','gshieldup','gshieldup','gdefstance','gshieldup','gshieldup','gshieldup'], null); out.push(h.block);
  await R.endTurn(); out.push(h.status.gcounter | 0); await sleep(300);
  return {out, g1, got:achGot('sp_gladiator_1'), want:(h.status.gcounter | 0) >= 30 || out[3] >= 30};""")
J['sp_celestial_2'] = (['mage'], ['celestial'], """
  R.fullhp(); await R.room('boss', {biome:'forest'}); await R.killAll(); await sleep(300); return {got:achGot('sp_celestial_2'), want:true};""")
J['sp_celestial_2n'] = (['mage'], ['celestial'], """
  R.fullhp(); await R.room('boss', {biome:'forest'}); const h = TT.hero(); await R.turn(h, ['shatteredgrace'], null); const w = h.m2 && h.m2.wrath; await R.killAll(); await sleep(300); return {got:achGot('sp_celestial_2'), want:false, wrath:w};""")
J['sp_celestial_1'] = (['mage'], ['celestial'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; let tot = 0; const o = dealDamage; let wr = false;
  dealDamage = function(t, a){ const r = o.apply(this, arguments); if(!t.hero) tot += r; return r; };
  await R.turn(h, ['sacredflame','lightconviction'], e); const g0 = achGot('sp_celestial_1'); const t0 = tot;  // nicht im Wrath
  await R.endTurn(); R.fullhp(); tot = 0; R.big(); const e2 = R.live()[0];
  await R.turn(h, ['shatteredgrace','wrathheaven','wrathjudg','lightconviction','wrathheaven'], e2, {energy:10}); wr = !!(h.m2 && h.m2.wrath); await sleep(300);
  dealDamage = o; return {g0, t0, tot, wr, got:achGot('sp_celestial_1'), want:wr && tot >= 100};""")
J['sp_druid_1'] = (['mage'], ['druid'], """
  R.fullhp(); const h = TT.hero(); R.big(); const seen = [];
  await R.turn(h, ['callwolf','callbear','calldeer'], null, {each: async () => seen.push(h.m2.spirit)}); const g1 = achGot('sp_druid_1');
  await R.turn(h, ['callraven','callspider'], null, {each: async () => seen.push(h.m2.spirit)}); await sleep(300);
  return {seen, g1, got:achGot('sp_druid_1'), want:true};""")
J['sp_druid_2'] = (['mage'], ['druid'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0];
  await R.turn(h, ['sp_wolf','sp_wolf','sp_wolf','sp_wolf','sp_wolf'], e); const g1 = achGot('sp_druid_2'); await R.turn(h, ['sp_wolf'], e, {energy:10}); /* gleiche Runde: Energie neu setzen bricht Runde nicht */
  await sleep(300); return {g1, got:achGot('sp_druid_2'), want:true};""")
J['sp_elemental_2'] = (['mage'], ['elemental'], """
  R.fullhp(); const h = TT.hero(); let n = 0;
  for(let t = 0; t < 12; t++){ await R.room('normal', {biome:'forest', n:8 + t}); n = R.live().length; if(n >= 3) break; await R.killAll(); await R.advance(['map','deeper','biome']); }
  R.big(); const E = R.live(); const out = []; const fr = () => R.live().filter(x => x.frozen).length;
  for(let i = 0; i < 2 && i < E.length; i++){ for(let k = 0; k < 8 && !E[i].frozen; k++){ await R.turn(h, ['frostneedle'], E[i], {energy:3}); } out.push(fr()); }
  const g2 = achGot('sp_elemental_2'); await sleep(500);
  for(let k = 0; k < 8 && E[2] && !E[2].frozen; k++){ await R.turn(h, ['frostneedle'], E[2], {energy:3}); } out.push(fr()); await sleep(500);
  return {n, out, g2, got:achGot('sp_elemental_2'), want:fr() >= 3};""")
J['sp_elemental_1'] = (['mage'], ['elemental'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0];
  const kk = el => Object.keys(CARDS).filter(x => CARDS[x].spec === 'elemental' && CARDS[x].el === el && CARDS[x].type === 'attack' && CARDS[x].cost <= 1)[0];
  const ks = [kk('fire'), kk('ice'), kk('light')]; const got = []; const dbl = [];
  for(let r = 0; r < 4; r++){ R.fullhp(); await R.turn(h, ks.concat([kk('fire')]), e, {each: async () => { await sleep(30); }}); dbl.push(!!(h.m2 && h.m2.dblUsed)); got.push(achGot('sp_elemental_1')); await sleep(450); if(r < 3){ await R.endTurn(); R.big(); } }
  return {ks, dbl, seq:got, want:true, got:!got[1] && got[2] && achGot("sp_elemental_1")};""")
async def main():
    only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
    p, b, pg, errs = await rlaunch(); await pg.evaluate(OV); await pg.evaluate(CJ); res = {}
    for id, (party, specs, js) in J.items():
        if only and id not in only: continue
        o = {'specs':specs}
        if os.environ.get('HARDALL') == '1': o.update({'diff':'hard', 'mods':['tightPockets','dimDoses','eliteEscort','inflation','fragileGems','abyssCurse','shortFuse','fogOfWar']})
        r = await scen(pg, party, o, js, 200)
        ok = isinstance(r, dict) and r.get('got') == r.get('want') and not r.get('early')
        print('OK  ' if ok else 'FAIL', id, str(r)[:600], flush=True); res[id] = {'ok':ok, 'r':str(r)[:500]}
    print('errors:', errs[:5]); json.dump(res, open('/tmp/achtest/res_c1%s.json' % ('_hard' if os.environ.get('HARDALL') == '1' else ''), 'w'), indent=1)
    await b.close(); await p.stop()
asyncio.run(main())
