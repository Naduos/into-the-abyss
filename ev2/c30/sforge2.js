/* === Soulforger Rework V2, Phase 1 (14.12.): Grundgeruest ===
   Mechaniken, auf die Phase 2 (Karten + Gifts) aufsetzt. Quellen: /tmp/soulforger/spec.md (3, 4, 5.1, 6), entscheidungen.md, kern.md, gift_regeln.md.
   Die alten Soulforge-Dateien (soulforge*.js) bleiben ausgehaengt. Chainweaver und Runebinder bleiben gesperrt (sb_lock.js).

   API fuer Phase 2 (Kurzfassung, Langfassung: /tmp/soulforger/phase1_api.md)
   ---------------------------------------------------------------------------
   sfPrepare(heroId, pkg, opts?)    Wirkung fuer die naechste Heldenrunde vormerken (am Ziel-Helden), gibt den Eintrag zurueck. PREVIEW: tut nichts.
       pkg = { block, thorns, empower, energy, dr, heal,      // Zahlen (dr = % Schadensreduktion, max 75)
               tiers: [ {cond:'dmg>=15', pkg:{...}, replace:false} ],   // Anticipation, siehe unten
               first: false,                                  // true: nur die erste passende Stufe zaehlt
               gift: 'off'|'def'|'both', giftVar: 'N'|'U'|'F'|'FU'|'T', giftN: 1,   // Tailored Gift(s) fuer das Ziel
               tempered: false }                              // Temper-Flag (wirkt einmal pro Held und Zielrunde auf die Summe)
       opts = { by: heroId (Soulforger), due: Runde (Standard: S.round + 1) }
   sfTemperHero(heroId, opts?)      = sfPrepare(heroId, {tempered:true}): nur Temper, ohne eigene Werte (Quench-Prinzip)
   Bedingungen (pkg.tiers[i].cond, Text, Teile mit && verbunden):
       dmg>=X, dmg==0, dmg<X ...   Incoming Damage des Helden (Snapshot), vor Block
       dmgPct<20                   Incoming Damage in % der max HP
       inDanger                    Incoming Damage >= 40 % der max HP
       dmg>=hp                     Incoming Damage >= aktuelle HP (Lebensgefahr)
       hits, attacks, maxHit       Treffer / Angriffe (Gegner) / groesster Einzeltreffer, mit Vergleich (z. B. attacks>=2)
       debuffIncoming              ein angekuendigter Debuff trifft den Helden (!debuffIncoming: keiner)
       Vergleichsoperatoren >= <= == != < >, rechts Zahl oder hp / maxHp.
   sfThreat(heroId)                 Snapshot-Werte {dmg, hits, attacks, maxHit, deb, hp, maxHp, pct, inDanger} der laufenden Runde (S.sfSnap)
   SF_GIFTS[spec] = {off:key, def:key}   Gift-Karten je Subklasse registrieren (CARDS-Eintraege vorher anlegen)
   sfDefGift(key, def, spec, kind)  CARDS-Eintrag als Gift anlegen (setzt sfGift, token, noPool, custom, Kosten 0, Vanish) und in SF_GIFTS eintragen
   Gift-Karten haben pro Variante Ueberschreibungen:  def.sfv = {U:{...}, F:{...}, FU:{...}, T:{...}}  (Felder der stats()-Struktur, ax wird gemischt)
   sfDeliverGift(heroId, kind, variant)  Gift sofort zustellen (Hand, bei voller Hand Ablage) – nur fuer Tests/Sonderfaelle; sonst ueber pkg.gift
   Zeitpunkt: m2TeamTurnStart (nach Block-Reset): Snapshot, Passiv, Prepare; Gifts nach dem Ziehen (m2AfterDraw). */
const SF_SPEC = 'soulforger', SF_DANGER_PCT = 40, SF_PASSIVE_BLOCK = 5, SF_PASSIVE_DANGER = 3, SF_TEMPER = 1.5;
const SF_GIFTS = {};
window.SF_GIFTS = SF_GIFTS;
const SF_VARS = ['N', 'U', 'F', 'FU', 'T', 'NT', 'UT', 'FT', 'FUT'];   // 14.12.: Tempered ist eine Veredelung auf jeder Variante: 'T' = 'NT', sonst Variante + 'T'
const sfTv = v => !v || v === 'N' ? 'T' : /T$/.test(v) ? v : v + 'T';        // Variante veredeln (Quelle behaelt ihre Variante)

