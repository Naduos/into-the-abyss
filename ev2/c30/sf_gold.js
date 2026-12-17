/* === STREET FIGHTER AT NIGHT: zweite Spielweise "Bribes & Protection Money" (14 Karten, 07.12.) ===
   Protection Money: Gold aus Shakedowns, max. 30 pro Kampf und Held (h.sfPM), Anzeige "x/30" ueber der HP-Leiste (sfPmHud).
   Bribed: Gegner-Debuff, -33 % Schaden (auch Bosse), Zahl = Zuege, stapelt multiplikativ mit Weak.
   Karten als normale CARDS-Eintraege (addExpansion, spec nightfighter) mit ax.c3-Handlern (C3H). Bilder: sf_gold_art.js. */
{
const PM_MAX = 30, BR_MULT = 0.67, BR_PCT = 33, PM = 'Protection Money', BR = 'Bribed', DB = 'Deserves a Beating';
const live = () => CND_CTX && CND_CTX.live;
const V = (x, b, k) => `<b${(x[k] || 0) > b(k) ? ' class="up"' : ''}>${x[k]}</b>`;
const PW = t => `<b class="buffline">Until the end of the fight:</b> ${t}`;
const pre = (...t) => (s, x, L) => { L.unshift(...t); };
const cndBribedT = text => cnd(!!(live() && CND_CTX.s && (() => { try { return cndTargets().some(e => (e.status.sfBribed || 0) > 0); } catch(e){ return false; } })()), text);

/* ---------- Symbole, Status, Glossar ---------- */
Object.assign(SVG, SFG_ICONS);
for(const k of ['sfg_take', 'sfg_payroll', 'sfg_kingpin', 'sfg_hired']) SVG['sfSt_' + k] = `<svg width="18" height="18" viewBox="0 0 54 54">${SFG_ARTS[k]}</svg>`;
const pmGot = u => (u && u.sfPM) || 0;
Object.assign(STATUS, {
  sfProt:{icon:'sfProtIcon', locked:true, show:(n, u) => `${pmGot(u)}/${PM_MAX}`,
    tip:(n, u) => `Protection Money: ${pmGot(u)} of ${PM_MAX} Gold collected this fight${pmGot(u) >= PM_MAX ? ' (limit reached)' : `, ${PM_MAX - pmGot(u)} more can still be collected`}. Only Gold from Street Fighter shakedown cards counts.`},
  sfBribed:{icon:'sfBribedIcon', tip:n => `Bribed: deals ${BR_PCT}% less attack damage. Stacks with Weak. ${n} turn${n > 1 ? 's' : ''} left.`},
  sfTake:{icon:'sfSt_sfg_take', tip:n => `On the Take (buff): Bribed enemies take ${n} more damage per hit from every hero.`},
  sfPayroll:{icon:'sfSt_sfg_payroll', tip:n => `Payroll (buff): at the start of your turn, pay 5 Gold: a random enemy gets ${n} Bribed. Without 5 Gold, nothing happens.`},
  sfKingpin:{icon:'sfSt_sfg_kingpin', tip:(n, u) => { const c = bcp(u, 'sfKingpin'); return `Kingpin (buff): Bribed enemies (not Bosses or Elites) attack another enemy instead of a hero${c > 1 ? `, dealing ×${c} damage (played ${c}×)` : ''}.`; }},
  sfMuscle:{icon:'sfSt_sfg_hired', tip:n => `Hired Muscle: your next ${n > 1 ? n + ' Attacks are' : 'Attack is'} played twice.`},
});
Object.assign(STATUS_LABEL, {sfProt:PM, sfBribed:BR, sfTake:'On the Take', sfPayroll:'Payroll', sfKingpin:'Kingpin', sfMuscle:'Hired Muscle'});
BUFF_LEVEL_KEYS.sfKingpin = 'max';
DEBUFF_SET.add('sfBribed'); ENEMY_DEBUFFS.push('sfBribed');
DBF_COL.sfBribed = '#ffcf3a';
const FXI = (u, body, d, o = {}) => { try { AX.icon(u, `<svg viewBox="-20 -24 40 48" width="40" height="48">${body}</svg>`, [{transform:'translate(0,-30px) scale(.7)', opacity:0}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.45}, {transform:'translate(0,6px) scale(1.05)', opacity:0}], 640, Object.assign({delay:d, z:27}, o)); } catch(x){} };
DBF_FX.sfBribed = (u, c, d) => {
  FXI(u, `<rect x="-15" y="-9" width="26" height="18" rx="2" fill="#f0e4c8" stroke="#0a0614" stroke-width="2.2"/><path d="M-15 -9 L-2 3 L11 -9" fill="none" stroke="#0a0614" stroke-width="2"/><circle cx="8" cy="8" r="8" fill="${c}" stroke="#0a0614" stroke-width="2"/><circle cx="8" cy="8" r="4" fill="none" stroke="#b8860b" stroke-width="1.4"/>`, d, {dy:-18});
  AX.sparks(u, [c, '#fff6c0', '#b8860b'], 9, {dir:Math.PI / 2, spread:2.4, dist:40, sz:4, shape:'glint', grav:60, delay:d + 260, dur:600}); AX.flash(u, c, {delay:d + 240, b:1.25}); };
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){ if(n === 'dbf' && o && o.k === 'sfBribed') o = {...o, k:'owed'}; return _sfx.call(this, n, o); }; }   // Klimpern wie Deserves a Beating
GLOSS_STATUS.push(
  ['sfBribedIcon', BR, `Debuff on an enemy: it deals ${BR_PCT}% less attack damage. Number = turns. Stacks with Weak (both reductions apply one after the other).`],
  ['sfProtIcon', PM, `Gold collected from shakedowns (Street Fighter at Night). At most ${PM_MAX} per fight and hero. Shown above the hero's health bar as collected/${PM_MAX}.`],
);
KW_TERMS[BR] = [BR]; KW_TERMS[PM] = [PM];
try { KW_SCAN = null; } catch(e){}
FOIL_FIELDS.ax.push('sfBr', 'sfAll', 'sfDraw', 'sfTakeN', 'sfN');
GEM_FLEX.dmg.fields.push('sfTakeN');

