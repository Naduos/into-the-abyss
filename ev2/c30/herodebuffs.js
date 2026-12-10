/* ===== 10.12. Paket 6: Debuffs, die es bisher nur gegen Gegner gab, wirken auch auf HELDEN (Grundlage der Echoes, tools/endboss_entwurf.md) =====
   Noch keine Quelle im Spiel legt sie auf Helden; Test-API: heroDebuffTest (unten).
   Ice/Frozen: echte Regel (checkFreeze, bei 10 Ice Frozen). Der naechste Heldenzug faellt aus (startTeamTurn -> hdbTurnSkip), danach
     CC-Immunitaet (nie zwei Zuege hintereinander); sie endet am Ende des naechsten gespielten Zuges (wie bei Gegnern), dann kann wieder eingefroren werden.
     Cleansable ist Ice (Stapel). Frozen selbst nicht (wie Corrupted Mind), der Zug faellt aus.
   Mark N: +N % Schaden von jedem Gegnertreffer (Obergrenze MARK_CAP wie bei Gegnern). Detonate kommt mit den Echoes.
   Deserves a Beating N: der naechste Gegnertreffer loest ein (+N Schaden, alle Gegner Block N/2); Hook HDB.owedHooks fuer Payback der Echoes.
   Dream N: ab 4 25 % weniger Schaden, ab 7 25 % mehr Schaden erhalten, bei 10 Nightmare (20 % max HP, Block hilft nicht, Dream weg).
   Shutdown (hShut): alle Buffs des Helden (ohne feste/Unremovable) schweigen bis zum Ende seines naechsten Zuges; Zahl = Zuege. Cleanse beendet es sofort.
   Alle: cleansebar ueber foecleanse.js (FOE_CLEANSE), Warding wehrt ab (DEBUFF_SET), Animation DBF_FX/DBF_COL + Klang, Koop-deterministisch (nur Zustand, kein rng). */
const HDB = {dreamMax:10, nmPct:0.2, owedHooks:[]};
for(const k of ['ice', 'mark', 'owed', 'dream', 'hShut']) if(!HERO_DEBUFF_KEYS.includes(k)) HERO_DEBUFF_KEYS.push(k);
DEBUFF_SET.add('hShut');
// Statussymbole: vorhandene Gegnersymbole (Ice, Frozen, Mark, Deserves a Beating, Dream, CC Immunity, Shutdown) im 19x18-Rahmen, Messung mit tests/stfit_measure.py
STATUS.hShut = {icon:'sgShutIcon', show:n => n, tip:n => `Shutdown: your buffs are silenced until the end of your next turn (${n} turn${n > 1 ? 's' : ''} left). Cleansing it brings them back. Cleansable.`};
STATUS_LABEL.hShut = 'Shutdown'; STATUS_CLS.hShut = 'status-f';
DBF_COL.hShut = DBF_COL.sgShut || '#ff5aa8'; DBF_FX.hShut = DBF_FX.sgShut;
{ const _s = AUDIO.sfx; AUDIO.sfx = function(n, o){ try { if(n === 'dbf' && o && o.k === 'hShut') o = {...o, k:'sgShut'}; } catch(e){} return _s.call(this, n, o); }; }
SG_NOT_BUFF.add('ccImmune'); SG_NOT_BUFF.add('hShut');
// Tooltips: Gegner-Fassung bleibt, Helden bekommen ihre eigene (englisch, Zahl = Stapel/Zuege, Staerke im Text)
// Accessor: spaetere Module setzen STATUS[k].tip neu (z. B. Mark im Archer-Umbau); die Helden-Fassung bleibt davor
const hdbTip = (k, f) => { const d = STATUS[k]; if(!d || d._hdb) return; let _t = d.tip; d._hdb = 1;
  Object.defineProperty(d, 'tip', {configurable:true, enumerable:true, get(){ return function(n, u){ return u && u.hero ? f(n, u) : _t.apply(this, arguments); }; }, set(v){ _t = v; }}); };
hdbTip('ice', n => `Ice ${n}: at ${ICE_NORMAL} stacks you are Frozen and skip your next turn. You can't be frozen two turns in a row. Cleansable.`);
hdbTip('frozen', () => `Frozen: you skip your turn.`);
hdbTip('ccImmune', () => `CC Immunity: you just lost a turn and can't be frozen again until you have acted.`);
hdbTip('mark', n => `Mark ${n}: you take +${Math.min(MARK_CAP, n)}% damage from every enemy hit (max +${MARK_CAP}%). Marks stay until they are cleansed or detonated. Cleansable.`);
hdbTip('owed', n => `Deserves a Beating ${n}: the next enemy hit on you cashes it in – +${n} damage, and every enemy gets ${Math.floor(n / 2)} Block. Cleansable.`);
hdbTip('dream', n => `Dream ${n}/${HDB.dreamMax}: ${n >= 7 ? 'you take 25% more damage and deal 25% less' : n >= 4 ? 'you deal 25% less damage' : 'harmless for now'}. At ${HDB.dreamMax}: Nightmare – you lose ${Math.round(HDB.nmPct * 100)}% of your max HP, ignoring Block. Cleansable.`);

