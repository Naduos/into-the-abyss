/* ===== Plaguedoctor (intern deathbringer): 5 neue Virulence-Karten (13.12.2026), Entwurf tools/entwurf_plaguedoctor_virulenz_2026-12-13.md =====
   (Latent Strain wurde am 13.12. entfernt.) Tainted Edge (db3_taintedge, U, Any hero), Plague Pit (db3_plaguepit, R), Corpse Spores (db3_corpsespores, E), Wasting Sickness (db3_wasting, L).
   *** (13.12. FREIGESCHALTET: PD_VIR_LOCKED = false.) Sperre war: PD_VIR_LOCKED = true -> die Karten werden gar nicht in CARDS eingetragen. Damit tauchen sie nirgends auf (Belohnungen, Shop, Events, Zufallskarten,
   Anomaly, Fae-Tausch, Kopien, Glossar, Klassenwahl-Vorschau, Achievements, Statistiken). Freischalten = EINE Zeile: PD_VIR_LOCKED = false. ***
   Tests/Tester: im Spiel pdvRegister() aufrufen (idempotent), dann sind die Karten da (newCard('db3_plaguepit') usw.).
   Neue Status (immer registriert, ohne Karten wirkungslos): dbTaint (GEGNER-Debuff 'Tainted', Zahl = Zuege (1 = diese Runde), Staerke e.dbTaintN: Angriffskarten legen N statt 1 Virulence), dbWaste (Held, Stufen-Power-Buff 'max': Zahl = Obergrenze in %, Kopien (bcp) = % je Virulence).
   Alle Werte der offenen Fragen stehen in PDV (leicht aenderbar). Alles laeuft ueber Kartenaktionen/Gegnerphase (Replay-deterministisch), neue Zustaende stehen im stateStr. */
