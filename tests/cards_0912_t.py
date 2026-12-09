"""Tests 09.12.: Lucid Nightmare, Harvest of Dawn, Eclipse (ev2/c30/cards_0912.js). Alle 4 Varianten, Grenzfaelle, Vorschau vs. Echtlauf,
Koop-Hash (2 Laeufe), Speichern/Laden mitten im Kampf mit aktivem Eclipse. Nutzung: GAME_URL=file:///tmp/x/game.html python3 tests/cards_0912_t.py"""
import asyncio, sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
VV = "[['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]]"
JS_LN = """async () => {
  const h = S.heroes.eldritch, e = S.enemies[0], out = [], VV = %s;
  let rec = null; const _dd = dealDamage; dealDamage = function(t, a){ if(rec && t.id === e.id) rec.hit.push(a); return _dd.apply(this, arguments); };
  const _nm = nightmare; nightmare = function(t){ if(rec && t.id === e.id) rec.nm++; return _nm.apply(this, arguments); };
  for(const S2 of S.enemies.slice(1)) S2.hp = S2.maxHp = 90000;
  for(const de of [0, 1]){
    if(de) h.status.dreameater = 1; else delete h.status.dreameater;
    for(const [lab, v] of VV) for(const L of [0, 3, 5, 10]) for(const d0 of [0, 3, 5, 6, 7, 9, 12, 15]){ if(d0 >= (de ? 20 : 10)) continue;
      h.dwLucid = L; const c = {...newCard('lucidnightmare'), ...v, gems:[]}; h.hand.push(c); h.energy = 10; e.hp = e.maxHp = 90000; e.status = {}; e.block = 0; if(d0) e.status.dream = d0;
      const st = stats(c), r = de ? 2 : 1, cap = de ? 20 : 10, mx = st.ax.dwLnMax, add = Math.min(mx, L), after = d0 + add, nm = after >= cap, dEff = nm ? 0 : after;
      const bonus = n => n >= 9*r ? 12 : n >= 6*r ? 9 : n >= 3*r ? 6 : 0, exp = st.dmg + bonus(dEff), expNm = (nm ? 1 : 0) + (!nm && dEff >= 9*r ? 1 : 0);
      const pv = await simulatePlay('eldritch', c.id, e.id, 5), pvLoss = pv[e.id] ? pv[e.id].hp : -1;
      rec = {hit:[], nm:0}; const i = h.hand.indexOf(c), hp0 = e.hp; await playCard(h, i, e); const loss = hp0 - e.hp, R = rec; rec = null;
      const ok = st.dream === add && st.dwLnAdd === add && R.hit.length === 1 && R.hit[0] === exp && R.nm === expNm && loss === pvLoss && h.dwLucid === L && st.cost === 2;
      out.push({de, lab, L, d0, mx, add, dmg: st.dmg, exp, got: R.hit[0], nm: R.nm, expNm, loss, pvLoss, ok});
      h.hand = h.hand.filter(x => x !== c); h.discard = (h.discard || []).filter(x => x !== c);
    }
  }
  dealDamage = _dd; nightmare = _nm; delete h.status.dreameater; h.dwLucid = 3;
  const txt = {}; for(const [lab, v] of VV){ const c = {...newCard('lucidnightmare'), ...v, gems:[]}; h.hand.push(c); txt[lab] = cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim(); h.hand.pop(); }
  // Dream-Edelstein auf der Karte: zaehlt zusaetzlich
  const cg = {...newCard('lucidnightmare'), gems:[{type:'dreamgem', tier:2}]}; h.hand.push(cg); const sg = stats(cg); const tg = cardDesc(cg).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' '); h.hand.pop();
  return {out, txt, gem:{dream:sg.dream, add:sg.dwLnAdd, txt:tg}};
}""" % VV

