# Spielerweg-Pruefung Nr. 104-110 (Geheime) + Gladiator Arena + Detailansicht/Popup/Save-Load. HARDALL=1 moeglich.
from ach_real_lib import *
OV = open('/home/claude/dev/tests/ach_real_b.py').read().split('OV = r"""')[1].split('"""')[0]
CJ = open('/home/claude/dev/tests/ach_real_c1.py').read().split('CJ = r"""')[1].split('"""')[0]
J = {}
J['sec_allcards'] = (['knight'], None, """
  const L = achDef('sec_allcards').list(); for(const k of L) SEEN.delete(k); achLoad().sets.sec_allcards = [];
  showGlossary('cards'); await sleep(1500); const tabs = [...document.querySelectorAll('#glossary [data-tab],#glossary .gtab,#glossary button')].map(b => b.textContent.trim()).slice(0, 14);
  const n1 = L.filter(k => SEEN.has(k)).length; return {total:L.length, seenAfterGlossary:n1, tabs, got:achGot('sec_allcards'), want:n1 === L.length};""")
J['sec_overkill'] = (['barbarian_dummy'], None, "")
J['sec_pacifist'] = (['knight'], None, """
  R.fullhp(); const h = TT.hero(); await R.room('normal', {biome:'forest', n:5}); for(const e of S.enemies){ e.hp = 3; e.maxHp = 3; }
  const k = Object.keys(CARDS).find(x => CARDS[x].spec === 'templar' && CARDS[x].type === 'block'); await R.turn(h, ['shieldfaith'], h);
  /* Gegner sterben ohne Angriffskarte: Dornen (Thorns) durch Gegnerangriffe */ applyStatus(h, 'thorns', 99); let n = 0; while(S.phase === 'hero' && n++ < 8){ await R.endTurn(); }
  await sleep(500); return {phase:S.phase, alive:R.live().length, got:achGot('sec_pacifist'), want:R.live().length === 0};""")
J['sec_pacifist_n'] = (['knight'], None, """
  R.fullhp(); await R.room('normal', {biome:'forest', n:5}); await R.killAll(); await sleep(500); return {got:achGot('sec_pacifist'), want:false};""")
J['sec_thread'] = (['knight'], None, "R.fullhp(); const h = TT.hero(); h.hp = 1; await R.killAll(); await sleep(400); return {got:achGot('sec_thread'), want:true};")
J['sec_thread_n'] = (['knight'], None, "R.fullhp(); const h = TT.hero(); h.hp = 2; await R.killAll(); await sleep(400); return {got:achGot('sec_thread'), want:false};")
J['sec_overkill'] = (['knight'], ['barbarian'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; h.hp = Math.round(h.maxHp * .2); let mx = 0; const o = dealDamage; dealDamage = function(t, a){ const r = o.apply(this, arguments); if(!t.hero) mx = Math.max(mx, r); return r; };
  await R.turn(h, ['brutaldrag','worldbreaker'], e); const m1 = mx, g1 = achGot('sec_overkill'); dealDamage = o; await sleep(300); return {m1, g1, got:achGot('sec_overkill'), want:mx >= 200};""")
J['sec_broke'] = (['assassin'], ['thief'], """
  R.fullhp(); const h = TT.hero(); h.gold = 0; await R.room('boss', {biome:'forest'}); h.gold = 0; await R.killAll(); await sleep(300); return {got:achGot('sec_broke'), want:true};""")
J['sec_broke_n'] = (['assassin'], ['thief'], """
  R.fullhp(); const h = TT.hero(); await R.room('boss', {biome:'forest'}); h.gold = 5; await R.killAll(); await sleep(300); return {gold:h.gold, got:achGot('sec_broke'), want:false};""")
J['sec_nothing'] = (['knight'], None, """
  await R.evRoom('djinn', 'desert'); const ev = S.event; const t = ev && ev.type; const opts = typeof EV2_VOTES !== 'undefined' && EV2_VOTES.djinn ? EV2_VOTES.djinn(ev).map(o => o.id) : null;
  return {t, opts, ev:Object.keys(ev || {}).join(','), got:achGot('sec_nothing'), want:false};""")
J['sec_jammed'] = (['knight'], None, """
  await R.evRoom('replicator', 'citadel'); const ev = S.event; return {t:ev && ev.type, ev:Object.keys(ev || {}).join(','), pend:JSON.stringify(ev && ev.pend).slice(0, 200), got:achGot('sec_jammed'), want:false};""")
J['sp_gladiator_2'] = (['knight'], ['gladiator'], """
  R.fullhp(); S.biomeIdx = 1; /* Arena erst ab Biom 2 */ await R.evRoom('arena', 'forest'); const h = TT.hero(); const o = {t:S.event && S.event.type};
  dispatch({t:'ev', op:'arena', h:h.id, tier:'hard'}); await TT.idle(); await sleep(1500); o.arena = S.arena; o.kind = S.fightKind; o.en = S.enemies.length; o.hard = S.difficulty;
  R.big && 0; await R.killAll(); await sleep(400); o.got = achGot('sp_gladiator_2'); return {o, got:o.got, want:true};""")
J['sp_gladiator_2n'] = (['knight'], ['gladiator'], """
  R.fullhp(); S.biomeIdx = 1; /* Arena erst ab Biom 2 */ await R.evRoom('arena', 'forest'); const h = TT.hero(); dispatch({t:'ev', op:'arena', h:h.id, tier:'medium'}); await TT.idle(); await sleep(1500); const a = S.arena; await R.killAll(); await sleep(400); return {a, got:achGot('sp_gladiator_2'), want:false};""")
async def main():
    only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
    p, b, pg, errs = await rlaunch(); await pg.evaluate(OV); await pg.evaluate(CJ); res = {}
    for id, (party, specs, js) in J.items():
        if not js or (only and id not in only): continue
        o = {'specs':specs} if specs else {}
        r = await scen(pg, party, o, js, 300)
        ok = isinstance(r, dict) and r.get('got') == r.get('want')
        print('OK  ' if ok else 'FAIL', id, str(r)[:620], flush=True); res[id] = {'ok':ok, 'r':str(r)[:600]}
    print('errors:', errs[:5]); json.dump(res, open('/tmp/achtest/res_d.json', 'w'), indent=1)
    await b.close(); await p.stop()
asyncio.run(main())