const PD_VIR_LOCKED = false;
const PDV = {
  wastePer:1,         // Wasting Sickness: % weniger Schaden je Virulence
  wasteHard:75,       // Sicherheitsnetz: harte Grenze in % (die Obergrenze der Karte ist je Variante fest 30/40/45/60)
  wasteCap:30,        // Wasting Sickness: Obergrenze Normal (Upgrade 40, Foil x1,5 = 45/60)
  wasteCapUp:40,
  wasteBoss:1,        // Frage 3: Faktor auf die Rate bei Bossen (1 = keine Abschwaechung, 0.5 = halbe Rate)
  sporeZeroAll:false, // Frage 4: Corpse Spores, Patient Zero springt auf ALLE (false = nur auf den naechsten)
};
/* Frage 1 (Plague Pit: Zusatz-Draw bei Einzelgegnern) ist bewusst NICHT gebaut: kein Zusatz-Draw. */
const PDV_O = 'stroke="#0a0612" stroke-width="2" stroke-linejoin="round"';
const PDV_ARTS = {
// Tainted Edge: gruen-lila Zielscheibe mit Schleim, Dolch steckt in der Mitte, Tropfen
db3_taintedge: `<circle cx="27" cy="27" r="23" fill="#1c1428"/>
<circle cx="27" cy="29" r="19" fill="#3a2a5a" ${PDV_O}/><circle cx="27" cy="29" r="13" fill="#7cd42a" ${PDV_O}/><circle cx="27" cy="29" r="7" fill="#b04aff" ${PDV_O}/>
<path d="M9 29 H14 M40 29 H45 M27 11 V16 M27 42 V47" stroke="#e0b0ff" stroke-width="2.2" stroke-linecap="round"/>
<path d="M16 22 Q19 18 24 17" stroke="#fff" stroke-width="1.3" fill="none" opacity=".4" stroke-linecap="round"/>
<g transform="translate(27 29) rotate(35)">
<path d="M0 0 L-3 -10 L-3 -23 L3 -23 L3 -10Z" fill="#d8e4ee" ${PDV_O}/>
<path d="M-9 -23 H9" stroke="#0a0612" stroke-width="6" stroke-linecap="round"/><path d="M-9 -23 H9" stroke="#c9a14a" stroke-width="3.2" stroke-linecap="round"/>
<path d="M0 -24 V-31" stroke="#0a0612" stroke-width="6.6" stroke-linecap="round"/><path d="M0 -24 V-31" stroke="#8a5a2a" stroke-width="3.8" stroke-linecap="round"/>
<path d="M-3 -10 Q-1 -13 0 -10 Q1.6 -14 3 -10 L3 -16 L-3 -16Z" fill="#7cd42a"/></g>
<path d="M34 34 Q32.5 38 34 41 Q36 38 34.6 34Z" fill="#b04aff" stroke="#0a0612" stroke-width="1.2" stroke-linejoin="round"/>
<circle cx="37" cy="45" r="2.6" fill="#7cd42a" stroke="#0a0612" stroke-width="1.2"/><circle cx="19" cy="40" r="1.9" fill="#b04aff" stroke="#0a0612" stroke-width="1.1"/>`,
// Plague Pit: dunkle Grube, drei lila und gruene Stroeme fliessen hinein
db3_plaguepit: `<circle cx="27" cy="27" r="23" fill="#1a1022"/>
<ellipse cx="27" cy="35" rx="20" ry="11" fill="#3a2a18" ${PDV_O}/>
<ellipse cx="27" cy="35" rx="13" ry="6.5" fill="#0a0612"/>
<ellipse cx="27" cy="35" rx="7" ry="3.4" fill="#b04aff" opacity=".85"/>
<path d="M7 14 Q14 23 22 33" stroke="#0a0612" stroke-width="6.4" fill="none" stroke-linecap="round"/><path d="M47 13 Q39 21 32 33" stroke="#0a0612" stroke-width="6.4" fill="none" stroke-linecap="round"/><path d="M27 6 Q23 19 27 31" stroke="#0a0612" stroke-width="6.4" fill="none" stroke-linecap="round"/>
<path d="M7 14 Q14 23 22 33" stroke="#b04aff" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M47 13 Q39 21 32 33" stroke="#7cd42a" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M27 6 Q23 19 27 31" stroke="#b04aff" stroke-width="3.4" fill="none" stroke-linecap="round"/>
<circle cx="7" cy="14" r="4" fill="#b04aff" ${PDV_O}/><circle cx="47" cy="13" r="4" fill="#7cd42a" ${PDV_O}/><circle cx="27" cy="6" r="3.6" fill="#b04aff" ${PDV_O}/>
<path d="M13 32 Q19 29.5 25 29.5" stroke="#fff" stroke-width="1.2" fill="none" opacity=".3" stroke-linecap="round"/>`,
// Corpse Spores: Schaedel, aus dem Sporenstiele mit Kapseln platzen
db3_corpsespores: `<circle cx="27" cy="27" r="23" fill="#16201a"/>
${[[-70,'#b04aff'],[-35,'#7cd42a'],[0,'#b04aff'],[35,'#7cd42a'],[70,'#b04aff'],[110,'#7cd42a'],[250,'#7cd42a']].map(([a, c]) => `<path transform="rotate(${a} 27 28)" d="M27 14 L27 5" stroke="#0a0612" stroke-width="5" stroke-linecap="round"/><path transform="rotate(${a} 27 28)" d="M27 14 L27 5" stroke="#7cd42a" stroke-width="2.4" stroke-linecap="round"/><circle transform="rotate(${a} 27 28)" cx="27" cy="4.6" r="3.2" fill="${c}" stroke="#0a0612" stroke-width="1.3"/>`).join('')}
<path d="M15 27 Q15 14 27 14 Q39 14 39 27 Q39 33 35 35 L35 40 L19 40 L19 35 Q15 33 15 27Z" fill="#efe6cc" ${PDV_O}/>
<circle cx="22" cy="27" r="3.6" fill="#b04aff" stroke="#0a0612" stroke-width="1.4"/><circle cx="32" cy="27" r="3.6" fill="#b04aff" stroke="#0a0612" stroke-width="1.4"/>
<path d="M27 31 L25 34 H29Z" fill="#0a0612"/><path d="M23 37 V40 M27 37 V40 M31 37 V40" stroke="#0a0612" stroke-width="1.4"/>
<path d="M18 22 Q20 17.5 24 16.5" stroke="#fff" stroke-width="1.2" fill="none" opacity=".4" stroke-linecap="round"/>`,
// Wasting Sickness: Schwert, dessen Spitze zu Splittern zerfaellt, ueber lila Seuchenwolke
db3_wasting: `<circle cx="27" cy="27" r="23" fill="#201430"/>
<path d="M6 42 Q8 34 18 36 Q21 30 28 34 Q35 30 40 37 Q47 37 47 43 Q45 49 32 49 Q13 50 6 42Z" fill="#b04aff" opacity=".85" stroke="#0a0612" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M11 43 Q17 40 23 43 M30 44 Q36 41 42 44" stroke="#e0b0ff" stroke-width="1.2" fill="none" opacity=".45" stroke-linecap="round"/>
<g transform="rotate(-45 27 27)">
<path d="M22 31 L22 17 L24 14 L25 18 L27.5 12 L29 17 L32 15 L32 31Z" fill="#cfd8e2" ${PDV_O}/>
<path d="M24 28 L24 20" stroke="#fff" stroke-width="1.1" opacity=".4" stroke-linecap="round"/>
<path d="M17 31 H37" stroke="#0a0612" stroke-width="6.4" stroke-linecap="round"/><path d="M17 31 H37" stroke="#c9a14a" stroke-width="3.6" stroke-linecap="round"/>
<path d="M27 32 V42" stroke="#0a0612" stroke-width="7" stroke-linecap="round"/><path d="M27 32 V42" stroke="#8a5a2a" stroke-width="4.2" stroke-linecap="round"/>
<circle cx="27" cy="45" r="3.4" fill="#ffd36a" ${PDV_O}/>
<g stroke="#0a0612" stroke-width="1.2" stroke-linejoin="round"><rect x="21" y="6" width="3.6" height="3.6" transform="rotate(25 23 8)" fill="#cfd8e2"/><rect x="29" y="4" width="3" height="3" transform="rotate(-20 30 5)" fill="#b8c4d0"/><rect x="33" y="10" width="2.6" height="2.6" transform="rotate(40 34 11)" fill="#cfd8e2"/><rect x="17" y="12" width="2.4" height="2.4" transform="rotate(10 18 13)" fill="#b8c4d0"/></g>
</g>
<path d="M40 8 Q44 4 47 8 Q51 10 47 14 Q43 16 41 12Z" fill="#7cd42a" stroke="#0a0612" stroke-width="1.4" stroke-linejoin="round"/>`
};

