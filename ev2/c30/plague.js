/* ===== Plaguedoctor (intern deathbringer): zweites Spielmuster "Infection" (02.12.) =====
   Ein Gegner hat hoechstens EINE Infection. Zwei Statuswerte auf dem Gegner (beide im stateHash):
     e.status.dbInfect = verbleibende Gegnerzuege bis zum Outbreak (Anzeige: Zahl = Zuege, Regel 12)
     e.status.dbVir    = Virulence = Schaden des Outbreaks (zaehlt als Gegner-Debuff: Cleanse entfernt/halbiert sie, ohne Virulence endet die Infection)
     e.status.dbZero   = Patient Zero (Outbreak trifft auch alle anderen Gegner), e.dbBy = Held, dem der Outbreak-Schaden gutgeschrieben wird.
   Neue Virulence addiert sich nur auf dbVir, der Countdown wird NIE zurueckgesetzt. Erst-Infektion: 3 Gegnerzuege (Tick am Ende des Gegnerzugs).
   Jede Angriffskarte JEDES Helden, die einen infizierten Gegner trifft, gibt +1 Virulence (einmal pro Karte und Ziel), Herald of Pestilence +n mehr.
   Stirbt ein infizierter Gegner vor dem Ausbruch, springt die Infection (Virulence + Restzuege) zum naechsten Gegner (dort: nur Virulence addieren).
   Helden-Buffs: dbFever (Zugbeginn: jede Infection +n Virulence), dbHerald (teamweit +n pro Angriffskarte), dbEndless (Stufen-Buff, nach Outbreak Neustart mit Virulence × Kopien, Foil-Kopie zählt 1,5).
   Alles laeuft nur ueber Aktionen / Gegnerphase (Replay-deterministisch). */
const DB_TURNS = 3;
Object.assign(SVG, DB_ICONS);
for(const k in DB_ARTS){ CARD_ART[k] = DB_ARTS[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${DB_ARTS[k]}</svg>`; }
const dbAtkAdd = t => ((t && t.status && t.status.dbTaint && t.dbTaintN) || 1) + dbHerald();   // Virulence je Angriffskarte auf einen Infizierten: 1 (Tainted: N) + Herald
const dbHerald = () => living().reduce((a, u) => a + (u.status.dbHerald || 0), 0);
GLOSS_STATUS.push(
  ['dbInfectIcon', 'Virulence', 'The strength of an Infection. An enemy has only one Infection: more Virulence adds to its Outbreak damage but never restarts the countdown. Applying Virulence to a healthy enemy starts an Infection that breaks out after 3 enemy turns. Attack cards of every hero that hit an Infected enemy add 1 Virulence.'],
  ['dbOutbreakIcon', 'Outbreak', 'When an Infection runs out, the enemy takes damage equal to its Virulence (ignores Block). Then the Infection ends. If an Infected enemy dies first, its Infection jumps to the nearest enemy.'],
  ['dbInfectIcon', 'Infection', 'Counts down at the end of the enemy turn (the number is the turns left). At 0: Outbreak. Its strength is its Virulence. An enemy can only have one.'],
  ['dbZeroIcon', 'Patient Zero', "The next Outbreak of this enemy also hits ALL other enemies for the same damage."]);
Object.assign(KW_TERMS, {'Infection':['Infections', 'Infected', 'Infection'], 'Outbreak':['Outbreak', 'breaks out', 'break out'], 'Patient Zero':['Patient Zero']});
try { KW_SCAN = null; } catch(e){}
ENEMY_DEBUFFS.push('dbVir');                                              // Cleanse der Gegner (Gegner-Heiler, Nature's Healing) wirkt auf Virulence
['dbInfect', 'dbVir', 'dbZero'].forEach(k => DEBUFF_SET.add(k));
BUFF_LEVEL_KEYS.dbEndless = 'max';
Object.assign(DBF_COL, {dbInfect:'#b04aff', dbVir:'#b04aff', dbZero:'#7cd42a'});
const dbPlural = n => n === 1 ? '' : 's';
Object.assign(STATUS, {
  dbInfect:{icon:'dbInfectIcon', tip:(n, u) => { const v = (u && u.status && u.status.dbVir) || 0;
    return `Infection: breaks out in ${n} turn${dbPlural(n)} (end of its turn) and deals ${v} damage (Virulence ${v}, ignores Block). More Virulence adds damage but never restarts the countdown. Attack cards of every hero that hit it add ${dbAtkAdd(u)} Virulence.`; }},
  dbVir:{icon:'dbOutbreakIcon', tip:(n, u) => `Virulence ${n}: the damage of this enemy's Outbreak. Attack cards of every hero that hit it add ${dbAtkAdd(u)} more. Cleanse removes it and ends the Infection.`},
  dbZero:{icon:'dbZeroIcon', tip:() => "Patient Zero: this enemy's next Outbreak also hits ALL other enemies for the same damage."},
  dbFever:{icon:'dbFeverIcon', tip:n => `Fever Pitch (buff): at the start of your turn, each Infected enemy gains ${n} Virulence.`},
  dbEndless:{icon:'dbEndlessIcon', tip:(n, u) => { const c = u ? bcp(u, 'dbEndless') : 1; return `Endless Plague (buff): after an Outbreak, the Infection starts over with ${Math.round(c * 100)}% of its Virulence (each copy adds 100%, a Foil copy 150%).`; }},
  dbHerald:{icon:'dbHeraldIcon', tip:n => `Herald of Pestilence (buff): attack cards of every hero add ${n} more Virulence to Infected enemies.`},
});
{ const _fb0 = foilBuffText; foilBuffText = function(t){ const r = _fb0.apply(this, arguments);   // Endless Plague: Foil-Kopie 150 %
    return /starts over with 100% of its Virulence/.test(r) ? r.replace('100% of', '<b class="up">150</b>% of') : r; }; }
{ const _fb = foilBuffText; foilBuffText = function(t){ const r = _fb.apply(this, arguments);
    return /multiplied by the copies played\./.test(r) ? r.replace('copies played.', 'copies played, this copy counting as <b class="up">1.5</b>.') : r; }; }
