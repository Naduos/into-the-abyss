# Spielerweg-Pruefung Klassen Nr. 86-103 + Geheime 104-110. HARDALL=1: Hard + alle Modifier.
from ach_real_lib import *
OV = open('/home/claude/dev/tests/ach_real_b.py').read().split('OV = r"""')[1].split('"""')[0]
CJ = open('/home/claude/dev/tests/ach_real_c1.py').read().split('CJ = r"""')[1].split('"""')[0]
MULTI = open('/home/claude/dev/tests/ach_real_c2.py').read().split('MULTI = "')[1].split('"\n')[0].replace('\\n', '\n')
J = {}
J['sp_ko_1'] = (['brawler'], ['knockout'], """
  R.fullhp(); const h = TT.hero(); h.maxHp = h.hp = 60; R.big(); const e = R.live()[0]; const log = [];
  for(let t = 0; t < 4 && !achGot('sp_ko_1'); t++){ await R.turn(h, ['ko_again','ko_jab','ko_hard','ko_focus','ko_gloves'], e); await sleep(450); log.push((h.koHpG && h.koHpG.n) + ':' + h.status.fury + ':' + achGot('sp_ko_1')); await R.endTurn(); h.hp = h.maxHp; R.big(); }
  return {cap:KO_HP_CAP, log, n:h.koHpG && h.koHpG.n, got:achGot('sp_ko_1'), want:!!(h.koHpG && h.koHpG.n >= KO_HP_CAP)};""")
J['sp_ko_2'] = (['brawler'], ['knockout'], """
  R.fullhp(); const h = TT.hero(); h.maxHp = 60; h.hp = 10; R.big(); const e = R.live()[0];
  await R.turn(h, ['ko_lastresort'], e); const hp = h.hp; await R.killAll(); await sleep(400); return {hp, got:achGot('sp_ko_2'), want:hp === 1};""")
J['sp_ko_2n'] = (['brawler'], ['knockout'], """
  R.fullhp(); const h = TT.hero(); h.maxHp = 60; h.hp = 40; R.big(); const e = R.live()[0];
  await R.turn(h, ['ko_lastresort'], e); const hp = h.hp; await R.killAll(); await sleep(400); return {hp, got:achGot('sp_ko_2'), want:hp === 1};""")