const PDV_ICONS = {
 dbTaintIcon: `<svg width="22" height="22" viewBox="0 0 40 40"><g transform="rotate(45 20 20)"><path d="M20 3 L24 9 L24 24 L16 24 L16 9Z" fill="#d8e4ee" stroke="#0a0612" stroke-width="2" stroke-linejoin="round"/><path d="M16 14 Q18 11 20 14 Q22 10.5 24 14 L24 24 L16 24Z" fill="#7cff3a" stroke="#0a0612" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 24 H28" stroke="#0a0612" stroke-width="5.4" stroke-linecap="round"/><path d="M12 24 H28" stroke="#c9a14a" stroke-width="3" stroke-linecap="round"/><path d="M20 25 V33" stroke="#0a0612" stroke-width="5.4" stroke-linecap="round"/><path d="M20 25 V33" stroke="#8a5a2a" stroke-width="3" stroke-linecap="round"/></g><path d="M25 25 Q23 29 25 32 Q27.4 29 26 25Z" fill="#d48aff" stroke="#0a0612" stroke-width="1.5" stroke-linejoin="round"/><circle cx="29" cy="34" r="2.8" fill="#7cff3a" stroke="#0a0612" stroke-width="1.5"/></svg>`,
 dbWasteIcon: `<svg width="22" height="22" viewBox="0 0 40 40"><path d="M4 30 Q6 24 13 26 Q15 21 20 24 Q26 21 29 27 Q36 27 36 32 Q34 37 24 37 Q9 38 4 30Z" fill="#b04aff" stroke="#0a0612" stroke-width="1.8" stroke-linejoin="round"/><g transform="rotate(-45 20 20)"><path d="M16 24 L16 12 L17.6 9.6 L18.6 12.4 L20.4 8 L21.8 12 L24 10.4 L24 24Z" fill="#cfd8e2" stroke="#0a0612" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 24 H28" stroke="#0a0612" stroke-width="5.4" stroke-linecap="round"/><path d="M12 24 H28" stroke="#c9a14a" stroke-width="3" stroke-linecap="round"/><path d="M20 25 V32" stroke="#0a0612" stroke-width="5.4" stroke-linecap="round"/><path d="M20 25 V32" stroke="#8a5a2a" stroke-width="3" stroke-linecap="round"/><g stroke="#0a0612" stroke-width="1.2"><rect x="15" y="3" width="3" height="3" transform="rotate(25 16 4)" fill="#e8f0f8"/><rect x="22" y="2" width="2.6" height="2.6" transform="rotate(-20 23 3)" fill="#cfd8e2"/></g></g></svg>`
};