Object.assign(STATUS_LABEL, {dbInfect:'Infection', dbVir:'Infection', dbZero:'Patient Zero', dbFever:'Fever Pitch', dbEndless:'Endless Plague', dbHerald:'Herald of Pestilence'});

/* ---------- Animationen (Debuff + Outbreak) ---------- */
const DB_GERM = c => `<svg viewBox="-24 -24 48 48" width="50" height="50"><g stroke="${c}" stroke-width="3" stroke-linecap="round">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path transform="rotate(${i * 45})" d="M10 0 L19 0"/>`).join('')}</g><circle r="10" fill="${c}" stroke="#0a0612" stroke-width="2"/><circle cx="-3" cy="-3" r="3" fill="#fff" opacity=".7"/></svg>`;
DBF_FX.dbInfect = (u, c, d) => {
  AX.icon(u, DB_GERM(c), [{transform:'translate(0,-40px) scale(.3) rotate(-60deg)', opacity:0}, {transform:'translate(0,-6px) scale(1.1) rotate(0deg)', opacity:1, offset:.45}, {transform:'translate(0,0) scale(1.5,.5)', opacity:0}], 560, {at:'top', dy:10, delay:d, z:27, cls:'ax-g', c});
  AX.sparks(u, [c, '#7cd42a', '#e0b0ff'], 9, {dist:34, sz:5, shape:'bubble', delay:d + 260, dur:560});
  AX.ring(u, c, 70, {at:'feet', flat:true, delay:d + 240, dur:480}); AX.flash(u, c, {delay:d + 240, b:1.25}); };
DBF_FX.dbVir = (u, c, d) => { AX.sparks(u, [c, '#e0b0ff'], 5, {dist:26, sz:4, shape:'bubble', delay:d, dur:420}); };
DBF_FX.dbZero = (u, c, d) => { AX.ring(u, c, 90, {at:'feet', flat:true, delay:d, dur:520, s:1.3}); AX.sparks(u, [c, '#d8ff9a'], 8, {dist:40, sz:4, shape:'bubble', delay:d + 100, dur:520}); };
function dbOutbreakFx(e, small){
  if(PREVIEW || !e || !e.el || (typeof gxOff === 'function' && gxOff())) return;
  try {
    AX.ring(e, '#b04aff', 110, {at:'feet', flat:true, dur:520, s:1.5});
    AX.sparks(e, ['#b04aff', '#e0b0ff', '#7cd42a', '#d8ff9a'], small ? 10 : 20, {dist:small ? 52 : 80, sz:6, shape:'bubble', dur:700});
    AX.flash(e, '#b04aff', {b:1.5, dur:480});
    if(!small) AX.icon(e, DB_GERM('#b04aff'), [{transform:'scale(.3)', opacity:0}, {transform:'scale(1.5)', opacity:1, offset:.35}, {transform:'scale(2.4)', opacity:0}], 620, {cls:'ax-g', c:'#b04aff', z:28});
    AUDIO.sfx('dbf', {k:'sentence'}); AUDIO.sfx('dottick', {k:'poison'});
  } catch(x){}
}
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    if(n === 'dbf' && o){
      if(o.k === 'dbInfect'){ const me = this; _sfx.call(me, 'dbf', {...o, k:'poison'}); setTimeout(() => { try { _sfx.call(me, 'dbf', {...o, k:'drained'}); } catch(e){} }, 110); return; }
      if(o.k === 'dbVir') o = {...o, k:'poison'};
      if(o.k === 'dbZero') o = {...o, k:'hunted'};
    }
    return _sfx.apply(this, arguments); }; }

/* ---------- Kernlogik ---------- */
function dbBump(e, n){ if(!e || e.dead || !e.status.dbInfect || !(n > 0)) return; e.status.dbVir = (e.status.dbVir || 0) + n; if(!PREVIEW) updateUnit(e); }   // Angriffe, Fever Pitch: nur Virulence addieren, kein Timer-Reset
function dbApply(e, n, h){                                                // Karte legt Virulence: Erst-Infektion startet den Countdown
  if(!e || e.dead || e.hp <= 0 || !(n > 0)) return;
  const first = !e.status.dbInfect;
  applyStatus(e, 'dbVir', n);
  if(first && e.status.dbVir){ e.dbBy = h && h.hero ? h.id : (e.dbBy || null); applyStatus(e, 'dbInfect', DB_TURNS); }
}
async function dbOutbreak(e, o = {}){
  if(!e || e.dead || !e.status.dbInfect) return false;
  const vir = e.status.dbVir || 0, zero = !!e.status.dbZero;
  const by = (o.by && o.by.hero ? o.by : null) || S.heroes[e.dbBy] || living().find(u => u.spec === 'deathbringer') || null;
  delete e.status.dbInfect; delete e.status.dbVir; delete e.status.dbZero;
  if(!vir){ if(!PREVIEW) updateUnit(e); return false; }
  const dmg = Math.max(1, Math.round(vir * (1 + (o.pct || 0) / 100)));
  const pa = S.actor, pd = S.dotTick;
  S.actor = pa && pa.hero ? pa : by; S.dotTick = true;
  if(!PREVIEW){ floatText(e, 'Outbreak!', 'dbvir-f'); dbOutbreakFx(e); await sleep(260); }
  { const b0 = e.hp; loseHP(e, dmg, 'dbvir-f'); if(PREVIEW) dbPvCap(e, b0 - Math.max(0, e.hp)); }
  if(e.hp <= 0) killEnemy(e);
  if(zero) for(const t of alive().slice()){ if(t === e || t.dead) continue; dbOutbreakFx(t, true); const b1 = t.hp; loseHP(t, dmg, 'dbvir-f'); if(PREVIEW) dbPvCap(t, b1 - Math.max(0, t.hp)); if(t.hp <= 0) killEnemy(t); }
  S.actor = pa; S.dotTick = pd;
  if(!e.dead){                                                            // Endless Plague: Neustart mit Virulence × Kopien (Foil-Kopie 1,5, gerundet)
    const E = living().reduce((a, u) => a + (u.status.dbEndless ? bcp(u, 'dbEndless') : 0), 0);
    if(E > 0){ e.status.dbVir = Math.max(1, Math.round(vir * E)); e.status.dbInfect = DB_TURNS; e.dbBy = by ? by.id : e.dbBy; if(!PREVIEW) updateUnit(e); }
  }
  if(!PREVIEW) await sleep(300);
  if(e.boss && !e.dead && !PREVIEW) await checkBossPhase(e);
  return true;
}
async function dbSooner(e, k){ if(!e || e.dead || !e.status.dbInfect) return; if(e.status.dbInfect - k <= 0) await dbOutbreak(e, {}); else { e.status.dbInfect -= k; if(!PREVIEW) updateUnit(e); } }
async function dbTick(e){                                                 // Ende des Gegnerzugs
  if(!e || e.dead || !e.status.dbInfect) return false;
  if(e.status.dbInfect > 1){ e.status.dbInfect--; if(!PREVIEW) updateUnit(e); return false; }
  await dbOutbreak(e, {}); return !!e.dead;
}
function dbJump(e, J){                                                    // Gegner stirbt vor dem Ausbruch: Infection springt zum naechsten Gegner (wie Contagion)
  const A = alive().filter(o => o !== e && !o.dead); if(!A.length) return;
  const idx = S.enemies.indexOf(e);
  const next = A.sort((a, b) => Math.abs(S.enemies.indexOf(a) - idx) - Math.abs(S.enemies.indexOf(b) - idx))[0];
  if(!next) return;
  if(!PREVIEW) floatText(e, 'Infection jumps!', 'dbvir-f');
  if(next.status.dbInfect) applyStatus(next, 'dbVir', J.vir);                // vorhandene Infection: nur Virulence, kein Timer-Reset
  else { applyStatus(next, 'dbVir', J.vir); next.dbBy = J.by; applyStatus(next, 'dbInfect', J.turns); }
  if(J.zero && !next.status.dbZero) applyStatus(next, 'dbZero', 1);
}
{ const _ke = killEnemy; killEnemy = function(e){
    let J = null;
    try { if(e && !e.dead && e.status){
        const mins = S.enemies.filter(m => m.minion && !m.dead && m !== e && (m.summoner === e.id || (e.passive && e.passive.summoner)));   // Diener fliehen mit ihrem Beschwoerer
        const vir = (e.status.dbInfect ? e.status.dbVir || 0 : 0) + mins.reduce((a, m) => a + (m.status && m.status.dbInfect ? m.status.dbVir || 0 : 0), 0);
        if(vir > 0) J = {vir, turns:e.status.dbInfect || Math.min(...mins.filter(m => m.status.dbInfect).map(m => m.status.dbInfect)), zero:!!e.status.dbZero, by:e.dbBy, self:!!e.status.dbInfect}; } } catch(x){}
    const r = _ke.apply(this, arguments);
    try { if(J && e.dead) dbJump(e, J); } catch(x){ console.error(x); }
    return r; }; }
/* Waise (Infection ohne Virulence, z. B. nach Cleanse) endet; Anzeige */
{ const _uu = updateUnit; updateUnit = function(u){
    try { if(u && !u.hero && u.status && u.status.dbInfect && !(u.status.dbVir > 0)){ delete u.status.dbInfect; delete u.status.dbZero; } } catch(x){}
    return _uu.apply(this, arguments); }; }
/* Zugbeginn: Fever Pitch */
{ const _t = m2TeamTurnStart; m2TeamTurnStart = function(){ const r = _t.apply(this, arguments);
    try { for(const h of living()){ const n = h.status.dbFever; if(!n) continue; for(const e of alive()) if(e.status.dbInfect) dbBump(e, n); } } catch(x){}
    return r; }; }
/* Team-Haken: jede Angriffskarte jedes Helden, die einen infizierten Gegner trifft (einmal pro Karte und Ziel) */
{ const _oh = krOnHit; krOnHit = function(h, s, t, K, dealt){
    const r = _oh.apply(this, arguments);
    try { if(K && K.atk && t && !t.hero && !t.dead && t.hp > 0 && t.status.dbInfect){
        const seen = K.dbSeen || (K.dbSeen = new Set());
        if(!seen.has(t)){ seen.add(t); dbBump(t, dbAtkAdd(t)); } } } catch(x){}
    return r; }; }
/* Koop: Infection im Pruefwert */
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { for(const e of (S.enemies || [])) if(e.status && (e.status.dbInfect || e.status.dbVir)) t += 'db' + e.id + ':' + (e.status.dbInfect || 0) + ':' + (e.status.dbVir || 0) + ':' + (e.status.dbZero || 0) + ';'; } catch(x){}
    return t; }; }
/* Verlauf: Outbreak statt "Damage" */
{ const _ht = histTick; histTick = function(u, n, cls){
    if(cls === 'dbvir-f' && !PREVIEW && n > 0 && S.history && !(S.histStack && S.histStack.length)){ S.history.push({round:S.round || 1, hero:!!u.hero, who:'Outbreak', what:'', fx:[{who:histName(u), kind:'hp', n, hero:!!u.hero}]}); return; }
    return _ht.apply(this, arguments); }; }
/* HP-Leiste: lila Outbreak-Vorschau (wie Gift/Burn), nur in zwei Faellen:
   1) Countdown 1 (Ausbruch am Ende des naechsten Gegnerzugs), 2) die Karte unter Maus/Zug/Auswahl loest die Infection sofort aus (u._dbPv, per Simulation) */
let DB_CAP = null; const DB_CAPS = new WeakMap(), DBP = {sig:'', tok:0, ids:new Set()};
function dbPvCap(e, lost){ if(DB_CAP && e) DB_CAP[e.id] = {n:(DB_CAP[e.id] ? DB_CAP[e.id].n : 0) + Math.max(0, lost), dead:e.hp <= 0}; }
{ let chain = Promise.resolve(); const _sp = simulatePlay;       // Simulationen nacheinander (sonst liefert die zweite {} zurueck, weil PREVIEW belegt ist)
  simulatePlay = function(){ const a = arguments;
    const run = chain.then(async () => { while(PREVIEW) await new Promise(r => setTimeout(r, 4)); DB_CAP = {}; const cap = DB_CAP;
      try { const r = await _sp.apply(this, a); if(r && typeof r === 'object') DB_CAPS.set(r, cap); return r; } finally { DB_CAP = null; } });
    chain = run.catch(() => {}); return run; }; }
{ const _dp = dotPreview; dotPreview = function(u, el){
    const r = _dp.apply(this, arguments);
    try { if(PREVIEW || u.hero) return r; const bar = el.querySelector('.hp'); if(!bar) return r;
      let D = bar.querySelector('.hpdot.dbvir'); if(!D){ D = document.createElement('div'); D.className = 'hpdot dbvir'; bar.appendChild(D); }
      const st = u.status || {}, pv = u._dbPv, M = u.maxHp || 1, hp = Math.max(0, u.hp);
      const soon = st.dbInfect === 1 && st.dbVir > 0;
      if(!pv && !soon){ D.classList.remove('on', 'lethal'); return r; }
      const used = [...bar.querySelectorAll('.hpdot.on:not(.dbvir)')].reduce((a, x) => a + (parseFloat(x.style.width) || 0), 0) / 100 * M;
      let n = pv ? pv.n : st.dbVir; if(!pv){ if(st.intangible) n = Math.min(n, 1); if(st.vulnerable) n = Math.round(n * VULN_MULT); }
      const h0 = Math.max(0, hp - used), w = Math.min(n, h0); if(!(w > 0)){ D.classList.remove('on', 'lethal'); return r; }
      D.classList.add('on'); D.style.width = (w / M * 100) + '%'; D.style.left = ((h0 - w) / M * 100) + '%';
      const lethal = (pv && pv.dead) || n >= h0; D.classList.toggle('lethal', lethal);
      if(lethal) bar.querySelectorAll('.hpdot.on').forEach(x => x.classList.add('lethal'));
      const add = pv ? `${n} Outbreak damage if this card is played${lethal ? ' – lethal!' : ''}` : `${n} Outbreak damage at the end of its turn${lethal ? ' – lethal!' : ''}`;
      { const hx = tpSeg('dbvir', add); bar.dataset.tip = bar.dataset.tip ? `${bar.dataset.tip}; ${add}` : `Next: ${add}`; bar._tipHtml = bar._tipHtml ? bar._tipHtml + '<br>' + hx : 'Next: ' + hx; }
    } catch(x){}
    return r; }; }
/* Kartenvorschau: Hover, Auswahl (Klick) oder Zug einer Karte, die eine Infection sofort ausbrechen laesst (Fever Break, Fever Spike, Epidemic, Plague Bell) */
function dbPvCard(){
  if(PREVIEW || S.phase !== 'hero') return null;
  const h = activeHero(); if(!h || !mine(h.id) || h.turnDone) return null;
  let c = null, mode = 'hover';
  if(DRAG.active){ c = h.hand.find(x => x.id === DRAG.cardId); mode = 'drag'; }
  else if(handHover != null) c = h.hand.find(x => x.id === handHover);
  else if(S.selected != null && S.selKind) { c = h.hand[S.selected]; mode = 'sel'; }
  if(!c) return null;
  const s = stats(c), x = s.ax;
  if(!x || x.c3 !== 'db' || !(x.dbPct != null || x.dbBell || x.dbSooner) || s.cost > h.energy) return null;
  return {h, c, s, mode};
}
function dbPvClear(){ DBP.tok++; DBP.sig = ''; const old = [...DBP.ids]; DBP.ids.clear();
  for(const id of old){ const u = S.enemies && S.enemies.find(e => e.id === id); if(u){ delete u._dbPv; if(u.el) try { dotPreview(u, u.el); } catch(x){} } } }
async function dbPvSync(){
  try {
    if(PREVIEW) return; const P = dbPvCard();
    if(!P || !alive().some(e => e.status.dbInfect)){ if(DBP.sig) dbPvClear(); return; }
    const tgt = DRAG.active && DRAG.over && !DRAG.over.hero ? DRAG.over.id : '';
    const sig = [P.c.id, P.mode, tgt, P.h.energy, alive().map(e => `${e.id}:${e.hp}:${e.status.dbInfect || 0}:${e.status.dbVir || 0}:${e.status.dbZero || 0}:${e.status.vulnerable || 0}`).join(',')].join('|');
    if(sig === DBP.sig) return; DBP.sig = sig; const tok = ++DBP.tok;
    const targeted = needsTarget(P.s), res = {}, put = (id, v, own) => { if(v && v.n > 0 && (!res[id] || own)) res[id] = v; };
    if(targeted){
      const list = P.mode === 'drag' ? alive().filter(e => e.id === tgt) : alive();
      for(const e of list){ if(!e.status.dbInfect) continue;
        const r = await simulatePlay(P.h.id, P.c.id, e.id, null); if(tok !== DBP.tok) return;
        const cap = DB_CAPS.get(r) || {}, red = r[e.id] && r[e.id].redirect, full = P.mode === 'drag' || red;
        for(const id in cap) if(full || id === e.id) put(id, {n:cap[id].n, dead:cap[id].dead || (r[id] && r[id].dead)}, id === e.id); }
    } else {
      const r = await simulatePlay(P.h.id, P.c.id, null, null); if(tok !== DBP.tok) return;
      const cap = DB_CAPS.get(r) || {}; for(const id in cap) put(id, {n:cap[id].n, dead:cap[id].dead || (r[id] && r[id].dead)}, true);
    }
    if(tok !== DBP.tok || PREVIEW) return;
    const upd = new Set([...DBP.ids, ...Object.keys(res)]); DBP.ids = new Set(Object.keys(res));
    for(const id of upd){ const u = S.enemies.find(e => e.id === id); if(!u) continue; if(res[id]) u._dbPv = res[id]; else delete u._dbPv; if(u.el) dotPreview(u, u.el); }
  } catch(x){ console.warn('dbPv', x); }
}
document.addEventListener('mouseover', ev => { const k = ev.target.closest && ev.target.closest('#hand .card'); if(k || DBP.sig) setTimeout(dbPvSync, 0); });
document.addEventListener('mouseout', ev => { if(ev.target.closest && ev.target.closest('#hand .card')) setTimeout(dbPvSync, 0); });
{ const _dh = dragHighlight; dragHighlight = function(u){ const r = _dh.apply(this, arguments); setTimeout(dbPvSync, 0); return r; }; }
{ const _ds = dragStart; dragStart = function(){ const r = _ds.apply(this, arguments); setTimeout(dbPvSync, 0); return r; }; }
{ const _de = dragEnd; dragEnd = function(){ const r = _de.apply(this, arguments); dbPvClear(); setTimeout(dbPvSync, 30); return r; }; }
{ const _ui = updateIncoming; updateIncoming = function(){ const r = _ui.apply(this, arguments); setTimeout(dbPvSync, 0); return r; }; }
/* Bedingung "Ziel ist infiziert" fuer cnd(cndOn('dbInf'), ...) */
{ const _co = cndOn; cndOn = function(key, n){
    if(key === 'dbInf'){ const x = CND_CTX; return !!(x && x.live && cndTargets().some(e => e.status.dbInfect)); }
    return _co.apply(this, arguments); }; }

/* ---------- Kartenlogik (ax.c3 = 'db'): dbInf Virulence, dbAll/dbRand Ziele, dbSooner, dbPct (Fever Break), dbZero, dbSeptic, dbLancet, dbBoil, dbBell ---------- */
FOIL_FIELDS.ax.push('dbInf', 'dbPct'); FOIL_PCT.add('dbPct');
C3H.db = {
  hit:(h, s, t, K) => s.ax.dbBoil && t && t.status.dbInfect ? (t.status.dbVir || 0) : 0,       // Lance the Boil: + Schaden in Hoehe der Virulence (Infection bleibt)
  onHit:(h, s, t, K, dealt) => { if(s.ax.dbLancet){ (K.dbDealt = K.dbDealt || new Map()).set(t, (K.dbDealt.get(t) || 0) + Math.max(0, dealt || 0)); } },
  post:async (h, c, s, d, K) => {
    const x = s.ax, t = K.c3t && !K.c3t.hero ? K.c3t : null;
    if(x.dbInf){
      if(x.dbAll) alive().slice().forEach(e => dbApply(e, x.dbInf, h));
      else if(x.dbRand){ const A = alive().slice(); if(A.length) dbApply(pick(A), x.dbInf, h); }
      else if(t && !t.dead) dbApply(t, x.dbInf, h);
    }
    if(x.dbLancet && K.dbDealt) for(const [e, v] of K.dbDealt) if(!e.dead && v > 0) dbApply(e, v, h);   // Infected Lancet: Virulence = ungeblockter Schaden
    if(x.dbSeptic && t && !t.dead){ const p = t.status.poison || 0; if(p > 0) dbApply(t, p, h); }
    if(x.dbZero && t && !t.dead && t.status.dbInfect && !t.status.dbZero) applyStatus(t, 'dbZero', 1);
    if(x.dbSooner){ for(const e of (x.dbAll ? alive().slice() : t ? [t] : [])) if(!e.dead && e.status.dbInfect) await dbSooner(e, x.dbSooner); }
    if(x.dbPct != null && t && !t.dead && t.status.dbInfect) await dbOutbreak(t, {pct:x.dbPct, by:h});
    if(x.dbBell){ let n = 0; for(const e of alive().slice()) if(e.status.dbInfect && await dbOutbreak(e, {by:h})) n++; if(n) c3Energy(h, Math.min(3, n)); }
  }};

/* ---------- Karten (15, Subklasse Plaguedoctor) ---------- */
{ const V = (x, b, k) => C3V(x, b, k), VIR = ['Virulence', 'Outbreak'];
c3Add({
  db2_plaguebite:{name:'Plague Bite', rarity:'common', cost:1, type:'attack', dmg:5, ax:{c3:'db', dbInf:4}, up:{dmg:2, ax:{dbInf:1}}, upText:'7 damage, 5 Virulence', c3kw:VIR,
    c3txt:(s, x, b) => [`Apply ${V(x, b, 'dbInf')} Virulence.`]},
  db2_incubate:{name:'Incubate', rarity:'common', cost:1, type:'skill', ax:{c3:'db', dbInf:9, needT:1}, up:{ax:{dbInf:3}}, upText:'12 Virulence', c3kw:VIR,
    c3txt:(s, x, b) => [`Apply ${V(x, b, 'dbInf')} Virulence.`]},
  db2_poxcloak:{name:'Pox Cloak', rarity:'common', cost:1, type:'block', selfOnly:true, block:5, ax:{c3:'db', dbInf:3, dbRand:1}, up:{block:2, ax:{dbInf:1}}, upText:'7 Block, 4 Virulence', c3kw:VIR,
    c3txt:(s, x, b) => [`Apply ${V(x, b, 'dbInf')} Virulence to a random enemy.`]},
  db2_feverspike:{name:'Fever Spike', rarity:'uncommon', cost:1, type:'skill', draw:1, ax:{c3:'db', needT:1, dbSooner:1}, up:{cost:-1}, upText:'Costs 0', c3kw:['Infection', 'Outbreak'],
    txtPre:() => ["The target's Infection breaks out 1 turn sooner."]},
  db2_fleaswarm:{name:'Flea Swarm', rarity:'uncommon', cost:1, type:'skill', ax:{c3:'db', dbInf:3, dbAll:1}, up:{ax:{dbInf:1}}, upText:'4 Virulence', c3kw:VIR,
    c3txt:(s, x, b) => [`Apply ${V(x, b, 'dbInf')} Virulence to ALL enemies.`]},
  db2_lancet:{name:'Infected Lancet', rarity:'uncommon', cost:2, type:'attack', dmg:7, ax:{c3:'db', dbLancet:1}, up:{dmg:2}, upText:'9 damage', c3kw:VIR,
    c3txt:() => ['Apply Virulence equal to the unblocked damage.']},
  db2_patientzero:{name:'Patient Zero', rarity:'rare', cost:2, type:'skill', ax:{c3:'db', dbInf:10, dbZero:1, needT:1}, up:{ax:{dbInf:3}}, upText:'13 Virulence', c3kw:[...VIR, 'Patient Zero'],
    c3txt:(s, x, b) => [`Apply ${V(x, b, 'dbInf')} Virulence.`, 'Its Outbreak also hits ALL other enemies.']},
  db2_feverbreak:{name:'Fever Break', rarity:'rare', cost:1, type:'skill', ax:{c3:'db', dbPct:50, needT:1}, up:{ax:{dbPct:25}}, upText:'75%', c3kw:['Infection', 'Outbreak'],
    c3txt:(s, x, b) => [`The target's Infection breaks out now with ${V(x, b, 'dbPct')}% more damage.`]},
  db2_septic:{name:'Septic Bloom', rarity:'rare', cost:2, type:'skill', ax:{c3:'db', dbSeptic:1, needT:1}, up:{cost:-1}, upText:'Costs 1', c3kw:[...VIR, 'Poison'],
    c3txt:() => ["Apply Virulence equal to the target's Poison."]},
  db2_feverpitch:{name:'Fever Pitch', rarity:'epic', cost:2, type:'buff', buff:{key:'dbFever', n:2}, buffText:'At the start of your turn, each Infected enemy gains 2 Virulence.', buffTextUp:'At the start of your turn, each Infected enemy gains <b class="up">3</b> Virulence.', up:{buffN:1}, upText:'3 Virulence', c3kw:VIR},
  db2_epidemic:{name:'Epidemic', rarity:'epic', cost:3, type:'skill', ax:{c3:'db', dbInf:7, dbAll:1, dbSooner:1}, up:{ax:{dbInf:3}}, upText:'10 Virulence', c3kw:VIR,
    c3txt:(s, x, b) => [`Apply ${V(x, b, 'dbInf')} Virulence to ALL enemies.`, 'Every Infection breaks out 1 turn sooner.']},
  db2_lancetheboil:{name:'Lance the Boil', rarity:'epic', cost:2, type:'attack', dmg:8, ax:{c3:'db', dbBoil:1}, up:{dmg:3}, upText:'11 damage', c3kw:VIR,
    c3txt:() => [cnd(cndOn('dbInf'), 'If the target is Infected: +damage equal to its Virulence.')]},
  db2_endless:{name:'Endless Plague', rarity:'legendary', cost:3, type:'buff', buff:{key:'dbEndless', n:1}, buffText:'After an Outbreak, the Infection starts over with 100% of its Virulence.', up:{cost:-1}, upText:'Costs 2', c3kw:VIR},
  db2_herald:{name:'Herald of Pestilence', rarity:'legendary', cost:2, type:'buff', buff:{key:'dbHerald', n:2}, buffText:'Attack cards of every hero add 2 more Virulence to Infected enemies.', buffTextUp:'Attack cards of every hero add <b class="up">3</b> more Virulence to Infected enemies.', up:{buffN:1}, upText:'3 Virulence', c3kw:VIR},
  db2_plaguebell:{name:'Plague Bell', rarity:'legendary', cost:2, type:'skill', exhaust:true, ax:{c3:'db', dbBell:1}, up:{cost:-1}, upText:'Costs 1', c3kw:['Infection', 'Outbreak'],
    c3txt:() => ['ALL Infections break out now.', 'Gain 1 Energy per Outbreak (max 3).']},
}, 'assassin', 'deathbringer');
}

