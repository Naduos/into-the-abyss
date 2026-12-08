# Spielerweg-Pruefung Klassen Nr. 74-85 (Thief, Nightblade, Plaguedoctor, Deadeye, Stormweaver, Rift): echte Karten, Raeume. HARDALL=1: Hard + alle Modifier.
from ach_real_lib import *
OV = open('/home/claude/dev/tests/ach_real_b.py').read().split('OV = r"""')[1].split('"""')[0]
CJ = open('/home/claude/dev/tests/ach_real_c1.py').read().split('CJ = r"""')[1].split('"""')[0]
J = {}
MULTI = "R.multi = async function(n, o = {}){ for(let t = 0; t < 14; t++){ await R.room('normal', {biome:o.biome || 'forest', n:8 + t}); if(R.live().length >= n) return R.live().length; await R.killAll(); await R.advance(['map','deeper','biome']); } return R.live().length; };"
J['sp_thief_1'] = (['assassin'], ['thief'], """
  R.fullhp(); const h = TT.hero(); R.big(); h.gold = 490; const e = R.live()[0];
  await R.turn(h, ['lightfingers'], null); await sleep(500); const g1 = achGot('sp_thief_1'); const gold1 = h.gold;
  await R.turn(h, ['stolenpouch','stolenpouch'], null); await sleep(500); return {gold1, g1, gold:h.gold, got:achGot('sp_thief_1'), want:h.gold >= 500};""")