/* ---------- Symbole (keywords.json / kern.json), Status, Glossar ---------- */
Object.assign(SVG, {
  sfPrepareIcon:"<svg width='18' height='18' viewBox='0 0 40 40'><circle cx='20' cy='20' r='17' fill='#24143a' stroke='#c88aff' stroke-width='2.5'/><path d='M12 9H28M12 31H28' stroke='#e0b050' stroke-width='3' stroke-linecap='round'/><path d='M14 11H26Q26 17 21.5 20Q26 23 26 29H14Q14 23 18.5 20Q14 17 14 11Z' fill='#e6ecf6'/><path d='M16.5 14H23.5Q22.5 17 20 18.5Q17.5 17 16.5 14Z M15.8 28Q20 23 24.2 28Z' fill='#b47cff'/></svg>",
  sfAnticIcon:"<svg width='18' height='18' viewBox='0 0 40 40'><circle cx='20' cy='20' r='17' fill='#0f1e3a' stroke='#6ab4ff' stroke-width='2.5'/><path d='M7 20Q20 7 33 20Q20 33 7 20Z' fill='#e6ecf6'/><circle cx='20' cy='20' r='6' fill='#6ab4ff'/><circle cx='20' cy='20' r='2.6' fill='#0f1e3a'/><path d='M20 4V8M9 8L11.5 11M31 8L28.5 11' stroke='#bcd8ff' stroke-width='2.2' stroke-linecap='round'/></svg>",
  sfIncIcon:"<svg width='18' height='18' viewBox='0 0 40 40'><circle cx='20' cy='20' r='17' fill='#3a0e10' stroke='#ff5a4a' stroke-width='2.5'/><path d='M20 30L16.5 24V7H23.5V24Z' fill='#ffd0c8'/><path d='M13 9H27V12H13Z' fill='#ffb03a'/><path d='M7 30Q20 26 33 30' stroke='#ff8a7a' stroke-width='2.4' fill='none' stroke-linecap='round'/><path d='M11 34L13 30M29 34L27 30M20 35V31' stroke='#ff8a7a' stroke-width='2' stroke-linecap='round'/></svg>",
  sfDangerIcon:"<svg width='18' height='18' viewBox='0 0 40 40'><circle cx='20' cy='20' r='17' fill='#3a1808' stroke='#ff8a3a' stroke-width='2.5'/><path d='M20 31Q8 23 9 15Q10 9 15 9.5Q18 10 20 13Q22 10 25 9.5Q30 9 31 15Q32 23 20 31Z' fill='#ff6a5a'/><path d='M20 13L17.5 18L22 21L18.5 26' stroke='#3a1808' stroke-width='2.4' fill='none' stroke-linejoin='round' stroke-linecap='round'/></svg>",
  sfGiftIcon:"<svg width='18' height='18' viewBox='0 0 40 40'><circle cx='20' cy='20' r='17' fill='#2a2008' stroke='#ffd24a' stroke-width='2.5'/><path d='M11 18H29V31H11Z' fill='#c88aff'/><path d='M9.5 13.5H30.5V18.5H9.5Z' fill='#e0c8ff'/><path d='M18 13.5H22V31H18Z' fill='#ffd24a'/><path d='M20 13.5Q13 6 11.5 10.5Q11.5 13.5 20 13.5Q27 6 28.5 10.5Q28.5 13.5 20 13.5Z' fill='#ffd24a'/></svg>",
  sfTemperIcon:"<svg width='18' height='18' viewBox='0 0 40 40'><circle cx='20' cy='20' r='17' fill='#2e1406' stroke='#ff8a3a' stroke-width='2.5'/><path d='M10 31H30L28 27H12Z' fill='#9aa2b4'/><path d='M13 24H27L25.5 27H14.5Z' fill='#ffcf6a'/><path d='M18.5 21L26 9' stroke='#a8642a' stroke-width='3' stroke-linecap='round'/><path d='M21.5 6.5L30 11.5L28 15L19.5 10Z' fill='#e6ecf6'/><path d='M9 21L12 22.5M31 20L28.5 22M20 18.5V21' stroke='#ffe08a' stroke-width='2' stroke-linecap='round'/></svg>",
  sfPassiveIcon:"<svg width='18' height='18' viewBox='0 0 40 40'><circle cx='20' cy='20' r='17' fill='#3a1a08' stroke='#ffb03a' stroke-width='2.5'/><path d='M20 8L29 11.5V19Q29 27 20 32Q11 27 11 19V11.5Z' fill='#c9ced6'/><path d='M20 8L29 11.5V19Q29 27 20 32Z' fill='#9aa2b4'/><path d='M20 27Q15 24 16.5 19Q17.5 16 19 15Q19 18 20.5 18.5Q20 15 23 12Q22.5 16 24 18.5Q25 23 20 27Z' fill='#ffb03a'/><path d='M20 25Q18 23.5 18.6 21.5Q19.5 20 20.5 20.5Q21.5 22 22 21Q22.5 24 20 25Z' fill='#fff1b0'/></svg>"
});
STATUS.sfPrep = {icon:'sfPrepareIcon', tip:(n, u) => sfPrepTip(u, true), tipHtml:(n, u) => sfPrepTip(u, false)};
STATUS_LABEL.sfPrep = 'Prepared';
STATUS_CLS.sfPrep = 'status-f';
GLOSS_STATUS.push(
  ['sfPrepareIcon', 'Prepare', 'The effect happens automatically at the start of the next round, after Block is reset. The hero does not need to do anything. A hero with prepared effects shows the Prepared symbol.'],
  ['sfAnticIcon', 'Anticipation', 'A prepared effect that checks the hero\'s Incoming Damage at the start of the next round. Only the matching line happens.'],
  ['sfIncIcon', 'Incoming Damage', 'The total damage the enemies\' announced attacks will deal to this hero this round, before Block. On cards that Prepare, it is checked at the start of the next round.'],
  ['sfDangerIcon', 'In Danger', 'Incoming Damage is at least 40% of the hero\'s max HP.'],
  ['sfGiftIcon', 'Tailored Gift', 'A 0-cost card made for the hero\'s specialization, either Offensive or Defensive. It arrives in the hand at the start of the next round (in the discard pile if the hand is full). Vanish. Removed at the end of the fight.'],
  ['sfTemperIcon', 'Temper', '+50% to all numbers the hero has prepared for next round, rounded up. Once per hero and round. Does not change thresholds, Energy, durations or percentages. Tailored Gifts prepared for that hero arrive Tempered.'],
);
Object.assign(KW_TERMS, {'Prepare':['Prepare', 'Prepared', 'prepare'], 'Anticipation':['Anticipation'], 'Incoming Damage':['Incoming Damage', 'incoming damage'],
  'In Danger':['In Danger'], 'Tailored Gift':['Tailored Gifts', 'Tailored Gift'], 'Temper':['Tempered', 'Temper']});