/* ---------- Eis auf Helden ---------- */
// Frost-Huelle auch am Helden (syncFrozen ignorierte Helden)
{ const _sf = syncFrozen; syncFrozen = function(u){
  if(!u || !u.hero || PREVIEW || !u.el) return _sf.apply(this, arguments);
  const sp = u.el.querySelector('.sprite'); if(!sp) return;
  const on = !!u.frozen && !u.dead, cur = sp.querySelector('.frzshell:not(.frzout)');
  if(on && !cur){ const d = document.createElement('div'); d.className = 'frzshell'; d.innerHTML = frzSvg(); if(FASTFWD) d.style.animation = 'none'; sp.appendChild(d); }
  else if(!on && cur){ if(FASTFWD || gxOff()){ cur.remove(); return; } cur.classList.add('frzout'); setTimeout(() => cur.remove(), 340);
    try { AX.sparks(u, ['#e8fbff', '#bff4ff', '#8fe8ff'], 10, {dist:56, sz:5, shape:'shard', spin:5, grav:60, dur:520}); AUDIO.sfx('dbf', {k:'brittle'}); } catch(e){} } }; }
// Zug aussetzen: Aufruf aus startTeamTurn (R-Ersatz in c30.py) fuer jeden Helden; true = dieser Held setzt aus
function hdbTurnSkip(h){
  if(!h || h.dead || !h.frozen || h.hfSkipR === S.round) return false;
  h.hfSkipR = S.round; h.turnDone = true; h.forcedEnd = true;
  try { if(!PREVIEW){ gxDebuffFx(h, 'frozen', 0); updateUnit(h); } } catch(e){}
  return true;
}
// Ende des (auch ausgesetzten) Zuges: auftauen + CC-Immunitaet; spaeter Immunitaet loesen und neu pruefen; Shutdown zaehlt Zuege
{ const _fh = finishHeroTurn; finishHeroTurn = async function(h){
  const r = await _fh.apply(this, arguments);
  try { if(h && !h.dead && !r){
    if(h.frozen && h.hfSkipR === S.round){ h.frozen = false; h.freezeCD = true; h.ccImmune = true; h.status.ccImmune = 1; updateUnit(h); }
    else if((h.freezeCD || h.ccImmune) && h.hfSkipR !== S.round){ h.freezeCD = false; h.ccImmune = false; delete h.status.ccImmune; checkFreeze(h); }
    if(h.status.hShut){ h.status.hShut--; if(h.status.hShut <= 0){ delete h.status.hShut; hdbShutRestore(h); } updateUnit(h); }
  } } catch(e){ console.error(e); }
  return r; }; }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments);
  try { if(h){ h.frozen = false; h.freezeCD = false; h.ccImmune = false; h.hfSkipR = null; h.hShutSaved = null; delete h.status.ccImmune; delete h.status.hShut; } } catch(e){} return r; }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
  try { for(const h of heroList()) t += `|hf${h.frozen ? 1 : 0}${h.freezeCD ? 1 : 0}${h.ccImmune ? 1 : 0}${h.hfSkipR || 0}`; } catch(e){} return t; }; }

/* ---------- Shutdown ---------- */
const hdbBuffKeys = u => Object.keys(u.status || {}).filter(k => (u.status[k] || 0) > 0 && STATUS[k] && !SG_NOT_BUFF.has(k) && !HERO_DEBUFF_KEYS.includes(k) && !DEBUFF_SET.has(k)
  && !(typeof LOCKED_BUFFS !== 'undefined' && LOCKED_BUFFS.has(k)) && !STATUS[k].locked && k !== 'ccImmune');
function hdbShutOn(u){
  const saved = u.hShutSaved || {};
  for(const k of hdbBuffKeys(u)){ saved[k] = (saved[k] || 0) + u.status[k]; delete u.status[k]; }
  u.hShutSaved = Object.keys(saved).length ? saved : null;
}
function hdbShutRestore(u){
  const sv = u.hShutSaved; u.hShutSaved = null;
  if(sv) for(const k in sv) u.status[k] = (u.status[k] || 0) + sv[k];
}
// Cleanse entfernt hShut ueber irgendeinen Weg: Buffs kommen zurueck, sobald das Symbol weg ist
{ const _uu = updateUnit; updateUnit = function(u){
  try { if(u && u.hero && u.hShutSaved && !(u.status && u.status.hShut) && !PREVIEW){ hdbShutRestore(u); } } catch(e){}
  return _uu.apply(this, arguments); }; }