Object.assign(SVG, PDV_ICONS);
Object.assign(STATUS, {
  dbTaint:{icon:'dbTaintIcon', tip:(n, u) => { const k = dbTaintN(u); return `Tainted (debuff, this turn): Attack cards of every hero that hit this enemy add ${k + dbHerald()} Virulence instead of ${1 + dbHerald()} (needs Infection).`; }},
  dbWaste:{icon:'dbWasteIcon', show:(n, u) => pdvWasteRate(u) + '%', tip:(n, u) => { const r = pdvWasteRate(u); return `Wasting Sickness (buff): Infected enemies deal ${r}% less damage per Virulence (max ${pdvWasteCap(u)}%).`; }},
});
Object.assign(STATUS_LABEL, {dbTaint:'Tainted', dbWaste:'Wasting Sickness'});
['dbTaint'].forEach(k => { DEBUFF_SET.add(k); if(!ENEMY_DEBUFFS.includes(k)) ENEMY_DEBUFFS.push(k); });
BUFF_LEVEL_KEYS.dbWaste = 'max';                    // buff.n = % je Virulence (Kopien addieren sich, Foil x1,5, Bolster/Equilibrium erhoehen), Obergrenze = hoechste Variante (pv.cap)
{ const _fb = foilBuffText; foilBuffText = function(t){ const r = _fb.apply(this, arguments);   // Foil-Kopie von Wasting Sickness: 1,5 % je Virulence, Obergrenze x1,5 (45/60)
    return /less damage per Virulence/.test(r) ? r.replace(/\b(\d+(?:\.\d+)?)% less/, (m, v) => `<b class="up">${Math.round(+v * 15) / 10}</b>% less`).replace(/\(max (?:<b class="up">)?(\d+)(?:<\/b>)?%\)/, (m, v) => `(max <b class="up">${Math.round(+v * 1.5)}</b>%)`) : r; }; }
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);   // Obergrenze steckt im pv der Kopie (nicht in buff.n: das ist der % je Virulence und wird von Bolster/Equilibrium erhoeht)
    try { if(s && s.buff && s.buff.key === 'dbWaste') s.buff = {...s.buff, pv:{...(s.buff.pv || {}), cap:Math.round((c && c.upgraded ? PDV.wasteCapUp : PDV.wasteCap) * (c && c.foil ? 1.5 : 1))}}; } catch(e){}
    return s; }; }
{ const _cd = cardDesc; cardDesc = function(c){ let r = _cd.apply(this, arguments);   // Wasting Sickness: Zahlen im Text == Wirkung (% je Virulence = buff.n x Foil, auch Gamble-Spanne; Obergrenze = pv.cap, gruen ueber Normal)
    try { if(c && c.key === 'db3_wasting' && typeof r === 'string'){ const sb = stats(c).buff, f = sb.foil || 1, cap = sb.pv.cap, fmt = v => String(Math.round(v * 10) / 10);
      let tok = `<b${sb.n * f > 1 ? ' class="up"' : ''}>${fmt(sb.n * f)}</b>`;
      if(typeof GAM !== 'undefined' && !GAM.disp && typeof gamGem === 'function' && gamGem(c)){ const R = {};
        for(const w of ['lo', 'hi']){ GAM.disp = w; GAM.obj = c; try { R[w] = stats(c).buff.n * f; } finally { GAM.disp = null; GAM.obj = null; } }
        if(R.lo !== R.hi) tok = `<b class="gamr">${fmt(R.lo)}–${fmt(R.hi)}</b>`; }
      r = r.replace(/deal (?:<b[^>]*>)?[\d.]+(?:–[\d.]+)?(?:<\/b>)?% less/, `deal ${tok}% less`)
           .replace(/\(max (?:<b[^>]*>)?(\d+)(?:<\/b>)?%\)/, () => `(max ${cap > PDV.wasteCap ? '<b class="up">' + cap + '</b>' : cap}%)`); } } catch(e){}
    return r; }; }