try { KW_SCAN = null; } catch(e){}
SPEC_PASSIVE_ICON.soulforger = 'sfPassiveIcon';

/* ---------- Klasse freischalten (nur Soulforger), alte Kinship-Fassung entfernen ---------- */
{ const sp = SPECS.soulbinder.find(s => s.id === SF_SPEC);
  delete sp.locked;
  Object.assign(sp, {
    tag:'Preparation',
    desc:'Prepares the team\'s next round: Block, Thorns and Empower that fit the coming enemy attacks, and Tailored Gifts made for each specialization.',
    passiveName:'Soulforge',
    passive:'At the start of each round, grant 5 Block to the hero with the highest <span class="kwy">Incoming Damage</span> compared to max HP.<br>If that hero is <span class="kwy">In Danger</span>: grant 3 more Block.<br><span class="sp-mom">Prepare:</span> the effect happens at the start of the next round.',
    starter:['pholystrike', 'pholystrike', 'pholystrike', 'pholystrike', 'pholystrike', 'shieldfaith', 'shieldfaith', 'shieldfaith', 'shieldfaith', 'shieldfaith']   // Phase 1: Platzhalter (Karten der Thornwarden), Phase 2 setzt das Startdeck aus kern.md
  }); }
SPEC_ROLES.soulforger = ['support', 'tank'];
kinship = function(){};                                                       // altes Passiv (Energie fuer erzeugte Karten) entfaellt
delete STATUS.soulAnvil;
BUDDY_CLASS.soulforger = [
  {add:{blockThreat:6}, label:'Watchful Forge: the most threatened hero gains 6 Block'},
  {set:{sfGiftBuddy:'def'}, label:'Tailored Kinship: an ally gets a Defensive Tailored Gift next round'}];

/* ---------- Threat-Snapshot (spec 4.3) ---------- */
const SF_DEB_KEYS = ['poison', 'burn', 'brittle', 'weak', 'vulnerable', 'drain', 'hex', 'bleed', 'pbleed', 'ppoison', 'weakMain', 'weakRand', 'hexTop', 'hexTgt'];
const SF_DEB_ALL = new Set(['hex', 'weakRand', 'hexTop']);                    // treffen jeden Helden (Zufall/alle)
const sfEnemyActive = e => e && !e.dead && !e.frozen && !e.mindStun && !e.intentDone && e.intent;
function sfThreatCalc(h){
  if(!h || h.dead || S.phase !== 'hero' || !alive().length) return {dmg:0, hits:0, attacks:0, maxHit:0, deb:false};
  let hits = [];
  try { incomingFor(h); hits = (h._incHits || []).filter(v => v > 0); } catch(e){ hits = []; }
  let attacks = 0, deb = false;
  for(const e of alive()){
    if(!sfEnemyActive(e)) continue;
    const it = e.intent; if(it.needsAegis && !e.status.aegis) continue;
    let tg = []; try { tg = atkTargets(e, it); } catch(x){}
    const tgt = tg.some(x => x[0] === h && x[1] > 0);
    if(it.dmg && tgt) attacks++;
    if(SF_DEB_KEYS.some(k => it[k]) && (tgt || (it.dmg ? false : tg.length === 0) || SF_DEB_KEYS.some(k => it[k] && SF_DEB_ALL.has(k)))) deb = true;
  }
  return {dmg:hits.reduce((a, v) => a + v, 0), hits:hits.length, attacks, maxHit:hits.reduce((a, v) => Math.max(a, v), 0), deb};
}
function sfSnapTake(){
  const o = {round:S.round, h:{}};
  for(const h of heroList()){
    if(h.dead) continue;
    const t = sfThreatCalc(h), mx = h.maxHp || 1;
    o.h[h.id] = {dmg:t.dmg, hits:t.hits, attacks:t.attacks, maxHit:t.maxHit, deb:!!t.deb, hp:h.hp, maxHp:h.maxHp, pct:Math.round(t.dmg * 1000 / mx) / 10, inDanger:t.dmg > 0 && t.dmg * 100 >= SF_DANGER_PCT * mx};
  }
  let top = null; for(const id in o.h){ const x = o.h[id]; if(x.dmg > 0 && (!top || x.dmg > top.dmg)) top = x; } if(top) top.top = true;   // hoechster Incoming Damage (bei Gleichstand der erste)
  S.sfSnap = o; return o;
}
function sfThreat(id){ const o = S.sfSnap; return o && o.round === S.round && o.h[id] ? o.h[id] : null; }