J['sp_thief_2'] = (['assassin'], ['thief'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; const rolls = []; let streak = 0, best = 0;
  const o = thRollApply; thRollApply = async function(hh, w){ const r = await o.apply(this, arguments); if(hh === h){ rolls.push(r.r); streak = r.jackpot ? streak + 1 : 0; best = Math.max(best, streak); } return r; };
  for(let i = 0; i < 2; i++){ await R.turn(h, ['th2_weighteddie','th2_sidebet'], h); } const g2 = achGot('sp_thief_2'); const s2 = streak;
  await R.endTurn(); R.fullhp(); R.big();
  for(let i = 0; i < 40 && !achGot('sp_thief_2') && best < 3; i++){ await R.turn(h, ['th2_sidebet'], h); if(i % 5 == 4){ await R.endTurn(); R.fullhp(); R.big(); } }
  await sleep(400); thRollApply = o; return {rolls, s2, g2, best, got:achGot('sp_thief_2'), want:best >= 3};""")
J['sp_assassin_1'] = (['assassin'], ['assassin'], MULTI + """
  R.fullhp(); const h = TT.hero(); const n = await R.multi(3); R.fullhp(); const E = R.live(); E.forEach(e => { e.hp = e.maxHp = 3; e.block = 0; });
  const c = newCard('blinkstrike'); h.hand.push(c); h.energy = 10; const kills = []; let tg = R.live()[0];
  dispatch({t:'play', h:h.id, card:c.id, target:tg.id}); await TT.idle(); kills.push(R.live().length);
  for(let i = 0; i < 4; i++){ const cp = h.hand.find(x => x.key === 'blinkstrike'); const t = R.live()[0]; if(!cp || !t) break; h.energy = Math.max(h.energy, 2); dispatch({t:'play', h:h.id, card:cp.id, target:t.id}); await TT.idle(); kills.push(R.live().length); }
  await sleep(400); return {n, kills, got:achGot('sp_assassin_1'), want:n >= 3 && R.live().length === 0 || false};""")
J['sp_assassin_2'] = (['assassin'], ['assassin'], """
  R.fullhp(); const h = TT.hero(); const log = []; let ex = 0;
  const o = cullKill; cullKill = async function(hh){ const r = await o.apply(this, arguments); if(r === true && hh === h) ex++; return r; };
  for(let f = 0; f < 30 && ex < 21 && !achGot('sp_assassin_2'); f++){
    R.fullhp(); for(const e of R.live()){ e.maxHp = 200; e.hp = 30; e.block = 0; }
    for(let k = 0; k < 6 && R.live().length && S.phase === 'hero'; k++){ await R.turn(h, ['ex_mercystroke'], R.live()[0], {energy:3}); }
    log.push(ex + ':' + (achLoad().prog.sp_assassin_2 | 0)); if(S.phase === 'hero'){ await R.killAll(); } await R.advance(['map','deeper','biome']); if(S.phase === 'map') await R.room('normal', {n:3 + f}); }
  cullKill = o; return {ex, prog:achLoad().prog.sp_assassin_2 | 0, log:log.slice(-6), got:achGot('sp_assassin_2'), want:ex >= 20};""")
J['sp_plague_1'] = (['assassin'], ['deathbringer'], """
  await R.room('boss', {biome:'citadel'}); R.fullhp(); const h = TT.hero(); R.big(); const E = R.live(); const out = [];
  const cnt = () => R.live().filter(x => (x.status.poison | 0) >= 10).length;
  for(let i = 0; i < 4; i++){ await R.turn(h, ['blight'], null, {energy:2}); out.push(cnt() + '/' + (R.live()[0].status.poison | 0)); await sleep(450); if(i == 2) var g3 = achGot('sp_plague_1'); }
  return {n:E.length, out, g3, got:achGot('sp_plague_1'), want:cnt() >= 5};""")
J['sp_plague_2'] = (['assassin'], ['deathbringer'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; const log = [];
  for(let t = 0; t < 3; t++){ await R.turn(h, ['db2_incubate','db2_incubate','db2_incubate','db2_incubate','db2_incubate','db2_incubate','db2_incubate','db2_incubate','db2_incubate','db2_incubate'], e); log.push(e.status.dbVir | 0); await sleep(450); await R.endTurn(); R.fullhp(); R.big(); }
  return {log, got:achGot('sp_plague_2'), want:Math.max(...log) >= 100};""")
J['sp_deadeye_1'] = (['ranger'], ['deadeye'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; let mx = 0; const o = dealDamage; dealDamage = function(t, a){ const r = o.apply(this, arguments); if(!t.hero) mx = Math.max(mx, r); return r; };
  await R.turn(h, ['de_verdict'], e); const m1 = mx, g1 = achGot('sp_deadeye_1'); await R.endTurn(); R.fullhp(); R.big();
  await R.turn(h, ['de_steadyvigil','de_guardian','de_guardian','de_guardian','de_guardian'], h); const cv1 = h.status.deCover | 0; await R.endTurn(); R.fullhp(); R.big();
  await R.turn(h, ['de_guardian','de_guardian','de_guardian','de_guardian','de_verdict'], e); const cv2 = h.status.deCover | 0; await sleep(500); dealDamage = o;
  return {m1, g1, cv1, cv2, mx, got:achGot('sp_deadeye_1'), want:mx >= 150};""")
J['sp_deadeye_2'] = (['ranger'], ['deadeye'], MULTI + """
  R.fullhp(); const h = TT.hero(); const n = await R.multi(3); R.fullhp(); R.big(); const log = []; let fired = 0;
  const o = c3TrapsFire; c3TrapsFire = async function(e){ const L = c3TrapPending(e).length; const r = await o.apply(this, arguments); fired += L; return r; };
  for(let t = 0; t < 5 && fired < 6 && S.phase === 'hero'; t++){ await R.turn(h, ['de_snarefield'], null); await R.endTurn(); R.fullhp(); R.big(); log.push(fired + ':' + (achLoad().sets || 1 && 0)); if(fired === 4) var g4 = achGot('sp_deadeye_2'); }
  await sleep(500); c3TrapsFire = o; return {n, fired, g4, got:achGot('sp_deadeye_2'), want:fired >= 5};""")
J['sp_storm_1'] = (['ranger'], ['stormweaver'], """
  await R.room('boss', {biome:'citadel'}); R.fullhp(); const h = TT.hero(); R.big(); const E = R.live(); const n0 = E.length;
  E[4] && (E[4].dead = true); E[4] && (E[4].hp = 0); const g0 = R.live().length;
  await R.turn(h, ['sw_crackthunder'], null); const a = achGot('sp_storm_1'); const hit1 = R.live().length; await R.endTurn(); R.fullhp(); R.big();
  const dead = E[4]; if(dead){ dead.dead = false; dead.hp = dead.maxHp = 5000; }
  await R.turn(h, ['sw_crackthunder'], null); await sleep(400);
  return {n0, g0, a, got:achGot('sp_storm_1'), want:true};""")
J['sp_storm_2'] = (['ranger'], ['stormweaver'], """
  await R.room('boss', {biome:'citadel'}); R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; const log = []; let pk = 0;
  const plan = [['sw_lingeringclouds','sw_lingeringclouds','sw_gatheringclouds','sw_rainshield','sw_rainshield','sw_pressuredrop','sw_cloudburst'], ['sw_brewingtempest','sw_lingeringclouds','sw_lingeringclouds','sw_gatheringclouds','sw_cloudburst','sw_downdraft'], ['sw_lingeringclouds','sw_cloudburst','sw_rainshield','sw_rainshield','sw_pressuredrop'], ['sw_cloudburst','sw_cloudburst','sw_lingeringclouds','sw_downdraft']];
  for(const keys of plan){ await R.turn(h, keys, e, {each: async () => { await sleep(30); pk = Math.max(pk, h.status.swCloud | 0); }}); log.push(h.status.swCloud | 0); await sleep(450); await R.endTurn(); R.fullhp(); R.big(); }
  return {log, pk, got:achGot('sp_storm_2'), want:pk >= 50};""")
J['sp_rift_1'] = (['ranger'], ['rift'], """
  R.fullhp(); const h = TT.hero(); R.big(); const out = [];
  await R.turn(h, ['ra_openportal','ra_openportal'], h, {each: async () => { await sleep(30); out.push(h.status.raPortal | 0); }}); const g4 = achGot('sp_rift_1');
  await R.turn(h, ['ra_openportal'], h); await sleep(450); return {out, g4, got:achGot('sp_rift_1'), want:(h.status.raPortal | 0) >= 5};""")
J['sp_rift_2'] = (['ranger'], ['rift'], """
  R.fullhp(); const h = TT.hero(); const mk = (type, lv) => rfNewRune(rfOpt(type, lv)); const pool = lv => RUNE_ORDER.filter(k => rfLevels(k).includes(lv));
  for(let i = 0; i < 3; i++) h.gems.push(mk(pool(3)[i % pool(3).length], 3));      // 3 Epic-Runen (Beute/Events)
  await sleep(500); const g0 = achGot('sp_rift_2'); const ids = h.gems.filter(g => g.rune).map(g => g.id).slice(0, 3);
  dispatch({t:'runefuse', h:h.id, gems:ids}); await TT.idle(); await sleep(600); const lv = h.gems.filter(g => g.rune).map(g => rfLv(g));
  return {g0, lv, got:achGot('sp_rift_2'), want:lv.some(x => x >= 4)};""")
J['sp_rift_2n'] = (['ranger'], ['rift'], """
  R.fullhp(); const h = TT.hero(); const mk = (type, lv) => rfNewRune(rfOpt(type, lv)); const pool = lv => RUNE_ORDER.filter(k => rfLevels(k).includes(lv));
  for(let i = 0; i < 3; i++) h.gems.push(mk(pool(2)[i % pool(2).length], 2));
  const ids = h.gems.filter(g => g.rune).map(g => g.id).slice(0, 3); dispatch({t:'runefuse', h:h.id, gems:ids}); await TT.idle(); await sleep(600); const lv = h.gems.filter(g => g.rune).map(g => rfLv(g));
  return {lv, got:achGot('sp_rift_2'), want:lv.some(x => x >= 4)};""")
HARD = os.environ.get('HARDALL') == '1'
MODS8 = ['tightPockets', 'dimDoses', 'eliteEscort', 'inflation', 'fragileGems', 'abyssCurse', 'shortFuse', 'fogOfWar']
async def main():
    only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
    p, b, pg, errs = await rlaunch(); await pg.evaluate(OV); await pg.evaluate(CJ); await pg.evaluate(MULTI); res = {}
    for id, (party, specs, js) in J.items():
        if only and id not in only: continue
        o = {'specs':specs}
        if HARD: o.update({'diff':'hard', 'mods':MODS8})
        r = await scen(pg, party, o, js, 240)
        ok = isinstance(r, dict) and r.get('got') == r.get('want') and not r.get('early')
        print('OK  ' if ok else 'FAIL', id, str(r)[:560], flush=True); res[id] = {'ok':ok, 'r':str(r)[:500]}
    print('errors:', errs[:5]); json.dump(res, open('/tmp/achtest/res_c2%s.json' % ('_hard' if HARD else ''), 'w'), indent=1)
    await b.close(); await p.stop()
asyncio.run(main())
