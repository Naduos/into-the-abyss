let R0;
const h = S.heroes.brawler; const errs = []; let n = 0; const ck = (c, m) => { n++; if(!c) errs.push(m); };
const wq = async () => { for(let i=0;i<400 && busy();i++) await new Promise(r=>setTimeout(r,25)); };
const cases = [];
async function run(lbl, setup){
  for(const e of S.enemies){ if(e.dead) continue; e.hp = e.maxHp = 400; e.block = 0; e.status = {}; }
  if(alive().length < (lbl.startsWith('variant') || lbl.includes('bonus') ? 1 : 2)) return;
  h.maxHp = 150; h.hp = 60; h.status = {fury:10}; h.koTimes = 0; h.koLast = false; h.koAM = false; h.koOver = false; h.koFeint = false; h.koFocus = null;
  setup();
  const pv = koPunchHealPv(h, false), tipHtml = furyTipHTML(h), tipM = (tipHtml.match(/Heals <b>([^<]*) HP/) || [])[1];
  const plan = koPunchPlan(h, false), planD = Object.fromEntries([...plan.byT].filter(([e, r]) => r.hp > 0).map(([e, r]) => [e.id, r.hp]));
  const tipD = {}; for(const m of tipHtml.matchAll(/<b>(\d+)<\/b> damage to ([^<(,]+)/g)){ const e = S.enemies.find(x => x.name === m[2].trim()); if(e && +m[1] > 0) tipD[e.id] = +m[1]; }
  const chip = lbl.startsWith('multi') ? null : await c3SimPunch(), chipD = chip ? Object.fromEntries(Object.entries(chip).map(([k, v]) => [k, v.hp])) : null;
  const hp0 = h.hp, mx0 = h.maxHp, e0 = new Map(S.enemies.map(e => [e, e.hp]));
  const hl0 = (S.hist || []).length;
  S._koEnd = true; await checkPunch(h); S._koEnd = false; await wq();
  const toHp = S.enemies.reduce((a, e) => a + Math.max(0, e0.get(e) - Math.max(0, e.hp)), 0);
  const healed = (h.hp - hp0) - (h.maxHp - mx0);
  const realD = {}; for(const e of S.enemies){ const d = e0.get(e) - Math.max(0, e.hp); if(d > 0) realD[e.id] = d; }
  if(!lbl.startsWith('multi')){ const J = JSON.stringify; ck(J(planD) === J(realD), `${lbl}: plan ${J(planD)} real ${J(realD)}`); ck(J(tipD) === J(realD), `${lbl}: tooltip dmg ${J(tipD)} real ${J(realD)}`); ck(J(chipD) === J(realD), `${lbl}: chip ${J(chipD)} real ${J(realD)}`); }   // HP-Gewinn ohne +1-Max-HP-Anteil
  const want = Math.min(Math.floor(toHp * PUNCH_HEAL), mx0 - hp0), np = (h.status.fury || 0) >= 0 && lbl.startsWith('multi') ? 2 : 1;
  cases.push({lbl, dmg:JSON.stringify(realD), toHp, healed, want, pv, tip:tipM, maxHpGain:h.maxHp - mx0});
  ck(np === 2 ? Math.abs(healed - want) <= 1 : healed === want, `${lbl}: healed ${healed} want ${want}`); ck(np === 2 ? pv > 0 && pv < want : pv === Math.floor(toHp * PUNCH_HEAL), `${lbl}: preview ${pv} want ${want}`); ck(String(tipM) === String(pv), `${lbl}: tooltip ${tipM}`);
}
await run('big survive (>200)', () => { h.status.power = 8; h.status.strength = 20; const t = koTarget(h); t.hp = t.maxHp = 2000; });
await run('block absorbs', () => { h.status.power = 8; h.status.strength = 20; const t = koTarget(h); t.hp = t.maxHp = 2000; t.block = 100; });
await run('multi fury (25 Fury, 2 punches)', () => { h.status.fury = 25; h.status.strength = 15; });
await run('full HP', () => { h.hp = h.maxHp; h.status.strength = 20; });
await run('vulnerable+mark', () => { const t = koTarget(h); t.status.vulnerable = 2; t.status.mark = 20; h.status.strength = 10; });
await run('strength + reach (2 targets)', () => { h.status.strength = 3; h.status.reach = 1; alive().forEach((e, i) => e.hp = 300 - i); });
await run('Again x3 (koTimes)', () => { h.koTimes = 3; h.status.strength = 10; const t = koTarget(h); t.hp = 90; alive().forEach(e => { if(e !== t) e.hp = 300; }); });
await run('target dies (overkill)', () => { h.status.power = 8; h.status.strength = 20; const t = koTarget(h); alive().forEach(e => e.hp = 50); t.hp = 60; });

// --- 01.12.: Varianten (normal/Upgrade/Foil/Foil+Upgrade): Vorschau == Tooltip == echt; Upgrade = +5 % Ziel-Max-HP
const pc = punchCardOf(h), V = {};
for(const [n, u, f] of [['n',0,0],['u',1,0],['f',0,1],['fu',1,1]]){
  pc.upgraded = !!u; pc.foil = !!f;
  await run('variant ' + n, () => { h.status.strength = 4; const t = koTarget(h); t.hp = t.maxHp = 1000; });
  const s = stats(pc); V[n] = {dmg:s.punchDmg, ehp:s.punchEhp, real:cases[cases.length - 1].dmg};
  ck(s.punchEhp === (u ? 5 : 0), 'variant ' + n + ' ehp');
}
pc.upgraded = false; pc.foil = false;
ck(V.n.real !== V.u.real && V.n.real !== V.f.real && V.u.real !== V.fu.real, 'variants differ ' + JSON.stringify(V));
// 01.12.: Overcharged-Bonus: Fury 10/14/15/19/20 (+25 = 2 Schläge 120 % dann 60 %): Anzahl Schläge, Schaden exakt, Vorschau == Tooltip == Chip == echt, Heilung, Verlauf
{ let base = 0;
  for(const [f, fr] of [[10, 0], [14, 0], [15, .6], [19, .6], [20, 1.2]]){
    const hl = (S.history || []).length;
    await run((f >= 20 ? 'multi' : 'variant') + ' bonus fury ' + f, () => { h.status.fury = f; h.status.strength = 4; const t = koTarget(h); t.hp = t.maxHp = 2000; });
    const c = cases[cases.length - 1], dmg = Object.values(JSON.parse(c.dmg))[0] || 0;
    if(f === 10) base = dmg;
    const hs = (S.history || []).slice(hl).filter(e => /^Counter Punch/.test(e.what)), bo = hs.filter(e => /bonus/.test(e.what));
    const exp1 = base + (fr ? Math.max(1, Math.round(base * fr)) : 0);
    if(f >= 20){ h.status = {fury:f, strength:4}; const pl = koPunchPlan(h, false), pd = Object.values(Object.fromEntries([...pl.byT].map(([e, r]) => [e.id, r.hp])))[0]; ck(pd === exp1, `bonus ${f}: plan first punch ${pd} want ${exp1}`); ck(dmg > exp1, `bonus ${f}: 20 Fury = 2 punches, real ${dmg}`); }
    else ck(dmg === exp1, `bonus ${f}: dmg ${dmg} want ${exp1}`);
    ck(bo.length === (fr ? 1 : 0) && (!fr || bo[0].what === `Counter Punch (bonus ${Math.round(fr * 100)}%)`), `bonus ${f}: history ${hs.map(e => e.what)}`);
    ck(fr === 0 || /Overcharged/.test(furyTipHTML(Object.assign(h, {status:{fury:f, strength:4}}))), `bonus ${f}: tooltip line`);
    ck(fr !== 0 || !/Overcharged:/.test(furyTipHTML(Object.assign(h, {status:{fury:f, strength:4}}))), `bonus ${f}: no tooltip line`);
  }
  // 25 Fury: erster Schlag 120 %, zweiter (Rest 15) 60 %
  for(const e of S.enemies){ if(e.dead) continue; e.hp = e.maxHp = 5000; e.block = 0; e.status = {}; }
  h.maxHp = 150; h.hp = 60; h.status = {fury:25, strength:4}; h.koTimes = 0; h.koOver = false; const hl = (S.history || []).length;
  S._koEnd = true; await checkPunch(h); S._koEnd = false; await wq();
  const hn = (S.history || []).slice(hl).filter(e => /^Counter Punch/.test(e.what)).map(e => e.what);
  ck(JSON.stringify(hn) === JSON.stringify(['Counter Punch', 'Counter Punch (bonus 120%)', 'Counter Punch (bonus 60%)']), 'fury 25 history ' + hn);
  ck(h.status.fury === 5, 'fury 25 left ' + h.status.fury);
  cases.push({bonusBase:base, hist25:hn}); }
// Last Resort: feuert sofort trotz Verzögerung (Overcharge); Guard-Treffer zählen trotz Standing Strong
{ const LR = newCard('ko_lastresort'); h.hand.push(LR); h.energy = 10; h.status = {fury:3, guard:3}; h.koOver = true; h.koDelayR = S.round; h.maxHp = 100; h.hp = 100;
  for(const e of S.enemies) if(!e.dead){ e.hp = e.maxHp = 400; e.block = 0; e.status = {}; }
  const e0 = new Map(S.enemies.map(e => [e.id, e.hp])), mx = h.maxHp;
  S.active = h.id; await dispatch({t:'play', h:h.id, card:LR.id}); await wq();
  ck(S.enemies.some(e => !e.dead && e.hp < e0.get(e.id)), 'Last Resort: punch did not fire instantly');
  ck(h.koDelayR == null, 'Last Resort: delay not cleared'); ck(h.maxHp <= mx - 8 + 2 * 3, 'Last Resort max HP loss 8 ' + h.maxHp);
  h.status = {guard:3}; h.guardLock = true; h.koGuardLost = 0; const en = alive()[0]; S.actor = en; dealDamage(h, 5); dealDamage(h, 5); S.actor = null; h.guardLock = false;
  ck(h.koGuardLost === 2 && h.status.guard === 3, 'guard hits counted under lock ' + h.koGuardLost); }
// Down With All of You: Upgrade 4 Power, wirkt wirklich
{ h.status = {koSplash:1}; const d = newCard('ko_down'); d.upgraded = true; h.hand.push(d); h.energy = 10; S.active = h.id; await dispatch({t:'play', h:h.id, card:d.id}); await wq();
  ck((h.status.power || 0) === 4 && h.status.koAoe, 'Down+ gives 4 power ' + JSON.stringify(h.status)); }
cases.push({variants:V});
R0 = alive().length;
// Namen: kein sichtbares „Knockout Punch“ mehr
const txt = [JSON.stringify(Object.values(STATUS).map(x => { try { return x.tip ? x.tip(2, h) : ''; } catch(e){ return ''; } })), JSON.stringify(GLOSS_STATUS), String(GEM_TYPES.bellgem.fx()), furyTipHTML(h), JSON.stringify((SPECS.brawler || []).find(x => x.id === 'knockout'))].join(' ');
ck(!/Knockout Punch/.test(txt), 'name: Knockout Punch still visible ' + (txt.match(/.{60}Knockout Punch.{20}/) || [''])[0]);
ck((S.history || []).some(e => e.what === 'Counter Punch'), 'history label Counter Punch');
return {alive:R0, n, errs, cases, hist: (S.heroes.brawler.el && 1)};