/* ---------- Anticipation: Bedingungen ---------- */
function sfMetric(n, m){
  switch(n){
    case 'dmg': return m.dmg; case 'hits': return m.hits; case 'attacks': return m.attacks; case 'maxHit': return m.maxHit;
    case 'dmgPct': return m.maxHp ? m.dmg * 100 / m.maxHp : 0; case 'hp': return m.hp; case 'maxHp': return m.maxHp;
  }
  const v = Number(n); return Number.isFinite(v) ? v : NaN;
}
function sfCond(str, m){
  if(!str) return true; if(!m) return false;
  for(let t of String(str).split('&&')){
    t = t.trim(); if(!t) continue;
    if(t === 'inDanger') { if(!m.inDanger) return false; continue; }
    if(t === '!inDanger') { if(m.inDanger) return false; continue; }
    if(t === 'topDmg') { if(!m.top) return false; continue; }
    if(t === 'debuffIncoming') { if(!m.deb) return false; continue; }
    if(t === '!debuffIncoming') { if(m.deb) return false; continue; }
    const r = /^([A-Za-z]+)\s*(>=|<=|==|!=|<|>)\s*([A-Za-z0-9.]+)$/.exec(t); if(!r){ try { console.warn('sfCond?', t); } catch(e){} return false; }
    const a = sfMetric(r[1], m), b = sfMetric(r[3], m); if(Number.isNaN(a) || Number.isNaN(b)) return false;
    const ok = r[2] === '>=' ? a >= b : r[2] === '<=' ? a <= b : r[2] === '==' ? a === b : r[2] === '!=' ? a !== b : r[2] === '<' ? a < b : a > b;
    if(!ok) return false;
  }
  return true;
}
function sfCondText(str){
  return String(str).split('&&').map(t => { t = t.trim();
    const mp = {inDanger:'In Danger', '!inDanger':'not In Danger', debuffIncoming:'a debuff is incoming', '!debuffIncoming':'no debuff is incoming'}; if(mp[t]) return mp[t];
    const r = /^([A-Za-z]+)\s*(>=|<=|==|!=|<|>)\s*([A-Za-z0-9.]+)$/.exec(t); if(!r) return t;
    const nm = {dmg:'Incoming Damage', dmgPct:'Incoming Damage %', hits:'hits', attacks:'attacks', maxHit:'biggest hit', hp:'current HP', maxHp:'max HP'};
    const a = nm[r[1]] || r[1], b = nm[r[3]] || r[3];
    if(r[2] === '>=' && r[3].match(/^\d+$/)) return `${a} ${b}+`; if(r[2] === '==') return `${a} ${b}`;
    return `${a} ${({'>=':'at least', '<=':'at most', '!=':'not', '<':'below', '>':'above'})[r[2]]} ${b}`; }).join(', ');
}

/* ---------- Prepare: Eintraege, Abwicklung ---------- */
const SF_NUM = ['block', 'thorns', 'empower', 'energy', 'dr', 'heal', 'ward', 'weakAtk', 'survive', 'titan'];   // Phase 2: ward = Warding-Status, weakAtk = Weak auf Angreifer, survive/titan = Schutz-Ausloeser
const SF_TEMPER_KEYS = ['block', 'thorns', 'empower', 'heal'];        // Temper wirkt nicht auf Energie, Dauer, Prozente (dr), Schwellen
const sfClone = o => JSON.parse(JSON.stringify(o));
function sfPrepare(heroId, pkg, opts){
  if(PREVIEW){ if(window.SF_REC && pkg) window.SF_REC.push({id:heroId, pkg:sfClone(pkg), by:(opts && opts.by) || null}); return null; }   // Zielvorschau (sforge_ui.js) sammelt hier mit
  const h = S.heroes[heroId]; if(!h || h.dead || !pkg) return null;
  opts = opts || {};
  const e = {id:(S.sfSeq = (S.sfSeq || 0) + 1), due:opts.due != null ? opts.due : (S.round || 0) + 1, by:opts.by || null, pkg:sfClone(pkg), tempered:!!pkg.tempered};
  (h.sfPrep = h.sfPrep || []).push(e);
  if(opts.by && S.heroes[opts.by]){ const b = S.heroes[opts.by]; if(b.sfMadeR !== S.round){ b.sfMadeR = S.round; b.sfMade = []; } b.sfMade.push({hid:heroId, id:e.id}); if(sfHasGift(pkg)) b.sfGiftRound = S.round; }
  sfSync(h);
  try { sfPrepFx(h); } catch(x){}
  return e;
}
const sfHasGift = p => !!(p && (p.gift || (p.tiers || []).some(t => sfHasGift(t.pkg))));
const sfTemperHero = (heroId, opts) => sfPrepare(heroId, {tempered:true}, opts);
function sfSync(h){
  const n = (h.sfPrep || []).length;
  if(n){ h.status.sfPrep = n; } else delete h.status.sfPrep;
  if(!PREVIEW){ try { updateUnit(h); } catch(e){} }
}
function sfPrepFx(h){
  if(PREVIEW || !h.el) return;
  try { AX.icon(h, `<svg viewBox="0 0 40 40" width="36" height="36">${SVG.sfPrepareIcon.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>`,
    [{transform:'translate(-50px,34px) scale(.4)', opacity:0}, {transform:'translate(-52px,20px) scale(1)', opacity:1, offset:.4}, {transform:'translate(-54px,6px) scale(.9)', opacity:0}], 700, {delay:0, z:27}); }   // neben der Hüfte: Gesicht und Anzeigen bleiben frei
    catch(e){}
}
function sfAdd(acc, p){ for(const k of SF_NUM) if(p[k] > 0) acc[k] = (acc[k] || 0) + p[k];
  if(p.gift){ const n = Math.max(1, p.giftN || 1), v = SF_VARS.includes(p.giftVar) ? p.giftVar : 'N';
    for(const kind of p.gift === 'both' ? ['off', 'def'] : [p.gift]) for(let i = 0; i < n; i++) acc.gifts.push(p.giftBlk || p.giftBase ? {kind, v, base:p.giftBase || null, blk:p.giftBlk || 0} : {kind, v}); } }   // Gilding: Zusatzfelder