/* ---------- Gold-Helfer ---------- */
const sfEarned = h => (h && h.sfPM) || 0;
function sfGainPM(h, n){                                               // Protection Money: Gold geben, max. 30 pro Kampf
  if(!h || h.dead || !(n > 0)) return 0;
  try { if(typeof gm4RtHook === 'function') n = gm4RtHook('sfProt', n, true); } catch(e){}   /* 17.12.: Bolster/Equilibrium */
  const g = Math.min(Math.floor(n), PM_MAX - sfEarned(h)); if(g <= 0) return 0;
  if(PREVIEW) return g;
  h.sfPM = sfEarned(h) + g; h.gold = (h.gold || 0) + g; histGold(h, g); floatText(h, `+${g} ${PM}`, 'gold-f'); updateCounters(); updateUnit(h); return g; }
function sfSpend(h, n){                                                // Gold bezahlen, nie ins Minus
  const p = Math.max(0, Math.min(Math.floor(n), h.gold || 0)); if(!p || PREVIEW) return p;
  h.gold -= p; histGold(h, -p); floatText(h, `−${p} Gold`, 'gold-f'); updateCounters(); return p; }
const sfNeed = (h, n) => (h.gold || 0) < n ? `Not enough Gold (${h.gold || 0}/${n})` : '';

/* ---------- Karten ---------- */
const C = {};
C.sfg_shakedown = {name:'Shakedown', rarity:'common', cost:1, type:'attack', dmg:5, ax:{c3:'sfshake'}, up:{dmg:2}, upText:'+2 damage', c3kw:[PM, DB],
  c3txt:() => [`Gain 1 ${PM} per ${DB} on the target.`]};