/* ---------- Spec-Edelstein Virulent (02.12.) – nur Plaguedoctor (intern deathbringer), ab Rare (blau) bis Prismatic ----------
   Wirkung: "Apply +X Virulence" auf das getroffene Ziel. X je Stufe (Rare/Epic/Legendary/Prismatic): 2 / 3 / 4 / 5, auf Einzeltreffer-Angriffen und Einzelziel-Skills doppelt (4/6/8/10).
   Weg: s.ax.gemVir (Pfad 'ax.gemVir' in GEM_PH_PATHS, Verdopplung ueber c3GemDouble). Angriffe: pro Ziel einmal pro Karte (krOnHit, nach dem +1-Haken, also ohne Extra-Bump bei neuer Infection);
   Skills: krPost auf das Einzelziel. dbApply: neue Infection startet den Countdown, vorhandene bekommt nur Virulence (kein Timer-Reset). Area-/Zufalls-Skills: nicht erlaubt (Regel skillDebuff). */
GEM_PH.virulgem = {u:'Virulence', v:t => t - 1, fx:F => `Apply +${F} Virulence`};
if(!GEM_PH_PATHS.includes('ax.gemVir')) GEM_PH_PATHS.push('ax.gemVir');
GEM_TYPES.virulgem = {name:'Virulent', spec:'deathbringer', minTier:3, attackOnly:true, skillDebuff:true, prism:true, color:'#7fd62e', adj:'Pestilent', fx:t => gemPhText('virulgem', t, 1)};
{ const L = SPEC_GEMS.deathbringer = SPEC_GEMS.deathbringer || []; if(!L.includes('virulgem')){ L.push('virulgem'); L.sort((a, b) => GEM_TYPES[a].minTier - GEM_TYPES[b].minTier); } }
{ const _asg = applySpecGem; applySpecGem = function(s, type, t, f){
    if(type === 'virulgem'){ s.ax = {...(s.ax || {}), gemVir:((s.ax || {}).gemVir || 0) + GEM_PH.virulgem.v(t) * f}; return; }
    return _asg.apply(this, arguments); }; }
{ const _oh2 = krOnHit; krOnHit = function(h, s, t, K, dealt){
    const r = _oh2.apply(this, arguments);
    try { const n = s.ax && s.ax.gemVir;
      if(n && K && K.atk && t && !t.hero && !t.dead && t.hp > 0){
        const seen = K.virSeen || (K.virSeen = new Set());
        if(!seen.has(t)){ seen.add(t); dbApply(t, n, h); } } } catch(x){ console.error(x); }
    return r; }; }
{ const _kp = krPost; krPost = async function(h, c, s, d, K){
    const r = await _kp.apply(this, arguments);
    try { const n = s.ax && s.ax.gemVir, t = K && K.c3t;
      if(n && d.type !== 'attack' && !s.dmg && t && !t.hero && !t.dead && t.hp > 0 && !h.dead) dbApply(t, n, h); } catch(x){ console.error(x); }
    return r; }; }
