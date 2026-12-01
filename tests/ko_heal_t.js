let R0;
const h = S.heroes.brawler; const errs = []; let n = 0; const ck = (c, m) => { n++; if(!c) errs.push(m); };
const wq = async () => { for(let i=0;i<400 && busy();i++) await new Promise(r=>setTimeout(r,25)); };
const cases = [];
async function run(lbl, setup){
  for(const e of S.enemies){ if(e.dead) continue; e.hp = e.maxHp = 400; e.block = 0; e.status = {}; }
  if(alive().length < 2) return;
  h.maxHp = 150; h.hp = 60; h.status = {fury:10}; h.koTimes = 0; h.koLast = false; h.koAM = false; h.koOver = false; h.koFeint = false; h.koFocus = null;
  setup();
  const pv = koPunchHealPv(h, false), tipHtml = furyTipHTML(h), tipM = (tipHtml.match(/Heals <b>([^<]*) HP/) || [])[1];
  const plan = koPunchPlan(h, false), planD = Object.fromEntries([...plan.byT].map(([e, r]) => [e.id, r.hp]));
  const tipD = {}; for(const m of tipHtml.matchAll(/<b>(\d+)<\/b> damage to ([^<(,]+)/g)){ const e = S.enemies.find(x => x.name === m[2].trim()); if(e) tipD[e.id] = +m[1]; }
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
R0 = alive().length;
// Namen: kein sichtbares „Knockout Punch“ mehr
const txt = [JSON.stringify(Object.values(STATUS).map(x => { try { return x.tip ? x.tip(2, h) : ''; } catch(e){ return ''; } })), JSON.stringify(GLOSS_STATUS), String(GEM_TYPES.bellgem.fx()), furyTipHTML(h), JSON.stringify((SPECS.brawler || []).find(x => x.id === 'knockout'))].join(' ');
ck(!/Knockout Punch/.test(txt), 'name: Knockout Punch still visible ' + (txt.match(/.{60}Knockout Punch.{20}/) || [''])[0]);
ck((S.history || []).some(e => e.what === 'Counter Punch'), 'history label Counter Punch');
return {alive:R0, n, errs, cases, hist: (S.heroes.brawler.el && 1)};
