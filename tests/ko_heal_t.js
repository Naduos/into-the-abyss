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
  const hp0 = h.hp, mx0 = h.maxHp, e0 = new Map(S.enemies.map(e => [e, e.hp]));
  const hl0 = (S.hist || []).length;
  S._koEnd = true; await checkPunchInner(h); S._koEnd = false; await wq();
  const toHp = S.enemies.reduce((a, e) => a + Math.max(0, e0.get(e) - Math.max(0, e.hp)), 0);
  const healed = (h.hp - hp0) - (h.maxHp - mx0);   // HP-Gewinn ohne +1-Max-HP-Anteil
  const want = Math.min(Math.floor(toHp * PUNCH_HEAL), mx0 - hp0), np = (h.status.fury || 0) >= 0 && lbl.startsWith('multi') ? 2 : 1;
  cases.push({lbl, toHp, healed, want, pv, tip:tipM, maxHpGain:h.maxHp - mx0});
  ck(np === 2 ? Math.abs(healed - want) <= 1 : healed === want, `${lbl}: healed ${healed} want ${want}`); ck(np === 2 ? pv > 0 && pv < want : pv === Math.floor(toHp * PUNCH_HEAL), `${lbl}: preview ${pv} want ${want}`); ck(String(tipM) === String(pv), `${lbl}: tooltip ${tipM}`);
}
await run('big survive (>200)', () => { h.status.power = 8; h.status.might = 20; const t = koTarget(h); t.hp = t.maxHp = 2000; });
await run('block absorbs', () => { h.status.power = 8; h.status.might = 20; const t = koTarget(h); t.hp = t.maxHp = 2000; t.block = 100; });
await run('multi fury (25 Fury, 2 punches)', () => { h.status.fury = 25; h.status.might = 15; });
await run('full HP', () => { h.hp = h.maxHp; h.status.might = 20; });
await run('vulnerable+mark', () => { const t = koTarget(h); t.status.vulnerable = 2; t.status.mark = 20; h.status.might = 10; });
await run('Again x3 (koTimes)', () => { h.koTimes = 3; h.status.might = 10; const t = koTarget(h); t.hp = 90; alive().forEach(e => { if(e !== t) e.hp = 300; }); });
await run('target dies (overkill)', () => { h.status.power = 8; h.status.might = 20; const t = koTarget(h); alive().forEach(e => e.hp = 50); t.hp = 60; });
R0 = alive().length;
return {alive:R0, n, errs, cases, hist: (S.heroes.brawler.el && 1)};