C.sfg_grease = {name:'Grease the Palm', rarity:'common', cost:0, type:'skill', ax:{c3:'sfgrease', needT:1, sfPay:5, sfBr:1}, up:{ax:{sfBr:1}}, upText:'2 Bribed', c3kw:[BR],
  c3txt:(s, x, b) => [`Pay ${x.sfPay} Gold.`, `Apply ${V(x, b, 'sfBr')} ${BR}.`]};
C.sfg_velvet = {name:'Velvet Rope', rarity:'common', cost:1, type:'block', block:6, ax:{c3:'sfvelvet', sfPay:10, sfAll:5}, up:{block:2, ax:{sfAll:1}}, upText:'+2 Block, +1 team Block',
  c3txt:(s, x, b) => [cnd(cndOn('gold', x.sfPay), `If you have ${x.sfPay}+ Gold: pay ${x.sfPay}, ALL heroes gain ${V(x, b, 'sfAll')} Block.`)]};
C.sfg_tip = {name:'Generous Tip', rarity:'uncommon', cost:1, type:'skill', allyTarget:true, ax:{c3:'sftip', sfGive:10, sfDraw:2}, up:{cost:-1}, upText:'Costs 0',
  c3txt:(s, x, b) => [`Give ${x.sfGive} Gold to another hero.`, `That hero draws ${V(x, b, 'sfDraw')} cards and gains 1 Energy.`]};
C.sfg_collection = {name:'Collection Day', rarity:'uncommon', cost:2, type:'attack', dmg:3, hits:3, ax:{c3:'sfcoll', sfPM:2}, up:{dmg:1}, upText:'+1 damage per hit', c3kw:[BR, PM],
  c3txt:(s, x) => [cndBribedT(`If the target is ${BR}: gain ${x.sfPM} ${PM} per hit.`)]};
C.sfg_hush = {name:'Hush Money', rarity:'uncommon', cost:2, type:'block', block:10, ax:{c3:'sfhush', sfPay:5, sfHb:1}, up:{block:4}, upText:'+4 Block', c3kw:[BR],
  c3txt:(s, x) => [cnd(cndOn('gold', x.sfPay), `If you have ${x.sfPay}+ Gold: pay ${x.sfPay}, a random enemy gets ${x.sfHb} ${BR}.`)]};
C.sfg_paidref = {name:'Paid Off the Ref', rarity:'rare', cost:2, type:'skill', aoe:true, ax:{c3:'sfref', sfPay:15, sfBr:1}, up:{cost:-1}, upText:'Costs 1', c3kw:[BR],
  c3txt:(s, x, b) => [`Pay ${x.sfPay} Gold.`, `Apply ${V(x, b, 'sfBr')} ${BR} to ALL enemies.`]};
C.sfg_hired = {name:'Hired Muscle', rarity:'rare', cost:1, type:'skill', allyTarget:true, ax:{c3:'sfhired', sfPay:15}, up:{cost:-1}, upText:'Costs 0',
  c3txt:(s, x, b) => [`Pay <b${x.sfPay < b('sfPay') ? ' class="up"' : ''}>${x.sfPay}</b> Gold.`, `The target's next Attack is played twice.`]};
C.sfg_take = {name:'On the Take', rarity:'rare', cost:2, type:'buff', ax:{c3:'sftake', sfTakeN:2}, up:{cost:-1}, upText:'Costs 1', c3kw:[BR],
  c3txt:(s, x, b) => [PW(`${BR} enemies take +${V(x, b, 'sfTakeN')} damage per hit.`)]};
C.sfg_price = {name:'Everyone Has a Price', rarity:'epic', cost:2, type:'skill', exhaust:true, ax:{c3:'sfprice', needT:1, sfPay:10}, up:{cost:-1}, upText:'Costs 1', c3kw:[],
  c3txt:(s, x, b) => [`Pay <b${x.sfPay < b('sfPay') ? ' class="up"' : ''}>${x.sfPay}</b> Gold.`, 'The target skips the next turn.']};