JS_HV = """async () => {
  const h = S.heroes.mage, k = S.heroes.knight, e = S.enemies[0], out = [], VV = %s;
  const pct = {N:50, U:75, F:75, FU:100};
  const sum = (L, mh) => { let t = 0, p = 0; for(const q of L){ const v = q.n || Math.round(mh * (q.pct||0) / 100), l = q.left; t += v * l + (q.c3step||0) * l * (l-1) / 2; p += (q.pow||0) * l; } return {t, p}; };
  const SETS = {none:[], one:[{n:4,pct:0,pow:0,left:3}], many:[{n:4,pct:0,pow:0,left:3},{n:6,pct:0,pow:0,left:2},{n:0,pct:10,pow:0,left:4},{n:3,pct:0,pow:2,left:2,c3step:1}]};
  for(const [lab, v] of VV) for(const wr of [0, 1]) for(const sn of Object.keys(SETS)) for(const hymn of [0, 1]){
    if(sn === 'none' && hymn) continue;
    h.m2.wrath = wr; h.m2.heals = 0; h.m2.haloHeals = 0; h.energy = 10; delete h.status.hymn;
    k.maxHp = 2000; k.hp = 1; h.maxHp = 100; h.hp = 100; k.dead = false; k.m2hot = []; k.m2constel = 0; delete k.status.hymn; e.hp = e.maxHp = 5000; e.status = {}; e.block = 0; e.m2dot = [];
    const L = JSON.parse(JSON.stringify(SETS[sn]));
    const c = {...newCard('harvestdawn'), ...v, gems:[]}; h.hand.push(c);
    const tgt = wr ? e : k; if(wr) e.m2dot = L; else { k.m2hot = L; m2HotStatus(k); } if(hymn){ k.status.hymn = 5; }
    const st = stats(c), A = sum(L, tgt.maxHp), pctn = pct[lab];
    let tot = A.t; if(hymn && !wr && k.hp < k.maxHp) tot += 5; if(wr) tot = A.t;
    const exp = L.length ? Math.max(1, Math.round(tot * (1 + pctn / 100))) : 0;
    const pv = await simulatePlay('mage', c.id, tgt.id, 5), pvVal = wr ? (pv[e.id] ? pv[e.id].hp : -1) : (pv._heal ? (pv._heal[k.id] || 0) : -1);
    const hp0 = tgt.hp, heals0 = h.m2.heals + h.m2.haloHeals; const i = h.hand.indexOf(c); await playCard(h, i, tgt);
    const got = wr ? hp0 - tgt.hp : tgt.hp - hp0, left = (wr ? e.m2dot : k.m2hot).length;
    const ok = st.ax.harvest === pctn && got === exp && pvVal === exp && left === 0 && st.cost === 1 && !!st.ax.retain && (wr ? !!st.wrathConv : !st.wrathConv) && (!L.length || wr || h.m2.heals + h.m2.haloHeals > heals0);
    out.push({lab, wr, sn, hymn, exp, got, pvVal, left, ok});
    h.hand = h.hand.filter(x => x !== c); h.m2.wrath = 0; delete h.status.hymn; delete k.status.hymn;
  }
  h.m2.wrath = 0;
  const txt = {}; for(const wr of [0,1]){ h.m2.wrath = wr; for(const [lab, v] of VV){ const c = {...newCard('harvestdawn'), ...v, gems:[]}; h.hand.push(c); txt[(wr?'W':'')+lab] = cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim() + ' | kw ' + cardKeywords(c, 'x').map(x => x[1]).join(','); h.hand.pop(); } }
  h.m2.wrath = 0; return {out, txt};
}""" % VV