DBF_COL.dbTaint = '#7cd42a';
DBF_FX.dbTaint = (u, c, d) => {
  AX.icon(u, SVG.dbTaintIcon.replace('width="22" height="22"', 'width="46" height="46"'), [{transform:'translate(0,-46px) scale(.4) rotate(-40deg)', opacity:0}, {transform:'translate(0,-8px) scale(1.15) rotate(0deg)', opacity:1, offset:.5}, {transform:'translate(0,2px) scale(1)', opacity:0}], 600, {at:'top', dy:8, delay:d, z:27, cls:'ax-g', c});
  AX.sparks(u, [c, '#b04aff', '#d8ff9a'], 8, {dist:32, sz:4, shape:'bubble', delay:d + 300, dur:520}); AX.ring(u, c, 70, {at:'feet', flat:true, delay:d + 280, dur:460}); };
RADIUS_NO_BUFF.add('dbWaste');                       // Klassen-Buff: Radius-Gem sockelt nicht
try { for(const k of ['db3_taintedge']) C3_RADIUS_NONE.add(k); } catch(e){ console.error(e); }   // Debuff auf einen Gegner: kein Radius (kopiert sonst Status/Staerke unkontrolliert)
try { if(!GM4_D.ax.includes('dbTaint')) GM4_D.ax.push('dbTaint'); GMV_C = null; gmvShareGm4(GM4_B, GM4_D); } catch(e){ console.error(e); }   // Malice/Equilibrium wirken auf Tainted (Bolster nur auf Buffs)
if(!FOIL_FIELDS.ax.includes('dbTaint')) FOIL_FIELDS.ax.push('dbTaint');
const dbTaintN = u => (u && u.status && u.status.dbTaint && u.dbTaintN) || 1;

/* ---------- Wasting Sickness: Infizierte Gegner machen weniger Schaden ---------- */
const pdvWasteRate = u => { const L = u && u.status && u.status.dbWaste && u.bcl && u.bcl.dbWaste;   // % je Virulence: Summe der Kopien (n x Foil je Kopie)
  return Math.round((L && L.length ? L.reduce((a, e) => a + (e.n || 1) * (e.foil || 1), 0) : (u && u.status && u.status.dbWaste) || 0) * PDV.wastePer * 10) / 10; };
const pdvWasteCap = u => { const L = u && u.status && u.status.dbWaste && u.bcl && u.bcl.dbWaste;      // Obergrenze: hoechste gespielte Variante, nie addiert
  return Math.min(PDV.wasteHard, L && L.length ? Math.max(...L.map(e => (e.pv && e.pv.cap) || PDV.wasteCap)) : PDV.wasteCap); };
function pdvWastePct(e){
  if(!e || e.hero || !e.status || !e.status.dbInfect) return 0;
  let best = 0;
  for(const u of Object.values(S.heroes || {})){                           // bleibt auch nach dem Tod des Wirkers (Kampf-Power)
    if(!(u.status && u.status.dbWaste)) continue; const cap = pdvWasteCap(u);
    let p = Math.min(cap, (e.status.dbVir || 0) * pdvWasteRate(u)); if(e.boss) p *= PDV.wasteBoss;
    best = Math.max(best, p); }
  return Math.round(best);
}
{ const _am = c3AtkMod; c3AtkMod = function(e, v){
    v = _am.apply(this, arguments);
    try { if(v > 0 && e && !e.hero && !e.dead){ const p = pdvWastePct(e); if(p > 0) v = Math.max(1, Math.round(v * (1 - p / 100))); } } catch(x){}
    return v; }; }
{ const _t = STATUS.dbInfect.tip; STATUS.dbInfect.tip = function(n, u){ let r = _t.apply(this, arguments);
    try { const p = pdvWastePct(u); if(p > 0) r += ` Wasting Sickness: deals ${p}% less damage.`; } catch(x){}
    return r; }; }

/* ---------- Tainted Edge: Debuff am Gegner, Angriffskarten legen dort N statt 1 Virulence (der Bump steht in plague.js, dbAtkAdd) ---------- */
{ const _te = m2TeamTurnEnd; m2TeamTurnEnd = async function(){
    const r = await _te.apply(this, arguments);
    try { for(const e of (S.enemies || [])) if(e.status && e.status.dbTaint){ delete e.status.dbTaint; delete e.dbTaintN; if(!PREVIEW) updateUnit(e); } } catch(x){}
    return r; }; }