C.sfg_rain = {name:'Make It Rain', rarity:'epic', cost:2, type:'attack', aoe:true, dmg:5, hits:3, ax:{c3:'sfrain', sfPay:20}, up:{dmg:1}, upText:'+1 damage per hit',
  c3fix:(s, x, L) => { L.unshift(`Pay ${x.sfPay} Gold.`); const i = L.findIndex(t => /Area Attack/.test(t)); if(i > 0){ const [a] = L.splice(i, 1); L.unshift(a); } }};
C.sfg_payroll = {name:'Payroll', rarity:'epic', cost:2, type:'buff', ax:{c3:'sfpayroll', sfN:1}, up:{cost:-1}, upText:'Costs 1', c3kw:[BR],
  c3txt:(s, x, b) => [PW(`At the start of your turn, pay 5 Gold: a random enemy gets ${V(x, b, 'sfN')} ${BR}.`)]};
C.sfg_kingpin = {name:'Kingpin', rarity:'legendary', cost:4, type:'buff', ax:{c3:'sfkingpin'}, up:{cost:-1}, upText:'Costs 3', c3kw:[BR],
  c3txt:() => [PW(`${BR} enemies, except Bosses and Elites, attack another enemy instead of a hero.`)]};
C.sfg_takeover = {name:'Hostile Takeover', rarity:'legendary', cost:4, type:'attack', dmg:30, ax:{c3:'sftakeover', sfPer:15}, up:{dmg:8}, upText:'+8 damage', c3kw:[PM],
  c3txt:(s, x) => [`+1 hit per ${x.sfPer} ${PM}.`], c3fix:pre(`Double your ${PM} (up to ${PM_MAX}).`)};