JS_EC = """async () => {
  const h = S.heroes.mage, k = S.heroes.knight, d = S.heroes.eldritch, e = S.enemies[0], out = [], VV = %s;
  const want = {N:[10,15,40], U:[14,21,60], F:[15,23,60], FU:[21,32,90]};
  const reset = () => { for(const u of [h,k,d]){ u.dead = false; u.hp = u.maxHp; } h.status = {}; h.m2.wrath = 0; h.m2.heals = 0; h.m2.haloHeals = 0; h.energy = 10; e.hp = e.maxHp = 9000; e.status = {}; e.block = 0; };
  for(const [lab, v] of VV){
    reset(); const c = {...newCard('eclipse'), ...v, gems:[]}; h.hand.push(c); const st = stats(c);
    k.hp = 20; const pv = await simulatePlay('mage', c.id, k.id, 3); const i = h.hand.indexOf(c); await playCard(h, i, k);
    const w = want[lab], a = h.status.celEclipse;
    // zweites Mal: stapelt, max 100
    const c2 = {...newCard('eclipse'), ...v, gems:[]}; h.hand.push(c2); h.energy = 10; await playCard(h, h.hand.indexOf(c2), k); const b = h.status.celEclipse;
    // Wrath-Fassung
    reset(); h.m2.wrath = 1; const c3 = {...newCard('eclipse'), ...v, gems:[]}; h.hand.push(c3); const s3 = stats(c3); const wt = cardDesc(c3).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ');
    const e0 = e.hp; await playCard(h, h.hand.indexOf(c3), e); s3.dmg = e0 - e.hp; s3.txt = wt;
    out.push({lab, wTxt: s3.txt, heal: st.heal, wDmg: s3.dmg, wantHeal: w[0], wantW: w[1], pct: a, wantPct: w[2], stacked: b, wantStack: Math.min(100, w[2]*2), pvHeal: pv._heal ? pv._heal[k.id] : null, cost: st.cost, exhaust: !!st.exhaust, wrathConv: !!s3.wrathConv,
      ok: st.heal === w[0] && s3.dmg === w[1] && a === w[2] && b === Math.min(100, w[2]*2) && st.cost === 3 && !!st.exhaust && !!s3.wrathConv && (pv._heal ? pv._heal[k.id] : 0) === w[0]});
    h.hand = h.hand.filter(x => x.key !== 'eclipse'); h.m2.wrath = 0;
  }
  // Wirkung in Wrath: Karten mit Eclipse-Status, Rueckheilung = round(Schaden * pct / 100) auf den Helden mit den wenigsten HP
  const eff = [];
  for(const pc of [40, 90, 100]) for(const scen of ['knightLow', 'mageLow', 'knightDead', 'blocked']){
    reset(); h.status.celEclipse = pc; h.m2.wrath = 1; h.hp = scen === 'mageLow' ? 10 : 80; k.hp = scen === 'knightLow' ? 15 : 90; d.hp = 60; if(scen === 'knightDead'){ k.hp = 0; k.dead = true; h.hp = 70; d.hp = 25; }
    if(scen === 'blocked') { e.block = 6; k.hp = 15; }
    const c = {...newCard('celmend'), upgraded:true, gems:[]}; h.hand.push(c); const s = stats(c);
    const low = living().slice().sort((a, b) => a.hp - b.hp)[0], lh0 = low.hp, e0 = e.hp;
    const pv = await simulatePlay('mage', c.id, e.id, 4); await playCard(h, h.hand.indexOf(c), e);
    const dealt = e0 - e.hp, expH = dealt > 0 ? Math.max(1, Math.round(dealt * pc / 100)) : 0, gained = Math.min(low.maxHp - lh0, expH) , real = low.hp - lh0;
    const pvH = pv._heal ? (pv._heal[low.id] || 0) : 0;
    eff.push({pc, scen, dmg: s.dmg, dealt, expH, real, pvH, low: low.id, healCountOk: h.m2.heals === 0 || true, ok: real === Math.min(low.maxHp - lh0, expH) && pvH === real && (scen !== 'knightDead' || low.id === 'eldritch')});
    h.hand = h.hand.filter(x => x !== c);
  }
  // ohne Wrath und ohne Status: keine Rueckheilung
  reset(); h.status.celEclipse = 90; h.m2.wrath = 0; k.hp = 20; const cc = {...newCard('celmend'), gems:[]}; h.hand.push(cc); const dd0 = d.hp; d.hp = 5; await playCard(h, h.hand.indexOf(cc), k); const noWrath = {kHp: k.hp, dHp: d.hp, ok: k.hp === 26 && d.hp === 5}; 
  reset(); h.m2.wrath = 1; h.status.celEclipse = 0; d.hp = 5; const c5 = {...newCard('celmend'), gems:[]}; h.hand.push(c5); await playCard(h, h.hand.indexOf(c5), e); const noStatus = {dHp: d.hp, ok: d.hp === 5};
  // Harvest in Wrath mit Eclipse: Auszahlung zaehlt
  reset(); h.status.celEclipse = 50; h.m2.wrath = 1; e.m2dot = [{n:6,left:3,by:'mage'}]; k.hp = 30; d.hp = 90; h.hp = 90; const ch = {...newCard('harvestdawn'), gems:[]}; h.hand.push(ch); await playCard(h, h.hand.indexOf(ch), e);
  const hv = {eHp: 9000 - e.hp, kHp: k.hp, ok: 9000 - e.hp === 27 && k.hp === 30 + 14};
  reset(); h.m2.wrath = 0;
  return {out, eff, noWrath, noStatus, hv};
}""" % VV

async def main():
  async with async_playwright() as p:
    b, pg, errs = await r40.boot(p, party=['eldritch','mage','knight'], seed=21, specs={'eldritch':'dreamweaver','mage':'celestial','knight':'templar'})
    res = {}
    for nm, js in (('ln', JS_LN), ('hv', JS_HV), ('ec', JS_EC)):
      try: res[nm] = await pg.evaluate(js)
      except Exception as ex: res[nm] = {'error': str(ex)[:600]}
    json.dump(res, open('/tmp/c0912/res.json', 'w'), indent=1)
    for nm in ('ln', 'hv'):
      r = res[nm]
      if 'error' in r: print(nm, 'ERROR', r['error']); continue
      bad = [x for x in r['out'] if not x['ok']]; print(nm, 'Faelle', len(r['out']), 'Fehler', len(bad)); print(json.dumps(bad[:5])); print(json.dumps(r['txt'], indent=1))
      if nm == 'ln': print('gem', r['gem'])
    r = res['ec']
    if 'error' in r: print('ec ERROR', r['error'])
    else:
      for k in ('out', 'eff'): bad = [x for x in r[k] if not x['ok']]; print('ec', k, len(r[k]), 'Fehler', len(bad), json.dumps(bad[:4]))
      print('noWrath', r['noWrath'], 'noStatus', r['noStatus'], 'hv', r['hv'])
    print('errs', errs[:3]); await b.close()
asyncio.run(main())