/* ---------- Dream / Nightmare ---------- */
function hdbNightmare(h){
  if(!h || h.dead) return;
  delete h.status.dream;
  try { nightmareSkull(h); retrigger(h.el, 'hit'); } catch(e){}
  loseHP(h, Math.max(1, Math.round(h.maxHp * HDB.nmPct)), 'crit-f');
  checkHeroDeaths();
}
// Wirkung beim Auftragen (nach Warding/Cleanse-Sperren: nur wenn der Stapel wirklich gewachsen ist)
{ const _as = applyStatus; applyStatus = function(u, key, n){
  const hero = !!(u && u.hero && u.status), before = hero ? (u.status[key] || 0) : 0;
  const r = _as.apply(this, arguments);
  try { if(hero && !u.dead && n > 0 && (u.status[key] || 0) > before){   // auch im Vorschau-Lauf (geklontes S), damit die Echo-Vorschau Nightmare/Shutdown kennt
    if(key === 'hShut'){ const T = S.phase === 'hero' ? 2 : 1; u.status.hShut = Math.max(before, T); if(!before) hdbShutOn(u); updateUnit(u); }
    else if(key === 'dream' && u.status.dream >= HDB.dreamMax) hdbNightmare(u);
  } } catch(e){ console.error(e); }
  return r; }; }

/* ---------- Schaden: Mark, Dream 7, Deserves a Beating (Treffer von Gegnern); Dream 4 (eigene Angriffe) ---------- */
const hdbInMult = h => { const st = h.status || {}; return (st.mark ? 1 + Math.min(MARK_CAP, st.mark) / 100 : 1) * ((st.dream || 0) >= 7 ? 1.25 : 1); };
{ const _dd = dealDamage; dealDamage = function(t, amount){
  try {
    if(t && t.hero && t.status && amount > 0 && !S.dotTick){
      const foe = !!(S.actor && !S.actor.hero), st = t.status;
      let m = 1; if(foe && st.mark) m *= 1 + Math.min(MARK_CAP, st.mark) / 100; if((st.dream || 0) >= 7) m *= 1.25;
      if(m !== 1) amount = Math.max(1, Math.round(amount * m));
      if(foe && st.owed > 0){ const n = st.owed; amount += n;
        // Zustand auch in Vorschau-Laeufen (geklontes S) aendern, damit die Echo-Sandbox genau wie der echte Zug rechnet; nur Anzeige bleibt !PREVIEW
        delete st.owed; const by = S.actor; alive().forEach(e => gainBlock(e, Math.floor(n / 2))); for(const f of HDB.owedHooks) try { f(by, t, n); } catch(e){}
        if(!PREVIEW){ floatText(t, `Paid in full! +${n}`, 'crit-f'); updateUnit(t); } }
    } else if(t && !t.hero && S.actor && S.actor.hero && amount > 0 && !S.dotTick && (S.actor.status.dream || 0) >= 4) amount = Math.max(1, Math.floor(amount * 0.75));
  } catch(e){ console.error(e); }
  return _dd.apply(this, arguments); }; }
// Schadensvorschau am Helden (incomingFor): Mark/Dream 7 wie im echten Treffer
let hdbPv = 0;
{ const _gm = c3GuardMul; c3GuardMul = function(e, h){ let m = _gm.apply(this, arguments);
  try { if(hdbPv && h && h.hero && e && !e.hero) m *= hdbInMult(h); } catch(x){}
  return m; }; }
{ const _if = incomingFor; incomingFor = function(h){ hdbPv++; try { return _if.apply(this, arguments); } finally { hdbPv--; } }; }

/* ---------- Test-API (Paket 7 und Tests): heroDebuffTest ---------- */
window.heroDebuffTest = {
  keys:['ice', 'mark', 'owed', 'dream', 'hShut'],
  // Debuff wie von einem Gegner auftragen (Warding, Cleanse-Sperren und Animationen laufen wie im Spiel)
  apply(h, key, n = 1, src){ const pa = S.actor; S.actor = src || alive()[0] || null; try { applyStatus(h, key, n); } finally { S.actor = pa; } return h.status[key] || 0; },
  // Treffer eines Gegners auf den Helden (Mark/Dream/Owed wirken); gibt den Schaden nach Block zurueck
  hit(h, dmg, src){ const pa = S.actor; S.actor = src || alive()[0] || null; try { return dealDamage(h, dmg); } finally { S.actor = pa; } },
  info(h){ return {frozen:!!h.frozen, freezeCD:!!h.freezeCD, ccImmune:!!h.ccImmune, skipRound:h.hfSkipR || 0, turnDone:!!h.turnDone, forcedEnd:!!h.forcedEnd, status:{...h.status}, silenced:Object.keys(h.hShutSaved || {})}; },
  // Heldenphase beenden (alle fertig) und Gegnerzug + naechsten Heldenzug abwarten
  async endRound(){ for(const x of heroList()) if(!x.dead) x.turnDone = true; await checkTeamDone(); }
};