function sfFlat(pkg, m, acc){                                            // Paket + zutreffende Stufen in acc summieren
  const own = {gifts:[]}; sfAdd(own, pkg);
  if(pkg.scale && m){ const q = pkg.scale, v = Math.min(q.max || 1e9, (m[q.m] || 0) * q.thorns); if(v > 0) own.thorns = (own.thorns || 0) + v; }   // z. B. 2 Thorns je Angriff, max 8
  let hit = (pkg.tiers || []).filter(t => sfCond(t.cond, m));
  if(pkg.first) hit = hit.slice(0, 1);
  for(const t of hit){
    if(t.top) own.top = true;                                              // hoechste Schwelle erreicht (Master of Contingencies)
    if(t.replace){ for(const k of SF_NUM) delete own[k]; own.gifts = []; }
    sfFlat(t.pkg || {}, m, own);
  }
  for(const k of SF_NUM) if(own[k] > 0) acc[k] = (acc[k] || 0) + own[k];
  acc.gifts.push(...own.gifts); if(own.top) acc.top = true;
  return acc;
}
const sfUp = n => Math.ceil(n * SF_TEMPER - 1e-9);
/* Summe eines Satzes Eintraege fuer eine Bedrohungslage m (rein, ohne Seiteneffekte; auch fuer die Vorschau in sforge_ui.js) */
function sfAccum(due, m){
  const acc = {gifts:[]}; let temper = false;
  const mocF = typeof sfMocF === 'function' ? sfMocF() : 0;
  for(const e of due){ const one = {gifts:[]}; sfFlat(e.pkg, m, one); if(e.tempered || e.pkg.tempered) temper = true;
    if(e.giftT) for(const g of one.gifts) g.v = sfTv(g.v);
    if(one.top && mocF > 0) for(const k of ['block', 'thorns', 'empower', 'ward', 'weakAtk']) if(one[k] > 0) one[k] += Math.ceil(one[k] * mocF - 1e-9);   // Master of Contingencies: ganzer Effekt noch einmal (F: x1,5)
    for(const k of SF_NUM) if(one[k] > 0) acc[k] = (acc[k] || 0) + one[k]; acc.gifts.push(...one.gifts); }
  if(acc.energy > 2) acc.energy = 2;                                      // Deckel: max. +2 vorbereitete Energie pro Held und Zielrunde
  if(temper){ for(const k of SF_TEMPER_KEYS) if(acc[k] > 0) acc[k] = sfUp(acc[k]); for(const g of acc.gifts) g.v = sfTv(g.v); }
  acc.temper = temper;
  return acc;
}
const SF_ARR = {};
/* Abwicklung einer Runde fuer einen Helden: gibt die Summe zurueck (fuer Tests) */
function sfResolveHero(h){
  delete h.status.sfTitan; delete h.status.sfSurvive; h.sfTitan = null; h.sfSurv = 0;   // Schutz-Ausloeser der Vorrunde enden
  const due = (h.sfPrep || []).filter(e => e.due <= S.round), rest = (h.sfPrep || []).filter(e => e.due > S.round);
  h.sfPrep = rest; sfSync(h);
  if(!due.length) return null;
  const m = sfThreat(h.id) || {dmg:0, hits:0, attacks:0, maxHit:0, deb:false, hp:h.hp, maxHp:h.maxHp, pct:0, inDanger:false};
  const acc = sfAccum(due, m); SF_ARR[h.id] = acc;                       // SF_ARR: nur Anzeige (Ankunfts-Animation), nicht im Spielzustand
  const pa = S.actor; S.actor = (due.find(e => e.by && S.heroes[e.by] && !S.heroes[e.by].dead) ? S.heroes[due.find(e => e.by && S.heroes[e.by] && !S.heroes[e.by].dead).by] : null) || pa;
  try {
    if(acc.block > 0) gainBlock(h, acc.block, true);
    if(acc.block > 0 && typeof sfAchCount === 'function') sfAchCount('block', acc.block);   // Achievement Foresight
    if(acc.thorns > 0) applyStatus(h, 'thorns', acc.thorns);
    if(acc.empower > 0) applyStatus(h, 'empower', acc.empower);
    if(acc.energy > 0) c3Energy(h, acc.energy);
    if(acc.dr > 0) plDr(h, Math.min(75, acc.dr));
    if(acc.heal > 0) heal(h, acc.heal);
    if(acc.ward > 0){ h.status.gmWard = (h.status.gmWard || 0) + acc.ward; }
    if(acc.survive > 0){ h.sfSurv = S.round; h.status.sfSurvive = 1; }
    if(acc.titan > 0){ h.sfTitan = {pct:Math.min(100, acc.titan), round:S.round}; h.status.sfTitan = Math.min(100, acc.titan); }
    if(acc.weakAtk > 0) for(const e of alive()){ if(!sfEnemyActive(e)) continue; let tg = []; try { tg = atkTargets(e, e.intent); } catch(x){} if(e.intent.dmg && tg.some(x => x[0] === h && x[1] > 0)) applyStatus(e, 'weak', acc.weakAtk); }
    if(acc.block > 0 && typeof sfSpiteN === 'function'){ const n = sfSpiteN(); if(n > 0) applyStatus(h, 'thorns', n); }   // Spiteforged
  } finally { S.actor = pa; }
  if(acc.gifts.length) (h.sfGiftQ = h.sfGiftQ || []).push(...acc.gifts);
  if(!PREVIEW){ try { updateUnit(h); } catch(e){} }
  return acc;
}