/* ---------- Corpse Spores: Sprung beim Tod auf ALLE anderen Gegner ---------- */
function pdvSporeOn(){ return !!(S.dbSporeBy && !PREVIEW && !S.dotTick && S.actor && S.actor.hero && S.actor.id === S.dbSporeBy); }
function pdvJumpAll(e, J){
  const A = alive().filter(o => o !== e && !o.dead); if(!A.length) return;
  const idx = S.enemies.indexOf(e);
  const near = A.slice().sort((a, b) => Math.abs(S.enemies.indexOf(a) - idx) - Math.abs(S.enemies.indexOf(b) - idx))[0];
  if(!PREVIEW) floatText(e, 'Spores spread!', 'dbvir-f');
  for(const o of A){
    if(o.status.dbInfect) applyStatus(o, 'dbVir', J.vir);                  // vorhandene Infection: nur Virulence, kein Timer-Reset
    else { applyStatus(o, 'dbVir', J.vir); o.dbBy = J.by; applyStatus(o, 'dbInfect', J.turns); }
    if(J.zero && (PDV.sporeZeroAll || o === near) && !o.status.dbZero) applyStatus(o, 'dbZero', 1);
  }
}
{ const _dj = dbJump; dbJump = function(e, J){ if(J && J.self && pdvSporeOn()) return pdvJumpAll(e, J); return _dj.apply(this, arguments); }; }
{ const _kp = krPost; krPost = async function(){ try { return await _kp.apply(this, arguments); } finally { S.dbSporeBy = null; } }; }   // Flag lebt nur waehrend der Karte (auch bei 0 Treffern)
{ const _co = cndOn; cndOn = function(key, n){
    if(key === 'dbInfKill'){ const x = CND_CTX; if(!x || !x.live) return false; const d = x.s.dmg || 0; return d > 0 && cndTargets().some(e => e.status.dbInfect && d >= e.hp + (e.block || 0)); }
    return _co.apply(this, arguments); }; }

/* ---------- Plague Pit: alle anderen Infektionen in das Ziel buendeln ---------- */
function pdvGather(h, t){
  const src = alive().filter(e => e !== t && !e.dead && e.status.dbInfect && (e.status.dbVir || 0) > 0);
  if(!src.length) return;
  let sum = 0, minT = 99, zero = false;
  for(const e of src){ sum += e.status.dbVir || 0; minT = Math.min(minT, e.status.dbInfect); zero = zero || !!e.status.dbZero; delete e.status.dbInfect; delete e.status.dbVir; delete e.status.dbZero; }
  if(!PREVIEW){
    src.forEach(e => { try { updateUnit(e); AX.sparks(e, ['#b04aff', '#e0b0ff', '#7cd42a'], 7, {dist:30, sz:4, shape:'bubble', dur:520}); } catch(x){} });
    try { floatText(t, 'Gathered!', 'dbvir-f'); AX.sparks(t, ['#b04aff', '#e0b0ff', '#7cd42a'], 12, {dist:38, sz:5, shape:'bubble', delay:260, dur:560}); } catch(x){}
  }
  if(t.status.dbInfect) applyStatus(t, 'dbVir', sum);                       // Ziel behaelt seinen Countdown
  else { applyStatus(t, 'dbVir', sum); t.dbBy = h.id; applyStatus(t, 'dbInfect', minT); }   // sonst: kuerzester gesammelter Countdown (wie dbJump)
  if(zero && !t.status.dbZero) applyStatus(t, 'dbZero', 1);                 // Patient Zero wandert mit (hoechstens einmal)
}

/* ---------- Kartenlogik: Haken in C3H.db ---------- */
{ const H = C3H.db, _hit = H.hit, _post = H.post;
  H.hit = function(h, s, t, K){ if(s.ax.dbSpore && !PREVIEW) S.dbSporeBy = h.id; return _hit.apply(this, arguments); };
  H.post = async function(h, c, s, d, K){
    const x = s.ax, t = K.c3t && !K.c3t.hero ? K.c3t : null;
    if(x.dbGather && t && !t.dead) pdvGather(h, t);                         // zuerst buendeln, dann legt der normale dbInf-Block die eigene Virulence drauf
    await _post.apply(this, arguments);
    if(x.dbTaint && t && !t.dead){                                           // Tainted Edge: Debuff auf den Gegner (Dauer fix diese Runde, Staerke addiert sich)
      const had = !!t.status.dbTaint; if(!had) applyStatus(t, 'dbTaint', 1);
      t.dbTaintN = (had ? (t.dbTaintN || 0) : 0) + x.dbTaint; if(!PREVIEW) updateUnit(t); }
  }; }

