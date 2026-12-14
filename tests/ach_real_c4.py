# Spielerweg-Pruefung Klassen (Fortsetzung): Acolyte, Dreamweaver, Street Fighter, Melody, Diss Rapper, Pop Idol. HARDALL=1: Hard + alle Modifier.
from ach_real_lib import *
OV = open('/home/claude/dev/tests/ach_real_b.py').read().split('OV = r"""')[1].split('"""')[0]
CJ = open('/home/claude/dev/tests/ach_real_c1.py').read().split('CJ = r"""')[1].split('"""')[0]
J = {}
COR = """ const h = TT.hero(); R.big(); const e = R.live()[0]; let pk = 0; const log = [];
  for(let t = 0; t < 16 && pk < LIM && S.phase === 'hero'; t++){ await R.turn(h, ['ac2_drone','ac2_drone','ac2_drone','ac2_drone','ac2_drone','ac2_drone','ac2_drone','ac2_drone','ac2_drone','ac2_drone'], e, {energy:10}); pk = Math.max(pk, h.corruption | 0); log.push(h.corruption | 0); await sleep(120); await R.endTurn(); R.fullhp(); R.big(); }
  await sleep(450); """
J['sp_acolyte_1'] = (['eldritch'], ['acolyte'], "R.fullhp();" + COR.replace('LIM', '100') + "return {log:log.slice(-3), pk, got:achGot('sp_acolyte_1'), want:pk >= 100};")
J['sp_acolyte_2'] = (['eldritch'], ['acolyte'], "R.fullhp(); const h0 = TT.hero(); await R.winRun(); await sleep(300); return {cor:h0.corruption | 0, got:achGot('sp_acolyte_2'), want:true};")
J['sp_acolyte_2n'] = (['eldritch'], ['acolyte'], "R.fullhp();" + COR.replace('LIM', '55') + "await R.killAll(); await R.winRun(); await sleep(300); return {pk, got:achGot('sp_acolyte_2'), want:pk < 50};")
J['sp_dream_2'] = (['eldritch'], ['dreamweaver'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; const log = [];
  for(let t = 0; t < 8 && (h.dwLucid | 0) < 10 && S.phase === 'hero'; t++){
    h.energy = 10; for(const k of ['sleepparalysis','dw2_recurring']){ const c = newCard(k); h.hand.push(c); dispatch({t:'play', h:h.id, card:c.id, target:e.id}); await TT.idle(); }
    for(let q = 0; q < 3; q++){ const dc = h.hand.find(c => c.dwCopy); if(!dc) break; dispatch({t:'play', h:h.id, card:dc.id, target:e.id}); await TT.idle(); }
    const rl = newCard('dw2_relive'); h.hand.push(rl); dispatch({t:'play', h:h.id, card:rl.id}); await TT.idle(); const dc2 = h.hand.find(c => c.dwCopy); if(dc2){ dispatch({t:'play', h:h.id, card:dc2.id, target:e.id}); await TT.idle(); }
    log.push(h.dwLucid | 0); await sleep(300); await R.endTurn(); R.fullhp(); R.big(); }
  await sleep(450); return {log, got:achGot('sp_dream_2'), want:(h.dwLucid | 0) >= 10 || log.some(x => x >= 10)};""")
J['sp_street_2'] = (['brawler', 'knight'], ['nightfighter', 'templar'], """
  R.fullhp(); const hs = heroList(); const h = hs[0], ally = hs[1]; R.big(); const e = R.live()[0]; let pk = 0; const log = [];
  const pb = () => (h.status.payback | 0) + (h.status.paybackNext | 0);
  for(let t = 0; t < 5 && pk < 50; t++){ await R.turn(h, ['blackledger','blackledger','callout','callout','callout','interest'], e, {energy:10}); const st = e.status.owed | e.status.deserves | 0; log.push('stack=' + JSON.stringify(Object.entries(e.status).filter(([k]) => /owe|deserv|beat/i.test(k)))); await R.turn(ally, ['pholystrike'], e); pk = Math.max(pk, pb()); log.push('pb=' + pb()); await sleep(300); await R.endTurn(); pk = Math.max(pk, pb()); R.fullhp(); R.big(); }
  await sleep(450); return {log:log.slice(0, 6), pk, got:achGot('sp_street_2'), want:pk >= 50};""")
J['sp_melody_1'] = (['singer'], ['melody'], """
  R.fullhp(); const h = TT.hero(); R.big(); const seen = new Set(); const log = [];
  for(const m of ['drive', 'lament', 'melancholy']){ const c = newCard('sgchangemel'); h.hand.push(c); h.energy = 10; dispatch({t:'play', h:h.id, card:c.id, target:h.id, opt:m}); await TT.idle(); await sleep(150); (h.sgMel || []).forEach(x => seen.add(x)); log.push(JSON.stringify(h.sgMel)); await R.endTurn(); R.fullhp(); R.big(); (h.sgMel || []).forEach(x => seen.add(x)); if(m === 'drive') var g2 = achGot('sp_melody_1'); }
  await sleep(450); return {log, seen:[...seen], got:achGot('sp_melody_1'), want:seen.size >= 3};""")
J['sp_diss'] = (['singer'], ['dissrapper'], """
  R.fullhp(); const h = TT.hero(); R.big(); const e = R.live()[0]; const o1 = sgOvation, o2 = sgShutdown, o3 = sgTumult; const c = {ov:0, sd:0, tu:0};
  sgOvation = async function(){ c.ov++; return o1.apply(this, arguments); }; sgShutdown = async function(){ c.sd++; return o2.apply(this, arguments); }; sgTumult = async function(){ c.tu++; return o3.apply(this, arguments); };
  const log = [];
  for(let t = 0; t < 12 && S.phase === 'hero' && !(c.ov && c.sd && c.tu >= 3); t++){ await R.turn(h, ['sgcrowdwork','sgcrowdwork','sgcrowdwork','sgcrowdwork','sghook','sgopeningbars','sgcrowdwork','sgroast'], k => (c.ov + c.sd + t) % 2 ? e : h, {energy:10}); log.push(JSON.stringify(c) + ' cheer=' + (h.status.sgCheer | 0) + ' boo=' + (h.status.sgBoo | 0) + ' keys=' + Object.keys(h.status).filter(k => /sg/.test(k)).join(',')); await sleep(100); await R.endTurn(); R.fullhp(); R.big(); }
  sgOvation = o1; sgShutdown = o2; sgTumult = o3; await sleep(450);
  return {c, log:log.slice(-2), g1:achGot('sp_diss_1'), g2:achGot('sp_diss_2'), got:(achGot('sp_diss_1') === (c.ov > 0 && c.sd > 0)) && (achGot('sp_diss_2') === (c.tu >= 3)), want:true};""")
J['sp_pop_2'] = (['singer', 'knight', 'mage', 'assassin'], ['popidol', 'templar', 'elemental', 'thief'], """
  R.fullhp(); const hs = heroList(); const idol = hs.find(u => u.spec === 'popidol'); R.big(); const seen = new Set(); const mark = () => hs.forEach(u => { if(sgInSpot(u)) seen.add(u.id); }); let g3 = null; const log = [];
  mark(); const others = hs.filter(u => u !== idol);
  for(let i = 0; i < 14 && seen.size < 4; i++){ await R.turn(idol, ['sgstepinto'], null); mark(); log.push(hs.map(u => sgInSpot(u) ? 1 : 0).join('') + '|' + hs.map(u => u.spec + (u.status.sgSpotT | 0)).join(',') + '|' + (S.sgSpot || []).join(',')); await sleep(100); await R.endTurn(); R.fullhp(); R.big(); mark(); if(seen.size === 3) g3 = achGot('sp_pop_2'); }
  await R.turn(idol, ['sgdivamoment'], others[0]); mark(); await R.killAll(); await sleep(450); return {log, seen:seen.size, g3, got:achGot('sp_pop_2'), want:seen.size >= 4};""")
J['sp_pop_2n'] = (['singer', 'knight', 'mage', 'assassin'], ['popidol', 'templar', 'elemental', 'thief'], """
  R.fullhp(); const hs = heroList(); const idol = hs.find(u => u.spec === 'popidol'); R.big(); const seen = new Set(); const mark = () => hs.forEach(u => { if(sgInSpot(u)) seen.add(u.id); });
  mark(); const others = hs.filter(u => u !== idol);
  for(let i = 0; i < 2; i++){ await R.turn(idol, ['sgstepinto'], null); mark(); await sleep(100); await R.endTurn(); R.fullhp(); R.big(); mark(); }
  await R.killAll(); await sleep(450); return {seen:seen.size, got:achGot('sp_pop_2'), want:false};""")
J['sp_pop_1'] = (['singer', 'knight', 'mage', 'assassin'], ['popidol', 'templar', 'elemental', 'thief'], """
  R.fullhp(); const hs = heroList(); const idol = hs.find(u => u.spec === 'popidol'); const A = hs.find(u => sgInSpot(u) && u !== idol), B = hs.find(u => u !== idol && u !== A); R.big(); const log = [];
  await R.turn(idol, ['sgpassmic'], B); log.push(hs.map(u => u.status.sgSpotT | 0).join(''));
  for(let t = 0; t < 9 && !achGot('sp_pop_1'); t++){ await sleep(300); await R.endTurn(); R.fullhp(); R.big(); await R.turn(idol, ['sgcrowdwork','sgcrowdwork','sgextset'], idol, {energy:3}); log.push(hs.map(u => u.status.sgSpotT | 0).join('') + ' cheer=' + (idol.status.sgCheer | 0)); }
  await sleep(450); return {log, got:achGot('sp_pop_1'), want:true};""")
HARD = os.environ.get('HARDALL') == '1'
MODS8 = ['tightPockets', 'dimDoses', 'eliteEscort', 'inflation', 'fragileGems', 'abyssCurse', 'shortFuse', 'fogOfWar']
async def main():
    only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
    p, b, pg, errs = await rlaunch(); await pg.evaluate(OV); await pg.evaluate(CJ); res = {}
    for id, (party, specs, js) in J.items():
        if only and id not in only: continue
        o = {'specs':specs}
        if HARD: o.update({'diff':'hard', 'mods':MODS8})
        r = await scen(pg, party, o, js, 300)
        ok = isinstance(r, dict) and r.get('got') == r.get('want')
        print('OK  ' if ok else 'FAIL', id, str(r)[:620], flush=True); res[id] = {'ok':ok, 'r':str(r)[:600]}
    print('errors:', errs[:5]); json.dump(res, open('/tmp/achtest/res_c4%s.json' % ('_hard' if HARD else ''), 'w'), indent=1)
    await b.close(); await p.stop()
asyncio.run(main())