/* ---------- Passiv Soulforge ---------- */
function sfPassiveTarget(){
  const L = typeof formationLiving === 'function' ? formationLiving() : living();
  if(!L.length) return null;
  let best = null, bk = null;
  for(const u of L){
    const t = sfThreat(u.id) || {dmg:0}, ratio = t.dmg / Math.max(1, u.maxHp);
    const k = [ratio, t.dmg];
    if(!bk || k[0] > bk[0] + 1e-9 || (Math.abs(k[0] - bk[0]) <= 1e-9 && k[1] > bk[1])){ best = u; bk = k; }
  }
  return best;
}
function sfPassive(){
  const sf = heroList().filter(x => x.spec === SF_SPEC && !x.dead); if(!sf.length) return;
  for(const s of sf){
    const t = sfPassiveTarget(); if(!t) continue;
    const m = sfThreat(t.id), n = SF_PASSIVE_BLOCK + (m && m.inDanger ? SF_PASSIVE_DANGER : 0) + (typeof sfPassiveExtra === 'function' ? sfPassiveExtra(s) : 0);
    const pa = S.actor; S.actor = s;
    try { gainBlock(t, n, false); } finally { S.actor = pa; }
    if(typeof sfPassivePost === 'function') sfPassivePost(s, t, m);
    if(!PREVIEW){ try { sfSoulFx(s, t); } catch(e){} }
  }
}
function sfSoulFx(s, t){ try { if(typeof soulBeam === 'function' && s !== t) soulBeam(s, t, '#ffb03a'); } catch(e){} }

/* ---------- Tailored Gifts ---------- */
function sfDefGift(key, def, spec, kind){
  Object.assign(def, {sfGift:kind, spec, cost:0, exhaust:true, custom:true, token:true, noPool:true, noUpgrade:true});
  if(!def.char){ def.char = EXP_SPEC_CHAR[spec] || 'soulbinder'; }
  CARDS[key] = def; (SF_GIFTS[spec] = SF_GIFTS[spec] || {})[kind] = key; return def;
}
const sfGiftKey = (h, kind) => { const g = h && SF_GIFTS[h.spec]; return g && g[kind] && CARDS[g[kind]] ? g[kind] : null; };
function sfDeliverGift(heroId, kind, v, gx){
  const h = S.heroes[heroId]; if(!h || h.dead) return null;
  const key = sfGiftKey(h, kind); if(!key) return null;
  v = SF_VARS.includes(v) ? v : 'N';
  const tmp = /T$/.test(v); let bv = tmp ? v.slice(0, -1) : v;
  if(tmp && !bv && gx && ['U', 'F', 'FU'].includes(gx.base)) bv = gx.base;     // Gilding/Quenching: Variante der Quelle bleibt
  bv = bv || 'N'; v = tmp ? bv + 'T' : bv;
  const c = {...newCard(key), sfGift:1, sfv:bv}; if(bv === 'U' || bv === 'FU') c.upgraded = true; if(bv === 'F' || bv === 'FU') c.foil = true; if(tmp) c.tempered = true;
  const toHand = (h.hand || []).length < MAX_HAND;
  if(toHand) h.hand.push(c); else h.discard.push(c);
  c.sfFull = !toHand;
  // (frueher sfBase = Maximum aus Fassung und T; jetzt Variante + Tempered)     // Gilding: Zahlen = Maximum aus Karten-Fassung und T
  if(typeof sfAttune === 'function') sfAttune(h);
  if(gx && gx.blk > 0){ try { gainBlock(h, gx.blk, true); } catch(e){} }     // Gilding: Block bei Ankunft
  return c;
}
const sfGiftVarOf = c => c && c.sfGift ? ((c.sfv && c.sfv !== 'T' ? c.sfv.replace(/T$/, '') : null) || (c.foil ? (c.upgraded ? 'FU' : 'F') : c.upgraded ? 'U' : 'N')) : null;   // nur die Variante, Tempered ist c.tempered
const sfGiftTemp = c => !!(c && c.sfGift && (c.tempered || /T$/.test(c.sfv || '')));
const sfTScale = (n0, cur, tv) => n0 > 0 ? Math.ceil(cur * 1.5 - 1e-9) : Math.max(tv, Math.ceil((cur || 0) * 1.5 - 1e-9));   // Tempered: +50 % auf den Wert der Variante (aufgerundet); neue T-Wirkung (N = 0) kommt obendrauf
{ const _st = stats; stats = function(c){
    const d = c && c.key && CARDS[c.key];
    if(!d || !d.sfGift) return _st.apply(this, arguments);
    const v = sfGiftVarOf(c) || 'N', c2 = {...c, upgraded:false, foil:false, tempered:false};
    const s = _st.call(this, c2), o = d.sfv && d.sfv[v];
    if(o) for(const k in o){ const x = o[k]; s[k] = k === 'ax' ? {...(s.ax || {}), ...x} : Array.isArray(x) ? x.slice() : x; }
    if(sfGiftTemp(c) && d.sfv && d.sfv.T){ const T = d.sfv.T;
      for(const k in T){ const x = T[k];
        if(k === 'ax'){ s.ax = {...(s.ax || {})}; for(const a in x) if(typeof x[a] === 'number') s.ax[a] = sfTScale((d.ax || {})[a], s.ax[a], x[a]); else s.ax[a] = x[a]; }
        else if(k === 'kx'){ s.kx = {...(s.kx || d.kx || {})}; for(const a in x) if(x[a] !== (d.kx || {})[a] && typeof x[a] === 'number') s.kx[a] = sfTScale((d.kx || {})[a], s.kx[a], x[a]); }
        else if(typeof x === 'number') s[k] = sfTScale(d[k], s[k], x);
        else s[k] = Array.isArray(x) ? x.slice() : x; } }
    s.upgraded = v === 'U' || v === 'FU'; s.cost = 0; s.exhaust = true; return s; }; }
{ const _mk = makeCard; makeCard = function(c){ const el = _mk.apply(this, arguments);
    try { if(c && c.sfGift){ el.classList.add('sfgift'); if(c.tempered) el.classList.add('sftempered'); } } catch(e){} return el; }; }