J['sp_drunk_1'] = (['brawler'], ['drunkmaster'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; const out = [];
  const ks = ['swig','chaser','dmx_sober','dmx_jab','dmx_rinse','dmx_sober'];
  await R.turn(h, ks.slice(0, 5), e); const g5 = achGot('sp_drunk_1'); await R.turn(h, ks.slice(5), e, {energy:h.energy}); await sleep(400);
  return {g5, got:achGot('sp_drunk_1'), want:true};""")
J['sp_drunk_2'] = (['brawler'], ['drunkmaster'], """
  await R.room('boss', {biome:'citadel'}); R.fullhp(); const h = TT.hero(); R.big(); const E = R.live(); const cnt = () => R.live().filter(x => (x.status.poison | 0) > 0 && (x.status.burn | 0) > 0).length; const out = [];
  for(let i = 0; i < E.length; i++){ await R.turn(h, ['dmx_sober'], E[i], {energy:1}); await R.turn(h, ['dmx_rinse'], E[i], {energy:1}); out.push(cnt()); await sleep(100); if(i === E.length - 2) var g4 = achGot('sp_drunk_2'); }
  await sleep(500); return {n:E.length, out, g4, got:achGot('sp_drunk_2'), want:cnt() >= 5};""")
J['sp_street_1'] = (['brawler'], ['nightfighter'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; const o = cashOwed; let mx = 0; cashOwed = function(hh){ const n = o.apply(this, arguments); mx = Math.max(mx, n); return n; };
  await R.turn(h, ['callout','callout','blackledger','suckerpunch'], e); const m1 = mx, g1 = achGot('sp_street_1'); await R.endTurn(); R.fullhp(); R.big();
  await R.turn(h, ['callout','callout','blackledger','blackledger','interest','suckerpunch'], e, {energy:10}); await sleep(450); cashOwed = o;
  return {m1, g1, mx, got:achGot('sp_street_1'), want:mx >= 30};""")
J['sp_street_2'] = (['brawler'], ['nightfighter'], """
  R.fullhp(); const h = TT.hero(); R.big(); const log = []; let pk = 0;
  for(let t = 0; t < 8; t++){ await R.turn(h, ['callout','blackledger'], R.live()[0]); pk = Math.max(pk, (h.status.payback | 0) + (h.status.paybackNext | 0)); await R.endTurn(); pk = Math.max(pk, (h.status.payback | 0) + (h.status.paybackNext | 0)); R.fullhp(); R.big(); log.push(pk); }
  await sleep(450); return {log, got:achGot('sp_street_2'), want:pk >= 50};""")
J['sp_acolyte_1'] = (['eldritch'], ['acolyte'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; const log = []; let pk = 0;
  for(let t = 0; t < 14 && pk < 100; t++){ await R.turn(h, ['corruptstrike','corruptstrike','corruptstrike','tentacleguard','tentacleguard','voidgaze','voidgaze','deepmark'], e); pk = Math.max(pk, h.status.corruption | 0); log.push(pk); await sleep(80); await R.endTurn(); R.fullhp(); R.big(); h.status.sanity !== undefined && (h.status.sanity = 99); }
  await sleep(450); return {log, got:achGot('sp_acolyte_1'), want:pk >= 100};""")
J['sp_acolyte_2'] = (['eldritch'], ['acolyte'], "R.fullhp(); const h = TT.hero(); await R.winRun(); await sleep(300); return {cor:h.status.corruption | 0, got:achGot('sp_acolyte_2'), want:true};")
J['sp_acolyte_2n'] = (['eldritch'], ['acolyte'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; let pk = 0;
  for(let t = 0; t < 14 && pk < 50; t++){ await R.turn(h, ['corruptstrike','corruptstrike','corruptstrike','tentacleguard','tentacleguard','voidgaze','voidgaze','deepmark'], e); pk = Math.max(pk, h.status.corruption | 0); await sleep(80); await R.endTurn(); R.fullhp(); R.big(); h.status.sanity !== undefined && (h.status.sanity = 99); }
  await sleep(450); await R.killAll(); await R.winRun(); await sleep(300); return {pk, got:achGot('sp_acolyte_2'), want:pk < 50};""")
J['sp_dream_1'] = (['eldritch'], ['dreamweaver'], MULTI + """
  R.fullhp(); const h = TT.hero(); const n = await R.multi(3); R.fullhp(); R.big(); const E = R.live(); const o = nightmare; let nm = 0; nightmare = function(e){ nm++; return o.apply(this, arguments); };
  const log = [];
  for(let t = 0; t < 4 && nm < 3 && S.phase === 'hero'; t++){ for(const e of R.live()) await R.turn(h, ['sleepparalysis'], e, {energy:3}); log.push(nm); await sleep(200); }
  await sleep(450); nightmare = o; return {n, nm, log, got:achGot('sp_dream_1'), want:nm >= 3};""")
J['sp_dream_2'] = (['eldritch'], ['dreamweaver'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; const log = []; let pk = 0;
  for(let t = 0; t < 8 && pk < 10; t++){ await R.turn(h, ['sleepparalysis','luciddream','dw2_lucidstrike','dw2_lucidstrike'], e, {energy:10}); pk = Math.max(pk, h.dwLucid | 0); log.push(h.dwLucid | 0); await sleep(100); await R.endTurn(); R.fullhp(); R.big(); }
  await sleep(450); return {log, got:achGot('sp_dream_2'), want:pk >= 10};""")
J['sp_tide_1'] = (['eldritch'], ['tidecaller'], """
  R.fullhp(); const h = TT.hero(); R.big(); const log = []; let pk = 0; const mx = () => Math.max(0, ...servantsOf(h).map(s => s.atk));
  await R.turn(h, ['summonspawn'], null);
  for(let t = 0; t < 12 && pk < 100; t++){ await R.turn(h, ['feedbeast','feedbeast','feedbeast','feedbeast','feedfrenzy','feedbeast','feedbeast','feedbeast'], null); pk = Math.max(pk, mx()); log.push(pk); await sleep(80); await R.endTurn(); R.fullhp(); R.big(); }
  await sleep(450); return {log, got:achGot('sp_tide_1'), want:pk >= 100};""")
J['sp_tide_2'] = (['eldritch'], ['tidecaller'], """
  const ks = Object.keys(CARDS).filter(k => CARDS[k].spec === 'tidecaller' && /sleeping/i.test(cardDesc(newCard(k)))).map(k => k + ':' + cardDesc(newCard(k)).replace(/<[^>]+>/g, '').slice(0, 100));
  return {ks, got:achGot('sp_tide_2'), want:false};""")
J['sp_melody_2'] = (['singer'], ['melody'], """
  R.fullhp(); const h = TT.hero(); await R.turn(h, ['sgheadphones'], null); const hd = !!(h.sgRun && h.sgRun.head); await R.room('boss', {biome:'forest'}); await R.killAll(); await sleep(400); return {hd, got:achGot('sp_melody_2'), want:hd};""")
J['sp_melody_2n'] = (['singer'], ['melody'], """
  R.fullhp(); const h = TT.hero(); await R.room('boss', {biome:'forest'}); await R.killAll(); await sleep(400); return {hd:!!(h.sgRun && h.sgRun.head), got:achGot('sp_melody_2'), want:false};""")
J['sp_melody_1'] = (['singer'], ['melody'], """
  R.fullhp(); const h = TT.hero(); R.big(); const seen = new Set(); const log = [];
  for(let t = 0; t < 4 && !achGot('sp_melody_1'); t++){ await R.turn(h, ['sgchangemel'], h); (h.sgMel || []).forEach(m => seen.add(m)); log.push(JSON.stringify(h.sgMel) + ':' + JSON.stringify(h.m2pick || null).slice(0, 80)); 
    if(h.m2pick){ dispatch({t:'m2pick', h:h.id, v:0}); await TT.idle(); (h.sgMel || []).forEach(m => seen.add(m)); } await R.endTurn(); R.fullhp(); R.big(); (h.sgMel || []).forEach(m => seen.add(m)); }
  await sleep(450); return {log, seen:[...seen], got:achGot('sp_melody_1'), want:seen.size >= 3};""")
J['sp_diss'] = (['singer'], ['dissrapper'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; const o1 = sgOvation, o2 = sgShutdown, o3 = sgTumult; const c = {ov:0, sd:0, tu:0};
  sgOvation = async function(){ c.ov++; return o1.apply(this, arguments); }; sgShutdown = async function(){ c.sd++; return o2.apply(this, arguments); }; sgTumult = async function(){ c.tu++; return o3.apply(this, arguments); };
  const log = [];
  for(let t = 0; t < 10 && !(achGot('sp_diss_1') && achGot('sp_diss_2')); t++){ await R.turn(h, ['sgcrowdwork','sgcrowdwork','sgcrowdwork','sghook','sgopeningbars','sgbounce','sgroast'], e, {energy:10}); log.push(JSON.stringify(c) + ' cheer=' + (h.status.sgCheer | 0) + ' boo=' + (h.status.sgBoo | 0)); await sleep(100); await R.endTurn(); R.fullhp(); R.big(); }
  sgOvation = o1; sgShutdown = o2; sgTumult = o3; await sleep(450);
  return {c, log:log.slice(-4), g1:achGot('sp_diss_1'), g2:achGot('sp_diss_2'), got:achGot('sp_diss_1') === (c.ov > 0 && c.sd > 0) && achGot('sp_diss_2') === (c.tu >= 3), want:true};""")
J['sp_pop_1'] = (['singer', 'knight', 'mage', 'assassin'], ['popidol', 'templar', 'elemental', 'thief'], """
  R.fullhp(); const hs = heroList(); const idol = hs[0]; R.big(); const log = []; const tgt = hs[1];
  await R.turn(idol, ['sgpassmic'], tgt); log.push(tgt.status.sgSpotT | 0);
  for(let t = 0; t < 8 && !achGot('sp_pop_1'); t++){ await R.endTurn(); R.fullhp(); R.big(); await R.turn(idol, ['sgpassmic','sgextset'], tgt, {energy:3}); log.push((tgt.status.sgSpotT | 0) + ':' + sgInSpot(tgt)); await sleep(300); }
  await sleep(450); return {log, got:achGot('sp_pop_1'), want:true};""")
J['sp_pop_2'] = (['singer', 'knight', 'mage', 'assassin'], ['popidol', 'templar', 'elemental', 'thief'], """
  R.fullhp(); const hs = heroList(); const idol = hs[0]; R.big(); const seen = new Set(); const mark = () => hs.forEach(u => { if(sgInSpot(u)) seen.add(u.id); }); let g3 = null;
  for(let i = 0; i < 14 && seen.size < 4; i++){ await R.turn(idol, ['sgstepinto'], null); mark(); await sleep(100); await R.endTurn(); R.fullhp(); R.big(); mark(); if(seen.size === 3) g3 = achGot('sp_pop_2'); }   // Step Into the Light: Zufallsheld, 1 Runde
  await R.turn(idol, ['sgdivamoment'], hs[1]); mark(); await R.killAll(); await sleep(450); return {seen:seen.size, g3, got:achGot('sp_pop_2'), want:seen.size >= 4};""")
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
        ok = isinstance(r, dict) and r.get('got') == r.get('want')
        print('OK  ' if ok else 'FAIL', id, str(r)[:620], flush=True); res[id] = {'ok':ok, 'r':str(r)[:600]}
    print('errors:', errs[:5]); json.dump(res, open('/tmp/achtest/res_c3%s.json' % ('_hard' if HARD else ''), 'w'), indent=1)
    await b.close(); await p.stop()
asyncio.run(main())