/* Plague Pit + Radius (Nutzer 13.12.): die Nachbarn des Ziels bekommen NUR die eigene Virulence der Karte (dbInf, mit Upgrade/Foil/Gems), nicht die gebuendelte
   Menge; Patient Zero wird nicht auf die Nachbarn kopiert. (Der allgemeine Radius-Spread kopiert sonst die Status-Differenz des Ziels, also auch das Gesammelte.) */
{ const _rse = radiusSpreadEnemy; radiusSpreadEnemy = async function(h, s, snap){
    if(!(s && s.ax && s.ax.dbGather)) return _rse.apply(this, arguments);
    const t = snap && snap.u; if(!t || !(s.extra > 0) || !(s.ax.dbInf > 0)) return;
    const L = withNeighbors(t, s.extra).filter(x => x !== t && !x.dead); if(!L.length) return;
    if(!PREVIEW) await sleep(120);
    const pa = S.actor; S.actor = h;
    try { for(const e of L) dbApply(e, s.ax.dbInf, h); } finally { S.actor = pa; }
  }; }

/* Koop: neue Zustaende im Pruefwert */
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { for(const u of heroList()) if(u.status && u.status.dbWaste) t += 'dw' + u.id + ':' + pdvWasteRate(u) + ':' + pdvWasteCap(u) + ';';
      for(const e of (S.enemies || [])) if(e.status && e.status.dbTaint) t += 'dt' + e.id + ':' + (e.dbTaintN || 0) + ';'; } catch(x){}
    return t; }; }

/* ---------- Die Karten (gesperrt, solange PD_VIR_LOCKED) ---------- */
function pdvRegister(){
  if(CARDS.db3_plaguepit) return;
  for(const k in PDV_ARTS){ CARD_ART[k] = PDV_ARTS[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${PDV_ARTS[k]}</svg>`; }
  const V = (x, b, k) => C3V(x, b, k), VIR = ['Virulence', 'Outbreak'];
  c3Add({
    db3_taintedge:{name:'Tainted Edge', rarity:'uncommon', cost:1, type:'skill', ax:{c3:'db', dbTaint:3, needT:1}, up:{ax:{dbTaint:1}}, upText:'4 Virulence', c3kw:['Virulence', 'Infection'],
      c3txt:(s, x, b) => [`This turn, Attack cards of every hero add ${V(x, b, 'dbTaint')} Virulence to the Infected target instead of 1.`]},
    db3_plaguepit:{name:'Plague Pit', rarity:'rare', cost:1, type:'skill', ax:{c3:'db', dbInf:6, dbGather:1, needT:1}, up:{ax:{dbInf:3}}, upText:'9 Virulence', c3kw:[...VIR, 'Infection'],
      c3txt:(s, x, b) => [`Apply ${V(x, b, 'dbInf')} Virulence${s.extra > 0 ? `, also to <b class="up">${s.extra}</b> nearby enem${s.extra > 1 ? 'ies' : 'y'}` : ''}.`, 'Gather the Infections of ALL other enemies into the target.']},   // Radius: Nachbarn bekommen nur die eigene Virulence (radiusSpreadEnemy-Huelle unten)
    db3_corpsespores:{name:'Corpse Spores', rarity:'epic', cost:2, type:'attack', dmg:15, ax:{c3:'db', dbSpore:1}, up:{dmg:4}, upText:'19 damage', c3kw:['Infection'],
      c3txt:() => [cnd(cndOn('dbInfKill'), 'If this kills an Infected enemy: its Infection jumps to ALL other enemies.')]},
    db3_wasting:{name:'Wasting Sickness', rarity:'legendary', cost:2, type:'buff', buff:{key:'dbWaste', n:1}, buffText:'Infected enemies deal 1% less damage per Virulence (max 30%).', buffTextUp:'Infected enemies deal 1% less damage per Virulence (max <b class="up">40</b>%).', up:{}, upText:'max 40%', c3kw:['Virulence', 'Infection']},
  }, 'assassin', 'deathbringer');
  try { KW_SCAN = null; } catch(e){}
}
if(!PD_VIR_LOCKED) pdvRegister();