/* ---------- Einhaengen in den Rundenablauf ---------- */
const sfRK = () => S.fight + ':' + S.round;   // Kampf + Runde: Marke darf nicht in den naechsten Kampf reichen
function sfRoundResolve(){
  const need = heroList().some(h => h.spec === SF_SPEC && !h.dead || (h.sfPrep || []).length);
  S.sfSnap = need ? sfSnapTake() : null;
  if(need){
    sfPassive();
    for(const h of heroList()){ if(h.dead){ if((h.sfPrep || []).length){ h.sfPrep = []; sfSync(h); } continue; } sfResolveHero(h); }
  }
}
{ const _t = m2TeamTurnStart; m2TeamTurnStart = function(){
    const r = _t.apply(this, arguments);
    try { if(S.sfResR !== sfRK()) sfRoundResolve(); } catch(e){ console.error('sforge2', e); }
    return r; }; }
/* 17.12. (Nutzer): In einer Rockslide-Runde kommen die vorbereiteten Wirkungen (v. a. Block) VOR dem Felssturz an, damit vorbereiteter Block ihn abfaengt. */
{ const _ar = affixRoundStart; affixRoundStart = async function(){
    try { if(S.affix === 'rockslide' && S.round % 3 === 0 && alive().length && S.sfResR !== sfRK()){ S.sfResR = sfRK(); sfRoundResolve(); } } catch(e){ console.error('sforge2 rock', e); }
    return _ar.apply(this, arguments); }; }
/* Vorschau: vorbereiteter Block, der zu Beginn der naechsten Runde ankommt (rein, ohne Seiteneffekte) */
function sfPrepBlockNext(h){
  try { const E = (h.sfPrep || []).filter(e => e.due <= (S.round || 0) + 1); if(!E.length) return 0;
    const m = sfThreat(h.id) || {dmg:0, hits:0, attacks:0, maxHit:0, deb:false, hp:h.hp, maxHp:h.maxHp, pct:0, inDanger:false};
    return sfAccum(E, m).block || 0; } catch(e){ return 0; } }
{ const _a = m2AfterDraw; m2AfterDraw = function(){
    const r = _a.apply(this, arguments);
    try {
      let any = false;
      for(const h of heroList()){
        const q = h.sfGiftQ || []; if(!q.length) continue; h.sfGiftQ = [];
        if(h.dead) continue;
        for(const g of q){ if(sfDeliverGift(h.id, g.kind, g.v, g)){ any = true; if(typeof sfAchCount === 'function') sfAchCount('gifts', 1); } }
        if(!PREVIEW){ try { if(S.active === h.id) renderHand(); else updateUnit(h); sfGiftFx(h); } catch(e){} }
      }
      if(any && !PREVIEW) try { refreshUI(); } catch(e){}
    } catch(e){ console.error('sforge2 gifts', e); }
    return r; }; }
function sfGiftFx(h){ try { retrigger(h.el, 'shield'); AUDIO.sfx('card', 'skill'); } catch(e){} }
{ const _s = krFightStart; krFightStart = function(h){ const r = _s.apply(this, arguments); try { h.sfPrep = []; h.sfGiftQ = []; delete h.status.sfPrep; S.sfSnap = null; S.sfSeq = 0; } catch(e){} return r; }; }
{ const _e = krFightEnd; krFightEnd = function(h){ const r = _e.apply(this, arguments); try { h.sfPrep = []; h.sfGiftQ = []; delete h.status.sfPrep; S.sfSnap = null; } catch(e){} return r; }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { for(const h of heroList()) t += `|sf${h.id}:${(h.sfPrep || []).length}:${(h.sfGiftQ || []).length}`; if(S.sfSnap) t += ':' + Object.keys(S.sfSnap.h).map(k => S.sfSnap.h[k].dmg).join(','); } catch(e){} return t; }; }

/* ---------- Tooltip des Status "Prepared" ---------- */
function sfPkgLines(p, m){
  const L = [], q = [];
  if(p.block) q.push(`${p.block} Block`); if(p.thorns) q.push(`${p.thorns} Thorns`); if(p.empower) q.push(`${p.empower} Empower`);
  if(p.energy) q.push(`${p.energy} Energy`); if(p.ward) q.push(`${p.ward} Ward`); if(p.weakAtk) q.push(`${p.weakAtk} Weak on attackers`); if(p.survive) q.push('survive the first lethal hit with 1 HP'); if(p.titan) q.push(`first hit of 20+ deals ${p.titan}% less`); if(p.scale) q.push(`${p.scale.thorns} Thorns per attack (max ${p.scale.max})`); if(p.dr) q.push(`${p.dr}% damage reduction`); if(p.heal) q.push(`heal ${p.heal} HP`);
  const gt = p.gift ? (p.gift === 'both' ? 'both Tailored Gifts' : `${/T$/.test(p.giftVar || '') ? 'a Tempered ' : p.gift === 'off' ? 'an ' : 'a '}${p.gift === 'off' ? 'Offensive' : 'Defensive'} Tailored Gift`) : '';   // 15.12.: mit Verb ("Receive a ... Gift")
  if(q.length || gt){ const ln = q.join(', ') + (gt ? (q.length ? ' and receive ' : 'Receive ') + gt : ''); L.push(ln.charAt(0).toUpperCase() + ln.slice(1)); }
  if(p.tempered && !q.length) L.push('Temper');
  for(const t of (p.tiers || [])){ const sub = sfPkgLines(t.pkg || {}, m); if(sub.length) L.push(`${sfCondText(t.cond)}${t.replace ? ' (instead)' : ''}: ${sub.join('; ').replace(/^Receive /, 'receive ')}`); }
  return L;
}
function sfPrepTip(u, plain){
  const E = (u && u.sfPrep) || [];
  const rows = [];
  for(const e of E) for(const l of sfPkgLines(e.pkg)) rows.push(`${l}${e.tempered && !/Tempered|^Temper/.test(l) ? ' (Tempered)' : ''}`);
  const head = `Prepared (next round${E.length > 1 ? ', ' + E.length + ' effects' : ''})`;
  if(plain) return head + ': ' + (rows.length ? rows.join(' | ') : 'nothing') + '. Happens automatically at the start of the next round.';
  return `<b>${head}</b>` + rows.map(r => `<div class="tl"><span class="ti">${SVG.sfPrepareIcon}</span><span>${r}</span></div>`).join('') + `<div class="tl"><span>Happens automatically at the start of the next round, after Block is reset.</span></div>`;
}