for(const k in C){ C[k].spec = 'nightfighter'; C[k].sfGold = true; }
addExpansion(C, SFG_ARTS);
for(const k in SFG_ARTS) SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${CARD_ART[k]}</svg>`;
window.SFG_KEYS = Object.keys(C);
// Foil: eigene Werte
{ const _af = applyFoil; applyFoil = function(s, d){
    const x = s.ax, c3 = x && x.c3;
    if(c3 === 'sfhired' || c3 === 'sfprice'){ const c0 = s.cost, r = _af.call(this, s, d); s.cost = c0; delete s.foilCost; if(s.foilDraw){ s.draw = 0; delete s.foilDraw; }
      s.ax = {...s.ax, sfPay:c3 === 'sfhired' ? 10 : 5}; return r; }                                       // Foil: billiger statt staerker (Kosten in Energie bleiben)
    return _af.apply(this, arguments); }; }

/* ---------- Kartenlogik ---------- */
const ownerOf = (K, h) => K.c3r && K.c3r.hero && !K.c3r.dead ? K.c3r : h;
C3H.sfshake = {hit:(h, s, t, K) => { K.sfOw = ((t && t.status && t.status.owed) || 0) + 1; return 0; },
  onHit:(h, s, t, K) => { if(!PREVIEW && K.sfOw) sfGainPM(h, K.sfOw); }};
C3H.sfgrease = {need:(h, s) => sfNeed(h, s.ax.sfPay), pre0:(h, c, s) => { sfSpend(h, s.ax.sfPay); },
  post:async (h, c, s, d, K) => { const t = K.c3t; if(t && !t.hero && !t.dead) applyStatus(t, 'sfBribed', s.ax.sfBr); }};
C3H.sfvelvet = {post:async (h, c, s) => { if((h.gold || 0) < s.ax.sfPay) return; sfSpend(h, s.ax.sfPay); for(const u of living()) gainBlock(u, s.ax.sfAll, true); }};
C3H.sftip = {need:(h, s) => living().length < 2 ? 'No other hero' : sfNeed(h, s.ax.sfGive),
  post:async (h, c, s, d, K) => {
    let ally = K.c3r && K.c3r.hero && !K.c3r.dead && K.c3r !== h ? K.c3r : null;
    if(!ally){ const L = living(), i = L.indexOf(h); ally = L.find((u, j) => u !== h && j > i) || L.find(u => u !== h); }          // sich selbst angeklickt: naechster Held
    const g = Math.min(s.ax.sfGive, h.gold || 0); if(!ally || g <= 0) return;
    h.gold -= g; ally.gold = (ally.gold || 0) + g; histGold(h, -g); histGold(ally, g);
    if(!PREVIEW){ floatText(h, `−${g} Gold`, 'gold-f'); floatText(ally, `+${g} Gold`, 'gold-f'); updateCounters(); }
    drawCards(ally, s.ax.sfDraw); c3Energy(ally, 1); }};
C3H.sfcoll = {onHit:(h, s, t, K) => { if(!PREVIEW && t && !t.hero && (t.status.sfBribed || 0) > 0) sfGainPM(h, s.ax.sfPM); }};
C3H.sfhush = {post:async (h, c, s) => { if((h.gold || 0) < s.ax.sfPay || !alive().length) return; sfSpend(h, s.ax.sfPay); applyStatus(pick(alive()), 'sfBribed', s.ax.sfHb); }};
C3H.sfref = {need:(h, s) => sfNeed(h, s.ax.sfPay), pre0:(h, c, s) => { sfSpend(h, s.ax.sfPay); },
  post:async (h, c, s) => { for(const e of alive()) applyStatus(e, 'sfBribed', s.ax.sfBr); }};
C3H.sfhired = {need:(h, s) => sfNeed(h, s.ax.sfPay), pre0:(h, c, s) => { sfSpend(h, s.ax.sfPay); },
  post:async (h, c, s, d, K) => { applyStatus(ownerOf(K, h), 'sfMuscle', 1); }};
C3H.sftake = {post:async (h, c, s) => { buffApply(h, 'sfTake', s.ax.sfTakeN); }};
C3H.sfprice = {need:(h, s) => sfNeed(h, s.ax.sfPay), pre0:(h, c, s) => { sfSpend(h, s.ax.sfPay); },
  post:async (h, c, s, d, K) => { const t = K.c3t; if(!t || t.hero || t.dead) return;
    mindStunEnemy(t); }};
C3H.sfrain = {need:(h, s) => sfNeed(h, s.ax.sfPay), pre0:(h, c, s) => { sfSpend(h, s.ax.sfPay); }};
C3H.sfpayroll = {post:async (h, c, s) => { buffApply(h, 'sfPayroll', s.ax.sfN); }};
C3H.sfkingpin = {post:async (h, c, s) => { buffApply(h, 'sfKingpin', 1); }};
{ const _gd = c3GemDouble; c3GemDouble = function(s, d, c){     // Einzeltreffer-Doppelwert nur, wenn Takeover wirklich nur einmal trifft
    try { if(s && s.ax && s.ax.sfPer && c && inCombat()){ const h = c3Owner(c); if(h && Math.floor(Math.min(PM_MAX, sfEarned(h) * 2) / s.ax.sfPer) > 0) return; } } catch(e){}
    return _gd.apply(this, arguments); }; }
C3H.sftakeover = {pre0:(h, c, s) => {
  const p0 = sfEarned(h), p1 = Math.min(PM_MAX, p0 * 2);                                                // verdoppeln (gibt das Gold wirklich), Treffer nach dem Verdoppeln
  if(p1 > p0) sfGainPM(h, p1 - p0);
  const n = Math.floor(p1 / s.ax.sfPer);
  if(n > 0){ s.hits = (s.hits || 1) + n;
    c3GemUndo(s, c);   // Mehrfachtreffer: Edelsteine nicht doppelt
  } }};

/* ---------- Protection Money: eigene Anzeige ganz oben im HUD-Stapel (nicht in der Statusleiste) ----------
   Sichtbar im Kampf beim Street Fighter at Night (alle Protection-Money-Karten gehoeren zu dieser Subklasse) und bei jedem Helden mit sfPM > 0.
   Wert kommt aus h.sfPM (Lockstep-Zustand) -> in Koop bei allen Spielern gleich. */
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments);
    try { if(h) { h.sfPM = 0; delete h.status.sfProt; delete h.status.sfMuscle; if(!PREVIEW) sfPmHud(h); } } catch(e){ console.error(e); }
    return r; };
  const _fe = krFightEnd; krFightEnd = function(h){ try { if(h){ delete h.status.sfProt; delete h.status.sfMuscle; } } catch(e){} return _fe.apply(this, arguments); }; }
const SFPM_COIN = `<svg viewBox="0 0 20 20" width="13" height="13"><defs><radialGradient id="sfpmG" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#fff2a8"/><stop offset=".55" stop-color="#f2c14a"/><stop offset="1" stop-color="#b07a18"/></radialGradient></defs><circle cx="10" cy="10" r="8.6" fill="url(#sfpmG)" stroke="#2a1a04" stroke-width="1.6"/><circle cx="10" cy="10" r="5.4" fill="none" stroke="#a8741a" stroke-width="1.1"/><path d="M6.2 6.8 Q8 4.6 10.6 4.4" fill="none" stroke="#fffbe0" stroke-width="1.1" stroke-linecap="round" opacity=".9"/></svg>`;
SVG.sfProtIcon = SFPM_COIN.replace('width="13" height="13"', 'width="18" height="18"').replace('sfpmG', 'sfpmG2').replace('url(#sfpmG)', 'url(#sfpmG2)');
function sfPmHud(u){ if(PREVIEW || !u || !u.hero || !u.el) return;
  const st = u.el.querySelector('.hudstack'); if(!st) return;
  let el = st.querySelector(':scope > .sfpm');
  const on = !u.dead && inCombat() && (u.spec === 'nightfighter' || pmGot(u) > 0);
  if(!on){ if(el) el.remove(); return; }
  if(!el){ el = document.createElement('div'); el.className = 'sfpm'; el.dataset.tip = `Protection Money: gold from shakedowns this fight (max ${PM_MAX}).`;
    el.innerHTML = `<i>${SFPM_COIN}</i><b></b>`; st.appendChild(el); el._v = el._shown = pmGot(u); el.querySelector('b').textContent = `${el._v}/${PM_MAX}`; }
  const v = pmGot(u), b = el.querySelector('b');
  el.classList.toggle('max', v >= PM_MAX);
  if(v === el._v) return;
  const a = el._shown ?? el._v, up = v > el._v; el._v = v;
  const put = n => { el._shown = n; b.textContent = `${n}/${PM_MAX}`; };
  if(!up){ put(v); return; }
  el.classList.remove('gain'); void el.offsetWidth; el.classList.add('gain');
  const t0 = performance.now(), D = 420;                                 // Zahl zaehlt hoch, Muenze glaenzt kurz
  const step = () => { if(el._v !== v) return; const k = Math.min(1, (performance.now() - t0) / D); put(Math.round(a + (v - a) * (1 - (1 - k) * (1 - k)))); if(k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  clearTimeout(el._ft); el._ft = setTimeout(() => { if(el._v === v) put(v); }, D + 80);   // Endwert sicher setzen (auch wenn rAF gedrosselt ist)
  clearTimeout(el._gt); el._gt = setTimeout(() => el.classList.remove('gain'), 900); }
{ const _uu = updateUnit; updateUnit = function(u){ const r = _uu.apply(this, arguments); try { if(u && u.hero) sfPmHud(u); } catch(e){ console.error(e); } return r; }; }

/* ---------- Bribed: -33 % Schaden (vor Weak, multiplikativ), Dauer sinkt nach der Aktion ---------- */
{ const _am = c3AtkMod; c3AtkMod = function(e, v){ v = _am.apply(this, arguments);
    try { if(e && !e.hero && (e.status.sfBribed || 0) > 0 && v > 0) v = Math.max(1, Math.round(v * BR_MULT)); } catch(x){}
    return v; }; }
{ const _ea = dmEnemyActed; dmEnemyActed = function(e){ try { if(e && e.status && e.status.sfBribed){ e.status.sfBribed--; if(!e.status.sfBribed) delete e.status.sfBribed; } } catch(x){} return _ea.apply(this, arguments); }; }

/* ---------- On the Take, Hired Muscle ---------- */
{ const _kh = krHit; krHit = function(h, s, t, K, amount){
    try { if(K.atk && t && !t.hero && (t.status.sfBribed || 0) > 0){ let n = 0; for(const u of heroList()) if(!u.dead && u.status.sfTake) n += u.status.sfTake; amount += n; } } catch(e){}
    return _kh.call(this, h, s, t, K, amount); }; }
{ const _kp = krPre; krPre = function(h, c, s, d){ const K = _kp.apply(this, arguments);
    try { if(!PREVIEW && h.status.sfMuscle > 0 && d.type === 'attack' && s.dmg > 0 && !d.punchCard){
        s.repeats = Math.max(2, s.repeats || 1); h.status.sfMuscle--; if(!h.status.sfMuscle) delete h.status.sfMuscle; updateUnit(h); floatText(h, 'Played twice!', 'crit-f'); } } catch(e){ console.error(e); }
    return K; }; }

/* ---------- Payroll: Rundenbeginn ---------- */
{ const _ad = m2AfterDraw; m2AfterDraw = function(){ const r = _ad.apply(this, arguments);
    try { for(const h of living()) if(h.status.sfPayroll && alive().length && (h.gold || 0) >= 5){ sfSpend(h, 5); applyStatus(pick(alive()), 'sfBribed', h.status.sfPayroll); } } catch(e){ console.error(e); }
    return r; }; }

/* ---------- Kingpin: bestochene Gegner (keine Bosse/Elites) greifen einen anderen Gegner an ---------- */
const kingMul = () => { let m = 0; for(const h of living()) if(h.status.sfKingpin) m = Math.max(m, bcp(h, 'sfKingpin')); return m; };
const kingOn = e => !!(e && !e.hero && !e.dead && !e.boss && !e.elite && (e.status.sfBribed || 0) > 0 && e.intent && e.intent.dmg && kingMul() > 0 && alive().some(o => o !== e));
{ const _ea = enemyAction; enemyAction = async function(e){
    if(!kingOn(e)) return _ea.apply(this, arguments);
    const it = e.intent, mul = kingMul(); e.intent = {...it, dmg:0};
    try { await _ea.call(this, e); } finally { e.intent = it; }
    if(e.dead) return;
    const type = atkOf(it) || 'normal', hits = it.hits || 1;
    for(let k = 0; k < hits; k++){
      const others = alive().filter(o => o !== e); if(!others.length) break;
      const group = type === 'aoe' ? others : [pick(others)];
      let v = Math.max(1, Math.round(attackValue(e, it.dmg) * mul));
      retrigger(e.el, 'lunge'); await sleep(160);
      for(const t of group){ if(t.dead) continue; const dealt = dealDamage(t, v); floatText(t, String(dealt), 'dmg'); updateUnit(t); if(t.hp <= 0) killEnemy(t); }
      await sleep(260); }
  }; }
{ const _ih = intentHTML; intentHTML = function(e){ const r = _ih.apply(this, arguments);
    try { if(r && kingOn(e)){ const l = '<div class="tl"><span class="ti"></span><span><b>Kingpin</b>: attacks another enemy instead of a hero</span></div>'; r.tipHtml = (r.tipHtml || '') + l; } } catch(x){}
    return r; }; }

/* ---------- Startdeck: 1x Slip Away raus, 1x Shakedown rein ---------- */
{ const sp = SPECS.brawler.find(x => x.id === 'nightfighter'); const i = sp.starter.indexOf('slipaway'); if(i >= 0) sp.starter[i] = 'sfg_shakedown'; }
}