/* Kartentext + Hover-Begriff */
{ const _dp = krDescPost; krDescPost = function(c, s, d, L){ const r = _dp.apply(this, arguments);
    try { const n = s.ax && s.ax.gemVir; if(n && (c.gems || []).some(g => g.type === 'virulgem')){   // bei den Effekten: vor Draw-Zeilen, sonst vor den bedingten Zeilen / Once per fight / Banish / Vanish
        const line = `Apply <b class="up">${n}</b> Virulence.`, strip = x => typeof x === 'string' ? x.replace(/<[^>]+>/g, '') : '';
        let i = L.findIndex(x => /^Draw \d/.test(strip(x)));
        if(i < 0) i = L.findIndex(x => typeof x === 'string' && /class="cnd|Once per fight|Banish|Vanish|vanishkw/.test(x));
        if(i < 0) L.push(line); else L.splice(i, 0, line); } } catch(e){}
    return r; }; }
{ const _kw = krKeywords; krKeywords = function(c, s, d, add){ const r = _kw.apply(this, arguments); try { if(s && s.ax && s.ax.gemVir) add('Virulence'); } catch(e){} return r; }; }
/* Symbol: giftgruener Edelstein mit lila Erreger (Kugel mit Stacheln) */
{ const _gs = gemSVG; gemSVG = function(g, size = 16){ const h = _gs.apply(this, arguments);
    if(!g || g.rune || g.type !== 'virulgem' || size < 20) return h;
    const sp = [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="16" y1="16" x2="${(16 + 7.6 * Math.cos(a * Math.PI / 180)).toFixed(1)}" y2="${(16 + 7.6 * Math.sin(a * Math.PI / 180)).toFixed(1)}" stroke="#2a0f45" stroke-width="2.6" stroke-linecap="round"/><circle cx="${(16 + 7.6 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(16 + 7.6 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="1.5" fill="#b56cff" stroke="#2a0f45" stroke-width=".7"/>`).join('');
    return h.replace(/<\/svg>\s*$/, `${sp}<circle cx="16" cy="16" r="4.6" fill="#a24dea" stroke="#2a0f45" stroke-width="1.1"/><circle cx="14.6" cy="14.6" r="1.3" fill="#e8c8ff"/></svg>`); }; }