/* ---------- Anzeige: Snapshot-Zahl am Helden (Incoming-Anzeige), Danger-Marke ---------- */
{ const _u = updateIncoming; updateIncoming = function(){
    const r = _u.apply(this, arguments);
    try { if(PREVIEW) return r;
      const sf = heroList().some(x => x.spec === SF_SPEC && !x.dead);
      for(const h of heroList()){
        const box = h.el && [...h.el.querySelectorAll('.hudstack > .incoming:not(.dmgprev)')].pop(); if(!box) continue;
        box.querySelectorAll('.sfdng').forEach(n => n.remove());
        const m = sf && !h.dead ? sfThreat(h.id) : null;
        if(!m || !m.dmg || !box.dataset.tip) continue;
        box.dataset.tip += ` Round-start threat: ${m.dmg} (${m.pct}% of max HP)${m.inDanger ? ', In Danger' : ''}.`;
        if(m.inDanger) box.insertAdjacentHTML('beforeend', `<i class="sfdng">${SVG.sfDangerIcon}</i>`);
      } } catch(e){}
    return r; }; }

/* ---------- Glossar: Rubrik "Tailored Gifts" (alle Gifts freigeschalteter Subklassen, ohne "entdeckt"-Sperre) ---------- */
glossUniqueCards = function(g, head){
  head('Tailored Gifts <small>(made by the Soulforger – cost 0, Vanish, removed at the end of the fight)</small>');
  const specs = CLASS_ORDER.flatMap(hid => SPECS[hid].map(sp => [hid, sp])).filter(([, sp]) => !sp.locked);
  let n = 0;
  for(const [hid, sp] of specs){
    const G = SF_GIFTS[sp.id]; if(!G) continue;
    for(const kind of ['off', 'def']){
      const k = G[kind]; if(!k || !CARDS[k]) continue;
      const w = document.createElement('div'); w.className = 'guniq';
      CD_BUILD = true; try { w.appendChild(detailCard({key:k, gems:[]})); } finally { CD_BUILD = false; }
      w.insertAdjacentHTML('beforeend', `<div class="guniq-cap">${sp.name}: ${kind === 'off' ? 'Offensive' : 'Defensive'}</div>`);
      g.appendChild(w); n++;
    }
  }
  if(!n) g.insertAdjacentHTML('beforeend', '<div class="gloss-item"><div>No Tailored Gifts yet.</div></div>');
};

/* ---------- Buddy-Mods (Watchful Forge, Tailored Kinship) ---------- */
C3H.sfbuddy = {post:async (h, c, s) => {
  const x = s.ax || {};
  if(x.sfBT > 0){ const t = sfPassiveTarget() || h; gainBlock(t, x.sfBT, true); }
  if(x.sfGB){ const al = living().filter(u => u !== h).sort((a, b) => a.hand.length - b.hand.length)[0] || h; sfPrepare(al.id, {gift:x.sfGB}, {by:h.id}); }
}};
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments); const d = c && c.key && CARDS[c.key];
    if(d && d.buddy && (d.blockThreat || d.sfGiftBuddy)) s.ax = {...(s.ax || {}), c3:'sfbuddy', sfBT:d.blockThreat || 0, sfGB:d.sfGiftBuddy || 0};
    return s; }; }
{ const _dp = krDescPost; krDescPost = function(c, s, d, L){ _dp.apply(this, arguments);
    const x = s.ax || {}; if(x.c3 !== 'sfbuddy') return;
    if(x.sfBT) L.push(`The most threatened hero gains <b>${x.sfBT}</b> Block.`);
    if(x.sfGB) L.push(`An ally gets a ${x.sfGB === 'off' ? 'Offensive' : 'Defensive'} Tailored Gift next round.`); }; }

/* ---------- Gestaltung ---------- */
{ const st = document.createElement('style');
  st.textContent = `.incoming .sfdng{display:inline-flex;margin-left:3px;vertical-align:middle}.incoming .sfdng svg{width:14px;height:14px}.card.sftempered::before{content:"Tempered";z-index:3;pointer-events:none;position:absolute;top:-9px;right:6px;font:800 9px Inter,sans-serif;letter-spacing:1px;color:#ffcf6a;background:#2a1408;border:1px solid #ff8a3a;border-radius:6px;padding:1px 5px}.card.sftempered.foil::before{right:auto;left:32px;font-size:8px;letter-spacing:.5px;padding:1px 4px}`;
  document.head.appendChild(st); }
